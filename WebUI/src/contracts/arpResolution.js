// WebUI/src/contracts/arpResolution.js — Fachada < 195 L.
// Re-exporta la API pública completa de los submódulos en parts/.
// Mantiene 100% de las exportaciones originales (ver git HEAD).
import { PROFILE_BY_SYNTH_MODE, capabilitiesForProfile, arpResolutionExportRange, isMicroKorgOrMs2000 } from './parts/arpResolution-range.js';
import {
  arpResolutionLabelsMicrokorg, arpResolutionLabelsMs2000, arpResolutionLabelsSupersix,
  formatArpResolutionDisplay
} from './parts/arpResolution-labels.js';
import { rawByteToWire } from './parts/arpResolution-wire.js';
import { computeArpPhasePolicy, rescaleStepSampleCounter } from './parts/arpResolution-policy.js';
import { clampArpResolution, getArpResolutionExportIssue, getModSeqExportIssue } from './parts/arpResolution-clamp.js';

export {
  PROFILE_BY_SYNTH_MODE,
  capabilitiesForProfile,
  arpResolutionExportRange,
  isMicroKorgOrMs2000,
  arpResolutionLabelsMicrokorg,
  arpResolutionLabelsMs2000,
  arpResolutionLabelsSupersix,
  formatArpResolutionDisplay,
  rawByteToWire,
  computeArpPhasePolicy,
  rescaleStepSampleCounter,
  clampArpResolution,
  getArpResolutionExportIssue,
  getModSeqExportIssue,
};
