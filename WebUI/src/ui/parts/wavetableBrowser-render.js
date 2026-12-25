// WebUI/src/ui/parts/wavetableBrowser-render.js — Catalog filtering + grid/checkbox rendering (part of wavetableBrowser.js).
import { wbState } from './wavetableBrowser-state.js';
import { CATEGORIES, CAT_CSS } from './wavetableBrowser-categories.js';
import { generateMiniWaveformSvg, escHtml } from './wavetableBrowser-waveform.js';

export function getFilteredCatalog() {
  // In classic profiles (MS2000=0, microKORG=1), restrict strictly to the 64 classic DWGS waves (slots 0..63)
  let items = wbState.currentSynthMode === 2
    ? wbState.fullCatalog
    : wbState.fullCatalog.filter(e => e.slot < 64);

  // Category filter
  if (wbState.activeCategory > 0) {
    items = items.filter(e => e.cat === wbState.activeCategory);
  }

  // Search filter
  if (wbState.searchQuery) {
    const q = wbState.searchQuery.toLowerCase();
    items = items.filter(e => e.name.toLowerCase().includes(q) || String(e.slot).includes(q));
  }

  return items;
}

export function renderGrid() {
  if (!wbState.gridEl) return;
  const items = getFilteredCatalog();

  if (items.length === 0) {
    wbState.gridEl.innerHTML = `<div class="wt-empty">No wavetables found${wbState.searchQuery ? ` for "${wbState.searchQuery}"` : ''}</div>`;
    return;
  }

  // Virtual scrolling: render in chunks for performance
  const fragment = document.createDocumentFragment();
  items.forEach(entry => {
    const card = document.createElement('div');
    card.className = `wt-card${entry.slot === wbState.selectedSlot ? ' wt-selected' : ''}`;
    card.dataset.slot = entry.slot;

    const catName = CATEGORIES.find(c => c.id === entry.cat)?.name || 'Unknown';
    const catCss = CAT_CSS[entry.cat] || '';

    card.innerHTML = `
      <div class="wt-card-preview">${generateMiniWaveformSvg(entry.slot)}</div>
      <div class="wt-card-info">
        <span class="wt-card-slot">#${entry.slot + 1}</span>
        <span class="wt-card-name">${escHtml(entry.name)}</span>
      </div>
      <span class="wt-card-cat ${catCss}">${catName}</span>
    `;

    card.addEventListener('click', () => selectSlot(entry.slot));
    card.addEventListener('dblclick', () => {
      selectSlot(entry.slot);
      closeBrowser();
    });
    fragment.appendChild(card);
  });

  wbState.gridEl.innerHTML = '';
  wbState.gridEl.appendChild(fragment);
}

export function renderCategoryChips(container) {
  // Count waves per category within the allowed profile mode
  const allowedWaves = wbState.currentSynthMode === 2
    ? wbState.fullCatalog
    : wbState.fullCatalog.filter(e => e.slot < 64);

  const counts = {};
  allowedWaves.forEach(e => {
    counts[e.cat] = (counts[e.cat] || 0) + 1;
  });

  let html = '';
  CATEGORIES.forEach(c => {
    const count = c.id === 0 ? allowedWaves.length : (counts[c.id] || 0);
    if (c.id > 0 && count === 0) return; // skip empty categories for this mode
    html += `<button class="wt-chip${wbState.activeCategory === c.id ? ' active' : ''}" data-cat="${c.id}">
      ${escHtml(c.name)} <span class="wt-chip-count">${count}</span>
    </button>`;
  });
  container.innerHTML = html;

  container.querySelectorAll('.wt-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      wbState.activeCategory = parseInt(chip.dataset.cat, 10);
      renderCategoryChips(container);
      renderGrid();
    });
  });
}

export function updateFooterSelection() {
  if (!wbState.overlayEl) return;
  const sel = wbState.fullCatalog.find(e => e.slot === wbState.selectedSlot) || { slot: wbState.selectedSlot, name: `Wave #${wbState.selectedSlot + 1}` };
  const slotEl = wbState.overlayEl.querySelector('#wt-selected-slot');
  const nameEl = wbState.overlayEl.querySelector('#wt-selected-name');
  if (slotEl) slotEl.textContent = `#${sel.slot + 1}`;
  if (nameEl) nameEl.textContent = sel.name;
}

export function selectSlot(slot) {
  wbState.selectedSlot = slot;
  if (typeof wbState.onSlotSelected === 'function') {
    wbState.onSlotSelected(slot);
  }
  renderGrid();
  updateFooterSelection();

  // Update the knob/select display
  const knobEl = document.querySelector('#knob-osc1DwgsWave');
  if (knobEl) {
    const valEl = knobEl.querySelector('.knob-value');
    if (valEl) valEl.textContent = `#${slot + 1}`;
  }
}

export function closeBrowser() {
  if (wbState.overlayEl) {
    wbState.overlayEl.classList.add('hidden');
    wbState.isOpen = false;
  }
}
