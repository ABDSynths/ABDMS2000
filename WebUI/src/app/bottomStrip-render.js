// WebUI/src/app/bottomStrip-render.js — Render del bottom strip (part of app.js).
// < 191 L. Depende de ctx: paramStore, tParam, activeTimbre, lcdProgrammer, slideDrawer,
// getMs2kModeReadout, formatPadMidiNote, ms2kStripSeqMode, ms2kPadKbdMode,
// ms2kPadOctaveShift, ms2kLatchedPadNotes, ms2kActivePadNotes, ms2kVocoderBandPans,
// ms2kVocoderSavedLevels, ms2kStepChaserIdx, renderVocoderBandsDrawer, renderModSeqDrawer.

export function refreshMs2kBottomStrip(ctx) {
  const stripEl = document.getElementById('ms2k-bottom-strip');
  if (!stripEl) return;

  const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
  const isValueEdit = !ctx.ms2kPadKbdMode && ctx.ms2kStripSeqMode > 0;
  stripEl.classList.toggle('is-vocoder-mode', isVocoder);
  stripEl.classList.toggle('is-value-edit-mode', isValueEdit);
  stripEl.classList.toggle('is-pad-kbd-mode', ctx.ms2kPadKbdMode);

  // 1. Update SEQ EDIT [CH PARAM] LEDs (1..3)
  const seqSelectBtn = document.getElementById('btn-ms2k-seq-edit');
  if (seqSelectBtn) {
    seqSelectBtn.classList.toggle('is-active', !ctx.ms2kPadKbdMode && ctx.ms2kStripSeqMode > 0);
  }
  for (let i = 1; i <= 3; i++) {
    const led = document.getElementById(`led-ms2k-seq-${i}`);
    const row = document.getElementById(`row-ms2k-seq-${i}`);
    const on = !ctx.ms2kPadKbdMode && ctx.ms2kStripSeqMode === i;
    if (led) led.classList.toggle('is-on', on);
    if (row) row.classList.toggle('is-active', on);
  }

  // 2. Update BANK / OCTAVE & KBD LEDs + Mode Readout Badge
  const kbdBtn = document.getElementById('btn-ms2k-pad-kbd');
  const kbdLed = document.getElementById('led-ms2k-pad-kbd');
  const downLed = document.getElementById('led-ms2k-bank-down');
  const upLed = document.getElementById('led-ms2k-bank-up');
  const modeBadge = document.getElementById('ms2k-strip-mode-badge');

  if (kbdBtn) kbdBtn.classList.toggle('is-active', ctx.ms2kPadKbdMode);

  // ENGINE shortcut buttons reflect the same parameter as COMMON page 01
  document.querySelectorAll('#ms2k-bottom-strip .ms2k-voice-btn').forEach((btn) => {
    const selected = (btn.dataset.voiceMode === '1') === isVocoder;
    btn.classList.toggle('is-active', selected);
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    btn.querySelector('.ms2k-led-dot')?.classList.toggle('is-on', selected);
  });
  if (kbdLed) {
    kbdLed.classList.toggle('is-on', ctx.ms2kPadKbdMode && ctx.ms2kLatchedPadNotes.size === 0);
    kbdLed.classList.toggle('is-amber', ctx.ms2kPadKbdMode && ctx.ms2kLatchedPadNotes.size > 0);
  }

  const bankIdx = ctx.lcdProgrammer() ? ctx.lcdProgrammer().getCurrentBankIndex() : 0;

  if (ctx.ms2kPadKbdMode) {
    if (downLed) {
      downLed.classList.toggle('is-on', ctx.ms2kPadOctaveShift === -1);
      downLed.classList.toggle('is-amber', ctx.ms2kPadOctaveShift <= -2);
    }
    if (upLed) {
      upLed.classList.toggle('is-on', ctx.ms2kPadOctaveShift === 1);
      upLed.classList.toggle('is-amber', ctx.ms2kPadOctaveShift >= 2);
    }
  } else {
    if (downLed) {
      downLed.classList.toggle('is-on', bankIdx < 4);
      downLed.classList.remove('is-amber');
    }
    if (upLed) {
      upLed.classList.toggle('is-on', bankIdx >= 4);
      upLed.classList.remove('is-amber');
    }
  }

  // Mode badge: same "MODE · IDENTITY" string the LCD notices print.
  if (modeBadge) {
    const nextBadge = ctx.getMs2kModeReadout().label;
    if (modeBadge.textContent !== nextBadge) modeBadge.textContent = nextBadge;
  }

  // 3. Update all 16 Pads
  const currentProgPad = ctx.lcdProgrammer() ? (((ctx.lcdProgrammer().currentProgramIndex - 1) % 16) + 1) : 1;
  const activeSectionPad = ctx.getActiveSectionPadNumber(ctx);
  const lastStep = Math.round(ctx.paramStore.get(ctx.tParam('seqLastStep')) || 16);
  const seqRunning = ((ctx.paramStore.get('modSeqOn') || 0) > 0.5) || ((ctx.paramStore.get('arpOn') || 0) > 0.5);

  for (let k = 1; k <= 16; k++) {
    const colEl = stripEl.querySelector(`.ms2k-pad-col[data-pad="${k}"]`);
    const btnEl = document.getElementById(`ms2k-pad-${k}`);
    const subValEl = document.getElementById(`ms2k-pad-val-${k}`);
    const barFillEl = document.getElementById(`ms2k-pad-bar-${k}`);
    if (!colEl || !btnEl) continue;

    let isLit = false;
    let isLatched = false;
    let isBeyondLast = false;
    let subText = '';
    let barWidthPct = 0;

    if (ctx.ms2kPadKbdMode) {
      const midiNote = 60 + ctx.ms2kPadOctaveShift * 12 + (k - 1);
      subText = ctx.formatPadMidiNote(midiNote);
      isLatched = ctx.ms2kLatchedPadNotes.has(midiNote);
      isLit = ctx.ms2kActivePadNotes.get(k) === midiNote || isLatched;
    } else if (ctx.ms2kStripSeqMode > 0) {
      if (isVocoder) {
        if (ctx.ms2kStripSeqMode === 1) {
          const lvl = Math.round(ctx.paramStore.get(`vocoderBandLevel${k}`) ?? 127);
          subText = `${lvl}`;
          barWidthPct = (lvl / 127) * 100;
          isLit = lvl > 0;
          isLatched = lvl === 0;
        } else {
          const pan = Math.round(ctx.ms2kVocoderBandPans[k - 1] || 0);
          subText = pan === 0 ? 'CNT' : (pan > 0 ? `R${pan}` : `L${Math.abs(pan)}`);
          barWidthPct = ((pan + 63) / 126) * 100;
          isLit = pan !== 0;
        }
      } else {
        const stepId = ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`);
        const stepVal = Math.round(ctx.paramStore.get(stepId) || 0);
        isBeyondLast = k > lastStep;
        subText = stepVal > 0 ? `+${stepVal}` : `${stepVal}`;
        barWidthPct = ((stepVal + 63) / 126) * 100;
        isLit = !isBeyondLast && stepVal !== 0;
      }
    } else if (ctx.lcdProgrammer()?.isEditMode || ctx.slideDrawer?.isOpenState) {
      isLit = (activeSectionPad === k);
      subText = isLit ? 'EDIT' : '';
    } else {
      isLit = (currentProgPad === k);
      const bankIdx2 = ctx.lcdProgrammer() ? ctx.lcdProgrammer().getCurrentBankIndex() : 0;
      const bankLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      subText = isLit ? `${bankLetters[bankIdx2] || 'A'}.${String(k).padStart(2, '0')}` : '';
    }

    const isChaserStep = seqRunning && (ctx.ms2kStepChaserIdx + 1 === k) && (k <= lastStep);

    colEl.classList.toggle('is-active', isLit);
    colEl.classList.toggle('is-editing-section', activeSectionPad === k);
    colEl.classList.toggle('is-beyond-last', isBeyondLast);
    colEl.classList.toggle('is-seq-step', isChaserStep);

    btnEl.classList.toggle('is-active', isLit);
    btnEl.classList.toggle('is-latched', isLatched);
    btnEl.classList.toggle('is-seq-step', isChaserStep);

    if (subValEl) subValEl.textContent = subText;
    if (barFillEl) barFillEl.style.width = `${Math.max(0, Math.min(100, barWidthPct))}%`;

    const lblBtn = colEl.querySelector('.ms2k-pad-label-btn');
    if (lblBtn) {
      ctx.cacheMs2kLabelBase(lblBtn);
      const synthLegendEl = lblBtn.querySelector('.ms2k-legend-synth');
      const vocLegendEl = lblBtn.querySelector('.ms2k-legend-voc');
      const activeLegendEl = isVocoder ? vocLegendEl : synthLegendEl;

      let modeLegend = '';
      if (ctx.ms2kPadKbdMode) {
        modeLegend = ctx.formatPadMidiNote(60 + ctx.ms2kPadOctaveShift * 12 + (k - 1));
      } else if (ctx.ms2kStripSeqMode > 0) {
        modeLegend = isVocoder
          ? `${ctx.ms2kStripSeqMode === 1 ? 'LEVEL' : 'PAN'} ${String(k).padStart(2, '0')}`
          : `STEP ${String(k).padStart(2, '0')}`;
      }

      [synthLegendEl, vocLegendEl].forEach((span) => {
        if (!span) return;
        const nextText = (span === activeLegendEl && modeLegend)
          ? modeLegend
          : (span.dataset.baseLegend ?? span.textContent);
        if (span.textContent !== nextText) span.textContent = nextText;
      });

      const isModeLegend = modeLegend !== '';
      if (lblBtn.disabled) lblBtn.disabled = false;
      lblBtn.classList.toggle('is-mode-legend', isModeLegend);
      const modeHint = ctx.ms2kPadKbdMode
        ? `KBD: pad plays ${modeLegend}`
        : (isVocoder
          ? `Vocoder ${ctx.ms2kStripSeqMode === 1 ? 'CH LEVEL' : 'CH PAN'}: channel ${k}`
          : `SEQ ${ctx.ms2kStripSeqMode}: step ${k}`);
      const nextTitle = isModeLegend
        ? `${modeHint} — click to open Page ${String(k).padStart(2, '0')}`
        : (lblBtn.dataset.baseTitle || '');
      if (lblBtn.getAttribute('title') !== nextTitle) lblBtn.setAttribute('title', nextTitle);
    }
  }
}
