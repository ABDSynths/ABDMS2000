// WebUI/src/ui/parts/lcdProgrammer-nav.js — Navigation + button event wiring (part of lcdProgrammer.js).

export function attachButtonEvents(instance) {
  const { bridge } = instance;

  // PAGE Buttons (PAGE - / PAGE +)
  document.getElementById('btn-lcd-page-next')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      instance.currentGlobalPageIndex = (instance.currentGlobalPageIndex + 1) % instance.globalPages.length;
    } else {
      instance.isEditMode = true;
      instance.currentPageIndex = (instance.currentPageIndex + 1) % instance.menuPages.length;
    }
    instance.updateDisplay();
  });

  document.getElementById('btn-lcd-page-prev')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      instance.currentGlobalPageIndex = (instance.currentGlobalPageIndex - 1 + instance.globalPages.length) % instance.globalPages.length;
    } else {
      instance.isEditMode = true;
      instance.currentPageIndex = (instance.currentPageIndex - 1 + instance.menuPages.length) % instance.menuPages.length;
    }
    instance.updateDisplay();
  });

  // CURSOR Buttons (CURSOR ◄ / CURSOR ►)
  document.getElementById('btn-lcd-cursor-next')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      instance.currentGlobalPageIndex = (instance.currentGlobalPageIndex + 1) % instance.globalPages.length;
    } else {
      instance.isEditMode = true;
      instance.currentCursorIndex = (instance.currentCursorIndex + 1) % 2;
    }
    instance.updateDisplay();
  });

  document.getElementById('btn-lcd-cursor-prev')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      instance.currentGlobalPageIndex = (instance.currentGlobalPageIndex - 1 + instance.globalPages.length) % instance.globalPages.length;
    } else {
      instance.isEditMode = true;
      instance.currentCursorIndex = (instance.currentCursorIndex - 1 + 2) % 2;
    }
    instance.updateDisplay();
  });

  // VALUE Buttons (- / NO and + / YES)
  document.getElementById('btn-lcd-val-up')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      const gPage = instance.globalPages[instance.currentGlobalPageIndex];
      if (gPage && gPage.onIncrement) gPage.onIncrement();
    } else if (!instance.isEditMode) {
      instance.nextProgram();
    } else {
      const page = instance.menuPages[instance.currentPageIndex];
      if (page && page.onIncrement) page.onIncrement();
    }
    instance.updateDisplay();
  });

  document.getElementById('btn-lcd-val-down')?.addEventListener('click', () => {
    if (instance.isGlobalMode) {
      const gPage = instance.globalPages[instance.currentGlobalPageIndex];
      if (gPage && gPage.onDecrement) gPage.onDecrement();
    } else if (!instance.isEditMode) {
      instance.prevProgram();
    } else {
      const page = instance.menuPages[instance.currentPageIndex];
      if (page && page.onDecrement) page.onDecrement();
    }
    instance.updateDisplay();
  });

  // EDIT Button
  document.getElementById('btn-lcd-edit')?.addEventListener('click', () => {
    instance.isGlobalMode = false;
    instance.isEditMode = !instance.isEditMode;
    instance.updateDisplay();
  });

  // GLOBAL Button (Hardware MS2000 Global Mode)
  document.getElementById('btn-lcd-global')?.addEventListener('click', () => {
    if (!instance.isGlobalMode) {
      instance.isGlobalMode = true;
      instance.isEditMode = false;
    } else {
      instance.currentGlobalPageIndex = (instance.currentGlobalPageIndex + 1) % instance.globalPages.length;
    }
    instance.updateDisplay();
  });

  // EXIT Button (Hardware MS2000 Exit to Program Play Mode)
  document.getElementById('btn-lcd-exit')?.addEventListener('click', () => {
    instance.exitToPlayMode();
  });

  // DEMO Button (Hardware EDIT + GLOBAL = DEMO Riff Audition)
  document.getElementById('btn-lcd-demo')?.addEventListener('click', () => {
    instance.toggleDemoSequence();
  });

  // WRITE Button (UX1.3)
  document.getElementById('btn-lcd-write')?.addEventListener('click', () => {
    instance.writeCurrentProgram();
  });

  // Bank A..H Quick-Select Strip (UX1.2)
  document.querySelectorAll('#bank-selector-strip .bank-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bankIdx = Number(btn.getAttribute('data-bank')) || 0;
      instance.selectBank(bankIdx);
    });
  });

  // LCD Display / BROWSE Button -> Toggle 128-Preset Browser Popover (UX1.2)
  document.getElementById('lcd-display')?.addEventListener('click', (e) => {
    e.stopPropagation();
    instance.togglePresetBrowser();
  });

  document.getElementById('btn-close-preset-browser')?.addEventListener('click', (e) => {
    e.stopPropagation();
    instance.closePresetBrowser();
  });

  // Bank Tabs in Preset Browser
  document.querySelectorAll('#preset-bank-tabs .preset-tab-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      instance.browserBankFilter = btn.getAttribute('data-bank-tab') || 'all';
      document.querySelectorAll('#preset-bank-tabs .preset-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      instance.renderPresetBrowserGrid();
    });
  });

  // Category Tabs in Preset Browser
  document.querySelectorAll('#preset-cat-tabs .preset-cat-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      instance.browserCatFilter = btn.getAttribute('data-cat') || 'all';
      document.querySelectorAll('#preset-cat-tabs .preset-cat-btn').forEach(b => b.classList.toggle('active', b === btn));
      instance.renderPresetBrowserGrid();
    });
  });

  // Search Input in Preset Browser
  instance.searchInputElem?.addEventListener('input', (e) => {
    instance.browserSearchQuery = (e.target.value || '').trim().toLowerCase();
    instance.renderPresetBrowserGrid();
  });
  instance.searchInputElem?.addEventListener('click', (e) => e.stopPropagation());

  // Close Preset Browser on outside click or Escape
  document.addEventListener('click', (e) => {
    if (instance.popoverElem && !instance.popoverElem.hidden) {
      if (!instance.popoverElem.contains(e.target) && !document.getElementById('lcd-display')?.contains(e.target)) {
        instance.closePresetBrowser();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && instance.popoverElem && !instance.popoverElem.hidden) {
      e.stopPropagation();
      instance.closePresetBrowser();
    }
  });
}
