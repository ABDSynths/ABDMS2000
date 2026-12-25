// WebUI/src/contracts/parts/arpResolution-policy.js — Política de fase y reescalado (parte de arpResolution.js).
import { PROFILE_BY_SYNTH_MODE, capabilitiesForProfile } from './arpResolution-range.js';
import { rawByteToWire } from './arpResolution-wire.js';

export function computeArpPhasePolicy(oldRawByte0x23, oldSynthMode, newRawByte0x23, newSynthMode) {
  const oldProfile = PROFILE_BY_SYNTH_MODE[oldSynthMode] ?? 'microkorg';
  const newProfile = PROFILE_BY_SYNTH_MODE[newSynthMode] ?? 'microkorg';

  if (oldRawByte0x23 === newRawByte0x23 && oldSynthMode === newSynthMode) {
    return { newStepSampleCounter: oldRawByte0x23, phasePreserved: true };
  }

  if (newRawByte0x23 === 0) {
    const newCaps = capabilitiesForProfile(newProfile);
    const newEffective = newCaps.arp.minIndex;
    const phasePreserved = oldRawByte0x23 === newRawByte0x23;
    return { newStepSampleCounter: newEffective, phasePreserved };
  }

  if (oldProfile !== newProfile) {
    const newCaps = capabilitiesForProfile(newProfile);
    const newEffective = newCaps.arp.minIndex + rawByteToWire(newRawByte0x23, newSynthMode);
    const phasePreserved = oldRawByte0x23 === newRawByte0x23;
    return { newStepSampleCounter: newEffective, phasePreserved };
  }

  const oldCaps = capabilitiesForProfile(oldProfile);
  const newCaps = capabilitiesForProfile(newProfile);

  const oldWire = rawByteToWire(oldRawByte0x23, oldSynthMode);
  const newWire = rawByteToWire(newRawByte0x23, newSynthMode);

  const oldWireRange = 6;
  const newWireRange = 16;

  if (oldWire === 0) {
    const newEffective = newCaps.arp.minIndex + rawByteToWire(newRawByte0x23, newSynthMode);
    const phasePreserved = oldRawByte0x23 === newRawByte0x23;
    return { newStepSampleCounter: newEffective, phasePreserved };
  }

  const newWirePreserved = Math.round(oldWire * (newWireRange / oldWireRange));
  const newWireClamped = Math.max(0, Math.min(newCaps.arp.wireMax, newWirePreserved));
  const newEffective = newCaps.arp.minIndex + newWireClamped;

  const phasePreserved = oldRawByte0x23 === newRawByte0x23;

  return { newStepSampleCounter: newEffective, phasePreserved };
}

export function rescaleStepSampleCounter(oldRawByte0x23, oldSynthMode, newRawByte0x23, newSynthMode) {
  const policy = computeArpPhasePolicy(oldRawByte0x23, oldSynthMode, newRawByte0x23, newSynthMode);
  return policy.newStepSampleCounter;
}
