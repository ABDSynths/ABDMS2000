// WebUI/src/app/aboutModal.js — About modal + SysEx events (part of app.js).
// < 110 L. Depende de ctx: aboutDialogInstance, createAboutDialog, BUILD_INFO, bridge,
// setupSysExEvents, lcdProgrammer, devLog.

export function setupAboutModal(ctx) {
  ctx.aboutDialogInstance = ctx.createAboutDialog({
    id: 'about-modal',
    appName: 'ABDMS2000',
    subtitle: 'Virtual Analog / DWGS Synthesizer Emulator',
    description: 'Tri-Mode PolyBLEP VA + DWGS 64 Waves + 16-Band Vocoder.',
    version: ctx.BUILD_INFO.version,
    buildNumber: ctx.BUILD_INFO.buildNumber,
    repo: 'ABDSynths/ABDMS2000',
    manualUrl: 'https://github.com/ABDSynths/ABDMS2000#readme',
    getJuceBackend: () => (ctx.bridge.isWebView ? {
      openBrowserUrl: (url) => ctx.bridge.send('openBrowserUrl', { url }),
      checkForUpdates: () => ctx.bridge.send('checkForUpdates', {}),
      getUpdateStatus: () => ctx.bridge.send('getUpdateStatus', {}),
      addEventListener: (ev, cb) => ctx.bridge.on(ev, cb),
    } : null)
  });

  ctx.setupSysExEvents(ctx);
}

export function openAboutModal(ctx) {
  ctx.aboutDialogInstance?.open();
}

export function closeAboutModal(ctx) {
  ctx.aboutDialogInstance?.close();
}
