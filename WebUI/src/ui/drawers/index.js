// WebUI/src/ui/drawers/index.js — Índice de todos los módulos de cajones (drawers).
// Re-exporta la API pública de cada módulo. < 80 L.

export {
  renderOsc1Drawer,
  renderOsc2Drawer,
} from './oscDrawers.js';

export {
  renderMixerDrawer,
} from './mixerDrawer.js';

export {
  renderVocoderConfigDrawer,
} from './vocoderConfigDrawer.js';

export {
  vocoderBandHz,
  renderVocoderBandsDrawer,
} from './vocoderBandsDrawer.js';

export {
  renderFilterMainDrawer,
  renderFilterModDrawer,
  renderAmpMainDrawer,
} from './filterAmpDrawers.js';

export {
  renderEg1Drawer,
  renderEg2Drawer,
} from './egDrawers.js';

export {
  LFO_SYNC_NOTES_15,
  renderLfo1Drawer,
  renderLfo2Drawer,
} from './lfoDrawers.js';

export {
  renderModMatrixDrawer,
} from './modMatrixDrawer.js';

export {
  renderArpDrawer,
} from './arpDrawer.js';

export {
  renderModSeqDrawer,
} from './modSeqDrawer.js';

export {
  renderModFxDrawer,
  renderDelayFxDrawer,
  renderEqDrawer,
} from './fxDrawers.js';

export {
  getTimbreParamPairs,
  copyTimbre1To2,
  copyTimbre2To1,
  swapTimbres1And2,
} from './timbreTools.js';

export {
  renderVoiceDrawer,
} from './voiceDrawer.js';

export {
  renderPitchDrawer,
  renderGlobalMasterDrawer,
} from './pitchGlobalDrawers.js';
