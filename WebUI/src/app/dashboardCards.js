// WebUI/src/app/dashboardCards.js — Dashboard card setup + constants (part of app.js).
// < 110 L. Depende de ctx: paramStore, tParam, currentTheme, getWaveName, slideDrawer,
// renderOsc1Drawer, renderOsc2Drawer, renderMixerDrawer, renderVocoderConfigDrawer,
// renderVocoderBandsDrawer, renderFilterMainDrawer, renderFilterModDrawer, renderAmpMainDrawer,
// renderEg1Drawer, renderEg2Drawer, renderLfo1Drawer, renderLfo2Drawer, renderModMatrixDrawer,
// renderArpDrawer, renderModSeqDrawer, renderModFxDrawer, renderDelayFxDrawer, renderEqDrawer,
// renderVoiceDrawer, renderPitchDrawer, renderGlobalMasterDrawer, refreshAllDashboardCards,
// devLog.

const FILTER_TYPE_NAMES = ['LPF 24dB', 'LPF 12dB', 'BPF 12dB', 'HPF 12dB'];
const VPATCH_SRC_NAMES = ['EG1', 'EG2', 'LFO1', 'LFO2', 'VEL', 'KBD', 'BEND', 'MOD'];
const VPATCH_DST_NAMES = ['Pitch', 'OSC2', 'Ctrl1', 'Noise', 'Cutoff', 'Amp', 'Pan', 'LFO2'];
const VOICE_ASSIGN_NAMES = ['Mono', 'Poly (4V)', 'Unison (4V)'];
const TIMBRE_MODE_NAMES = ['SINGLE', 'SPLIT', 'LAYER'];

export { FILTER_TYPE_NAMES, VPATCH_SRC_NAMES, VPATCH_DST_NAMES, VOICE_ASSIGN_NAMES, TIMBRE_MODE_NAMES };

export function setupDashboardCards(ctx) {
  // 1. OSCILLATORS & MIXER CARD BUTTONS
  document.getElementById('btn-edit-osc1')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'OSCILLATOR 1 (VA & DWGS / VOX)', badge: 'OSC 1', sectionId: 'osc1', render: ctx.renderOsc1Drawer });
  });
  document.getElementById('btn-edit-osc2')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'OSCILLATOR 2 & MODULATION', badge: 'OSC 2', sectionId: 'osc2', render: ctx.renderOsc2Drawer });
  });
  document.getElementById('btn-edit-mixer')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'AUDIO MIXER', badge: 'MIXER', sectionId: 'mixer', render: ctx.renderMixerDrawer });
  });

  // 2. VOCODER 16 BANDS CARD BUTTONS
  document.getElementById('btn-edit-vocoder-cfg')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'VOCODER: GLOBAL CONFIGURATION', badge: 'VOCODER', sectionId: 'vocoder-cfg', render: ctx.renderVocoderConfigDrawer });
  });
  document.getElementById('btn-edit-vocoder-bands')?.addEventListener('click', () => {
    const isMicrokorg = (ctx.paramStore.get('synthMode') === 1) || (ctx.currentTheme() === 'microkorg');
    ctx.slideDrawer.open({
      title: isMicrokorg ? 'VOCODER: 8-CHANNEL LEVELS (microKORG)' : 'VOCODER: 16-BAND LEVELS (MS2000)',
      badge: isMicrokorg ? '8 CHANNELS' : '16 BANDS',
      sectionId: 'vocoder-bands',
      render: ctx.renderVocoderBandsDrawer
    });
  });

  // 3. FILTER MULTIMODE CARD BUTTONS
  document.getElementById('btn-edit-filter-main')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MULTIMODE FILTER & RESONANCE', badge: 'FILTER', sectionId: 'filter-main', render: ctx.renderFilterMainDrawer });
  });
  document.getElementById('btn-edit-filter-mod')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'FILTER: MODULATION & KEY TRACK', badge: 'FILTER MOD', sectionId: 'filter-mod', render: ctx.renderFilterModDrawer });
  });

  // 4. AMP & ENVELOPES CARD BUTTONS
  document.getElementById('btn-edit-amp-main')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MAIN AMPLIFIER (VCA)', badge: 'AMP VCA', sectionId: 'amp-main', render: ctx.renderAmpMainDrawer });
  });
  document.getElementById('btn-edit-eg1')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'ENVELOPE 1: FILTER (EG1)', badge: 'EG 1', sectionId: 'eg1', render: ctx.renderEg1Drawer });
  });
  document.getElementById('btn-edit-eg2')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'ENVELOPE 2: AMPLITUDE (EG2)', badge: 'EG 2', sectionId: 'eg2', render: ctx.renderEg2Drawer });
  });

  // 5. LFOS & MOD MATRIX CARD BUTTONS
  document.getElementById('btn-edit-lfo1')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'LOW FREQUENCY OSCILLATOR 1 (LFO 1)', badge: 'LFO 1', sectionId: 'lfo1', render: ctx.renderLfo1Drawer });
  });
  document.getElementById('btn-edit-lfo2')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'LOW FREQUENCY OSCILLATOR 2 (LFO 2)', badge: 'LFO 2', sectionId: 'lfo2', render: ctx.renderLfo2Drawer });
  });
  document.getElementById('btn-edit-modmatrix')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MODULATION MATRIX (4 V-PATCH SLOTS)', badge: 'V-PATCH', sectionId: 'modmatrix', render: ctx.renderModMatrixDrawer });
  });

  // 6. SEQ & ARPEGGIATOR CARD BUTTONS
  document.getElementById('btn-edit-arp')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'PROGRAMMABLE ARPEGGIATOR', badge: 'ARP', sectionId: 'arp', render: ctx.renderArpDrawer });
  });
  document.getElementById('btn-edit-modseq')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MODULATION SEQUENCER (3x16)', badge: 'MOD SEQ', sectionId: 'modseq', render: ctx.renderModSeqDrawer });
  });

  // 7. FX & EQUALIZER CARD BUTTONS
  document.getElementById('btn-edit-modfx')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MODULATION FX (CHORUS/PHASER)', badge: 'MOD FX', sectionId: 'modfx', render: ctx.renderModFxDrawer });
  });
  document.getElementById('btn-edit-delayfx')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'STEREO DELAY FX', badge: 'DELAY', sectionId: 'delayfx', render: ctx.renderDelayFxDrawer });
  });
  document.getElementById('btn-edit-eq')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MASTER EQUALIZER (2 BANDS)', badge: 'EQ MASTER', sectionId: 'eq', render: ctx.renderEqDrawer });
  });

  // 8. VOICE, PITCH & MASTER CARD BUTTONS
  document.getElementById('btn-edit-voice')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'VOICE ASSIGN & UNISON', badge: 'VOICE', sectionId: 'voice', render: ctx.renderVoiceDrawer });
  });
  document.getElementById('btn-edit-pitch')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'PITCH BEND, GLIDE & SCALE', badge: 'PITCH', sectionId: 'pitch', render: ctx.renderPitchDrawer });
  });
  document.getElementById('btn-edit-global')?.addEventListener('click', () => {
    ctx.slideDrawer.open({ title: 'MASTER VOLUME & PEDALS', badge: 'MASTER', sectionId: 'global', render: ctx.renderGlobalMasterDrawer });
  });

  // UX2.3: Clicking anywhere on a dashboard card header or body opens its primary drawer
  document.querySelectorAll('.dashboard-card').forEach((card) => {
    const header = card.querySelector('.card-header');
    if (header) header.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, select')) return;
      const primaryBtn = card.querySelector('.card-actions-bar .card-action-btn');
      if (primaryBtn) primaryBtn.click();
    });
  });

  ctx.setupDashboardObservers(ctx);
  ctx.devLog('[Dashboard Workspace: All 8 Cards & 19 Sub-actions Mounted]');
}
