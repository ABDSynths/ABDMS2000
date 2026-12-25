// WebUI/src/ui/ms2000BlockDrawer.js — Adaptador canónico createBlockDrawer (UnitKit v2).
// Envuelve createBlockDrawer de @abdsynths/shared/components/unit-kit con los
// bloques principales del MS2000 (Oscillators, Filter, Amp/EG, LFO/Patch,
// Vocoder/Arp/FX), respetando el contrato blockSpec con zonas basic/expanded/
// shared. Capa opt-in: no reimplementa el drawer localmente.
import { createBlockDrawer } from '@abdsynths/shared/components/unit-kit';
import { getLocale, t } from '../i18n/index.js';

const MS2000_BLOCK_IDS = [
  'oscillators',
  'filter',
  'ampEg',
  'lfoPatch',
  'vocoderArpFx',
];

function makeBlockSpec(id, title, titleEs) {
  return {
    id,
    title,
    titleEs,
    basic: [],
    expanded: [],
    sharedBasic: [],
    sharedExpanded: [],
  };
}

const BLOCK_SPECS = {
  oscillators: makeBlockSpec('oscillators', 'Oscillators', 'Osciladores'),
  filter: makeBlockSpec('filter', 'Filter', 'Filtro'),
  ampEg: makeBlockSpec('ampEg', 'Amp / EG', 'Amplificador / EG'),
  lfoPatch: makeBlockSpec('lfoPatch', 'LFO / Patch', 'LFO / Parche'),
  vocoderArpFx: makeBlockSpec('vocoderArpFx', 'Vocoder / Arp / FX', 'Vocoder / Arp / FX'),
};

export function createMs2000BlockDrawer({
  unitId = 'ms2000',
  side = 'right',
  bridge = null,
  getState = null,
  lang = 'en',
  onBlockChange = null,
  onClose = null,
} = {}) {
  let currentLang = lang;
  let currentBlockId = null;

  const resolveLocale = () => currentLang;

  const drawer = createBlockDrawer({
    id: 'ms2000-block-drawer',
    unitId,
    side,
    bridge,
    getLocale: resolveLocale,
    t,
    getState,
    onParamChange: onBlockChange,
    onClose,
  });

  return {
    openBlock(blockId, activeInstance = null) {
      const spec = BLOCK_SPECS[blockId];
      if (!spec) return false;
      currentBlockId = blockId;
      drawer.openBlock(spec, null, activeInstance);
      return true;
    },
    toggle() {
      if (drawer.isOpen()) {
        drawer.close();
        currentBlockId = null;
      } else if (currentBlockId) {
        const spec = BLOCK_SPECS[currentBlockId];
        drawer.openBlock(spec, null, null);
      }
    },
    closeBlock() {
      currentBlockId = null;
      drawer.close();
    },
    isBlockOpen() {
      return drawer.isOpen();
    },
    getCurrentBlock() {
      return currentBlockId;
    },
    setLang(loc) {
      currentLang = loc === 'es' ? 'es' : 'en';
      drawer.setLocale(currentLang);
    },
    getAvailableBlocks() {
      return [...MS2000_BLOCK_IDS];
    },
    sync: drawer.sync,
    refresh: drawer.refresh,
    getDrawer: drawer.getDrawer,
    setHeader: (opts) => drawer.setHeader(opts),
    destroy: drawer.destroy,
  };
}

export const ms2000BlockDrawer = createMs2000BlockDrawer();
