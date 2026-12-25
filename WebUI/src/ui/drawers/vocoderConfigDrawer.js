// WebUI/src/ui/drawers/vocoderConfigDrawer.js — Vocoder configuration drawer renderer (part of app.js).
// < 130 L. Depende de deps: paramStore, ABDSegmented, ABDKnob.

export function renderVocoderConfigDrawer(container, deps) {
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>MODE &amp; FORMANT CONTROL</h3>
      <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 8px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div id="drawer-sel-vocoder-mode"></div>
          <div id="drawer-sel-vocoder-hold"></div>
        </div>
        <div id="drawer-sel-vocoder-shift"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>SYNTHESIS FILTER &amp; FC MODULATION</h3>
      <div class="drawer-controls-row" style="margin-bottom: 10px;">
        <div id="drawer-ctrl-voccutoff"></div>
        <div id="drawer-ctrl-vocres"></div>
        <div id="drawer-ctrl-vocmodint"></div>
        <div id="drawer-ctrl-vocefsense"></div>
      </div>
      <div id="drawer-sel-vocoder-modsrc"></div>
    </div>
    <div class="drawer-section-card">
      <h3>AUDIO IN, GATE &amp; SIBILANCE (HPF)</h3>
      <div style="margin-bottom: 10px;">
        <div id="drawer-sel-vocoder-hpfgate"></div>
      </div>
      <div class="drawer-controls-row">
        <div id="drawer-ctrl-vochpf"></div>
        <div id="drawer-ctrl-vocgate"></div>
        <div id="drawer-ctrl-vocthresh"></div>
        <div id="drawer-ctrl-vocdirect"></div>
      </div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-vocoder-mode'), {
    paramId: 'synthVocoderMode',
    label: 'VOICE MODE',
    options: [
      { value: 0, label: 'SYNTH' },
      { value: 1, label: 'VOCODER' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-vocoder-hold'), {
    paramId: 'vocoderHold',
    label: 'FORMANT HOLD',
    options: [
      { value: 0, label: 'LIVE' },
      { value: 1, label: 'HOLD (FREEZE)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-vocoder-shift'), {
    paramId: 'vocoderFormantShift',
    label: 'FORMANT SHIFT',
    options: [
      { value: 0, label: '-2 (LOW)' },
      { value: 1, label: '-1' },
      { value: 2, label: '0 (NORM)' },
      { value: 3, label: '+1' },
      { value: 4, label: '+2 (HIGH)' }
    ],
    variant: 'strip',
    size: 'md',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-voccutoff'), {
    paramId: 'vocoderCutoff', label: 'FC OFFSET', min: -63, max: 63, defaultValue: 0, bipolar: true, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocres'), {
    paramId: 'vocoderResonance', label: 'RESONANCE', min: 0, max: 127, defaultValue: 64, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocmodint'), {
    paramId: 'vocoderModInt', label: 'FC MOD INT', min: -63, max: 63, defaultValue: 0, bipolar: true, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocefsense'), {
    paramId: 'vocoderEfSense', label: 'E.F. SENSE', min: 0, max: 127, defaultValue: 64, size: 46
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-vocoder-modsrc'), {
    paramId: 'vocoderModSource',
    label: 'FC MOD SOURCE',
    options: [
      { value: 0, label: 'EG1' },
      { value: 1, label: 'EG2' },
      { value: 2, label: 'LFO1' },
      { value: 3, label: 'LFO2' },
      { value: 4, label: 'VEL' },
      { value: 5, label: 'KBD' },
      { value: 6, label: 'BEND' },
      { value: 7, label: 'WHEEL' }
    ],
    variant: 'grid',
    columns: 4,
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-vocoder-hpfgate'), {
    paramId: 'vocoderHpfGate',
    label: 'HPF GATE (SIBILANCE)',
    options: [
      { value: 0, label: 'DISABLE (DIRECT HI)' },
      { value: 1, label: 'ENABLE (NOISE GATE)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vochpf'), {
    paramId: 'vocoderHpfLevel', label: 'HPF LEVEL', min: 0, max: 127, defaultValue: 64, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocgate'), {
    paramId: 'vocoderGateSense', label: 'GATE SENSE', min: 0, max: 127, defaultValue: 50, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocthresh'), {
    paramId: 'vocoderThreshold', label: 'THRESHOLD', min: 0, max: 127, defaultValue: 12, size: 46
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-vocdirect'), {
    paramId: 'vocoderDirectLevel', label: 'DIRECT LVL', min: 0, max: 127, defaultValue: 0, size: 46
  });
}
