// WebUI/src/ui/parts/firmwareUpdater-events.js — DOM event bindings (part of firmwareUpdaterModal.js).

export function bindDomEvents(instance) {
  document.getElementById('ipl-close-btn')?.addEventListener('click', () => {
    if (!instance.busy) instance.close();
  });

  const confirmCb = document.getElementById('ipl-confirm-checkbox');
  confirmCb?.addEventListener('change', (e) => {
    instance.confirmed = e.target.checked;
    instance.refreshControls();
    if (instance.confirmed && instance.selectedInputId && instance.selectedOutputId) {
      instance.triggerVersionCheck(true);
    }
  });

  const autoPollCb = document.getElementById('ipl-autopoll-checkbox');
  autoPollCb?.addEventListener('change', (e) => {
    instance.autoPollEnabled = e.target.checked;
  });

  const inSel = document.getElementById('ipl-midi-in-select');
  const outSel = document.getElementById('ipl-midi-out-select');
  inSel?.addEventListener('change', (e) => {
    instance.selectedInputId = e.target.value;
    instance.unitDetected = false;
    instance.syncSelectedPortsToBackend();
    instance.refreshControls();
  });
  outSel?.addEventListener('change', (e) => {
    instance.selectedOutputId = e.target.value;
    instance.unitDetected = false;
    instance.syncSelectedPortsToBackend();
    instance.refreshControls();
  });

  const rateSel = document.getElementById('ipl-transfer-rate-select');
  rateSel?.addEventListener('change', (e) => {
    instance.transferRate = Number(e.target.value) || 0;
  });

  document.getElementById('ipl-refresh-ports-btn')?.addEventListener('click', () => {
    instance.requestPorts();
  });

  document.getElementById('ipl-check-unit-btn')?.addEventListener('click', () => {
    instance.triggerVersionCheck(false);
  });

  document.getElementById('ipl-install-v107-btn')?.addEventListener('click', () => {
    instance.startSystemInstall(false);
  });

  document.getElementById('ipl-install-dumppatch-btn')?.addEventListener('click', () => {
    instance.startSystemInstall(true);
  });

  document.getElementById('ipl-read-flash-btn')?.addEventListener('click', () => {
    instance.startFlashRead();
  });

  document.getElementById('ipl-stop-btn')?.addEventListener('click', () => {
    if (instance.busy) {
      instance.log('Requesting stop after current MIDI block...');
      instance.bridge.send('ipl.cancel', {});
    }
  });

  document.getElementById('ipl-copy-log-btn')?.addEventListener('click', () => {
    const logEl = document.getElementById('ipl-log-textarea');
    if (logEl && navigator.clipboard) {
      navigator.clipboard.writeText(logEl.value);
    }
  });
}
