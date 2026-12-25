// WebUI/src/ui/parts/wavetableBrowser-overlay.js — Overlay DOM construction + WAV drag-and-drop (part of wavetableBrowser.js).
import { wbState } from './wavetableBrowser-state.js';
import { CATEGORIES } from './wavetableBrowser-categories.js';
import { renderCategoryChips, renderGrid, updateFooterSelection, selectSlot, closeBrowser, getFilteredCatalog } from './wavetableBrowser-render.js';

export function createOverlay() {
  if (wbState.overlayEl) return;

  wbState.overlayEl = document.createElement('div');
  wbState.overlayEl.id = 'wt-browser-overlay';
  wbState.overlayEl.className = 'wt-overlay hidden';
  wbState.overlayEl.innerHTML = `
    <div class="wt-browser">
      <div class="wt-header">
        <div class="wt-header-left">
          <h3 class="wt-title">WAVETABLE BROWSER</h3>
          <span class="wt-badge" id="wt-profile-badge">64 WAVES</span>
        </div>
        <button class="wt-close-btn" id="wt-close">✕</button>
      </div>

      <div class="wt-search-row">
        <input type="text" id="wt-search" class="wt-search-input" placeholder="Search wavetables by name or slot..." autocomplete="off" spellcheck="false">
        <span class="wt-search-icon">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </span>
      </div>

      <div class="wt-chips-row" id="wt-chips"></div>

      <div class="wt-grid" id="wt-grid"></div>

      <div class="wt-drop-zone" id="wt-drop-zone">
        <span class="wt-drop-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        </span>
        <span class="wt-drop-text">Drag & drop .wav files here (User bank slots 384–511)</span>
      </div>

      <div class="wt-footer">
        <span class="wt-footer-info">Slot <strong id="wt-selected-slot">#1</strong> — <span id="wt-selected-name">SynWave 1</span></span>
        <button class="wt-select-btn" id="wt-select-btn">SELECT WAVE</button>
      </div>
    </div>
  `;

  document.body.appendChild(wbState.overlayEl);

  // Cache references
  wbState.gridEl = wbState.overlayEl.querySelector('#wt-grid');
  wbState.searchInput = wbState.overlayEl.querySelector('#wt-search');
  const chipsRow = wbState.overlayEl.querySelector('#wt-chips');

  // Render category chips
  renderCategoryChips(chipsRow);

  // Search handler
  wbState.searchInput.addEventListener('input', (e) => {
    wbState.searchQuery = e.target.value.trim();
    renderGrid();
  });

  // Close
  wbState.overlayEl.querySelector('#wt-close').addEventListener('click', closeBrowser);
  wbState.overlayEl.addEventListener('click', (e) => {
    if (e.target === wbState.overlayEl) closeBrowser();
  });

  // Select button
  wbState.overlayEl.querySelector('#wt-select-btn').addEventListener('click', () => {
    selectSlot(wbState.selectedSlot);
    closeBrowser();
  });

  // Keyboard navigation
  wbState.overlayEl.addEventListener('keydown', (e) => {
    const items = getFilteredCatalog();
    const currentIdx = items.findIndex(i => i.slot === wbState.selectedSlot);
    if (e.key === 'Escape') { closeBrowser(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' && currentIdx < items.length - 1) {
      selectSlot(items[currentIdx + 1].slot);
      e.preventDefault();
    } else if (e.key === 'ArrowUp' && currentIdx > 0) {
      selectSlot(items[currentIdx - 1].slot);
      e.preventDefault();
    } else if (e.key === 'Enter') {
      closeBrowser();
      e.preventDefault();
    }
  });

  // Drag and drop for User bank
  const dropZone = wbState.overlayEl.querySelector('#wt-drop-zone');
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('wt-drop-active'); });
  dropZone.addEventListener('dragleave', () => { dropZone.classList.remove('wt-drop-active'); });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('wt-drop-active');
    handleWavDrop(e.dataTransfer.files);
  });
}

function handleWavDrop(files) {
  if (!files || files.length === 0) return;
  let nextUserSlot = 384;
  for (let i = 0; i < files.length && nextUserSlot < 512; i++) {
    const file = files[i];
    if (!file || !/\.wav$/i.test(file.name)) continue;
    while (nextUserSlot < 512 && wbState.fullCatalog.some(e => e.slot === nextUserSlot && !/^User_\d+$/.test(e.name))) {
      nextUserSlot++;
    }
    if (nextUserSlot >= 512) break;
    const targetSlot = nextUserSlot++;
    const waveName = file.name.replace(/\.wav$/i, '').slice(0, 20);
    const existing = wbState.fullCatalog.find(e => e.slot === targetSlot);
    if (existing) {
      existing.name = waveName;
      existing.cat = 9;
    } else {
      wbState.fullCatalog.push({ slot: targetSlot, name: waveName, cat: 9 });
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (window.__bridge__ && typeof window.__bridge__.send === 'function' && reader.result instanceof ArrayBuffer) {
        const bytes = new Uint8Array(reader.result);
        let binary = '';
        for (let b = 0; b < bytes.byteLength; b++) binary += String.fromCharCode(bytes[b]);
        window.__bridge__.send('loadUserWavetable', {
          slot: targetSlot,
          name: waveName,
          dataBase64: btoa(binary),
        });
      }
    };
    reader.readAsArrayBuffer(file);
    selectSlot(targetSlot);
  }
  const chipsRow = wbState.overlayEl?.querySelector('#wt-chips');
  if (chipsRow) renderCategoryChips(chipsRow);
  renderGrid();
}
