#include "WasmBridge.h"
#include "WasmEngineInstance.h"
#include <algorithm>
#include <cmath>
#include <cstring>
#include <memory>
#include <string>
#include <vector>
#include "../Core/AudioThreadSnapshot.h"
#include "../Core/HardwareConstants.h"
#include "../Core/MS2000FirmwareTables.h"
#include "../State/MS2000FactoryBank.h"

namespace ABDMS2000
{

WasmEngineInstance::WasmEngineInstance()
{
    voiceParams_.osc1Type = OSC1Type::Saw;
    voiceParams_.osc1Level = 1.0f;
    voiceParams_.filterType = FilterType::LPF24;
    voiceParams_.filterCutoffNorm = 1.0f;
    voiceParams_.filterResonance = 0.0f;
    voiceParams_.eg2Sustain = 1.0f;
    voiceParams_.ampLevel = 0.8f;
    masterVolume_ = 0.8f;

    // Effects defaults matching parameters-spec schema (delayOn=1, modFxOn=1)
    modFX_.setEnabled(true);
    modFX_.setType(ModFXType::ChorusFlanger);
    modFX_.setSpeed(40.0f / 127.0f);
    modFX_.setDepth(64.0f / 127.0f);
    modFX_.setFeedback(0.0f);

    delayFX_.setEnabled(true);
    delayFX_.setType(DelayType::Stereo);
    delayFX_.setTimeSeconds(0.005f + (1.395f * (40.0f / 127.0f) * (40.0f / 127.0f)));
    delayFX_.setDepth(40.0f / 127.0f);
    delayFX_.setFeedback(30.0f / 127.0f);
}

void WasmEngineInstance::prepare(double sampleRate)
{
    sampleRate_ = sampleRate;
    voiceManager_.prepare(sampleRate);
    modFX_.prepare(sampleRate);
    delayFX_.prepare(sampleRate);
    masterEQ_.prepare(sampleRate);
    vocoder_.prepare(sampleRate);
    arpeggiator_.prepare(sampleRate);
    modSeq_.prepare(sampleRate);

    // Pre-allocate scope ring buffer
    scopeBuffer_.assign(512, 0.0f);
    scopeIndex_ = 0;
}

void WasmEngineInstance::process(float *outL, float *outR, int numSamples)
{
    if (!outL || !outR || numSamples <= 0)
        return;

    // Advance Mod Sequencer & apply track outputs to a block copy of voiceParams_
    modSeq_.advanceClock(numSamples);
    VoiceParameters blockParams = voiceParams_;
    if (modSeq_.isEnabled())
    {
        applyModSeq(blockParams);
    }
    voiceManager_.applyBlockParams(blockParams);

    // Process Arpeggiator Clock
    if (arpeggiator_.isEnabled())
    {
        arpEvents_.clear();
        if (arpeggiator_.processStep(numSamples, arpEvents_))
        {
            for (const auto &ev : arpEvents_)
            {
                if (ev.isNoteOn)
                    voiceManager_.noteOn(ev.midiNote, ev.velocity);
                else
                    voiceManager_.noteOff(ev.midiNote);
            }
        }
    }

    float peakL = 0.0f;
    float peakR = 0.0f;

    for (int s = 0; s < numSamples; ++s)
    {
        float left = 0.0f;
        float right = 0.0f;

        voiceManager_.process(left, right);

        if (vocoder_.isEnabled())
        {
            float carrier = (left + right) * 0.5f;
            vocoder_.process(0.0f, carrier, left, right);
        }

        modFX_.process(left, right);
        delayFX_.process(left, right);
        masterEQ_.process(left, right);

        left *= masterVolume_;
        right *= masterVolume_;

        outL[s] = left;
        outR[s] = right;

        peakL = std::max(peakL, std::abs(left));
        peakR = std::max(peakR, std::abs(right));

        // Record scope sample
        scopeBuffer_[scopeIndex_] = left;
        scopeIndex_ = (scopeIndex_ + 1) % 512;
    }

    vuLeft_ = peakL;
    vuRight_ = peakR;
}

void WasmEngineInstance::setTempoBPM(float bpm)
{
    voiceParams_.bpm = bpm;
    arpeggiator_.setTempoBPM(bpm);
    modSeq_.setTempoBPM(bpm);
    // Si el delay esta en Tempo Sync, su tiempo depende del BPM (igual que SynthEngine).
    refreshDelayTime();
}

/** Tiempo de delay resultante de `delayTime` o de `delaySyncNote` + BPM. Paridad con
 *  SynthEngine::updateParametersFromAPVTS (misma tabla DELAY_FLAGS y mismos clamps). */
void WasmEngineInstance::refreshDelayTime() noexcept
{
    if (!delayTempoSync_)
    {
        const float v = delayTimeRaw_ / 127.0f;
        delayFX_.setTimeSeconds(0.005f + (1.395f * v * v));
        return;
    }
    static constexpr float kWholeNoteFrac[15] = {1.0f / 32.0f, 1.0f / 24.0f, 1.0f / 16.0f, 1.0f / 12.0f,
                                                 3.0f / 32.0f, 1.0f / 8.0f,  1.0f / 6.0f,  3.0f / 16.0f,
                                                 1.0f / 4.0f,  1.0f / 3.0f,  3.0f / 8.0f,  1.0f / 2.0f,
                                                 2.0f / 3.0f,  3.0f / 4.0f,  1.0f};
    const int idx = std::clamp(delaySyncNote_, 0, 14);
    const float bpm = (voiceParams_.bpm > 20.0f) ? voiceParams_.bpm : 120.0f;
    delayFX_.setTimeSeconds(std::clamp((240.0f / bpm) * kWholeNoteFrac[idx], 0.0005f, 1.4f));
}

void WasmEngineInstance::noteOn(int noteNumber, float velocity)
{
    const bool firstNoteOfTimbre = (voiceManager_.getActiveVoiceCount() == 0);
    if (seqKeySync_ != static_cast<int>(ModSeqKeySync::Off))
    {
        if (seqKeySync_ != static_cast<int>(ModSeqKeySync::Timbre) || firstNoteOfTimbre)
        {
            modSeq_.triggerKeySync(ModSequencer::TIMBRE1_TRACK, ModSequencer::TRACKS_PER_TIMBRE);
            if (modSeq_.isEnabled())
            {
                VoiceParameters blockParams = voiceParams_;
                applyModSeq(blockParams);
                voiceManager_.applyBlockParams(blockParams);
            }
        }
    }

    if (arpeggiator_.isEnabled())
        arpeggiator_.noteOn(noteNumber, velocity);
    else
        voiceManager_.noteOn(noteNumber, velocity);
}

void WasmEngineInstance::noteOff(int noteNumber)
{
    if (arpeggiator_.isEnabled())
        arpeggiator_.noteOff(noteNumber);
    else
        voiceManager_.noteOff(noteNumber);
}

void WasmEngineInstance::allNotesOff()
{
    voiceManager_.allNotesOff();
    arpeggiator_.allNotesOff();
}


void WasmEngineInstance::getSnapshot(float *scopeOut, float *vuL, float *vuR, int *activeVoices)
{
    if (scopeOut)
        std::memcpy(scopeOut, scopeBuffer_.data(), 512 * sizeof(float));
    if (vuL)
        *vuL = vuLeft_;
    if (vuR)
        *vuR = vuRight_;
    if (activeVoices)
        *activeVoices = static_cast<int>(voiceManager_.getActiveVoiceCount());
}

void WasmEngineInstance::loadFactoryPreset(int index)
{
    static const MS2000FactoryBank factory;
    if (index >= 0 && index < factory.getNumPresets())
    {
        const auto &prog = factory.getPresetProgramData(index);
        prog.forEachParameterValue([this](const char *id, float val) { setParam(id, val); });
    }
}


}  // namespace ABDMS2000
