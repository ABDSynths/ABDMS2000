#include "Voice.h"
#include <algorithm>
#include <cmath>
#include "../Common/DSPUtils.h"
#include "HardwareConstants.h"
#include "MS2000FirmwareTables.h"

namespace ABDMS2000
{

float Voice::renderOscMixSample(int diagPoint, float diagTone, float audioInSample, float lfo1Val,
                                const PatchModulationOutputs &mod, float basePitch, float &outOsc1Sig) noexcept
{
    const VoiceParameters &p = cachedParams_;
    // 5. Portamento + Timbre Transpose/Tune + Microtonal Scale (ROM 0x13914) + Virtual Patch Pitch + Mod Seq + Voice
    // Detune
    const float scaleSemitones =
        FirmwareTables::getHardwareScaleDetuneSemitones(currentMidiNote_, p.scaleType, p.scaleKey);
    const float timbreTuningSemitones = p.pitchTranspose + (p.pitchTune / Constants::kCentsPerSemitone);
    float voiceDetuneSemitones =
        (p.voiceDetuneCents / Constants::kCentsPerSemitone) + scaleSemitones + timbreTuningSemitones;
    const float seqPitchSemis = p.seq.pitch * Constants::kVirtualPatchMaxPitchSemitones;  // "PITCH" del seq: ±24 st
    const float seqOsc2Semis =
        p.seq.osc2Pitch * Constants::kVirtualPatchMaxPitchSemitones;  // "OSC2 SEMI" del seq: ±24 st
    const float bendSemitones = p.pitchBendValue * p.pitchBendRange;
    const float vibratoSemitones = lfo1Val * p.modWheelValue * p.vibratoInt * 12.0f;
    float osc1PitchMod = bendSemitones + vibratoSemitones + (mod.pitchMod * Constants::kVirtualPatchMaxPitchSemitones)
                         + voiceDetuneSemitones + seqPitchSemis;
    float osc1FinalPitch = basePitch + osc1PitchMod;
    float osc1Freq = DSPUtils::midiNoteToFrequency(osc1FinalPitch);

    float osc2PitchMod =
        bendSemitones + vibratoSemitones
        + ((mod.pitchMod + mod.osc2PitchMod) * Constants::kVirtualPatchMaxPitchSemitones) + voiceDetuneSemitones
        + seqPitchSemis + seqOsc2Semis + p.osc2Semitone
        + ((p.osc2Tune + (p.seq.osc2Tune * Constants::kCentsPerSemitone)) / Constants::kCentsPerSemitone);
    float osc2FinalPitch = basePitch + osc2PitchMod;
    float osc2Freq = DSPUtils::midiNoteToFrequency(osc2FinalPitch);

    // 6. Set oscillator frequencies
    osc1VA_.setFrequency(osc1Freq);
    osc1DWGS_.setFrequency(osc1Freq);
    osc1VoxWave_.setFrequency(osc1Freq);
    osc2_.setFrequency(osc2Freq);

    // 7. Render OSC 2 first when needed for CROSS wave FM or OSC2 modulation/mixing
    //    Check Hard Sync against OSC1's phase wrap from the previous sample.
    const bool needOsc2 = (p.osc2Level > 0.001f) || (std::abs(p.seq.osc2Level) > 0.001f)
                          || (p.osc2ModMode != OSC2ModulationMode::Off) || (p.osc1Type == OSC1Type::Sine);
    float osc2Raw = 0.0f;
    if (needOsc2)
    {
        if (p.osc2ModMode == OSC2ModulationMode::Sync || p.osc2ModMode == OSC2ModulationMode::CrossMod)
        {
            OSC2Modulator::checkHardSync(osc1VA_, osc2_, prevMasterPhase_);
        }
        osc2Raw = osc2_.getNextSample();
    }
    prevMasterPhase_ = osc1VA_.getPhase();

    // 8. Compute effective OSC1 Control 1 (with LFO1 modulation from Control 2 on Saw/Pulse/Tri)
    const float ctrl2Eff = DSPUtils::clamp(p.osc1Ctrl2 + p.seq.osc1Ctrl2, 0.0f, 1.0f);
    const float ctrl1Base = p.osc1Ctrl1 + mod.osc1Ctrl1Mod + p.seq.osc1Ctrl1;

    // 9. Render OSC 1
    float osc1Sig = 0.0f;
    switch (p.osc1Type)
    {
    case OSC1Type::Saw:
    case OSC1Type::Pulse:
    case OSC1Type::Triangle:
    {
        osc1VA_.setWaveform(static_cast<VAWaveform>(p.osc1Type));
        // On the MS2000, Control 2 sets the LFO1 modulation depth applied to Control 1
        float shapedCtrl1 = DSPUtils::clamp(ctrl1Base + (lfo1Val * ctrl2Eff * 0.5f), 0.0f, 1.0f);
        osc1VA_.setControl1(shapedCtrl1);
        osc1Sig = osc1VA_.getNextSample();
        break;
    }

    case OSC1Type::Sine:
    {
        // Hardware Wave 3 = CROSS (Sine carrier phase-modulated by OSC2, depth = Ctrl1 + LFO1*Ctrl2)
        osc1VA_.setWaveform(VAWaveform::Sine);
        float fmDepth = DSPUtils::clamp(ctrl1Base + (std::max(0.0f, lfo1Val) * ctrl2Eff), 0.0f, 1.0f);
        osc1VA_.setControl1(fmDepth);
        float phaseMod = osc2Raw * fmDepth * 1.5f;
        osc1Sig = osc1VA_.getNextSample(phaseMod);
        break;
    }

    case OSC1Type::DWGS:
        osc1DWGS_.setWaveIndex(p.osc1DwgsIndex);
        osc1Sig = osc1DWGS_.getNextSample();
        break;

    case OSC1Type::VoxWave:
    {
        float shapedVowel = DSPUtils::clamp(ctrl1Base + (lfo1Val * ctrl2Eff * 0.5f), 0.0f, 1.0f);
        osc1VoxWave_.setVowel(shapedVowel);
        osc1VoxWave_.setFormantShift(ctrl2Eff * 0.25f);
        osc1Sig = osc1VoxWave_.getNextSample();
        break;
    }

    case OSC1Type::Noise:
    {
        // Hardware Wave 6 (P:$0A5E–$0A92): White noise passed through a dedicated 2-pole LP SVF
        // where Control 1 (offset 46 + Virtual Patch / ModSeq) sets Cutoff and Control 2 (offset 47) sets Resonance.
        const float noiseWhite = noiseGen_.getWhiteNoise();
        const float noiseCutoffNorm = DSPUtils::clamp(ctrl1Base, 0.0f, 1.0f);
        const auto noiseRes = FirmwareTables::getHardwareFilterResonanceCoeffs(ctrl2Eff, false);
        const float noiseFc = FirmwareTables::getHardwareFilterCutoffHz(noiseCutoffNorm, 0.0f, noiseRes.w3);
        const float clampedFc =
            DSPUtils::clamp(noiseFc, 10.0f, static_cast<float>(sampleRate_) * 0.485f);
        const float g = std::tan(DSPUtils::PI * clampedFc / static_cast<float>(sampleRate_));
        const float k = 2.0f * noiseRes.dampingR;
        const float a1 = 1.0f / (1.0f + g * (g + k));
        const float a2 = g * a1;
        const float a3 = g * a2;
        const float xIn = noiseWhite * noiseRes.w1;
        const float v3 = xIn - osc1NoiseLp_;
        const float v1 = a1 * osc1NoiseBp_ + a2 * v3;
        const float v2 = osc1NoiseLp_ + a2 * osc1NoiseBp_ + a3 * v3;
        osc1NoiseBp_ = DSPUtils::clamp(2.0f * v1 - osc1NoiseBp_, -4.0f, 4.0f);
        osc1NoiseLp_ = DSPUtils::clamp(2.0f * v2 - osc1NoiseLp_, -4.0f, 4.0f);
        // P:$0A8F–$0A91: mpy y0,x0,a (w0) + asl #$03,a,a (x8); since w1*w0 = 0.25 at res=0, * 4.0f gives unity passband
        osc1Sig = DSPUtils::clamp(v2 * noiseRes.w0 * 4.0f, -1.5f, 1.5f);
        break;
    }

    case OSC1Type::AudioIn:
        osc1Sig = audioInSample;
        break;
    default:
        osc1Sig = 0.0f;
        break;
    }

    // Apply OSC2 Modulation Mode (Off, RingMod, Sync, Ring+Sync) to the OSC2 mixer signal
    float osc2Sig = OSC2Modulator::process(osc1Sig, osc2Raw, p.osc2ModMode);

    if (diagPoint == 5)  // Diagnostic Point 5: Override OSC1
    {
        osc1Sig = diagTone;
    }

    // 10. Noise
    float noiseLevel = DSPUtils::clamp(p.noiseLevel + mod.noiseLevelMod + p.seq.noiseLevel, 0.0f, 1.0f);
    float noiseSig = (noiseLevel > 0.001f) ? noiseGen_.getWhiteNoise() : 0.0f;

    // 11. Mixer stage — sum OSC1, OSC2 (or RingMod), Noise
    float osc1Level = p.diagBypassOscMixer ? 1.0f : DSPUtils::clamp(p.osc1Level + p.seq.osc1Level, 0.0f, 1.0f);
    float osc1Mixed = osc1Sig * osc1Level;
    float osc2Level = DSPUtils::clamp(p.osc2Level + p.seq.osc2Level, 0.0f, 1.0f);
    float osc2Mixed = osc2Sig * osc2Level;
    float mixedAudio = osc1Mixed + osc2Mixed + (noiseSig * noiseLevel);

    if (diagPoint == 4)  // Diagnostic Point 4: PreFilter (Bypasses OSC & Mixer)
    {
        mixedAudio = diagTone;
    }

    outOsc1Sig = osc1Sig;
    return mixedAudio;
}

}  // namespace ABDMS2000
