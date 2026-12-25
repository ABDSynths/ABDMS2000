// WebUI/src/contracts/factoryPresets-decode.js — Hardware program decode facade (part of factoryPresets.js).
// Re-exports everything from the parts.
export {
  BANK_LETTERS,
  PROGRAMS_PER_BANK,
  TOTAL_FACTORY_PROGRAMS,
  decodeBase64ToBytes,
  extractBits,
} from './parts/factoryPresets-decode-base.js';
export {
  inferCategory,
  toTimbre2Id,
  ARP_RES_TABLE,
  FORMANT_SHIFT_TABLE,
} from './parts/factoryPresets-decode-infer.js';
export { decodeHardwareProgram254 } from './parts/factoryPresets-decode-main.js';
