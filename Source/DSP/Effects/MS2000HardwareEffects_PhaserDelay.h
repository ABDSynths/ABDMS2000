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
// 5. ModFX 2: 4-Stage Stereo Phaser (DSP56362 P:$105D - $10A7)
//==============================================================================
/**
 * @brief 4-Stage Stereo All-Pass Phaser extracted from `P:$105D - $10A7` (`r3 = $0260`).
 *
 * Microcode Reference:
 * - Parameter block: `X:$0260..$027F`, `Y:$0330..$0335`
 * - Runs 100% in internal 24-bit `X:` RAM (no external DRAM used).
 * - 4 cascaded 1st-order all-pass stages per channel (`P:$106F - $107E` Left,
 *   `P:$107F - $108F` Right).
 * - Quadratic-shaped triangle LFO (`P:$1090 - $10A6`, `mpy x0,x0,b` at `P:$1091`)
 *   with inverted stereo LFO polarity between Left and Right channels.
 */
class HardwarePhaser
{
  public:
    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        reset();
    }

    void reset() noexcept
    {
        apStateL_.fill(0.0f);
        apStateR_.fill(0.0f);
        fbStateL_ = 0.0f;
        fbStateR_ = 0.0f;
        lfoPhase_ = 0.0f;
    }

    void setParameters(float lfoSpeedHz, float depth0to1, float feedbackBipolar, float mix0to1) noexcept
    {
        lfoSpeedHz_ = DSPUtils::clamp(lfoSpeedHz, 0.02f, 20.0f);
        depth_ = DSPUtils::clamp(depth0to1, 0.0f, 1.0f);
        feedback_ = DSPUtils::clamp(feedbackBipolar, -0.92f, 0.92f);
        mix_ = DSPUtils::clamp(mix0to1, 0.0f, 1.0f);
    }

    void processStereo(float &left, float &right) noexcept
    {
        // P:$1090 - $10A6: LFO phase update & quadratic triangle shaping (`mpy x0,x0,b`)
        lfoPhase_ += static_cast<float>(lfoSpeedHz_ / sampleRate_);
        if (lfoPhase_ >= 1.0f)
            lfoPhase_ -= 1.0f;

        float triL = 2.0f * std::abs(2.0f * lfoPhase_ - 1.0f) - 1.0f;
        float triR = -triL;  // Stereo opposite LFO polarity (`P:$1099 eor y1,a`)

        // Quadratic curve mapping to all-pass coefficient g in [0.15, 0.92]
        // (Compare X:$026D = $E80000, X:$026E = $780000)
        auto computeAllPassCoeff = [this](float lfoBipolar) noexcept -> float
        {
            float norm = DSPUtils::clamp(0.5f + 0.5f * lfoBipolar * depth_, 0.0f, 1.0f);
            float curved = norm * norm;  // P:$1091 mpy x0,x0,b
            float minFreq = 180.0f;
            float maxFreq = 4800.0f;
            float fc = minFreq + curved * (maxFreq - minFreq);
            float t = std::tan(DSPUtils::PI * fc / static_cast<float>(sampleRate_));
            return DSPUtils::clamp((1.0f - t) / (1.0f + t), -0.95f, 0.95f);
        };

        const float gL = computeAllPassCoeff(triL);
        const float gR = computeAllPassCoeff(triR);

        // P:$1063 - $1065: Input minus feedback (`mac -x1,x0,a` / `mac -x1,x0,b`)
        float uL = DSPUtils::clamp(left - feedback_ * fbStateL_, -1.0f, 1.0f);
        float uR = DSPUtils::clamp(right - feedback_ * fbStateR_, -1.0f, 1.0f);

        // P:$106F - $107E: 4-Stage 1st-Order All-Pass Cascade (Left)
        for (size_t i = 0; i < 4; ++i)
        {
            float v = DSPUtils::clamp(uL + gL * apStateL_[i], -1.0f, 1.0f);
            uL = DSPUtils::clamp(apStateL_[i] - gL * v, -1.0f, 1.0f);
            apStateL_[i] = v;
        }

        // P:$107F - $108F: 4-Stage 1st-Order All-Pass Cascade (Right)
        for (size_t i = 0; i < 4; ++i)
        {
            float v = DSPUtils::clamp(uR + gR * apStateR_[i], -1.0f, 1.0f);
            uR = DSPUtils::clamp(apStateR_[i] - gR * v, -1.0f, 1.0f);
            apStateR_[i] = v;
        }

        fbStateL_ = uL;
        fbStateR_ = uR;

        // P:$1068 - $106D: Dry/Wet Mix
        left = DSPUtils::clamp(left + mix_ * uL, -1.0f, 1.0f);
        right = DSPUtils::clamp(right + mix_ * uR, -1.0f, 1.0f);
    }

  private:
    double sampleRate_ {48000.0};
    float lfoSpeedHz_ {0.5f};
    float depth_ {0.7f};
    float feedback_ {0.5f};
    float mix_ {0.5f};

    std::array<float, 4> apStateL_ {};
    std::array<float, 4> apStateR_ {};
    float fbStateL_ {0.0f};
    float fbStateR_ {0.0f};
    float lfoPhase_ {0.0f};
};

//==============================================================================
// 6. Global Delay: Stereo / Cross / L-R Delay (DSP56362 P:$0FE9 - $105C)
//==============================================================================
/**
 * @brief Stereo, Cross, and L/R Delay extracted from `P:$0FE9 - $1024` (`r3 = $0200`)
 *        and `P:$1025 - $105C` (`r3 = $0280`).
 *
 * Microcode Reference:
 * - External DRAM buffers:
 *   - Left:  `Y:$400000..$43FFFF` (`262,144` x 16-bit samples = `5.46 s` @ 48 kHz, mask `$03FFFF`)
 *   - Right: `Y:$440000..$47FFFF` (`262,144` x 16-bit samples = `5.46 s` @ 48 kHz)
 * - 1-pole exponential delay-time glide (`P:$0FED - $0FF4`) for smooth tape-style pitch sweeps.
 * - 6-bit fractional sample linear interpolation (`P:$0FFB - $0FFE`, `lsl #$12,b`, `lsr b`).
 * - 1-pole feedback damping filter (`P:$1001 - $1006`, `Y:$0300 = $300000` [0.375],
 *   `Y:$0301 = $0E0000` [0.109375]).
 */
enum class HardwareDelayType
{
    StereoDelay = 0,  // P:$0FE9 with straight L->L, R->R feedback
    CrossDelay = 1,   // P:$0FE9 with crossed L->R, R->L feedback
    LRDelay = 2       // P:$1025 with mono-crossed feedback & split L/R output taps
};

class HardwareDelay
{
  public:
    static constexpr size_t kBufferSize = 262144;  // $03FFFF + 1 words per channel
    static constexpr size_t kBufferMask = kBufferSize - 1;

    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        bufferL_.assign(kBufferSize, 0);
        bufferR_.assign(kBufferSize, 0);
        reset();
    }

    void reset() noexcept
    {
        if (!bufferL_.empty())
            std::fill(bufferL_.begin(), bufferL_.end(), int16_t {0});
        if (!bufferR_.empty())
            std::fill(bufferR_.begin(), bufferR_.end(), int16_t {0});
        writePos_ = 0;
        smoothDelayL_ = targetDelayL_;
        smoothDelayR_ = targetDelayR_;
        dampStateL_ = 0.0f;
        dampStateR_ = 0.0f;
    }

    void setParameters(
        HardwareDelayType type, float delayTimeMsL, float delayTimeMsR, float feedback0to1, float mix0to1) noexcept
    {
        type_ = type;
        const float maxMs = static_cast<float>((kBufferSize - 8) * 1000.0 / sampleRate_);
        targetDelayL_ = DSPUtils::clamp(delayTimeMsL, 0.5f, maxMs) * 0.001f * static_cast<float>(sampleRate_);
        targetDelayR_ = DSPUtils::clamp(delayTimeMsR, 0.5f, maxMs) * 0.001f * static_cast<float>(sampleRate_);
        feedback_ = DSPUtils::clamp(feedback0to1, 0.0f, 0.95f);
        mix_ = DSPUtils::clamp(mix0to1, 0.0f, 1.0f);
    }

    void processStereo(float &left, float &right) noexcept
    {
        if (bufferL_.size() != kBufferSize)
            return;

        // P:$0FED - $0FF4: 1-pole delay time smoothing for click-free tape-style sweeps
        constexpr float kTimeGlide = 0.0015f;
        smoothDelayL_ += kTimeGlide * (targetDelayL_ - smoothDelayL_);
        smoothDelayR_ += kTimeGlide * (targetDelayR_ - smoothDelayR_);

        // P:$0FFB - $1000: Read 16-bit DRAM with 6-bit fractional linear interpolation
        const float tapL = readInterpolated6Bit(bufferL_, smoothDelayL_);
        const float tapR = readInterpolated6Bit(bufferR_, smoothDelayR_);

        // P:$1001 - $1006: 1-pole high-frequency damping in feedback loop
        // Constants from Y:$0300..$0301: $300000 (0.375) and $0E0000 (0.109375) -> ~0.774 / 0.226 normalized
        dampStateL_ = 0.774f * tapL + 0.226f * dampStateL_;
        dampStateR_ = 0.774f * tapR + 0.226f * dampStateR_;

        float fbL = 0.0f;
        float fbR = 0.0f;
        if (type_ == HardwareDelayType::StereoDelay)
        {
            fbL = left + feedback_ * dampStateL_;
            fbR = right + feedback_ * dampStateR_;
        }
        else if (type_ == HardwareDelayType::CrossDelay)
        {
            fbL = left + feedback_ * dampStateR_;
            fbR = right + feedback_ * dampStateL_;
        }
        else  // HardwareDelayType::LRDelay (P:$1025 - $105C)
        {
            const float monoIn = 0.5f * (left + right);
            fbL = monoIn + feedback_ * dampStateR_;
            fbR = monoIn + feedback_ * dampStateL_;
        }

        bufferL_[writePos_] = quantize16(fbL);
        bufferR_[writePos_] = quantize16(fbR);
        writePos_ = (writePos_ + 1) & kBufferMask;

        // P:$1004 - $1007: Dry + Wet Output Accumulation
        left = DSPUtils::clamp(left + mix_ * tapL, -1.0f, 1.0f);
        right = DSPUtils::clamp(right + mix_ * tapR, -1.0f, 1.0f);
    }

  private:
    static int16_t quantize16(float x) noexcept
    {
        float clamped = DSPUtils::clamp(x, -1.0f, 0.999969f);
        return static_cast<int16_t>(clamped * 32768.0f);
    }

    [[nodiscard]] float readInterpolated6Bit(const std::vector<int16_t> &buf, float delaySamples) const noexcept
    {
        // P:$0FFB - $0FFC: `lsl #$12,b` + `lsr b` extracts 6-bit fractional part (64 steps)
        float readPos = static_cast<float>(writePos_) - delaySamples;
        while (readPos < 0.0f)
            readPos += static_cast<float>(kBufferSize);

        size_t idx0 = static_cast<size_t>(readPos) & kBufferMask;
        size_t idx1 = (idx0 + 1) & kBufferMask;
        float frac = std::floor((readPos - std::floor(readPos)) * 64.0f) * (1.0f / 64.0f);

        float s0 = static_cast<float>(buf[idx0]) * (1.0f / 32768.0f);
        float s1 = static_cast<float>(buf[idx1]) * (1.0f / 32768.0f);
        return s0 + frac * (s1 - s0);
    }

    double sampleRate_ {48000.0};
    HardwareDelayType type_ {HardwareDelayType::StereoDelay};
    float targetDelayL_ {12000.0f};
    float targetDelayR_ {12000.0f};
    float smoothDelayL_ {12000.0f};
    float smoothDelayR_ {12000.0f};
    float feedback_ {0.35f};
    float mix_ {0.35f};
    float dampStateL_ {0.0f};
    float dampStateR_ {0.0f};

    std::vector<int16_t> bufferL_;
    std::vector<int16_t> bufferR_;
    size_t writePos_ {0};
};


}  // namespace ABDMS2000::HardwareEffects
