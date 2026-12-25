// WebUI/src/app/inputControls.js — Keyboard, buttons, shortcuts (part of app.js).
// < 185 L. Depende de ctx: createKeyboard, bridge, paramStore, lcdProgrammer, keyboardInstance,
// setActiveTimbre, TIMBRE_MODE_NAMES, refreshAllDashboardCards, slideDrawer,
// handleMenuAction, releaseAllPadLatchedNotes, toggleLiveSysExInspector, closeAllDropdowns,
// closeMidiConfigModal, diagnosticModal, firmwareUpdaterModal, bankManagerModal,
// closeAboutModal, devLog.

export function setupKeyboard(ctx) {
  ctx.keyboardInstance = ctx.createKeyboard({
    containerId: 'piano-keyboard',
    wheelPitchId: 'pitch-wheel-container',
    wheelModId: 'mod-wheel-container',
    octUpId: 'oct-up',
    octDownId: 'oct-down',
    ledUpId: 'led-up',
    ledDownId: 'led-down',
    onNoteOn: (note, velocity) => {
      ctx.bridge.initWebAudio();
      ctx.bridge.noteOn(note, velocity);
    },
    onNoteOff: (note) => ctx.bridge.noteOff(note, 0.0),
    onPitchBend: (val) => ctx.bridge.pitchBend(val),
    onModWheel: (val) => ctx.bridge.modWheel(val),
    onPanic: () => {
      ctx.bridge.allNotesOff();
      ctx.bridge.sendMidiCC(123, 0);
      ctx.bridge.sendMidiCC(120, 0);
    },
    onSustainChange: (active) => {
      ctx.bridge.sendMidiCC(64, active ? 127 : 0);
    },
    onHoldChange: (active) => {
      if (ctx.lcdProgrammer) {
        ctx.lcdProgrammer.flashMessage('KEYBOARD HOLD', active ? 'LATCH ACTIVE' : 'HOLD RELEASED');
      }
    },
    onRetrigChange: (active) => {
      if (ctx.lcdProgrammer) {
        ctx.lcdProgrammer.flashMessage('AUTO RETRIG', active ? 'REPEATING NOTES' : 'RETRIG OFF');
      }
    },
    onCollapseChange: (collapsed) => {
      const kbdFooter = document.querySelector('.keyboard-container');
      if (kbdFooter) {
        kbdFooter.classList.toggle('collapsed', collapsed);
      }
    },
    onOctaveChange: () => { /* LCD update handled by lcdProgrammer */ },
    config: {
      numOctaves: 4,
      startNote: 36,
      maxOctaveShift: 3,
      velocitySource: 'yPosition',
      velocityCurve: 'normal',
      enableCollapse: true,
      enableIvoryTexture: true,
      enableQwerty: true,
      showQwertyLabels: true,
      enableHold: true,
      enableRetrig: true,
      retrigIntervalMs: 800,
      retrigGateRatio: 0.6,
      enableTouch: true,
      enableResizeObserver: true
    }
  });
  window.__kbd = ctx.keyboardInstance;
}

export function setupButtons(ctx) {
  document.getElementById('btn-timbre-1')?.addEventListener('click', () => {
    ctx.setActiveTimbre(ctx, 1);
  });
  document.getElementById('btn-timbre-2')?.addEventListener('click', () => {
    ctx.setActiveTimbre(ctx, 2);
  });
  document.getElementById('btn-hero-timbre-mode')?.addEventListener('click', () => {
    const cur = Math.round(ctx.paramStore.get('timbreMode') || 0);
    const next = (cur + 1) % 3;
    ctx.paramStore.set('timbreMode', next);
    ctx.bridge.setParam('timbreMode', next);
    ctx.refreshAllDashboardCards(ctx);
    if (ctx.lcdProgrammer) {
      ctx.lcdProgrammer.flashMessage('VOICE MODE', ctx.TIMBRE_MODE_NAMES[next] || 'SINGLE');
    }
  });

  const panicBtn = document.getElementById('btn-panic');
  panicBtn?.addEventListener('click', () => {
    if (ctx.lcdProgrammer) ctx.lcdProgrammer.stopDemoSequence();
    ctx.releaseAllPadLatchedNotes();
    ctx.bridge.allNotesOff();
    if (ctx.keyboardInstance) ctx.keyboardInstance.panic();
    ctx.devLog('[Panic All Notes Off]');
  });

  const randomBtn = document.getElementById('btn-random');
  randomBtn?.addEventListener('click', () => {
    ctx.handleMenuAction(ctx, 'randomize-patch');
    if (ctx.keyboardInstance) ctx.keyboardInstance.sweep('right', 8);
    if (ctx.lcdProgrammer) ctx.lcdProgrammer.updateSysExDisplay();
  });

  const compareBtn = document.getElementById('btn-compare');
  compareBtn?.addEventListener('click', () => {
    if (ctx.lcdProgrammer) {
      ctx.lcdProgrammer.toggleCompare();
      ctx.refreshAllDashboardCards(ctx);
      if (ctx.slideDrawer.isOpenState) ctx.slideDrawer.refresh();
    }
    ctx.devLog('[Compare A/B Toggled]');
  });

  const initBtn = document.getElementById('btn-init-patch');
  initBtn?.addEventListener('click', () => {
    ctx.handleMenuAction(ctx, 'new-patch');
    if (ctx.lcdProgrammer) ctx.lcdProgrammer.updateSysExDisplay();
  });

  const openSysexBtn = document.getElementById('btn-open-sysex-inspector');
  openSysexBtn?.addEventListener('click', () => {
    ctx.toggleLiveSysExInspector(ctx);
  });
}

export function setupKeyboardShortcuts(ctx) {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        if (e.shiftKey) {
          ctx.handleMenuAction(ctx, 'redo');
        } else {
          ctx.handleMenuAction(ctx, 'undo');
        }
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        ctx.handleMenuAction(ctx, 'redo');
      } else if ((e.key === 'r' || e.key === 'R') && e.shiftKey) {
        e.preventDefault();
        ctx.handleMenuAction(ctx, 'randomize-patch');
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        ctx.bankManagerModal?.toggle();
      } else if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        ctx.handleMenuAction(ctx, 'open-sysex');
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        ctx.handleMenuAction(ctx, 'save-patch');
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        ctx.handleMenuAction(ctx, 'export-sysex');
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        ctx.toggleLiveSysExInspector(ctx);
      }
    }
    if (e.key === 'Escape') {
      ctx.closeAllDropdowns(ctx);
      ctx.closeMidiConfigModal(ctx);
      ctx.diagnosticModal.close();
      ctx.firmwareUpdaterModal.close();
      ctx.bankManagerModal?.close();
      ctx.closeAboutModal(ctx);
    }
  });
}
