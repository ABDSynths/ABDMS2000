#include "SynthEngine.h"
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <string>
#include "Conversion.gen.h"
#include "MS2000FirmwareTables.h"

namespace ABDMS2000
{

namespace
{
/** `osc1Wave` → `t2Osc1Wave`: el id del mismo parámetro en el Timbre 2. */
std::string timbre2ParamId(std::string_view id)
{
    std::string out("t2");
    if (!id.empty())
    {
        const unsigned char c0 = static_cast<unsigned char>(id[0]);
        out.push_back(static_cast<char>((c0 >= 'a' && c0 <= 'z') ? (c0 - 'a' + 'A') : c0));
        out.append(id.substr(1));
    }
    return out;
}

}  // namespace

SynthEngine::SynthEngine()
{
    // Pre-cachear el mapa estático de conversion::getMetaById fuera del hilo de audio
    (void) conversion::getMetaById(ParamIDs::filterCutoff);
    arpEventsBuffer_.reserve(32);
}

void SynthEngine::bindParameterSource(std::atomic<float> *(*resolvePtr)(void *userData, const char *id) noexcept,
                                      void *userData)
{
    paramCache_.clear();
    timbre2ParamCache_.clear();
    seqParamPtrs_ = {};

    if (resolvePtr == nullptr)
        return;

    const auto &allParams = ParameterRegistry::getAllParameters();
    paramCache_.reserve(allParams.size());
    timbre2ParamCache_.reserve(allParams.size());
    for (const auto &meta : allParams)
    {
        if (meta.id == nullptr)
            continue;
        const std::string_view keyView(meta.id);
        paramCache_[keyView] = resolvePtr(userData, meta.id);

        const std::string t2Key = timbre2ParamId(keyView);
        if (auto *t2Ptr = resolvePtr(userData, t2Key.c_str()))
            timbre2ParamCache_[keyView] = t2Ptr;
    }

    // Pre-cachear los punteros de las 3 filas × 16 pasos del Mod Sequencer por timbre
    for (int t = 0; t < 2; ++t)
    {
        const bool isT2 = (t == 1);
        for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
        {
            const std::string base = "seq" + std::to_string(static_cast<int>(row) + 1);
            const std::string destId = isT2 ? timbre2ParamId(base + "Dest") : (base + "Dest");
            const std::string motionId = isT2 ? timbre2ParamId(base + "Motion") : (base + "Motion");

            auto &rowPtrs = seqParamPtrs_[static_cast<size_t>(t)][row];
            rowPtrs.dest = resolvePtr(userData, destId.c_str());
            rowPtrs.motion = resolvePtr(userData, motionId.c_str());

            for (size_t s = 0; s < ModSequencer::NUM_STEPS; ++s)
            {
                const std::string stepId = base + "Step" + std::to_string(static_cast<int>(s) + 1);
                const std::string fullStepId = isT2 ? timbre2ParamId(stepId) : stepId;
                rowPtrs.steps[s] = resolvePtr(userData, fullStepId.c_str());
            }
        }
    }
}

void SynthEngine::bindFlatParamStore(FlatParamStore &store)
{
    bindParameterSource(
        [](void *ud, const char *id) noexcept -> std::atomic<float> *
        {
            return (ud != nullptr && id != nullptr) ? static_cast<FlatParamStore *>(ud)->getAtomicPtr(id) : nullptr;
        },
        &store);
}

void SynthEngine::prepare(double sampleRate, int samplesPerBlock)
{
    sampleRate_ = (sampleRate > 1000.0) ? sampleRate : 44100.0;
    samplesPerBlock_ = samplesPerBlock;
    smoothedMasterGain_.reset(sampleRate_, 0.02);
    smoothedMasterGain_.setCurrentAndTargetValue(masterVolume_.load(std::memory_order_relaxed));

#if !defined(ABDMS2000_DISABLE_SCOPE)
    // Size the per-block scope capture scratch buffers to the current block.
    const int bs = std::max(1, samplesPerBlock);
    scopeBufMasterL_.assign(bs, 0.0f);
    scopeBufMasterR_.assign(bs, 0.0f);
    scopeBufPreFxL_.assign(bs, 0.0f);
    scopeBufPreFxR_.assign(bs, 0.0f);
    scopeBufOscMix_.assign(bs, 0.0f);
    scopeBufPostFilter_.assign(bs, 0.0f);
    scopeBufPostVca_.assign(bs, 0.0f);
    scopeBufLfo1_.assign(bs, 0.0f);
    registerScopeTaps();
#endif

    voiceManagerA_.prepare(sampleRate_);
    voiceManagerB_.prepare(sampleRate_);
    modSeq_.prepare(sampleRate_);
    arpeggiator_.prepare(sampleRate_);
    modFX_.prepare(sampleRate_);
    delayFX_.prepare(sampleRate_);
    masterEQ_.prepare(sampleRate_);
    vocoder_.prepare(sampleRate_);
    debugFilter_.prepare(sampleRate_);

    arpEventsBuffer_.reserve(32);
    reset();
}

void SynthEngine::reset()
{
    voiceManagerA_.reset();
    voiceManagerB_.reset();
    modSeq_.reset();
    arpeggiator_.reset();
    modFX_.reset();
    delayFX_.reset();
    masterEQ_.reset();
    vocoder_.reset();
    debugFilter_.reset();
    testTonePhase_ = abd::synth::PhaseReal(0);
    vocLfoPhase_ = 0.0f;
    currentSnapshot_ = AudioThreadSnapshot {};
}

void SynthEngine::setTestToneEnabled(bool enabled) noexcept
{
    testToneEnabled_.store(enabled, std::memory_order_relaxed);
}

#if !defined(ABDMS2000_DISABLE_SCOPE)
const abd::scope::ScopeDataCollector &SynthEngine::getScopeCollector() const noexcept
{
    return scopeCollector_;
}
#endif

double SynthEngine::getSampleRate() const noexcept
{
    return sampleRate_;
}

void SynthEngine::setDiagnosticTone(int point, float freqHz, float level) noexcept
{
    diagTonePoint_.store(static_cast<DiagnosticTonePoint>(point), std::memory_order_relaxed);
    testToneFrequency_.store(freqHz, std::memory_order_relaxed);
    testToneLevel_.store(level, std::memory_order_relaxed);
}

void SynthEngine::setDiagnosticBypass(std::string_view stage, bool enabled) noexcept
{
    if (stage == "filter")
        diagBypassFilter_.store(enabled, std::memory_order_relaxed);
    else if (stage == "vca")
        diagBypassVCA_.store(enabled, std::memory_order_relaxed);
    else if (stage == "oscMixer")
        diagBypassOscMixer_.store(enabled, std::memory_order_relaxed);
    else if (stage == "distortion")
        diagBypassDistortion_.store(enabled, std::memory_order_relaxed);
    else if (stage == "modFX")
        diagBypassModFX_.store(enabled, std::memory_order_relaxed);
    else if (stage == "delayFX")
        diagBypassDelayFX_.store(enabled, std::memory_order_relaxed);
    else if (stage == "masterEQ")
        diagBypassMasterEQ_.store(enabled, std::memory_order_relaxed);
}

void SynthEngine::resetAllDiagnosticBypasses() noexcept
{
    diagBypassFilter_.store(false, std::memory_order_relaxed);
    diagBypassVCA_.store(false, std::memory_order_relaxed);
    diagBypassOscMixer_.store(false, std::memory_order_relaxed);
    diagBypassDistortion_.store(false, std::memory_order_relaxed);
    diagBypassModFX_.store(false, std::memory_order_relaxed);
    diagBypassDelayFX_.store(false, std::memory_order_relaxed);
    diagBypassMasterEQ_.store(false, std::memory_order_relaxed);
}

#if !defined(ABDMS2000_DISABLE_SCOPE)
void SynthEngine::registerScopeTaps()
{
    if (scopeTapsRegistered_)
        return;
    scopeTapsRegistered_ = true;

    // Fase A tap set: Master out, Pre-FX, and Voice 0 stage taps
    // (LFO1 control, Osc.Mix, Post-Filter, Post-VCA).
    // Ring buffer capacity must exceed the 512-sample ScopeFrameSerializer target
    // (SpscRingBuffer max readable is capacity - 1), and accumulate across blocks.
    const size_t cap = std::max<size_t>(4096, static_cast<size_t>(samplesPerBlock_) * 4);
    tapMaster_ = scopeCollector_.registerTap("Master Output", abd::scope::ScopeTapType::StereoAudio, cap, "master_out");
    tapPreFx_ = scopeCollector_.registerTap("Pre FX", abd::scope::ScopeTapType::StereoAudio, cap, "pre_fx");
    tapOscMix_ = scopeCollector_.registerTap("Voice 1 Osc Mix", abd::scope::ScopeTapType::MonoAudio, cap, "osc_mix");
    tapPostFilter_ =
        scopeCollector_.registerTap("Voice 1 Post Filter", abd::scope::ScopeTapType::MonoAudio, cap, "post_filter");
    tapPostVca_ = scopeCollector_.registerTap("Voice 1 Post VCA", abd::scope::ScopeTapType::MonoAudio, cap, "post_vca");
    tapLfo1_ = scopeCollector_.registerTap("Voice 1 LFO1", abd::scope::ScopeTapType::ControlSignal, cap, "lfo1");
}

void SynthEngine::flushScopeTaps(int numSamples) noexcept
{
    if (numSamples <= 0)
        return;
    const auto n = static_cast<size_t>(numSamples);

    if (tapMaster_ != nullptr && tapMaster_->isActive())
        tapMaster_->writeStereo(scopeBufMasterL_.data(), scopeBufMasterR_.data(), n);
    if (tapPreFx_ != nullptr && tapPreFx_->isActive())
        tapPreFx_->writeStereo(scopeBufPreFxL_.data(), scopeBufPreFxR_.data(), n);
    if (tapOscMix_ != nullptr && tapOscMix_->isActive())
        tapOscMix_->write(scopeBufOscMix_.data(), n);
    if (tapPostFilter_ != nullptr && tapPostFilter_->isActive())
        tapPostFilter_->write(scopeBufPostFilter_.data(), n);
    if (tapPostVca_ != nullptr && tapPostVca_->isActive())
        tapPostVca_->write(scopeBufPostVca_.data(), n);
    if (tapLfo1_ != nullptr && tapLfo1_->isActive())
        tapLfo1_->write(scopeBufLfo1_.data(), n);
}
#endif


void SynthEngine::pushUiMidiEvent(const QueuedUiMidiEvent &ev) noexcept
{
    const size_t currentWrite = uiMidiWritePos_.load(std::memory_order_relaxed);
    const size_t nextWrite = (currentWrite + 1) % kUiMidiQueueSize;
    if (nextWrite != uiMidiReadPos_.load(std::memory_order_acquire))
    {
        uiMidiQueue_[currentWrite] = ev;
        uiMidiWritePos_.store(nextWrite, std::memory_order_release);
    }
}

void SynthEngine::drainUiMidiEvents() noexcept
{
    size_t currentRead = uiMidiReadPos_.load(std::memory_order_relaxed);
    const size_t currentWrite = uiMidiWritePos_.load(std::memory_order_acquire);

    while (currentRead != currentWrite)
    {
        const auto &ev = uiMidiQueue_[currentRead];
        switch (ev.type)
        {
        case QueuedUiMidiEvent::Type::NoteOn:
            noteOn(ev.channel, ev.note, ev.velocity);
            break;
        case QueuedUiMidiEvent::Type::NoteOff:
            noteOff(ev.channel, ev.note, ev.velocity, ev.allowTailOff);
            break;
        case QueuedUiMidiEvent::Type::AllNotesOff:
            allNotesOff();
            break;
        }
        currentRead = (currentRead + 1) % kUiMidiQueueSize;
    }

    uiMidiReadPos_.store(currentRead, std::memory_order_release);
}

void SynthEngine::enqueueNoteOn(int midiChannel, int midiNoteNumber, float velocity) noexcept
{
    pushUiMidiEvent({QueuedUiMidiEvent::Type::NoteOn, midiChannel, midiNoteNumber, velocity, true});
}

void SynthEngine::enqueueNoteOff(int midiChannel, int midiNoteNumber, float velocity, bool allowTailOff) noexcept
{
    pushUiMidiEvent({QueuedUiMidiEvent::Type::NoteOff, midiChannel, midiNoteNumber, velocity, allowTailOff});
}

void SynthEngine::enqueueAllNotesOff() noexcept
{
    pushUiMidiEvent({QueuedUiMidiEvent::Type::AllNotesOff, 1, 0, 0.0f, false});
}

}  // namespace ABDMS2000
