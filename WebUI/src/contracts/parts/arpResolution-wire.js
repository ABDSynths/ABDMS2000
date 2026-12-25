// WebUI/src/contracts/parts/arpResolution-wire.js — Conversión rawByte → wire (parte de arpResolution.js).
import { PROFILE_BY_SYNTH_MODE, isMicroKorgOrMs2000 } from './arpResolution-range.js';

export function rawByteToWire(rawByte0x23, synthMode) {
  const profile = PROFILE_BY_SYNTH_MODE[synthMode] ?? 'microkorg';

  if (isMicroKorgOrMs2000(profile)) {
    if (rawByte0x23 >= 0 && rawByte0x23 <= 5) {
      return rawByte0x23;
    }
    return 5;
  }

  if (profile === 'supersix') {
    return Math.max(0, Math.min(15, rawByte0x23));
  }

  return 0;
}
