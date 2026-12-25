// WebUI/src/app/hardwarePages.js — Apertura de páginas de hardware (part of app.js).
// < 110 L. Depende de ctx: paramStore, currentTheme, lcdProgrammer, slideDrawer,
// renderCommonDrawer, renderVoiceDrawer, renderPitchDrawer, renderOsc1Drawer,
// renderOsc2Drawer, renderMixerDrawer, renderVocoderConfigDrawer, renderFilterMainDrawer,
// renderFilterModDrawer, renderAmpMainDrawer, renderEg1Drawer, renderEg2Drawer,
// renderLfo1Drawer, renderLfo2Drawer, renderModMatrixDrawer, renderVocoderBandsDrawer,
// renderModSeqDrawer, renderModFxDrawer, renderDelayFxDrawer, renderEqDrawer,
// renderArpDrawer, renderUtilityDrawer, refreshMs2kBottomStrip, activeModSeqTrack,
// ms2kStripSeqMode.

export function openMs2kHardwarePage(padNum, ctx) {
  const k = Math.max(1, Math.min(16, Number(padNum) || 1));
  const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
  const isMicrokorg = (ctx.paramStore.get('synthMode') === 1) || (ctx.currentTheme() === 'microkorg');

  if (ctx.lcdProgrammer()) {
    ctx.lcdProgrammer().jumpToEditPage(k);
  }

  switch (k) {
    case 1:
      ctx.slideDrawer.open({ title: 'PAGE 01: COMMON (TIMBRE MODE & SCALE)', badge: '1 COMMON', sectionId: 'common', render: ctx.renderCommonDrawer });
      break;
    case 2:
      ctx.slideDrawer.open({ title: 'PAGE 02: VOICE ASSIGN & UNISON', badge: '2 VOICE', sectionId: 'voice', render: ctx.renderVoiceDrawer });
      break;
    case 3:
      ctx.slideDrawer.open({ title: 'PAGE 03: PITCH, PORTAMENTO & SCALE', badge: '3 PITCH', sectionId: 'pitch', render: ctx.renderPitchDrawer });
      break;
    case 4:
      ctx.slideDrawer.open({ title: 'PAGE 04: OSCILLATOR 1 (VA & DWGS)', badge: '4 OSC 1', sectionId: 'osc1', render: ctx.renderOsc1Drawer });
      break;
    case 5:
      if (isVocoder) {
        ctx.slideDrawer.open({ title: 'PAGE 05: VOCODER [AUDIO IN 2] & CARRIER', badge: '5 [AUDIO IN 2]', sectionId: 'vocoder-cfg', render: ctx.renderVocoderConfigDrawer });
      } else if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'osc2') {
        ctx.slideDrawer.open({ title: 'PAGE 05B: AUDIO MIXER (OSC 1 / OSC 2 / NOISE)', badge: '5B MIXER', sectionId: 'mixer', render: ctx.renderMixerDrawer });
      } else {
        ctx.slideDrawer.open({ title: 'PAGE 05: OSCILLATOR 2 & MODULATION', badge: '5 OSC 2', sectionId: 'osc2', render: ctx.renderOsc2Drawer });
      }
      break;
    case 6:
      if (isVocoder) {
        ctx.slideDrawer.open({ title: 'PAGE 06: VOCODER FORMANT & FILTER', badge: '6 [FILTER]', sectionId: 'vocoder-cfg', render: ctx.renderVocoderConfigDrawer });
      } else if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'filter-main') {
        ctx.slideDrawer.open({ title: 'PAGE 06B: FILTER MODULATION & KEY TRACK', badge: '6B FILTER MOD', sectionId: 'filter-mod', render: ctx.renderFilterModDrawer });
      } else {
        ctx.slideDrawer.open({ title: 'PAGE 06A: MULTIMODE FILTER & RESONANCE', badge: '6A FILTER', sectionId: 'filter-main', render: ctx.renderFilterMainDrawer });
      }
      break;
    case 7:
      ctx.slideDrawer.open({ title: 'PAGE 07: MAIN AMPLIFIER (VCA)', badge: '7 AMP', sectionId: 'amp-main', render: ctx.renderAmpMainDrawer });
      break;
    case 8:
      if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'eg1') {
        ctx.slideDrawer.open({ title: 'PAGE 08B: ENVELOPE 2 (AMPLITUDE EG2)', badge: '8B EG 2', sectionId: 'eg2', render: ctx.renderEg2Drawer });
      } else {
        ctx.slideDrawer.open({ title: 'PAGE 08A: ENVELOPE 1 (FILTER EG1)', badge: '8A EG 1', sectionId: 'eg1', render: ctx.renderEg1Drawer });
      }
      break;
    case 9:
      if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'lfo1') {
        ctx.slideDrawer.open({ title: 'PAGE 09B: LOW FREQUENCY OSCILLATOR 2 (LFO 2)', badge: '9B LFO 2', sectionId: 'lfo2', render: ctx.renderLfo2Drawer });
      } else {
        ctx.slideDrawer.open({ title: 'PAGE 09A: LOW FREQUENCY OSCILLATOR 1 (LFO 1)', badge: '9A LFO 1', sectionId: 'lfo1', render: ctx.renderLfo1Drawer });
      }
      break;
    case 10:
      if (isVocoder) {
        ctx.ms2kStripSeqMode = 1;
        ctx.slideDrawer.open({
          title: isMicrokorg ? 'PAGE 10: VOCODER [CH LEVEL] (8 CHANNELS)' : 'PAGE 10: VOCODER [CH LEVEL] (16 BANDS)',
          badge: '10 [CH LEVEL]',
          sectionId: 'vocoder-bands',
          render: ctx.renderVocoderBandsDrawer
        });
      } else {
        ctx.slideDrawer.open({ title: 'PAGE 10: VIRTUAL PATCH MATRIX (4 SLOTS)', badge: '10 PATCH', sectionId: 'modmatrix', render: ctx.renderModMatrixDrawer });
      }
      break;
    case 11:
      if (isVocoder) {
        ctx.ms2kStripSeqMode = 2;
        ctx.slideDrawer.open({
          title: 'PAGE 11: VOCODER [CH PAN] & BAND LEVELS',
          badge: '11 [CH PAN]',
          sectionId: 'vocoder-bands',
          render: ctx.renderVocoderBandsDrawer
        });
      } else {
        if (ctx.ms2kStripSeqMode === 0) ctx.ms2kStripSeqMode = ctx.activeModSeqTrack || 1;
        ctx.slideDrawer.open({ title: 'PAGE 11: MODULATION SEQUENCER (3x16)', badge: '11 SEQ', sectionId: 'modseq', render: ctx.renderModSeqDrawer });
      }
      break;
    case 12:
      ctx.slideDrawer.open({ title: 'PAGE 12: MODULATION FX (CHORUS / ENSEMBLE / PHASER)', badge: '12 MOD FX', sectionId: 'modfx', render: ctx.renderModFxDrawer });
      break;
    case 13:
      ctx.slideDrawer.open({ title: 'PAGE 13: STEREO DELAY FX', badge: '13 DELAY FX', sectionId: 'delayfx', render: ctx.renderDelayFxDrawer });
      break;
    case 14:
      ctx.slideDrawer.open({ title: 'PAGE 14: MASTER EQUALIZER (2 BANDS)', badge: '14 EQ', sectionId: 'eq', render: ctx.renderEqDrawer });
      break;
    case 15:
      ctx.slideDrawer.open({ title: 'PAGE 15: PROGRAMMABLE ARPEGGIATOR', badge: '15 ARPEGGIO', sectionId: 'arp', render: ctx.renderArpDrawer });
      break;
    case 16:
      ctx.slideDrawer.open({ title: 'PAGE 16: UTILITY, TIMBRE COPY & SYSEX', badge: '16 UTILITY', sectionId: 'utility', render: ctx.renderUtilityDrawer });
      break;
  }

  ctx.refreshMs2kBottomStrip();
}

export function getActiveSectionPadNumber(ctx) {
  if (!ctx.slideDrawer?.isOpenState || !ctx.slideDrawer.activeSection) {
    if (ctx.lcdProgrammer()?.isEditMode) {
      return (ctx.lcdProgrammer().currentPageIndex % 16) + 1;
    }
    return 0;
  }
  const map = {
    common: 1,
    voice: 2,
    pitch: 3,
    osc1: 4,
    osc2: 5,
    mixer: 5,
    'vocoder-cfg': 5,
    'filter-main': 6,
    'filter-mod': 6,
    'amp-main': 7,
    eg1: 8,
    eg2: 8,
    lfo1: 9,
    lfo2: 9,
    modmatrix: 10,
    'vocoder-bands': (ctx.ms2kStripSeqMode === 2 ? 11 : 10),
    modseq: 11,
    modfx: 12,
    delayfx: 13,
    eq: 14,
    arp: 15,
    global: 16,
    utility: 16
  };
  return map[ctx.slideDrawer.activeSection] || 0;
}
