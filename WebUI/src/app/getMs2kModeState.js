// WebUI/src/app/getMs2kModeState.js — Estado del modo de tira de botones (part of app.js).
// < 15 L. Depende de ctx: activeTimbre, lcdProgrammer, slideDrawer,
// paramStore, ms2kPadKbdMode, ms2kLatchedPadNotes, ms2kStripSeqMode,
// ms2kPadOctaveBrush, getActiveSectionPadNumber.

export function getMs2kModeState(ctx) {
  const pageNumber = (ctx.lcdProgrammer()?.isEditMode || ctx.slideDrawer?.isOpenState)
    ? ctx.getActiveSectionPadNumber(ctx) : null;
  return {
    isVocoder: (ctx.paramStore.get('synthVocoderMode') || 0) > 0.5,
    padKbdMode: ctx.ms2kPadKbdMode,
    latchedCount: ctx.ms2kLatchedPadNotes.size,
    stripSeqMode: ctx.ms2kStripSeqMode,
    octaveShift: ctx.ms2kPadOctaveShift,
    activeTimbre: ctx.activeTimbre,
    pageNumber,
    bankIndex: ctx.lcdProgrammer() ? ctx.lcdProgrammer().getCurrentBankIndex() : 0,
    progSlot: ctx.lcdProgrammer()
      ? ((ctx.lcdProgrammer().currentProgramIndex - 1) % 16) + 1
      : 1
  };
}
