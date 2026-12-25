// WebUI/src/ui/drawers/modSeqDrawer.js — Mod Sequencer drawer renderer (part of app.js).
// < 185 L. Depende de deps: paramStore, bridge, tParam, activeTimbre, activeModSeqTrack,
// ms2kStripSeqMode, refreshMs2kBottomStrip, currentTheme.
// Usa helpers de ./modSeqParts.js.

import {
  renderStepBars,
  bindModSeqMacroButtons,
  bindModSeqTrackTabs,
  MODSEQ_DESTINATIONS_31,
} from './modSeqParts.js';

export function renderModSeqDrawer(container, deps) {
  const isMicrokorg = (deps.paramStore.get('synthMode') === 1) || (deps.currentTheme() === 'microkorg');
  if (isMicrokorg) {
    container.innerHTML = `
      <div class="drawer-section-card" style="text-align: center; padding: 24px 16px;">
        <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: rgba(255, 170, 0, 0.15); color: #ffaa00; margin-bottom: 14px;">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h3 style="color: #ffaa00; margin: 0 0 8px 0; border: none; padding: 0;">MODULATION SEQUENCER UNAVAILABLE</h3>
        <p style="color: rgba(255,255,255,0.7); max-width: 440px; margin: 0 auto 14px auto; font-size: 13px; line-height: 1.5;">
          The hardware <strong>microKORG</strong> does not include a physical Modulation Sequencer (exclusive to the Korg MS2000 16-key step architecture).
        </p>
        <p style="color: rgba(255,255,255,0.45); font-size: 12px; margin: 0 auto 18px auto; max-width: 420px;">
          Switch your active profile to <strong>MS2000</strong> or <strong>ADVANCED</strong> to enable 3-track 16-step parameter motion recording.
        </p>
        <button id="btn-modseq-switch-profile" class="card-action-btn" style="padding: 7px 16px; margin: 0 auto; font-size: 12px;">SWITCH TO MS2000 PROFILE</button>
      </div>
    `;
    container.querySelector('#btn-modseq-switch-profile')?.addEventListener('click', () => {
      deps.paramStore.set('synthMode', 0);
      deps.bridge.setParam('synthMode', 0);
    });
    return;
  }

  const modSeqResolutions = [
    { value: 0, label: '1/48' }, { value: 1, label: '1/32' }, { value: 2, label: '1/24' },
    { value: 3, label: '1/16' }, { value: 4, label: '1/12' }, { value: 5, label: '1/8' },
    { value: 6, label: '1/6' },  { value: 7, label: '1/4' },  { value: 8, label: '1/3' }, { value: 9, label: '1/2' }
  ];

  const getDestShortName = (trk) => {
    const destId = deps.tParam(`seq${trk}Dest`);
    const knobId = deps.tParam(`seq${trk}Knob`);
    const knobVal = Math.round(deps.paramStore.get(destId) ?? deps.paramStore.get(knobId) ?? 0);
    const entry = MODSEQ_DESTINATIONS_31[knobVal];
    return entry ? entry.label.replace(/^\d+:\s*/, '') : 'None';
  };

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>MOD SEQUENCER GLOBAL (TIMBRE ${deps.activeTimbre()})</h3>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
          <div id="drawer-sel-modseq-on"></div>
          <div id="drawer-sel-modseq-runmode"></div>
          <div id="drawer-sel-modseq-keysync"></div>
        </div>
        <div id="drawer-sel-modseq-type"></div>
        <div id="drawer-sel-modseq-res"></div>
        <div id="drawer-sel-modseq-laststep"></div>
      </div>
    </div>

    <div class="drawer-section-card" id="modseq-track-editor-card">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
        <div style="display: flex; gap: 6px;" id="modseq-track-tabs">
          <button type="button" class="card-action-btn modseq-trk-tab ${deps.activeModSeqTrack() === 1 ? 'is-editing-btn' : ''}" data-trk="1" style="padding: 5px 10px; font-size: 11px;">
            SEQ 1: <span id="modseq-tab-dest-1">${getDestShortName(1)}</span>
          </button>
          <button type="button" class="card-action-btn modseq-trk-tab ${deps.activeModSeqTrack() === 2 ? 'is-editing-btn' : ''}" data-trk="2" style="padding: 5px 10px; font-size: 11px;">
            SEQ 2: <span id="modseq-tab-dest-2">${getDestShortName(2)}</span>
          </button>
          <button type="button" class="card-action-btn modseq-trk-tab ${deps.activeModSeqTrack() === 3 ? 'is-editing-btn' : ''}" data-trk="3" style="padding: 5px 10px; font-size: 11px;">
            SEQ 3: <span id="modseq-tab-dest-3">${getDestShortName(3)}</span>
          </button>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 12px; align-items: end; margin-bottom: 12px;">
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 10px; font-weight: 700; letter-spacing: 0.08em; color: rgba(255,255,255,0.65);">TRACK ${deps.activeModSeqTrack()} DESTINATION (KNOB ASSIGN)</label>
          <select id="modseq-dest-select" style="background: #0d131d; color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 5px; padding: 6px 8px; font-size: 12px; font-weight: 600; outline: none; cursor: pointer;">
            ${MODSEQ_DESTINATIONS_31.map((d) => `<option value="${d.value}">${d.label}</option>`).join('')}
          </select>
        </div>
        <div id="drawer-sel-modseq-motion"></div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 4px; flex-wrap: wrap;">
        <span style="font-size: 10px; color: rgba(255,255,255,0.55); font-family: var(--font-mono);">DRAG ACROSS BARS TO PAINT STEPS (-63..+63) &bull; DOUBLE-CLICK = 0</span>
        <div style="display: flex; gap: 4px; flex-wrap: wrap;">
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="clear" style="padding: 3px 7px; font-size: 10px;">CLEAR</button>
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="ramp-up" style="padding: 3px 7px; font-size: 10px;">RAMP &nearr;</button>
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="ramp-down" style="padding: 3px 7px; font-size: 10px;">RAMP &searr;</button>
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="sine" style="padding: 3px 7px; font-size: 10px;">SINE</button>
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="invert" style="padding: 3px 7px; font-size: 10px;">INVERT</button>
          <button type="button" class="card-action-btn modseq-macro-btn" data-macro="random" style="padding: 3px 7px; font-size: 10px;">RANDOM</button>
        </div>
      </div>

      <div id="modseq-bars-grid" style="display: grid; grid-template-columns: repeat(16, 1fr); gap: 4px; height: 150px; background: rgba(7, 10, 15, 0.85); border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; padding: 8px 6px; user-select: none; touch-action: none;"></div>
    </div>
  `;

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-on'), {
    paramId: 'modSeqOn',
    label: 'MOD SEQ',
    options: [{ value: 0, label: 'OFF' }, { value: 1, label: 'ON' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-runmode'), {
    paramId: deps.tParam('seqRunMode'),
    label: 'RUN MODE',
    options: [{ value: 0, label: 'LOOP' }, { value: 1, label: '1-SHOT' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-keysync'), {
    paramId: deps.tParam('seqKeySync'),
    label: 'KEY SYNC',
    options: [{ value: 0, label: 'OFF' }, { value: 1, label: 'TIMB' }, { value: 2, label: 'VOICE' }],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-type'), {
    paramId: 'modSeqType',
    label: 'SEQUENCE DIRECTION',
    options: [
      { value: 0, label: 'FORWARD' },
      { value: 1, label: 'REVERSE' },
      { value: 2, label: 'BOUNCE' },
      { value: 3, label: 'RANDOM' }
    ],
    variant: 'strip',
    size: 'sm',
  });

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-res'), {
    paramId: 'modSeqResolution',
    label: 'TIME RESOLUTION',
    options: modSeqResolutions,
    layout: 'grid-5',
    size: 'sm',
  });

  const trkDestParam = deps.tParam(`seq${deps.activeModSeqTrack()}Dest`);
  const trkKnobParam = deps.tParam(`seq${deps.activeModSeqTrack()}Knob`);
  const trkMotionParam = deps.tParam(`seq${deps.activeModSeqTrack()}Motion`);

  const destSelect = container.querySelector('#modseq-dest-select');
  if (destSelect) {
    destSelect.value = String(Math.round(deps.paramStore.get(trkDestParam) ?? deps.paramStore.get(trkKnobParam) ?? 0));
    destSelect.addEventListener('change', () => {
      const nextDest = parseInt(destSelect.value, 10) || 0;
      deps.paramStore.set(trkDestParam, nextDest);
      deps.bridge.setParam(trkDestParam, nextDest);
      deps.paramStore.set(trkKnobParam, nextDest);
      deps.bridge.setParam(trkKnobParam, nextDest);
      const tabSpan = container.querySelector(`#modseq-tab-dest-${deps.activeModSeqTrack()}`);
      if (tabSpan) tabSpan.textContent = getDestShortName(deps.activeModSeqTrack());
    });
  }

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-motion'), {
    paramId: trkMotionParam,
    label: `TRACK ${deps.activeModSeqTrack()} MOTION`,
    options: [{ value: 0, label: 'STEP' }, { value: 1, label: 'SMOOTH' }],
    variant: 'strip',
    size: 'sm',
  });

  renderStepBars(container, deps);

  new deps.ABDSegmented(container.querySelector('#drawer-sel-modseq-laststep'), {
    paramId: deps.tParam('seqLastStep'),
    label: 'LAST STEP (1..16)',
    options: Array.from({ length: 16 }, (_, i) => ({
      value: i + 1,
      label: `${i + 1}`
    })),
    layout: 'grid-8',
    size: 'sm',
    onChange: () => {
      renderStepBars(container, deps);
      deps.refreshMs2kBottomStrip();
    }
  });

  bindModSeqTrackTabs(container, deps);
  bindModSeqMacroButtons(container, deps);
}
