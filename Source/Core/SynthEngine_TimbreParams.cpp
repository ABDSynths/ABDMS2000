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
bool buildTimbre2ParamId(const char *id, char *buf, size_t bufSize) noexcept
{
    if (id == nullptr || bufSize < 4)
        return false;
    const size_t len = std::strlen(id);
    if (len + 3 > bufSize)
        return false;
    buf[0] = 't';
    buf[1] = '2';
    if (len > 0)
    {
        const unsigned char c0 = static_cast<unsigned char>(id[0]);
        buf[2] = static_cast<char>((c0 >= 'a' && c0 <= 'z') ? (c0 - 'a' + 'A') : c0);
        std::memcpy(buf + 3, id + 1, len);
    }
    else
    {
        buf[2] = '\0';
    }
    return true;
}
}  // namespace

float SynthEngine::paramValueById(const char *id, float defaultVal) const noexcept
{
    if (id == nullptr)
        return defaultVal;
    const auto it = paramCache_.find(std::string_view(id));
    if (it != paramCache_.end() && it->second != nullptr)
        return it->second->load(std::memory_order_relaxed);
    if (activeParamCtx_ != nullptr && activeParamCtx_->getFloat != nullptr)
        return activeParamCtx_->getFloat(activeParamCtx_->userData, id, defaultVal);
    return defaultVal;
}

float SynthEngine::paramValue(bool second, const char *id, float defaultVal) const noexcept
{
    if (id == nullptr)
        return defaultVal;
    const std::string_view keyView(id);
    const auto &cache = second ? timbre2ParamCache_ : paramCache_;
    const auto it = cache.find(keyView);
    if (it != cache.end() && it->second != nullptr)
        return it->second->load(std::memory_order_relaxed);
    if (activeParamCtx_ != nullptr && activeParamCtx_->getFloat != nullptr)
    {
        if (!second)
            return activeParamCtx_->getFloat(activeParamCtx_->userData, id, defaultVal);
        char t2Buf[64] {};
        if (buildTimbre2ParamId(id, t2Buf, sizeof(t2Buf)))
            return activeParamCtx_->getFloat(activeParamCtx_->userData, t2Buf, defaultVal);
    }
    return defaultVal;
}

/**
 * Parámetros de un timbre. Los dos timbres leen **el mismo** vocabulario: uno con los
 * ids tal cual y el otro con el prefijo `t2`, que es exactamente cómo el programa real
 * guarda dos bloques de 108 B idénticos en estructura.
 */
void SynthEngine::readTimbreParams(bool second, VoiceParameters &vp) noexcept
{
    vp.seq = {};
    auto P = [this, second](const char *id, float def) { return paramValue(second, id, def); };

    const bool portaOn = (P(ParamIDs::portamentoOn, 1.0f) > 0.5f);
    vp.portamentoTime = portaOn ? P(ParamIDs::portamentoTime, 0.0f) : 0.0f;
    vp.pitchTranspose = P(ParamIDs::pitchTranspose, 0.0f);
    vp.pitchTune = P(ParamIDs::pitchTune, 0.0f);
    vp.pitchBendRange = P(ParamIDs::pitchBendRange, 2.0f);
    vp.vibratoInt = DSPUtils::clamp(P(ParamIDs::vibratoInt, 0.0f) / 63.0f, -1.0f, 1.0f);

    // OSC 1 — 8 algoritmos: Saw=0, Pulse=1, Tri=2, Sine=3, VoxWave=4, DWGS=5, Noise=6, AudioIn=7
    int o1w = static_cast<int>(P(ParamIDs::osc1Wave, 0.0f));
    vp.osc1Type = static_cast<OSC1Type>(std::min(o1w, 7));
    const int synthModeForDwgs = static_cast<int>(paramValueById(ParamIDs::synthMode, 0.0f));
    const int maxDwgsIdx = (synthModeForDwgs == 2) ? 511 : 63;
    vp.osc1DwgsIndex = std::clamp(static_cast<int>(P(ParamIDs::osc1DwgsWave, 0.0f)), 0, maxDwgsIdx);
    vp.osc1Ctrl1 = conversion::normalizedToDomain("osc1Ctrl1", P(ParamIDs::osc1Ctrl1, 0.0f) / 127.0f);
    vp.osc1Ctrl2 = conversion::normalizedToDomain("osc1Ctrl2", P(ParamIDs::osc1Ctrl2, 0.0f) / 127.0f);
    vp.osc1Level = conversion::normalizedToDomain("mixOsc1Level", P(ParamIDs::mixOsc1Level, 127.0f) / 127.0f);

    // OSC 2
    int o2w = static_cast<int>(P(ParamIDs::osc2Wave, 0.0f));
    vp.osc2Wave = static_cast<VAWaveform>(std::min(o2w, 2));
    vp.osc2Semitone = P(ParamIDs::osc2Semitone, 0.0f);
    vp.osc2Tune = P(ParamIDs::osc2Tune, 0.0f);
    int modMode = static_cast<int>(P(ParamIDs::osc2ModType, 0.0f));
    vp.osc2ModMode = static_cast<OSC2ModulationMode>(std::min(modMode, 3));
    vp.osc2Level = conversion::normalizedToDomain("mixOsc2Level", P(ParamIDs::mixOsc2Level, 0.0f) / 127.0f);

    // Noise
    vp.noiseLevel = conversion::normalizedToDomain("mixNoiseLevel", P(ParamIDs::mixNoiseLevel, 0.0f) / 127.0f);

    // Filter
    int fType = static_cast<int>(P(ParamIDs::filterType, 0.0f));
    vp.filterType = static_cast<FilterType>(fType);
    vp.filterCutoffNorm = P(ParamIDs::filterCutoff, 127.0f) / 127.0f;
    float resNorm = P(ParamIDs::filterResonance, 0.0f) / 127.0f;
    vp.filterResonance = conversion::normalizedToDomain("filterResonance", resNorm);
    float eg1IntNorm = (P(ParamIDs::filterEg1Int, 0.0f) + 63.0f) / 126.0f;
    vp.eg1FilterIntensity = conversion::normalizedToDomain("filterEg1Int", eg1IntNorm);
    float kbdTrackNorm = (P(ParamIDs::filterKeyTrack, 0.0f) + 63.0f) / 126.0f;
    vp.filterKbdTrack = conversion::normalizedToDomain("filterKeyTrack", kbdTrackNorm);
    float filterVeloNorm = (P(ParamIDs::filterVelo, 0.0f) + 63.0f) / 126.0f;
    vp.filterVeloSens = conversion::normalizedToDomain("filterVelo", filterVeloNorm);

    // EG1
    vp.eg1Attack = conversion::normalizedToDomain("eg1Attack", P(ParamIDs::eg1Attack, 0.0f) / 127.0f);
    vp.eg1Decay = conversion::normalizedToDomain("eg1Decay", P(ParamIDs::eg1Decay, 40.0f) / 127.0f);
    vp.eg1Sustain = conversion::normalizedToDomain("eg1Sustain", P(ParamIDs::eg1Sustain, 0.0f) / 127.0f);
    vp.eg1Release = conversion::normalizedToDomain("eg1Release", P(ParamIDs::eg1Release, 40.0f) / 127.0f);

    // EG2
    vp.eg2Attack = conversion::normalizedToDomain("eg2Attack", P(ParamIDs::eg2Attack, 0.0f) / 127.0f);
    vp.eg2Decay = conversion::normalizedToDomain("eg2Decay", P(ParamIDs::eg2Decay, 40.0f) / 127.0f);
    vp.eg2Sustain = conversion::normalizedToDomain("eg2Sustain", P(ParamIDs::eg2Sustain, 127.0f) / 127.0f);
    vp.eg2Release = conversion::normalizedToDomain("eg2Release", P(ParamIDs::eg2Release, 40.0f) / 127.0f);

    // Reset de envolvente al re-disparar (FLAGS bits 4 y 5): 1 = desde 0.0.
    vp.eg1Reset = P(ParamIDs::eg1Reset, 0.0f) > 0.5f;
    vp.eg2Reset = P(ParamIDs::eg2Reset, 0.0f) > 0.5f;

    // LFO1: Saw=0, Square=1, Triangle=2, SampleHold=3
    int l1w = static_cast<int>(P(ParamIDs::lfo1Wave, 2.0f));
    vp.lfo1Wave = static_cast<LFOWaveform>(std::min(l1w, 3));
    vp.lfo1KeySync = static_cast<KeySyncMode>(static_cast<int>(P(ParamIDs::lfo1KeySync, 2.0f)));
    float l1RawKnob = P(ParamIDs::lfo1Freq, 40.0f);
    vp.lfo1FreqHz = FirmwareTables::getHardwareLfo1FreqHz(l1RawKnob);
    vp.lfo1TempoSync = (P(ParamIDs::lfo1TempoSync, 0.0f) > 0.5f);
    vp.lfo1SyncNote = static_cast<int>(P(ParamIDs::lfo1SyncNote, 4.0f));

    // LFO2: Saw=0, SquarePlus=1, Sine=2, SampleHold=3
    int l2w = static_cast<int>(P(ParamIDs::lfo2Wave, 2.0f));
    vp.lfo2Wave = static_cast<LFOWaveformLFO2>(std::min(l2w, 3));
    vp.lfo2KeySync = static_cast<KeySyncMode>(static_cast<int>(P(ParamIDs::lfo2KeySync, 2.0f)));
    float l2RawKnob = P(ParamIDs::lfo2Freq, 40.0f);
    vp.lfo2FreqHz = FirmwareTables::getHardwareLfo2FreqHz(l2RawKnob);
    vp.lfo2TempoSync = (P(ParamIDs::lfo2TempoSync, 0.0f) > 0.5f);
    vp.lfo2SyncNote = static_cast<int>(P(ParamIDs::lfo2SyncNote, 4.0f));

    // Amp
    vp.ampLevel = conversion::normalizedToDomain("ampLevel", P(ParamIDs::ampLevel, 100.0f) / 127.0f);
    vp.panpot = P(ParamIDs::ampPan, 0.0f) / 64.0f;
    vp.distortionOn = (P(ParamIDs::ampDistortion, 0.0f) > 0.5f);
    vp.ampGate = (P(ParamIDs::ampGate, 0.0f) > 0.5f);
    float ampKbdNorm = (P(ParamIDs::ampKeyTrack, 0.0f) + 63.0f) / 126.0f;
    vp.ampKeyTrack = conversion::normalizedToDomain("ampKeyTrack", ampKbdNorm);
    float ampVeloNorm = (P(ParamIDs::ampVelo, 0.0f) + 63.0f) / 126.0f;
    vp.ampVeloSens = conversion::normalizedToDomain("ampVelo", ampVeloNorm);

    // Wheels y escala global (comunes a los dos timbres)
    vp.pitchBendValue = pitchBendValue_.load(std::memory_order_relaxed);
    vp.modWheelValue =
        std::max(modWheelValue_.load(std::memory_order_relaxed), aftertouchValue_.load(std::memory_order_relaxed));
    vp.scaleType = static_cast<int>(paramValueById(ParamIDs::scaleType, 0.0f));
    vp.scaleKey = static_cast<int>(paramValueById(ParamIDs::scaleKey, 0.0f));

    // Virtual Patch Slots 1-4
    const char *slotSource[4] = {
        ParamIDs::patch1Source, ParamIDs::patch2Source, ParamIDs::patch3Source, ParamIDs::patch4Source};
    const char *slotDestination[4] = {ParamIDs::patch1Destination,
                                      ParamIDs::patch2Destination,
                                      ParamIDs::patch3Destination,
                                      ParamIDs::patch4Destination};
    const char *slotIntensity[4] = {
        ParamIDs::patch1Intensity, ParamIDs::patch2Intensity, ParamIDs::patch3Intensity, ParamIDs::patch4Intensity};
    const float sourceDefault[4] = {0.0f, 1.0f, 2.0f, 3.0f};
    const float destinationDefault[4] = {4.0f, 4.0f, 0.0f, 7.0f};
    for (size_t s = 0; s < 4; ++s)
    {
        vp.patchSlots[s].source = static_cast<PatchSource>(static_cast<int>(P(slotSource[s], sourceDefault[s])));
        const int dstIdx = static_cast<int>(P(slotDestination[s], destinationDefault[s]));
        vp.patchSlots[s].destination = static_cast<PatchDestination>(dstIdx);
        vp.patchSlots[s].intensity = FirmwareTables::getHardwarePatchIntensityNorm(dstIdx, P(slotIntensity[s], 0.0f));
    }
}

/**
 * Vuelca las 3 filas del timbre en sus pistas del secuenciador. Los pasos viajan como
 * byte real (−63..+63) y aquí se guardan normalizados 0..1, que es como los consume
 * `ModSequencer`; a la salida se vuelven a bipolar con el rango del destino.
 */

}  // namespace ABDMS2000
