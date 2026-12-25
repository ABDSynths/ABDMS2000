// WebUI/src/contracts/parts/arpResolution-labels.js — Etiquetas de resolución del arpegiador (parte de arpResolution.js).
import { PROFILE_BY_SYNTH_MODE, isMicroKorgOrMs2000 } from './arpResolution-range.js';

export const arpResolutionLabelsMicrokorg = ['1/48', '1/32', '1/24', '1/16', '1/12', '1/8'];
export const arpResolutionLabelsMs2000 = ['1/48', '1/32', '1/24', '1/16', '1/12', '1/8'];
export const arpResolutionLabelsSupersix = [
  '1/48', '1/32', '1/24', '1/16', '1/12', '1/8', '1/8', '1/8', '1/4', '1/4',
  '1/3', '1/2', '3/4', '2/1', '3/1', '4/1'
];

export function formatArpResolutionDisplay(value, synthMode) {
  const profile = PROFILE_BY_SYNTH_MODE[synthMode] ?? 'microkorg';

  if (isMicroKorgOrMs2000(profile)) {
    const n = Math.round(Number(value) || 0);
    const wire = Math.max(0, Math.min(5, n - 2));
    const labels = profile === 'microkorg' ? arpResolutionLabelsMicrokorg : arpResolutionLabelsMs2000;
    return labels[wire] ?? `#${wire}`;
  }

  const n = Math.round(Number(value) || 0);
  const effective = Math.max(0, Math.min(15, n));
  const labels = arpResolutionLabelsSupersix;
  return labels[effective] ?? `#${effective}`;
}
