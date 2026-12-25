// WebUI/src/app/midiConfigModal.js — MIDI config modal logic (part of app.js).
// < 185 L. Depende de ctx: midiConfigState, bridge, setGlobalMidiChannel, lcdProgrammer, devLog.
import { MIDI_CONFIG_MODAL_HTML, renderPortSelectors } from './midiConfigModal-ui.js';

let midiConfigState = {
  inputs: [],
  outputs: [],
  selectedInputId: '',
  selectedOutputId: '',
  isStandalone: false,
  statusText: 'Host DAW / Default MIDI Routing Active'
};

export { midiConfigState };

export function setupMidiConfigModal(ctx) {
  const modal = document.getElementById('midi-config-modal');
  if (!modal) return;

  modal.innerHTML = MIDI_CONFIG_MODAL_HTML;

  renderPortSelectors(midiConfigState, ctx.bridge, ctx.bridge.isWebView);

  ctx.bridge.on('hardware.ports', (payload) => {
    if (!payload) return;
    midiConfigState.inputs = Array.isArray(payload.inputs) ? payload.inputs : [];
    midiConfigState.outputs = Array.isArray(payload.outputs) ? payload.outputs : [];
    if (typeof payload.selectedInputId === 'string') {
      midiConfigState.selectedInputId = payload.selectedInputId;
    }
    if (typeof payload.selectedOutputId === 'string') {
      midiConfigState.selectedOutputId = payload.selectedOutputId;
    }
    if (typeof payload.isStandalone === 'boolean') {
      midiConfigState.isStandalone = payload.isStandalone;
    }
    if (typeof payload.midiChannel === 'number' && payload.midiChannel >= 1 && payload.midiChannel <= 16) {
      ctx.setGlobalMidiChannel(ctx, payload.midiChannel, false);
    }
    renderPortSelectors(midiConfigState, ctx.bridge, ctx.bridge.isWebView);
  });

  ctx.bridge.on('midiActivity', (ev) => {
    const mon = document.getElementById('midi-cfg-activity-monitor');
    if (mon && ev) {
      const dir = ev.isIncoming ? 'IN' : 'OUT';
      const paramTxt = ev.paramId ? ` (${ev.paramId})` : '';
      mon.textContent = `MIDI ${dir} | Ch ${ev.channel || ctx.globalMidiChannel || 1} | CC#${ev.cc} = ${ev.value}${paramTxt}`;
      mon.style.color = 'var(--color-accent)';
    }
  });

  document.getElementById('midi-cfg-close-top')?.addEventListener('click', () => ctx.closeMidiConfigModal(ctx));
  document.getElementById('midi-cfg-close-btn')?.addEventListener('click', () => ctx.closeMidiConfigModal(ctx));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) ctx.closeMidiConfigModal(ctx);
  });

  document.getElementById('midi-cfg-refresh-btn')?.addEventListener('click', () => {
    ctx.bridge.send('hardware.listPorts', {});
  });

  document.getElementById('midi-cfg-apply-btn')?.addEventListener('click', () => {
    const inSel = document.getElementById('midi-cfg-input-select');
    const outSel = document.getElementById('midi-cfg-output-select');
    const inputId = inSel ? inSel.value : '';
    const outputId = outSel ? outSel.value : '';
    midiConfigState.selectedInputId = inputId;
    midiConfigState.selectedOutputId = outputId;
    ctx.bridge.send('hardware.selectPorts', { inputId, outputId });
    if (inputId) {
      ctx.bridge.send('hardware.listen', {});
    }
    const badge = document.getElementById('midi-cfg-status-badge');
    if (badge) {
      badge.textContent = (inputId || outputId) ? 'PORTS CONNECTED' : 'HOST / DEFAULT MIDI';
    }
    if (ctx.lcdProgrammer) {
      ctx.lcdProgrammer.flashMessage('MIDI PORTS', (inputId || outputId) ? 'HARDWARE LINKED' : 'DEFAULT ROUTING');
    }
  });

  document.getElementById('midi-cfg-native-audio-btn')?.addEventListener('click', () => {
    ctx.bridge.send('openAudioDeviceSettings', {});
  });

  document.querySelectorAll('#midi-cfg-modal-ch-grid .midi-ch-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = Number(btn.dataset.midiCh || 1);
      ctx.setGlobalMidiChannel(ctx, ch, true);
    });
  });

  document.getElementById('midi-cfg-clock-select')?.addEventListener('change', (e) => {
    const mode = e.target.value || 'Auto';
    if (ctx.lcdProgrammer && ctx.lcdProgrammer.globalState) {
      ctx.lcdProgrammer.globalState.clockMode = mode;
      ctx.lcdProgrammer.updateDisplay();
      ctx.lcdProgrammer.flashMessage('MIDI CLOCK MODE', mode.toUpperCase());
    }
  });
}

export function openMidiConfigModal(ctx, section = 'devices') {
  const modal = document.getElementById('midi-config-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.style.display = 'flex';
  ctx.bridge.send('hardware.listPorts', {});

  const clockSel = document.getElementById('midi-cfg-clock-select');
  if (clockSel && ctx.lcdProgrammer?.globalState?.clockMode) {
    clockSel.value = ctx.lcdProgrammer.globalState.clockMode;
  }

  if (section === 'cc-chart') {
    const ccCard = document.getElementById('midi-cfg-cc-reference-card');
    ccCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export function closeMidiConfigModal(ctx) {
  const modal = document.getElementById('midi-config-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.style.display = 'none';
}
