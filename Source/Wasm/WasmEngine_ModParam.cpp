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

void WasmEngineInstance::setEffectAndModParam(const std::string &id, float value)
{
    if (id == "modFxOn")
        modFX_.setEnabled(value > 0.5f);
    else if (id == "modFxType")
        modFX_.setType(static_cast<ModFXType>(std::min(2, static_cast<int>(value))));
    else if (id == "modFxSpeed")
        modFX_.setSpeed(value / 127.0f);
    else if (id == "modFxDepth")
        modFX_.setDepth(value / 127.0f);
    else if (id == "modFxFeedback")
        modFX_.setFeedback(value);
    else if (id == "delayOn")
        delayFX_.setEnabled(value > 0.5f);
    else if (id == "delayType")
        delayFX_.setType(static_cast<DelayType>(std::min(2, static_cast<int>(value))));
    else if (id == "delayTime")
    {
        delayTimeRaw_ = value;
        refreshDelayTime();
    }
    else if (id == "delayTempoSync")
    {
        delayTempoSync_ = value > 0.5f;
        refreshDelayTime();
    }
    else if (id == "delaySyncNote")
    {
        delaySyncNote_ = std::clamp(static_cast<int>(value), 0, 14);
        refreshDelayTime();
    }
    else if (id == "delayDepth")
        delayFX_.setDepth(value / 127.0f);
    else if (id == "delayFeedback")
        delayFX_.setFeedback(value / 127.0f);
    else if (id == "synthVocoderMode")
        vocoder_.setEnabled(value > 0.5f);
    else if (id == "vocoderFormantShift")
        vocoder_.setFormantShift(static_cast<int>(value) - 2);
    else if (id == "vocoderCutoff")
        vocoder_.setCutoffOffset(value / 63.0f);
    else if (id == "vocoderResonance")
        vocoder_.setResonance(value / 127.0f);
    else if (id == "vocoderModSource")
        vocoder_.setModSource(static_cast<int>(value));
    else if (id == "vocoderModInt")
        vocoder_.setModIntensity(value / 63.0f);
    else if (id == "vocoderEfSense")
        vocoder_.setEfSense(value / 127.0f);
    else if (id == "vocoderHold")
        vocoder_.setFormantHold(value > 0.5f);
    else if (id == "vocoderHpfLevel")
        vocoder_.setHPFLevel(value / 127.0f);
    else if (id == "vocoderHpfGate")
        vocoder_.setHPFGate(value > 0.5f);
    else if (id == "vocoderGateSense")
        vocoder_.setGateSense(value / 127.0f);
    else if (id == "vocoderThreshold")
        vocoder_.setHPFThreshold(value / 127.0f);
    else if (id == "vocoderDirectLevel")
        vocoder_.setDirectLevel(value / 127.0f);
    else if (id.rfind("vocoderBandLevel", 0) == 0)
    {
        const int b = std::atoi(id.c_str() + 16) - 1;
        if (b >= 0 && b < 16)
            vocoder_.setBandLevel(static_cast<size_t>(b), value / 127.0f);
    }
    else if (id.rfind("vocoderBandPan", 0) == 0)
    {
        const int b = std::atoi(id.c_str() + 14) - 1;
        if (b >= 0 && b < 16)
            vocoder_.setBandPan(static_cast<size_t>(b), std::clamp((value + 63.0f) / 126.0f, 0.0f, 1.0f));
    }
    else if (id == "masterVolume")
        masterVolume_ = (value <= 1.0f) ? value : (value / 127.0f);

    // EQ parameters
    else if (id == "eqLowFreq")
        masterEQ_.setLowFreqIndex(static_cast<int>(value));
    else if (id == "eqLowGain")
        masterEQ_.setLowGainDB((value - 64.0f) * 12.0f / 63.0f);
    else if (id == "eqHighFreq")
        masterEQ_.setHighFreqIndex(static_cast<int>(value));
    else if (id == "eqHighGain")
        masterEQ_.setHighGainDB((value - 64.0f) * 12.0f / 63.0f);

    // Arpeggiator parameters
    else if (id == "arpOn")
        arpeggiator_.setEnabled(value > 0.5f);
    else if (id == "arpType")
        arpeggiator_.setType(static_cast<ArpType>(std::min(5, static_cast<int>(value))));
    else if (id == "arpRange")
        arpeggiator_.setOctaveRange(static_cast<int>(value));
    else if (id == "arpGate")
        arpeggiator_.setGateTime(value / 127.0f);
    else if (id == "arpLatch")
        arpeggiator_.setLatch(value > 0.5f);
    else if (id == "arpResolution")
    {
        int idx = static_cast<int>(value);
        arpeggiator_.setSyncResolution(idx);
    }
    else if (id == "arpSwing")
        arpeggiator_.setSwing(value);
    else if (id == "arpKeySync")
        arpeggiator_.setKeySync(value > 0.5f);
    else if (id == "arpLastStep")
        arpeggiator_.setLastStep(static_cast<int>(value));
    else if (id == "arpStep1")
        arpeggiator_.setStepMask(0, value > 0.5f);
    else if (id == "arpStep2")
        arpeggiator_.setStepMask(1, value > 0.5f);
    else if (id == "arpStep3")
        arpeggiator_.setStepMask(2, value > 0.5f);
    else if (id == "arpStep4")
        arpeggiator_.setStepMask(3, value > 0.5f);
    else if (id == "arpStep5")
        arpeggiator_.setStepMask(4, value > 0.5f);
    else if (id == "arpStep6")
        arpeggiator_.setStepMask(5, value > 0.5f);
    else if (id == "arpStep7")
        arpeggiator_.setStepMask(6, value > 0.5f);
    else if (id == "arpStep8")
        arpeggiator_.setStepMask(7, value > 0.5f);

    // Mod Sequencer parameters
    else if (id == "modSeqOn")
    {
        const bool allow = (synthMode_ != 1);
        modSeq_.setEnabled(allow && (value > 0.5f));
    }
    else if (id == "modSeqType" || id == "seqMotionType")
    {
        ModSeqMode mode = static_cast<ModSeqMode>(std::min(3, static_cast<int>(value)));
        for (int t = 0; t < 6; ++t)
        {
            modSeq_.getTrack(t).mode = mode;
        }
    }
    else if (id == "seqLastStep")
    {
        const int len = std::clamp(static_cast<int>(value), 1, 16);
        seqLastStep_ = len;
        for (int t = 0; t < 6; ++t)
        {
            modSeq_.getTrack(t).length = len;
        }
    }
    else if (id == "seq1Knob" || id == "seq2Knob" || id == "seq3Knob")
    {
        const int row = (id[3] - '1');
        const int destIdx = std::clamp(static_cast<int>(value), 0, 30);
        modSeq_.getTrack(row).destination = static_cast<ModSeqDest>(destIdx);
    }
    else if (id == "seq1Motion" || id == "seq2Motion" || id == "seq3Motion")
    {
        const int row = (id[3] - '1');
        modSeq_.getTrack(row).motion = static_cast<ModSeqMotion>(std::clamp(static_cast<int>(value), 0, 1));
    }
    else if (id.size() >= 9 && id.rfind("seq", 0) == 0 && id.compare(4, 4, "Step") == 0)
    {
        const int row = id[3] - '1';
        const int step = std::atoi(id.c_str() + 8) - 1;
        if (row >= 0 && row < 3 && step >= 0 && step < 16)
        {
            // Normalizacion por rango del destino (igual que SynthEngine::configureTimbreSeq):
            // +-24 st en Pitch/OSC2Semi, +-50 en OSC2Tune, +-63 en el resto.
            const float stepRange = modSeqStepRange(modSeq_.getTrack(row).destination);
            modSeq_.getTrack(row).steps[step] = std::clamp((value + stepRange) / (2.0f * stepRange), 0.0f, 1.0f);
        }
    }
    else if (id == "scaleType")
    {
        voiceParams_.scaleType = std::clamp(static_cast<int>(value), 0, 9);
    }
    else if (id == "scaleKey")
    {
        voiceParams_.scaleKey = std::clamp(static_cast<int>(value), 0, 11);
    }
    else if (id == "seqRunMode")
    {
        const bool oneShot = (value < 0.5f);  // 0 = 1Shot, 1 = Loop
        for (int t = 0; t < 6; ++t)
        {
            modSeq_.getTrack(t).oneShot = oneShot;
        }
    }
    else if (id == "modSeqResolution")
    {
        modSeq_.setSyncResolution(static_cast<int>(value));
    }
    else if (id == "seqKeySync")
    {
        seqKeySync_ = std::clamp(static_cast<int>(value), 0, 3);
    }
    else if (id == "ampGate")
        voiceParams_.ampGate = (value > 0.5f);
    else if (id == "pitchTranspose")
        voiceParams_.pitchTranspose = std::clamp(value, -24.0f, 24.0f);
    else if (id == "pitchTune")
        voiceParams_.pitchTune = std::clamp(value, -50.0f, 50.0f);
    else if (id == "pitchBendRange")
        voiceParams_.pitchBendRange = std::clamp(value, -12.0f, 12.0f);
    else if (id == "vibratoInt")
        voiceParams_.vibratoInt = std::clamp(value / 63.0f, -1.0f, 1.0f);
    else if (id == "seq1Dest" || id == "seq2Dest" || id == "seq3Dest")
    {
        const int row = (id[3] - '1');
        const int destIdx = std::clamp(static_cast<int>(value), 0, 30);
        modSeq_.getTrack(row).destination = static_cast<ModSeqDest>(destIdx);
    }
}


}  // namespace ABDMS2000
