// WebUI/src/ui/drawers/pitchGlobalDrawers.js — Pitch & Global Master drawer renderers (part of app.js).
// < 125 L. Depende de deps: paramStore, tParam, activeTimbre, ABDSegmented, ABDKnob.

export function renderPitchDrawer(container, deps) {
  const scaleTypes = [
    { value: 0, label: 'EQUAL' },
    { value: 1, label: 'PURE MAJ' },
    { value: 2, label: 'PURE MIN' },
    { value: 3, label: 'ARABIC' },
    { value: 4, label: 'PYTHAG' },
    { value: 5, label: 'WERCK' },
    { value: 6, label: 'KIRNBG' },
    { value: 7, label: 'SLENDRO' },
    { value: 8, label: 'PELOG' },
    { value: 9, label: 'USER' }
  ];
  const scaleKeys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((k, idx) => ({
    value: idx,
    label: k
  }));

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>PORTAMENTO (GLIDE) &amp; PITCH BEND (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row" style="align-items: center;">
        <div id="drawer-sel-porta-on" style="flex: 1; max-width: 150px;"></div>
        <div id="drawer-ctrl-portatime"></div>
        <div id="drawer-ctrl-bendrange"></div>
        <div id="drawer-ctrl-vibratoint"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>TIMBRE TUNING (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-transpose"></div>
        <div id="drawer-ctrl-pitchtune"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>PROGRAM SCALE TEMPERAMENT &amp; KEY</h3>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div id="drawer-sel-scale-type"></div>
        <div id="drawer-sel-scale-key"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-porta-on'), {
    paramId: deps.tParam('portamentoOn'),
    label: 'PORTAMENTO',
    options: [{ value: 0, label: 'OFF' }, { value: 1, label: 'ON' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-portatime'), {
    paramId: deps.tParam('portamentoTime'), label: 'PORTA TIME', min: 0, max: 127, defaultValue: 0, size: 48
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-bendrange'), {
    paramId: deps.tParam('pitchBendRange'), label: 'BEND RANGE', min: -12, max: 12, defaultValue: 2, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)} st`
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vibratoint'), {
    paramId: deps.tParam('vibratoInt'), label: 'VIBRATO INT', min: -63, max: 63, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-transpose'), {
    paramId: deps.tParam('pitchTranspose'), label: 'TRANSPOSE', min: -24, max: 24, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)} st`
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-pitchtune'), {
    paramId: deps.tParam('pitchTune'), label: 'FINE TUNE', min: -50, max: 50, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)} c`
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-scale-type'), {
    paramId: 'scaleType',
    label: 'TEMPERAMENT SCALE',
    options: scaleTypes,
    layout: 'grid-5',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-scale-key'), {
    paramId: 'scaleKey',
    label: 'SCALE KEY',
    options: scaleKeys,
    layout: 'grid-6',
    size: 'sm',
  });
}

export function renderGlobalMasterDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>MASTER VOLUME &amp; ASSIGNABLE CONTROLLERS</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-mastervol"></div>
        <div id="drawer-ctrl-pedal"></div>
        <div id="drawer-ctrl-assign-switch"></div>
      </div>
    </div>
  `;

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-mastervol'), {
    paramId: 'masterVolume', label: 'MASTER VOL', min: 0, max: 1, defaultValue: 0.8, size: 54,
    displayFormatter: (v) => `${Math.round(v * 100)}%`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-pedal'), {
    paramId: 'assignablePedal', label: 'ASSIGN PEDAL', min: 0, max: 127, defaultValue: 0, size: 54
  });

  new deps.ABDSegmented(container.querySelector('#drawer-ctrl-assign-switch'), {
    paramId: 'assignableSwitch',
    label: 'ASSIGN SWITCH',
    options: [
      { value: 0, label: 'OFF' },
      { value: 1, label: 'ON' }
    ],
    variant: 'strip',
    size: 'md',
  });
}
