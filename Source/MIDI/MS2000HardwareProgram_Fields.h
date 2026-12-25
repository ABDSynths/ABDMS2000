#pragma once

namespace ABDMS2000
{

inline const std::vector<MS2000HardwareProgram::Field> &MS2000HardwareProgram::synthFields()
{
    static const std::vector<Field> fields = {
        // globales
        {GLOBAL_FLAGS, 4, 5, nullptr, Xform::Bit},                 // voice mode (tratado aparte)
        {GLOBAL_FLAGS, 6, 7, ParamIDs::timbreVoices, Xform::Bit},  // reparto de las 4 voces
        {SCALE_BYTE, 4, 7, ParamIDs::scaleKey, Xform::Bit},
        {SCALE_BYTE, 0, 3, ParamIDs::scaleType, Xform::Bit},
        {SPLIT_POINT, 0, 0, ParamIDs::splitPoint, Xform::Raw},
        {DELAY_TIME, 0, 0, ParamIDs::delayTime, Xform::Raw},
        {DELAY_DEPTH, 0, 0, ParamIDs::delayDepth, Xform::Raw},
        {DELAY_DEPTH, 0, 0, ParamIDs::delayFeedback, Xform::Raw},
        {DELAY_TYPE, 0, 0, ParamIDs::delayType, Xform::Raw},
        {MODFX_SPEED, 0, 0, ParamIDs::modFxSpeed, Xform::Raw},
        {MODFX_DEPTH, 0, 0, ParamIDs::modFxDepth, Xform::Raw},
        {MODFX_TYPE, 0, 0, ParamIDs::modFxType, Xform::Raw},
        {EQ_HI_FREQ, 0, 0, ParamIDs::eqHighFreq, Xform::EqFreq},
        {EQ_HI_GAIN, 0, 0, ParamIDs::eqHighGain, Xform::EqGain},
        {EQ_LO_FREQ, 0, 0, ParamIDs::eqLowFreq, Xform::EqFreq},
        {EQ_LO_GAIN, 0, 0, ParamIDs::eqLowGain, Xform::EqGain},
        {ARP_FLAGS, 7, 7, ParamIDs::arpOn, Xform::Bit},
        {ARP_FLAGS, 6, 6, ParamIDs::arpLatch, Xform::Bit},
        {ARP_TYPE_RNG, 0, 3, ParamIDs::arpType, Xform::Bit},
        {ARP_TYPE_RNG, 4, 7, ParamIDs::arpRange, Xform::ArpRange},
        {ARP_GATE, 0, 0, ParamIDs::arpGate, Xform::Raw},
        {ARP_RES, 0, 0, ParamIDs::arpResolution, Xform::ArpRes},
        {ARP_SWING, 0, 0, ParamIDs::arpSwing, Xform::Signed2sComplement},
        // timbre 1 — voz y osciladores
        {TIMBRE1_START + ti::FLAGS, 6, 7, ParamIDs::voiceMode, Xform::Bit},
        {TIMBRE1_START + ti::FLAGS, 3, 3, ParamIDs::triggerMode, Xform::Bit},
        {TIMBRE1_START + ti::FLAGS, 0, 1, ParamIDs::keyPriority, Xform::Bit},
        {TIMBRE1_START + ti::FLAGS, 4, 4, ParamIDs::eg1Reset, Xform::Bit},
        {TIMBRE1_START + ti::FLAGS, 5, 5, ParamIDs::eg2Reset, Xform::Bit},
        {TIMBRE1_START + ti::UNISON_DETUNE, 0, 0, ParamIDs::unisonDetune, Xform::Raw},
        {TIMBRE1_START + ti::TUNE, 0, 0, ParamIDs::pitchTune, Xform::Signed},
        {TIMBRE1_START + ti::BEND_RANGE, 0, 0, ParamIDs::pitchBendRange, Xform::Signed},
        {TIMBRE1_START + ti::TRANSPOSE, 0, 0, ParamIDs::pitchTranspose, Xform::Signed},
        {TIMBRE1_START + ti::VIBRATO, 0, 0, ParamIDs::vibratoInt, Xform::Signed},
        {TIMBRE1_START + ti::PORTAMENTO, 0, 6, ParamIDs::portamentoTime, Xform::Duration127},
        {TIMBRE1_START + ti::OSC1_WAVE, 0, 0, ParamIDs::osc1Wave, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_CTRL1, 0, 0, ParamIDs::osc1Ctrl1, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_CTRL2, 0, 0, ParamIDs::osc1Ctrl2, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_DWGS, 0, 0, ParamIDs::osc1DwgsWave, Xform::Raw},
        {TIMBRE1_START + ti::OSC2_FLAGS, 4, 5, ParamIDs::osc2ModType, Xform::Bit},
        {TIMBRE1_START + ti::OSC2_FLAGS, 0, 1, ParamIDs::osc2Wave, Xform::Bit},
        {TIMBRE1_START + ti::OSC2_SEMITONE, 0, 0, ParamIDs::osc2Semitone, Xform::Signed},
        {TIMBRE1_START + ti::OSC2_TUNE, 0, 0, ParamIDs::osc2Tune, Xform::Signed},
        {TIMBRE1_START + ti::MIX_OSC1, 0, 0, ParamIDs::mixOsc1Level, Xform::Raw},
        {TIMBRE1_START + ti::MIX_OSC2, 0, 0, ParamIDs::mixOsc2Level, Xform::Raw},
        {TIMBRE1_START + ti::MIX_NOISE, 0, 0, ParamIDs::mixNoiseLevel, Xform::Raw},
        // timbre 1 — filtro, amp, EG, LFO
        {TIMBRE1_START + ti::FILTER_TYPE, 0, 0, ParamIDs::filterType, Xform::Raw},
        {TIMBRE1_START + ti::CUTOFF, 0, 0, ParamIDs::filterCutoff, Xform::Raw},
        {TIMBRE1_START + ti::RESONANCE, 0, 0, ParamIDs::filterResonance, Xform::Raw},
        {TIMBRE1_START + ti::FILTER_EG1_INT, 0, 0, ParamIDs::filterEg1Int, Xform::Signed},
        {TIMBRE1_START + ti::FILTER_KEYTRACK, 0, 0, ParamIDs::filterKeyTrack, Xform::Signed},
        {TIMBRE1_START + ti::FILTER_VELO, 0, 0, ParamIDs::filterVelo, Xform::Signed},
        {TIMBRE1_START + ti::AMP_LEVEL, 0, 0, ParamIDs::ampLevel, Xform::Raw},
        {TIMBRE1_START + ti::AMP_PAN, 0, 0, ParamIDs::ampPan, Xform::Signed},
        {TIMBRE1_START + ti::AMP_FLAGS, 0, 0, ParamIDs::ampDistortion, Xform::Bit},
        {TIMBRE1_START + ti::AMP_FLAGS, 6, 6, ParamIDs::ampGate, Xform::Bit},
        {TIMBRE1_START + ti::AMP_KEYTRACK, 0, 0, ParamIDs::ampKeyTrack, Xform::Signed},
        {TIMBRE1_START + ti::AMP_VELO, 0, 0, ParamIDs::ampVelo, Xform::Signed},
        {TIMBRE1_START + ti::EG1_ATTACK, 0, 0, ParamIDs::eg1Attack, Xform::Raw},
        {TIMBRE1_START + ti::EG1_DECAY, 0, 0, ParamIDs::eg1Decay, Xform::Raw},
        {TIMBRE1_START + ti::EG1_SUSTAIN, 0, 0, ParamIDs::eg1Sustain, Xform::Raw},
        {TIMBRE1_START + ti::EG1_RELEASE, 0, 0, ParamIDs::eg1Release, Xform::Raw},
        {TIMBRE1_START + ti::EG2_ATTACK, 0, 0, ParamIDs::eg2Attack, Xform::Raw},
        {TIMBRE1_START + ti::EG2_DECAY, 0, 0, ParamIDs::eg2Decay, Xform::Raw},
        {TIMBRE1_START + ti::EG2_SUSTAIN, 0, 0, ParamIDs::eg2Sustain, Xform::Raw},
        {TIMBRE1_START + ti::EG2_RELEASE, 0, 0, ParamIDs::eg2Release, Xform::Raw},
        {TIMBRE1_START + ti::LFO1_FLAGS, 0, 1, ParamIDs::lfo1Wave, Xform::Bit},
        {TIMBRE1_START + ti::LFO1_FLAGS, 4, 5, ParamIDs::lfo1KeySync, Xform::Bit},
        {TIMBRE1_START + ti::LFO1_FREQ, 0, 0, ParamIDs::lfo1Freq, Xform::Raw},
        {TIMBRE1_START + ti::LFO1_FLAGS2, 7, 7, ParamIDs::lfo1TempoSync, Xform::Bit},
        {TIMBRE1_START + ti::LFO1_FLAGS2, 0, 4, ParamIDs::lfo1SyncNote, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FLAGS, 0, 1, ParamIDs::lfo2Wave, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FLAGS, 4, 5, ParamIDs::lfo2KeySync, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FREQ, 0, 0, ParamIDs::lfo2Freq, Xform::Raw},
        {TIMBRE1_START + ti::LFO2_FLAGS2, 7, 7, ParamIDs::lfo2TempoSync, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FLAGS2, 0, 4, ParamIDs::lfo2SyncNote, Xform::Bit},
        // timbre 1 — virtual patch
        {TIMBRE1_START + ti::PATCH1, 0, 3, ParamIDs::patch1Source, Xform::Bit},
        {TIMBRE1_START + ti::PATCH1, 4, 7, ParamIDs::patch1Destination, Xform::Bit},
        {TIMBRE1_START + ti::PATCH1_INT, 0, 0, ParamIDs::patch1Intensity, Xform::Signed},
        {TIMBRE1_START + ti::PATCH2, 0, 3, ParamIDs::patch2Source, Xform::Bit},
        {TIMBRE1_START + ti::PATCH2, 4, 7, ParamIDs::patch2Destination, Xform::Bit},
        {TIMBRE1_START + ti::PATCH2_INT, 0, 0, ParamIDs::patch2Intensity, Xform::Signed},
        {TIMBRE1_START + ti::PATCH3, 0, 3, ParamIDs::patch3Source, Xform::Bit},
        {TIMBRE1_START + ti::PATCH3, 4, 7, ParamIDs::patch3Destination, Xform::Bit},
        {TIMBRE1_START + ti::PATCH3_INT, 0, 0, ParamIDs::patch3Intensity, Xform::Signed},
        {TIMBRE1_START + ti::PATCH4, 0, 3, ParamIDs::patch4Source, Xform::Bit},
        {TIMBRE1_START + ti::PATCH4, 4, 7, ParamIDs::patch4Destination, Xform::Bit},
        {TIMBRE1_START + ti::PATCH4_INT, 0, 0, ParamIDs::patch4Intensity, Xform::Signed},
        // timbre 1 — mod sequencer (cabecera; las 3 filas van en `seqRow()`)
        {TIMBRE1_START + ti::SEQ_FLAGS, 7, 7, ParamIDs::modSeqOn, Xform::Bit},
        {TIMBRE1_START + ti::SEQ_FLAGS, 6, 6, ParamIDs::seqRunMode, Xform::Bit},
        {TIMBRE1_START + ti::SEQ_FLAGS, 0, 4, ParamIDs::modSeqResolution, Xform::Bit},
        {TIMBRE1_START + ti::SEQ_FLAGS2, 4, 7, ParamIDs::seqLastStep, Xform::SeqLastStep},
        {TIMBRE1_START + ti::SEQ_FLAGS2, 2, 3, ParamIDs::modSeqType, Xform::Bit},
        {TIMBRE1_START + ti::SEQ_FLAGS2, 0, 1, ParamIDs::seqKeySync, Xform::Bit}};
    return fields;
}

/** Tabla real → motor del Timbre 1 **en modo vocoder** (bandas y vocoder). */
inline const std::vector<MS2000HardwareProgram::Field> &MS2000HardwareProgram::vocoderFields()
{
    static const std::vector<Field> fields = {
        {TIMBRE1_START + ti::FLAGS, 6, 7, ParamIDs::voiceMode, Xform::Bit},
        {TIMBRE1_START + ti::UNISON_DETUNE, 0, 0, ParamIDs::unisonDetune, Xform::Raw},
        {TIMBRE1_START + ti::TUNE, 0, 0, ParamIDs::pitchTune, Xform::Signed},
        {TIMBRE1_START + ti::BEND_RANGE, 0, 0, ParamIDs::pitchBendRange, Xform::Signed},
        {TIMBRE1_START + ti::TRANSPOSE, 0, 0, ParamIDs::pitchTranspose, Xform::Signed},
        {TIMBRE1_START + ti::VIBRATO, 0, 0, ParamIDs::vibratoInt, Xform::Signed},
        {TIMBRE1_START + ti::OSC1_WAVE, 0, 0, ParamIDs::osc1Wave, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_CTRL1, 0, 0, ParamIDs::osc1Ctrl1, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_CTRL2, 0, 0, ParamIDs::osc1Ctrl2, Xform::Raw},
        {TIMBRE1_START + ti::OSC1_DWGS, 0, 0, ParamIDs::osc1DwgsWave, Xform::Raw},
        {TIMBRE1_START + ti::OSC2_FLAGS, 0, 0, ParamIDs::vocoderHpfGate, Xform::Bit},
        {TIMBRE1_START + ti::PORTAMENTO, 0, 6, ParamIDs::portamentoTime, Xform::Bit},
        {TIMBRE1_START + ti::MIX_OSC1, 0, 0, ParamIDs::mixOsc1Level, Xform::Raw},
        {TIMBRE1_START + ti::MIX_OSC2, 0, 0, ParamIDs::mixOsc2Level, Xform::Raw},
        {TIMBRE1_START + ti::MIX_NOISE, 0, 0, ParamIDs::vocoderHpfLevel, Xform::Raw},
        {TIMBRE1_START + ti::FILTER_TYPE, 0, 0, ParamIDs::filterType, Xform::Raw},
        {TIMBRE1_START + ti::FILTER_TYPE, 0, 0, ParamIDs::vocoderThreshold, Xform::Raw},
        {TIMBRE1_START + ti::CUTOFF, 0, 0, ParamIDs::filterCutoff, Xform::Raw},
        {TIMBRE1_START + ti::CUTOFF, 0, 0, ParamIDs::vocoderCutoff, Xform::Signed},
        {TIMBRE1_START + ti::RESONANCE, 0, 0, ParamIDs::filterResonance, Xform::Raw},
        {TIMBRE1_START + ti::RESONANCE, 0, 0, ParamIDs::vocoderResonance, Xform::Raw},
        {TIMBRE1_START + ti::FILTER_EG1_INT, 0, 0, ParamIDs::vocoderFormantShift, Xform::FormantShift},
        {TIMBRE1_START + ti::FILTER_VELO, 0, 0, ParamIDs::vocoderGateSense, Xform::Raw},
        {TIMBRE1_START + ti::FILTER_KEYTRACK, 0, 2, ParamIDs::vocoderModSource, Xform::Bit},
        {TIMBRE1_START + ti::AMP_LEVEL, 0, 0, ParamIDs::ampLevel, Xform::Raw},
        {TIMBRE1_START + ti::AMP_PAN, 0, 0, ParamIDs::ampPan, Xform::Signed},
        {TIMBRE1_START + ti::AMP_PAN, 0, 0, ParamIDs::vocoderEfSense, Xform::Raw},
        {TIMBRE1_START + ti::AMP_FLAGS, 0, 0, ParamIDs::ampDistortion, Xform::Bit},
        {TIMBRE1_START + ti::AMP_FLAGS, 6, 6, ParamIDs::ampGate, Xform::Bit},
        {TIMBRE1_START + ti::AMP_VELO, 0, 0, ParamIDs::vocoderDirectLevel, Xform::Raw},
        {TIMBRE1_START + ti::AMP_KEYTRACK, 0, 0, ParamIDs::vocoderModInt, Xform::Signed},
        {TIMBRE1_START + ti::EG1_ATTACK, 0, 0, ParamIDs::eg1Attack, Xform::Raw},
        {TIMBRE1_START + ti::EG1_DECAY, 0, 0, ParamIDs::eg1Decay, Xform::Raw},
        {TIMBRE1_START + ti::EG1_SUSTAIN, 0, 0, ParamIDs::eg1Sustain, Xform::Raw},
        {TIMBRE1_START + ti::EG1_RELEASE, 0, 0, ParamIDs::eg1Release, Xform::Raw},
        {TIMBRE1_START + ti::EG2_ATTACK, 0, 0, ParamIDs::eg2Attack, Xform::Raw},
        {TIMBRE1_START + ti::EG2_DECAY, 0, 0, ParamIDs::eg2Decay, Xform::Raw},
        {TIMBRE1_START + ti::EG2_SUSTAIN, 0, 0, ParamIDs::eg2Sustain, Xform::Raw},
        {TIMBRE1_START + ti::EG2_RELEASE, 0, 0, ParamIDs::eg2Release, Xform::Raw},
        {TIMBRE1_START + ti::LFO1_FLAGS, 0, 1, ParamIDs::lfo1Wave, Xform::Bit},
        {TIMBRE1_START + ti::LFO1_FLAGS, 4, 5, ParamIDs::lfo1KeySync, Xform::Bit},
        {TIMBRE1_START + ti::LFO1_FREQ, 0, 0, ParamIDs::lfo1Freq, Xform::Raw},
        {TIMBRE1_START + ti::LFO2_FLAGS, 0, 1, ParamIDs::lfo2Wave, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FLAGS, 4, 5, ParamIDs::lfo2KeySync, Xform::Bit},
        {TIMBRE1_START + ti::LFO2_FREQ, 0, 0, ParamIDs::lfo2Freq, Xform::Raw},
        // Delays / FX / EQ globales, con la misma lectura que en modo synth
        {DELAY_TIME, 0, 0, ParamIDs::delayTime, Xform::Raw},
        {DELAY_DEPTH, 0, 0, ParamIDs::delayDepth, Xform::Raw},
        {DELAY_DEPTH, 0, 0, ParamIDs::delayFeedback, Xform::Raw},
        {DELAY_TYPE, 0, 0, ParamIDs::delayType, Xform::Raw},
        {MODFX_SPEED, 0, 0, ParamIDs::modFxSpeed, Xform::Raw},
        {MODFX_DEPTH, 0, 0, ParamIDs::modFxDepth, Xform::Raw},
        {MODFX_TYPE, 0, 0, ParamIDs::modFxType, Xform::Raw},
        {EQ_HI_FREQ, 0, 0, ParamIDs::eqHighFreq, Xform::EqFreq},
        {EQ_HI_GAIN, 0, 0, ParamIDs::eqHighGain, Xform::EqGain},
        {EQ_LO_FREQ, 0, 0, ParamIDs::eqLowFreq, Xform::EqFreq},
        {EQ_LO_GAIN, 0, 0, ParamIDs::eqLowGain, Xform::EqGain}};
    return fields;
}

// ─── Mod Sequence: 3 filas por timbre ────────────────────────────────────
//
// Bytes 52/53 del bloque = cabecera (on/off, resolución, último paso, tipo y key
// sync, ya en `synthFields()`). Cada fila ocupa: byte de destino (0..30 = los 31

inline const MS2000HardwareProgram::SeqRow &MS2000HardwareProgram::seqRow(size_t row)
{
    static const SeqRow rows[3] = {
        {ti::SEQ1_KNOB, ti::SEQ1_MOTION, ti::SEQ1_STEPS, ParamIDs::seq1Dest, ParamIDs::seq1Motion},
        {ti::SEQ2_KNOB, ti::SEQ2_MOTION, ti::SEQ2_STEPS, ParamIDs::seq2Dest, ParamIDs::seq2Motion},
        {ti::SEQ3_KNOB, ti::SEQ3_MOTION, ti::SEQ3_STEPS, ParamIDs::seq3Dest, ParamIDs::seq3Motion}};
    return rows[row % 3];
}

/** Id del paso `step` (0..15) de la fila `row` (0..2): `seq1Step1` … `seq3Step16`. */
inline std::string MS2000HardwareProgram::seqStepParamId(size_t row, size_t step)
{
    return "seq" + std::to_string(row + 1) + "Step" + std::to_string(step + 1);
}


}  // namespace ABDMS2000
