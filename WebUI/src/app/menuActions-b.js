// WebUI/src/app/menuActions-b.js — Complex menu action handlers (part of app.js).
// < 110 L. Depende de ctx: devLog, paramStore, tParam, bridge, lcdProgrammer,
// buildVoiceAssignNotice, engineVoiceCount, applyThemeEffects, themeSwitcher,
// slideDrawer, refreshAllDashboardCards, copyTimbre1To2, copyTimbre2To1, swapTimbres1And2,
// getTimbreParamPairs, openAboutModal, openMidiConfigModal.

export function handleMenuActionComplex(ctx, action) {
  switch (action) {
    case 'voice-mode-single':
      ctx.paramStore.set(ctx.tParam('voiceMode'), 0);
      ctx.bridge.setParam(ctx.tParam('voiceMode'), 0);
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.lcdProgrammer) {
        const notice = ctx.buildVoiceAssignNotice({ mode: 0 });
        ctx.lcdProgrammer.flashNotice(notice.line1, notice.line2);
      }
      ctx.devLog('[Voice Mode]: Single / Mono');
      return true;
    case 'voice-mode-poly':
      ctx.paramStore.set(ctx.tParam('voiceMode'), 1);
      ctx.bridge.setParam(ctx.tParam('voiceMode'), 1);
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.lcdProgrammer) {
        const notice = ctx.buildVoiceAssignNotice({ mode: 1, voiceCount: ctx.engineVoiceCount(ctx) });
        ctx.lcdProgrammer.flashNotice(notice.line1, notice.line2);
      }
      ctx.devLog('[Voice Mode]: Poly');
      return true;
    case 'voice-mode-unison':
      ctx.paramStore.set(ctx.tParam('voiceMode'), 2);
      ctx.bridge.setParam(ctx.tParam('voiceMode'), 2);
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.lcdProgrammer) {
        const notice = ctx.buildVoiceAssignNotice({ mode: 2, voiceCount: ctx.engineVoiceCount(ctx) });
        ctx.lcdProgrammer.flashNotice(notice.line1, notice.line2);
      }
      ctx.devLog('[Voice Mode]: Unison');
      return true;
    case 'mode-ms2000':
    case 'mode-microkorg':
    case 'mode-advanced':
    case 'skin-ms2000':
    case 'skin-microkorg':
    case 'skin-cyberpunk': {
      const themeId = action
        .replace('skin-', '')
        .replace('mode-', '')
        .replace('cyberpunk', 'advanced');
      if (ctx.themeSwitcher) {
        ctx.themeSwitcher.setValue(themeId);
      } else {
        ctx.applyThemeEffects(ctx, themeId);
      }
      return true;
    }
    case 'new-patch':
    case 'factory-reset':
      ctx.paramStore.generateInit(ctx.bridge);
      ctx.bridge.send('initPatch', {});
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
      {
        const lcdInit = document.getElementById('lcd-line-2');
        if (lcdInit) lcdInit.textContent = '[Init Synth]    ';
      }
      ctx.devLog('[Preset Reset to Default]');
      return true;
    case 'randomize-patch':
    case 'randomize':
      if (!ctx.bridge.isWebView) {
        ctx.paramStore.generateMusicalRandom(ctx.bridge);
      }
      ctx.bridge.send('randomizePatch', {});
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
      {
        const lcdRand = document.getElementById('lcd-line-2');
        if (lcdRand) lcdRand.textContent = '[Random Patch]  ';
      }
      ctx.devLog('[Musical Random Patch Generated]');
      return true;
    case 'copy-timbre':
      ctx.timbreClipboard = {};
      ctx.getTimbreParamPairs(ctx).forEach(([t1Id]) => {
        ctx.timbreClipboard[t1Id] = ctx.paramStore.get(t1Id);
      });
      {
        const lcdCopy = document.getElementById('lcd-line-2');
        if (lcdCopy) lcdCopy.textContent = '[Timbre 1 Copy] ';
      }
      ctx.devLog('[Timbre 1 Copied to Clipboard]');
      return true;
    case 'paste-timbre':
      if (ctx.timbreClipboard) {
        ctx.getTimbreParamPairs(ctx).forEach(([t1Id, t2Id]) => {
          if (Object.prototype.hasOwnProperty.call(ctx.timbreClipboard, t1Id)) {
            const v = ctx.timbreClipboard[t1Id];
            ctx.paramStore.set(t2Id, v);
            ctx.bridge.setParam(t2Id, v);
          }
        });
        const lcdPaste = document.getElementById('lcd-line-2');
        if (lcdPaste) lcdPaste.textContent = '[Paste -> T2]   ';
        ctx.devLog('[Timbre Pasted to Timbre 2]');
      }
      return true;
    case 'copy-timbre-1-to-2':
      ctx.copyTimbre1To2(ctx);
      return true;
    case 'copy-timbre-2-to-1':
      ctx.copyTimbre2To1(ctx);
      return true;
    case 'swap-timbres':
      ctx.swapTimbres1And2(ctx);
      return true;
  }
  return false;
}
