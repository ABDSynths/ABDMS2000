// WebUI/src/ui/parts/lcdProgrammer-browser.js — Preset browser grid + bank selection (part of lcdProgrammer.js).

export function togglePresetBrowser(instance) {
  if (!instance.popoverElem) return;
  if (instance.popoverElem.hidden) {
    instance.openPresetBrowser();
  } else {
    instance.closePresetBrowser();
  }
}

export function openPresetBrowser(instance) {
  if (!instance.popoverElem) return;
  instance.popoverElem.hidden = false;
  instance.renderPresetBrowserGrid();
  const activeSlot = instance.gridElem?.querySelector('.preset-slot-btn.active');
  if (activeSlot && typeof activeSlot.scrollIntoView === 'function') {
    activeSlot.scrollIntoView({ block: 'nearest' });
  }
}

export function closePresetBrowser(instance) {
  if (!instance.popoverElem) return;
  instance.popoverElem.hidden = true;
}

export function renderPresetBrowserGrid(instance) {
  if (!instance.gridElem) return;
  const activeIdx = (instance.currentProgramIndex - 1 + instance.programs.length) % instance.programs.length;
  const bankFilter = instance.browserBankFilter;
  const catFilter = instance.browserCatFilter.toLowerCase();
  const q = instance.browserSearchQuery;

  const fragment = document.createDocumentFragment();
  let matchCount = 0;

  for (let i = 0; i < instance.programs.length; i++) {
    const p = instance.programs[i];
    const bankIdx = Math.floor(i / 16);
    if (bankFilter !== 'all' && Number(bankFilter) !== bankIdx) continue;
    if (catFilter !== 'all' && !(p.cat || '').toLowerCase().includes(catFilter)) continue;
    if (q && !`${p.id} ${p.name} ${p.cat}`.toLowerCase().includes(q)) continue;

    matchCount++;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-slot-btn' + (i === activeIdx ? ' active' : '');
    const tm = Math.round(p.params?.synthVocoderMode ? 3 : (p.params?.timbreMode ?? 0));
    const modeLabel = instance.VOICE_MODE_NAMES[tm] || 'SINGLE';
    const modeClass = tm === 3 ? 'mode-vocoder' : (tm === 2 ? 'mode-layer' : (tm === 1 ? 'mode-split' : 'mode-single'));

    btn.innerHTML = `
      <div class="preset-slot-main">
        <span class="preset-slot-id">${p.id}</span>
        <span class="preset-slot-name">${p.name}</span>
      </div>
      <div class="preset-slot-meta">
        <span class="preset-slot-cat">${(p.cat || 'Synth').split(' ')[0]}</span>
        <span class="preset-slot-mode ${modeClass}">${modeLabel}</span>
      </div>
    `;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      instance.loadProgramIndex(i);
      instance.closePresetBrowser();
    });
    fragment.appendChild(btn);
  }

  instance.gridElem.innerHTML = '';
  if (matchCount === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'grid-column: 1 / -1; text-align: center; padding: 28px; color: #94a3b8; font-size: 0.85rem;';
    empty.textContent = 'No presets match the current filter.';
    instance.gridElem.appendChild(empty);
  } else {
    instance.gridElem.appendChild(fragment);
  }
}

export function selectBank(instance, bankIdx) {
  const safeBank = ((bankIdx % 8) + 8) % 8;
  const currentOffsetInBank = (instance.currentProgramIndex - 1) % 16;
  const targetIdx = safeBank * 16 + currentOffsetInBank;
  instance.loadProgramIndex(targetIdx);
}

export function updateBankStripHighlight(instance) {
  const bankIdx = instance.getCurrentBankIndex();
  document.querySelectorAll('#bank-selector-strip .bank-quick-btn').forEach((btn) => {
    const b = Number(btn.getAttribute('data-bank'));
    btn.classList.toggle('active', b === bankIdx);
  });
}
