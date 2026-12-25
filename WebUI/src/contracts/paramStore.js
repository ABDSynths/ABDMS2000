// WebUI/src/contracts/paramStore.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (core / registry / set / randomizer / init).
// Mantiene 100% de la API pública: clase ParamStore, paramStore instancia, PARAM_LIST export.
import { PARAMETERS_SPEC, PARAM_LOOKUP } from './registry.gen.js';
import { ParamStoreCore } from './parts/paramStore-core.js';
import { ParamStoreRegistry } from './parts/paramStore-registry.js';
import { ParamStoreSet } from './parts/paramStore-set.js';
import { ParamStoreRandomizer } from './parts/paramStore-randomizer.js';
import { ParamStoreInit } from './parts/paramStore-init.js';

const PARAM_LIST = PARAMETERS_SPEC.parameters || [];

class ParamStore {
  constructor() {
    this.controls = new Map();
    this.values = new Map();
    this.listeners = new Map();
    this.undoStack = [];
    this.redoStack = [];
    this._suppressHistory = false;
    this._lastUndoParamId = null;
    this._lastUndoTime = 0;

    for (const p of PARAM_LIST) {
      this.values.set(p.id, p.default !== undefined ? p.default : 0);
    }

    Object.assign(
      this,
      ParamStoreCore(this),
      ParamStoreRegistry(this),
      ParamStoreSet(this),
      ParamStoreRandomizer(this),
      ParamStoreInit(this)
    );
  }
}

export const paramStore = new ParamStore();
export { PARAM_LIST };
