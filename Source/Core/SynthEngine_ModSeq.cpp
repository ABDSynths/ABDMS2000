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

void SynthEngine::configureTimbreSeq(bool second, size_t firstTrack) noexcept
{
    const int mode = static_cast<int>(paramValue(second, ParamIDs::modSeqType, 0.0f));
    // En el hardware Korg MS2000 (byte 52 bit 6) y en ParameterRegistry ("1Shot"=0, "Loop"=1): 0 = 1Shot, 1 = Loop
    const bool oneShot = (paramValue(second, ParamIDs::seqRunMode, 1.0f) < 0.5f);
    const int lastStep =
        static_cast<int>(std::max(1.0f, std::min(16.0f, paramValue(second, ParamIDs::seqLastStep, 16.0f))));

    const auto readCtxFloat = [this](const char *id, float def) noexcept -> float
    {
        return (activeParamCtx_ != nullptr && activeParamCtx_->getFloat != nullptr)
                   ? activeParamCtx_->getFloat(activeParamCtx_->userData, id, def)
                   : def;
    };

    const auto &timbreRows = seqParamPtrs_[second ? 1 : 0];
    for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
    {
        ModSeqTrack &track = modSeq_.getTrack(firstTrack + row);
        const auto &rowPtrs = timbreRows[row];

        auto readRowField = [&](std::atomic<float> *ptr, const char *suffix, float def) noexcept -> float
        {
            if (ptr != nullptr)
                return ptr->load(std::memory_order_relaxed);
            if (activeParamCtx_ == nullptr || activeParamCtx_->getFloat == nullptr)
                return def;
            char idBuf[48] {};
            if (second)
                std::snprintf(idBuf, sizeof(idBuf), "t2Seq%d%s", static_cast<int>(row) + 1, suffix);
            else
                std::snprintf(idBuf, sizeof(idBuf), "seq%d%s", static_cast<int>(row) + 1, suffix);
            return readCtxFloat(idBuf, def);
        };

        const float rawDest = readRowField(rowPtrs.dest, "Dest", 0.0f);
        const float rawMotion = readRowField(rowPtrs.motion, "Motion", 0.0f);

        const int destIndex = static_cast<int>(std::max(0.0f, std::min(30.0f, rawDest)));
        track.destination = static_cast<ModSeqDest>(destIndex);
        track.motion = static_cast<ModSeqMotion>(static_cast<int>(rawMotion));
        track.mode = static_cast<ModSeqMode>(std::min(3, mode));
        track.oneShot = oneShot;
        track.length = lastStep;

        const float stepRange = modSeqStepRange(track.destination);
        for (size_t s = 0; s < ModSequencer::NUM_STEPS; ++s)
        {
            float raw = 0.0f;
            if (rowPtrs.steps[s] != nullptr)
            {
                raw = rowPtrs.steps[s]->load(std::memory_order_relaxed);
            }
            else if (activeParamCtx_ != nullptr && activeParamCtx_->getFloat != nullptr)
            {
                char stepBuf[48] {};
                if (second)
                    std::snprintf(stepBuf, sizeof(stepBuf), "t2Seq%dStep%d", static_cast<int>(row) + 1, static_cast<int>(s) + 1);
                else
                    std::snprintf(stepBuf, sizeof(stepBuf), "seq%dStep%d", static_cast<int>(row) + 1, static_cast<int>(s) + 1);
                raw = readCtxFloat(stepBuf, 0.0f);
            }
            track.steps[s] = DSPUtils::clamp((raw + stepRange) / (2.0f * stepRange), 0.0f, 1.0f);
        }
    }
}

/**
 * Aplica la salida de las 3 filas del timbre.
 *
 * Los destinos que el motor calcula **por muestra** (pitch, niveles, cutoff, amp, pan,
 * LFO2…) viajan en `SeqModulation` y los aplica `Voice`; los que son de bloque
 * (resonancia, EG, portamento, intensidad de los patch, LFO1) se aplican aquí. El
 * alcance de cada uno es el del mejor equivalente del motor y las escalas siguen las
 * mismas que la matriz de patch (±24 st de pitch, ±5 octavas de cutoff, ±1 de amp).
 * `OSC1 CTRL2` y `STEP RUN` no tienen equivalente y se declaran no modelados.
 */
void SynthEngine::applySeqModulation(bool second, VoiceParameters &vp) noexcept
{
    vp.seq = {};
    const size_t firstTrack = second ? ModSequencer::TIMBRE2_TRACK : ModSequencer::TIMBRE1_TRACK;
    bool lengthModulated = false;
    float lengthAmount = 0.0f;

    for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
    {
        const ModSeqDest dest = modSeq_.getTrack(firstTrack + row).destination;
        if (dest == ModSeqDest::None)
            continue;

        const float value = DSPUtils::clamp((modSeq_.getTrackOutput(firstTrack + row) - 0.5f) * 2.0f, -1.0f, 1.0f);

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
            break;  // ±50 cents
        case ModSeqDest::OSC1Ctrl1:
            vp.seq.osc1Ctrl1 = value;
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
            vp.filterResonance = DSPUtils::clamp(vp.filterResonance + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Int:
            vp.eg1FilterIntensity = DSPUtils::clamp(vp.eg1FilterIntensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::KbdTrk:
            vp.filterKbdTrack = DSPUtils::clamp(vp.filterKbdTrack + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Portamento:
            vp.portamentoTime = DSPUtils::clamp(vp.portamentoTime + (value * 64.0f), 0.0f, 127.0f);
            break;
        case ModSeqDest::LFO1Freq:
            vp.lfo1FreqHz = DSPUtils::clamp(vp.lfo1FreqHz * std::pow(2.0f, value * Constants::kLfoModMaxOctaves),
                                            Constants::kLfoDefaultMinFrequencyHz,
                                            Constants::kLfoHardwareMaxFrequencyHz);
            break;

        // Tiempos/niveles de envolvente: desplazamiento aditivo en rango normalizado [0..1]
        // (permite modular Attack/Decay incluso cuando el knob base vale 0).
        case ModSeqDest::EG1Attack:
            vp.eg1Attack = DSPUtils::clamp(vp.eg1Attack + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Decay:
            vp.eg1Decay = DSPUtils::clamp(vp.eg1Decay + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Sustain:
            vp.eg1Sustain = DSPUtils::clamp(vp.eg1Sustain + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG1Release:
            vp.eg1Release = DSPUtils::clamp(vp.eg1Release + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Attack:
            vp.eg2Attack = DSPUtils::clamp(vp.eg2Attack + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Decay:
            vp.eg2Decay = DSPUtils::clamp(vp.eg2Decay + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Sustain:
            vp.eg2Sustain = DSPUtils::clamp(vp.eg2Sustain + value, 0.0f, 1.0f);
            break;
        case ModSeqDest::EG2Release:
            vp.eg2Release = DSPUtils::clamp(vp.eg2Release + value, 0.0f, 1.0f);
            break;

        case ModSeqDest::Patch1Int:
            vp.patchSlots[0].intensity = DSPUtils::clamp(vp.patchSlots[0].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch2Int:
            vp.patchSlots[1].intensity = DSPUtils::clamp(vp.patchSlots[1].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch3Int:
            vp.patchSlots[2].intensity = DSPUtils::clamp(vp.patchSlots[2].intensity + value, -1.0f, 1.0f);
            break;
        case ModSeqDest::Patch4Int:
            vp.patchSlots[3].intensity = DSPUtils::clamp(vp.patchSlots[3].intensity + value, -1.0f, 1.0f);
            break;

        case ModSeqDest::StepLength:
            lengthModulated = true;
            lengthAmount = value;
            break;

        case ModSeqDest::OSC1Ctrl2:
            vp.seq.osc1Ctrl2 = value;
            break;

        case ModSeqDest::None:
        default:
            break;
        }
    }

    // "STEP LENGTH" desplaza el último paso de las tres filas del timbre (±6, real).
    if (lengthModulated)
    {
        const int lastStep =
            static_cast<int>(std::max(1.0f, std::min(16.0f, paramValue(second, ParamIDs::seqLastStep, 16.0f))));
        const int shifted = static_cast<int>(std::round(lastStep + (lengthAmount * 6.0f)));
        const int length = std::max(1, std::min(16, shifted));
        for (size_t row = 0; row < ModSequencer::TRACKS_PER_TIMBRE; ++row)
            modSeq_.getTrack(firstTrack + row).length = length;
    }
}


}  // namespace ABDMS2000
