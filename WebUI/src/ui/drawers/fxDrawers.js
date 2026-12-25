// WebUI/src/ui/drawers/fxDrawers.js — FX drawer renderers (part of app.js).
// < 180 L. Depende de deps: paramStore, ABDSegmented, ABDKnob.

export function renderModFxDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>MODULATION EFFECTS (CHORUS / ENSEMBLE / PHASER)</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-modfx-on"></div>
        <div id="drawer-sel-modfx-type"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>MOD FX PARAMETERS</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-modfxspeed"></div>
        <div id="drawer-ctrl-modfxdepth"></div>
        <div id="drawer-ctrl-modfxfb"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modfx-on'), {
    paramId: 'modFxOn',
    label: 'MOD FX POWER',
    options: [{ value: 0, label: 'BYPASS' }, { value: 1, label: 'ACTIVE (ON)' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modfx-type'), {
    paramId: 'modFxType',
    label: 'MODULATION TYPE',
    options: [
      { value: 0, label: 'CHORUS / FLANGER' },
      { value: 1, label: 'ENSEMBLE' },
      { value: 2, label: 'PHASER' }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-modfxspeed'), {
    paramId: 'modFxSpeed', label: 'SPEED', min: 0, max: 127, defaultValue: 40, size: 50
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-modfxdepth'), {
    paramId: 'modFxDepth', label: 'DEPTH', min: 0, max: 127, defaultValue: 64, size: 50
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-modfxfb'), {
    paramId: 'modFxFeedback', label: 'FEEDBACK', min: 0, max: 127, defaultValue: 0, size: 50
  });
}

export function renderDelayFxDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>STEREO DELAY</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-sel-delay-on"></div>
        <div id="drawer-sel-delay-type"></div>
        <div id="drawer-sel-delay-sync"></div>
        <div id="drawer-sel-delay-syncnote"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>DELAY TIME &amp; FEEDBACK</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-delaytime"></div>
        <div id="drawer-ctrl-delaydepth"></div>
        <div id="drawer-ctrl-delayfb"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-delay-on'), {
    paramId: 'delayOn',
    label: 'DELAY POWER',
    options: [{ value: 0, label: 'BYPASS' }, { value: 1, label: 'ACTIVE (ON)' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-delay-type'), {
    paramId: 'delayType',
    label: 'DELAY TYPE',
    options: [
      { value: 0, label: 'STEREO DELAY' },
      { value: 1, label: 'CROSS (PING-PONG)' },
      { value: 2, label: 'LEFT / RIGHT' }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-delay-sync'), {
    paramId: 'delayTempoSync',
    label: 'TEMPO SYNC',
    options: [{ value: 0, label: 'FREE (ms)' }, { value: 1, label: 'SYNC TO BPM' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-delay-syncnote'), {
    paramId: 'delaySyncNote',
    label: 'SYNC NOTE (DELAY FLAGS 0..3)',
    options: [
      { value: 0, label: '1/32' }, { value: 1, label: '1/24' }, { value: 2, label: '1/16' },
      { value: 3, label: '1/12' }, { value: 4, label: '3/32' }, { value: 5, label: '1/8' },
      { value: 6, label: '1/6' }, { value: 7, label: '3/16' }, { value: 8, label: '1/4' },
      { value: 9, label: '1/3' }, { value: 10, label: '3/8' }, { value: 11, label: '1/2' },
      { value: 12, label: '2/3' }, { value: 13, label: '3/4' }, { value: 14, label: '1/1' }
    ],
    layout: 'grid-6',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-delaytime'), {
    paramId: 'delayTime', label: 'TIME', min: 0, max: 127, defaultValue: 40, size: 50
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-delaydepth'), {
    paramId: 'delayDepth', label: 'DEPTH (WET)', min: 0, max: 127, defaultValue: 50, size: 50
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-delayfb'), {
    paramId: 'delayFeedback', label: 'FEEDBACK', min: 0, max: 127, defaultValue: 40, size: 50
  });
}

export function renderEqDrawer(container, deps) {
  const lowFreqs = [
    { value: 0, label: '160 Hz' }, { value: 1, label: '250 Hz' },
    { value: 2, label: '400 Hz' }, { value: 3, label: '600 Hz' }
  ];
  const highFreqs = [
    { value: 0, label: '4.0 kHz' }, { value: 1, label: '6.0 kHz' },
    { value: 2, label: '8.0 kHz' }, { value: 3, label: '12.0 kHz' }
  ];

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>MASTER EQUALIZER (2-BAND SHELVING)</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div style="display: flex; flex-direction: column; gap: 10px; align-items: center;">
          <div id="drawer-sel-eq-lowfreq" style="width: 100%;"></div>
          <div id="drawer-ctrl-eqlowgain"></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px; align-items: center;">
          <div id="drawer-sel-eq-highfreq" style="width: 100%;"></div>
          <div id="drawer-ctrl-eqhighgain"></div>
        </div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-eq-lowfreq'), {
    paramId: 'eqLowFreq',
    label: 'LOW FREQ',
    options: lowFreqs,
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eqlowgain'), {
    paramId: 'eqLowGain', label: 'LOW GAIN', min: 0, max: 127, defaultValue: 64, size: 50, isBipolar: true,
    displayFormatter: (v) => `${((v - 64) * (12 / 64)).toFixed(1)} dB`
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-eq-highfreq'), {
    paramId: 'eqHighFreq',
    label: 'HIGH FREQ',
    options: highFreqs,
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eqhighgain'), {
    paramId: 'eqHighGain', label: 'HIGH GAIN', min: 0, max: 127, defaultValue: 64, size: 50, isBipolar: true,
    displayFormatter: (v) => `${((v - 64) * (12 / 64)).toFixed(1)} dB`
  });
}
