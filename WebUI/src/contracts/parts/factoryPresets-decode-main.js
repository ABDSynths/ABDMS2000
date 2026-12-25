// WebUI/src/contracts/parts/factoryPresets-decode-main.js — Hardware program decode: header + orchestration (part of factoryPresets.js).
import { BANK_LETTERS, PROGRAMS_PER_BANK, extractBits } from './factoryPresets-decode-base.js';
import { ARP_RES_TABLE, inferCategory } from './factoryPresets-decode-infer.js';
import { decodeVocoderTimbre } from './factoryPresets-decode-vocoder.js';
import { decodeNonVocoderTimbre } from './factoryPresets-decode-nonvocoder.js';

/**
 * Decodes a 254-byte Korg MS2000 hardware program into the WebUI/APVTS parameter map.
 * Mirrors MS2000HardwareProgram::toNativeProgram() in Source/MIDI/MS2000HardwareProgram.h.
 */
export function decodeHardwareProgram254(raw, index = 0) {
  let name = '';
  for (let i = 0; i < 12; i++) {
    const c = raw[i];
    name += (c >= 32 && c <= 126) ? String.fromCharCode(c) : ' ';
  }
  name = name.trim() || `Init Prog ${index + 1}`;

  const bankIdx = Math.floor(index / PROGRAMS_PER_BANK) % 8;
  const progNum = (index % PROGRAMS_PER_BANK) + 1;
  const bank = BANK_LETTERS[bankIdx];
  const numberStr = String(progNum).padStart(2, '0');
  const id = `${bank}.${numberStr}`;

  const voiceModeBits = extractBits(raw[0x10], 4, 5);
  const isVocoder = voiceModeBits === 3;
  const timbreMode = isVocoder ? 0 : Math.min(2, voiceModeBits);
  const timbreVoices = extractBits(raw[0x10], 6, 7);

  const arpTempo = Math.max(20, Math.min(300, ((raw[0x1E] << 8) | raw[0x1F]) || 120));
  const arpOn = extractBits(raw[0x20], 7, 7);
  const arpLatch = extractBits(raw[0x20], 6, 6);
  const arpType = extractBits(raw[0x21], 0, 3);
  const arpRange = extractBits(raw[0x21], 4, 7) + 1;
  const arpGate = raw[0x22];
  const arpResolution = ARP_RES_TABLE[Math.min(5, raw[0x23])];

  const eqFreqXform = (v) => Math.min(3, Math.floor((v * 4) / 30));
  const eqGainXform = (v) => Math.max(0, Math.min(127, Math.round(64 + Math.max(-12, Math.min(12, v - 64)) * (63 / 12))));

  const params = {
    synthVocoderMode: isVocoder ? 1 : 0,
    timbreMode,
    timbreVoices,
    scaleKey: extractBits(raw[0x11], 4, 7),
    scaleType: extractBits(raw[0x11], 0, 3),
    splitPoint: raw[0x12],
    delayTime: raw[0x14],
    delayDepth: raw[0x15],
    delayFeedback: raw[0x15],
    delayType: raw[0x16],
    delayOn: raw[0x15] > 0 ? 1 : 0,
    modFxSpeed: raw[0x17],
    modFxDepth: raw[0x18],
    modFxType: raw[0x19],
    modFxOn: raw[0x18] > 0 ? 1 : 0,
    eqHighFreq: eqFreqXform(raw[0x1A]),
    eqHighGain: eqGainXform(raw[0x1B]),
    eqLowFreq: eqFreqXform(raw[0x1C]),
    eqLowGain: eqGainXform(raw[0x1D]),
    arpTempo,
    arpOn,
    arpLatch,
    arpType,
    arpRange,
    arpGate,
    arpResolution,
    arpLastStep: 8,
    kbdOctave: (function() {
      let val = raw[0x25];
      if (val >= 128) val -= 256;
      return Math.max(-3, Math.min(3, val));
    })(),
    synthMode: ((raw[0x0e] || 0) & 0xf8) === 0 && ((raw[0x0f] || 0) !== 0 || (raw[0x0e] || 0) !== 0) ? 1 : 0,
    arpStep1: 1, arpStep2: 1, arpStep3: 1, arpStep4: 1,
    arpStep5: 1, arpStep6: 1, arpStep7: 1, arpStep8: 1,
    vocoderCarrierSrc: 0,
    vocoderFormantShift: 2,
    vocoderGateSense: 50,
    vocoderHpfLevel: 64,
    vocoderDirectLevel: 0,
    vocoderBandLevel1: 127, vocoderBandLevel2: 127, vocoderBandLevel3: 127, vocoderBandLevel4: 127,
    vocoderBandLevel5: 127, vocoderBandLevel6: 127, vocoderBandLevel7: 127, vocoderBandLevel8: 127,
    vocoderBandLevel9: 127, vocoderBandLevel10: 127, vocoderBandLevel11: 127, vocoderBandLevel12: 127,
    vocoderBandLevel13: 127, vocoderBandLevel14: 127, vocoderBandLevel15: 127, vocoderBandLevel16: 127,
    masterVolume: 0.8
  };

  const TIMBRE1_START = 0x26;
  const TIMBRE_SIZE = 108;

  if (isVocoder) {
    decodeVocoderTimbre(params, raw, TIMBRE1_START);
  } else {
    for (let t = 0; t < 2; t++) {
      const b = TIMBRE1_START + t * TIMBRE_SIZE;
      decodeNonVocoderTimbre(params, raw, b, t);
    }
  }

  const cat = inferCategory(index, name, isVocoder, timbreMode, arpOn === 1, params.modSeqOn === 1);

  return {
    index,
    id,
    bank,
    number: progNum,
    name,
    cat,
    raw254: Uint8Array.from(raw.subarray(0, 254)),
    params,
  };
}
