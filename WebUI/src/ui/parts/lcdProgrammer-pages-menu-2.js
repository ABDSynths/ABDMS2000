// WebUI/src/ui/parts/lcdProgrammer-pages-menu-2.js — Edit Mode pages 9-16 (part of lcdProgrammer.js).
// Factory function takes the class instance so arrow functions can access `this.paramStore`, `this.bridge`, etc.

export function buildMenuPages2(instance) {
  const { paramStore } = instance;
  return [
    {
      id: 'lfo',
      pad: 9,
      title: 'P09: LFO 1 & 2',
      fields: ['FREQ'],
      getValue: () => {
        const pid = instance.tParam('lfo1Freq');
        return `T${instance.activeTimbre} LFO1 Spd: ${Math.round(paramStore.values.get(pid) ?? 30)}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('lfo1Freq'), 2, 0, 127),
      onDecrement: () => instance.stepParam(instance.tParam('lfo1Freq'), -2, 0, 127)
    },
    {
      id: 'patch',
      pad: 10,
      title: 'P10: PATCH / CH LVL',
      fields: ['INT'],
      getValue: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) {
          return `Vocoder 16-Ch Levels`;
        }
        const pid = instance.tParam('patch1Intensity');
        const v = Math.round(paramStore.values.get(pid) ?? 0);
        return `T${instance.activeTimbre} P1 Int: ${v >= 0 ? '+' : ''}${v}`;
      },
      onIncrement: () => instance.stepParam(instance.tParam('patch1Intensity'), 1, -63, 63),
      onDecrement: () => instance.stepParam(instance.tParam('patch1Intensity'), -1, -63, 63)
    },
    {
      id: 'seq',
      pad: 11,
      title: 'P11: MOD SEQ / PAN',
      fields: ['SEQ'],
      getValue: () => {
        const voc = Math.round(paramStore.values.get('synthVocoderMode') || 0);
        if (voc === 1) {
          return `Vocoder 16-Ch Panpot`;
        }
        const on = Math.round(paramStore.values.get('modSeqOn') || 0);
        const len = Math.round(paramStore.values.get(instance.tParam('seqLastStep')) || 16);
        return `ModSeq: ${on ? 'ON' : 'OFF'} (Len:${len})`;
      },
      onIncrement: () => instance.stepParam('modSeqOn', 1, 0, 1),
      onDecrement: () => instance.stepParam('modSeqOn', -1, 0, 1)
    },
    {
      id: 'modfx',
      pad: 12,
      title: 'P12: MOD EFFECTS',
      fields: ['TYPE'],
      getValue: () => {
        const t = Math.round(paramStore.values.get('modFxType') || 0);
        return ['Chorus/Flanger', 'Ensemble', 'Phaser'][t] || 'Chorus';
      },
      onIncrement: () => instance.stepParam('modFxType', 1, 0, 2),
      onDecrement: () => instance.stepParam('modFxType', -1, 0, 2)
    },
    {
      id: 'delayfx',
      pad: 13,
      title: 'P13: DELAY FX',
      fields: ['TYPE'],
      getValue: () => {
        const d = Math.round(paramStore.values.get('delayType') || 0);
        return ['Stereo Delay', 'Cross Delay', 'L/R Delay'][d] || 'Stereo';
      },
      onIncrement: () => instance.stepParam('delayType', 1, 0, 2),
      onDecrement: () => instance.stepParam('delayType', -1, 0, 2)
    },
    {
      id: 'eq',
      pad: 14,
      title: 'P14: EQUALIZER',
      fields: ['GAIN'],
      getValue: () => {
        const lg = Math.round(paramStore.values.get('eqLowGain') ?? 64) - 64;
        const hg = Math.round(paramStore.values.get('eqHighGain') ?? 64) - 64;
        return `Lo:${lg >= 0 ? '+' : ''}${lg} Hi:${hg >= 0 ? '+' : ''}${hg}`;
      },
      onIncrement: () => instance.stepParam('eqHighGain', 2, 0, 127),
      onDecrement: () => instance.stepParam('eqHighGain', -2, 0, 127)
    },
    {
      id: 'arp',
      pad: 15,
      title: 'P15: ARPEGGIATOR',
      fields: ['ARP'],
      getValue: () => {
        const on = Math.round(paramStore.values.get('arpOn') || 0);
        const t = Math.round(paramStore.values.get('arpType') || 0);
        const types = ['Up', 'Down', 'Alt1', 'Alt2', 'Random', 'Trigger'];
        return `${on ? 'ON' : 'OFF'} (${types[t] || 'Up'})`;
      },
      onIncrement: () => instance.stepParam('arpOn', 1, 0, 1),
      onDecrement: () => instance.stepParam('arpOn', -1, 0, 1)
    },
    {
      id: 'utility',
      pad: 16,
      title: 'P16: UTILITY',
      fields: ['SYSEX'],
      getValue: () => '[COPY / WRITE / SYSEX]',
      onIncrement: () => bridge.send('exportSysexProgram', {}),
      onDecrement: () => bridge.send('exportSysexProgram', {})
    }
  ];
}
