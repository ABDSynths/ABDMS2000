// WebUI/src/ui/drawers/mixerDrawer.js — Audio Mixer drawer renderer (part of app.js).
// < 30 L. Depende de deps: paramStore, tParam, activeTimbre, ABDKnob.

export function renderMixerDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>AUDIO MIXER LEVELS (TIMBRE ${deps.activeTimbre()})</h3>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-mixosc1"></div>
        <div id="drawer-ctrl-mixosc2"></div>
        <div id="drawer-ctrl-mixnoise"></div>
      </div>
    </div>
  `;

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-mixosc1'), {
    paramId: deps.tParam('mixOsc1Level'), label: 'OSC 1 VOL', min: 0, max: 127, defaultValue: 127, size: 54
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-mixosc2'), {
    paramId: deps.tParam('mixOsc2Level'), label: 'OSC 2 VOL', min: 0, max: 127, defaultValue: 0, size: 54
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-mixnoise'), {
    paramId: deps.tParam('mixNoiseLevel'), label: 'NOISE VOL', min: 0, max: 127, defaultValue: 0, size: 54
  });
}
