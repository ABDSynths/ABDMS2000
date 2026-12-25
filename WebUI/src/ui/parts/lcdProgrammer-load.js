// WebUI/src/ui/parts/lcdProgrammer-load.js — Program load/compare/write + param stepping (part of lcdProgrammer.js).
import { paramStore } from '../../contracts/paramStore.js';
import { encodeHardwareProgram254 } from '../../contracts/factoryPresets.js';
import { buildWriteCompletedNotice } from '@abdsynths/shared/components';

export function loadProgramIndex(instance, idx) {
  const safeIdx = (idx + instance.programs.length) % instance.programs.length;
  instance.currentProgramIndex = safeIdx + 1;
  const p = instance.programs[safeIdx];

  instance.exitCompareMode(false);
  instance.updateBankStripHighlight();

  if (p && p.params) {
    instance.savedSnapshot = { ...p.params };

    // 1. Sync all UI controls & ParamStore
    paramStore.syncAll(p.params);

    // 2. Forward parameters to audio engine
    if (!instance.bridge.isWebView && instance.bridge.wasmBridge && instance.bridge.wasmBridge.setAllParams) {
      instance.bridge.wasmBridge.setAllParams(p.params);
    } else {
      for (const [k, v] of Object.entries(p.params)) {
        instance.bridge.setParam(k, v);
      }
    }

    // 3. Update SysEx stream preview on the 2nd LCD
    instance.updateSysExDisplay(p);

    // 4. Trigger LED cascade sweep across the keyboard
    if (window.__kbd) window.__kbd.sweep('right', 10);

    if (typeof instance.onTimbreModeMutated === 'function') {
      instance.onTimbreModeMutated();
    }
  }

  instance.bridge.send('selectProgram', { index: safeIdx });
  instance.updateDisplay();
  if (instance.popoverElem && !instance.popoverElem.hidden) {
    instance.renderPresetBrowserGrid();
  }
}

export function toggleCompare(instance) {
  const compareBtn = document.getElementById('btn-compare');
  if (!instance.savedSnapshot) {
    const p = instance.getCurrentProgram();
    instance.savedSnapshot = p?.params ? { ...p.params } : Object.fromEntries(paramStore.values);
  }

  instance._suppressCompareExit = true;
  try {
    if (!instance.isComparing) {
      instance.editedSnapshot = Object.fromEntries(paramStore.values);
      instance.isComparing = true;
      compareBtn?.classList.add('active');
      instance._applySnapshotToEngine(instance.savedSnapshot);
      const p = instance.getCurrentProgram();
      instance.flashMessage(`[COMPARE: ORIG]`, `${p.id} ${p.name}`, 2200);
    } else {
      instance.isComparing = false;
      compareBtn?.classList.remove('active');
      if (instance.editedSnapshot) {
        instance._applySnapshotToEngine(instance.editedSnapshot);
      }
      instance.flashMessage(`[COMPARE: EXIT]`, `Restored Edited Patch`, 1200);
    }
  } finally {
    instance._suppressCompareExit = false;
  }
}

export function exitCompareMode(instance, restoreEdited = false) {
  if (!instance.isComparing || instance._suppressCompareExit) return;
  instance.isComparing = false;
  document.getElementById('btn-compare')?.classList.remove('active');
  if (restoreEdited && instance.editedSnapshot) {
    instance._suppressCompareExit = true;
    try {
      instance._applySnapshotToEngine(instance.editedSnapshot);
    } finally {
      instance._suppressCompareExit = false;
    }
  }
}

export function _applySnapshotToEngine(instance, snapshot) {
  if (!snapshot) return;
  paramStore.syncAll(snapshot);
  if (!instance.bridge.isWebView && instance.bridge.wasmBridge && instance.bridge.wasmBridge.setAllParams) {
    instance.bridge.wasmBridge.setAllParams(snapshot);
  } else {
    for (const [k, v] of Object.entries(snapshot)) {
      instance.bridge.send('setParam', { paramId: k, value: v });
    }
  }
  instance.updateSysExDisplay();
  if (typeof instance.onTimbreModeMutated === 'function') {
    instance.onTimbreModeMutated();
  }
}

export function writeCurrentProgram(instance) {
  const safeIdx = (instance.currentProgramIndex - 1 + instance.programs.length) % instance.programs.length;
  const p = instance.programs[safeIdx];
  const currentParams = Object.fromEntries(paramStore.values);

  p.raw254 = encodeHardwareProgram254(currentParams, p.name, p);
  p.params = { ...currentParams };
  instance.savedSnapshot = { ...currentParams };
  instance.editedSnapshot = null;
  instance.exitCompareMode(false);

  if (window.__kbd) window.__kbd.sweep('left', 8);
  const writeNotice = buildWriteCompletedNotice({ programId: p.id, programName: p.name });
  instance.flashNotice(writeNotice.line1, writeNotice.line2, 1600);
  instance.bridge.send('writeProgramToSlot', { index: safeIdx, name: p.name });
  instance.bridge.send('exportSysexProgram', {});
  instance.updateSysExDisplay(p);
}

export function nextProgram(instance) {
  instance.loadProgramIndex(instance.currentProgramIndex % instance.programs.length);
}

export function prevProgram(instance) {
  instance.loadProgramIndex((instance.currentProgramIndex - 2 + instance.programs.length) % instance.programs.length);
}

export function stepTimbreMode(instance, delta) {
  const curVoc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
  const curMode = curVoc === 1 ? 3 : Math.round(paramStore.values.get('timbreMode') || 0);
  const nextMode = (curMode + delta + 4) % 4;
  if (nextMode === 3) {
    paramStore.setParamValue('synthVocoderMode', 1);
    instance.bridge.setParam('synthVocoderMode', 1);
    paramStore.setParamValue('timbreMode', 3);
    instance.bridge.setParam('timbreMode', 3);
  } else {
    paramStore.setParamValue('synthVocoderMode', 0);
    instance.bridge.setParam('synthVocoderMode', 0);
    paramStore.setParamValue('timbreMode', nextMode);
    instance.bridge.setParam('timbreMode', nextMode);
  }
  if (typeof instance.onTimbreModeMutated === 'function') {
    instance.onTimbreModeMutated();
  }
  instance.updateSysExDisplay();
}

export function stepParam(instance, paramId, delta, min, max) {
  const current = paramStore.values.get(paramId) !== undefined ? paramStore.values.get(paramId) : min;
  const nextVal = Math.max(min, Math.min(max, current + delta));
  paramStore.setParamValue(paramId, nextVal);
  instance.bridge.setParam(paramId, nextVal);
  instance.updateSysExDisplay();
}
