// WebUI/src/app/bottomStrip-events.js — Event listeners del bottom strip, parte A (part of app.js).
// < 110 L. Depende de ctx: paramStore, bridge, slideDrawer, lcdProgrammer,
// diagnosticModal, firmwareUpdaterModal, bankManagerModal, getMs2kModeReadout,
// MS2K_LATCH_CLEARED_NOTICE, refreshMs2kBottomStrip, renderModSeqDrawer,
// setActiveTimbre, activeModSeqTrack, ms2kStripSeqMode, ms2kPadKbdMode.

export function setupBottomStripEvents(ctx, stripEl, flashStripModeNotice) {
  setupBottomStripSeqEdit(ctx, stripEl, flashStripModeNotice);
  setupBottomStripLedRows(ctx, stripEl, flashStripModeNotice);
  setupBottomStripVoiceBtn(ctx, stripEl);
  setupBottomStripBankButtons(ctx, stripEl, flashStripModeNotice);
  setupBottomStripKbdButton(ctx, stripEl, flashStripModeNotice);
}

function setupBottomStripSeqEdit(ctx, stripEl, flashStripModeNotice) {
  document.getElementById('btn-ms2k-seq-edit')?.addEventListener('click', () => {
    ctx.ms2kPadKbdMode = false;
    const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
    if (isVocoder) {
      ctx.ms2kStripSeqMode = (ctx.ms2kStripSeqMode + 1) % 3;
    } else {
      ctx.ms2kStripSeqMode = (ctx.ms2kStripSeqMode + 1) % 4;
      if (ctx.ms2kStripSeqMode > 0) {
        ctx.activeModSeqTrack = ctx.ms2kStripSeqMode;
        if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
          ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
        }
      }
    }
    ctx.refreshMs2kBottomStrip();
    flashStripModeNotice();
  });
}

function setupBottomStripLedRows(ctx, stripEl, flashStripModeNotice) {
  for (let i = 1; i <= 3; i++) {
    document.getElementById(`row-ms2k-seq-${i}`)?.addEventListener('click', () => {
      ctx.ms2kPadKbdMode = false;
      const isVocoder = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5;
      if (isVocoder && i === 3) return;
      ctx.ms2kStripSeqMode = (ctx.ms2kStripSeqMode === i) ? 0 : i;
      if (!isVocoder && ctx.ms2kStripSeqMode > 0) {
        ctx.activeModSeqTrack = ctx.ms2kStripSeqMode;
        if (ctx.slideDrawer.isOpenState && ctx.slideDrawer.activeSection === 'modseq') {
          ctx.renderModSeqDrawer(ctx.slideDrawer.contentElem);
        }
      }
      ctx.refreshMs2kBottomStrip();
      flashStripModeNotice();
    });
  }
}

function setupBottomStripVoiceBtn(ctx, stripEl) {
  document.querySelectorAll('#ms2k-bottom-strip .ms2k-voice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const want = btn.dataset.voiceMode === '1' ? 1 : 0;
      const current = (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5 ? 1 : 0;
      if (want === current) return;
      ctx.paramStore.set('synthVocoderMode', want);
      ctx.bridge.setParam('synthVocoderMode', want);
      if (want === 1 && ctx.ms2kStripSeqMode === 3) ctx.ms2kStripSeqMode = 0;
      ctx.lcdProgrammer()?.updateSysExDisplay();
      ctx.lcdProgrammer()?.flashMessage('VOICE MODE', want === 1 ? '16-BAND VOCODER' : 'SYNTHESIZER');
      ctx.refreshAllDashboardCards();
    });
  });
}

function setupBottomStripBankButtons(ctx, stripEl, flashStripModeNotice) {
  document.getElementById('btn-ms2k-bank-down')?.addEventListener('click', () => {
    if (ctx.ms2kPadKbdMode) {
      ctx.ms2kPadOctaveShift = Math.max(-3, ctx.ms2kPadOctaveShift - 1);
      const notice = ctx.buildMs2kOctaveNotice({ octaveShift: ctx.ms2kPadOctaveShift });
      ctx.lcdProgrammer()?.flashMessage(notice.line1, notice.line2);
    } else if (ctx.lcdProgrammer()) {
      const nextBank = (ctx.lcdProgrammer().getCurrentBankIndex() + 7) % 8;
      ctx.lcdProgrammer().selectBank(nextBank);
    }
    ctx.refreshMs2kBottomStrip();
  });

  document.getElementById('btn-ms2k-bank-up')?.addEventListener('click', () => {
    if (ctx.ms2kPadKbdMode) {
      ctx.ms2kPadOctaveShift = Math.min(3, ctx.ms2kPadOctaveShift + 1);
      const notice = ctx.buildMs2kOctaveNotice({ octaveShift: ctx.ms2kPadOctaveShift });
      ctx.lcdProgrammer()?.flashMessage(notice.line1, notice.line2);
    } else if (ctx.lcdProgrammer()) {
      const nextBank = (ctx.lcdProgrammer().getCurrentBankIndex() + 1) % 8;
      ctx.lcdProgrammer().selectBank(nextBank);
    }
    ctx.refreshMs2kBottomStrip();
  });
}

function setupBottomStripKbdButton(ctx, stripEl, flashStripModeNotice) {
  document.getElementById('btn-ms2k-pad-kbd')?.addEventListener('click', (e) => {
    if (e.shiftKey && ctx.ms2kLatchedPadNotes.size > 0) {
      for (const note of ctx.ms2kLatchedPadNotes) {
        ctx.bridge.noteOff(note, 0.0);
      }
      ctx.ms2kLatchedPadNotes.clear();
      ctx.lcdProgrammer()?.flashMessage(ctx.MS2K_LATCH_CLEARED_NOTICE.line1, ctx.MS2K_LATCH_CLEARED_NOTICE.line2);
      ctx.refreshMs2kBottomStrip();
      return;
    }
    ctx.ms2kPadKbdMode = !ctx.ms2kPadKbdMode;
    if (!ctx.ms2kPadKbdMode) {
      for (const [, note] of ctx.ms2kActivePadNotes) {
        if (!ctx.ms2kLatchedPadNotes.has(note)) {
          ctx.bridge.noteOff(note, 0.0);
        }
      }
      ctx.ms2kActivePadNotes.clear();
    }
    ctx.refreshMs2kBottomStrip();
    flashStripModeNotice();
  });
}
