// WebUI/src/contracts/factoryPresets.js — Factory Programs (128 Authentic Korg MS2000 ROM Programs A.01..H.16)
// and SysEx Serializer for Korg MS2000 / microKORG.
// Fachada < 60 L: re-exporta todo desde las partes.
// Mantiene 100% de las exportaciones públicas (ver git HEAD).
export {
  BANK_LETTERS,
  PROGRAMS_PER_BANK,
  TOTAL_FACTORY_PROGRAMS,
  decodeBase64ToBytes,
  extractBits,
  inferCategory,
  toTimbre2Id,
  ARP_RES_TABLE,
  FORMANT_SHIFT_TABLE,
  decodeHardwareProgram254,
} from './factoryPresets-decode.js';
export { buildFactoryCatalog, FACTORY_PROGRAMS } from './parts/factoryPresets-catalog.js';
export {
  clampByte,
  setBits,
  PACKED_PARAMETER_MASKS,
  packedMaskForParameter,
  encodeHardwareProgram254FromParams,
  encodeHardwareProgram254,
} from './factoryPresets-encode.js';
export { generateMS2000SysExBuffer, generateMS2000SysExHex } from './parts/factoryPresets-sysex.js';
