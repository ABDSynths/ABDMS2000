// WebUI/src/app/themeAudio.js — Theme + audio setup (part of app.js).
// < 185 L. Depende de ctx: themeSwitcher, paramStore, bridge, currentTheme, MS2000_THEMES,
// synthModeIndexOf, themeIdOfSynthMode, ThemeSwitcher, applyThemeEffects, bankManagerModal,
// devLog, slideDrawer, lcdProgrammer, refreshAllDashboardCards, buildEngineProfileNotice,
// setGlobalMidiChannel, globalMidiChannel, renderVocoderBandsDrawer, renderModSeqDrawer,
// renderArpDrawer, renderOsc1Drawer, renderVoiceDrawer, isAudioActive.

export function currentTheme(ctx) {
  return ctx.themeSwitcher?.value ?? 'ms2000';
}

export function setupAudioInitButton(ctx) {
  const btn = document.getElementById('btn-audio-init');
  if (!btn) return;

  const updateVisibility = () => {
    if (ctx.bridge.isWebView) {
      btn.style.display = 'none';
    } else {
      btn.style.display = 'inline-flex';
    }
  };

  updateVisibility();
  window.addEventListener('DOMContentLoaded', updateVisibility);
  setTimeout(updateVisibility, 100);
  setTimeout(updateVisibility, 500);
  setTimeout(updateVisibility, 1500);

  btn.addEventListener('click', async () => {
    const success = await ctx.bridge.initWebAudio();
    if (success) {
      ctx.isAudioActive = true;
      btn.classList.add('active');
      const text = btn.querySelector('.audio-text');
      if (text) text.textContent = 'AUDIO RUNNING';

      if (ctx.paramStore && ctx.paramStore.values) {
        for (const [k, v] of ctx.paramStore.values.entries()) {
          ctx.bridge.setParam(k, v);
        }
      }
    }
  });
}

export function setupThemeSelector(ctx) {
  const host = document.getElementById('mode-selector');
  if (!host) return;
  host.innerHTML = '';

  ctx.themeSwitcher = new ctx.ThemeSwitcher(host, {
    themes: ctx.MS2000_THEMES,
    variant: 'select',
    onChange: (mode, modeIdx) => ctx.applyThemeEffects(ctx, mode, modeIdx),
  });

  ctx.paramStore.onChange('synthMode', (modeIdx) => {
    const targetThemeId = ctx.themeIdOfSynthMode(modeIdx);
    if (ctx.themeSwitcher && ctx.themeSwitcher.value !== targetThemeId) {
      ctx.themeSwitcher.setValue(targetThemeId, { fromUser: false });
      ctx.bankManagerModal?.setTheme(targetThemeId);
      ctx.devLog('[Sync Theme from synthMode]:', targetThemeId, 'modeIdx:', modeIdx);
    }
    if (modeIdx === 1) {
      ctx.paramStore.set('modSeqOn', 0);
      ctx.bridge.setParam('modSeqOn', 0);
    }
    if (ctx.slideDrawer?.isOpenState && ctx.slideDrawer?.activeSection === 'vocoder-bands') {
      const isMk = (targetThemeId === 'microkorg');
      if (ctx.slideDrawer.titleElem) {
        ctx.slideDrawer.titleElem.textContent = isMk ? 'VOCODER: 8-CHANNEL LEVELS (microKORG)' : 'VOCODER: 16-BAND LEVELS (MS2000)';
      }
      if (ctx.slideDrawer.badgeElem) {
        ctx.slideDrawer.badgeElem.textContent = isMk ? '8 CHANNELS' : '16 BANDS';
      }
      ctx.renderVocoderBandsDrawer(ctx.slideDrawer.contentElem);
    }
    if (ctx.slideDrawer?.isOpenState && ctx.slideDrawer?.activeSection === 'modseq') {
      ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
    }
    if (ctx.slideDrawer?.isOpenState && ctx.slideDrawer?.activeSection === 'arp') {
      ctx.renderArpDrawer(ctx.slideDrawer.contentElem);
    }
    if (ctx.slideDrawer?.isOpenState && ctx.slideDrawer?.activeSection === 'osc1') {
      ctx.renderOsc1Drawer(ctx.slideDrawer.contentElem);
    }
    if (ctx.slideDrawer?.isOpenState && ctx.slideDrawer?.activeSection === 'voice') {
      ctx.renderVoiceDrawer(ctx.slideDrawer.contentElem);
    }
    ctx.refreshAllDashboardCards(ctx);
  });
}

export function applyThemeEffects(ctx, mode, modeIdx = ctx.synthModeIndexOf(mode)) {
  ctx.paramStore.set('synthMode', modeIdx);
  ctx.bridge.setParam('synthMode', modeIdx);

  if (modeIdx !== 2) {
    const dwgs1 = ctx.paramStore.get('osc1DwgsWave') || 0;
    if (dwgs1 > 63) {
      ctx.paramStore.set('osc1DwgsWave', 63);
      ctx.bridge.setParam('osc1DwgsWave', 63);
    }
    const dwgs2 = ctx.paramStore.get('t2Osc1DwgsWave') || 0;
    if (dwgs2 > 63) {
      ctx.paramStore.set('t2Osc1DwgsWave', 63);
      ctx.bridge.setParam('t2Osc1DwgsWave', 63);
    }
  }

  if (modeIdx === 1) {
    ctx.paramStore.set('modSeqOn', 0);
    ctx.bridge.setParam('modSeqOn', 0);
    if (ctx.PARAM_LOOKUP.t2ModSeqOn) {
      ctx.paramStore.set('t2ModSeqOn', 0);
      ctx.bridge.setParam('t2ModSeqOn', 0);
    }
    for (let ch = 0; ch < 8; ch++) {
      const bOdd = ch * 2 + 1;
      const bEven = ch * 2 + 2;
      const lvl = ctx.paramStore.get(`vocoderBandLevel${bOdd}`) ?? 100;
      ctx.paramStore.set(`vocoderBandLevel${bEven}`, lvl);
      ctx.bridge.setParam(`vocoderBandLevel${bEven}`, lvl);
    }
  }

  ctx.bankManagerModal?.setTheme(mode);
  ctx.devLog('[Synth Mode & Profile Switch]:', mode, 'modeIdx:', modeIdx);

  if (ctx.slideDrawer?.isOpenState) {
    if (ctx.slideDrawer.activeSection === 'vocoder-bands') {
      const isMk = (modeIdx === 1);
      if (ctx.slideDrawer.titleElem) {
        ctx.slideDrawer.titleElem.textContent = isMk ? 'VOCODER: 8-CHANNEL LEVELS (microKORG)' : 'VOCODER: 16-BAND LEVELS (MS2000)';
      }
      if (ctx.slideDrawer.badgeElem) {
        ctx.slideDrawer.badgeElem.textContent = isMk ? '8 CHANNELS' : '16 BANDS';
      }
      ctx.renderVocoderBandsDrawer(ctx.slideDrawer.contentElem);
    } else if (ctx.slideDrawer.activeSection === 'arp') {
      ctx.renderArpDrawer(ctx.slideDrawer.contentElem);
    } else if (ctx.slideDrawer.activeSection === 'modseq') {
      ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
    } else if (ctx.slideDrawer.activeSection === 'osc1') {
      ctx.renderOsc1Drawer(ctx.slideDrawer.contentElem);
    } else if (ctx.slideDrawer.activeSection === 'voice') {
      ctx.renderVoiceDrawer(ctx.slideDrawer.contentElem);
    }
  }

  ctx.refreshAllDashboardCards(ctx);

  if (ctx.lcdProgrammer) {
    const notice = ctx.buildEngineProfileNotice({ modeIndex: modeIdx });
    ctx.lcdProgrammer.flashNotice(notice.line1, notice.line2);
  }
}

export { updateModeMenuState, setGlobalMidiChannel } from './themeAudio-midi.js';
