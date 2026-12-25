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

void WasmEngineInstance::setParam(const char *paramId, float value)
{
    if (!paramId)
        return;
    std::string id(paramId);

    // Arp tempo is not a patch parameter but a global clock setting
    if (id == "arpTempo")
    {
        setTempoBPM(value);
        return;
    }

    if (id == "osc1Wave")
        voiceParams_.osc1Type = static_cast<OSC1Type>(std::min(7, static_cast<int>(value)));
    else if (id == "osc1Ctrl1")
        voiceParams_.osc1Ctrl1 = value / 127.0f;
    else if (id == "osc1Ctrl2")
        voiceParams_.osc1Ctrl2 = value / 127.0f;
    else if (id == "osc1DwgsWave")
    {
        const int maxDwgs = (synthMode_ == 2) ? 511 : 63;
        voiceParams_.osc1DwgsIndex = std::clamp(static_cast<int>(value), 0, maxDwgs);
    }
    else if (id == "osc2Wave")
        voiceParams_.osc2Wave = static_cast<VAWaveform>(std::min(2, static_cast<int>(value)));
    else if (id == "osc2Semitone")
        voiceParams_.osc2Semitone = value;
    else if (id == "osc2Tune")
        voiceParams_.osc2Tune = value;
    else if (id == "osc2ModType")
        voiceParams_.osc2ModMode = static_cast<OSC2ModulationMode>(std::min(3, static_cast<int>(value)));
    else if (id == "mixOsc1Level")
        voiceParams_.osc1Level = value / 127.0f;
    else if (id == "mixOsc2Level")
        voiceParams_.osc2Level = value / 127.0f;
    else if (id == "mixNoiseLevel")
        voiceParams_.noiseLevel = value / 127.0f;
    else if (id == "filterType")
        voiceParams_.filterType = static_cast<FilterType>(std::min(3, static_cast<int>(value)));
    else if (id == "filterCutoff")
        voiceParams_.filterCutoffNorm = value / 127.0f;
    else if (id == "filterResonance")
        voiceParams_.filterResonance = value / 127.0f;
    else if (id == "filterEg1Int")
        voiceParams_.eg1FilterIntensity = value / 63.0f;
    else if (id == "filterKeyTrack")
        voiceParams_.filterKbdTrack = value / 63.0f;
    else if (id == "filterVelo")
        voiceParams_.filterVeloSens = value / 63.0f;
    else if (id == "ampLevel")
        voiceParams_.ampLevel = value / 127.0f;
    else if (id == "ampPan")
        voiceParams_.panpot = value / 64.0f;
    else if (id == "ampDistortion")
        voiceParams_.distortionOn = (value > 0.5f);
    else if (id == "ampVelo")
        voiceParams_.ampVeloSens = value / 63.0f;
    else if (id == "ampKeyTrack")
        voiceParams_.ampKeyTrack = value / 63.0f;
    else if (id == "eg1Attack")
        voiceParams_.eg1Attack = value / 127.0f;
    else if (id == "eg1Decay")
        voiceParams_.eg1Decay = value / 127.0f;
    else if (id == "eg1Sustain")
        voiceParams_.eg1Sustain = value / 127.0f;
    else if (id == "eg1Release")
        voiceParams_.eg1Release = value / 127.0f;
    else if (id == "eg2Attack")
        voiceParams_.eg2Attack = value / 127.0f;
    else if (id == "eg2Decay")
        voiceParams_.eg2Decay = value / 127.0f;
    else if (id == "eg2Sustain")
        voiceParams_.eg2Sustain = value / 127.0f;
    else if (id == "eg1Reset")
        voiceParams_.eg1Reset = value > 0.5f;
    else if (id == "eg2Reset")
        voiceParams_.eg2Reset = value > 0.5f;
    else if (id == "eg2Release")
        voiceParams_.eg2Release = value / 127.0f;
    else if (id == "lfo1Wave")
    {
        const int w = std::clamp(static_cast<int>(value), 0, 3);
        voiceParams_.lfo1Wave = static_cast<LFOWaveform>(w);
    }
    else if (id == "lfo1Freq")
        voiceParams_.lfo1FreqHz = FirmwareTables::getHardwareLfo1FreqHz(value);
    else if (id == "lfo1KeySync")
        voiceParams_.lfo1KeySync = static_cast<KeySyncMode>(std::clamp(static_cast<int>(value), 0, 3));
    else if (id == "lfo1TempoSync")
        voiceParams_.lfo1TempoSync = (value > 0.5f);
    else if (id == "lfo1SyncNote")
        voiceParams_.lfo1SyncNote = std::clamp(static_cast<int>(value), 0, 14);
    else if (id == "lfo2Wave")
    {
        const int w = std::clamp(static_cast<int>(value), 0, 3);
        voiceParams_.lfo2Wave = static_cast<LFOWaveformLFO2>(w);
    }
    else if (id == "lfo2Freq")
        voiceParams_.lfo2FreqHz = FirmwareTables::getHardwareLfo2FreqHz(value);
    else if (id == "lfo2KeySync")
        voiceParams_.lfo2KeySync = static_cast<KeySyncMode>(std::clamp(static_cast<int>(value), 0, 3));
    else if (id == "lfo2TempoSync")
        voiceParams_.lfo2TempoSync = (value > 0.5f);
    else if (id == "lfo2SyncNote")
        voiceParams_.lfo2SyncNote = std::clamp(static_cast<int>(value), 0, 14);
    else if (id == "patch1Source")
        voiceParams_.patchSlots[0].source = static_cast<PatchSource>(std::clamp(static_cast<int>(value), 0, 7));
    else if (id == "patch1Dest" || id == "patch1Destination")
    {
        voiceParams_.patchSlots[0].destination =
            static_cast<PatchDestination>(std::clamp(static_cast<int>(value), 0, 7));
        voiceParams_.patchSlots[0].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[0].destination), patchRawIntensity_[0]);
    }
    else if (id == "patch1Int" || id == "patch1Intensity")
    {
        // Ley exacta de la ROM 0x2BD1C/0x2C71C/0x2C11C segun destino (igual que SynthEngine)
        patchRawIntensity_[0] = std::clamp(value, -63.0f, 63.0f);
        voiceParams_.patchSlots[0].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[0].destination), patchRawIntensity_[0]);
    }
    else if (id == "patch2Source")
        voiceParams_.patchSlots[1].source = static_cast<PatchSource>(std::clamp(static_cast<int>(value), 0, 7));
    else if (id == "patch2Dest" || id == "patch2Destination")
    {
        voiceParams_.patchSlots[1].destination =
            static_cast<PatchDestination>(std::clamp(static_cast<int>(value), 0, 7));
        voiceParams_.patchSlots[1].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[1].destination), patchRawIntensity_[1]);
    }
    else if (id == "patch2Int" || id == "patch2Intensity")
    {
        patchRawIntensity_[1] = std::clamp(value, -63.0f, 63.0f);
        voiceParams_.patchSlots[1].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[1].destination), patchRawIntensity_[1]);
    }
    else if (id == "patch3Source")
        voiceParams_.patchSlots[2].source = static_cast<PatchSource>(std::clamp(static_cast<int>(value), 0, 7));
    else if (id == "patch3Dest" || id == "patch3Destination")
    {
        voiceParams_.patchSlots[2].destination =
            static_cast<PatchDestination>(std::clamp(static_cast<int>(value), 0, 7));
        voiceParams_.patchSlots[2].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[2].destination), patchRawIntensity_[2]);
    }
    else if (id == "patch3Int" || id == "patch3Intensity")
    {
        patchRawIntensity_[2] = std::clamp(value, -63.0f, 63.0f);
        voiceParams_.patchSlots[2].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[2].destination), patchRawIntensity_[2]);
    }
    else if (id == "patch4Source")
        voiceParams_.patchSlots[3].source = static_cast<PatchSource>(std::clamp(static_cast<int>(value), 0, 7));
    else if (id == "patch4Dest" || id == "patch4Destination")
    {
        voiceParams_.patchSlots[3].destination =
            static_cast<PatchDestination>(std::clamp(static_cast<int>(value), 0, 7));
        voiceParams_.patchSlots[3].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[3].destination), patchRawIntensity_[3]);
    }
    else if (id == "patch4Int" || id == "patch4Intensity")
    {
        patchRawIntensity_[3] = std::clamp(value, -63.0f, 63.0f);
        voiceParams_.patchSlots[3].intensity = FirmwareTables::getHardwarePatchIntensityNorm(
            static_cast<int>(voiceParams_.patchSlots[3].destination), patchRawIntensity_[3]);
    }
    else if (id == "portamentoTime")
        voiceParams_.portamentoTime = value;
    else if (id == "pitchBend")
        voiceParams_.pitchBendValue = std::clamp(value, -1.0f, 1.0f);
    else if (id == "modWheel")
        voiceParams_.modWheelValue = std::clamp(value / 127.0f, 0.0f, 1.0f);
    else if (id == "voiceMode")
        voiceManager_.setAssignMode(static_cast<VoiceAssignMode>(std::min(2, static_cast<int>(value))));
    else if (id == "triggerMode")
        voiceManager_.setTriggerMode(value > 0.5f ? TriggerMode::Multi : TriggerMode::Single);
    else if (id == "keyPriority")
    {
        const int v = static_cast<int>(value + 0.5f);
        voiceManager_.setKeyPriority(
            v == 1 ? KeyPriority::Low : (v == 2 ? KeyPriority::High : KeyPriority::Last));
    }
    else if (id == "synthMode")
    {
        synthMode_ = static_cast<int>(value);
        size_t poly = (synthMode_ == 2) ? VoiceManager::MAX_EXPANDED_VOICES : VoiceManager::NUM_HW_VOICES;
        voiceManager_.setMaxPolyphony(poly);
        voiceManager_.setSynthMode(synthMode_);
        vocoder_.set8BandMode(synthMode_ == 1);
        if (synthMode_ != 2 && voiceParams_.osc1DwgsIndex > 63)
        {
            voiceParams_.osc1DwgsIndex = 63;
        }
        if (synthMode_ == 1)
        {
            modSeq_.setEnabled(false);
        }
        arpeggiator_.setStepMaskEnabled(synthMode_ != 0);
    }
    else if (id == "unisonDetune")
        voiceManager_.setUnisonDetune(value);
    else if (id == "unisonSpread")
        voiceManager_.setUnisonSpread(value);
    else
        setEffectAndModParam(id, value);
}

}  // namespace ABDMS2000
