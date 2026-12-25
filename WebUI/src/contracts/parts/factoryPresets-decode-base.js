// WebUI/src/contracts/parts/factoryPresets-decode-base.js — Base64 decode, bit extraction, constants (part of factoryPresets.js).
import { FACTORY_ROM_128_B64 } from '../factoryPreloadRom.gen.js';

export const BANK_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const PROGRAMS_PER_BANK = 16;
export const TOTAL_FACTORY_PROGRAMS = 128;

export function decodeBase64ToBytes(b64) {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function extractBits(byte, lo, hi) {
  const width = hi - lo + 1;
  const mask = (1 << width) - 1;
  return (byte >> lo) & mask;
}
