#include "VoiceManager.h"
#include <algorithm>
#include <cmath>
#include "../Common/DSPUtils.h"

namespace ABDMS2000
{

void VoiceManager::prepare(double sampleRate) noexcept
{
    sampleRate_ = (sampleRate > 1000.0) ? sampleRate : 44100.0;
    heldNotesStack_.reserve(64);
    for (size_t i = 0; i < voices_.size(); ++i)
    {
        voices_[i].setNoiseSeed(0x12345678u + static_cast<uint32_t>(i) * 0x9E3779B9u);
        voices_[i].prepare(sampleRate_);
    }
    reset();
}

void VoiceManager::reset() noexcept
{
    for (auto &v : voices_)
    {
        v.reset();
    }
    for (auto &s : slotStates_)
    {
        s = VoiceSlotState {};
    }
    heldNotesStack_.clear();
    lastMonoNote_ = -1;
    globalTimeCounter_ = 0;
}

void VoiceManager::setPortamentoTime(float portamentoTime0to127) noexcept
{
    portamentoTimeParam_ = DSPUtils::clamp(portamentoTime0to127, 0.0f, 127.0f);
    float norm = portamentoTimeParam_ / 127.0f;
    // MS2000 measured portamento range: 0.0s to 4.5s via power 2.5 curve
    glideTimeSec_ = (norm <= 0.001f) ? 0.0f : (std::pow(norm, 2.5f) * 4.5f);
}

void VoiceManager::setHoldButtonState(bool active) noexcept
{
    isHoldActive_ = active;
    if (!isHoldActive_)
    {
        // When HOLD is deactivated, immediately release all voices whose keys are physically up
        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
        {
            if (slotStates_[i].isHeldByLatch && !slotStates_[i].isKeyPressed)
            {
                releaseVoiceSlot(i);
            }
        }
    }
}

void VoiceManager::setMaxPolyphony(size_t numVoices) noexcept
{
    activeVoiceCapacity_ = std::max(size_t(1), std::min(MAX_EXPANDED_VOICES, numVoices));
}

void VoiceManager::setSynthMode(int synthMode) noexcept
{
    synthMode_ = synthMode;
}

bool VoiceManager::anyKeyPressed() const noexcept
{
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (slotStates_[i].isKeyPressed)
            return true;
    }
    return false;
}

void VoiceManager::releaseVoiceSlot(size_t index) noexcept
{
    if (index >= activeVoiceCapacity_)
        return;
    slotStates_[index].currentMidiNote = -1;
    slotStates_[index].isKeyPressed = false;
    slotStates_[index].isHeldByLatch = false;
    voices_[index].noteOff();
}

int VoiceManager::findVoiceToSteal(int incomingNote) noexcept
{
    // Priority 3: Repeated Note Protection (Re-triggering)
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (slotStates_[i].currentMidiNote == incomingNote)
        {
            return static_cast<int>(i);
        }
    }

    // Free voice search (completely idle)
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (!voices_[i].isActive() && slotStates_[i].currentMidiNote == -1)
        {
            return static_cast<int>(i);
        }
    }

    // Priority 4: Steal voice latched by HOLD whose key was physically released
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (slotStates_[i].isHeldByLatch && !slotStates_[i].isKeyPressed)
        {
            return static_cast<int>(i);
        }
    }

    // Priority 1: Release Phase Stealing (steals voice in release closest to silence)
    int bestReleaseVoice = -1;
    float lowestAmp = 9999.0f;
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (voices_[i].isInRelease() || !slotStates_[i].isKeyPressed)
        {
            float amp = voices_[i].getCurrentAmpLevel();
            if (amp < lowestAmp)
            {
                lowestAmp = amp;
                bestReleaseVoice = static_cast<int>(i);
            }
        }
    }
    if (bestReleaseVoice != -1)
    {
        return bestReleaseVoice;
    }

    // Priority 2: FIFO Sustain Stealing (steals oldest held note)
    int oldestVoice = 0;
    uint32_t oldestTime = 0xFFFFFFFF;
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (slotStates_[i].noteOnTime < oldestTime)
        {
            oldestTime = slotStates_[i].noteOnTime;
            oldestVoice = static_cast<int>(i);
        }
    }
    return oldestVoice;
}

void VoiceManager::noteOn(int midiNote, float velocity) noexcept
{
    globalTimeCounter_++;

    if (assignMode_ == VoiceAssignMode::Mono)
    {
        // Single = legato (no re-dispara mientras se mantenga otra tecla); Multi (fabrica) = siempre.
        bool isLegato = (triggerMode_ == TriggerMode::Single) && (lastMonoNote_ != -1 && anyKeyPressed());
        auto dup = std::find(heldNotesStack_.begin(), heldNotesStack_.end(), midiNote);
        if (dup != heldNotesStack_.end())
            heldNotesStack_.erase(dup);
        heldNotesStack_.push_back(midiNote);

        // Prioridad de tecla: Last (por defecto), Low o High.
        const int sounding = pickPriorityNote(midiNote);

        slotStates_[0].isKeyPressed = true;
        slotStates_[0].isHeldByLatch = isHoldActive_;
        slotStates_[0].currentMidiNote = sounding;
        slotStates_[0].noteOnTime = globalTimeCounter_;

        bool glideOn = (glideTimeSec_ > 0.001f);
        bool isFirstTimbre = (heldNotesStack_.size() <= 1);

        voices_[0].noteOn(sounding, velocity, glideOn, isFirstTimbre, isLegato);
        lastMonoNote_ = sounding;
    }
    else if (assignMode_ == VoiceAssignMode::Unison)
    {
        bool isLegato = (triggerMode_ == TriggerMode::Single) && (lastMonoNote_ != -1 && anyKeyPressed());
        auto dup = std::find(heldNotesStack_.begin(), heldNotesStack_.end(), midiNote);
        if (dup != heldNotesStack_.end())
            heldNotesStack_.erase(dup);
        heldNotesStack_.push_back(midiNote);

        bool glideOn = (glideTimeSec_ > 0.001f);
        bool isFirstTimbre = (heldNotesStack_.size() <= 1);

        const int sounding = pickPriorityNote(midiNote);
        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
        {
            slotStates_[i].isKeyPressed = true;
            slotStates_[i].isHeldByLatch = isHoldActive_;
            slotStates_[i].currentMidiNote = sounding;
            slotStates_[i].noteOnTime = globalTimeCounter_;
            voices_[i].noteOn(sounding, velocity, glideOn, isFirstTimbre, isLegato);
        }
        lastMonoNote_ = sounding;
    }
    else  // VoiceAssignMode::Poly
    {
        int voiceIdx = findVoiceToSteal(midiNote);
        if (voiceIdx < 0 || static_cast<size_t>(voiceIdx) >= activeVoiceCapacity_)
            voiceIdx = 0;

        bool glideOn = (glideTimeSec_ > 0.001f);
        bool isFirstTimbre = (getActiveVoiceCount() == 0);

        slotStates_[voiceIdx].isKeyPressed = true;
        slotStates_[voiceIdx].isHeldByLatch = isHoldActive_;
        slotStates_[voiceIdx].currentMidiNote = midiNote;
        slotStates_[voiceIdx].noteOnTime = globalTimeCounter_;

        voices_[voiceIdx].noteOn(midiNote, velocity, glideOn, isFirstTimbre, false);
    }
}

}  // namespace ABDMS2000
