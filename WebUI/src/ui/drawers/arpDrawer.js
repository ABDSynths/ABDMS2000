// WebUI/src/ui/drawers/arpDrawer.js — Arpeggiator drawer renderer (part of app.js).
// < 185 L. Depende de deps: paramStore, bridge, tParam, activeTimbre,
// effectiveArpResolution, formatArpResolutionDisplay, arpResolutionOptions.
// Usa helpers de ./arpParts.js.

import {
  ARP_RESOLUTIONS,
  buildArpMaskHtml,
  renderArpStepButtons,
  bindArpMaskButtons,
  bindArpProfileSwitchButtons,
} from './arpParts.js';

export function renderArpDrawer(container, deps) {
  const synthMode = deps.paramStore.get('synthMode') || 0;
  const isMaskSupported = synthMode !== 0;
  const maskSectionHtml = buildArpMaskHtml(deps);

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>ARPEGGIATOR STATE &amp; MODE</h3>
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div id="drawer-sel-arp-on"></div>
          <div id="drawer-sel-arp-latch"></div>
          <div id="drawer-sel-arp-keysync"></div>
          <div id="drawer-sel-arp-target"></div>
        </div>
        <div id="drawer-sel-arp-range" style="width: 100%;"></div>
        <div id="drawer-sel-arp-type" style="width: 100%;"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>TEMPO &amp; RHYTHMIC RESOLUTION</h3>
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div id="drawer-sel-arp-res" style="width: 100%;"></div>
        <div class="drawer-controls-row" style="display: flex; align-items: center; justify-content: center; gap: 48px; padding-top: 4px;">
          <div id="drawer-ctrl-arptempo"></div>
          <div id="drawer-ctrl-arpgate"></div>
          <div id="drawer-ctrl-arpswing"></div>
        </div>
      </div>
    </div>
    ${maskSectionHtml}
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-on'), {
    paramId: 'arpOn',
    label: 'ARPEGGIATOR',
    options: [{ value: 0, label: 'OFF' }, { value: 1, label: 'ON' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-latch'), {
    paramId: 'arpLatch',
    label: 'LATCH',
    options: [{ value: 0, label: 'OFF' }, { value: 1, label: 'ON' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-keysync'), {
    paramId: 'arpKeySync',
    label: 'KEY SYNC',
    options: [
      { value: 0, label: 'OFF (FREE RUN)' },
      { value: 1, label: 'ON (RESET ON KEY)' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-target'), {
    paramId: 'arpTarget',
    label: 'TARGET TIMBRE',
    options: [
      { value: 0, label: 'BOTH' },
      { value: 1, label: 'TIMBRE 1' },
      { value: 2, label: 'TIMBRE 2' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-range'), {
    paramId: 'arpRange',
    label: 'OCTAVE RANGE',
    options: [
      { value: 1, label: '1 OCT' },
      { value: 2, label: '2 OCT' },
      { value: 3, label: '3 OCT' },
      { value: 4, label: '4 OCT' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-type'), {
    paramId: 'arpType',
    label: 'ARPEGGIO TYPE',
    options: [
      { value: 0, label: 'UP' },
      { value: 1, label: 'DOWN' },
      { value: 2, label: 'ALT 1' },
      { value: 3, label: 'ALT 2' },
      { value: 4, label: 'RANDOM' },
      { value: 5, label: 'TRIGGER' }
    ],
    variant: 'strip',
    size: 'md',
  });

  const savedArpRes = deps.paramStore.get('arpResolution') || 3;
  const { effective, changed, effectiveLabel } = deps.effectiveArpResolution(savedArpRes, synthMode);
  const hasDivergence = changed;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-res'), {
    paramId: 'arpResolution',
    label: 'RESOLUTION',
    options: deps.arpResolutionOptions(synthMode),
    layout: 'grid-6',
    size: 'sm',
  });

  if (hasDivergence) {
    const warningDiv = document.createElement('div');
    warningDiv.id = 'arp-divergence-warning';
    warningDiv.style.cssText = 'display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid rgba(255,0,0,0.2); border-bottom: 1px solid rgba(255,0,0,0.2); background: rgba(255,0,0,0.04); margin: 8px 0;';
    warningDiv.innerHTML = `<span style="color: #ff0000; font-weight: bold;">S7: Divergencia detectada</span><span style="color: rgba(255,255,255,0.8);">Guardado: <strong>${deps.formatArpResolutionDisplay(savedArpRes, synthMode)}</strong></span><span style="color: rgba(255,255,255,0.8);">Efectivo: <strong>${effectiveLabel}</strong></span><button id="btn-arp-adopt-effective" class="card-action-btn" style="padding: 4px 8px; font-size: 10px;">Aplicar eficaz</button>`;
    const resSelector = container.querySelector('#drawer-sel-arp-res');
    if (resSelector && resSelector.parentElement) {
      resSelector.parentElement.insertBefore(warningDiv, resSelector.nextSibling);
    }
    container.querySelector('#btn-arp-adopt-effective')?.addEventListener('click', () => {
      deps.paramStore.set('arpResolution', effective);
      deps.bridge.setParam('arpResolution', effective);
      renderArpDrawer(container, deps);
    });
  }

  new deps.ABDKnob(container.querySelector('#drawer-ctrl-arptempo'), {
    paramId: 'arpTempo', label: 'TEMPO', min: 20, max: 300, defaultValue: 120, size: 50,
    displayFormatter: (v) => `${Math.round(v)} BPM`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-arpgate'), {
    paramId: 'arpGate', label: 'GATE TIME', min: 0, max: 127, defaultValue: 100, size: 50,
    displayFormatter: (v) => `${Math.round((v / 127) * 100)}%`
  });
  new deps.ABDKnob(container.querySelector('#drawer-ctrl-arpswing'), {
    paramId: 'arpSwing', label: 'SWING', min: -100, max: 100, defaultValue: 0, size: 50,
    isBipolar: true,
    displayFormatter: (v) => `${v > 0 ? '+' : ''}${Math.round(v)}%`
  });

  if (!isMaskSupported) {
    bindArpProfileSwitchButtons(container, deps);
  } else {
    renderArpStepButtons(container, deps);

    new deps.ABDSegmented(container.querySelector('#drawer-sel-arp-laststep'), {
      paramId: 'arpLastStep',
      label: 'PATTERN LENGTH (LAST STEP)',
      options: Array.from({ length: 16 }, (_, i) => ({
        value: i + 1,
        label: `${i + 1}`
      })),
      layout: 'grid-8',
      size: 'sm',
      onChange: () => {
        renderArpStepButtons(container, deps);
        deps.refreshMs2kBottomStrip();
      }
    });

    bindArpMaskButtons(container, deps);
  }
}
