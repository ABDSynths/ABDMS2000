// WebUI/src/bridge/parts/bridgeCore-core.js — Núcleo de BridgeCore (parte de bridgeCore.js).
import { FACTORY_PROGRAMS } from '../../contracts/factoryPresets.js';

const IS_DEV = import.meta.env?.DEV === true;
const devLog = (...args) => { if (IS_DEV) console.log(...args); };

function encodeAsciiName384(name = 'Init Synth') {
  const bytes = new Uint8Array(384);
  const clean = String(name || 'Init Synth').padEnd(12, ' ').slice(0, 12);
  for (let i = 0; i < 12; i++) {
    bytes[i] = clean.charCodeAt(i) & 0x7F;
  }
  return bytes;
}

export function BridgeCoreCore(instance) {
  function _ensureBrowserBank() {
    if (instance._browserBank) return instance._browserBank;
    instance._browserBank = Array.from({ length: 128 }, (_, idx) => {
      const fp = FACTORY_PROGRAMS[idx];
      const name = fp?.name || `Init ${idx + 1}`;
      return {
        slot: idx,
        name,
        rawData: encodeAsciiName384(name),
      };
    });
    return instance._browserBank;
  }

  function _initJuceBackend() {
    if (typeof window === 'undefined') return;
    const tryBind = () => {
      if (instance.isWebView && !instance._juceBound) {
        instance._juceBound = true;
        const btn = document.getElementById('btn-audio-init');
        if (btn) btn.style.display = 'none';
        window.__JUCE__.backend.addEventListener('event', (data) => {
          instance.emitLocal(data.type, data.data);
        });
        devLog('[BridgeCore]: Connected to JUCE WebView backend');
        instance.send('requestFullState', {});
      }
    };
    tryBind();
    if (!instance._juceBound) {
      window.addEventListener('DOMContentLoaded', tryBind);
      setTimeout(tryBind, 50);
      setTimeout(tryBind, 200);
      setTimeout(tryBind, 800);
    }
  }

  return {
    _ensureBrowserBank,
    get isWebView() {
      return typeof window !== 'undefined' && window.__JUCE__ !== undefined && window.__JUCE__.backend !== undefined;
    },
    _initJuceBackend,
  };
}
