#include "WasmEngineInstance.h"
#include <algorithm>
#include <cmath>
#include "../Core/HardwareConstants.h"

namespace ABDMS2000
{

void WasmEngineInstance::applyModSeq(VoiceParameters &vp)
{
    vp.seq = {};
    bool lengthModulated = false;
    float lengthAmount = 0.0f;

    for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
    {
        const ModSeqDest dest = modSeq_.getTrack(row).destination;
        if (dest == ModSeqDest::None)
            continue;

        const float value = std::clamp((modSeq_.getTrackOutput(row) - 0.5f) * 2.0f, -1.0f, 1.0f);

        switch (dest)
        {
        case ModSeqDest::Pitch:
            vp.seq.pitch = value;
            break;
        case ModSeqDest::OSC2Semi:
            vp.seq.osc2Pitch = value;
            break;
        case ModSeqDest::OSC2Tune:
            vp.seq.osc2Tune = value * 0.5f;
            break;
        case ModSeqDest::OSC1Ctrl1:
            vp.seq.osc1Ctrl1 = value;
            break;
        case ModSeqDest::OSC1Ctrl2:
            vp.seq.osc1Ctrl2 = value;
            break;
        case ModSeqDest::OSC1Level:
            vp.seq.osc1Level = value;
            break;
        case ModSeqDest::OSC2Level:
            vp.seq.osc2Level = value;
            break;
        case ModSeqDest::NoiseLevel:
            vp.seq.noiseLevel = value;
            break;
        case ModSeqDest::Cutoff:
            vp.seq.cutoff = value;
            break;
        case ModSeqDest::AmpLevel:
            vp.seq.amp = value;
            break;
        case ModSeqDest::Panpot:
            vp.seq.pan = value;
            break;
        case ModSeqDest::LFO2Freq:
            vp.seq.lfo2Freq = value;
            break;
        case ModSeqDest::Resonance:
            vp.filterResonance = std::clamp(vp.filterResonance + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Int:
            vp.eg1FilterIntensity = std::clamp(vp.eg1FilterIntensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::KbdTrk:
            vp.filterKbdTrack = std::clamp(vp.filterKbdTrack + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Portamento:
            vp.portamentoTime = std::clamp(vp.portamentoTime + (value * 64.0f), 0.0f, 127.0f);
            break;
        case ModSeqDest::LFO1Freq:
            vp.lfo1FreqHz = std::clamp(vp.lfo1FreqHz * std::pow(2.0f, value * Constants::kLfoModMaxOctaves),
                                       Constants::kLfoDefaultMinFrequencyHz,
                                       Constants::kLfoHardwareMaxFrequencyHz);
            break;
        case ModSeqDest::EG1Attack:
            vp.eg1Attack = std::clamp(vp.eg1Attack + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Decay:
            vp.eg1Decay = std::clamp(vp.eg1Decay + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Sustain:
            vp.eg1Sustain = std::clamp(vp.eg1Sustain + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Release:
            vp.eg1Release = std::clamp(vp.eg1Release + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Attack:
            vp.eg2Attack = std::clamp(vp.eg2Attack + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Decay:
            vp.eg2Decay = std::clamp(vp.eg2Decay + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Sustain:
            vp.eg2Sustain = std::clamp(vp.eg2Sustain + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Release:
            vp.eg2Release = std::clamp(vp.eg2Release + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::Patch1Int:
            vp.patchSlots[0].intensity = std::clamp(vp.patchSlots[0].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch2Int:
            vp.patchSlots[1].intensity = std::clamp(vp.patchSlots[1].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch3Int:
            vp.patchSlots[2].intensity = std::clamp(vp.patchSlots[2].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch4Int:
            vp.patchSlots[3].intensity = std::clamp(vp.patchSlots[3].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::StepLength:
            lengthModulated = true;
            lengthAmount = value;
            break;
        default:
            break;
        }
    }

    if (lengthModulated)
    {
        const int shifted = static_cast<int>(std::round(seqLastStep_ + (lengthAmount * 6.0f)));
        const int length = std::clamp(shifted, 1, 16);
        for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
            modSeq_.getTrack(row).length = length;
    }
}


}  // namespace ABDMS2000
