// WebUI/src/contracts/parts/arpResolution-range.js — Rangos y perfiles de resolución del arpegiador (parte de arpResolution.js).
export const PROFILE_BY_SYNTH_MODE = ['ms2000', 'microkorg', 'advanced'];

export const capabilitiesForProfile = (profile) => (
  profile === 'advanced' || profile === 'supersix'
    ? { arp: { minIndex: 0, maxIndex: 15, wireMax: 15 } }
    : { arp: { minIndex: 2, maxIndex: 7, wireMax: 5 } }
);

export const arpResolutionExportRange = {
  microkorg: { min: 0, max: 5 },
  ms2000: { min: 0, max: 5 },
  advanced: { min: 0, max: 15 },
  supersix: { min: 0, max: 15 }
};

export const isMicroKorgOrMs2000 = (profile) =>
  profile === 'microkorg' || profile === 'ms2000';
