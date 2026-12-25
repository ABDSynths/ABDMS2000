// WebUI/src/app/bottomStrip.js — Bottom strip setup + label cache (part of app.js).
// < 50 L. Depende de ctx: paramStore, bridge, slideDrawer, lcdProgrammer,
// diagnosticModal, firmwareUpdaterModal, bankManagerModal, getMs2kModeReadout,
// MS2K_LATCH_CLEARED_NOTICE, refreshMs2kBottomStrip, setupBottomStripEvents.
import { setupBottomStripEvents } from './bottomStrip-events.js';
import { setupBottomStripLabelButtons, setupBottomStripPadPointerDown } from './bottomStrip-events-b.js';
import { setupBottomStripPadDblClickWheel } from './bottomStrip-events-c.js';

export function cacheMs2kLabelBase(lblBtn) {
  if (!lblBtn || lblBtn.dataset.legendBaseReady === '1') return;
  lblBtn.querySelectorAll('.ms2k-legend-synth, .ms2k-legend-voc').forEach((span) => {
    span.dataset.baseLegend = span.textContent.trim();
  });
  lblBtn.dataset.baseTitle = lblBtn.getAttribute('title') || '';
  lblBtn.dataset.legendBaseReady = '1';
}

export function setupMs2000BottomStrip(ctx) {
  const stripEl = document.getElementById('ms2k-bottom-strip');
  if (!stripEl) return;

  // Close drawer listener so strip refreshes back to Program mode when drawer closes
  const origClose = ctx.slideDrawer.close.bind(ctx.slideDrawer);
  ctx.slideDrawer.close = () => {
    origClose();
    if (ctx.lcdProgrammer()) {
      ctx.lcdProgrammer().isEditMode = false;
      ctx.lcdProgrammer().updateDisplay();
    }
    ctx.refreshMs2kBottomStrip();
  };

  // LCD notice for whatever the 16 pads do right now
  const flashStripModeNotice = () => {
    const notice = ctx.buildMs2kModeNotice(ctx.getMs2kModeState());
    const duration = (ctx.ms2kPadKbdMode || ctx.ms2kStripSeqMode > 0) ? 1600 : 1200;
    ctx.lcdProgrammer()?.flashMessage(notice.line1, notice.line2, duration);
  };

  setupBottomStripEvents(ctx, stripEl, flashStripModeNotice);
  setupBottomStripLabelButtons(ctx, stripEl, flashStripModeNotice);
  setupBottomStripPadPointerDown(ctx, stripEl, flashStripModeNotice);
  setupBottomStripPadDblClickWheel(ctx, stripEl);
  ctx.refreshMs2kBottomStrip();
}
