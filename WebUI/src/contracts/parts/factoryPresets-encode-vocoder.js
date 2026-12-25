// WebUI/src/contracts/parts/factoryPresets-encode-vocoder.js — Vocoder timbre encode (part of factoryPresets.js).
import { clampByte, setBits } from './factoryPresets-encode-base.js';
import { FORMANT_SHIFT_TABLE } from './factoryPresets-decode-infer.js';

export function encodeVocoderTimbre(params, raw, b) {
  const val = (k, def = 0) => (params[k] !== undefined ? Number(params[k]) : def);

  raw[b + 1] = setBits(0, 6, 7, clampByte(val('voiceMode', 0), 0, 2));
  raw[b + 2] = clampByte(val('unisonDetune', 0), 0, 99);
  raw[b + 3] = clampByte(val('pitchTune', 0) + 64, 0, 127);
  raw[b + 4] = clampByte(val('pitchBendRange', 0) + 64, 0, 127);
  raw[b + 5] = clampByte(val('pitchTranspose', 0) + 64, 0, 127);
  raw[b + 6] = clampByte(val('vibratoInt', 0) + 64, 0, 127);
  raw[b + 7] = clampByte(val('osc1Wave', 0), 0, 7);
  raw[b + 8] = clampByte(val('osc1Ctrl1', 0), 0, 127);
  raw[b + 9] = clampByte(val('osc1Ctrl2', 0), 0, 127);
  raw[b + 10] = clampByte(val('osc1DwgsWave', 0), 0, 63);
  const portaOn = Math.round(val('portamentoOn', 1)) !== 0;
  raw[b + 15] = portaOn ? clampByte(val('portamentoTime', 0), 0, 127) : 0;
  raw[b + 16] = clampByte(val('mixOsc1Level', 127), 0, 127);
  raw[b + 17] = clampByte(val('mixOsc2Level', 0), 0, 127);
  raw[b + 18] = clampByte(val('vocoderHpfLevel', 64), 0, 127);
  raw[b + 19] = clampByte(val('filterType', 0), 0, 3);
  raw[b + 20] = clampByte(val('filterCutoff', 64), 0, 127);
  raw[b + 21] = clampByte(val('filterResonance', 0), 0, 127);
  const fsVal = clampByte(val('vocoderFormantShift', 2), 0, 4);
  const fsIdx = Math.max(0, FORMANT_SHIFT_TABLE.indexOf(fsVal));
  raw[b + 22] = clampByte(fsIdx, 0, 4);
  raw[b + 23] = clampByte(val('vocoderGateSense', 50), 0, 127);
  raw[b + 63] = clampByte(val('ampLevel', 127), 0, 127);
  raw[b + 64] = clampByte(val('ampPan', 0) + 64, 1, 127);
  raw[b + 65] = setBits(setBits(0, 0, 0, clampByte(val('ampDistortion', 0), 0, 1)), 6, 6, clampByte(val('ampGate', 0), 0, 1));
  raw[b + 66] = clampByte(val('vocoderDirectLevel', 0), 0, 127);
  raw[b + 68] = clampByte(val('eg1Attack', 0), 0, 127);
  raw[b + 69] = clampByte(val('eg1Decay', 64), 0, 127);
  raw[b + 70] = clampByte(val('eg1Sustain', 100), 0, 127);
  raw[b + 71] = clampByte(val('eg1Release', 30), 0, 127);
  raw[b + 72] = clampByte(val('eg2Attack', 0), 0, 127);
  raw[b + 73] = clampByte(val('eg2Decay', 64), 0, 127);
  raw[b + 74] = clampByte(val('eg2Sustain', 127), 0, 127);
  raw[b + 75] = clampByte(val('eg2Release', 40), 0, 127);
  raw[b + 76] = setBits(setBits(0, 0, 1, clampByte(val('lfo1Wave', 2), 0, 3)), 4, 5, clampByte(val('lfo1KeySync', 0), 0, 3));
  raw[b + 77] = clampByte(val('lfo1Freq', 40), 0, 127);
  raw[b + 79] = setBits(setBits(0, 0, 1, clampByte(val('lfo2Wave', 2), 0, 3)), 4, 5, clampByte(val('lfo2KeySync', 0), 0, 3));
  raw[b + 80] = clampByte(val('lfo2Freq', 40), 0, 127);
  for (let i = 0; i < 16; i++) {
    raw[b + 46 + i] = clampByte(val(`vocoderBandLevel${i + 1}`, 127), 0, 127);
    raw[b + 62 + i] = clampByte(val(`vocoderBandPan${i + 1}`, 0) + 64, 1, 127);
  }
}
