// WebUI/src/contracts/factoryPresets-encode.js — Parameter → 254-byte encode facade (part of factoryPresets.js).
// Re-exports everything from the parts.
export {
  clampByte,
  setBits,
  PACKED_PARAMETER_MASKS,
  packedMaskForParameter,
} from './parts/factoryPresets-encode-base.js';
export {
  encodeHardwareProgram254FromParams,
  encodeHardwareProgram254,
} from './parts/factoryPresets-encode-main.js';
