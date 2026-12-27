#pragma once

#include "DspCore/DspEnvelopeFollower.h"

#include <algorithm>

namespace ABDMS2000
{

/**
 * @brief Envelope follower shim over `abd::dsp::EnvelopeFollower` (ABDShared::DspCore).
 */
class EnvelopeFollower
{
  public:
    EnvelopeFollower() = default;

    void prepare(double sampleRate) noexcept
    {
        inner_.prepare(sampleRate);
        inner_.setAttackTime(0.0f);
        inner_.setReleaseTime(0.05f);
    }

    void reset() noexcept
    {
        inner_.reset();
    }

    void setReleaseTime(float timeInSeconds) noexcept
    {
        inner_.setReleaseTime(std::clamp(timeInSeconds, 0.002f, 0.5f));
    }

    float process(float sample) noexcept
    {
        return inner_.process(sample);
    }

    float getCurrentLevel() const noexcept
    {
        return inner_.getCurrentLevel();
    }

  private:
    abd::dsp::EnvelopeFollower inner_;
};

}  // namespace ABDMS2000
