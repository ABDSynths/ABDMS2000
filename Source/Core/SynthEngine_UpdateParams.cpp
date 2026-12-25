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

void SynthEngine::updateParameters(const abd::synth::ParamReadContext &ctx) noexcept
{
    activeParamCtx_ = &ctx;
    updateParameters();
    activeParamCtx_ = nullptr;
}

void SynthEngine::updateParameters() noexcept
{
    auto getParam = [this](const char *id, float defaultVal = 0.0f) -> float { return paramValueById(id, defaultVal); };

    // Master volume
    masterVolume_.store(getParam(ParamIDs::masterVolume, 0.8f), std::memory_order_relaxed);
    smoothedMasterGain_.setTargetValue(masterVolume_.load(std::memory_order_relaxed));

    // Voice Architecture & Multitimbric Mode
    int synthMode = static_cast<int>(getParam(ParamIDs::synthMode, 0.0f));
    const size_t totalPolyphony = (synthMode == 2) ? VoiceManager::MAX_EXPANDED_VOICES : VoiceManager::NUM_HW_VOICES;

    const int vMode = static_cast<int>(getParam(ParamIDs::voiceMode, 1.0f));

    // Unison: el Timbre 2 tiene su propio detune y reparto estéreo.
    voiceManagerA_.setUnisonDetune(getParam(ParamIDs::unisonDetune, 10.0f));
    voiceManagerB_.setUnisonDetune(paramValue(true, ParamIDs::unisonDetune, 10.0f));
    voiceManagerA_.setUnisonSpread(getParam(ParamIDs::unisonSpread, 0.5f));
    voiceManagerB_.setUnisonSpread(paramValue(true, ParamIDs::unisonSpread, 0.5f));
    voiceManagerA_.setSynthMode(synthMode);
    voiceManagerB_.setSynthMode(synthMode);
    vocoder_.set8BandMode(synthMode == 1);
    // Trigger Mode (byte FLAGS bit 3): 0 = Single (legato, sin re-disparo), 1 = Multi.
    voiceManagerA_.setTriggerMode(getParam(ParamIDs::triggerMode, 1.0f) > 0.5f ? TriggerMode::Multi
                                                                              : TriggerMode::Single);
    voiceManagerB_.setTriggerMode(paramValue(true, ParamIDs::triggerMode, 1.0f) > 0.5f ? TriggerMode::Multi
                                                                                      : TriggerMode::Single);
    // Key Priority (FLAGS bits 0..1), medido en el oraculo: 0 = Last (sigue a la
    // ultima tecla), 1 = Low (la mas grave), 2 = High (la mas aguda); 3 = Last.
    const auto keyPriorityOf = [](float raw)
    {
        const int v = static_cast<int>(raw + 0.5f);
        if (v == 1)
            return KeyPriority::Low;
        if (v == 2)
            return KeyPriority::High;
        return KeyPriority::Last;
    };
    voiceManagerA_.setKeyPriority(keyPriorityOf(getParam(ParamIDs::keyPriority, 0.0f)));
    voiceManagerB_.setKeyPriority(keyPriorityOf(paramValue(true, ParamIDs::keyPriority, 0.0f)));

    // ── Timbre 1 y Timbre 2, cada uno con sus parámetros ──
    readTimbreParams(false, voiceParamsA_);
    readTimbreParams(true, voiceParamsB_);

    // ── Modo de programa (Single / Split / Layer) y reparto de voces ──
    timbreMode_ = static_cast<int>(std::max(0.0f, std::min(2.0f, getParam(ParamIDs::timbreMode, 0.0f))));
    splitKey_ = static_cast<int>(std::max(0.0f, std::min(127.0f, getParam(ParamIDs::splitPoint, 60.0f))));

    // "Timbre Voice" (byte 0x10 bits 6,7): 1+3, 2+2 o 3+1 de las 4 voces del equipo
    // entre los dos timbres cuando está en Split o Layer. En Single / Vocoder las 4
    // voces pertenecen al Timbre 1. En Advanced Mode se reparte el total de voces.
    const bool isDualTimbre =
        (timbreMode_ == 1 || timbreMode_ == 2) && !(getParam(ParamIDs::synthVocoderMode, 0.0f) > 0.5f);
    const int voiceSplit = static_cast<int>(std::max(0.0f, std::min(2.0f, getParam(ParamIDs::timbreVoices, 0.0f))));
    const size_t polyA = !isDualTimbre
                             ? totalPolyphony
                             : ((synthMode == 2) ? (totalPolyphony / 2) : static_cast<size_t>(1 + voiceSplit));
    const size_t polyB = !isDualTimbre ? 1
                                       : ((synthMode == 2) ? (totalPolyphony - totalPolyphony / 2)
                                                           : static_cast<size_t>(3 - voiceSplit));
    voiceManagerA_.setMaxPolyphony(std::max<size_t>(1, polyA));
    voiceManagerB_.setMaxPolyphony(std::max<size_t>(1, polyB));

    // Asignación por timbre (`voiceMode` y `t2VoiceMode`: Mono/Poly/Unison)
    const auto assignModeOf = [](int mode)
    {
        if (mode == 0)
            return VoiceAssignMode::Mono;
        if (mode == 2)
            return VoiceAssignMode::Unison;
        return VoiceAssignMode::Poly;
    };
    voiceManagerA_.setAssignMode(assignModeOf(vMode));
    voiceManagerB_.setAssignMode(assignModeOf(static_cast<int>(paramValue(true, ParamIDs::voiceMode, 1.0f))));

    // Arpeggiator & Mod Sequencer BPM
    // UX-4: arpTarget/arpKeySync/delayTempoSync/delaySyncNote ya son parametros reales del
    // APVTS (registrados en el spec), asi que se leen del cache atomico y no del ValueTree:
    // getProperty() recorre el arbol y no es seguro en el hilo de audio.
    arpTarget_ = std::clamp(static_cast<int>(getParam(ParamIDs::arpTarget, 0.0f)), 0, 2);

    float tempoBpm = tempoBpm_.load(std::memory_order_relaxed);
    if (tempoBpm < 20.0f || tempoBpm > 300.0f)
        tempoBpm = 120.0f;
    voiceParamsA_.bpm = tempoBpm;
    voiceParamsB_.bpm = tempoBpm;
    arpeggiator_.setTempoBPM(tempoBpm);
    arpeggiator_.setEnabled(getParam(ParamIDs::arpOn, 0.0f) > 0.5f);
    arpeggiator_.setType(static_cast<ArpType>(static_cast<int>(getParam(ParamIDs::arpType, 0.0f))));
    arpeggiator_.setOctaveRange(static_cast<int>(getParam(ParamIDs::arpRange, 1.0f)));
    float arpGateNorm = getParam(ParamIDs::arpGate, 100.0f) / 127.0f;
    arpeggiator_.setGateTime(conversion::normalizedToDomain("arpGate", arpGateNorm));
    arpeggiator_.setLatch(getParam(ParamIDs::arpLatch, 0.0f) > 0.5f);
    arpeggiator_.setSyncResolution(static_cast<int>(getParam(ParamIDs::arpResolution, 3.0f)));
    arpeggiator_.setKeySync(getParam(ParamIDs::arpKeySync, 0.0f) > 0.5f);
    arpeggiator_.setSwing(getParam(ParamIDs::arpSwing, 0.0f));

    // microKORG / Advanced 8-step rhythm mask
    const bool allowStepMask = (synthMode != 0);  // Active in microKORG (1) & Advanced (2)
    arpeggiator_.setStepMaskEnabled(allowStepMask);
    arpeggiator_.setLastStep(static_cast<int>(getParam(ParamIDs::arpLastStep, 8.0f)));
    arpeggiator_.setStepMask(0, getParam(ParamIDs::arpStep1, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(1, getParam(ParamIDs::arpStep2, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(2, getParam(ParamIDs::arpStep3, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(3, getParam(ParamIDs::arpStep4, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(4, getParam(ParamIDs::arpStep5, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(5, getParam(ParamIDs::arpStep6, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(6, getParam(ParamIDs::arpStep7, 1.0f) > 0.5f);
    arpeggiator_.setStepMask(7, getParam(ParamIDs::arpStep8, 1.0f) > 0.5f);

    // Mod Sequencer: tres filas por timbre, cada timbre con su propia resolución de reloj.
    configureTimbreSeq(false, ModSequencer::TIMBRE1_TRACK);
    configureTimbreSeq(true, ModSequencer::TIMBRE2_TRACK);
    modSeq_.setTimbreSyncResolution(false, static_cast<int>(getParam(ParamIDs::modSeqResolution, 3.0f)));
    modSeq_.setTimbreSyncResolution(true, static_cast<int>(paramValue(true, ParamIDs::modSeqResolution, 3.0f)));
    modSeq_.setTempoBPM(tempoBpm);
    const bool allowModSeq = (synthMode != 1);  // microKORG no dispone de Modulation Sequencer
    modSeq_.setEnabled(
        allowModSeq
        && ((getParam(ParamIDs::modSeqOn, 0.0f) > 0.5f) || (paramValue(true, ParamIDs::modSeqOn, 0.0f) > 0.5f)));

    // ── Global FX parameters ──
    int eqLRaw = static_cast<int>(getParam(ParamIDs::eqLowFreq, 1.0f));
    int eqLIdx = (eqLRaw > 3) ? (eqLRaw / 32) : eqLRaw;
    float eqLGainNorm =
        DSPUtils::clamp(((getParam(ParamIDs::eqLowGain, 64.0f) - 64.0f) / 63.0f + 1.0f) * 0.5f, 0.0f, 1.0f);
    float eqLGain = conversion::normalizedToDomain("eqLowGain", eqLGainNorm);

    int eqHRaw = static_cast<int>(getParam(ParamIDs::eqHighFreq, 2.0f));
    int eqHIdx = (eqHRaw > 3) ? (eqHRaw / 32) : eqHRaw;
    float eqHGainNorm =
        DSPUtils::clamp(((getParam(ParamIDs::eqHighGain, 64.0f) - 64.0f) / 63.0f + 1.0f) * 0.5f, 0.0f, 1.0f);
    float eqHGain = conversion::normalizedToDomain("eqHighGain", eqHGainNorm);

    masterEQ_.setLowFreqIndex(eqLIdx);
    masterEQ_.setLowGainDB(eqLGain);
    masterEQ_.setHighFreqIndex(eqHIdx);
    masterEQ_.setHighGainDB(eqHGain);

    int mType = static_cast<int>(getParam(ParamIDs::modFxType, 0.0f));
    modFX_.setEnabled(getParam(ParamIDs::modFxOn, 1.0f) > 0.5f);
    modFX_.setType(static_cast<ModFXType>(std::min(mType, 2)));
    float mSpeedNorm = getParam(ParamIDs::modFxSpeed, 40.0f) / 127.0f;
    modFX_.setSpeed(mSpeedNorm);
    float mDepthNorm = getParam(ParamIDs::modFxDepth, 64.0f) / 127.0f;
    modFX_.setDepth(conversion::normalizedToDomain("modFxDepth", mDepthNorm));
    modFX_.setFeedback(getParam(ParamIDs::modFxFeedback, 0.0f));

    int dType = static_cast<int>(getParam(ParamIDs::delayType, 0.0f));
    delayFX_.setEnabled(getParam(ParamIDs::delayOn, 1.0f) > 0.5f);
    delayFX_.setType(static_cast<DelayType>(std::min(dType, 2)));
    float dTimeNorm = getParam(ParamIDs::delayTime, 40.0f) / 127.0f;
    float dTimeSec = conversion::normalizedToDomain("delayTime", dTimeNorm);
    if (getParam(ParamIDs::delayTempoSync, 0.0f) > 0.5f)
    {
        // Korg MS2000 DELAY_FLAGS[0..3]: 0..14 = 1/32, 1/24, 1/16, 1/12, 3/32, 1/8, 1/6, 3/16,
        // 1/4, 1/3, 3/8, 1/2, 2/3, 3/4, 1/1 of a 4-beat whole note (240 / BPM seconds).
        static constexpr float kDelaySyncWholeNoteFrac[15] = {
            1.0f / 32.0f, 1.0f / 24.0f, 1.0f / 16.0f, 1.0f / 12.0f, 3.0f / 32.0f,
            1.0f / 8.0f,  1.0f / 6.0f,  3.0f / 16.0f, 1.0f / 4.0f,  1.0f / 3.0f,
            3.0f / 8.0f,  1.0f / 2.0f,  2.0f / 3.0f,  3.0f / 4.0f,  1.0f};
        const int syncIdx = std::clamp(static_cast<int>(getParam(ParamIDs::delaySyncNote, 8.0f)), 0, 14);
        dTimeSec = DSPUtils::clamp((240.0f / std::max(tempoBpm, 20.0f)) * kDelaySyncWholeNoteFrac[syncIdx],
                                   0.0005f, 1.4f);
    }
    delayFX_.setTimeSeconds(dTimeSec);
    float dDepthNorm = getParam(ParamIDs::delayDepth, 50.0f) / 127.0f;
    // En DSP56362 (P:$1004–$1006, Y:$0300 = $300000 = 0.375), el retorno húmedo máximo se escala
    // para no desbordar la suma seca + húmeda, y el único byte DELAY_DEPTH controla cola y mezcla.
    delayFX_.setDepth(conversion::normalizedToDomain("delayDepth", dDepthNorm) * 0.50f);
    float dFeedbackNorm = getParam(ParamIDs::delayFeedback, 40.0f) / 127.0f;
    delayFX_.setFeedback(conversion::normalizedToDomain("delayFeedback", dFeedbackNorm) * 0.55f);

    const bool vocMode = getParam(ParamIDs::synthVocoderMode, 0.0f) > 0.5f;
    vocoder_.setEnabled(vocMode);

    if (vocMode)
    {
        int shift = static_cast<int>(getParam(ParamIDs::vocoderFormantShift, 2.0f)) - 2;
        vocoder_.setFormantShift(shift);
        vocoder_.setCutoffOffset(getParam(ParamIDs::vocoderCutoff, 0.0f) / 63.0f);
        vocoder_.setResonance(getParam(ParamIDs::vocoderResonance, 64.0f) / 127.0f);
        const int modSrc = static_cast<int>(getParam(ParamIDs::vocoderModSource, 2.0f));
        vocoder_.setModSource(modSrc);
        vocoder_.setModIntensity(getParam(ParamIDs::vocoderModInt, 0.0f) / 63.0f);

        // Compute current modulation source value for Vocoder Fc Modulation
        float modVal = 0.0f;
        if (modSrc == 6)  // Pitch Bend
            modVal = pitchBendValue_.load(std::memory_order_relaxed);
        else if (modSrc == 7)  // Mod Wheel
            modVal = modWheelValue_.load(std::memory_order_relaxed);
        else if (modSrc == 2 || modSrc == 3)  // LFO1 / LFO2
        {
            const float lfoHz = (modSrc == 2) ? voiceParamsA_.lfo1FreqHz : voiceParamsA_.lfo2FreqHz;
            vocLfoPhase_ = std::fmod(vocLfoPhase_ + (lfoHz * 64.0f / static_cast<float>(sampleRate_)), 1.0f);
            modVal = std::sin(vocLfoPhase_ * 6.2831853f);
        }
        vocoder_.setModSourceValue(modVal);

        vocoder_.setHPFLevel(getParam(ParamIDs::vocoderHpfLevel, 64.0f) / 127.0f);
        vocoder_.setHPFGate(getParam(ParamIDs::vocoderHpfGate, 1.0f) > 0.5f);
        vocoder_.setGateSense(getParam(ParamIDs::vocoderGateSense, 50.0f) / 127.0f);
        const float threshRaw = getParam(ParamIDs::vocoderThreshold, 12.0f);
        vocoder_.setHPFThreshold(std::max(threshRaw, getParam(ParamIDs::vocoderGateSense, 50.0f) * 0.5f) / 127.0f);
        vocoder_.setEfSense(getParam(ParamIDs::vocoderEfSense, 64.0f) / 127.0f);
        vocoder_.setFormantHold(getParam(ParamIDs::vocoderHold, 0.0f) > 0.5f);
        vocoder_.setDirectLevel(getParam(ParamIDs::vocoderDirectLevel, 0.0f) / 127.0f);

        const char *bandParamIds[16] = {ParamIDs::vocoderBandLevel1,
                                        ParamIDs::vocoderBandLevel2,
                                        ParamIDs::vocoderBandLevel3,
                                        ParamIDs::vocoderBandLevel4,
                                        ParamIDs::vocoderBandLevel5,
                                        ParamIDs::vocoderBandLevel6,
                                        ParamIDs::vocoderBandLevel7,
                                        ParamIDs::vocoderBandLevel8,
                                        ParamIDs::vocoderBandLevel9,
                                        ParamIDs::vocoderBandLevel10,
                                        ParamIDs::vocoderBandLevel11,
                                        ParamIDs::vocoderBandLevel12,
                                        ParamIDs::vocoderBandLevel13,
                                        ParamIDs::vocoderBandLevel14,
                                        ParamIDs::vocoderBandLevel15,
                                        ParamIDs::vocoderBandLevel16};
        const char *panParamIds[16] = {ParamIDs::vocoderBandPan1,
                                       ParamIDs::vocoderBandPan2,
                                       ParamIDs::vocoderBandPan3,
                                       ParamIDs::vocoderBandPan4,
                                       ParamIDs::vocoderBandPan5,
                                       ParamIDs::vocoderBandPan6,
                                       ParamIDs::vocoderBandPan7,
                                       ParamIDs::vocoderBandPan8,
                                       ParamIDs::vocoderBandPan9,
                                       ParamIDs::vocoderBandPan10,
                                       ParamIDs::vocoderBandPan11,
                                       ParamIDs::vocoderBandPan12,
                                       ParamIDs::vocoderBandPan13,
                                       ParamIDs::vocoderBandPan14,
                                       ParamIDs::vocoderBandPan15,
                                       ParamIDs::vocoderBandPan16};
        if (synthMode == 1)
        {
            // En modo microKORG (8 canales), cada canal controla un par de bandas adyacentes (2*ch y 2*ch+1)
            for (size_t ch = 0; ch < 8; ++ch)
            {
                const float lvl = getParam(bandParamIds[ch * 2], 127.0f) / 127.0f;
                const float panSigned = getParam(panParamIds[ch * 2], (ch % 2 == 0) ? -22.0f : 22.0f);
                const float pan0to1 = std::clamp((panSigned + 63.0f) / 126.0f, 0.0f, 1.0f);
                vocoder_.setBandLevel(ch * 2, lvl);
                vocoder_.setBandLevel(ch * 2 + 1, lvl);
                vocoder_.setBandPan(ch * 2, pan0to1);
                vocoder_.setBandPan(ch * 2 + 1, pan0to1);
            }
        }
        else
        {
            for (size_t b = 0; b < 16; ++b)
            {
                vocoder_.setBandLevel(b, getParam(bandParamIds[b], 127.0f) / 127.0f);
                const float panSigned = getParam(panParamIds[b], (b % 2 == 0) ? -22.0f : 22.0f);
                const float pan0to1 = std::clamp((panSigned + 63.0f) / 126.0f, 0.0f, 1.0f);
                vocoder_.setBandPan(b, pan0to1);
            }
        }
    }
}


}  // namespace ABDMS2000
