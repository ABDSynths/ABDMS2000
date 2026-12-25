// WebUI/src/ui/parts/diagnosticModal-state.js — Estado y constantes (parte de diagnosticModal.js).
export const SHOW_DEV_TEST_MODE = true;

export const POINT_TO_DEFAULT_TAP = {
  1: 'master_out',
  2: 'master_out',
  3: 'pre_fx',
  4: 'post_filter',
  5: 'osc_mix',
};

export const TAP_LABELS = {
  master_out: 'MASTER OUTPUT (POST-MASTER)',
  pre_fx: 'PRE-FX BUS (POST-VOICES)',
  post_vca: 'VOICE 1 POST-VCA',
  post_filter: 'VOICE 1 POST-FILTER (VCF)',
  osc_mix: 'VOICE 1 OSC MIXER OUT',
  lfo1: 'VOICE 1 LFO 1',
};

export function DiagnosticModalState() {
  return {
    modal: null,
    btnNav: null,
    focusContract: null,
    isToneActive: false,
    currentPoint: 2,
    frequency: 440,
    volume: 25,
    latchMode: false,
    activeLatchedNotes: new Set(),
    selectedTap: 'master_out',
    latestTaps: {},
    _rafId: null,
    _analyser: null,
    _analyserBuf: null,
    shell: null,
  };
}
