#include "VoiceManager.h"
#include <algorithm>
#include <cmath>
#include "../Common/DSPUtils.h"

namespace ABDMS2000
{

void VoiceManager::noteOff(int midiNote) noexcept
{
    if (assignMode_ == VoiceAssignMode::Mono || assignMode_ == VoiceAssignMode::Unison)
    {
        heldNotesStack_.erase(std::remove(heldNotesStack_.begin(), heldNotesStack_.end(), midiNote),
                              heldNotesStack_.end());

        if (slotStates_[0].currentMidiNote == midiNote)
        {
            slotStates_[0].isKeyPressed = false;
            if (isHoldActive_)
            {
                slotStates_[0].isHeldByLatch = true;
            }
            else
            {
                if (heldNotesStack_.empty())
                {
                    if (assignMode_ == VoiceAssignMode::Mono)
                    {
                        releaseVoiceSlot(0);
                    }
                    else
                    {
                        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
                            releaseVoiceSlot(i);
                    }
                    lastMonoNote_ = -1;
                }
                else
                {
                    // Fall back to previous held note in stack
                    // Al soltar: Last vuelve a la ultima tecla, Low/High al extremo.
                    int prevNote = pickPriorityNote(heldNotesStack_.back());
                    slotStates_[0].isKeyPressed = true;
                    slotStates_[0].currentMidiNote = prevNote;
                    slotStates_[0].noteOnTime = ++globalTimeCounter_;

                    bool glideOn = (glideTimeSec_ > 0.001f);
                    if (assignMode_ == VoiceAssignMode::Mono)
                    {
                        voices_[0].noteOn(prevNote, 0.8f, glideOn, false, true);
                    }
                    else
                    {
                        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
                        {
                            slotStates_[i].isKeyPressed = true;
                            slotStates_[i].currentMidiNote = prevNote;
                            slotStates_[i].noteOnTime = globalTimeCounter_;
                            voices_[i].noteOn(prevNote, 0.8f, glideOn, false, true);
                        }
                    }
                    lastMonoNote_ = prevNote;
                }
            }
        }
    }
    else  // VoiceAssignMode::Poly
    {
        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
        {
            if (slotStates_[i].currentMidiNote == midiNote)
            {
                slotStates_[i].isKeyPressed = false;
                if (isHoldActive_)
                {
                    slotStates_[i].isHeldByLatch = true;
                }
                else
                {
                    releaseVoiceSlot(i);
                }
            }
        }
    }
}

void VoiceManager::allNotesOff() noexcept
{
    heldNotesStack_.clear();
    lastMonoNote_ = -1;
    for (size_t i = 0; i < voices_.size(); ++i)
    {
        slotStates_[i].currentMidiNote = -1;
        slotStates_[i].isKeyPressed = false;
        slotStates_[i].isHeldByLatch = false;
        voices_[i].stopImmediately();
    }
}

void VoiceManager::applyBlockParams(const VoiceParameters &params) noexcept
{
    baseBlockParams_ = params;
    setPortamentoTime(params.portamentoTime);

    // En modo clásico MS2000 (synthMode == 0) no existe el reparto estéreo Unison:
    // las 4 voces comparten un único bus acumulador en fase, sin panning diferenciado.
    // Sólo en Advanced mode (synthMode == 2) el reparto estéreo Unison está disponible.
    const float unisonSpreadClamped = (synthMode_ == 2) ? unisonSpread_ : 0.0f;

    if (assignMode_ == VoiceAssignMode::Unison)
    {
        // Compute Unison Detune and Stereo Spread offsets per voice
        const size_t numUnison = std::min(activeVoiceCapacity_, size_t(4));
        const float detuneOffsets[4] = {-unisonDetune_, unisonDetune_ * 0.33f, -unisonDetune_ * 0.33f, unisonDetune_};
        const float panOffsets[4] = {-unisonSpreadClamped, unisonSpreadClamped * 0.5f, -unisonSpreadClamped * 0.5f, unisonSpreadClamped};

        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
        {
            VoiceParameters p = baseBlockParams_;
            size_t uIdx = i % numUnison;
            p.voiceDetuneCents += detuneOffsets[uIdx];
            p.panpot = DSPUtils::clamp(p.panpot + panOffsets[uIdx], -1.0f, 1.0f);
            voices_[i].applyBlockParams(p);
        }
    }
    else
    {
        for (size_t i = 0; i < activeVoiceCapacity_; ++i)
        {
            voices_[i].applyBlockParams(baseBlockParams_);
        }
    }
}

void VoiceManager::process(float &leftOut, float &rightOut, int diagPoint, float diagTone, float audioInSample) noexcept
{
    leftOut = 0.0f;
    rightOut = 0.0f;

    size_t activeCount = 0;
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (voices_[i].isActive())
        {
            float vl = 0.0f;
            float vr = 0.0f;
            voices_[i].renderNextSample(vl, vr, diagPoint, diagTone, audioInSample);
            leftOut += vl;
            rightOut += vr;
            activeCount++;
        }
    }

    // If diagnostic tone is requested at pre-filter or OSC1 (or VCA is bypassed) and no voice is triggered by noteOn,
    // route it through Voice 0 so the user can test the filter & VCA continuously!
    if (activeCount == 0)
    {
        if (diagPoint >= 4)
        {
            float vl = 0.0f;
            float vr = 0.0f;
            voices_[0].renderDiagnosticSample(vl, vr, diagPoint, diagTone);
            leftOut += vl;
            rightOut += vr;
        }
        else if (baseBlockParams_.diagBypassVCA)
        {
            float vl = 0.0f;
            float vr = 0.0f;
            voices_[0].renderNextSample(vl, vr, 0, 0.0f, audioInSample);
            leftOut += vl;
            rightOut += vr;
        }
    }

    // Normalization scale factor for unison stack. En el hardware MS2000 (P:$0891..$08AF) las voces
    // comparten un headroom fijo de 4 voces de bus, sea cual sea el numero que apile el timbre.
    // Escalar por `activeVoiceCapacity_` daba +6 dB a un timbre Unison dentro de un Layer (2+2 voces),
    // porque dividia solo entre 2. Medido con --compare-emu en B05 "Uni Synth" (Layer 2+2 + Unison):
    // peak -1.88 dB -> -7.9 dB frente a -7.0 dB del oraculo y rms_err +10.86 dB -> +4.9 dB, sin
    // afectar a ningun otro preset (B05 es el unico Layer del corpus).
    if (assignMode_ == VoiceAssignMode::Unison)
    {
        constexpr float kHardwareBusVoices = 4.0f;
        const float scale = 1.0f / kHardwareBusVoices;
        leftOut *= scale;
        rightOut *= scale;
    }
}

size_t VoiceManager::getActiveVoiceCount() const noexcept
{
    size_t count = 0;
    for (size_t i = 0; i < activeVoiceCapacity_; ++i)
    {
        if (voices_[i].isActive())
            count++;
    }
    return count;
}


int VoiceManager::pickPriorityNote(int incoming) const noexcept
{
    if (heldNotesStack_.empty())
        return incoming;

    switch (keyPriority_)
    {
        case KeyPriority::Low:
            return *std::min_element(heldNotesStack_.begin(), heldNotesStack_.end());
        case KeyPriority::High:
            return *std::max_element(heldNotesStack_.begin(), heldNotesStack_.end());
        case KeyPriority::Last:
        default:
            return incoming;  // el stack ya empuja la nota nueva al final
    }
}

}  // namespace ABDMS2000
