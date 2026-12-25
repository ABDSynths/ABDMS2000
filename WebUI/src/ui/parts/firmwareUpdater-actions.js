// WebUI/src/ui/parts/firmwareUpdater-actions.js — Firmware updater actions facade (part of firmwareUpdaterModal.js).
// Re-exports everything from the parts.
export {
  populatePortSelects,
  syncSelectedPortsToBackend,
  requestPorts,
} from './firmwareUpdater-actions-ports.js';
export {
  startSystemInstall,
  startFlashRead,
} from './firmwareUpdater-actions-install.js';
export {
  setLcd,
  setStateBadge,
  setStageText,
  log,
  refreshControls,
} from './firmwareUpdater-actions-display.js';
export {
  triggerVersionCheck,
  startAutoPoll,
  stopAutoPoll,
  openFirmwareUpdater,
  closeFirmwareUpdater,
} from './firmwareUpdater-actions-auto.js';
