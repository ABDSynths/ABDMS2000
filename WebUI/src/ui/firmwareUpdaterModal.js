// WebUI/src/ui/firmwareUpdaterModal.js — KORG MS2000 / MS2000R Hardware Firmware Updater (v1.07) & 1 MB Flash Backup Modal.
// Fachada < 170 L: instancia y cablea las partes (estado / render / eventos / bridge / acciones).
// Mantiene 100% de la API pública (ver git HEAD).
import { bridge } from '../bridge/bridgeCore.js';
import { createModalDialog } from '@abdsynths/shared/components';
import { FirmwareUpdaterState } from './parts/firmwareUpdater-state.js';
import { renderFirmwareUpdater } from './parts/firmwareUpdater-render.js';
import { bindDomEvents } from './parts/firmwareUpdater-events.js';
import { bindBridgeEvents } from './parts/firmwareUpdater-bridge.js';
import {
  populatePortSelects,
  syncSelectedPortsToBackend,
  requestPorts,
  triggerVersionCheck,
  startSystemInstall,
  startFlashRead,
  setLcd,
  setStateBadge,
  setStageText,
  log,
  refreshControls,
  startAutoPoll,
  stopAutoPoll,
  openFirmwareUpdater,
  closeFirmwareUpdater,
} from './parts/firmwareUpdater-actions.js';

export class FirmwareUpdaterModalController {
  constructor() {
    Object.assign(this, new FirmwareUpdaterState());
    Object.assign(this, {
      bridge,
      populatePortSelects: () => populatePortSelects(this),
      syncSelectedPortsToBackend: () => syncSelectedPortsToBackend(this),
      requestPorts: () => requestPorts(this),
      triggerVersionCheck: (silent) => triggerVersionCheck(this, silent),
      startSystemInstall: (installDumpPatch) => startSystemInstall(this, installDumpPatch),
      startFlashRead: () => startFlashRead(this),
      setLcd: (line1, line2) => setLcd(this, line1, line2),
      setStateBadge: (text, color, bg) => setStateBadge(this, text, color, bg),
      setStageText: (text) => setStageText(this, text),
      log: (msg) => log(this, msg),
      refreshControls: () => refreshControls(this),
      startAutoPoll: () => startAutoPoll(this),
      stopAutoPoll: () => stopAutoPoll(this),
      open: () => openFirmwareUpdater(this),
      close: () => closeFirmwareUpdater(this),
    });
  }

  init() {
    document.getElementById('firmware-updater-modal')?.remove();
    this.shell = createModalDialog({
      id: 'firmware-updater-modal',
      badge: 'IPL v1.07',
      title: 'KORG MS2000 / MS2000R — FIRMWARE UPDATER',
      subtitle: 'Official System OS v1.07 (x811v107.sys) & 1 MB Flash Backup',
      className: 'ms2k-ipl-dialog',
      width: 'min(860px, 95vw)',
      maxHeight: '90vh',
      closeOnEsc: true,
      backdropClose: true,
      closeLabel: 'Close (Esc)',
      onClose: () => this.stopAutoPoll(),
    });
    this.modal = this.shell.dialog;
    this.shell.dialog.addEventListener('cancel', (e) => {
      if (this.busy) e.preventDefault();
    });

    renderFirmwareUpdater(this);
    bindDomEvents(this);
    bindBridgeEvents(this);
  }

  open() {
    openFirmwareUpdater(this);
  }

  close() {
    closeFirmwareUpdater(this);
  }
}

export const firmwareUpdaterModal = new FirmwareUpdaterModalController();
