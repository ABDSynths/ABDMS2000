// WebUI/src/ui/lcdProgrammer.js — LCD Programmer, Bank A–H Selector, 128-Preset Browser Popover & Compare/Write Controller
// Fachada < 180 L: instancia y cablea las partes (estado / páginas / navegación / navegador / carga / display / demo).
// Mantiene 100% de la API pública (ver git HEAD).
import { paramStore } from '../contracts/paramStore.js';
import { PARAM_LOOKUP } from '../contracts/registry.gen.js';
import { formatArpResolutionDisplay } from '../contracts/arpResolution.js';
import { FACTORY_PROGRAMS, generateMS2000SysExHex, encodeHardwareProgram254 } from '../contracts/factoryPresets.js';
import { buildEditTimbreNotice } from '../contracts/lcdNotices.js';
import { buildWriteCompletedNotice } from '@abdsynths/shared/components';
import { buildMenuPages, buildGlobalPages } from './parts/lcdProgrammer-pages.js';
import { attachButtonEvents } from './parts/lcdProgrammer-nav.js';
import {
  togglePresetBrowser, openPresetBrowser, closePresetBrowser, renderPresetBrowserGrid, selectBank, updateBankStripHighlight
} from './parts/lcdProgrammer-browser.js';
import {
  loadProgramIndex, toggleCompare, exitCompareMode, _applySnapshotToEngine, writeCurrentProgram,
  nextProgram, prevProgram, stepTimbreMode, stepParam
} from './parts/lcdProgrammer-load.js';
import {
  showParameterFeedback, updateSysExDisplay, flashNotice, flashMessage, exitToPlayMode,
  updateOriginalValueLed, updateDisplay
} from './parts/lcdProgrammer-display.js';
import { toggleDemoSequence, startDemoSequence, stopDemoSequence } from './parts/lcdProgrammer-demo.js';

const BANK_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const VOICE_MODE_NAMES = ['SINGLE', 'SPLIT', 'LAYER', 'VOCODER'];

export class LcdProgrammer {
  constructor(bridge, options = {}) {
    this.bridge = bridge;
    this.VOICE_MODE_NAMES = VOICE_MODE_NAMES;
    this.onTimbreModeMutated = options.onTimbreModeMutated || null;

    this.line1Elem = document.getElementById('lcd-line-1');
    this.line2Elem = document.getElementById('lcd-line-2');
    this.origLedElem = document.getElementById('led-original-value');
    this.origIndicatorElem = document.getElementById('orig-val-indicator');
    this.sysexHexElem = document.getElementById('sysex-hex-content');
    this.popoverElem = document.getElementById('preset-browser-popover');
    this.gridElem = document.getElementById('preset-browser-grid');
    this.searchInputElem = document.getElementById('preset-search-input');

    this.isEditMode = false;
    this.isGlobalMode = false;
    this.currentPageIndex = 0;
    this.currentGlobalPageIndex = 0;
    this.currentCursorIndex = 0;
    this.currentProgramIndex = 1; // 1..128 (A.01 .. H.16)
    this.activeTimbre = 1; // 1 or 2
    this.lastEditedParamId = null;

    // Hardware MS2000 Global Mode State
    this.globalState = {
      masterTune: 440.0,
      transpose: 0,
      position: 'PostKBD',
      midiCh: 1,
      clockMode: 'Auto',
      memoryProtect: false
    };

    // Built-in MS2000 Hardware Demo Riff Sequencer State (EDIT + GLOBAL = DEMO)
    this.isDemoPlaying = false;
    this._demoTimer = null;
    this._demoStep = 0;
    this._demoActiveNotes = [];

    // Clone factory programs so user edits/writes in session don't mutate frozen static objects
    this.programs = FACTORY_PROGRAMS.map((p, idx) => ({
      ...p,
      index: idx,
      bank: p.bank || BANK_LETTERS[Math.floor(idx / 16)] || 'A',
      number: p.number || ((idx % 16) + 1),
      params: { ...p.params }
    }));

    // Compare A/B state
    this.isComparing = false;
    this.savedSnapshot = null;
    this.editedSnapshot = null;
    this._suppressCompareExit = false;

    // Browser filter state
    this.browserBankFilter = 'all'; // 'all' or '0'..'7'
    this.browserCatFilter = 'all';
    this.browserSearchQuery = '';

    // Temporary LCD readout timer
    this._flashTimer = null;
    this._noticeLockUntil = 0;

    // Build page arrays using factory functions (passes `this` so arrow functions capture instance)
    this.menuPages = buildMenuPages(this);
    this.globalPages = buildGlobalPages(this);

    this.onStateSync = options.onStateSync || null;
    this.onExitButton = options.onExitButton || null;
    this.onGlobalMidiChannelChanged = options.onGlobalMidiChannelChanged || null;

    // Bind all part methods to this instance
    this.attachButtonEvents = () => attachButtonEvents(this);
    this.togglePresetBrowser = () => togglePresetBrowser(this);
    this.openPresetBrowser = () => openPresetBrowser(this);
    this.closePresetBrowser = () => closePresetBrowser(this);
    this.renderPresetBrowserGrid = () => renderPresetBrowserGrid(this);
    this.selectBank = (bankIdx) => selectBank(this, bankIdx);
    this.updateBankStripHighlight = () => updateBankStripHighlight(this);
    this.loadProgramIndex = (idx) => loadProgramIndex(this, idx);
    this.toggleCompare = () => toggleCompare(this);
    this.exitCompareMode = (restoreEdited) => exitCompareMode(this, restoreEdited);
    this._applySnapshotToEngine = (snapshot) => _applySnapshotToEngine(this, snapshot);
    this.writeCurrentProgram = () => writeCurrentProgram(this);
    this.nextProgram = () => nextProgram(this);
    this.prevProgram = () => prevProgram(this);
    this.stepTimbreMode = (delta) => stepTimbreMode(this, delta);
    this.stepParam = (paramId, delta, min, max) => stepParam(this, paramId, delta, min, max);
    this.showParameterFeedback = (paramId, value, customDisplayValue) => showParameterFeedback(this, paramId, value, customDisplayValue);
    this.updateSysExDisplay = (prog) => updateSysExDisplay(this, prog);
    this.flashNotice = (line1, line2, duration) => flashNotice(this, line1, line2, duration);
    this.flashMessage = (line1, line2, duration) => flashMessage(this, line1, line2, duration);
    this.exitToPlayMode = () => exitToPlayMode(this);
    this.updateOriginalValueLed = (paramId, currentValOverride) => updateOriginalValueLed(this, paramId, currentValOverride);
    this.updateDisplay = () => updateDisplay(this);
    this.toggleDemoSequence = () => toggleDemoSequence(this);
    this.startDemoSequence = () => startDemoSequence(this);
    this.stopDemoSequence = () => stopDemoSequence(this);

    // Call DOM binding once
    attachButtonEvents(this);

    this.attachBridgeListeners();
    this.loadProgramIndex(0);
    this.bridge.send('getPresetCatalog', {});
  }

  tParam(baseId) {
    if (!baseId || this.activeTimbre !== 2) return baseId;
    const candidate = 't2' + baseId.charAt(0).toUpperCase() + baseId.slice(1);
    return PARAM_LOOKUP[candidate] ? candidate : baseId;
  }

  setActiveTimbre(timbre) {
    this.activeTimbre = timbre === 2 ? 2 : 1;
    if (this.isEditMode) {
      this.updateDisplay();
    } else {
      const timbreNotice = buildEditTimbreNotice({ timbre: this.activeTimbre });
      this.flashNotice(timbreNotice.line1, timbreNotice.line2, 900);
    }
  }

  getCurrentBankIndex() {
    const idx = Math.max(0, (this.currentProgramIndex - 1) % this.programs.length);
    return Math.floor(idx / 16);
  }

  getCurrentProgram() {
    return this.programs[(this.currentProgramIndex - 1) % this.programs.length];
  }

  getProgramLabel() {
    const p = this.getCurrentProgram();
    return `${p.id} ${p.name}`;
  }

  attachBridgeListeners() {
    if (!this.bridge || typeof this.bridge.on !== 'function') return;

    this.bridge.on('presetCatalog', (payload) => {
      if (payload && Array.isArray(payload.programs)) {
        for (const item of payload.programs) {
          const idx = Number(item.index);
          if (idx >= 0 && idx < this.programs.length && item.name) {
            this.programs[idx].name = item.name;
            if (item.id) this.programs[idx].id = item.id;
            if (item.bank) this.programs[idx].bank = item.bank;
          }
        }
        if (typeof payload.activeIndex === 'number' && payload.activeIndex >= 0 && payload.activeIndex < this.programs.length) {
          this.currentProgramIndex = payload.activeIndex + 1;
          this.updateBankStripHighlight();
        }
        this.updateDisplay();
        if (this.popoverElem && !this.popoverElem.hidden) {
          this.renderPresetBrowserGrid();
        }
      }
    });

    this.bridge.on('programWritten', (payload) => {
      if (payload && typeof payload.index === 'number') {
        const idx = payload.index;
        if (idx >= 0 && idx < this.programs.length && payload.name) {
          this.programs[idx].name = payload.name;
        }
      }
    });
  }
}
