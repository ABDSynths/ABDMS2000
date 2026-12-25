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

void SynthEngine::dispatchMidiEvent(const abd::synth::MidiEvent &msg)
{
    if (msg.isNoteOn())
    {
        noteOn(msg.getChannel(), msg.getNoteNumber(), msg.getFloatVelocity());
    }
    else if (msg.isNoteOff())
    {
        noteOff(msg.getChannel(), msg.getNoteNumber(), msg.getFloatVelocity());
    }
    else if (msg.isAllNotesOff() || msg.isAllSoundOff())
    {
        allNotesOff();
    }
    else if (msg.isPitchWheel())
    {
        const float pb = (msg.getPitchWheelValue() - 8192) / 8192.0f;
        setPitchBend(pb);
        voiceParamsA_.pitchBendValue = pitchBendValue_.load(std::memory_order_relaxed);
        voiceParamsB_.pitchBendValue = voiceParamsA_.pitchBendValue;
        voiceManagerA_.applyBlockParams(voiceParamsA_);
        voiceManagerB_.applyBlockParams(voiceParamsB_);
    }
    else if (msg.isController() && msg.getControllerNumber() == 1)
    {
        const float mw = msg.getControllerValue() / 127.0f;
        setModWheel(mw);
        const float modCombined = std::clamp(modWheelValue_.load(std::memory_order_relaxed)
                                                 + aftertouchValue_.load(std::memory_order_relaxed),
                                             0.0f,
                                             1.0f);
        voiceParamsA_.modWheelValue = modCombined;
        voiceParamsB_.modWheelValue = modCombined;
        voiceManagerA_.applyBlockParams(voiceParamsA_);
        voiceManagerB_.applyBlockParams(voiceParamsB_);
    }
    else if (msg.isController() && msg.getControllerNumber() == 64)
    {
        const bool sustainDown = msg.getControllerValue() >= 64;
        voiceManagerA_.setHoldButtonState(sustainDown);
        voiceManagerB_.setHoldButtonState(sustainDown);
    }
    else if (msg.isChannelPressure())
    {
        setAftertouch(msg.getChannelPressureValue() / 127.0f);
        const float modCombined = std::clamp(modWheelValue_.load(std::memory_order_relaxed)
                                                 + aftertouchValue_.load(std::memory_order_relaxed),
                                             0.0f,
                                             1.0f);
        voiceParamsA_.modWheelValue = modCombined;
        voiceParamsB_.modWheelValue = modCombined;
        voiceManagerA_.applyBlockParams(voiceParamsA_);
        voiceManagerB_.applyBlockParams(voiceParamsB_);
    }
    else if (msg.isAftertouch())
    {
        setAftertouch(msg.getAfterTouchValue() / 127.0f);
        const float modCombined = std::clamp(modWheelValue_.load(std::memory_order_relaxed)
                                                 + aftertouchValue_.load(std::memory_order_relaxed),
                                             0.0f,
                                             1.0f);
        voiceParamsA_.modWheelValue = modCombined;
        voiceParamsB_.modWheelValue = modCombined;
        voiceManagerA_.applyBlockParams(voiceParamsA_);
        voiceManagerB_.applyBlockParams(voiceParamsB_);
    }
}


void SynthEngine::noteOn(int midiChannel, int midiNoteNumber, float velocity)
{
    (void) midiChannel;

    // ¿Es la primera nota de cada timbre? El Key Sync "Timbre" reinicia la fila al
    // primer note-on del timbre, y "Voice" en cada uno (byte 53 bits 0,1 reales).
    const bool firstNoteOfA = (voiceManagerA_.getActiveVoiceCount() == 0);
    const bool firstNoteOfB = (voiceManagerB_.getActiveVoiceCount() == 0);
    const bool playsA = (timbreMode_ != 1) || (midiNoteNumber < splitKey_);
    const bool playsB = (timbreMode_ == 2) || (timbreMode_ == 1 && midiNoteNumber >= splitKey_);

    // Key Sync del Mod Sequencer se ejecuta ANTES de disparar las voces para que el paso 0
    // se aplique inmediatamente a las envolventes/cutoff/pitch de la nueva nota.
    bool syncedA = false;
    bool syncedB = false;
    const auto keySyncTimbre = [this](bool second, bool plays, bool firstOfTimbre) -> bool
    {
        if (!plays)
            return false;
        const int sync = static_cast<int>(paramValue(second, ParamIDs::seqKeySync, 0.0f));
        if (sync == static_cast<int>(ModSeqKeySync::Off))
            return false;
        if (sync == static_cast<int>(ModSeqKeySync::Timbre) && !firstOfTimbre)
            return false;
        const size_t first = second ? ModSequencer::TIMBRE2_TRACK : ModSequencer::TIMBRE1_TRACK;
        modSeq_.triggerKeySync(first, ModSequencer::TRACKS_PER_TIMBRE);
        return true;
    };
    syncedA = keySyncTimbre(false, playsA, firstNoteOfA);
    syncedB = keySyncTimbre(true, playsB, firstNoteOfB);

    if (modSeq_.isEnabled())
    {
        if (syncedA && paramValue(false, ParamIDs::modSeqOn, 0.0f) > 0.5f)
        {
            readTimbreParams(false, voiceParamsA_);
            applySeqModulation(false, voiceParamsA_);
            voiceManagerA_.applyBlockParams(voiceParamsA_);
        }
        if (syncedB && paramValue(true, ParamIDs::modSeqOn, 0.0f) > 0.5f)
        {
            readTimbreParams(true, voiceParamsB_);
            applySeqModulation(true, voiceParamsB_);
            voiceManagerB_.applyBlockParams(voiceParamsB_);
        }
    }

    if (arpeggiator_.isEnabled())
    {
        // En el MS2000 real (ARP_FLAGS bits 4..5: 0=Both, 1=Timbre1, 2=Timbre2),
        // el timbre no asignado al arpegiador suena directamente al pulsar la tecla.
        const bool arpForA = (arpTarget_ == 0 || arpTarget_ == 1);
        const bool arpForB = (arpTarget_ == 0 || arpTarget_ == 2);
        if ((playsA && arpForA) || (playsB && arpForB))
            arpeggiator_.noteOn(midiNoteNumber, velocity);
        if (playsA && !arpForA)
            voiceManagerA_.noteOn(midiNoteNumber, velocity);
        if (playsB && !arpForB)
            voiceManagerB_.noteOn(midiNoteNumber, velocity);
    }
    else
    {
        if (timbreMode_ == 1)  // Split
        {
            if (midiNoteNumber < splitKey_)
                voiceManagerA_.noteOn(midiNoteNumber, velocity);
            else
                voiceManagerB_.noteOn(midiNoteNumber, velocity);
        }
        else if (timbreMode_ == 2)  // Dual / Layer
        {
            voiceManagerA_.noteOn(midiNoteNumber, velocity);
            voiceManagerB_.noteOn(midiNoteNumber, velocity);
        }
        else  // Single / Vocoder
        {
            voiceManagerA_.noteOn(midiNoteNumber, velocity);
        }
    }
}

void SynthEngine::noteOff(int midiChannel, int midiNoteNumber, float velocity, bool allowTailOff)
{
    (void) midiChannel;
    (void) velocity;
    (void) allowTailOff;
    if (arpeggiator_.isEnabled())
    {
        const bool playsA = (timbreMode_ != 1) || (midiNoteNumber < splitKey_);
        const bool playsB = (timbreMode_ == 2) || (timbreMode_ == 1 && midiNoteNumber >= splitKey_);
        const bool arpForA = (arpTarget_ == 0 || arpTarget_ == 1);
        const bool arpForB = (arpTarget_ == 0 || arpTarget_ == 2);
        if ((playsA && arpForA) || (playsB && arpForB))
            arpeggiator_.noteOff(midiNoteNumber);
        if (playsA && !arpForA)
            voiceManagerA_.noteOff(midiNoteNumber);
        if (playsB && !arpForB)
            voiceManagerB_.noteOff(midiNoteNumber);
    }
    else
    {
        if (timbreMode_ == 1)  // Split
        {
            if (midiNoteNumber < splitKey_)
                voiceManagerA_.noteOff(midiNoteNumber);
            else
                voiceManagerB_.noteOff(midiNoteNumber);
        }
        else if (timbreMode_ == 2)  // Dual / Layer
        {
            voiceManagerA_.noteOff(midiNoteNumber);
            voiceManagerB_.noteOff(midiNoteNumber);
        }
        else  // Single / Vocoder
        {
            voiceManagerA_.noteOff(midiNoteNumber);
        }
    }
}

void SynthEngine::triggerArpNote(int note, float velocity, bool isNoteOn) noexcept
{
    const bool arpForA = (arpTarget_ == 0 || arpTarget_ == 1);
    const bool arpForB = (arpTarget_ == 0 || arpTarget_ == 2);

    if (isNoteOn)
    {
        if (timbreMode_ == 1)
        {
            if (note < splitKey_)
            {
                if (arpForA)
                    voiceManagerA_.noteOn(note, velocity);
            }
            else
            {
                if (arpForB)
                    voiceManagerB_.noteOn(note, velocity);
            }
        }
        else if (timbreMode_ == 2)
        {
            if (arpForA)
                voiceManagerA_.noteOn(note, velocity);
            if (arpForB)
                voiceManagerB_.noteOn(note, velocity);
        }
        else
        {
            if (arpForA)
                voiceManagerA_.noteOn(note, velocity);
        }
    }
    else
    {
        if (timbreMode_ == 1)
        {
            if (note < splitKey_)
            {
                if (arpForA)
                    voiceManagerA_.noteOff(note);
            }
            else
            {
                if (arpForB)
                    voiceManagerB_.noteOff(note);
            }
        }
        else if (timbreMode_ == 2)
        {
            if (arpForA)
                voiceManagerA_.noteOff(note);
            if (arpForB)
                voiceManagerB_.noteOff(note);
        }
        else
        {
            if (arpForA)
                voiceManagerA_.noteOff(note);
        }
    }
}

void SynthEngine::allNotesOff()
{
    voiceManagerA_.allNotesOff();
    voiceManagerB_.allNotesOff();
    arpeggiator_.allNotesOff();
}


}  // namespace ABDMS2000
