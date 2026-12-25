// WebUI/src/ui/drawers/oscDrawers.js — Oscilador 1 y 2 drawer renderers (part of app.js).
// < 160 L. Depende de deps: paramStore, bridge, tParam, activeTimbre, currentTheme,
// getWaveName, WAVE_ICONS, ABDSegmented, ABDKnob, openWavetableBrowser, lcdProgrammer.

export function renderOsc1Drawer(container, deps) {
  const waveParam = deps.tParam('osc1Wave');
  const dwgsParam = deps.tParam('osc1DwgsWave');
  const ctrl1Param = deps.tParam('osc1Ctrl1');
  const ctrl2Param = deps.tParam('osc1Ctrl2');

  const currentWave = deps.paramStore.get(waveParam) || 0;
  const isDwgs = currentWave === 5;
  const currentDwgsSlot = deps.paramStore.get(dwgsParam) || 0;
  const dwgsName = deps.getWaveName(currentDwgsSlot);

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>OSCILLATOR 1 WAVEFORM (TIMBRE ${deps.activeTimbre()})</h3>
      <div id="drawer-sel-osc1-wave" style="margin-bottom: 14px;"></div>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-osc1ctrl1"></div>
        <div id="drawer-ctrl-osc1ctrl2"></div>
      </div>
    </div>

    <div class="drawer-section-card" id="drawer-dwgs-section" style="display: ${isDwgs ? 'block' : 'none'}; border-color: rgba(0, 212, 255, 0.4); background: rgba(0, 212, 255, 0.04);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
        <h3 style="margin: 0; border: none; padding: 0; color: var(--color-accent); display: flex; align-items: center; gap: 6px;">
          <svg class="ui-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>
          DWGS TABLES (64 / 512)
        </h3>
        <span class="drawer-badge" id="drawer-dwgs-name">${dwgsName}</span>
      </div>
      <div class="drawer-controls-row" style="align-items: center;">
        <div id="drawer-ctrl-dwgswave"></div>
        <div style="display: flex; flex-direction: column; gap: 8px; flex: 1; max-width: 280px;">
          <button id="btn-drawer-dwgs-browser" class="card-action-btn" style="background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%); color: #fff; padding: 8px; display: flex; align-items: center; justify-content: center; gap: 6px;">
            <svg class="ui-btn-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <span>OPEN DWGS BROWSER</span>
          </button>
          <div style="font-size: 0.72rem; color: #94a3b8;">
            Slot: <strong id="drawer-dwgs-slot-num" style="color: #38bdf8;">#${currentDwgsSlot + 1}</strong> &mdash; <span id="drawer-dwgs-desc-name">${dwgsName}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const osc1WaveSel = new deps.ABDSegmented(container.querySelector('#drawer-sel-osc1-wave'), {
    paramId: waveParam,
    label: 'WAVEFORM',
    options: [
      { value: 0, label: 'SAW', iconSvg: deps.WAVE_ICONS.saw },
      { value: 1, label: 'SQR', iconSvg: deps.WAVE_ICONS.square },
      { value: 2, label: 'TRI', iconSvg: deps.WAVE_ICONS.triangle },
      { value: 3, label: 'SINE', iconSvg: deps.WAVE_ICONS.sine },
      { value: 4, label: 'VOX', iconSvg: deps.WAVE_ICONS.vox },
      { value: 5, label: 'DWGS', iconSvg: deps.WAVE_ICONS.dwgs },
      { value: 6, label: 'NOISE', iconSvg: deps.WAVE_ICONS.noise },
      { value: 7, label: 'AUDIO IN', iconSvg: deps.WAVE_ICONS.audioIn }
    ],
    variant: 'strip',
    size: 'sm',
    onChange: (val) => {
      const dwgsSec = container.querySelector('#drawer-dwgs-section');
      if (dwgsSec) dwgsSec.style.display = Number(val) === 5 ? 'block' : 'none';
    }
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-osc1ctrl1'), {
    paramId: ctrl1Param, label: 'CONTROL 1', min: 0, max: 127, defaultValue: 64, size: 52
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-osc1ctrl2'), {
    paramId: ctrl2Param, label: 'CONTROL 2', min: 0, max: 127, defaultValue: 0, size: 52
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-dwgswave'), {
    paramId: dwgsParam, label: 'DWGS WAVE', min: 0, max: deps.currentTheme() === 'advanced' ? 511 : 63, defaultValue: 0, size: 48,
    displayFormatter: (v) => `#${Math.round(v) + 1}`,
    onChange: (val) => {
      const name = deps.getWaveName(val);
      const nameBadge = container.querySelector('#drawer-dwgs-name');
      const descName = container.querySelector('#drawer-dwgs-desc-name');
      const slotNum = container.querySelector('#drawer-dwgs-slot-num');
      if (nameBadge) nameBadge.textContent = name;
      if (descName) descName.textContent = name;
      if (slotNum) slotNum.textContent = `#${val + 1}`;
    }
  });

  container.querySelector('#btn-drawer-dwgs-browser')?.addEventListener('click', () => {
    const curSlot = deps.paramStore.get(dwgsParam) || 0;
    const synthMode = deps.paramStore.get('synthMode') ?? (deps.currentTheme() === 'advanced' ? 2 : (deps.currentTheme() === 'microkorg' ? 1 : 0));
    deps.openWavetableBrowser(deps.bridge, curSlot, (slot) => {
      osc1WaveSel.setValue(5, true);
      deps.bridge.setParam(dwgsParam, slot);
      deps.paramStore.set(dwgsParam, slot);
      const dwgsSec = container.querySelector('#drawer-dwgs-section');
      if (dwgsSec) dwgsSec.style.display = 'block';
      const name = deps.getWaveName(slot);
      const nameBadge = container.querySelector('#drawer-dwgs-name');
      const descName = container.querySelector('#drawer-dwgs-desc-name');
      const slotNum = container.querySelector('#drawer-dwgs-slot-num');
      if (nameBadge) nameBadge.textContent = name;
      if (descName) descName.textContent = name;
      if (slotNum) slotNum.textContent = `#${slot + 1}`;
    }, synthMode);
  });
}

export function renderOsc2Drawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>OSCILLATOR 2 &amp; MODULATION (TIMBRE ${deps.activeTimbre()})</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 10px;">
        <div id="drawer-sel-osc2-wave"></div>
        <div id="drawer-sel-osc2-mod"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>OSC 2 TUNING &amp; PITCH</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-osc2semi"></div>
        <div id="drawer-ctrl-osc2tune"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-osc2-wave'), {
    paramId: deps.tParam('osc2Wave'),
    label: 'OSC 2 WAVEFORM',
    options: [
      { value: 0, label: 'SAW', iconSvg: deps.WAVE_ICONS.saw },
      { value: 1, label: 'SQUARE', iconSvg: deps.WAVE_ICONS.square },
      { value: 2, label: 'TRIANGLE', iconSvg: deps.WAVE_ICONS.triangle }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-osc2-mod'), {
    paramId: deps.tParam('osc2ModType'),
    label: 'MODULATION TYPE',
    options: [
      { value: 0, label: 'OFF' },
      { value: 1, label: 'RING MOD' },
      { value: 2, label: 'SYNC' },
      { value: 3, label: 'RING + SYNC' }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-osc2semi'), {
    paramId: deps.tParam('osc2Semitone'), label: 'SEMITONE', min: -24, max: 24, defaultValue: 0, size: 52, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)} st`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-osc2tune'), {
    paramId: deps.tParam('osc2Tune'), label: 'FINE TUNE', min: -50, max: 50, defaultValue: 0, size: 52, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)} cents`
  });
}
