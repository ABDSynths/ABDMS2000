// WebUI/src/ui/parts/diagnosticModal-tone.js — Tono y pánico (parte de diagnosticModal.js).
import { bridge } from '../../bridge/bridgeCore.js';

export function DiagnosticModalTone(instance) {
  function updateTone() {
    const point = instance.isToneActive ? instance.currentPoint : 0;
    const level = (instance.volume / 100.0) * 0.45;
    bridge.setDiagnosticTone(point, instance.frequency, level);
  }

  function panic() {
    instance.activeLatchedNotes.clear();
    const noteButtons = document.querySelectorAll('.diag-note-btn');
    noteButtons.forEach(btn => btn.classList.remove('active'));
    bridge.allNotesOff();
  }

  return { updateTone, panic };
}
