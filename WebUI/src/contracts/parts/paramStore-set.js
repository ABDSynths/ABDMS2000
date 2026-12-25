// WebUI/src/contracts/parts/paramStore-set.js — Set/sync (parte de paramStore.js).
import { PARAM_LOOKUP } from '../registry.gen.js';

export function ParamStoreSet(instance) {
  function set(paramId, val) {
    instance.setParamValue(paramId, val);
  }

  function setParamValue(paramId, val) {
    const prevVal = instance.values.get(paramId);
    if (!instance._suppressHistory && prevVal !== undefined && prevVal !== val) {
      const now = Date.now();
      if (instance._lastUndoParamId !== paramId || (now - instance._lastUndoTime) > 450) {
        const meta = PARAM_LOOKUP[paramId];
        instance.recordSnapshot(meta ? meta.name.toUpperCase() : paramId);
      }
      instance._lastUndoParamId = paramId;
      instance._lastUndoTime = now;
    }

    instance.values.set(paramId, val);
    const set = instance.controls.get(paramId);
    if (set) {
      for (const ctrl of Array.from(set)) {
        const elem = ctrl.container || ctrl;
        if (elem && elem.nodeType && !document.body.contains(elem)) {
          set.delete(ctrl);
          continue;
        }
        instance.applyToControl(ctrl, val);
      }
    }
    const cbs = instance.listeners.get(paramId);
    if (cbs) {
      for (const cb of cbs) {
        try { cb(val); } catch (e) { console.error('[ParamStore Listener Error]:', e); }
      }
    }
    if (typeof window !== 'undefined' && typeof window.__onMS2000ParamMutated === 'function') {
      window.__onMS2000ParamMutated(paramId, val);
    }
  }

  function syncAll(paramsMap) {
    if (!paramsMap) return;
    const prevSuppress = instance._suppressHistory;
    instance._suppressHistory = true;
    try {
      for (const [id, val] of Object.entries(paramsMap)) {
        instance.setParamValue(id, Number(val));
      }
    } finally {
      instance._suppressHistory = prevSuppress;
    }
  }

  return { set, setParamValue, syncAll };
}
