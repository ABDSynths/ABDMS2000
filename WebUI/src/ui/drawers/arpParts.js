// WebUI/src/ui/drawers/arpParts.js — Arpeggiator drawer helper parts (part of app.js).
// < 150 L. Depende de deps: paramStore, bridge, tParam, activeTimbre, effectiveArpResolution,
// formatArpResolutionDisplay, arpResolutionOptions.

export const ARP_RESOLUTIONS = [
  { value: 0, label: '1/48' },
  { value: 1, label: '1/32' },
  { value: 2, label: '1/24' },
  { value: 3, label: '1/16' },
  { value: 4, label: '1/12' },
  { value: 5, label: '1/8' },
  { value: 6, label: '1/6' },
  { value: 7, label: '1/4' },
  { value: 8, label: '1/3' },
  { value: 9, label: '1/2' },
  { value: 10, label: '1/1' }
];

export function buildArpMaskHtml(deps) {
  const synthMode = deps.paramStore.get('synthMode') || 0;
  const isMaskSupported = synthMode !== 0;

  if (!isMaskSupported) {
    return `
      <div class="drawer-section-card" style="border: 1px dashed rgba(255, 170, 0, 0.35); background: rgba(255, 170, 0, 0.04);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <h3 style="margin: 0; border: none; padding: 0; color: #ffaa00;">STEP RHYTHM MASK (8 STEPS)</h3>
          <span class="card-badge" style="background: rgba(255, 170, 0, 0.15); color: #ffaa00; border: 1px solid rgba(255, 170, 0, 0.3); font-size: 10px; padding: 2px 6px; border-radius: 4px;">microKORG / ADVANCED</span>
        </div>
        <p style="color: rgba(255,255,255,0.7); font-size: 12px; margin: 0 0 12px 0; line-height: 1.5;">
          The hardware <strong>MS2000</strong> plays arpeggiator notes continuously without rhythmic step gating (it relies on its dedicated 3-track Modulation Sequencer). 
          The 8-step rhythm mask (individual step mutes &amp; pattern length) is a signature feature of the <strong>microKORG</strong> and <strong>ADVANCED</strong> engine profiles.
        </p>
        <div style="display: flex; gap: 8px;">
          <button id="btn-arp-switch-microkorg" class="card-action-btn" style="flex: 1; padding: 7px 12px; font-size: 11px;">SWITCH TO microKORG PROFILE</button>
          <button id="btn-arp-switch-advanced" class="card-action-btn" style="flex: 1; padding: 7px 12px; font-size: 11px;">SWITCH TO ADVANCED PROFILE</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="drawer-section-card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h3 style="margin: 0; border: none; padding: 0;">STEP RHYTHM MASK (8 STEPS)</h3>
        <span class="card-badge" style="background: rgba(0, 230, 118, 0.15); color: #00e676; border: 1px solid rgba(0, 230, 118, 0.35); font-size: 10px; padding: 2px 6px; border-radius: 4px;">
          ${synthMode === 1 ? 'microKORG ENGINE' : 'ADVANCED ENGINE'}
        </span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px;">
          <div id="drawer-sel-arp-laststep" style="flex: 1; min-width: 180px;"></div>
          <div style="display: flex; gap: 6px; align-self: flex-end; margin-bottom: 2px;">
            <button id="btn-arp-mask-all" class="card-action-btn" style="padding: 5px 10px; font-size: 11px;" title="Activate all 8 steps">ALL ON</button>
            <button id="btn-arp-mask-odd" class="card-action-btn" style="padding: 5px 10px; font-size: 11px;" title="Odd steps (1, 3, 5, 7)">ODD</button>
            <button id="btn-arp-mask-even" class="card-action-btn" style="padding: 5px 10px; font-size: 11px;" title="Even steps (2, 4, 6, 8)">EVEN</button>
            <button id="btn-arp-mask-invert" class="card-action-btn" style="padding: 5px 10px; font-size: 11px;" title="Invert current step mutes">INVERT</button>
          </div>
        </div>
        <div id="arp-rhythm-steps-container" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; margin-top: 4px;"></div>
      </div>
    </div>
  `;
}

export function renderArpStepButtons(container, deps) {
  const stepsContainer = container.querySelector('#arp-rhythm-steps-container');
  if (!stepsContainer) return;

  const lastStep = deps.paramStore.get('arpLastStep') ?? 8;
  stepsContainer.innerHTML = '';

  for (let s = 1; s <= 8; s++) {
    const isActive = (deps.paramStore.get(`arpStep${s}`) ?? 1) > 0.5;
    const isWithinLength = s <= lastStep;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `arp-step-btn ${isActive ? 'active' : 'rest'} ${!isWithinLength ? 'out-of-range' : ''}`;
    btn.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 2px;
      background: ${isActive ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 255, 255, 0.03)'};
      border: 1px solid ${isActive ? 'rgba(0, 230, 118, 0.3)' : 'rgba(255, 255, 255, 0.1)'};
      border-radius: 6px;
      cursor: ${isWithinLength ? 'pointer' : 'not-allowed'};
      opacity: ${isWithinLength ? '1' : '0.3'};
      transition: all 0.15s ease;
      user-select: none;
    `;

    btn.innerHTML = `
      <span style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.8); font-family: monospace;">${s}</span>
      <div style="width: 14px; height: 6px; border-radius: 3px; background: ${isActive ? '#00e676' : 'rgba(255,255,255,0.15)'}; box-shadow: ${isActive ? '0 0 8px rgba(0,230,118,0.8)' : 'none'}; border: 1px solid rgba(0,0,0,0.5);"></div>
      <span style="font-size: 9px; font-weight: 600; letter-spacing: 0.5px; color: ${isActive ? '#00e676' : 'rgba(255,255,255,0.4)'};">${isActive ? 'PLAY' : 'REST'}</span>
    `;

    if (isWithinLength) {
      btn.addEventListener('click', () => {
        const current = (deps.paramStore.get(`arpStep${s}`) ?? 1) > 0.5 ? 1 : 0;
        const nextVal = current === 1 ? 0 : 1;
        deps.paramStore.set(`arpStep${s}`, nextVal);
        deps.bridge.setParam(`arpStep${s}`, nextVal);
        renderArpStepButtons(container, deps);
      });
    }

    stepsContainer.appendChild(btn);
  }
}

export function bindArpMaskButtons(container, deps) {
  container.querySelector('#btn-arp-mask-all')?.addEventListener('click', () => {
    for (let s = 1; s <= 8; s++) {
      deps.paramStore.set(`arpStep${s}`, 1);
      deps.bridge.setParam(`arpStep${s}`, 1);
    }
    renderArpStepButtons(container, deps);
  });

  container.querySelector('#btn-arp-mask-odd')?.addEventListener('click', () => {
    for (let s = 1; s <= 8; s++) {
      const val = (s % 2 === 1) ? 1 : 0;
      deps.paramStore.set(`arpStep${s}`, val);
      deps.bridge.setParam(`arpStep${s}`, val);
    }
    renderArpStepButtons(container, deps);
  });

  container.querySelector('#btn-arp-mask-even')?.addEventListener('click', () => {
    for (let s = 1; s <= 8; s++) {
      const val = (s % 2 === 0) ? 1 : 0;
      deps.paramStore.set(`arpStep${s}`, val);
      deps.bridge.setParam(`arpStep${s}`, val);
    }
    renderArpStepButtons(container, deps);
  });

  container.querySelector('#btn-arp-mask-invert')?.addEventListener('click', () => {
    for (let s = 1; s <= 8; s++) {
      const cur = (deps.paramStore.get(`arpStep${s}`) ?? 1) > 0.5 ? 1 : 0;
      const val = cur === 1 ? 0 : 1;
      deps.paramStore.set(`arpStep${s}`, val);
      deps.bridge.setParam(`arpStep${s}`, val);
    }
    renderArpStepButtons(container, deps);
  });
}

export function bindArpProfileSwitchButtons(container, deps) {
  container.querySelector('#btn-arp-switch-microkorg')?.addEventListener('click', () => {
    deps.paramStore.set('synthMode', 1);
    deps.bridge.setParam('synthMode', 1);
  });
  container.querySelector('#btn-arp-switch-advanced')?.addEventListener('click', () => {
    deps.paramStore.set('synthMode', 2);
    deps.bridge.setParam('synthMode', 2);
  });
}
