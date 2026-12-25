// WebUI/src/ui/drawers/voiceDrawer.js — Voice drawer renderer (part of app.js).
// < 155 L. Depende de deps: paramStore, tParam, activeTimbre, themeSwitcher, themeIdOfSynthMode,
// applyThemeEffects, refreshAllDashboardCards, copyTimbre1To2, copyTimbre2To1, swapTimbres1And2.

import { copyTimbre1To2, copyTimbre2To1, swapTimbres1And2 } from './timbreTools.js';

export function renderVoiceDrawer(container, deps) {
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const formatMidiNote = (n) => {
    const m = Math.max(0, Math.min(127, Math.round(n)));
    return `${noteNames[m % 12]}${Math.floor(m / 12) - 1} (${m})`;
  };

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>VOICE ASSIGN &amp; UNISON MODE (TIMBRE ${deps.activeTimbre()})</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-voice-mode"></div>
        <div id="drawer-sel-synth-profile"></div>
        <div id="drawer-sel-trigger-mode"></div>
        <div id="drawer-sel-key-priority" style="width: 100%;"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>UNISON DETUNE &amp; STEREO SPREAD (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-unisondetune"></div>
        <div id="drawer-ctrl-unisonspread"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>TIMBRE ARCHITECTURE (SINGLE / SPLIT / LAYER)</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-timbre-mode"></div>
        <div id="drawer-sel-timbre-voices"></div>
      </div>
      <div class="drawer-controls-row" style="justify-content: space-around; align-items: center;">
        <div id="drawer-ctrl-splitpoint"></div>
        <div style="display: flex; flex-direction: column; gap: 6px; min-width: 170px;">
          <button id="btn-drawer-copy-t1-t2" class="card-action-btn" style="padding: 6px 10px;">COPY TIMBRE 1 &rarr; 2</button>
          <button id="btn-drawer-copy-t2-t1" class="card-action-btn" style="padding: 6px 10px;">COPY TIMBRE 2 &rarr; 1</button>
          <button id="btn-drawer-swap-timbres" class="card-action-btn" style="padding: 6px 10px; border-color: var(--color-accent); color: var(--color-accent);">SWAP TIMBRE 1 &harr; 2</button>
        </div>
      </div>
    </div>
  `;

  const curSynthMode = Math.round(deps.paramStore.get('synthMode') || 0);
  const vCountLabel = curSynthMode === 2 ? '16V' : '4V';

  new deps.ABDSegmented(container.querySelector('#drawer-sel-voice-mode'), {
    paramId: deps.tParam('voiceMode'),
    label: 'VOICE ASSIGN',
    options: [
      { value: 0, label: 'MONO' },
      { value: 1, label: `POLY (${vCountLabel})` },
      { value: 2, label: `UNISON (${vCountLabel})` }
    ],
    variant: 'strip',
    size: 'md',
    onChange: () => {
      deps.refreshAllDashboardCards();
    }
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-synth-profile'), {
    paramId: 'synthMode',
    label: 'SYNTH PROFILE',
    options: [
      { value: 0, label: 'MS2000 (4V)' },
      { value: 1, label: 'microKORG (4V)' },
      { value: 2, label: 'ADVANCED (16V)' }
    ],
    variant: 'strip',
    size: 'md',
    onChange: (val) => {
      const targetTheme = deps.themeIdOfSynthMode(val);
      if (deps.themeSwitcher()) {
        deps.themeSwitcher().setValue(targetTheme);
      } else {
        deps.applyThemeEffects(targetTheme, Number(val));
      }
    }
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-trigger-mode'), {
    paramId: deps.tParam('triggerMode'),
    label: 'TRIGGER MODE',
    options: [
      { value: 0, label: 'SINGLE (LEGATO)' },
      { value: 1, label: 'MULTI (RETRIGGER)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-key-priority'), {
    paramId: deps.tParam('keyPriority'),
    label: 'KEY PRIORITY (MONO)',
    options: [
      { value: 0, label: 'LAST' },
      { value: 1, label: 'LOW' },
      { value: 2, label: 'HIGH' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-unisondetune'), {
    paramId: deps.tParam('unisonDetune'), label: 'UNISON DETUNE', min: 0, max: 99, defaultValue: 10, size: 50,
    displayFormatter: (v) => `${Math.round(v)} c`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-unisonspread'), {
    paramId: deps.tParam('unisonSpread'), label: 'UNISON SPREAD', min: 0, max: 1, defaultValue: 0.5, size: 50,
    displayFormatter: (v) => `${Math.round(v * 100)}%`
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-timbre-mode'), {
    paramId: 'timbreMode',
    label: 'TIMBRE VOICE MODE',
    options: [
      { value: 0, label: 'SINGLE' },
      { value: 1, label: 'SPLIT' },
      { value: 2, label: 'LAYER (DUAL)' }
    ],
    variant: 'strip',
    size: 'md'
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-timbre-voices'), {
    paramId: 'timbreVoices',
    label: 'TIMBRE VOICE BALANCE (T1+T2)',
    options: curSynthMode === 2
      ? [
          { value: 0, label: '8 + 8 VOICES' },
          { value: 1, label: '8 + 8 VOICES' },
          { value: 2, label: '8 + 8 VOICES' }
        ]
      : [
          { value: 0, label: '1 + 3 VOICES' },
          { value: 1, label: '2 + 2 VOICES' },
          { value: 2, label: '3 + 1 VOICES' }
        ],
    variant: 'strip',
    size: 'sm'
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-splitpoint'), {
    paramId: 'splitPoint', label: 'SPLIT KEY', min: 0, max: 127, defaultValue: 60, size: 50,
    displayFormatter: formatMidiNote
  });

  container.querySelector('#btn-drawer-copy-t1-t2')?.addEventListener('click', () => copyTimbre1To2(deps));
  container.querySelector('#btn-drawer-copy-t2-t1')?.addEventListener('click', () => copyTimbre2To1(deps));
  container.querySelector('#btn-drawer-swap-timbres')?.addEventListener('click', () => swapTimbres1And2(deps));
}
