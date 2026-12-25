// WebUI/src/ui/parts/lcdProgrammer-pages-menu-1.js — Edit Mode pages 1-8 (part of lcdProgrammer.js).
// Factory function takes the class instance so arrow functions can access `this.paramStore`, `this.bridge`, etc.

export function buildMenuPages1(instance) {
  const { paramStore } = instance;
  return [
    {
      id: 'common',
      pad: 1,
      title: 'P01: COMMON MODE',
      fields: ['TIMBRE'],
      getValue: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) return 'Vocoder (16-Band)';
        const tm = Math.round(paramStore.values.get('timbreMode') || 0);
        return ['Single (1T)', 'Split (2T)', 'Layer (2T)', 'Vocoder'][tm] || 'Single';
      },
      onIncrement: () => instance.stepTimbreMode(1),
      onDecrement: () => instance.stepTimbreMode(-1)
    },
    {
      id: 'voice',
      pad: 2,
      title: 'P02: VOICE ASSIGN',
      fields: ['ASSIGN'],
      getValue: () => {
        const pid = instance.tParam('voiceMode');
        const v = Math.round(paramStore.values.get(pid) ?? 1);
        return `T${instance.activeTimbre}: ${['Mono', 'Poly', 'Unison'][v] || 'Poly'}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('voiceMode'), 1, 0, 2),
      onDecrement: () => instance.stepParam(instance.tParam('voiceMode'), -1, 0, 2)
    },
    {
      id: 'pitch',
      pad: 3,
      title: 'P03: PITCH & GLIDE',
      fields: ['PORTA'],
      getValue: () => {
        const pid = instance.tParam('portamentoTime');
        const tr = Math.round(paramStore.values.get(instance.tParam('pitchTranspose')) ?? 0);
        return `T${instance.activeTimbre} Tr:${tr >= 0 ? '+' : ''}${tr} Porta:${Math.round(paramStore.values.get(pid) ?? 0)}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('portamentoTime'), 2, 0, 127),
      onDecrement: () => instance.stepParam(instance.tParam('portamentoTime'), -2, 0, 127)
    },
    {
      id: 'osc1',
      pad: 4,
      title: 'P04: OSCILLATOR 1',
      fields: ['WAVE'],
      getValue: () => {
        const pid = instance.tParam('osc1Wave');
        const w = Math.round(paramStore.values.get(pid) ?? 0);
        const names = ['Saw', 'Pulse', 'Tri', 'Sine', 'Vox', 'DWGS', 'Noise', 'AudioIn'];
        return `T${instance.activeTimbre} Wave: ${names[w] || 'Saw'}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('osc1Wave'), 1, 0, 7),
      onDecrement: () => instance.stepParam(instance.tParam('osc1Wave'), -1, 0, 7)
    },
    {
      id: 'osc2',
      pad: 5,
      title: 'P05: OSC 2 / IN 2',
      fields: ['WAVE'],
      getValue: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) {
          const g = Math.round(paramStore.values.get('vocoderGateSense') ?? 50);
          const hpf = Math.round(paramStore.values.get('vocoderHpfLevel') ?? 64);
          return `Gate:${g} HPF:${hpf}`;
        }
        const w = Math.round(paramStore.values.get(instance.tParam('osc2Wave')) ?? 0);
        const m = Math.round(paramStore.values.get(instance.tParam('osc2ModType')) ?? 0);
        return `T${instance.activeTimbre} ${['Saw', 'Sqr', 'Tri'][w] || 'Saw'} (${['Off', 'Ring', 'Sync', 'X-Mod'][m] || 'Off'})`;
      },
      onIncrement: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) instance.stepParam('vocoderGateSense', 2, 0, 127);
        else instance.stepParam(instance.tParam('osc2Wave'), 1, 0, 7);
      },
      onDecrement: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) instance.stepParam('vocoderGateSense', -2, 0, 127);
        else instance.stepParam(instance.tParam('osc2Wave'), -1, 0, 7);
      }
    },
    {
      id: 'filter',
      pad: 6,
      title: 'P06: FILTER VCF',
      fields: ['CUTOFF'],
      getValue: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) {
          const sh = ['-2', '-1', '0', '+1', '+2'][Math.round(paramStore.values.get('vocoderFormantShift') ?? 2)] || '0';
          const fc = Math.round(paramStore.values.get('vocoderCutoff') ?? 0);
          const res = Math.round(paramStore.values.get('vocoderResonance') ?? 64);
          return `Sh:${sh} Fc:${fc >= 0 ? '+' : ''}${fc} R:${res}`;
        }
        const pid = instance.tParam('filterCutoff');
        const rPid = instance.tParam('filterResonance');
        return `T${instance.activeTimbre} Cut:${Math.round(paramStore.values.get(pid) ?? 127)} Res:${Math.round(paramStore.values.get(rPid) ?? 0)}`;
      },
      onIncrement: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) instance.stepParam('vocoderCutoff', 2, -63, 63);
        else instance.stepParam(instance.tParam('filterCutoff'), 2, 0, 127);
      },
      onDecrement: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) instance.stepParam('vocoderCutoff', -2, -63, 63);
        else instance.stepParam(instance.tParam('filterCutoff'), -2, 0, 127);
      }
    },
    {
      id: 'amp',
      pad: 7,
      title: 'P07: AMPLIFIER VCA',
      fields: ['LEVEL'],
      getValue: () => {
        const pid = instance.tParam('ampLevel');
        const pan = Math.round(paramStore.values.get(instance.tParam('ampPan')) ?? 0);
        return `T${instance.activeTimbre} Vol:${Math.round(paramStore.values.get(pid) ?? 100)} Pan:${pan === 0 ? 'CNT' : (pan > 0 ? 'R' + pan : 'L' + Math.abs(pan))}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('ampLevel'), 2, 0, 127),
      onDecrement: () => instance.stepParam(instance.tParam('ampLevel'), -2, 0, 127)
    },
    {
      id: 'eg',
      pad: 8,
      title: 'P08: ENVELOPES EG',
      fields: ['DECAY'],
      getValue: () => {
        const a = Math.round(paramStore.values.get(instance.tParam('eg2Attack')) ?? 0);
        const d = Math.round(paramStore.values.get(instance.tParam('eg2Decay')) ?? 64);
        const s = Math.round(paramStore.values.get(instance.tParam('eg2Sustain')) ?? 127);
        const r = Math.round(paramStore.values.get(instance.tParam('eg2Release')) ?? 20);
        return `T${instance.activeTimbre} EG2 ${a}/${d}/${s}/${r}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('eg2Release'), 2, 0, 127),
      onDecrement: () => instance.stepParam(instance.tParam('eg2Release'), -2, 0, 127)
    }
  ];
}
