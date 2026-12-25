// WebUI/src/contracts/parts/arpResolution-clamp.js — Clamp e issues de exportación (parte de arpResolution.js).
import { PROFILE_BY_SYNTH_MODE, capabilitiesForProfile, arpResolutionExportRange } from './arpResolution-range.js';
import { PARAM_LOOKUP } from '../registry.gen.js';

export function clampArpResolution(value, synthMode) {
  const profile = PROFILE_BY_SYNTH_MODE[synthMode] ?? 'microkorg';
  const caps = capabilitiesForProfile(profile);
  const n = Math.round(Number(value) || 0);
  return Math.max(caps.arp.minIndex, Math.min(caps.arp.maxIndex, n));
}

export function getArpResolutionExportIssue(value, synthMode = 0) {
  const source = Number.isFinite(Number(value)) ? Math.round(Number(value)) : 3;
  const profile = PROFILE_BY_SYNTH_MODE[synthMode] ?? 'microkorg';
  const range = arpResolutionExportRange[profile] ?? arpResolutionExportRange.microkorg;
  const index = clampArpResolution(source, synthMode);
  if (index >= range.min && index <= range.max) return null;
  const label = PARAM_LOOKUP.arpResolution.choices[index] ?? `#${index}`;
  return {
    index,
    label,
    message: `Cannot export: arp resolution ${label} is not representable in 0x23 (1/24..1/4).`,
  };
}

export function getModSeqExportIssue(synthMode = 0) {
  const profile = PROFILE_BY_SYNTH_MODE[synthMode] ?? 'microkorg';
  const isMicro = Number(synthMode) === 1;
  if (isMicro) {
    return {
      synthMode: 1,
      profile: 'microkorg',
      modSeqOn: 0,
      message: 'CC#89 (Mod Seq) is inhibited in microKORG profile; export produces silent Mod Seq.'
    };
  }
  return null;
}
