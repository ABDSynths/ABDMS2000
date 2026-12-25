// WebUI/src/ui/drawers/modMatrixDrawer.js — Mod Matrix drawer renderer (part of app.js).
// < 75 L. Depende de deps: paramStore, tParam, activeTimbre, ABDSegmented, ABDKnob.

export function renderModMatrixDrawer(container, deps) {
  const sources = [
    { value: 0, label: 'EG1' },
    { value: 1, label: 'EG2' },
    { value: 2, label: 'LFO1' },
    { value: 3, label: 'LFO2' },
    { value: 4, label: 'VEL' },
    { value: 5, label: 'KBD' },
    { value: 6, label: 'BEND' },
    { value: 7, label: 'MOD' }
  ];

  const dests = [
    { value: 0, label: 'PITCH' },
    { value: 1, label: 'OSC2' },
    { value: 2, label: 'CTRL1' },
    { value: 3, label: 'NOISE' },
    { value: 4, label: 'CUTOFF' },
    { value: 5, label: 'AMP' },
    { value: 6, label: 'PAN' },
    { value: 7, label: 'LFO2' }
  ];

  let slotsHtml = '';
  for (let s = 1; s <= 4; s++) {
    slotsHtml += `
      <div class="patch-slot-card" style="margin-bottom: 14px; background: rgba(14, 19, 29, 0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 12px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <span class="patch-slot-badge">PATCH ${s}</span>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div id="drawer-ctrl-patch${s}-int"></div>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div id="drawer-patch${s}-src-sel"></div>
          <div id="drawer-patch${s}-dest-sel"></div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>VIRTUAL MODULATION MATRIX: 4 SLOTS (TIMBRE ${deps.activeTimbre()})</h3>
      ${slotsHtml}
    </div>
  `;

  for (let s = 1; s <= 4; s++) {
    new deps.ABDSegmented(container.querySelector(`#drawer-patch${s}-src-sel`), {
      paramId: deps.tParam(`patch${s}Source`),
      label: 'SOURCE',
      options: sources,
      layout: 'grid-8',
      size: 'sm',
    });

    new deps.ABDSegmented(container.querySelector(`#drawer-patch${s}-dest-sel`), {
      paramId: deps.tParam(`patch${s}Destination`),
      label: 'DESTINATION',
      options: dests,
      layout: 'grid-8',
      size: 'sm',
    });

    new deps.ABDKnob(container.querySelector(`#drawer-ctrl-patch${s}-int`), {
      paramId: deps.tParam(`patch${s}Intensity`), label: 'INT', min: -63, max: 63, defaultValue: 0, size: 40, isBipolar: true,
      displayFormatter: (v) => `${Math.round(v)}`
    });
  }
}
