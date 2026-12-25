// WebUI/src/bridge/parts/bridgeWasm-diagnostic.js — Control diagnóstico (parte de bridgeWasm.js).
export function setDiagnosticTone(bridge, point, frequency = 440.0, level = 0.25) {
  if (point > 0 && !bridge.isInitialized && !bridge._initPromise) {
    bridge.initAudio();
  }
  bridge._post({
    type: 'DIAGNOSTIC_TONE',
    point: Math.max(0, Math.min(5, Number(point) || 0)),
    frequency: Math.max(20, Math.min(10000, Number(frequency) || 440)),
    level: Math.max(0, Math.min(1, Number(level) || 0)),
  });
}

export function triggerDiagnosticNote(bridge, note, velocity = 0.8, isNoteOn = true) {
  if (isNoteOn) {
    bridge.noteOn(note, velocity);
  } else {
    bridge.noteOff(note);
  }
}

export function setDiagnosticBypass(bridge, stage, enabled) {
  bridge._post({ type: 'DIAGNOSTIC_BYPASS', stage, enabled: !!enabled });
}

export function resetDiagnosticBypasses(bridge) {
  bridge._post({ type: 'RESET_DIAGNOSTIC_BYPASSES' });
}
