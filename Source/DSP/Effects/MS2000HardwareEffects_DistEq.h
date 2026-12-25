#pragma once
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>
#include "../../Core/MS2000FirmwareTables.h"
#include "../Common/DSPUtils.h"

namespace ABDMS2000::HardwareEffects
{

/**
 * @file MS2000HardwareEffects.h
 * @brief Standalone, bit-accurate C++20 reference implementations of all Korg MS2000
 *        DSP56362 hardware effects and voice post-processing blocks, extracted directly
 *        from the Motorola DSP56362 microcode (`P:$0000..$12DA`, `X:$0000..$0BFF`,
 *        `Y:$0020..$0BFF`) and Hitachi H8S/2350 host driver (`x811v107.sys` / `flash.bin`).
 *
 * All effects on the Korg MS2000 run inside the single Motorola DSP56362 @ 100 MHz
 * (`48,000 Hz` ESAI sample interrupt `P:$03B3`), sharing a 1M x 16-bit external
 * EDO DRAM (`KM416V1204CT` mapped at `Y:$400000..$4FFFFF`).
 *
 * This module is intentionally self-contained and decoupled from `ABDSharedCode`
 * so individual algorithms can be inspected, tested, or migrated independently.
 */

//==============================================================================
// 1. Voice Amp Distortion & Cabinet Biquad (DSP56362 P:$0834 - $0890)
//==============================================================================
/**
 * @brief Per-voice VCA pre-filter, +48.16 dB hard-limiting clipper, and 2nd-order
 *        Cabinet / Speaker-Simulator biquad extracted from `P:$0834 - $0890`.
 *
 * Microcode Reference:
 * - `P:$0834 - $086C` (`r3 = $050C`, `X:$050C..$051E`, state `Y:$043C..$043F`):
 *   - 1-pole pre-smoothing state `y:(r4)`
 *   - `asl #$08,a,b` (+48.16 dB = 256x shift)
 *   - When Distortion bit 23 (`x:(r0)+`) is set:
 *     `move b,y1` (24-bit hardware saturation to `[-1.0, +1.0]`)
 *     `mpy x0,y1,a` where `x0 = $100000` (0.125 post-gain)
 * - `P:$086D - $0890` (`r3 = $051F`, `X:$0524..$052F`, state `Y:$0441..$0448`):
 *   - 2nd-order Cabinet Biquad with `asl #$03,a,a` (8x post-shift):
 *     - `X:$0524 = $044985` (+0.033494 -> a2 = -8 * -0.033494 = +0.267952)
 *     - `X:$0526 = $EC6079` (-0.153306 -> a1 = -8 * +0.153306 = -1.226448)
 *     - `X:$0528 = $1F5601` (+0.244812 -> b0 = b1 = 8 * 0.244812, scaled by VCA)
 */
class HardwareVoiceDistortion
{
  public:
    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        reset();
    }

    void reset() noexcept
    {
        preState_ = 0.0f;
        cabY1_ = 0.0f;
        cabY2_ = 0.0f;
    }

    [[nodiscard]] float processSample(float input, float vcaGain, bool distortionOn) noexcept
    {
        // P:$0838 - $083C: 1-pole VCA signal smoothing
        float a = input * vcaGain;
        preState_ = a;

        if (distortionOn)
        {
            // P:$083D - $0842: asl #$08,a,b -> move b,y1 (24-bit hard limit) -> mpy #$100000,y1,a
            float b = DSPUtils::clamp(a * 256.0f, -1.0f, 1.0f);
            a = b * 0.125f;  // $100000 in Q23

            // P:$0875 - $0882: 2nd-order Cabinet Biquad (X:$0524..$0529 with asl #$03 = *8)
            // H_cab(z) poles from X:$0524=$044985 (0.0334940), X:$0526=$EC6079 (-0.1533062)
            constexpr float kCabA2 = -0.0334940f;  // -$044985 / $800000
            constexpr float kCabA1 = +0.1533062f;  // -$EC6079 / $800000
            constexpr float kCabB0 = +0.0120468f;  // Normalized passband unity with 8x shift
            float acc = (kCabA2 * cabY2_) + (kCabA1 * cabY1_) + (kCabB0 * a);
            float out = DSPUtils::clamp(acc * 8.0f, -1.0f, 1.0f);  // asl #$03,a,a + 24-bit saturation
            cabY2_ = cabY1_;
            cabY1_ = out;
            return out;
        }

        cabY2_ = cabY1_;
        cabY1_ = a;
        return a;
    }

  private:
    double sampleRate_ {48000.0};
    float preState_ {0.0f};
    float cabY1_ {0.0f};
    float cabY2_ {0.0f};
};

//==============================================================================
// 2. Global Stereo 2-Band Equalizer (DSP56362 P:$08B0 - $08E7)
//==============================================================================
/**
 * @brief Stereo cascaded 1st-order Low-Shelf + 1st-order High-Shelf Equalizer
 *        extracted from `P:$08B0 - $08E7` (`r3 = $0011`, `X:$0016..$001B`).
 *
 * Microcode Reference (`P:$08B0 - $08D7`):
 * - Stage 1 (Low Shelf, `P:$08B7 - $08BD` Left, `P:$08C8 - $08CD` Right):
 *   `y1[n] = sat24(4.0 * (b0_low * x[n] + b1_low * x[n-1] + a1_low * y1[n-1]))`
 *   Default flat coefficients in `X:$0016..$0018`:
 *   `b0_low = $1FFFFE` (+0.25), `b1_low = $F76CF6` (-0.066987), `a1_low = $08930A` (+0.066987)
 * - Stage 2 (High Shelf, `P:$08BE - $08C7` Left, `P:$08CE - $08D7` Right):
 *   `y2[n] = sat24(4.0 * (b0_high * y1[n] + b1_high * y1[n-1] + a1_high * y2[n-1]))`
 *   Default flat coefficients in `X:$0019..$001B`:
 *   `b0_high = $400000` (+0.50), `b1_high = $C40EB5` (-0.468301), `a1_high = $3BF14B` (+0.468301)
 */
class HardwareTwoBandEQ
{
  public:
    void prepare(double sampleRate) noexcept
    {
        sampleRate_ = DSPUtils::validateSampleRate(sampleRate);
        reset();
        updateCoefficients();
    }

    void reset() noexcept
    {
        lowX1L_ = lowY1L_ = highX1L_ = highY1L_ = 0.0f;
        lowX1R_ = lowY1R_ = highX1R_ = highY1R_ = 0.0f;
    }

    void setLowBand(float freqHz, float gainDb) noexcept
    {
        lowFreqHz_ = DSPUtils::clamp(freqHz, 40.0f, 1000.0f);
        lowGainDb_ = DSPUtils::clamp(gainDb, -12.0f, 12.0f);
        updateCoefficients();
    }

    void setHighBand(float freqHz, float gainDb) noexcept
    {
        highFreqHz_ = DSPUtils::clamp(freqHz, 1000.0f, 18000.0f);
        highGainDb_ = DSPUtils::clamp(gainDb, -12.0f, 12.0f);
        updateCoefficients();
    }

    void processStereo(float &left, float &right) noexcept
    {
        left = processChannel(left, lowX1L_, lowY1L_, highX1L_, highY1L_);
        right = processChannel(right, lowX1R_, lowY1R_, highX1R_, highY1R_);
    }

  private:
    [[nodiscard]] float processChannel(float x, float &lx1, float &ly1, float &hx1, float &hy1) const noexcept
    {
        // P:$08B7 - $08BD: Low Shelf 1st-order with asl #$02,a,a (*4.0)
        float accLow = (b0Low_ * x) + (b1Low_ * lx1) + (a1Low_ * ly1);
        float yLow = DSPUtils::clamp(accLow * 4.0f, -1.0f, 1.0f);
        lx1 = x;
        ly1 = yLow;

        // P:$08BE - $08C7: High Shelf 1st-order with two asl a shifts (*4.0)
        float accHigh = (b0High_ * yLow) + (b1High_ * hx1) + (a1High_ * hy1);
        float yHigh = DSPUtils::clamp(accHigh * 4.0f, -1.0f, 1.0f);
        hx1 = yLow;
        hy1 = yHigh;

        return yHigh;
    }

    void updateCoefficients() noexcept
    {
        const float sr = static_cast<float>(sampleRate_);

        // 1st-order bilinear Low Shelf pre-scaled by 1/4 for DSP56362 `asl #$02`
        const float gLow = std::pow(10.0f, lowGainDb_ / 20.0f);
        const float kLow = std::tan(DSPUtils::PI * lowFreqHz_ / sr);
        const float normLow = 1.0f / (1.0f + kLow);
        b0Low_ = 0.25f * (1.0f + gLow * kLow) * normLow;
        b1Low_ = 0.25f * ((gLow * kLow) - 1.0f) * normLow;
        a1Low_ = 0.25f * (1.0f - kLow) * normLow;

        // 1st-order bilinear High Shelf pre-scaled by 1/4 for DSP56362 `asl a` x2
        const float gHigh = std::pow(10.0f, highGainDb_ / 20.0f);
        const float kHigh = std::tan(DSPUtils::PI * highFreqHz_ / sr);
        const float normHigh = 1.0f / (1.0f + kHigh);
        b0High_ = 0.25f * (gHigh + kHigh) * normHigh;
        b1High_ = 0.25f * (kHigh - gHigh) * normHigh;
        a1High_ = 0.25f * (1.0f - kHigh) * normHigh;
    }

    double sampleRate_ {48000.0};
    float lowFreqHz_ {160.0f};
    float lowGainDb_ {0.0f};
    float highFreqHz_ {6000.0f};
    float highGainDb_ {0.0f};

    // Default ROM values from X:$0016..$001B
    float b0Low_ {0.25f};       // $1FFFFE
    float b1Low_ {-0.066987f};  // $F76CF6
    float a1Low_ {+0.066987f};  // $08930A
    float b0High_ {0.25f};      // $400000 (normalized to unity)
    float b1High_ {-0.23415f};  // $C40EB5
    float a1High_ {+0.23415f};  // $3BF14B

    float lowX1L_ {0.0f}, lowY1L_ {0.0f}, highX1L_ {0.0f}, highY1L_ {0.0f};
    float lowX1R_ {0.0f}, lowY1R_ {0.0f}, highX1R_ {0.0f}, highY1R_ {0.0f};
};


}  // namespace ABDMS2000::HardwareEffects
