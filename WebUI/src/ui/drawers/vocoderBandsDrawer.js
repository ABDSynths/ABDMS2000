// WebUI/src/ui/drawers/vocoderBandsDrawer.js — Vocoder 16-band drawer renderer (part of app.js).
// < 125 L. Depende de deps: paramStore, currentTheme, ABDVerticalSlider.
// Exporta vocoderBandHz (función pura, sin deps).

export function vocoderBandHz(idx) {
  const hz = 75 * Math.pow(5000 / 75, (idx + 0.5) / 16);
  return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${Math.round(hz)}`;
}

export function renderVocoderBandsDrawer(container, deps) {
  const vocoderBandSliders = [];
  let vocoderBandsEditMode = deps._vocoderBandsEditMode || 'levels';

  // Destroy previous instances to avoid memory leaks
  vocoderBandSliders.forEach((s) => s.destroy());
  vocoderBandSliders.length = 0;

  const isMicrokorg = (deps.paramStore.get('synthMode') === 1) || (deps.currentTheme() === 'microkorg');
  const isPanMode = vocoderBandsEditMode === 'pans';
  const titleText = isMicrokorg
    ? (isPanMode ? 'FILTER BANK PANPOTS (8 CH - microKORG)' : 'FILTER BANK LEVELS (8 CH - microKORG)')
    : (isPanMode ? 'FILTER BANK PANPOTS (16 BANDS - MS2000)' : 'FILTER BANK LEVELS (16 BANDS - MS2000)');
  const resetLabel = isPanMode ? 'STEREO SPREAD' : 'ALL 100%';

  container.innerHTML = `
    <div class="drawer-section-card">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
        <h3 style="margin: 0; border: none; padding: 0;">${titleText}</h3>
        <div style="display: flex; gap: 6px; align-items: center;">
          <button id="btn-vocoder-mode-levels" class="card-action-btn" style="padding: 4px 10px; opacity: ${!isPanMode ? '1' : '0.55'};">LEVELS (1-16)</button>
          <button id="btn-vocoder-mode-pans" class="card-action-btn" style="padding: 4px 10px; opacity: ${isPanMode ? '1' : '0.55'};">PANPOTS (1-16)</button>
          <button id="btn-vocoder-reset-bands" class="card-action-btn" style="padding: 4px 10px;">${resetLabel}</button>
          ${isPanMode ? `
          <button id="btn-vocoder-pan-center" class="card-action-btn" style="padding: 4px 10px;" title="Todas las bandas al centro">CENTER</button>
          <button id="btn-vocoder-pan-alt" class="card-action-btn" style="padding: 4px 10px;" title="Alternancia izquierda/derecha">ALT L/R</button>
          <button id="btn-vocoder-pan-lowhi" class="card-action-btn" style="padding: 4px 10px;" title="Graves centrados, agudos abriendose">LOW-C / HI-W</button>` : ''}
        </div>
      </div>
      <div class="vocoder-bands-grid" id="vocoder-bands-grid-el"></div>
    </div>
  `;

  const gridEl = container.querySelector('#vocoder-bands-grid-el');
  const paramPrefix = isPanMode ? 'vocoderBandPan' : 'vocoderBandLevel';
  const minVal = isPanMode ? -63 : 0;
  const maxVal = isPanMode ? 63 : 127;

  if (isMicrokorg) {
    for (let ch = 1; ch <= 8; ch++) {
      const cell = document.createElement('div');
      cell.className = 'vocoder-band-cell';
      gridEl.appendChild(cell);

      const bA = (ch * 2) - 1;
      const bB = ch * 2;
      const defVal = isPanMode ? ((ch % 2 === 1) ? -22 : 22) : 127;
      const valA = deps.paramStore.get(`${paramPrefix}${bA}`) ?? defVal;
      const valB = deps.paramStore.get(`${paramPrefix}${bB}`) ?? defVal;
      const initialVal = Math.round((valA + valB) / 2);

      const slider = new deps.ABDVerticalSlider(cell, {
        paramId: `${paramPrefix}${bA}`,
        label: `CH ${ch}`,
        min: minVal,
        max: maxVal,
        defaultValue: initialVal,
        height: 110,
        trackWidth: 6,
        thumbSize: 16,
        showLabel: true,
        showValue: true,
        onChange: (val) => {
          deps.bridge.setParam(`${paramPrefix}${bB}`, val);
          deps.paramStore.set(`${paramPrefix}${bB}`, val);
        }
      });
      vocoderBandSliders.push(slider);
    }
  } else {
    for (let i = 1; i <= 16; i++) {
      const cell = document.createElement('div');
      cell.className = 'vocoder-band-cell';
      gridEl.appendChild(cell);

      const defVal = isPanMode ? ((i % 2 === 1) ? -22 : 22) : 127;
      const slider = new deps.ABDVerticalSlider(cell, {
        paramId: `${paramPrefix}${i}`,
        label: `B${i} · ${vocoderBandHz(i - 1)}`,
        min: minVal,
        max: maxVal,
        defaultValue: defVal,
        height: 110,
        trackWidth: 6,
        thumbSize: 16,
        showLabel: true,
        showValue: true
      });
      vocoderBandSliders.push(slider);
    }
  }

  container.querySelector('#btn-vocoder-mode-levels')?.addEventListener('click', () => {
    vocoderBandsEditMode = 'levels';
    deps._vocoderBandsEditMode = 'levels';
    renderVocoderBandsDrawer(container, deps);
  });

  container.querySelector('#btn-vocoder-mode-pans')?.addEventListener('click', () => {
    vocoderBandsEditMode = 'pans';
    deps._vocoderBandsEditMode = 'pans';
    renderVocoderBandsDrawer(container, deps);
  });

  const applyPanMacro = (fn) => {
    vocoderBandSliders.forEach((slider, idx) => slider.setValue(fn(idx), true));
  };
  container.querySelector('#btn-vocoder-pan-center')?.addEventListener('click', () => applyPanMacro(() => 0));
  container.querySelector('#btn-vocoder-pan-alt')?.addEventListener('click',
    () => applyPanMacro((i) => (i % 2 === 0 ? -48 : 48)));
  container.querySelector('#btn-vocoder-pan-lowhi')?.addEventListener('click', () =>
    applyPanMacro((i) => {
      if (i < 8) return 0;
      const t = (i - 8) / 7;
      return Math.round((i % 2 === 0 ? -1 : 1) * 48 * t);
    }));

  container.querySelector('#btn-vocoder-reset-bands')?.addEventListener('click', () => {
    vocoderBandSliders.forEach((slider, idx) => {
      const target = isPanMode ? ((idx % 2 === 0) ? -22 : 22) : 127;
      slider.setValue(target, true);
    });
  });
}
