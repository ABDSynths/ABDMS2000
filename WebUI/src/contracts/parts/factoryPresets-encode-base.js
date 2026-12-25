// WebUI/src/contracts/parts/factoryPresets-encode-base.js — Byte clamping, bit setting, masks (part of factoryPresets.js).

export function clampByte(val, lo = 0, hi = 127) {
  const n = Math.round(Number(val) || 0);
  return Math.max(lo, Math.min(hi, n));
}

export function setBits(byte, lo, hi, value) {
  const width = hi - lo + 1;
  const mask = ((1 << width) - 1) << lo;
  return (byte & ~mask) | ((value << lo) & mask);
}

export const PACKED_PARAMETER_MASKS = {
  timbreMode: 0x30, timbreVoices: 0xc0, scaleType: 0x0f, scaleKey: 0xf0,
  arpOn: 0x80, arpLatch: 0x40, arpType: 0x0f, arpRange: 0xf0,
  voiceMode: 0xc0, osc2ModType: 0x30, osc2Wave: 0x03,
  ampDistortion: 0x01, ampGate: 0x40,
  lfo1Wave: 0x03, lfo1KeySync: 0x30, lfo1TempoSync: 0x80, lfo1SyncNote: 0x1f,
  lfo2Wave: 0x03, lfo2KeySync: 0x30, lfo2TempoSync: 0x80, lfo2SyncNote: 0x1f,
  patch1Source: 0x0f, patch1Destination: 0xf0, patch2Source: 0x0f, patch2Destination: 0xf0,
  patch3Source: 0x0f, patch3Destination: 0xf0, patch4Source: 0x0f, patch4Destination: 0xf0,
  modSeqOn: 0x80, seqRunMode: 0x40, modSeqResolution: 0x1f,
  seqLastStep: 0xf0, modSeqType: 0x0c, seqKeySync: 0x03,
  seq1Motion: 0x01, seq2Motion: 0x01, seq3Motion: 0x01,
};

export function packedMaskForParameter(paramId) {
  if (PACKED_PARAMETER_MASKS[paramId] !== undefined) return PACKED_PARAMETER_MASKS[paramId];
  if (paramId.startsWith('t2')) {
    const baseId = paramId.charAt(2).toLowerCase() + paramId.slice(3);
    if (PACKED_PARAMETER_MASKS[baseId] !== undefined) return PACKED_PARAMETER_MASKS[baseId];
  }
  return 0xff;
}
