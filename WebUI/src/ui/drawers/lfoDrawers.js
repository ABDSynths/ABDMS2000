// WebUI/src/ui/drawers/lfoDrawers.js — LFO drawer renderers (part of app.js).
// < 155 L. Depende de deps: paramStore, tParam, activeTimbre, WAVE_ICONS, ABDSegmented, ABDKnob.
// Exporta LFO_SYNC_NOTES_15 (constante, sin deps).

export const LFO_SYNC_NOTES_15 = [
  { value: 0, label: '1/1' },  { value: 1, label: '3/4' },  { value: 2, label: '2/3' },
  { value: 3, label: '1/2' },  { value: 4, label: '3/8' },  { value: 5, label: '1/3' },
  { value: 6, label: '1/4' },  { value: 7, label: '3/16' },{ value: 8, label: '1/6' },
  { value: 9, label: '1/8' },  { value: 10, label: '3/32' },{ value: 11, label: '1/12' },
  { value: 12, label: '1/16' },{ value: 13, label: '1/24' },{ value: 14, label: '1/32' }
];

export function renderLfo1Drawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>LFO 1: WAVEFORM &amp; FREQUENCY (TIMBRE ${deps.activeTimbre()})</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-lfo1-wave"></div>
        <div class="drawer-controls-row">
          <div id="drawer-ctrl-lfo1freq"></div>
        </div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>LFO 1 SYNCHRONIZATION</h3>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <div id="drawer-sel-lfo1-keysync" style="flex: 1; min-width: 140px;"></div>
          <div id="drawer-sel-lfo1-temposync" style="flex: 1; min-width: 140px;"></div>
        </div>
        <div id="drawer-sel-lfo1-syncnote"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo1-wave'), {
    paramId: deps.tParam('lfo1Wave'),
    label: 'LFO 1 WAVEFORM',
    options: [
      { value: 0, label: 'SAW', iconSvg: deps.WAVE_ICONS.saw },
      { value: 1, label: 'SQUARE', iconSvg: deps.WAVE_ICONS.square },
      { value: 2, label: 'TRIANGLE', iconSvg: deps.WAVE_ICONS.triangle },
      { value: 3, label: 'S&H', iconSvg: deps.WAVE_ICONS.sh }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo1-keysync'), {
    paramId: deps.tParam('lfo1KeySync'),
    label: 'KEY SYNC',
    options: [
      { value: 0, label: 'OFF' },
      { value: 1, label: 'TIMBRE' },
      { value: 2, label: 'VOICE' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo1-temposync'), {
    paramId: deps.tParam('lfo1TempoSync'),
    label: 'TEMPO SYNC',
    options: [
      { value: 0, label: 'OFF (FREE)' },
      { value: 1, label: 'ON (BPM)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo1-syncnote'), {
    paramId: deps.tParam('lfo1SyncNote'),
    label: 'SYNC NOTE DIVISION (15 VALUES)',
    options: LFO_SYNC_NOTES_15,
    layout: 'grid-5',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-lfo1freq'), {
    paramId: deps.tParam('lfo1Freq'), label: 'FREQUENCY', min: 0, max: 127, defaultValue: 30, size: 52,
    displayFormatter: (v) => `${(0.01 + Math.pow(v / 127, 2) * 20).toFixed(2)} Hz`
  });
}

export function renderLfo2Drawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>LFO 2: WAVEFORM &amp; FREQUENCY (TIMBRE ${deps.activeTimbre()})</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-lfo2-wave"></div>
        <div class="drawer-controls-row">
          <div id="drawer-ctrl-lfo2freq"></div>
        </div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>LFO 2 SYNCHRONIZATION</h3>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <div id="drawer-sel-lfo2-keysync" style="flex: 1; min-width: 140px;"></div>
          <div id="drawer-sel-lfo2-temposync" style="flex: 1; min-width: 140px;"></div>
        </div>
        <div id="drawer-sel-lfo2-syncnote"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo2-wave'), {
    paramId: deps.tParam('lfo2Wave'),
    label: 'LFO 2 WAVEFORM',
    options: [
      { value: 0, label: 'SAW', iconSvg: deps.WAVE_ICONS.saw },
      { value: 1, label: 'SQR+', iconSvg: deps.WAVE_ICONS.square },
      { value: 2, label: 'SINE', iconSvg: deps.WAVE_ICONS.sine },
      { value: 3, label: 'S&H', iconSvg: deps.WAVE_ICONS.sh }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo2-keysync'), {
    paramId: deps.tParam('lfo2KeySync'),
    label: 'KEY SYNC',
    options: [
      { value: 0, label: 'OFF' },
      { value: 1, label: 'TIMBRE' },
      { value: 2, label: 'VOICE' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo2-temposync'), {
    paramId: deps.tParam('lfo2TempoSync'),
    label: 'TEMPO SYNC',
    options: [
      { value: 0, label: 'OFF (FREE)' },
      { value: 1, label: 'ON (BPM)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-lfo2-syncnote'), {
    paramId: deps.tParam('lfo2SyncNote'),
    label: 'SYNC NOTE DIVISION (15 VALUES)',
    options: LFO_SYNC_NOTES_15,
    layout: 'grid-5',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-lfo2freq'), {
    paramId: deps.tParam('lfo2Freq'), label: 'FREQUENCY', min: 0, max: 127, defaultValue: 50, size: 52,
    displayFormatter: (v) => `${(0.01 + Math.pow(v / 127, 2) * 20).toFixed(2)} Hz`
  });
}
