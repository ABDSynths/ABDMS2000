// WebUI/src/ui/drawers/modSeqParts.js — Mod Sequencer drawer helper parts (part of app.js).
// < 110 L. Depende de deps: paramStore, bridge, tParam, activeTimbre, activeModSeqTrack,
// refreshMs2kBottomStrip, MODSEQ_DESTINATIONS_31.

export function renderStepBars(container, deps) {
  const barsGrid = container.querySelector('#modseq-bars-grid');
  if (!barsGrid) return;

  const lastStepParam = deps.tParam('seqLastStep');
  const lastStep = Math.round(deps.paramStore.get(lastStepParam) || 16);
  barsGrid.innerHTML = '';

  let isPainting = false;

  const setStepFromPointer = (stepIdx, clientY, colEl) => {
    const rect = colEl.querySelector('.modseq-bar-track').getBoundingClientRect();
    const rel = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    const val = Math.round(rel * 126 - 63);
    const stepParamId = deps.tParam(`seq${deps.activeModSeqTrack()}Step${stepIdx}`);
    deps.paramStore.set(stepParamId, val);
    deps.bridge.setParam(stepParamId, val);
    updateSingleBarVisual(colEl, val);
    deps.refreshMs2kBottomStrip();
  };

  const updateSingleBarVisual = (colEl, val) => {
    const fill = colEl.querySelector('.modseq-bar-fill');
    const valLbl = colEl.querySelector('.modseq-bar-val');
    const v = Math.max(-63, Math.min(63, Math.round(val)));
    if (valLbl) valLbl.textContent = v > 0 ? `+${v}` : `${v}`;
    if (fill) {
      const pct = (Math.abs(v) / 63) * 50;
      if (v >= 0) {
        fill.style.bottom = '50%';
        fill.style.top = 'auto';
        fill.style.height = `${pct}%`;
        fill.style.background = 'linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)';
      } else {
        fill.style.top = '50%';
        fill.style.bottom = 'auto';
        fill.style.height = `${pct}%`;
        fill.style.background = 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)';
      }
    }
  };

  for (let s = 1; s <= 16; s++) {
    const stepParamId = deps.tParam(`seq${deps.activeModSeqTrack()}Step${s}`);
    const curVal = Math.round(deps.paramStore.get(stepParamId) || 0);
    const inRange = s <= lastStep;

    const col = document.createElement('div');
    col.className = 'modseq-bar-col';
    col.dataset.step = String(s);
    col.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;
      opacity: ${inRange ? '1' : '0.32'};
      cursor: pointer;
    `;

    col.innerHTML = `
      <span style="font-size: 9px; font-family: var(--font-mono); color: rgba(255,255,255,0.55); margin-bottom: 3px;">${s}</span>
      <div class="modseq-bar-track" style="position: relative; flex: 1; width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
        <div style="position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(255,255,255,0.22); z-index: 1;"></div>
        <div class="modseq-bar-fill" style="position: absolute; left: 1px; right: 1px; border-radius: 2px; transition: height 0.04s linear;"></div>
      </div>
      <span class="modseq-bar-val" style="font-size: 9px; font-family: var(--font-mono); color: #e2e8f0; margin-top: 3px; font-weight: 700;">0</span>
    `;

    updateSingleBarVisual(col, curVal);

    col.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      isPainting = true;
      setStepFromPointer(s, e.clientY, col);
    });

    col.addEventListener('pointerenter', (e) => {
      if (isPainting || e.buttons === 1) {
        setStepFromPointer(s, e.clientY, col);
      }
    });

    col.addEventListener('pointermove', (e) => {
      if (isPainting || e.buttons === 1) {
        setStepFromPointer(s, e.clientY, col);
      }
    });

    col.addEventListener('dblclick', () => {
      deps.paramStore.set(stepParamId, 0);
      deps.bridge.setParam(stepParamId, 0);
      updateSingleBarVisual(col, 0);
      deps.refreshMs2kBottomStrip();
    });

    barsGrid.appendChild(col);
  }

  window.addEventListener('pointerup', () => {
    isPainting = false;
  }, { once: true });
}

export function bindModSeqMacroButtons(container, deps) {
  container.querySelectorAll('.modseq-macro-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const macro = btn.dataset.macro;
      const track = deps.activeModSeqTrack();
      for (let s = 1; s <= 16; s++) {
        const stepParamId = deps.tParam(`seq${track}Step${s}`);
        const cur = Math.round(deps.paramStore.get(stepParamId) || 0);
        let next = 0;
        if (macro === 'clear') next = 0;
        else if (macro === 'ramp-up') next = Math.round(-63 + ((s - 1) / 15) * 126);
        else if (macro === 'ramp-down') next = Math.round(63 - ((s - 1) / 15) * 126);
        else if (macro === 'sine') next = Math.round(Math.sin(((s - 1) / 16) * Math.PI * 2) * 63);
        else if (macro === 'invert') next = Math.max(-63, Math.min(63, -cur));
        else if (macro === 'random') next = Math.round((Math.random() * 126) - 63);
        deps.paramStore.set(stepParamId, next);
        deps.bridge.setParam(stepParamId, next);
      }
      renderStepBars(container, deps);
      deps.refreshMs2kBottomStrip();
    });
  });
}

export function bindModSeqTrackTabs(container, deps) {
  container.querySelectorAll('.modseq-trk-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      deps._activeModSeqTrack = parseInt(btn.dataset.trk, 10) || 1;
      if (deps.ms2kStripSeqMode() > 0) {
        deps._ms2kStripSeqMode = deps._activeModSeqTrack;
      }
      deps.refreshMs2kBottomStrip();
    });
  });
}

export const MODSEQ_DESTINATIONS_31 = [
  { value: 0,  label: '00: None (Off)' },
  { value: 1,  label: '01: Pitch' },
  { value: 2,  label: '02: Step Pitch' },
  { value: 3,  label: '03: OSC 1 Ctrl 1' },
  { value: 4,  label: '04: OSC 1 Ctrl 2' },
  { value: 5,  label: '05: OSC 2 Semitone' },
  { value: 6,  label: '06: OSC 2 Fine Tune' },
  { value: 7,  label: '07: Mixer OSC 1 Level' },
  { value: 8,  label: '08: Mixer OSC 2 Level' },
  { value: 9,  label: '09: Mixer Noise Level' },
  { value: 10, label: '10: Filter Cutoff' },
  { value: 11, label: '11: Filter Resonance' },
  { value: 12, label: '12: Filter EG1 Int' },
  { value: 13, label: '13: Filter Key Track' },
  { value: 14, label: '14: Amp Level' },
  { value: 15, label: '15: Amp Panpot' },
  { value: 16, label: '16: EG 1 Attack' },
  { value: 17, label: '17: EG 1 Decay' },
  { value: 18, label: '18: EG 1 Sustain' },
  { value: 19, label: '19: EG 1 Release' },
  { value: 20, label: '20: EG 2 Attack' },
  { value: 21, label: '21: EG 2 Decay' },
  { value: 22, label: '22: EG 2 Sustain' },
  { value: 23, label: '23: EG 2 Release' },
  { value: 24, label: '24: LFO 1 Frequency' },
  { value: 25, label: '25: LFO 2 Frequency' },
  { value: 26, label: '26: V-Patch 1 Int' },
  { value: 27, label: '27: V-Patch 2 Int' },
  { value: 28, label: '28: V-Patch 3 Int' },
  { value: 29, label: '29: V-Patch 4 Int' },
  { value: 30, label: '30: Portamento Time' }
];
