// WebUI/src/ui/drawers/egDrawers.js — Envelope drawer renderers (part of app.js).
// < 70 L. Depende de deps: paramStore, tParam, activeTimbre, ABDKnob, ABDSegmented.

export function renderEg1Drawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>ENVELOPE 1: FILTER &amp; PITCH ADSR (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-eg1a"></div>
        <div id="drawer-ctrl-eg1d"></div>
        <div id="drawer-ctrl-eg1s"></div>
        <div id="drawer-ctrl-eg1r"></div>
        <div id="drawer-sel-eg1-reset"></div>
      </div>
    </div>
  `;
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg1a'), {
    paramId: deps.tParam('eg1Attack'), label: 'ATTACK', min: 0, max: 127, defaultValue: 0, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg1d'), {
    paramId: deps.tParam('eg1Decay'), label: 'DECAY', min: 0, max: 127, defaultValue: 64, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg1s'), {
    paramId: deps.tParam('eg1Sustain'), label: 'SUSTAIN', min: 0, max: 127, defaultValue: 0, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg1r'), {
    paramId: deps.tParam('eg1Release'), label: 'RELEASE', min: 0, max: 127, defaultValue: 40, size: 48
  });
  new deps.ABDSegmented(container.querySelector('#drawer-sel-eg1-reset'), {
    paramId: deps.tParam('eg1Reset'),
    label: 'RESET',
    options: [{ value: 0, label: 'CONTINUE' }, { value: 1, label: 'FROM ZERO' }],
    variant: 'strip',
    size: 'sm',
  });
}

export function renderEg2Drawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>ENVELOPE 2: AMPLITUDE ADSR (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-eg2a"></div>
        <div id="drawer-ctrl-eg2d"></div>
        <div id="drawer-ctrl-eg2s"></div>
        <div id="drawer-ctrl-eg2r"></div>
        <div id="drawer-sel-eg2-reset"></div>
      </div>
    </div>
  `;
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg2a'), {
    paramId: deps.tParam('eg2Attack'), label: 'ATTACK', min: 0, max: 127, defaultValue: 0, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg2d'), {
    paramId: deps.tParam('eg2Decay'), label: 'DECAY', min: 0, max: 127, defaultValue: 64, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg2s'), {
    paramId: deps.tParam('eg2Sustain'), label: 'SUSTAIN', min: 0, max: 127, defaultValue: 127, size: 48
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-eg2r'), {
    paramId: deps.tParam('eg2Release'), label: 'RELEASE', min: 0, max: 127, defaultValue: 20, size: 48
  });
  new deps.ABDSegmented(container.querySelector('#drawer-sel-eg2-reset'), {
    paramId: deps.tParam('eg2Reset'),
    label: 'RESET',
    options: [{ value: 0, label: 'CONTINUE' }, { value: 1, label: 'FROM ZERO' }],
    variant: 'strip',
    size: 'sm',
  });
}
