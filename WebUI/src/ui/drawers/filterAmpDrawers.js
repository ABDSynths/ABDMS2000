// WebUI/src/ui/drawers/filterAmpDrawers.js — Filter & Amp drawer renderers (part of app.js).
// < 115 L. Depende de deps: paramStore, tParam, activeTimbre, ABDSegmented, ABDKnob, FILTER_ICONS.

export function renderFilterMainDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>FILTER TYPE &amp; FREQUENCY RESPONSE (TIMBRE ${deps.activeTimbre()})</h3>
      <div id="drawer-sel-filter-type" style="margin-bottom: 14px;"></div>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-cutoff"></div>
        <div id="drawer-ctrl-reso"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-filter-type'), {
    paramId: deps.tParam('filterType'),
    label: 'FILTER TYPE',
    options: [
      { value: 0, label: 'LPF 24dB', iconSvg: deps.FILTER_ICONS.lpf24 },
      { value: 1, label: 'LPF 12dB', iconSvg: deps.FILTER_ICONS.lpf12 },
      { value: 2, label: 'BPF 12dB', iconSvg: deps.FILTER_ICONS.bpf12 },
      { value: 3, label: 'HPF 12dB', iconSvg: deps.FILTER_ICONS.hpf12 }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-cutoff'), {
    paramId: deps.tParam('filterCutoff'), label: 'CUTOFF', min: 0, max: 127, defaultValue: 127, size: 56,
    displayFormatter: (v) => {
      const hz = Math.round(20 * Math.pow(1000, v / 127));
      return hz >= 1000 ? `${(hz / 1000).toFixed(1)} kHz` : `${hz} Hz`;
    }
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-reso'), {
    paramId: deps.tParam('filterResonance'), label: 'RESONANCE', min: 0, max: 127, defaultValue: 0, size: 56
  });
}

export function renderFilterModDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>CUTOFF MODULATION: EG1 / KEY / VEL (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-eg1int"></div>
        <div id="drawer-ctrl-keytrack"></div>
        <div id="drawer-ctrl-velsens"></div>
      </div>
    </div>
  `;

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg1int'), {
    paramId: deps.tParam('filterEg1Int'), label: 'EG1 INT', min: -63, max: 63, defaultValue: 0, size: 52, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-keytrack'), {
    paramId: deps.tParam('filterKeyTrack'), label: 'KEY TRACK', min: -63, max: 63, defaultValue: 0, size: 52, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-velsens'), {
    paramId: deps.tParam('filterVelo'), label: 'VEL SENS', min: -63, max: 63, defaultValue: 0, size: 52, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
}

export function renderAmpMainDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>VCA AMPLIFIER &amp; DISTORTION (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row" style="align-items: center;">
        <div id="drawer-ctrl-amplevel"></div>
        <div id="drawer-ctrl-amppan"></div>
        <div id="drawer-ctrl-ampdist" style="min-width: 110px; max-width: 140px;"></div>
        <div id="drawer-ctrl-ampgate" style="min-width: 130px; max-width: 170px;"></div>
        <div id="drawer-ctrl-ampkeytrack"></div>
        <div id="drawer-ctrl-ampvelo"></div>
      </div>
    </div>
  `;

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-amplevel'), {
    paramId: deps.tParam('ampLevel'), label: 'AMP LEVEL', min: 0, max: 127, defaultValue: 100, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-amppan'), {
    paramId: deps.tParam('ampPan'), label: 'PAN', min: -64, max: 63, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
  new deps.ABDSegmented(container.querySelector('#drawer-ctrl-ampdist'), {
    paramId: deps.tParam('ampDistortion'),
    label: 'DISTORTION',
    options: [
      { value: 0, label: 'OFF' },
      { value: 1, label: 'ON' }
    ],
    variant: 'strip',
    size: 'sm',
  });
  new deps.ABDSegmented(container.querySelector('#drawer-ctrl-ampgate'), {
    paramId: deps.tParam('ampGate'),
    label: 'AMP SWITCH',
    options: [
      { value: 0, label: 'EG2' },
      { value: 1, label: 'GATE (ORGAN)' }
    ],
    variant: 'strip',
    size: 'sm',
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-ampkeytrack'), {
    paramId: deps.tParam('ampKeyTrack'), label: 'KEY TRACK', min: -63, max: 63, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-ampvelo'), {
    paramId: deps.tParam('ampVelo'), label: 'VEL SENS', min: -63, max: 63, defaultValue: 0, size: 48, isBipolar: true,
    displayFormatter: (v) => `${Math.round(v)}`
  });
}
