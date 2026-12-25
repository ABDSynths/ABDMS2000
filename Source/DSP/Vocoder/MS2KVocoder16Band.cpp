#include "MS2KVocoder16Band.h"
#include <algorithm>
#include <cmath>
#include "../Common/DSPUtils.h"
#include "HardwareConstants.h"

#include "MS2KVocoder16Band_Internal.h"
namespace ABDMS2000
{

void BiquadBPF::setBandpass(float centerFreq, float q, double sampleRate) noexcept
{
    float w0 = centerFreq * DSPUtils::TWO_PI / static_cast<float>(sampleRate);
    float sin_w0 = std::sin(w0);
    float cos_w0 = std::cos(w0);
    float alpha = sin_w0 / (2.0f * q);

    float a0 = 1.0f + alpha;
    b0 = alpha / a0;
    b1 = 0.0f;
    b2 = -alpha / a0;
    a1 = (-2.0f * cos_w0) / a0;
    a2 = (1.0f - alpha) / a0;
}

float BiquadBPF::process(float in) noexcept
{
    float out = b0 * in + s1;
    s1 = b1 * in - a1 * out + s2;
    s2 = b2 * in - a2 * out;
    return out;
}

void MS2KVocoder16Band::prepare(double sampleRate) noexcept
{
    sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
    whiteNoiseGen_.reset(0xABCDEF12);

    // Perfil formántico vocal clásico ("AH-EE") para Formant Hold inmediato
    static const float kDefaultFrozenFormants[16] = {
        0.15f, 0.25f, 0.45f, 0.85f, 0.65f, 0.25f, 0.15f, 0.30f, 0.75f, 0.90f, 0.55f, 0.35f, 0.25f, 0.20f, 0.15f, 0.10f};

    for (size_t i = 0; i < NUM_BANDS; ++i)
    {
        followers_[i].prepare(sampleRate_);
        bandLevels_[i] = 1.0f;
        bandPans_[i] = (i % 2 == 0) ? 0.325f : 0.675f;  // Spread estéreo alternado MS2000
        frozenEnvs_[i] = kDefaultFrozenFormants[i];
    }

    intFormant1_.setBandpass(730.0f, 5.5f, sampleRate_);
    intFormant2_.setBandpass(1090.0f, 6.5f, sampleRate_);
    intFormant3_.setBandpass(2440.0f, 7.5f, sampleRate_);

    updateFilterFrequencies();
    updateHPFFilter();
    sibilanceFollower_.prepare(sampleRate_);
    sibilanceFollower_.setReleaseTime(Constants::kVocoderSibilanceReleaseSec);
    reset();
}

void MS2KVocoder16Band::reset() noexcept
{
    for (auto &f : analysisFilters_)
        f.reset();
    for (auto &f : analysisFilters2_)
        f.reset();
    for (auto &f : synthesisFilters_)
        f.reset();
    for (auto &f : synthesisFilters2_)
        f.reset();
    for (auto &f : followers_)
        f.reset();
    intFormant1_.reset();
    intFormant2_.reset();
    intFormant3_.reset();
    sibilanceFollower_.reset();
    hpfS1_ = hpfS2_ = 0.0f;
    extActivityEnv_ = 0.0f;
}

void MS2KVocoder16Band::setFormantShift(int shiftValue) noexcept
{
    int clamped = std::max(-2, std::min(2, shiftValue));
    if (formantShift_ != clamped)
    {
        formantShift_ = clamped;
        updateFilterFrequencies();
    }
}

void MS2KVocoder16Band::setCutoffOffset(float offsetMinus1to1) noexcept
{
    float clamped = DSPUtils::clamp(offsetMinus1to1, -1.0f, 1.0f);
    if (std::abs(cutoffOffset_ - clamped) > 0.001f)
    {
        cutoffOffset_ = clamped;
        updateSynthesisFrequencies(cutoffOffset_ * 1.5f + modIntensity_ * modSourceValue_ * 1.5f);
    }
}

void MS2KVocoder16Band::setResonance(float res0to1) noexcept
{
    float clamped = DSPUtils::clamp(res0to1, 0.0f, 1.0f);
    if (std::abs(resonance_ - clamped) > 0.001f)
    {
        resonance_ = clamped;
        updateSynthesisFrequencies(cutoffOffset_ * 1.5f + modIntensity_ * modSourceValue_ * 1.5f);
    }
}

void MS2KVocoder16Band::setModIntensity(float modIntMinus1to1) noexcept
{
    modIntensity_ = DSPUtils::clamp(modIntMinus1to1, -1.0f, 1.0f);
}

void MS2KVocoder16Band::setEfSense(float sense0to1) noexcept
{
    efSense_ = DSPUtils::clamp(sense0to1, 0.0f, 1.0f);
    // E.F. Sense: 0 = articulación rápida (8ms), 126 = suave (180ms), 127 (>=0.995) = Hold
    float releaseSec = 0.008f + efSense_ * 0.172f;
    for (auto &f : followers_)
    {
        f.setReleaseTime(releaseSec);
    }
}

void MS2KVocoder16Band::setFormantHold(bool hold) noexcept
{
    if (hold && !formantHold_)
    {
        float sum = 0.0f;
        for (size_t i = 0; i < NUM_BANDS; ++i)
            sum += frozenEnvs_[i];
        if (sum < 0.01f)
        {
            static const float kDefaultFrozenFormants[16] = {0.15f,
                                                             0.25f,
                                                             0.45f,
                                                             0.85f,
                                                             0.65f,
                                                             0.25f,
                                                             0.15f,
                                                             0.30f,
                                                             0.75f,
                                                             0.90f,
                                                             0.55f,
                                                             0.35f,
                                                             0.25f,
                                                             0.20f,
                                                             0.15f,
                                                             0.10f};
            for (size_t i = 0; i < NUM_BANDS; ++i)
                frozenEnvs_[i] = kDefaultFrozenFormants[i];
        }
    }
    formantHold_ = hold;
}

void MS2KVocoder16Band::setGateSense(float gateSense0to1) noexcept
{
    gateSense_ = DSPUtils::clamp(gateSense0to1, 0.0f, 1.0f);
    float releaseSec =
        Constants::kVocoderGateSenseMinReleaseSec + (Constants::kVocoderGateSenseReleaseRangeSec * gateSense_);
    for (auto &f : followers_)
    {
        f.setReleaseTime(releaseSec);
    }
}

void MS2KVocoder16Band::setHPFLevel(float level0to1) noexcept
{
    hpfLevel_ = DSPUtils::clamp(level0to1, 0.0f, 1.0f);
}

void MS2KVocoder16Band::setHPFThreshold(float thresh0to1) noexcept
{
    hpfThreshold_ = DSPUtils::clamp(thresh0to1, 0.001f, 1.0f);
}

void MS2KVocoder16Band::setDirectLevel(float level0to1) noexcept
{
    directLevel_ = DSPUtils::clamp(level0to1, 0.0f, 1.0f);
}

void MS2KVocoder16Band::setBandLevel(size_t bandIndex, float level0to1) noexcept
{
    bandLevels_[bandIndex % NUM_BANDS] = DSPUtils::clamp(level0to1, 0.0f, 1.0f);
}

void MS2KVocoder16Band::setBandPan(size_t bandIndex, float pan0to1) noexcept
{
    bandPans_[bandIndex % NUM_BANDS] = DSPUtils::clamp(pan0to1, 0.0f, 1.0f);
}

}  // namespace ABDMS2000
