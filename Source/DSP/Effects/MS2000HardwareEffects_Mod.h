#pragma once
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>
#include "../../Core/MS2000FirmwareTables.h"
#include "../Common/DSPUtils.h"

namespace ABDMS2000::HardwareEffects
{

//==============================================================================
// 3. ModFX 0: Stereo Chorus / Flanger (DSP56362 P:$0F50 - $0F95)
//==============================================================================
/**
 * @brief Stereo Chorus / Flanger extracted from `P:$0F50 - $0F95` (`r3 = $0220`).
 *
 * Microcode Reference:
 * - Parameter block: `X:$0220..$023F`, `Y:$0310..$0316`
 * - External DRAM buffers:
 *   - Left:  `Y:$480000..$480FFF` (`4096` x 16-bit samples = `85.33 ms` @ 48 kHz)
 *   - Right: `Y:$481000..$481FFF` (`4096` x 16-bit samples = `85.33 ms` @ 48 kHz)
 * - 16-bit DRAM quantization (`P:$0F67 - $0F6A`: `lsl #$10`, `lsr`)
 * - Shaped Triangle LFO (`P:$0F6B - $0F72`: `abs a`, `eor y1,a`, parabolic curve)
 * - Stereo anti-phase delay modulation (`P:$0F73 - $0F85`) with 8-bit fractional
 *   linear interpolation (`P:$0F59 - $0F5C`).
 */
class HardwareChorusFlanger
{
  public:
    static constexpr size_t kBufferSize = 4096;  // $000FFF mask in X:$0235
    static constexpr size_t kBufferMask = kBufferSize - 1;

    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        reset();
    }

    void reset() noexcept
    {
        bufferL_.fill(0);
        bufferR_.fill(0);
        writePos_ = 0;
        lfoPhase_ = 0.0f;
        prevWetL_ = 0.0f;
        prevWetR_ = 0.0f;
    }

    void setParameters(float lfoSpeedHz, float depth0to1, float feedbackBipolar, float mix0to1) noexcept
    {
        lfoSpeedHz_ = DSPUtils::clamp(lfoSpeedHz, 0.02f, 20.0f);
        depth_ = DSPUtils::clamp(depth0to1, 0.0f, 1.0f);
        feedback_ = DSPUtils::clamp(feedbackBipolar, -0.95f, 0.95f);
        mix_ = DSPUtils::clamp(mix0to1, 0.0f, 1.0f);
    }

    void processStereo(float &left, float &right) noexcept
    {
        const float srRatio = static_cast<float>(sampleRate_ / 48000.0);

        // P:$0F6B - $0F72: Advance 24-bit LFO phase and shape triangle wave
        lfoPhase_ += static_cast<float>(lfoSpeedHz_ / sampleRate_);
        if (lfoPhase_ >= 1.0f)
            lfoPhase_ -= 1.0f;

        // Bipolar triangle in [-1, +1] with slight parabolic curve (P:$0F71 - $0F72)
        float tri = 2.0f * std::abs(2.0f * lfoPhase_ - 1.0f) - 1.0f;
        float shapedLfo = tri * (0.85f + 0.15f * std::abs(tri));

        // P:$0F73 - $0F85: Anti-phase stereo delay times
        // Base delay ~ 64 samples (1.33 ms) for Flanger up to ~ 512 samples (10.6 ms) for Chorus
        const float baseSamples = (32.0f + depth_ * 384.0f) * srRatio;
        const float modSamples = (depth_ * 256.0f) * srRatio;

        const float delayL =
            DSPUtils::clamp(baseSamples + shapedLfo * modSamples, 2.0f, static_cast<float>(kBufferSize - 4));
        const float delayR =
            DSPUtils::clamp(baseSamples - shapedLfo * modSamples, 2.0f, static_cast<float>(kBufferSize - 4));

        // P:$0F57 - $0F5E: Read 16-bit DRAM with 8-bit fractional linear interpolation
        const float wetL = readInterpolated16(bufferL_, delayL);
        const float wetR = readInterpolated16(bufferR_, delayR);

        // P:$0F5F - $0F6A: Feedback & 16-bit DRAM write (lsl #$10, lsr)
        const float fbInL = DSPUtils::clamp(left + feedback_ * prevWetL_, -1.0f, 1.0f);
        const float fbInR = DSPUtils::clamp(right + feedback_ * prevWetR_, -1.0f, 1.0f);
        bufferL_[writePos_] = quantize16(fbInL);
        bufferR_[writePos_] = quantize16(fbInR);
        writePos_ = (writePos_ + 1) & kBufferMask;

        prevWetL_ = wetL;
        prevWetR_ = wetR;

        // P:$0F5D - $0F64: Dry/Wet Mix
        left = DSPUtils::clamp(left * (1.0f - 0.5f * mix_) + wetL * mix_, -1.0f, 1.0f);
        right = DSPUtils::clamp(right * (1.0f - 0.5f * mix_) + wetR * mix_, -1.0f, 1.0f);
    }

  private:
    static int16_t quantize16(float x) noexcept
    {
        float clamped = DSPUtils::clamp(x, -1.0f, 0.999969f);
        return static_cast<int16_t>(clamped * 32768.0f);
    }

    [[nodiscard]] float readInterpolated16(const std::array<int16_t, kBufferSize> &buf,
                                           float delaySamples) const noexcept
    {
        // P:$0F88 / P:$0F8E: 8-bit fractional part (`lsr #$08`)
        float readPos = static_cast<float>(writePos_) - delaySamples;
        while (readPos < 0.0f)
            readPos += static_cast<float>(kBufferSize);

        size_t idx0 = static_cast<size_t>(readPos) & kBufferMask;
        size_t idx1 = (idx0 + 1) & kBufferMask;
        float frac = std::floor((readPos - std::floor(readPos)) * 256.0f) * (1.0f / 256.0f);

        float s0 = static_cast<float>(buf[idx0]) * (1.0f / 32768.0f);
        float s1 = static_cast<float>(buf[idx1]) * (1.0f / 32768.0f);
        return s0 + frac * (s1 - s0);
    }

    double sampleRate_ {48000.0};
    float lfoSpeedHz_ {0.8f};
    float depth_ {0.5f};
    float feedback_ {0.0f};
    float mix_ {0.5f};

    std::array<int16_t, kBufferSize> bufferL_ {};
    std::array<int16_t, kBufferSize> bufferR_ {};
    size_t writePos_ {0};
    float lfoPhase_ {0.0f};
    float prevWetL_ {0.0f};
    float prevWetR_ {0.0f};
};

//==============================================================================
// 4. ModFX 1: 3-Phase Stereo Ensemble (DSP56362 P:$0F96 - $0FE8)
//==============================================================================
/**
 * @brief 3-Tap BBD String Ensemble extracted from `P:$0F96 - $0FE8` (`r3 = $0240`).
 *
 * Microcode Reference:
 * - Parameter block: `X:$0240..$025F`, `Y:$0320..$032F`
 * - External DRAM circular buffer: `Y:$480000..$480FFF` (`4096` x 16-bit samples, mask `$480FFF` at `X:$025A`)
 * - 3-phase slow LFO (`0 deg`, `120 deg`, `240 deg` via `Y:$0328 = $555555` = 2/3)
 *   combined with fast shimmer LFO (`P:$0FC7 - $0FD6`).
 * - Stereo tap mixing matrix (`P:$0FAA - $0FB6`) using `Y:$0329 = $199999` (0.2),
 *   `Y:$032A = $333333` (0.4), `Y:$032B = $666666` (0.8), `X:$0251 = $2CCCCC` (0.35).
 */
class HardwareEnsemble
{
  public:
    static constexpr size_t kBufferSize = 4096;
    static constexpr size_t kBufferMask = kBufferSize - 1;

    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        reset();
    }

    void reset() noexcept
    {
        buffer_.fill(0);
        writePos_ = 0;
        slowPhase_ = 0.0f;
        fastPhase_ = 0.0f;
    }

    void setParameters(float lfoSpeedHz, float depth0to1, float mix0to1) noexcept
    {
        lfoSpeedHz_ = DSPUtils::clamp(lfoSpeedHz, 0.1f, 20.0f);
        depth_ = DSPUtils::clamp(depth0to1, 0.0f, 1.0f);
        mix_ = DSPUtils::clamp(mix0to1, 0.0f, 1.0f);
    }

    void processStereo(float &left, float &right) noexcept
    {
        const float srRatio = static_cast<float>(sampleRate_ / 48000.0);

        // P:$0FB1 - $0FB4: Mono sum of stereo input into the Ensemble delay line (`X:$0251 = $2CCCCC` = 0.35)
        const float monoIn = DSPUtils::clamp(0.35f * (left + right), -1.0f, 1.0f);
        buffer_[writePos_] = static_cast<int16_t>(monoIn * 32767.0f);

        // P:$0FC7 - $0FD6: Advance slow 3-phase LFO (0, 1/3, 2/3 via Y:$0328 = $555555) and fast shimmer LFO (~6 Hz)
        slowPhase_ += static_cast<float>(lfoSpeedHz_ / sampleRate_);
        if (slowPhase_ >= 1.0f)
            slowPhase_ -= 1.0f;

        fastPhase_ += static_cast<float>((lfoSpeedHz_ * 5.8f) / sampleRate_);
        if (fastPhase_ >= 1.0f)
            fastPhase_ -= 1.0f;

        auto triWave = [](float p) noexcept -> float
        {
            p -= std::floor(p);
            return 2.0f * std::abs(2.0f * p - 1.0f) - 1.0f;
        };

        const float shimmer = 0.20f * triWave(fastPhase_);  // Y:$0329 = $199999 (0.20)
        const float mod1 = triWave(slowPhase_) + shimmer;
        const float mod2 = triWave(slowPhase_ + (1.0f / 3.0f)) + shimmer;
        const float mod3 = triWave(slowPhase_ + (2.0f / 3.0f)) - shimmer;

        // Center delay ~ 240 samples (5.0 ms @ 48 kHz), modulated by depth
        const float centerDelay = 240.0f * srRatio;
        const float modSpan = (12.0f + depth_ * 140.0f) * srRatio;

        const float tap1 = readTap(centerDelay + mod1 * modSpan);
        const float tap2 = readTap(centerDelay + mod2 * modSpan);
        const float tap3 = readTap(centerDelay + mod3 * modSpan);

        writePos_ = (writePos_ + 1) & kBufferMask;

        // P:$0FAA - $0FB6: Stereo Ensemble Mixing Matrix (Y:$032A = 0.4, Y:$032B = 0.8)
        const float wetL = 0.8f * tap1 + 0.4f * tap2 + 0.2f * tap3;
        const float wetR = 0.2f * tap1 + 0.4f * tap2 + 0.8f * tap3;

        left = DSPUtils::clamp(left * (1.0f - 0.5f * mix_) + wetL * mix_, -1.0f, 1.0f);
        right = DSPUtils::clamp(right * (1.0f - 0.5f * mix_) + wetR * mix_, -1.0f, 1.0f);
    }

  private:
    [[nodiscard]] float readTap(float delaySamples) const noexcept
    {
        float d = DSPUtils::clamp(delaySamples, 2.0f, static_cast<float>(kBufferSize - 4));
        float readPos = static_cast<float>(writePos_) - d;
        while (readPos < 0.0f)
            readPos += static_cast<float>(kBufferSize);

        size_t idx0 = static_cast<size_t>(readPos) & kBufferMask;
        size_t idx1 = (idx0 + 1) & kBufferMask;
        float frac = readPos - std::floor(readPos);

        float s0 = static_cast<float>(buffer_[idx0]) * (1.0f / 32768.0f);
        float s1 = static_cast<float>(buffer_[idx1]) * (1.0f / 32768.0f);
        return s0 + frac * (s1 - s0);
    }

    double sampleRate_ {48000.0};
    float lfoSpeedHz_ {0.8f};
    float depth_ {0.6f};
    float mix_ {0.5f};

    std::array<int16_t, kBufferSize> buffer_ {};
    size_t writePos_ {0};
    float slowPhase_ {0.0f};
    float fastPhase_ {0.0f};
};


}  // namespace ABDMS2000::HardwareEffects
