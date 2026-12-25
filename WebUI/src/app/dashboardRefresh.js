// WebUI/src/app/dashboardRefresh.js — Dashboard refresh helpers (part of app.js).
// < 60 L. Depende de ctx: paramStore, tParam, activeTimbre.

export function engineVoiceCount(ctx) {
  return Math.round(ctx.paramStore.get('synthMode') || 0) === 2 ? 16 : 4;
}

export function updateArpCard(ctx) {
  const txt = document.getElementById('val-arp-status');
  const on = (ctx.paramStore.get('arpOn') || 0) > 0.5;
  if (!txt) return;
  if (!on) {
    txt.textContent = 'OFF';
  } else {
    const types = ['Up', 'Down', 'Alt1', 'Alt2', 'Random', 'Trigger'];
    const t = types[ctx.paramStore.get('arpType') || 0] || 'Up';
    const r = ctx.paramStore.get('arpRange') || 1;
    const synthMode = ctx.paramStore.get('synthMode') || 0;
    if (synthMode !== 0) {
      const lastStep = ctx.paramStore.get('arpLastStep') || 8;
      let activeSteps = 0;
      for (let i = 1; i <= lastStep; i++) {
        if ((ctx.paramStore.get(`arpStep${i}`) ?? 1) > 0.5) activeSteps++;
      }
      txt.textContent = `ON (${t} / ${r} Oct) [${activeSteps}/${lastStep} Steps]`;
    } else {
      txt.textContent = `ON (${t} / ${r} Oct)`;
    }
  }
}

export function setupDashboardObservers(ctx) {
  const watchedParams = [
    'timbreMode', 'synthMode', 'synthVocoderMode', 'vocoderFormantShift', 'vocoderGateSense',
    'osc1Wave', 'osc1DwgsWave', 'osc2Wave', 'osc2ModType', 'mixOsc1Level', 'mixOsc2Level', 'mixNoiseLevel',
    'filterType', 'filterCutoff', 'filterResonance', 'filterEg1Int',
    'ampLevel', 'ampPan', 'eg1Attack', 'eg1Decay', 'eg1Sustain', 'eg1Release',
    'eg2Attack', 'eg2Decay', 'eg2Sustain', 'eg2Release',
    'lfo1Wave', 'lfo1Freq', 'lfo2Wave', 'lfo2Freq',
    'patch1Source', 'patch1Destination', 'patch1Intensity',
    'patch2Source', 'patch2Destination', 'patch2Intensity',
    'patch3Source', 'patch3Destination', 'patch3Intensity',
    'patch4Source', 'patch4Destination', 'patch4Intensity',
    'arpOn', 'arpType', 'arpRange', 'arpLastStep',
    'arpStep1', 'arpStep2', 'arpStep3', 'arpStep4', 'arpStep5', 'arpStep6', 'arpStep7', 'arpStep8',
    'modSeqOn', 'modSeqType', 'seq1Motion', 'seqLastStep',
    'modFxOn', 'modFxType', 'modFxDepth', 'delayOn', 'delayType', 'delayTime', 'eqLowGain', 'eqHighGain',
    'voiceMode', 'unisonDetune', 'portamentoOn', 'portamentoTime', 'masterVolume'
  ];

  watchedParams.forEach((baseId) => {
    ctx.paramStore.onChange(baseId, () => ctx.refreshAllDashboardCards(ctx));
    const t2Id = 't2' + baseId.charAt(0).toUpperCase() + baseId.slice(1);
    if (ctx.PARAM_LOOKUP[t2Id]) {
      ctx.paramStore.onChange(t2Id, () => ctx.refreshAllDashboardCards(ctx));
    }
  });

  ctx.refreshAllDashboardCards(ctx);
}
