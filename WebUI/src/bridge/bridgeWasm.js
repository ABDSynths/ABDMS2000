// WebUI/src/bridge/bridgeWasm.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (init / messages / commands / program / telemetry / diagnostic).
// Mantiene 100% de la API pública: BridgeWasm clase, wasmBridge instancia, get audioContext/masterGainNode.
import { initAudio } from './parts/bridgeWasm-init.js';
import { handleMessage, postMessage, flushPendingMessages } from './parts/bridgeWasm-messages.js';

const IS_DEV = import.meta.env?.DEV === true;
import {
  noteOn, noteOff, allNotesOff, midiCC, pitchBend, modWheel,
  setParam, setTempoBPM, setAllParams,
} from './parts/bridgeWasm-commands.js';
import { loadProgram, initPatch, randomizePatch } from './parts/bridgeWasm-program.js';
import { onSnapshot } from './parts/bridgeWasm-telemetry.js';
import {
  setDiagnosticTone, triggerDiagnosticNote, setDiagnosticBypass, resetDiagnosticBypasses,
} from './parts/bridgeWasm-diagnostic.js';

export class BridgeWasm {
  constructor() {
    this.audioCtx = null;
    this.workletNode = null;
    this.masterGain = null;
    this.isInitialized = false;
    this._snapshotCallback = null;
    this._initPromise = null;
    this._readyTimeoutMs = 10000;
    this._pendingMessages = [];
  }

  get audioContext() {
    return this.audioCtx;
  }

  get masterGainNode() {
    return this.masterGain;
  }

  async initAudio() {
    return initAudio(this, IS_DEV);
  }

  _post(msg) {
    postMessage(this, msg);
  }

  _flushPendingMessages() {
    flushPendingMessages(this);
  }

  noteOn(note, velocity = 0.8) {
    noteOn(this, note, velocity);
  }

  noteOff(note) {
    noteOff(this, note);
  }

  allNotesOff() {
    allNotesOff(this);
  }

  midiCC(cc, value) {
    midiCC(this, cc, value);
  }

  pitchBend(value) {
    pitchBend(this, value);
  }

  modWheel(value) {
    modWheel(this, value);
  }

  setParam(paramId, value) {
    setParam(this, paramId, value);
  }

  setTempoBPM(bpm) {
    setTempoBPM(this, bpm);
  }

  setAllParams(paramsObj) {
    setAllParams(this, paramsObj);
  }

  loadProgram(programIndex) {
    loadProgram(this, programIndex);
  }

  initPatch() {
    initPatch(this);
  }

  randomizePatch() {
    randomizePatch(this);
  }

  onSnapshot(callback) {
    onSnapshot(this, callback);
  }

  setDiagnosticTone(point, frequency = 440.0, level = 0.25) {
    setDiagnosticTone(this, point, frequency, level);
  }

  triggerDiagnosticNote(note, velocity = 0.8, isNoteOn = true) {
    triggerDiagnosticNote(this, note, velocity, isNoteOn);
  }

  setDiagnosticBypass(stage, enabled) {
    setDiagnosticBypass(this, stage, enabled);
  }

  resetDiagnosticBypasses() {
    resetDiagnosticBypasses(this);
  }

  handleMessage(event) {
    handleMessage(this, event);
  }
}

export const wasmBridge = new BridgeWasm();
