#include "Voice.h"
#include <algorithm>
#include <cmath>
#include "../Common/DSPUtils.h"
#include "HardwareConstants.h"
#include "MS2000FirmwareTables.h"

namespace ABDMS2000
{

void Voice::renderNextSample(
    float &leftOut, float &rightOut, int diagPoint, float diagTone, float audioInSample) noexcept
{
    const VoiceParameters &p = cachedParams_;
    if (!isActive() && !p.diagBypassVCA)
        return;

    noteAge_++;

    // 1. Portamento glide → per-sample base pitch
    float basePitch = glide_.getNextPitchSemitones();

    // 2. Step LFO1 and Envelopes
    float lfo1Val = lfo1_.getNextSample();
    (void) eg1_.getNextSample();
    (void) eg2_.getNextSample();
    // El VCA y el filtro usan el nivel **crudo** del EG (sin su ganancia por velocidad):
    // el MS2000 tiene sus propios controles de sensibilidad (AMP VELO / FILTER VELO) y
    // con ellos a 0 la velocidad no cambia el sonido. Los EG como fuente de patch siguen
    // entregando su valor escalado, como hasta ahora.
    const float eg1Raw = eg1_.getCurrentLevel();
    const float eg2Raw = eg2_.getCurrentLevel();

    // 3. Evaluate LFO2 with potential Virtual Patch frequency cross-modulation
    PatchModulationSources prelimSources;
    prelimSources.eg1 = eg1Raw;
    prelimSources.eg2 = eg2Raw;
    prelimSources.lfo1 = lfo1Val;
    prelimSources.lfo2 = lfo2_.getCurrentValue();
    prelimSources.velocity = velocity_;
    prelimSources.kbdTrack = (basePitch - Constants::kMidiMiddleC) / Constants::kKbdTrackSpanSemitones;
    prelimSources.pitchBend = p.pitchBendValue;
    prelimSources.modWheel = p.modWheelValue;

    PatchModulationOutputs prelimMod = patchMatrix_.evaluate(prelimSources);
    float lfo2Freq =
        p.lfo2FreqHz * std::pow(2.0f, (prelimMod.lfo2FreqMod + p.seq.lfo2Freq) * Constants::kLfoModMaxOctaves);
    lfo2_.setFrequencyHz(lfo2Freq);
    float lfo2Val = lfo2_.getNextSample();

    // 4. Full modulation matrix evaluation
    PatchModulationSources sources = prelimSources;
    sources.lfo2 = lfo2Val;
    PatchModulationOutputs mod = patchMatrix_.evaluate(sources);

    float osc1Sig = 0.0f;
    float mixedAudio = renderOscMixSample(diagPoint, diagTone, audioInSample, lfo1Val, mod, basePitch, osc1Sig);
    renderFilterAndVcaSample(mixedAudio, basePitch, eg1Raw, eg2Raw, mod, osc1Sig, leftOut, rightOut);
}

void Voice::renderFilterAndVcaSample(float mixedAudio, float basePitch, float eg1Raw, float eg2Raw,
                                     const PatchModulationOutputs &mod, float osc1Sig,
                                     float &leftOut, float &rightOut) noexcept
{
    const VoiceParameters &p = cachedParams_;
    // 12. Filter stage (ROM 0x26154 256-entry VCF table with sub-20Hz closing & 12-idx/octave tracking)
    float filtered = mixedAudio;
    if (!p.diagBypassFilter)
    {
        if (!cutoffSmoothInitialized_)
        {
            smoothedCutoffNorm_ = p.filterCutoffNorm;
            cutoffSmoothInitialized_ = true;
        }
        else
        {
            smoothedCutoffNorm_ += cutoffSmoothCoeff_ * (p.filterCutoffNorm - smoothedCutoffNorm_);
        }

        constexpr float kRomFullCutoffSpanOctaves = 127.0f / 12.0f;  // 0..127 knob span in ROM 0x26154 (10.5833 oct)
        // H8S 0x0166B4..0x0166C4: Filter EG1 Intensity lee la tabla lineal 0x2BD1C (`shar.l #1` en 0x166BE
        // se cancela con `<< 1` en 0x11576 -> X:$04AF en [-1.0, +1.0] Q23). En DSP P:$074B..$0751,
        // `mac y0,x0,a #$40,x0` + `add x0,a` + clamp `[0, $7FFFFF]` recorta la suma de modulación a [-8.0, +8.0] octavas.
        constexpr float kDspFullPitchSpaceOctaves = 16.0f;
        const float eg1Coeff = FirmwareTables::getHardwareFilterEg1IntensityCoeff(p.eg1FilterIntensity);
        // FILTER VELO (byte 23): en el firmware (H8S 0x0163D0 -> 0x013466) la velocidad escala la
        // amplitud del EG1 que llega al filtro (descriptores X:$0049..$004C), no el cutoff estático.
        float eg1VeloFactor = std::max(0.0f, 1.0f + p.filterVeloSens * velocity_);
        float egOctaves = eg1Raw * eg1VeloFactor * (eg1Coeff * kDspFullPitchSpaceOctaves);
        float kbdOctaves =
            ((basePitch - Constants::kMidiMiddleC) / Constants::kSemitonesPerOctave) * (p.filterKbdTrack * 2.0f);
        float patchOctaves = (mod.cutoffMod + p.seq.cutoff) * kRomFullCutoffSpanOctaves;
        float dynModOctaves = egOctaves + patchOctaves;
        const auto resRom = FirmwareTables::getHardwareFilterResonanceCoeffs(p.filterResonance, p.filterType == FilterType::LPF24);
        float cutoffHz = FirmwareTables::getHardwareFilterCutoffHz(smoothedCutoffNorm_, dynModOctaves, resRom.w3, kbdOctaves);

        filter_.setCutoff(cutoffHz);
        filtered = filter_.process(mixedAudio);
    }

    // 13. Envelope 2 (VCA) - apply amplitude envelope, velocity, key track, mod & distortion
    float vcaVelocity = 1.0f;
    if (p.ampVeloSens > 0.0f)
        vcaVelocity = 1.0f - p.ampVeloSens * (1.0f - velocity_);
    else if (p.ampVeloSens < 0.0f)
        vcaVelocity = 1.0f + p.ampVeloSens * velocity_;

    // AMP KEY TRACK (byte 29, ±63): escala la ganancia según la distancia a C4 (nota 60)
    float kbdAmpFactor = 1.0f;
    if (std::abs(p.ampKeyTrack) > 0.0001f)
    {
        float kbdNorm = (basePitch - Constants::kMidiMiddleC) / Constants::kKbdTrackSpanSemitones;
        kbdAmpFactor = DSPUtils::clamp(1.0f + (p.ampKeyTrack * kbdNorm), 0.0f, 2.0f);
    }

    // H8S 0x013562: AMP LEVEL + Mod Seq se suman y recortan a [0,1]; después se MULTIPLICAN por
    // el factor del Virtual Patch (1 + ampMod, recortado a >= 0) y el producto se recorta a 1.0.
    // Así un LFO cuadrado negativo con Int +63 (o un paso de seq a -63) cierra el VCA del todo.
    const float ampBase = DSPUtils::clamp(p.ampLevel + p.seq.amp, 0.0f, 1.0f);
    const float ampPatchFactor = std::max(0.0f, 1.0f + mod.ampMod);
    float effectiveAmpLevel = DSPUtils::clamp(ampBase * ampPatchFactor, 0.0f, 1.0f);
    const float gateTarget = noteHeld_ ? 1.0f : 0.0f;
    gateEnv_ += gateSmoothCoeff_ * (gateTarget - gateEnv_);
    if (!noteHeld_ && gateEnv_ < 0.0001f)
        gateEnv_ = 0.0f;
    float envGain = p.diagBypassVCA ? 1.0f : (p.ampGate ? gateEnv_ : eg2Raw);
    float vcaOut = filtered * envGain * effectiveAmpLevel * vcaVelocity * kbdAmpFactor;

    if (p.distortionOn && !p.diagBypassDistortion)
    {
        // En DSP56362 P:$083D..$086B, la etapa de distorsión por voz aplica pre-énfasis alto (`asl #$08,a,b`
        // en P:$083D) para saturar la señal (`>15% THD`), pero su techo de salida en X:$052A (`$1F5601..$300000`)
        // queda acotado antes de entrar a la suma de voces P:$0891..$08AF.
        //
        // El drive interno (`gain = 1 + 0.85*6 = 6.1x`) seguido del makeup (`1/(0.55+0.45*drive) = 1.072x`)
        // deja una ganancia de pequeña señal de 6.1 * 1.072 = 6.55x; con el techo de 0.5 quedaba 3.27x
        // (+10.3 dB) sobre una señal ya escalada por AMP LEVEL. Medido con --compare-emu: A10
        // (LPF12, RES 97, AMP_LEVEL 45, Distortion ON) salía +12.0 dB sobre el oráculo con peak -2.9 dB
        // frente a -12.3 dB, y sin embargo cumplía Cal 6.1 (THD > 15%). Es decir: la etapa saturaba bien
        // pero amplificaba de más. Compensando a ganancia unidad de pequeña señal (0.5 / 3.27 = 0.153) el
        // THD se conserva y A10 pasa a +1.59 dB / peak -13.3 dB. Presets con Distortion OFF no cambian.
        vcaOut = voiceDistortion_.processSample(vcaOut, 0.85f) * 0.153f;
    }

    // 13b. Filtro de salida de voz de 1.er orden (DSP56362 P:$086D..$0890, X:$0524..$0528 con asl #$03,a,a):
    //   y[n] = b0 * x[n] + b1 * x[n-1] + a1 * y[n-1]
    // En 24LPF/12LPF mantiene ganancia unidad exacta en DC (1.0000) y aporta realce de agudos post-VCA;
    // en 12BPF/12HPF es bypass plano de ganancia unidad (b0 = 8 * $100000 = 1.0, b1 = 0, a1 = 0).
    // P3.8 — Alcance real de este shelf (medido, no supuesto). Del desensamblado se deduce que los
    // tres coeficientes son FIJOS por modo (P:$086F..$0873 los lee del descriptor y P:$087F/$0880 +
    // P:$088D/$088E aplican `asl #$03` al acumulador completo, incluida la realimentación): un realce
    // fijo no depende del cutoff.
    // Se probó a desactivar esta etapa (A/B con --compare-emu sobre el corpus de 8 presets) con la
    // hipótesis de que duplicara un realce que nuestro TPT ya no necesita. El resultado la descarta:
    // B01 Lazy Pitch sigue en 77,5 % (banda 4..10 kHz clavada en 91,3 % frente a 62,8 % del oráculo),
    // A10 sigue en 82,3 % y el centroide apenas se mueve; sólo bajan algunos picos (B05 -0,2 -> -2,1 dB).
    // Como la etapa SÍ existe en el microcódigo y su retirada no mejora la paridad, se mantiene activa.
    constexpr bool kApplyHardwareVoiceOutputFilter = true;
    if (kApplyHardwareVoiceOutputFilter && !p.diagBypassFilter && !p.diagBypassVCA)
    {
        const auto outFlt =
            FirmwareTables::getHardwareVoiceOutputFilterCoeffs(static_cast<int>(p.filterType), sampleRate_);
        const float postY = outFlt.b0 * vcaOut + outFlt.b1 * postFilterX1_ + outFlt.a1 * postFilterY1_;
        postFilterX1_ = vcaOut;
        postFilterY1_ = postY;
        vcaOut = postY;
    }

    // 14. Pan and stereo positioning (with Virtual Patch & Mod Seq Panpot modulation)
    // En H8S 0x1686C + DSP56362 P:$0891..$08AF, el bus estéreo por voz aplica la ley de panorámica
    // lineal centrada en 0.5 (`X:$0530 = $3FFFFF` en pan=64 -> -6 dB por canal) con el headroom de
    // 4 voces del acumulador de bus (`P:$08AB`). El factor `kHardwareBusHeadroom = 0.5f` alinea el
    // techo de salida por voz con el del hardware real sin alterar la ganancia de entrada a `voiceDistortion_`.
    constexpr float kHardwareBusHeadroom = 0.5f;
    float effectivePan = DSPUtils::clamp(p.panpot + mod.panMod + p.seq.pan, -1.0f, 1.0f);
    float panGainL = (1.0f - (effectivePan * Constants::kPanHalfWidth)) * kHardwareBusHeadroom;
    float panGainR = (1.0f + (effectivePan * Constants::kPanHalfWidth)) * kHardwareBusHeadroom;
    float outL = vcaOut * panGainL;
    float outR = vcaOut * panGainR;

    lastDiagStats_.basePitch = basePitch;
    lastDiagStats_.osc1Sig = osc1Sig;
    lastDiagStats_.mixedAudio = mixedAudio;
    lastDiagStats_.filtered = filtered;
    lastDiagStats_.eg1Val = eg1Raw;
    lastDiagStats_.eg2Val = eg2Raw;
    lastDiagStats_.vcaOut = vcaOut;
    lastDiagStats_.lGain = panGainL;
    lastDiagStats_.rGain = panGainR;
    lastDiagStats_.leftOutSample = outL;
    lastDiagStats_.rightOutSample = outR;

    leftOut = outL;
    rightOut = outR;
}

}  // namespace ABDMS2000
