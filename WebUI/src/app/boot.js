// WebUI/src/app/boot.js — Arranque de la aplicación (part of app.js).
// < 110 L. Depende de ctx: devLog, BUILD_INFO, mountFitStage, setupThemeSelector,
// setupNavbarMenus, setupAudioInitButton, setupDashboardCards, setupKeyboard,
// setupButtons, setupAboutModal, setupMidiConfigModal, setupKeyboardShortcuts,
// diagnosticModal, firmwareUpdaterModal, OscilloscopeModal, createMs2000BankManagerModal,
// LcdProgrammer, syncCatalogFromEngine, slideDrawer, setActiveTimbre,
// refreshAllDashboardCards, refreshMs2kBottomStrip, setGlobalMidiChannel,
// releaseAllPadLatchedNotes, ms2kStripPadKbdMode, setupMs2000BottomStrip, bridge,
// paramStore, lcdProgrammer, getMs2kModeState, buildMs2kModeNotice,
// MS2K_LATCH_CLEARED_NOTICE.

export function init(ctx) {
  document.addEventListener('DOMContentLoaded', () => {
    ctx.devLog(`[ABDMS2000 App Init] Version: ${ctx.BUILD_INFO.version} (Build ${ctx.BUILD_INFO.buildNumber})`);

    ctx.mountFitStage(document.getElementById('app'), { width: 1080, height: 680, onlyShrink: true });

    ctx.setupThemeSelector(ctx);
    ctx.setupNavbarMenus(ctx);
    ctx.setupAudioInitButton(ctx);
    ctx.setupDashboardCards(ctx);
    ctx.setupKeyboard(ctx);
    ctx.setupButtons(ctx);
    ctx.setupAboutModal(ctx);
    ctx.setupMidiConfigModal(ctx);
    ctx.setupKeyboardShortcuts(ctx);
    ctx.diagnosticModal.init();
    ctx.firmwareUpdaterModal.init();
    ctx.oscilloscopeModal = new ctx.OscilloscopeModal(ctx.bridge);

    ctx.slideDrawer.onTimbreChange = (t) => ctx.setActiveTimbre(ctx, t);

    ctx.bankManagerModal = ctx.createMs2000BankManagerModal({
      synthBridge: ctx.bridge,
      getPrograms: () => ctx.lcdProgrammer()?.programs || [],
      getSelectedIndex: () => Math.max(0, (ctx.lcdProgrammer()?.currentProgramIndex || 1) - 1),
      onSelectProgram: (idx) => ctx.lcdProgrammer()?.loadProgramIndex?.(idx),
    });

    document.getElementById('btn-open-bank-manager')?.addEventListener('click', () => {
      ctx.bankManagerModal?.toggle();
    });

    document.getElementById('btn-open-scope')?.addEventListener('click', () => {
      ctx.oscilloscopeModal?.toggle();
    });

    document.getElementById('diag-btn-open-full-scope')?.addEventListener('click', () => {
      ctx.oscilloscopeModal?.open();
    });

    ctx.syncCatalogFromEngine(ctx.bridge);

    const lcdProgrammerInstance = new ctx.LcdProgrammer(ctx.bridge, {
      onTimbreModeMutated: () => {
        ctx.refreshAllDashboardCards();
        ctx.refreshMs2kBottomStrip();
        if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
      },
      onStateSync: () => {
        ctx.refreshMs2kBottomStrip();
      },
      onExitButton: () => {
        if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.close();
        ctx.ms2kStripSeqMode = 0;
        if (ctx.ms2kStripPadKbdMode) {
          ctx.ms2kStripPadKbdMode = false;
          ctx.releaseAllPadLatchedNotes();
        }
        ctx.refreshAllDashboardCards();
        ctx.refreshMs2kBottomStrip();
      },
      onGlobalMidiChannelChanged: (ch) => ctx.setGlobalMidiChannel(ctx, ch, false)
    });
    ctx.lcdProgrammer = lcdProgrammerInstance;

    ctx.setupMs2000BottomStrip(ctx);

    ctx.bridge.on('syncAllParams', (data) => {
      if (data) {
        ctx.paramStore.syncAll(data);
        ctx.refreshAllDashboardCards();
        ctx.refreshMs2kBottomStrip();
        if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
        if (ctx.lcdProgrammer()) ctx.lcdProgrammer().updateDisplay();
        ctx.devLog('[ParamStore]: Synced all UI controls with APVTS state');
      }
    });

    window.__ABD_BRIDGE__ = ctx.bridge;
    ctx.bridge.send('requestFullState', {});
  });
}
