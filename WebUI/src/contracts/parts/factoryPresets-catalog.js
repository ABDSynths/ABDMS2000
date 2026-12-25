// WebUI/src/contracts/parts/factoryPresets-catalog.js — Build factory catalog from ROM (part of factoryPresets.js).
import { FACTORY_ROM_128_B64 } from '../factoryPreloadRom.gen.js';
import { decodeBase64ToBytes, TOTAL_FACTORY_PROGRAMS, decodeHardwareProgram254 } from '../factoryPresets-decode.js';

export function buildFactoryCatalog() {
  const romBytes = decodeBase64ToBytes(FACTORY_ROM_128_B64);
  const programs = [];
  for (let i = 0; i < TOTAL_FACTORY_PROGRAMS; i++) {
    const slice = romBytes.subarray(i * 254, (i + 1) * 254);
    programs.push(decodeHardwareProgram254(slice, i));
  }
  return programs;
}

export const FACTORY_PROGRAMS = buildFactoryCatalog();
