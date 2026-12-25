// WebUI/src/app/bottomStrip-events-b.js — Bottom strip pad events, parte B (part of app.js).
// < 110 L. Depende de ctx: paramStore, bridge, slideDrawer, lcdProgrammer,
// diagnosticModal, firmwareUpdaterModal, bankManagerModal, getMs2kModeReadout,
// MS2K_LATCH_CLEARED_NOTICE, refreshMs2kBottomStrip, openMs2kHardwarePage,
// buildMs2kExitNotice, setActiveTimbre, activeModSeqTrack, ms2kStripSeqMode,
// ms2kPadKbdMode.

export function setupBottomStripLabelButtons(ctx, stripEl, flashStripModeNotice) {
  stripEl.querySelectorAll('.ms2k-pad-label-btn[data-pad-jump]').forEach((lblBtn) => {
    ctx.cacheMs2kLabelBase(lblBtn);
    lblBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const padNum = Number(lblBtn.dataset.padJump) || 1;
      const wasKbdMode = ctx.ms2kPadKbdMode;
      const leftSeqMode = ctx.ms2kStripSeqMode;
      const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
      if (wasKbdMode) {
        for (const [, note] of ctx.ms2kActivePadNotes) {
          if (!ctx.ms2kLatchedPadNotes.has(note)) ctx.bridge.noteOff(note, 0.0);
        }
        ctx.ms2kActivePadNotes.clear();
        ctx.ms2kPadKbdMode = false;
      }
      ctx.ms2kStripSeqMode = 0;
      ctx.openMs2kHardwarePage(padNum);
      ctx.refreshMs2kBottomStrip();
      if (wasKbdMode || leftSeqMode > 0) {
        const exitNotice = ctx.buildMs2kExitNotice({
          padKbdMode: wasKbdMode,
          stripSeqMode: leftSeqMode,
          isVocoder,
          pageNumber: padNum,
          pageName: lblBtn.querySelector('.ms2k-legend-synth')?.dataset.baseLegend || ''
        });
        ctx.lcdProgrammer()?.flashMessage(exitNotice.line1, exitNotice.line2, 1600);
      }
    });
  });
}

export function setupBottomStripPadPointerDown(ctx, stripEl, flashStripModeNotice) {
  for (let k = 1; k <= 16; k++) {
    const padBtn = document.getElementById(`ms2k-pad-${k}`);
    if (!padBtn) continue;

    padBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (ctx.ms2kPadKbdMode) {
        const midiNote = 60 + ctx.ms2kPadOctaveShift * 12 + (k - 1);
        ctx.bridge.initWebAudio();
        if (e.shiftKey) {
          if (ctx.ms2kLatchedPadNotes.has(midiNote)) {
            ctx.ms2kLatchedPadNotes.delete(midiNote);
            ctx.bridge.noteOff(midiNote, 0.0);
            const latchNotice = ctx.buildMs2kPadLatchNotice({
              padNumber: k,
              noteName: ctx.formatPadMidiNote(midiNote),
              latched: false
            });
            ctx.lcdProgrammer()?.flashMessage(latchNotice.line1, latchNotice.line2, 800);
          } else {
            ctx.ms2kLatchedPadNotes.add(midiNote);
            ctx.bridge.noteOn(midiNote, 0.85);
            const latchNotice = ctx.buildMs2kPadLatchNotice({
              padNumber: k,
              noteName: ctx.formatPadMidiNote(midiNote),
              latched: true
            });
            ctx.lcdProgrammer()?.flashMessage(latchNotice.line1, latchNotice.line2, 800);
          }
          ctx.refreshMs2kBottomStrip();
          return;
        }
        ctx.ms2kActivePadNotes.set(k, midiNote);
        ctx.bridge.noteOn(midiNote, 0.85);
        const noteNotice = ctx.buildMs2kPadNoteNotice({ noteName: ctx.formatPadMidiNote(midiNote), midiNote });
        ctx.lcdProgrammer()?.flashMessage(noteNotice.line1, noteNotice.line2, 700);
        ctx.refreshMs2kBottomStrip();
        const releasePadNote = () => {
          const heldNote = ctx.ms2kActivePadNotes.get(k);
          ctx.ms2kActivePadNotes.delete(k);
          if (heldNote !== undefined && !ctx.ms2kLatchedPadNotes.has(heldNote)) {
            ctx.bridge.noteOff(heldNote, 0.0);
          }
          ctx.refreshMs2kBottomStrip();
        };
        window.addEventListener('pointerup', releasePadNote, { once: true });
        window.addEventListener('pointercancel', releasePadNote, { once: true });
        return;
      }
      if (ctx.ms2kStripSeqMode > 0) {
        const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
        if (e.shiftKey) {
          if (isVocoder && ctx.ms2kStripSeqMode === 1) {
            const pid = `vocoderBandLevel${k}`;
            const cur = Math.round(ctx.paramStore.get(pid) ?? 127);
            const next = cur > 0 ? 0 : (ctx.ms2kVocoderSavedLevels[k - 1] || 127);
            ctx.bridge.setParam(pid, next);
            ctx.paramStore.set(pid, next);
            if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'vocoder-bands') {
              ctx.renderVocoderBandsDrawer(ctx.slideDrawer.contentElem);
            }
            const levelNotice = ctx.buildMs2kBandLevelNotice({ padNumber: k, level: next });
            ctx.lcdProgrammer()?.flashMessage(levelNotice.line1, levelNotice.line2, 900);
          } else if (!isVocoder) {
            const lastStepPid = ctx.tParam('seqLastStep');
            ctx.paramStore.set(lastStepPid, k);
            ctx.bridge.setParam(lastStepPid, k);
            if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
              ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
            }
            const lengthNotice = ctx.buildMs2kSeqLengthNotice({ steps: k });
            ctx.lcdProgrammer()?.flashMessage(lengthNotice.line1, lengthNotice.line2, 1000);
            ctx.refreshMs2kBottomStrip();
          }
          return;
        }
        const startY = e.clientY;
        const startVal = isVocoder
          ? (ctx.ms2kStripSeqMode === 1
              ? Math.round(ctx.paramStore.get(`vocoderBandLevel${k}`) ?? 127)
              : Math.round(ctx.ms2kVocoderBandPans[k - 1] || 0))
          : Math.round(ctx.paramStore.get(ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`)) || 0);
        let moved = false;
        const onMove = (moveEvt) => {
          const dy = startY - moveEvt.clientY;
          if (Math.abs(dy) > 2) moved = true;
          const delta = Math.round(dy * 0.85);
          ctx.paramStore.set(
            ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`),
            Math.max(-63, Math.min(63, Math.round(startVal + delta)))
          );
          ctx.bridge.setParam(
            ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`),
            Math.max(-63, Math.min(63, Math.round(startVal + delta)))
          );
          if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
            ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
          }
          ctx.refreshMs2kBottomStrip();
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          if (!moved) {
            ctx.paramStore.set(
              ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`),
              startVal
            );
            ctx.bridge.setParam(
              ctx.tParam(`seq${ctx.ms2kStripSeqMode}Step${k}`),
              startVal
            );
            if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
              ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
            }
            ctx.refreshMs2kBottomStrip();
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp, { once: true });
        return;
      }
      if (e.shiftKey || ctx.lcdProgrammer()?.isEditMode) {
        ctx.openMs2kHardwarePage(k);
      } else if (ctx.lcdProgrammer()) {
        const bankIdx = ctx.lcdProgrammer().getCurrentBankIndex();
        const targetIdx = bankIdx * 16 + (k - 1);
        ctx.lcdProgrammer().loadProgramIndex(targetIdx);
        ctx.refreshAllDashboardCards();
        ctx.refreshMs2kBottomStrip();
      }
    });
  }
}
