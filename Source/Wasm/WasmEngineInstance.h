#pragma once
#include <cstddef>
#include <vector>
#include "../Core/Voice.h"
#include "../Core/VoiceManager.h"
#include "../DSP/Effects/DelayFX.h"
#include "../DSP/Effects/Equalizer.h"
#include "../DSP/Effects/ModFX.h"
#include "../DSP/Sequencer/Arpeggiator.h"
#include "../DSP/Sequencer/ModSequencer.h"
#include "../DSP/Vocoder/Vocoder16Band.h"

namespace ABDMS2000
{

class WasmEngineInstance
{
  public:
    WasmEngineInstance();
    void prepare(double sampleRate);
    void process(float *outL, float *outR, int numSamples);
    void setTempoBPM(float bpm);
    void refreshDelayTime() noexcept;
    void noteOn(int noteNumber, float velocity);
    void noteOff(int noteNumber);
    void allNotesOff();
    void setParam(const char *paramId, float value);
    void getSnapshot(float *scopeOut, float *vuL, float *vuR, int *activeVoices);
    void loadFactoryPreset(int index);

  private:
    void setEffectAndModParam(const std::string &id, float value);
    void applyModSeq(VoiceParameters &vp);

    double sampleRate_ {44100.0};
    // Delay Tempo Sync: se guarda el crudo de delayTime para poder volver al modo libre.
    bool delayTempoSync_ {false};
    int delaySyncNote_ {8};
    float delayTimeRaw_ {40.0f};
    int synthMode_ {0};
    // Valor crudo -63..+63 de cada slot de patch, para recalcular la ley de intensidad de la
    // ROM (getHardwarePatchIntensityNorm) cuando cambia el destino sin perder el knob.
    float patchRawIntensity_[4] {0.0f, 0.0f, 0.0f, 0.0f};
    int seqLastStep_ {16};
    int seqKeySync_ {0};
    VoiceManager voiceManager_;
    VoiceParameters voiceParams_;
    float masterVolume_ {0.8f};
    ModFX modFX_;
    DelayFX delayFX_;
    Equalizer masterEQ_;
    Vocoder16Band vocoder_;
    Arpeggiator arpeggiator_;
    ModSequencer modSeq_;
    std::vector<ArpNoteEvent> arpEvents_;

    std::vector<float> scopeBuffer_;
    size_t scopeIndex_ {0};
    float vuLeft_ {0.0f};
    float vuRight_ {0.0f};
};

}  // namespace ABDMS2000
