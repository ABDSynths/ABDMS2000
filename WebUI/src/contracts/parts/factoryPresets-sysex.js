// WebUI/src/contracts/parts/factoryPresets-sysex.js — SysEx buffer/hex generation (part of factoryPresets.js).
import { encodeHardwareProgram254 } from '../factoryPresets-encode.js';

/**
 * Generate a 297-byte Korg MS2000 Current Program Dump SysEx Uint8Array buffer (frame format with arpeggio support)
 * (F0 42 3g 58 40 + 254-byte complete hardware program + padding + F7) for any parameter map.
 */
export function generateMS2000SysExBuffer(paramsMap, progName = 'Init Prog', midiChannel = 1, sourceProgram = null) {
  const raw254 = encodeHardwareProgram254(paramsMap, progName, sourceProgram);
  const bytes = new Uint8Array(297);
  const chNibble = Math.max(0, Math.min(15, (Math.round(Number(midiChannel) || 1) - 1)));
  bytes[0] = 0xF0;
  bytes[1] = 0x42;
  bytes[2] = 0x30 | chNibble;
  bytes[3] = 0x58;
  bytes[4] = 0x40;
  bytes.set(raw254, 5);
  bytes[296] = 0xF7;
  return bytes;
}

/**
 * Generate a Korg MS2000 formatted SysEx Hex string preview for any parameter map.
 */
export function generateMS2000SysExHex(paramsMap, progName = 'Init Prog', midiChannel = 1, sourceProgram = null) {
  const bytes = generateMS2000SysExBuffer(paramsMap, progName, midiChannel, sourceProgram);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).toUpperCase().padStart(2, '0') + ' ';
  }
  return hex.trim();
}
