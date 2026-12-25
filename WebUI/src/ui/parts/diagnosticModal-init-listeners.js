// WebUI/src/ui/parts/diagnosticModal-init-listeners.js — Listeners de diagnóstico (parte de diagnosticModal.js).
import { bridge } from '../../bridge/bridgeCore.js';
import { POINT_TO_DEFAULT_TAP, TAP_LABELS } from './diagnosticModal-state.js';

export function initDiagnosticListeners(instance) {
  // Scope Tap Selector & clickable stage boxes
  const tapSelect = document.getElementById('diag-scope-tap-select');
  tapSelect?.addEventListener('change', (e) => {
    instance.selectedTap = e.target.value || 'master_out';
    const lbl = document.getElementById('diag-scope-tap-label');
    if (lbl) lbl.textContent = `TAP: ${TAP_LABELS[instance.selectedTap] || instance.selectedTap}`;
  });

  document.querySelectorAll('#diag-stage-meters .diag-stage-box').forEach((box) => {
    box.style.cursor = 'pointer';
    box.title = 'Click to view this DSP stage on the oscilloscope';
    box.addEventListener('click', () => {
      const tap = box.getAttribute('data-tap');
      if (tap) {
        instance.selectedTap = tap;
        if (tapSelect) tapSelect.value = tap;
        const lbl = document.getElementById('diag-scope-tap-label');
        if (lbl) lbl.textContent = `TAP: ${TAP_LABELS[tap] || tap}`;
      }
    });
  });

  // Subscribe to C++ multi-tap scope frames
  if (bridge && typeof bridge.on === 'function') {
    bridge.on('scopeFrame', (packet) => {
      if (packet && packet.taps) {
        instance.latestTaps = packet.taps;
        if (instance.shell?.isOpen()) {
          instance._updateStageMeters();
        }
      }
    });
  }

  // Tone Enable Toggle
  const toggle = document.getElementById('diag-tone-enable');
  const statusLabel = document.getElementById('diag-tone-status');
  toggle?.addEventListener('change', (e) => {
    bridge.initWebAudio();
    instance.isToneActive = e.target.checked;
    if (statusLabel) {
      statusLabel.textContent = instance.isToneActive ? 'TONE ACTIVE (TRANSMITTING)' : 'TONE DISABLED';
      statusLabel.classList.toggle('active', instance.isToneActive);
    }
    instance.updateTone();
  });

  // Frequency Slider
  const freqSlider = document.getElementById('diag-freq-slider');
  const freqVal = document.getElementById('diag-freq-val');
  freqSlider?.addEventListener('input', (e) => {
    instance.frequency = Number(e.target.value);
    if (freqVal) freqVal.textContent = instance.frequency;
    if (instance.isToneActive) instance.updateTone();
  });

  // Volume Slider
  const volSlider = document.getElementById('diag-vol-slider');
  const volVal = document.getElementById('diag-vol-val');
  volSlider?.addEventListener('input', (e) => {
    instance.volume = Number(e.target.value);
    if (volVal) volVal.textContent = instance.volume;
    if (instance.isToneActive) instance.updateTone();
  });

  // Injection Point Radio Buttons
  const radioPoints = document.querySelectorAll('input[name="diag-point"]');
  radioPoints.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        instance.currentPoint = Number(e.target.value);
        const autoTap = POINT_TO_DEFAULT_TAP[instance.currentPoint];
        if (autoTap) {
          instance.selectedTap = autoTap;
          if (tapSelect) tapSelect.value = autoTap;
          const lbl = document.getElementById('diag-scope-tap-label');
          if (lbl) lbl.textContent = `TAP: ${TAP_LABELS[autoTap] || autoTap}`;
        }
        if (instance.isToneActive) instance.updateTone();
      }
    });
  });

  // Note Latch Checkbox
  const latchCheck = document.getElementById('diag-note-latch');
  latchCheck?.addEventListener('change', (e) => {
    instance.latchMode = e.target.checked;
    if (!instance.latchMode) {
      instance.panic();
    }
  });

  // Direct Note Trigger Buttons
  const noteButtons = document.querySelectorAll('.diag-note-btn');
  noteButtons.forEach((btn) => {
    const note = Number(btn.getAttribute('data-note') || 60);

    const handleNoteStart = (e) => {
      e.preventDefault();
      bridge.initWebAudio();
      if (instance.latchMode) {
        if (instance.activeLatchedNotes.has(note)) {
          instance.activeLatchedNotes.delete(note);
          btn.classList.remove('active');
          bridge.triggerDiagnosticNote(note, 0.0, false);
        } else {
          instance.activeLatchedNotes.add(note);
          btn.classList.add('active');
          bridge.triggerDiagnosticNote(note, 0.85, true);
        }
      } else {
        btn.classList.add('active');
        bridge.triggerDiagnosticNote(note, 0.85, true);
      }
    };

    const handleNoteEnd = (e) => {
      if (instance.latchMode) return;
      e.preventDefault();
      btn.classList.remove('active');
      bridge.triggerDiagnosticNote(note, 0.0, false);
    };

    btn.addEventListener('pointerdown', handleNoteStart);
    btn.addEventListener('pointerup', handleNoteEnd);
    btn.addEventListener('pointerleave', handleNoteEnd);
    btn.addEventListener('pointercancel', handleNoteEnd);
  });

  // Panic Button
  document.getElementById('diag-btn-panic')?.addEventListener('click', () => {
    instance.panic();
  });

  // ── 3. Bypass Checkbox Wiring ──
  const bypassMap = [
    { id: 'diag-bypass-filter', stage: 'filter' },
    { id: 'diag-bypass-vca', stage: 'vca' },
    { id: 'diag-bypass-mixer', stage: 'mixer' },
    { id: 'diag-bypass-distortion', stage: 'distortion' },
    { id: 'diag-bypass-modfx', stage: 'modfx' },
    { id: 'diag-bypass-delayfx', stage: 'delayfx' },
    { id: 'diag-bypass-eq', stage: 'eq' }
  ];

  bypassMap.forEach(({ id, stage }) => {
    const el = document.getElementById(id);
    el?.addEventListener('change', (e) => {
      const enabled = e.target.checked;
      bridge.setDiagnosticBypass(stage, enabled);
    });
  });

  // Reset All Bypasses Button
  document.getElementById('diag-btn-reset-bypasses')?.addEventListener('click', () => {
    bypassMap.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    bridge.resetDiagnosticBypasses();
  });
}
