// WebUI/src/contracts/parts/paramStore-core.js — Historial/undo/redo (parte de paramStore.js).
export function ParamStoreCore(instance) {
  function recordSnapshot(label = 'PARAMETER EDIT') {
    if (instance._suppressHistory) return;
    const values = Object.fromEntries(instance.values);
    instance.undoStack.push({ label, values });
    if (instance.undoStack.length > 50) {
      instance.undoStack.shift();
    }
    instance.redoStack.length = 0;
  }

  function canUndo() {
    return instance.undoStack.length > 0;
  }

  function canRedo() {
    return instance.redoStack.length > 0;
  }

  function clearHistory() {
    instance.undoStack.length = 0;
    instance.redoStack.length = 0;
    instance._lastUndoParamId = null;
    instance._lastUndoTime = 0;
  }

  function undo(bridge) {
    if (instance.undoStack.length === 0) return { ok: false, label: 'EMPTY' };
    const currentValues = Object.fromEntries(instance.values);
    const prev = instance.undoStack.pop();
    instance.redoStack.push({ label: prev.label, values: currentValues });
    instance._applyHistorySnapshot(prev.values, bridge);
    return { ok: true, label: prev.label };
  }

  function redo(bridge) {
    if (instance.redoStack.length === 0) return { ok: false, label: 'EMPTY' };
    const currentValues = Object.fromEntries(instance.values);
    const next = instance.redoStack.pop();
    instance.undoStack.push({ label: next.label, values: currentValues });
    instance._applyHistorySnapshot(next.values, bridge);
    return { ok: true, label: next.label };
  }

  function _applyHistorySnapshot(targetValues, bridge) {
    instance._suppressHistory = true;
    try {
      for (const [id, val] of Object.entries(targetValues)) {
        const prevVal = instance.values.get(id);
        const numVal = Number(val);
        if (prevVal !== numVal) {
          instance.setParamValue(id, numVal);
          if (bridge) {
            if (typeof bridge.send === 'function') {
              bridge.send('setParam', { paramId: id, value: numVal });
            } else if (typeof bridge.setParam === 'function') {
              bridge.setParam(id, numVal);
            }
          }
        }
      }
    } finally {
      instance._suppressHistory = false;
    }
  }

  return { recordSnapshot, canUndo, canRedo, clearHistory, undo, redo, _applyHistorySnapshot };
}
