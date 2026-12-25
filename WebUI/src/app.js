// WebUI/src/app.js — App orchestrator < 185 L (0 #hex/rgb).
import { bridge, devLog } from './bridge/bridgeCore.js';
import { BUILD_INFO } from './contracts/buildVersion.js';
import { PARAM_LOOKUP } from './contracts/registry.gen.js';
import { MS2000_THEMES, synthModeIndexOf, themeIdOfSynthMode } from './contracts/themes.js';
import { paramStore } from './contracts/paramStore.js';
import { LcdProgrammer } from './ui/lcdProgrammer.js';
import { createKeyboard } from '@abdsynths/midi-keyb';
import { ThemeSwitcher, mountFitStage, createAboutDialog, createLiveSysExInspector, buildWriteCompletedNotice, WAVE_ICONS, FILTER_ICONS } from '@abdsynths/shared/components';
import '@abdsynths/shared/styles/components/widgets.css';
import '@abdsynths/shared/styles/components/unit-kit.css';
import '@abdsynths/shared/styles/components/skins-junio.css';
import '@abdsynths/shared/styles/components/about-dialog.css';
import '@abdsynths/shared/styles/components/modal-dialog.css';
import '@abdsynths/shared/styles/components/live-sysex-inspector.css';
import '@abdsynths/shared/styles/components/step-button-strip.css';
import '@abdsynths/midi-keyb/keyboard.css';
import '@abdsynths/shared/styles/components/bank.css';
import './styles/slideDrawer.css';
import { slideDrawer } from './components/slideDrawer.js';
import { openWavetableBrowser, syncCatalogFromEngine, getWaveName } from './ui/wavetableBrowser.js';
import { diagnosticModal } from './ui/diagnosticModal.js';
import { firmwareUpdaterModal } from './ui/firmwareUpdaterModal.js';
import { createMs2000BankManagerModal } from './components/bank/ms2000UnifiedBank.js';
import { ABDKnob, ABDSlider, ABDFilmstripFader, ABDSelect, ABDSegmented, ABDSwitch, ABDVerticalSlider } from './components/shared/index.js';
import { OscilloscopeModal } from './components/OscilloscopeModal.js';
import { FACTORY_PROGRAMS, generateMS2000SysExBuffer } from './contracts/factoryPresets.js';
import {
  buildMs2kModeReadout, buildMs2kModeNotice, buildMs2kExitNotice, buildMs2kOctaveNotice,
  buildMs2kStepValueNotice, buildMs2kBandLevelNotice, buildMs2kBandPanNotice,
  buildMs2kPadNoteNotice, buildMs2kSeqLengthNotice, MS2K_LATCH_CLEARED_NOTICE,
} from './contracts/ms2kModeReadout.js';
import { buildEditTimbreNotice, buildEngineProfileNotice, buildTimbreRoutingNotice, buildVoiceAssignNotice } from './contracts/lcdNotices.js';
import { MODSEQ_DESTINATIONS_31 } from './ui/drawers/modSeqParts.js';
import * as drawers from './ui/drawers/index.js';
import * as boot from './app/boot.js';
import { bindMs2000CtxMethods, makeCallableAccessor } from './app/ctxMethods.js';
import { tParam } from './app/tParam.js';
import { setActiveTimbre } from './app/setActiveTimbre.js';

let themeSwitcher = null, isAudioActive = false, lcdProgrammer = null, keyboardInstance = null;
let bankManagerModal = null, oscilloscopeModal = null, timbreClipboard = null, globalMidiChannel = 1;
let activeTimbre = 1, activeModSeqTrack = 1, ms2kStripSeqMode = 0, ms2kPadKbdMode = false;
let ms2kPadOctaveShift = 0, ms2kStepChaserIdx = 0, ms2kStepChaserRunning = false, ms2kStepChaserTimer = null;
const ms2kLatchedPadNotes = new Set(), ms2kActivePadNotes = new Map();
const ms2kVocoderBandPans = new Float32Array(16), ms2kVocoderSavedLevels = new Float32Array(16).fill(127);

function releaseAllPadLatchedNotes() {
  for (const n of ms2kLatchedPadNotes) { bridge.noteOff(n, globalMidiChannel); keyboardInstance?.releaseNote?.(n); }
  ms2kLatchedPadNotes.clear();
  for (const n of ms2kActivePadNotes.values()) { bridge.noteOff(n, globalMidiChannel); keyboardInstance?.releaseNote?.(n); }
  ms2kActivePadNotes.clear();
}

const ctx = {
  paramStore, bridge, devLog, slideDrawer, openWavetableBrowser, syncCatalogFromEngine, getWaveName,
  tParam: (baseId) => tParam(baseId, activeTimbre, PARAM_LOOKUP),
  get activeTimbre() { return activeTimbre; }, set activeTimbre(v) { activeTimbre = v; },
  get activeModSeqTrack() { return activeModSeqTrack; }, set activeModSeqTrack(v) { activeModSeqTrack = v; },
  get globalMidiChannel() { return globalMidiChannel; }, set globalMidiChannel(v) { globalMidiChannel = v; },
  get keyboardInstance() { return keyboardInstance; }, set keyboardInstance(v) { keyboardInstance = v; },
  get bankManagerModal() { return bankManagerModal; }, set bankManagerModal(v) { bankManagerModal = v; },
  get oscilloscopeModal() { return oscilloscopeModal; }, set oscilloscopeModal(v) { oscilloscopeModal = v; },
  get timbreClipboard() { return timbreClipboard; }, set timbreClipboard(v) { timbreClipboard = v; },
  get lcdProgrammer() { return makeCallableAccessor(() => lcdProgrammer); }, set lcdProgrammer(v) { lcdProgrammer = v; },
  get themeSwitcher() { return makeCallableAccessor(() => themeSwitcher); }, set themeSwitcher(v) { themeSwitcher = v; },
  getCurrentTheme: () => themeSwitcher?.value ?? 'ms2000',
  currentTheme: () => themeSwitcher?.value ?? 'ms2000',
  WAVE_ICONS, FILTER_ICONS, ABDSegmented, ABDKnob, ABDSlider, ABDFilmstripFader, ABDSelect, ABDSwitch, ABDVerticalSlider,
  LcdProgrammer, ThemeSwitcher, mountFitStage, createAboutDialog, createLiveSysExInspector,
  createMs2000BankManagerModal, createKeyboard, OscilloscopeModal, diagnosticModal, firmwareUpdaterModal,
  themeIdOfSynthMode, synthModeIndexOf, MS2K_LATCH_CLEARED_NOTICE, MS2000_THEMES,
  setActiveTimbre: (t, silent) => setActiveTimbre(ctx, t, silent),
  buildMs2kModeReadout, buildMs2kModeNotice, buildMs2kExitNotice, buildMs2kOctaveNotice,
  buildMs2kStepValueNotice, buildMs2kBandLevelNotice, buildMs2kBandPanNotice,
  buildMs2kPadNoteNotice, buildMs2kSeqLengthNotice, buildEditTimbreNotice,
  buildEngineProfileNotice, buildTimbreRoutingNotice, buildVoiceAssignNotice, buildWriteCompletedNotice,
  generateMS2000SysExBuffer, FACTORY_PROGRAMS, BUILD_INFO, PARAM_LOOKUP, MODSEQ_DESTINATIONS_31,
  LFO_SYNC_NOTES_15: drawers.LFO_SYNC_NOTES_15,
  get effectiveArpResolution() { return window.effectiveArpResolution; },
  get formatArpResolutionDisplay() { return window.formatArpResolutionDisplay; },
  get arpResolutionOptions() { return window.arpResolutionOptions; },
  FILTER_TYPE_NAMES: ['LPF 24dB', 'LPF 12dB', 'BPF 12dB', 'HPF 12dB'],
  VPATCH_SRC_NAMES: ['EG1', 'EG2', 'LFO1', 'LFO2', 'VEL', 'KBD', 'BEND', 'MOD'],
  VPATCH_DST_NAMES: ['Pitch', 'OSC2', 'Ctrl1', 'Noise', 'Cutoff', 'Amp', 'Pan', 'LFO2'],
  VOICE_ASSIGN_NAMES: ['Mono', 'Poly (4V)', 'Unison (4V)'], TIMBRE_MODE_NAMES: ['SINGLE', 'SPLIT', 'LAYER'],
  OSC1_WAVE_NAMES: ['Saw', 'Square', 'Triangle', 'Sine', 'VoxWave', 'DWGS', 'Noise', 'AudioIn'],
  OSC2_WAVE_NAMES: ['Saw', 'Square', 'Triangle'], OSC2_MOD_NAMES: ['Off', 'Ring', 'Sync', 'Ring+Sync'],
  LFO1_WAVE_NAMES: ['Saw', 'Square', 'Triangle', 'S&H'], LFO2_WAVE_NAMES: ['Saw', 'Sqr+', 'Sine', 'S&H'],
  releaseAllPadLatchedNotes, ms2kLatchedPadNotes, ms2kActivePadNotes, ms2kVocoderBandPans, ms2kVocoderSavedLevels,
  get ms2kStripSeqMode() { return ms2kStripSeqMode; }, set ms2kStripSeqMode(v) { ms2kStripSeqMode = v; },
  get ms2kPadKbdMode() { return ms2kPadKbdMode; }, set ms2kPadKbdMode(v) { ms2kPadKbdMode = v; },
  get ms2kPadOctaveShift() { return ms2kPadOctaveShift; }, set ms2kPadOctaveShift(v) { ms2kPadOctaveShift = v; },
  get ms2kStepChaserIdx() { return ms2kStepChaserIdx; }, set ms2kStepChaserIdx(v) { ms2kStepChaserIdx = v; },
  get ms2kStepChaserRunning() { return ms2kStepChaserRunning; }, set ms2kStepChaserRunning(v) { ms2kStepChaserRunning = v; },
  get ms2kStepChaserTimer() { return ms2kStepChaserTimer; }, set ms2kStepChaserTimer(v) { ms2kStepChaserTimer = v; },
  get isAudioActive() { return isAudioActive; }, set isAudioActive(v) { isAudioActive = v; },
  get ms2kStripPadKbdMode() { return ms2kPadKbdMode; }, set ms2kStripPadKbdMode(v) { ms2kPadKbdMode = v; },
};

const drawerDeps = Object.create(ctx, Object.getOwnPropertyDescriptors({
  activeTimbre: () => activeTimbre,
  activeModSeqTrack: () => activeModSeqTrack,
  ms2kStripSeqMode: () => ms2kStripSeqMode,
  lcdProgrammer: () => lcdProgrammer,
  themeSwitcher: () => themeSwitcher,
  set _activeModSeqTrack(v) { activeModSeqTrack = v; },
  set _ms2kStripSeqMode(v) { ms2kStripSeqMode = v; },
}));
Object.assign(ctx, bindMs2000CtxMethods(ctx, drawers, () => drawerDeps));
boot.init(ctx);
