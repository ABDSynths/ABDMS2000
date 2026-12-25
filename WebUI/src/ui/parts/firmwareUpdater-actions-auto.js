// WebUI/src/ui/parts/firmwareUpdater-actions-auto.js — Auto-poll + open/close (part of firmwareUpdaterModal.js).
import { bridge } from '../../bridge/bridgeCore.js';

export function triggerVersionCheck(instance, silent = false) {
  instance.bridge.send('ipl.version', { silent });
}

export function startAutoPoll(instance) {
  instance.stopAutoPoll();
  instance.autoPollTimer = setInterval(() => {
    if (!instance.shell?.isOpen()) return;
    if (instance.busy || !instance.confirmed || !instance.autoPollEnabled) return;
    if (!instance.selectedInputId || !instance.selectedOutputId) return;
    if (!instance.unitDetected) {
      instance.triggerVersionCheck(true);
    }
  }, 2500);
}

export function stopAutoPoll(instance) {
  if (instance.autoPollTimer) {
    clearInterval(instance.autoPollTimer);
    instance.autoPollTimer = null;
  }
}

export function openFirmwareUpdater(instance) {
  if (!instance.shell) return;
  instance.shell.open();
  instance.requestPorts();
  instance.refreshControls();
  instance.startAutoPoll();
}

export function closeFirmwareUpdater(instance) {
  if (!instance.shell || instance.busy) return;
  instance.stopAutoPoll();
  instance.shell.close();
}
