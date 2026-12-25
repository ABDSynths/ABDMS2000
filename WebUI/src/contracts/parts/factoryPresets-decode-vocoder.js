// WebUI/src/contracts/parts/factoryPresets-decode-vocoder.js — Vocoder timbre decode (part of factoryPresets.js).
import { clampByte, setBits } from './factoryPresets-encode-base.js';
import { FORMANT_SHIFT_TABLE } from './factoryPresets-decode-infer.js';
import { extractBits } from './factoryPresets-decode-base.js';

export function decodeVocoderTimbre(params, raw, b) {
  params.voiceMode = extractBits(raw[b + 1], 6, 7);
  params.unisonDetune = raw[b + 2];
  params.pitchTune = raw[b + 3] - 64;
  params.pitchBendRange = raw[b + 4] - 64;
  params.pitchTranspose = raw[b + 5] - 64;
  params.vibratoInt = raw[b + 6] - 64;
  params.portamentoTime = extractBits(raw[b + 15], 0, 6);
  params.portamentoOn = params.portamentoTime > 0 ? 1 : 0;
  params.osc1Wave = raw[b + 7];
  params.osc1Ctrl1 = raw[b + 8];
  params.osc1Ctrl2 = raw[b + 9];
  params.osc1DwgsWave = raw[b + 10];
  params.vocoderHpfGate = extractBits(raw[b + 12], 0, 0);
  params.mixOsc1Level = raw[b + 16];
  params.mixOsc2Level = raw[b + 17];
  params.vocoderHpfLevel = raw[b + 18];
  params.filterType = raw[b + 19];
  params.vocoderThreshold = raw[b + 19];
  params.filterCutoff = raw[b + 20];
  params.vocoderCutoff = raw[b + 20] - 64;
  params.filterResonance = raw[b + 21];
  params.vocoderResonance = raw[b + 21];
  params.vocoderFormantShift = FORMANT_SHIFT_TABLE[Math.min(4, raw[b + 22])];
  params.vocoderGateSense = raw[b + 23];
  params.vocoderModSource = extractBits(raw[b + 24], 0, 2);
  params.ampLevel = raw[b + 25];
  params.ampPan = raw[b + 26] - 64;
  params.vocoderEfSense = raw[b + 26];
  params.ampDistortion = extractBits(raw[b + 27], 0, 0);
  params.ampGate = extractBits(raw[b + 27], 6, 6);
  params.vocoderDirectLevel = raw[b + 28];
  params.vocoderModInt = raw[b + 29] - 64;
  params.eg1Attack = raw[b + 30];
  params.eg1Decay = raw[b + 31];
  params.eg1Sustain = raw[b + 32];
  params.eg1Release = raw[b + 33];
  params.eg2Attack = raw[b + 34];
  params.eg2Decay = raw[b + 35];
  params.eg2Sustain = raw[b + 36];
  params.eg2Release = raw[b + 37];
  params.lfo1Wave = extractBits(raw[b + 38], 0, 1);
  params.lfo1KeySync = extractBits(raw[b + 38], 4, 5);
  params.lfo1Freq = raw[b + 39];
  params.lfo2Wave = extractBits(raw[b + 41], 0, 1);
  params.lfo2KeySync = extractBits(raw[b + 41], 4, 5);
  params.lfo2Freq = raw[b + 42];
  for (let i = 0; i < 16; i++) {
    params[`vocoderBandLevel${i + 1}`] = raw[b + 46 + i];
    params[`vocoderBandPan${i + 1}`] = raw[b + 62 + i] - 64;
  }
}
