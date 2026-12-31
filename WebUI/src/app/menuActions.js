// WebUI/src/app/menuActions.js — Simple menu action handlers (part of app.js).
// < 120 L. Depende de ctx: devLog, bankManagerModal, firmwareUpdaterModal, paramStore,
// tParam, bridge, lcdProgrammer, buildVoiceAssignNotice, engineVoiceCount,
// buildWriteCompletedNotice, setGlobalMidiChannel, globalMidiChannel, themeSwitcher,
// applyThemeEffects, slideDrawer, refreshAllDashboardCards, toggleLiveSysExInspector,
// openAboutModal, openMidiConfigModal, triggerSysexFileInput, saveCurrentPatch, keyboardInstance.
import { handleMenuActionComplex } from './menuActions-b.js';

export function handleMenuAction(ctx, action) {
  ctx.devLog(`[Menu Action Triggered]: ${action}`);
  switch (action) {
    case 'open-bank-manager':
      ctx.bankManagerModal?.open();
      break;
    case 'open-firmware-updater':
      ctx.firmwareUpdaterModal?.open();
      break;
    case 'open-sysex':
      ctx.triggerSysexFileInput(ctx);
      break;
    case 'save-patch':
      ctx.saveCurrentPatch(ctx);
      break;
    case 'export-sysex':
      ctx.bridge.send('exportSysexProgram', {});
      break;
    case 'open-about':
      ctx.openAboutModal(ctx);
      break;
    case 'check-updates':
      ctx.openAboutModal(ctx);
      ctx.aboutDialogInstance?.checkForUpdates();
      break;
    case 'panic':
      ctx.bridge.allNotesOff();
      if (ctx.keyboardInstance) ctx.keyboardInstance.panic();
      break;
    case 'toggle-oscilloscope':
      ctx.oscilloscopeModal?.toggle();
      break;
    case 'toggle-virtual-keys':
      if (ctx.keyboardInstance) {
        ctx.keyboardInstance.toggleCollapse();
      }
      break;
    case 'toggle-sysex-inspector':
      ctx.toggleLiveSysExInspector(ctx);
      break;
    case 'undo': {
      const res = ctx.paramStore.undo?.(ctx.bridge);
      if (res?.ok) {
        ctx.refreshAllDashboardCards(ctx);
        if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
        if (ctx.lcdProgrammer) ctx.lcdProgrammer.flashMessage('UNDO', res.label || 'STEP RESTORED');
      }
      break;
    }
    case 'redo': {
      const res = ctx.paramStore.redo?.(ctx.bridge);
      if (res?.ok) {
        ctx.refreshAllDashboardCards(ctx);
        if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
        if (ctx.lcdProgrammer) ctx.lcdProgrammer.flashMessage('REDO', res.label || 'STEP APPLIED');
      }
      break;
    }
    case 'zoom-100':
      document.body.style.zoom = '100%';
      break;
    case 'zoom-125':
      document.body.style.zoom = '125%';
      break;
    case 'zoom-150':
      document.body.style.zoom = '150%';
      break;
    case 'midi-setup':
      ctx.openMidiConfigModal(ctx, 'devices');
      break;
    case 'midi-channel': {
      ctx.setGlobalMidiChannel(ctx, (ctx.globalMidiChannel % 16) + 1, true);
      break;
    }
    case 'open-manual':
      window.open('https://github.com/ABDSynths/ABDMS2000#readme', '_blank');
      break;
    case 'midi-cc-chart':
      ctx.openMidiConfigModal(ctx, 'cc-chart');
      break;
    default:
      if (!handleMenuActionComplex(ctx, action)) {
        ctx.devLog(`[Menu Action Unknown]: ${action}`);
      }
      break;
  }
}

export function saveCurrentPatch(ctx) {
  if (ctx.lcdProgrammer) {
    const notice = ctx.buildWriteCompletedNotice();
    ctx.lcdProgrammer.flashNotice(notice.line1, notice.line2);
  }
  ctx.bridge.send('exportSysexProgram', {});
  ctx.devLog('[Menu Action]: Save Patch - exporting current patch as .syx');
}

let lastSysexFileName = '';

export function triggerSysexFileInput(ctx) {
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.syx,.sysex,.mid,.midi';
  fileInput.style.display = 'none';

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.name === lastSysexFileName) return;
    lastSysexFileName = file.name;

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const arrayBuffer = loadEvt.target.result;
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Data = btoa(binary);
      ctx.bridge.send('importSysexBase64', { dataBase64: base64Data });
      ctx.devLog(`[SysEx Import Sent]: ${file.name} (${bytes.length} bytes)`);
    };
    reader.readAsArrayBuffer(file);
  };

  document.body.appendChild(fileInput);
  fileInput.click();
  setTimeout(() => fileInput.remove(), 1000);
}
