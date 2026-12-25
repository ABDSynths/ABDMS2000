// WebUI/src/app/dashboardRefresh-b.js — Dashboard refresh cards 6-8 (part of app.js).
// < 185 L. Depende de ctx: paramStore, tParam, activeTimbre, currentTheme, getWaveName,
// LFO1_WAVE_NAMES, LFO2_WAVE_NAMES, OSC1_WAVE_NAMES, OSC2_WAVE_NAMES, OSC2_MOD_NAMES,
// FILTER_TYPE_NAMES, VPATCH_SRC_NAMES, VPATCH_DST_NAMES, VOICE_ASSIGN_NAMES,
// TIMBRE_MODE_NAMES, refreshMs2kBottomStrip, slideDrawer, lcdProgrammer, devLog,
// updateArpCard.

export function refreshAllDashboardCards(ctx) {
  // Cards 1-5 handled by inline code in app.js via ctx object properties
  // Cards 6-8 below:
  refreshDashboardCardsPart2(ctx);
}

export function refreshDashboardCardsPart2(ctx) {
  const isMicrokorg = (ctx.paramStore.get('synthMode') === 1) || (ctx.currentTheme() === 'microkorg');

  // Card 6: SEQ & ARPEGGIATOR
  ctx.updateArpCard(ctx);
  const txtModSeq = document.getElementById('val-modseq-status');
  const badgeSeqArp = document.querySelector('#card-seq-arp .card-badge');
  const btnModSeq = document.getElementById('btn-edit-modseq');
  if (badgeSeqArp) badgeSeqArp.textContent = isMicrokorg ? 'ARPEGGIATOR' : '3x16 STEPS';
  if (btnModSeq) {
    btnModSeq.style.opacity = isMicrokorg ? '0.4' : '1';
    btnModSeq.title = isMicrokorg ? 'Modulation Sequencer is not available in microKORG hardware profile' : '';
  }
  if (txtModSeq) {
    if (isMicrokorg) {
      txtModSeq.textContent = 'N/A (microKORG)';
      txtModSeq.style.opacity = '0.6';
    } else {
      txtModSeq.style.opacity = '1';
      const seqOn = (ctx.paramStore.get('modSeqOn') || 0) > 0.5;
      if (!seqOn) {
        txtModSeq.textContent = 'OFF';
      } else {
        const dirs = ['Forward', 'Reverse', 'Bounce', 'Random'];
        const dir = dirs[ctx.paramStore.get('modSeqType') || 0] || 'Forward';
        const motion = ['Step', 'Smooth'][ctx.paramStore.get(ctx.tParam('seq1Motion')) || 0] || 'Step';
        const last = Math.round(ctx.paramStore.get(ctx.tParam('seqLastStep')) || 16);
        txtModSeq.textContent = `ON (${dir} / ${motion} / ${last} steps)`;
      }
    }
  }

  // Card 7: FX & EQUALIZER
  const txtModFx = document.getElementById('val-fx-mod');
  if (txtModFx) {
    const mOn = (ctx.paramStore.get('modFxOn') ?? 1) > 0.5;
    if (!mOn) {
      txtModFx.textContent = 'BYPASS';
    } else {
      const types = ['Chorus/Flanger', 'Ensemble', 'Phaser'];
      const t = types[ctx.paramStore.get('modFxType') || 0] || 'Chorus';
      const depth = Math.round(ctx.paramStore.get('modFxDepth') ?? 64);
      txtModFx.textContent = `${t} (Depth: ${depth})`;
    }
  }

  const txtDelay = document.getElementById('val-fx-delay');
  if (txtDelay) {
    const dOn = (ctx.paramStore.get('delayOn') ?? 1) > 0.5;
    if (!dOn) {
      txtDelay.textContent = 'BYPASS';
    } else {
      const types = ['Stereo', 'Cross (Ping-Pong)', 'L/R'];
      const t = types[ctx.paramStore.get('delayType') || 0] || 'Stereo';
      const time = Math.round(ctx.paramStore.get('delayTime') ?? 40);
      txtDelay.textContent = `${t} (Time: ${time})`;
    }
  }

  const txtEq = document.getElementById('val-fx-eq');
  if (txtEq) {
    const lg = ctx.paramStore.get('eqLowGain') ?? 64;
    const hg = ctx.paramStore.get('eqHighGain') ?? 64;
    const ldB = ((lg - 64) * (12 / 64)).toFixed(1);
    const hdB = ((hg - 64) * (12 / 64)).toFixed(1);
    txtEq.textContent = `Low ${ldB >= 0 ? '+' : ''}${ldB}dB / High ${hdB >= 0 ? '+' : ''}${hdB}dB`;
  }

  // Card 8: VOICE, PITCH & MASTER (Active Timbre)
  const synthModeVal = Math.round(ctx.paramStore.get('synthMode') || 0);
  const polyVoicesLabel = synthModeVal === 2 ? '16V' : '4V';
  const dynVoiceNames = ['Mono', `Poly (${polyVoicesLabel})`, `Unison (${polyVoicesLabel})`];
  const vMode = Math.round(ctx.paramStore.get(ctx.tParam('voiceMode')) ?? 1);
  const modeStr = dynVoiceNames[vMode] || `Poly (${polyVoicesLabel})`;
  const badgeVoice = document.getElementById('badge-voice-mode');
  const txtVoice = document.getElementById('val-voice-mode');
  if (badgeVoice) badgeVoice.textContent = modeStr.toUpperCase().split(' ')[0];
  if (txtVoice) txtVoice.textContent = `${modeStr} [${ctx.TIMBRE_MODE_NAMES[Math.round(ctx.paramStore.get('timbreMode') || 0)] || 'SINGLE'}]`;

  const uDetune = Math.round(ctx.paramStore.get(ctx.tParam('unisonDetune')) ?? 10);
  const pOn = (ctx.paramStore.get(ctx.tParam('portamentoOn')) || 0) > 0.5;
  const pTime = Math.round(ctx.paramStore.get(ctx.tParam('portamentoTime')) || 0);
  const txtUniGlide = document.getElementById('val-unison-glide');
  if (txtUniGlide) {
    txtUniGlide.textContent = `Detune: ${uDetune}c | Porta: ${pOn ? pTime : 'OFF'}`;
  }

  const mVol = ctx.paramStore.get('masterVolume') ?? 0.8;
  const txtMaster = document.getElementById('val-master-vol');
  if (txtMaster) txtMaster.textContent = `${Math.round(mVol * 100)}%`;

  ctx.updateModeMenuState(ctx);
  ctx.refreshMs2kBottomStrip();
}
