// WebUI/src/app/ctxMethods.js — Binding limpio de helpers src/app/ y drawers/ (< 85 L, 0 #hex/rgb).
import { setupAboutModal, openAboutModal, closeAboutModal } from './aboutModal.js';
import { setupMs2000BottomStrip, cacheMs2kLabelBase } from './bottomStrip.js';
import { setupBottomStripEvents } from './bottomStrip-events.js';
import { setupBottomStripLabelButtons, setupBottomStripPadPointerDown } from './bottomStrip-events-b.js';
import { setupBottomStripPadDblClickWheel } from './bottomStrip-events-c.js';
import { refreshMs2kBottomStrip } from './bottomStrip-render.js';
import { renderCommonDrawer, renderUtilityDrawer } from './commonUtilityDrawers.js';
import { setupDashboardCards } from './dashboardCards.js';
import { refreshAllDashboardCards, refreshDashboardCardsPart2 } from './dashboardRefresh-b.js';
import { engineVoiceCount, updateArpCard, setupDashboardObservers } from './dashboardRefresh.js';
import { getMs2kModeReadout } from './getMs2kModeReadout.js';
import { getMs2kModeState } from './getMs2kModeState.js';
import { openMs2kHardwarePage, getActiveSectionPadNumber } from './hardwarePages.js';
import { setupKeyboard, setupButtons, setupKeyboardShortcuts } from './inputControls.js';
import { handleMenuAction, saveCurrentPatch, triggerSysexFileInput } from './menuActions.js';
import { handleMenuActionComplex } from './menuActions-b.js';
import { setupMidiConfigModal, openMidiConfigModal, closeMidiConfigModal } from './midiConfigModal.js';
import { setupNavbarMenus, closeAllDropdowns } from './navbar.js';
import { getLiveSysExInspector, toggleLiveSysExInspector, updateLiveSysExInspector, setupSysExEvents } from './sysexInspector.js';
import { updateModeMenuState, setGlobalMidiChannel } from './themeAudio-midi.js';
import { setupAudioInitButton, setupThemeSelector, applyThemeEffects } from './themeAudio.js';

const APP_CTX_FIRST = {
  setupAboutModal, openAboutModal, closeAboutModal, setupMs2000BottomStrip,
  setupBottomStripEvents, setupBottomStripLabelButtons, setupBottomStripPadPointerDown,
  setupBottomStripPadDblClickWheel, refreshMs2kBottomStrip, setupDashboardCards,
  refreshAllDashboardCards, refreshDashboardCardsPart2, engineVoiceCount, updateArpCard,
  setupDashboardObservers, getMs2kModeReadout, getMs2kModeState, getActiveSectionPadNumber,
  setupKeyboard, setupButtons, setupKeyboardShortcuts, handleMenuAction, saveCurrentPatch,
  triggerSysexFileInput, handleMenuActionComplex, setupMidiConfigModal, openMidiConfigModal,
  closeMidiConfigModal, setupNavbarMenus, closeAllDropdowns, getLiveSysExInspector,
  toggleLiveSysExInspector, updateLiveSysExInspector, setupSysExEvents, updateModeMenuState,
  setGlobalMidiChannel, setupAudioInitButton, setupThemeSelector, applyThemeEffects,
};
const APP_CTX_SECOND = { renderCommonDrawer, renderUtilityDrawer, openMs2kHardwarePage };
const TIMBRE_TOOLS = new Set(['getTimbreParamPairs', 'copyTimbre1To2', 'copyTimbre2To1', 'swapTimbres1And2']);

export function makeCallableAccessor(getter) {
  return new Proxy(() => getter(), {
    get: (_, p) => {
      const inst = getter();
      if (!inst) return undefined;
      const v = inst[p];
      return typeof v === 'function' ? v.bind(inst) : v;
    },
    set: (_, p, val) => {
      const inst = getter();
      if (inst) inst[p] = val;
      return true;
    },
  });
}

export function bindMs2000CtxMethods(ctx, drawersNs, getDrawerDeps) {
  const bound = { cacheMs2kLabelBase };
  for (const [k, fn] of Object.entries(APP_CTX_FIRST)) {
    bound[k] = (...args) => (args[0] === ctx ? fn(...args) : fn(ctx, ...args));
  }
  for (const [k, fn] of Object.entries(APP_CTX_SECOND)) {
    bound[k] = (arg0, c = ctx) => fn(arg0, c);
  }
  for (const [k, val] of Object.entries(drawersNs || {})) {
    if (typeof val !== 'function') { bound[k] = val; continue; }
    if (TIMBRE_TOOLS.has(k)) bound[k] = (d = getDrawerDeps()) => val(d);
    else if (k.startsWith('render')) bound[k] = (c, d = getDrawerDeps()) => val(c, d);
    else bound[k] = val;
  }
  return bound;
}
