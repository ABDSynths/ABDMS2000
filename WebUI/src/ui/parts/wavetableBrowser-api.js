// WebUI/src/ui/parts/wavetableBrowser-api.js — Public API + open/close/sync (part of wavetableBrowser.js).
import { wbState } from './wavetableBrowser-state.js';
import { BOOTSTRAP_CATALOG } from './wavetableBrowser-categories.js';
import { createOverlay } from './wavetableBrowser-overlay.js';
import { renderCategoryChips, renderGrid, updateFooterSelection } from './wavetableBrowser-render.js';

export function openWavetableBrowser(bridge, currentSlot, callback, synthMode = 0) {
  wbState.currentSynthMode = synthMode;
  wbState.selectedSlot = currentSlot || 0;
  // If in classic mode and selected slot is >= 64, reset to slot 0
  if (wbState.currentSynthMode !== 2 && wbState.selectedSlot >= 64) {
    wbState.selectedSlot = 0;
  }

  wbState.onSlotSelected = callback || null;

  // Store bridge reference for drag-drop
  window.__bridge__ = bridge;

  createOverlay();
  wbState.overlayEl.classList.remove('hidden');
  wbState.isOpen = true;

  // Update mode badge and drop zone visibility
  const badgeEl = wbState.overlayEl.querySelector('#wt-profile-badge');
  const dropZone = wbState.overlayEl.querySelector('#wt-drop-zone');
  if (badgeEl) {
    badgeEl.textContent = wbState.currentSynthMode === 2 ? 'ADVANCED (512 WAVES)' : 'CLASSIC DWGS (64 WAVES)';
  }
  if (dropZone) {
    dropZone.style.display = wbState.currentSynthMode === 2 ? 'flex' : 'none';
  }

  // Focus search
  setTimeout(() => wbState.searchInput && wbState.searchInput.focus(), 100);

  // Render chips according to allowed mode
  const chipsRow = wbState.overlayEl.querySelector('#wt-chips');
  if (chipsRow) renderCategoryChips(chipsRow);

  // Update footer consistently (1-based display)
  updateFooterSelection();

  renderGrid();
}

export function close() {
  if (wbState.overlayEl) {
    wbState.overlayEl.classList.add('hidden');
    wbState.isOpen = false;
  }
}

export function syncCatalogFromEngine(bridge) {
  if (!bridge) return;
  bridge.send('getWavetableCatalog', {});
  // Listen for response
  bridge.on('wavetableCatalog', (data) => {
    if (data && Array.isArray(data.catalog)) {
      wbState.fullCatalog = data.catalog;
      if (typeof IS_DEV !== 'undefined' && IS_DEV) console.log(`[WavetableBrowser] Synced ${wbState.fullCatalog.length} waves from engine`);
      // Re-render if open
      if (wbState.isOpen && wbState.gridEl) {
        const chipsRow = wbState.overlayEl.querySelector('#wt-chips');
        if (chipsRow) renderCategoryChips(chipsRow);
        renderGrid();
      }
    }
  });
}

export function isBrowserOpen() {
  return wbState.isOpen;
}

export function getWaveName(slot) {
  const numSlot = Number(slot);
  const found = wbState.fullCatalog.find(e => e.slot === numSlot) || BOOTSTRAP_CATALOG.find(e => e.slot === numSlot);
  return found ? found.name : `Wave #${numSlot + 1}`;
}
