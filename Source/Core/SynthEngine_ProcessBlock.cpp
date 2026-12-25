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

void SynthEngine::processBlock(abd::synth::AudioBlockView buffer,
                               const abd::synth::MidiEvent *midiEvents,
                               int numMidiEvents,
                               float hostBpm,
                               bool hostPlaying,
                               double hostPpq)
{
    const int numSamples = buffer.getNumSamples();
    const int numChannels = buffer.getNumChannels();

    hasHostBpm_ = false;
    if (hostBpm >= 20.0f && hostBpm <= 300.0f)
    {
        hasHostBpm_ = true;
        tempoBpm_.store(hostBpm, std::memory_order_relaxed);
        voiceParamsA_.bpm = hostBpm;
        voiceParamsB_.bpm = hostBpm;
        arpeggiator_.setTempoBPM(hostBpm);
        modSeq_.setTempoBPM(hostBpm);
    }
    hostPpqPosition_ = hostPpq;

    if (hostPlaying && !wasHostPlaying_)
    {
        if (modSeq_.isEnabled())
        {
            const bool firstNoteOfA = (voiceManagerA_.getActiveVoiceCount() == 0);
            const bool firstNoteOfB = (voiceManagerB_.getActiveVoiceCount() == 0);
            const int syncA = static_cast<int>(paramValue(false, ParamIDs::seqKeySync, 0.0f));
            const int syncB = static_cast<int>(paramValue(true, ParamIDs::seqKeySync, 0.0f));

            bool syncNowA = false;
            bool syncNowB = false;

            if (syncA != static_cast<int>(ModSeqKeySync::Off))
                syncNowA = (syncA == static_cast<int>(ModSeqKeySync::Timbre)) ? firstNoteOfA : true;
            if (syncB != static_cast<int>(ModSeqKeySync::Off))
                syncNowB = (syncB == static_cast<int>(ModSeqKeySync::Timbre)) ? firstNoteOfB : true;

            if (syncNowA)
                modSeq_.triggerKeySync(ModSequencer::TIMBRE1_TRACK, ModSequencer::TRACKS_PER_TIMBRE);
            if (syncNowB)
                modSeq_.triggerKeySync(ModSequencer::TIMBRE2_TRACK, ModSequencer::TRACKS_PER_TIMBRE);
        }
    }
    wasHostPlaying_ = hostPlaying;

    updateParameters();

    // Copy diagnostic bypass flags into voice parameter structs
    voiceParamsA_.diagBypassFilter = diagBypassFilter_.load(std::memory_order_relaxed);
    voiceParamsA_.diagBypassVCA = diagBypassVCA_.load(std::memory_order_relaxed);
    voiceParamsA_.diagBypassOscMixer = diagBypassOscMixer_.load(std::memory_order_relaxed);
    voiceParamsA_.diagBypassDistortion = diagBypassDistortion_.load(std::memory_order_relaxed);
    voiceParamsB_.diagBypassFilter = voiceParamsA_.diagBypassFilter;
    voiceParamsB_.diagBypassVCA = voiceParamsA_.diagBypassVCA;
    voiceParamsB_.diagBypassOscMixer = voiceParamsA_.diagBypassOscMixer;
    voiceParamsB_.diagBypassDistortion = voiceParamsA_.diagBypassDistortion;

    // 1. Avanza el reloj del Mod Sequencer y aplica cada timbre a **sus** parámetros
    modSeq_.advanceClock(numSamples);
    if (modSeq_.isEnabled())
    {
        if (paramValue(false, ParamIDs::modSeqOn, 0.0f) > 0.5f)
            applySeqModulation(false, voiceParamsA_);
        if (paramValue(true, ParamIDs::modSeqOn, 0.0f) > 0.5f)
            applySeqModulation(true, voiceParamsB_);
    }

    voiceManagerA_.applyBlockParams(voiceParamsA_);
    voiceManagerB_.applyBlockParams(voiceParamsB_);

    // 2. Drain UI-queued MIDI events (from WebUI/Bridge thread) and dispatch sample-0 host MIDI events
    drainUiMidiEvents();

    int midiIdx = 0;
    const int safeMidiCount = (midiEvents != nullptr && numMidiEvents > 0) ? numMidiEvents : 0;
    while (midiIdx < safeMidiCount && midiEvents[midiIdx].samplePosition <= 0)
    {
        dispatchMidiEvent(midiEvents[midiIdx]);
        ++midiIdx;
    }

    // 3. Advance Arpeggiator Clock
    if (arpeggiator_.isEnabled())
    {
        arpEventsBuffer_.clear();
        if (arpeggiator_.processStep(numSamples, arpEventsBuffer_))
        {
            for (const auto &ev : arpEventsBuffer_)
            {
                triggerArpNote(ev.midiNote, ev.velocity, ev.isNoteOn);
            }
        }
    }

    const float *inL = (numChannels > 0) ? buffer.getReadPointer(0) : nullptr;
    const float *inR = (numChannels > 1) ? buffer.getReadPointer(1) : inL;

    float *channelL = buffer.getWritePointer(0);
    float *channelR = (numChannels > 1) ? buffer.getWritePointer(1) : nullptr;

    const bool isVocoderActive = vocoder_.isEnabled();
    const bool isExternalCarrier = paramValueById(ParamIDs::vocoderCarrierSrc, 0.0f) > 0.5f;

    const DiagnosticTonePoint diagPoint = diagTonePoint_.load(std::memory_order_relaxed);
    const float diagFreq = testToneFrequency_.load(std::memory_order_relaxed);
    const float diagLevel = testToneLevel_.load(std::memory_order_relaxed);
#if !defined(ABDMS2000_DISABLE_SCOPE)
    const int scopeCapacity = static_cast<int>(scopeBufMasterL_.size());
#endif

    // 4. Render Voices (Timbre A + Timbre B) with Sample-Accurate MIDI Dispatch
    for (int s = 0; s < numSamples; ++s)
    {
        while (midiIdx < safeMidiCount && midiEvents[midiIdx].samplePosition <= s)
        {
            dispatchMidiEvent(midiEvents[midiIdx]);
            ++midiIdx;
        }

        // Capture external input samples before in-place output write
        const float extInL = (inL != nullptr) ? inL[s] : 0.0f;
        const float extInR = (inR != nullptr) ? inR[s] : extInL;

        // Compute Diagnostic Tone sample if enabled
        float diagTone = 0.0f;
        if (diagPoint != DiagnosticTonePoint::Disabled)
        {
            using PR = abd::synth::PhaseReal;
            diagTone = static_cast<float>(std::sin(static_cast<PR>(DSPUtils::TWO_PI) * testTonePhase_)) * diagLevel;
            testTonePhase_ += static_cast<PR>(diagFreq) / static_cast<PR>(sampleRate_);
            if (testTonePhase_ >= PR(1.0))
                testTonePhase_ -= PR(1.0);
        }

        // Forward diagnostic tone directly into voice if pre-filter or oscillator-override is selected
        voiceParamsA_.diagnosticTonePoint = static_cast<int>(diagPoint);
        voiceParamsA_.diagnosticToneValue = diagTone;
        voiceParamsB_.diagnosticTonePoint = static_cast<int>(diagPoint);
        voiceParamsB_.diagnosticToneValue = diagTone;

        float leftSample = 0.0f;
        float rightSample = 0.0f;

        const int diagPt = static_cast<int>(diagPoint);
        voiceManagerA_.process(leftSample, rightSample, diagPt, diagTone, extInL);

#if !defined(ABDMS2000_DISABLE_SCOPE)
        // ── ABDScope taps: capture Voice-0 stage signals per sample ──
        if (s < scopeCapacity)
        {
            const auto &v0 = voiceManagerA_.getVoice(0).getDiagnosticStats();
            scopeBufOscMix_[s] = v0.mixedAudio;
            scopeBufPostFilter_[s] = v0.filtered;
            scopeBufPostVca_[s] = v0.vcaOut;
            scopeBufLfo1_[s] = voiceManagerA_.getVoice(0).getLfo1().getCurrentValue();
        }
#endif

        if (timbreMode_ == 1 || timbreMode_ == 2)  // Split or Dual
        {
            float leftB = 0.0f, rightB = 0.0f;
            voiceManagerB_.process(leftB, rightB, diagPt, diagTone, extInL);
            leftSample += leftB;
            rightSample += rightB;
        }

        // Multimode Vocoder processing (only if active and not in diagnostic tone mode)
        if (isVocoderActive && diagPoint == DiagnosticTonePoint::Disabled)
        {
            float modSample = extInL;
            float carrierSample = (leftSample + rightSample) * 0.5f;

            if (isExternalCarrier)
            {
                carrierSample = extInR;
            }

            vocoder_.process(modSample, carrierSample, leftSample, rightSample);
        }

        // ── Point 3: Pre-Effects (Injects after voices/vocoder, before ModFX/DelayFX/EQ) ──
        if (diagPoint == DiagnosticTonePoint::PreEffects)
        {
            leftSample += diagTone;
            rightSample += diagTone;
        }

#if !defined(ABDMS2000_DISABLE_SCOPE)
        // FX chain: Mod FX → Delay FX → Master EQ (with diagnostic bypass & dynamic silence suspension)
        if (s < scopeCapacity)
        {
            scopeBufPreFxL_[s] = leftSample;
            scopeBufPreFxR_[s] = rightSample;
        }
#endif

        const bool hasSignal = (voiceManagerA_.getActiveVoiceCount() > 0) || (voiceManagerB_.getActiveVoiceCount() > 0)
                               || (std::abs(leftSample) > 1e-7f) || (std::abs(rightSample) > 1e-7f)
                               || (diagPoint != DiagnosticTonePoint::Disabled);
        if (hasSignal)
        {
            idleTailSamplesRemaining_ = static_cast<int>(sampleRate_ * 2.5);
        }

        if (idleTailSamplesRemaining_ > 0)
        {
            --idleTailSamplesRemaining_;
            if (!diagBypassModFX_.load(std::memory_order_relaxed))
                modFX_.process(leftSample, rightSample);
            if (!diagBypassDelayFX_.load(std::memory_order_relaxed))
                delayFX_.process(leftSample, rightSample);
            if (!diagBypassMasterEQ_.load(std::memory_order_relaxed))
                masterEQ_.process(leftSample, rightSample);
        }

        // ── Point 2: Pre-Master Volume (Injects before master volume attenuation) ──
        if (diagPoint == DiagnosticTonePoint::PreMasterVolume)
        {
            leftSample += diagTone;
            rightSample += diagTone;
        }

        const float masterGain = smoothedMasterGain_.getNextValue();
        leftSample *= masterGain;
        rightSample *= masterGain;

        // ── Point 1: Post-Master Volume (Injects directly to the final DAC bus) ──
        if (diagPoint == DiagnosticTonePoint::PostMasterVolume)
        {
            leftSample += diagTone;
            rightSample += diagTone;
        }

        if (channelL != nullptr)
            channelL[s] = leftSample;
        if (channelR != nullptr)
        {
            channelR[s] = rightSample;
        }

#if !defined(ABDMS2000_DISABLE_SCOPE)
        // ── ABDScope taps: capture post-master DAC bus ──
        if (s < scopeCapacity)
        {
            scopeBufMasterL_[s] = leftSample;
            scopeBufMasterR_[s] = rightSample;
        }
#endif

        currentSnapshot_.scopeBuffer[currentSnapshot_.scopeWriteIndex] = leftSample;
        currentSnapshot_.scopeWriteIndex =
            (currentSnapshot_.scopeWriteIndex + 1) % AudioThreadSnapshot::kScopeBufferSize;
    }

    // Flush any trailing MIDI events whose samplePosition was >= numSamples
    while (midiIdx < safeMidiCount)
    {
        dispatchMidiEvent(midiEvents[midiIdx]);
        ++midiIdx;
    }

#if !defined(ABDMS2000_DISABLE_SCOPE)
    // Flush the captured per-sample scratch buffers into the ABDScope taps once per block.
    flushScopeTaps(std::min(numSamples, scopeCapacity));
#endif

    currentSnapshot_.activeVoiceCount =
        static_cast<uint32_t>(voiceManagerA_.getActiveVoiceCount() + voiceManagerB_.getActiveVoiceCount());
    currentSnapshot_.vuLeft = buffer.getMagnitude(0, 0, numSamples);
    currentSnapshot_.vuRight = (numChannels > 1) ? buffer.getMagnitude(1, 0, numSamples) : currentSnapshot_.vuLeft;
}


}  // namespace ABDMS2000
