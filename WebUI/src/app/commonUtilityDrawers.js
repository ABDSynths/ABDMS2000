// WebUI/src/app/commonUtilityDrawers.js — Drawers comunes y utilitarios (part of app.js).
// < 110 L. Depende de ctx: paramStore, bridge, themeIdOfSynthMode, themeSwitcher,
// applyThemeEffects, refreshAllDashboardCards, copyTimbre1To2, copyTimbre2To1,
// swapTimbres1And2, triggerSysexFileInput, toggleLiveSysExInspector, openMidiConfigModal,
// firmwareUpdaterModal, diagnosticModal, lcdProgrammer, buildMs2kModeReadout.

export function renderCommonDrawer(container, ctx) {
  const scaleTypes = [
    { value: 0, label: 'EQUAL' },
    { value: 1, label: 'PURE MAJ' },
    { value: 2, label: 'PURE MIN' },
    { value: 3, label: 'ARABIC' },
    { value: 4, label: 'PYTHAG' },
    { value: 5, label: 'WERCK' },
    { value: 6, label: 'KIRNBG' },
    { value: 7, label: 'SLENDRO' },
    { value: 8, label: 'PELOG' },
    { value: 9, label: 'USER' }
  ];
  const scaleKeys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((k, idx) => ({
    value: idx,
    label: k
  }));

  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>PAGE 01: COMMON VOICE MODE &amp; ENGINE PROFILE</h3>
      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px;">
        <div id="drawer-common-timbre-mode"></div>
        <div id="drawer-common-vocoder-mode"></div>
        <div id="drawer-common-synth-profile"></div>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>PROGRAM SCALE TEMPERAMENT &amp; KEY</h3>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div id="drawer-common-scale-type"></div>
        <div id="drawer-common-scale-key"></div>
      </div>
    </div>
  `;

  new ctx.ABDSegmented(container.querySelector('#drawer-common-timbre-mode'), {
    paramId: 'timbreMode',
    label: 'VOICE MODE (SINGLE / SPLIT / LAYER)',
    options: [
      { value: 0, label: 'SINGLE (1T)' },
      { value: 1, label: 'SPLIT (2T)' },
      { value: 2, label: 'LAYER (2T)' }
    ],
    variant: 'strip',
    size: 'md',
    onChange: () => {
      ctx.paramStore.set('synthVocoderMode', 0);
      ctx.bridge.setParam('synthVocoderMode', 0);
      ctx.refreshAllDashboardCards();
    }
  });

  new ctx.ABDSegmented(container.querySelector('#drawer-common-vocoder-mode'), {
    paramId: 'synthVocoderMode',
    label: 'SYNTH / 16-BAND VOCODER MODE',
    options: [
      { value: 0, label: 'SYNTHESIZER' },
      { value: 1, label: '16-BAND VOCODER' }
    ],
    variant: 'strip',
    size: 'md',
    onChange: () => {
      ctx.refreshAllDashboardCards();
    }
  });

  new ctx.ABDSegmented(container.querySelector('#drawer-common-synth-profile'), {
    paramId: 'synthMode',
    label: 'HARDWARE ENGINE PROFILE',
    options: [
      { value: 0, label: 'MS2000 (4V)' },
      { value: 1, label: 'microKORG (4V)' },
      { value: 2, label: 'ADVANCED (16V)' }
    ],
    variant: 'strip',
    size: 'md',
    onChange: (val) => {
      const targetTheme = ctx.themeIdOfSynthMode(val);
      if (ctx.themeSwitcher()) {
        ctx.themeSwitcher().setValue(targetTheme);
      } else {
        ctx.applyThemeEffects(targetTheme, Number(val));
      }
    }
  });

  new ctx.ABDSegmented(container.querySelector('#drawer-common-scale-type'), {
    paramId: 'scaleType',
    label: 'TEMPERAMENT SCALE',
    options: scaleTypes,
    layout: 'grid-5',
    size: 'sm',
  });

  new ctx.ABDSegmented(container.querySelector('#drawer-common-scale-key'), {
    paramId: 'scaleKey',
    label: 'SCALE KEY',
    options: scaleKeys,
    layout: 'grid-6',
    size: 'sm',
  });
}

export function renderUtilityDrawer(container, ctx) {
  const prog = ctx.lcdProgrammer()?.getCurrentProgram?.() || { id: 'A.01', name: 'Init Program' };
  container.innerHTML = `
    <div class="drawer-section-card">
      <h3>PAGE 16: TIMBRE EDIT UTILITIES (${prog.id} ${prog.name})</h3>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px;">
        <button type="button" id="util-btn-copy-t1-t2" class="card-action-btn" style="padding: 8px;">COPY T1 &rarr; T2</button>
        <button type="button" id="util-btn-copy-t2-t1" class="card-action-btn" style="padding: 8px;">COPY T2 &rarr; T1</button>
        <button type="button" id="util-btn-swap-timbres" class="card-action-btn" style="padding: 8px; border-color: var(--color-accent); color: var(--color-accent);">SWAP T1 &harr; T2</button>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
        <button type="button" id="util-btn-write" class="card-action-btn" style="padding: 8px; background: #d62828; color: #fff; border-color: #ff4d5a;">WRITE PATCH</button>
        <button type="button" id="util-btn-compare" class="card-action-btn" style="padding: 8px;">COMPARE A/B</button>
        <button type="button" id="util-btn-init" class="card-action-btn" style="padding: 8px;">INIT PATCH</button>
        <button type="button" id="util-btn-random" class="card-action-btn" style="padding: 8px;">RANDOMIZE</button>
      </div>
    </div>
    <div class="drawer-section-card">
      <h3>SYSEX DUMP, FIRMWARE 1.07 &amp; DIAGNOSTICS</h3>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
        <button type="button" id="util-btn-export-syx" class="card-action-btn" style="padding: 8px;">EXPORT .SYX DUMP</button>
        <button type="button" id="util-btn-import-syx" class="card-action-btn" style="padding: 8px;">IMPORT .SYX FILE</button>
        <button type="button" id="util-btn-sysex-inspector" class="card-action-btn" style="padding: 8px;">LIVE SYSEX INSPECTOR</button>
        <button type="button" id="util-btn-midi-setup" class="card-action-btn" style="padding: 8px;">MIDI PORTS &amp; CLOCK</button>
        <button type="button" id="util-btn-firmware" class="card-action-btn" style="padding: 8px;">FIRMWARE 1.07 UPDATER</button>
        <button type="button" id="util-btn-diagnostics" class="card-action-btn" style="padding: 8px;">DSP DIAGNOSTICS &amp; SCOPE</button>
      </div>
    </div>
  `;

  container.querySelector('#util-btn-copy-t1-t2')?.addEventListener('click', () => ctx.copyTimbre1To2());
  container.querySelector('#util-btn-copy-t2-t1')?.addEventListener('click', () => ctx.copyTimbre2To1());
  container.querySelector('#util-btn-swap-timbres')?.addEventListener('click', () => ctx.swapTimbres1And2());
  container.querySelector('#util-btn-write')?.addEventListener('click', () => ctx.lcdProgrammer()?.writeCurrentProgram());
  container.querySelector('#util-btn-compare')?.addEventListener('click', () => {
    ctx.lcdProgrammer()?.toggleCompare();
    ctx.refreshAllDashboardCards();
  });
  container.querySelector('#util-btn-init')?.addEventListener('click', () => ctx.handleMenuAction('new-patch'));
  container.querySelector('#util-btn-random')?.addEventListener('click', () => ctx.handleMenuAction('randomize-patch'));
  container.querySelector('#util-btn-export-syx')?.addEventListener('click', () => ctx.bridge.send('exportSysexProgram', {}));
  container.querySelector('#util-btn-import-syx')?.addEventListener('click', () => ctx.triggerSysexFileInput());
  container.querySelector('#util-btn-sysex-inspector')?.addEventListener('click', () => ctx.toggleLiveSysExInspector());
  container.querySelector('#util-btn-midi-setup')?.addEventListener('click', () => ctx.openMidiConfigModal('devices'));
  container.querySelector('#util-btn-firmware')?.addEventListener('click', () => ctx.firmwareUpdaterModal?.open());
  container.querySelector('#util-btn-diagnostics')?.addEventListener('click', () => ctx.diagnosticModal?.open());
}
