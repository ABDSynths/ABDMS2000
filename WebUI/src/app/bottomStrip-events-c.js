// WebUI/src/app/bottomStrip-events-c.js — Bottom strip pad events, parte C (part of app.js).
// < 110 L. Depende de ctx: paramStore, bridge, slideDrawer, lcdProgrammer,
// renderVocoderBandsDrawer, renderModSeqDrawer, buildMs2kBandLevelNotice,
// buildMs2kBandPanNotice, buildMs2kStepValueNotice, buildMs2kPadLatchNotice,
// buildMs2kPadNoteNotice, buildMs2kSeqLengthNotice, formatPadMidiNote,
// tParam, ms2kStripSeqMode, ms2kPadKbdMode, ms2kVocoderBandPans,
// ms2kVocoderSavedLevels, ms2kLatchedPadNotes, ms2kActivePadNotes,
// ms2kStepChaserIdx, ms2kStepChaserRunning, ms2kStepChaserTimer,
// refreshMs2kBottomStrip, openMs2kHardwarePage.

export function setupBottomStripPadDblClickWheel(ctx, stripEl) {
  const applyPadValueDelta = (k, newVal) => {
    const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
    if (isVocoder) {
      if (ctx.ms2kStripSeqMode === 1) {
        const clamped = Math.max(0, Math.min(127, Math.round(newVal)));
        const pid = `vocoderBandLevel${k}`;
        ctx.paramStore.set(pid, clamped);
        ctx.bridge.setParam(pid, clamped);
        if (clamped > 0) ctx.ms2kVocoderSavedLevels[k - 1] = clamped;
        if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'vocoder-bands') {
          ctx.renderVocoderBandsDrawer(ctx.slideDrawer.contentElem);
        }
        const levelNotice = ctx.buildMs2kBandLevelNotice({ padNumber: k, level: clamped });
        ctx.lcdProgrammer()?.flashMessage(levelNotice.line1, levelNotice.line2, 900);
      } else if (ctx.ms2kStripSeqMode === 2) {
        const clamped = Math.max(-63, Math.min(63, Math.round(newVal)));
        ctx.ms2kVocoderBandPans[k - 1] = clamped;
        const pid = `vocoderBandPan${k}`;
        ctx.paramStore.set(pid, clamped);
        ctx.bridge.setParam(pid, clamped);
        const panNotice = ctx.buildMs2kBandPanNotice({ padNumber: k, pan: clamped });
        ctx.lcdProgrammer()?.flashMessage(panNotice.line1, panNotice.line2, 900);
      }
    } else {
      const clamped = Math.max(-63, Math.min(63, Math.round(newVal)));
      const stepId = ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`);
      ctx.paramStore.set(stepId, clamped);
      ctx.bridge.setParam(stepId, clamped);
      if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
        ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
      }
      const stepNotice = ctx.buildMs2kStepValueNotice({
        stripSeqMode: ctx.ms2kStripSeqMode,
        padNumber: k,
        value: clamped
      });
      ctx.lcdProgrammer()?.flashMessage(stepNotice.line1, stepNotice.line2, 900);
    }
    ctx.refreshMs2kBottomStrip();
  };

  for (let k = 1; k <= 16; k++) {
    const padBtn = document.getElementById(`ms2k-pad-${k}`);
    if (!padBtn) continue;

    padBtn.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (ctx.ms2kPadKbdMode) return;
      if (ctx.ms2kStripSeqMode > 0) {
        const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
        const resetVal = (isVocoder && ctx.ms2kStripSeqMode === 1) ? 127 : 0;
        applyPadValueDelta(k, resetVal);
      } else {
        ctx.openMs2kHardwarePage(k);
      }
    });

    padBtn.addEventListener('wheel', (e) => {
      if (ctx.ms2kPadKbdMode || ctx.ms2kStripSeqMode === 0) return;
      e.preventDefault();
      const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
      const curVal = isVocoder
        ? (ctx.ms2kStripSeqMode === 1
            ? Math.round(ctx.paramStore.get(`vocoderBandLevel${k}`) ?? 127)
            : Math.round(ctx.ms2kVocoderBandPans[k - 1] || 0))
        : Math.round(ctx.paramStore.get(ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`)) || 0);
      const step = e.shiftKey ? 4 : 1;
      const delta = e.deltaY < 0 ? step : -step;
      applyPadValueDelta(k, curVal + delta);
    }, { passive: false });
  }

  // Step Chaser Animation when Mod Sequencer or Arpeggiator is active
  if (ctx.ms2kStepChaserTimer) clearInterval(ctx.ms2kStepChaserTimer);
  ctx.ms2kStepChaserTimer = setInterval(() => {
    const seqOn = (ctx.paramStore.get('modSeqOn') || 0) > 0.5;
    const arpOn = (ctx.paramStore.get('arpOn') || 0) > 0.5;
    if (!seqOn && !arpOn) {
      if (ctx.ms2kStepChaserRunning) {
        ctx.ms2kStepChaserRunning = false;
        ctx.ms2kStepChaserIdx = 0;
        ctx.refreshMs2kBottomStrip();
      }
      return;
    }
    ctx.ms2kStepChaserRunning = true;
    const lastStep = Math.max(1, Math.min(16, Math.round(ctx.paramStore.get(ctx.tParam('seqLastStep')) || 16)));
    const dir = Math.round(ctx.paramStore.get('modSeqType') || 0);
    if (dir === 1) {
      ctx.ms2kStepChaserIdx = (ctx.ms2kStepChaserIdx - 1 + lastStep) % lastStep;
    } else if (dir === 3) {
      ctx.ms2kStepChaserIdx = Math.floor(Math.random() * lastStep);
    } else {
      ctx.ms2kStepChaserIdx = (ctx.ms2kStepChaserIdx + 1) % lastStep;
    }
    ctx.refreshMs2kBottomStrip();
  }, 160);
}
