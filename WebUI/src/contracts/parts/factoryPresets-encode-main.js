// WebUI/src/contracts/parts/factoryPresets-encode-main.js — Parameter → 254-byte encode main (part of factoryPresets.js).
import { clampByte, setBits, packedMaskForParameter } from './factoryPresets-encode-base.js';
import { ARP_RES_TABLE } from './factoryPresets-decode-infer.js';
import { encodeVocoderTimbre } from './factoryPresets-encode-vocoder.js';
import { encodeNonVocoderTimbre } from './factoryPresets-encode-nonvocoder.js';

export function encodeHardwareProgram254FromParams(paramsMap = {}, progName = 'Init Prog') {
  const raw = new Uint8Array(254);
  const p = paramsMap || {};
  const val = (k, def = 0) => (p[k] !== undefined ? Number(p[k]) : def);

  const cleanName = String(progName || 'Init Prog').padEnd(12, ' ').slice(0, 12);
  for (let i = 0; i < 12; i++) {
    const code = cleanName.charCodeAt(i);
    raw[i] = (code >= 32 && code <= 126) ? code : 32;
  }

  const isVocoder = Math.round(val('synthVocoderMode', 0)) === 1;
  const timbreMode = isVocoder ? 3 : clampByte(val('timbreMode', 0), 0, 2);
  const timbreVoices = clampByte(val('timbreVoices', 0), 0, 2);
  raw[0x10] = setBits(setBits(0, 4, 5, timbreMode), 6, 7, timbreVoices);

  const scaleType = clampByte(val('scaleType', 0), 0, 9);
  const scaleKey = clampByte(val('scaleKey', 0), 0, 11);
  raw[0x11] = setBits(setBits(0, 0, 3, scaleType), 4, 7, scaleKey);
  raw[0x12] = clampByte(val('splitPoint', 60), 0, 127);

  raw[0x14] = clampByte(val('delayTime', 40), 0, 127);
  const delayOn = Math.round(val('delayOn', 1)) !== 0;
  raw[0x15] = delayOn ? clampByte(val('delayDepth', val('delayFeedback', 50)), 0, 127) : 0;
  raw[0x16] = clampByte(val('delayType', 0), 0, 2);

  raw[0x17] = clampByte(val('modFxSpeed', 40), 0, 127);
  const modFxOn = Math.round(val('modFxOn', 1)) !== 0;
  raw[0x18] = modFxOn ? clampByte(val('modFxDepth', 64), 0, 127) : 0;
  raw[0x19] = clampByte(val('modFxType', 0), 0, 2);

  const eqInvXform = (idx) => clampByte(Math.round(clampByte(idx, 0, 3) * 8), 0, 29);
  const eqGainInvXform = (value) => clampByte(64 + Math.round((Number(value) - 64) * (12 / 63)), 52, 76);
  raw[0x1A] = eqInvXform(val('eqHighFreq', 2));
  raw[0x1B] = eqGainInvXform(val('eqHighGain', 64));
  raw[0x1C] = eqInvXform(val('eqLowFreq', 1));
  raw[0x1D] = eqGainInvXform(val('eqLowGain', 64));

  const arpTempo = clampByte(val('arpTempo', 120), 20, 300);
  raw[0x1E] = (arpTempo >> 8) & 0x7F;
  raw[0x1F] = arpTempo & 0xFF;

  const arpOn = clampByte(val('arpOn', 0), 0, 1);
  const arpLatch = clampByte(val('arpLatch', 0), 0, 1);
  raw[0x20] = setBits(setBits(0, 7, 7, arpOn), 6, 6, arpLatch);

  const arpType = clampByte(val('arpType', 0), 0, 5);
  const arpRange = clampByte(val('arpRange', 1) - 1, 0, 3);
  raw[0x21] = setBits(setBits(0, 0, 3, arpType), 4, 7, arpRange);
  raw[0x22] = clampByte(val('arpGate', 64), 0, 127);

  const arpResVal = clampByte(val('arpResolution', 4), 0, 7);
  const arpResIdx = Math.max(0, ARP_RES_TABLE.indexOf(arpResVal));
  raw[0x23] = clampByte(arpResIdx, 0, 5);

  const TIMBRE1_START = 0x26;
  const TIMBRE_SIZE = 108;

  if (isVocoder) {
    encodeVocoderTimbre(p, raw, TIMBRE1_START);
  } else {
    for (let t = 0; t < 2; t++) {
      const b = TIMBRE1_START + t * TIMBRE_SIZE;
      encodeNonVocoderTimbre(p, raw, b, t);
    }
  }

  return raw;
}

export function encodeHardwareProgram254(paramsMap = {}, progName = 'Init Prog', sourceProgram = null) {
  if (!sourceProgram) return encodeHardwareProgram254FromParams(paramsMap, progName);
  if (!(sourceProgram.raw254 instanceof Uint8Array) || sourceProgram.raw254.length !== 254 || !sourceProgram.params) {
    throw new TypeError('sourceProgram must contain raw254 (Uint8Array[254]) and decoded params');
  }
  const currentParams = { ...sourceProgram.params };
  for (const [key, value] of Object.entries(paramsMap || {})) {
    if (value !== undefined) currentParams[key] = value;
  }
  const vocoderModeChanged = Math.round(Number(currentParams.synthVocoderMode || 0)) !== Math.round(Number(sourceProgram.params.synthVocoderMode || 0));
  const timbreModeChanged = Math.round(Number(currentParams.timbreMode || 0)) !== Math.round(Number(sourceProgram.params.timbreMode || 0));
  if (vocoderModeChanged || timbreModeChanged) {
    return encodeHardwareProgram254FromParams(currentParams, progName);
  }
  const output = Uint8Array.from(sourceProgram.raw254);
  const sourceName = sourceProgram.name || 'Init Prog';
  const outputName = String(progName || 'Init Prog').padEnd(12, ' ').slice(0, 12);
  if (outputName !== String(sourceName).padEnd(12, ' ').slice(0, 12)) {
    const e = encodeHardwareProgram254FromParams({}, progName).subarray(0, 12);
    output.set(e, 0);
  }
  if ('kbdOctave' in currentParams) {
    const e = Number(currentParams.kbdOctave);
    const t = e < 0 ? 256 + e : e;
    output[0x25] = Math.max(0, Math.min(255, Math.round(t)));
  }
  const baselineRaw = encodeHardwareProgram254FromParams(sourceProgram.params, sourceName);
  const candidateRaw = encodeHardwareProgram254FromParams(currentParams, progName);
  for (const [key, value] of Object.entries(currentParams)) {
    if (Object.is(value, sourceProgram.params[key])) continue;
    const probeParams = { ...sourceProgram.params, [key]: value };
    const probeRaw = encodeHardwareProgram254FromParams(probeParams, sourceName);
    const mask = packedMaskForParameter(key);
    for (let offset = 0; offset < 254; offset++) {
      if (probeRaw[offset] !== baselineRaw[offset]) {
        output[offset] = (output[offset] & ~mask) | (candidateRaw[offset] & mask);
      }
    }
  }
  return output;
}
