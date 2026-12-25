// WebUI/src/contracts/parts/paramStore-init.js — Init patch (parte de paramStore.js).
import { PARAMETERS_SPEC } from '../registry.gen.js';

const PARAM_LIST = PARAMETERS_SPEC.parameters || [];

export function ParamStoreInit(instance) {
  function generateInit(bridge) {
    instance.recordSnapshot('INIT PATCH');
    const patch = {};
    for (const p of PARAM_LIST) {
      patch[p.id] = p.default !== undefined ? p.default : 0;
    }
    instance.syncAll(patch);

    if (bridge) {
      for (const [id, val] of Object.entries(patch)) {
        bridge.setParam(id, val);
      }
    }
  }

  return { generateInit };
}
