// WebUI/src/bridge/bridgeCore.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (core / init / send / api / bank / events).
// Mantiene 100% de la API pública: clase BridgeCore, bridge instancia.
import { wasmBridge } from './bridgeWasm.js';
import { paramStore } from '../contracts/paramStore.js';
import { announcesHostModel, hostModelPayload, answersHostInfo, hostInfoPayload } from '../contracts/hostModel.js';
import { FACTORY_PROGRAMS } from '../contracts/factoryPresets.js';
import { BridgeCoreCore } from './parts/bridgeCore-core.js';
import { initWebAudio } from './parts/bridgeCore-init.js';
import { BridgeCoreSend } from './parts/bridgeCore-send.js';
import { BridgeCoreAPI } from './parts/bridgeCore-api.js';
import { BridgeCoreBank } from './parts/bridgeCore-bank.js';
import { BridgeCoreEvents } from './parts/bridgeCore-events.js';

const IS_DEV = import.meta.env?.DEV === true;
export const devLog = (...args) => {
  if (IS_DEV) console.log(...args);
};

function encodeAsciiName384(name = 'Init Synth') {
  const bytes = new Uint8Array(384);
  const clean = String(name || 'Init Synth').padEnd(12, ' ').slice(0, 12);
  for (let i = 0; i < 12; i++) {
    bytes[i] = clean.charCodeAt(i) & 0x7F;
  }
  return bytes;
}

function uint8ToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] & 0xFF);
  }
  return btoa(binary);
}

function base64ToUint8(b64) {
  try {
    const bin = atob(String(b64 || ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) & 0xFF;
    return out;
  } catch {
    return new Uint8Array(0);
  }
}

function extractNameFromBytes(bytes, fallback = 'Init Synth') {
  if (!bytes || bytes.length < 12) return fallback;
  let s = '';
  for (let i = 0; i < 12; i++) {
    const c = bytes[i];
    s += (c >= 32 && c <= 126) ? String.fromCharCode(c) : ' ';
  }
  return s.trim() || fallback;
}

export class BridgeCore {
  constructor() {
    this.listeners = new Map();
    this.wasmBridge = wasmBridge;
    this._juceBound = false;
    this._activeSlot = 0;
    this._browserBank = null;

    Object.assign(
      this,
      BridgeCoreCore(this),
      BridgeCoreSend(this),
      BridgeCoreAPI(this),
      BridgeCoreBank(this),
      BridgeCoreEvents(this)
    );

    this._initJuceBackend();
  }

  async initWebAudio() {
    return initWebAudio(this);
  }
}

export const bridge = new BridgeCore();
if (typeof window !== 'undefined' && !window.__synthBridge) {
  window.__synthBridge = bridge;
}
