// WebUI/src/ui/parts/lcdProgrammer-pages-global.js — 6 Global Mode pages (part of lcdProgrammer.js).
// Factory function takes the class instance so arrow functions can access `this.paramStore`, `this.bridge`, etc.

export function buildGlobalPages(instance) {
  const { paramStore, bridge } = instance;
  return [
    {
      id: 'g_tune',
      title: 'G01: MASTER TUNE',
      getParamId: () => 'masterVolume',
      getValue: () => {
        const tune = Number(instance.globalState.masterTune || 440.0).toFixed(1);
        const vol = Math.round((paramStore.values.get('masterVolume') ?? 0.8) * 100);
        return `A4=${tune}Hz  Master:${vol}%`;
      },
      onIncrement: () => {
        instance.globalState.masterTune = Math.min(450.0, Math.round((instance.globalState.masterTune + 0.5) * 10) / 10);
      },
      onDecrement: () => {
        instance.globalState.masterTune = Math.max(430.0, Math.round((instance.globalState.masterTune - 0.5) * 10) / 10);
      }
    },
    {
      id: 'g_transpose',
      title: 'G02: KEY TRANSPOSE',
      getParamId: () => 'pitchTranspose',
      getValue: () => {
        const tr = Math.round(paramStore.values.get('pitchTranspose') ?? 0);
        return `Global Transpose: ${tr >= 0 ? '+' : ''}${tr} st`;
      },
      onIncrement: () => instance.stepParam('pitchTranspose', 1, -24, 24),
      onDecrement: () => instance.stepParam('pitchTranspose', -1, -24, 24)
    },
    {
      id: 'g_position',
      title: 'G03: POSITION / LOCAL',
      getValue: () => `Pos: ${instance.globalState.position} (Local:ON)`,
      onIncrement: () => {
        instance.globalState.position = instance.globalState.position === 'PostKBD' ? 'PreTG' : 'PostKBD';
      },
      onDecrement: () => {
        instance.globalState.position = instance.globalState.position === 'PostKBD' ? 'PreTG' : 'PostKBD';
      }
    },
    {
      id: 'g_midich',
      title: 'G04: MIDI CHANNEL',
      getValue: () => `Global MIDI Ch: ${String(instance.globalState.midiCh).padStart(2, '0')}`,
      onIncrement: () => {
        instance.globalState.midiCh = Math.min(16, (instance.globalState.midiCh || 1) + 1);
        if (typeof instance.onGlobalMidiChannelChanged === 'function') {
          instance.onGlobalMidiChannelChanged(instance.globalState.midiCh);
        }
      },
      onDecrement: () => {
        instance.globalState.midiCh = Math.max(1, (instance.globalState.midiCh || 1) - 1);
        if (typeof instance.onGlobalMidiChannelChanged === 'function') {
          instance.onGlobalMidiChannelChanged(instance.globalState.midiCh);
        }
      }
    },
    {
      id: 'g_clock',
      title: 'G05: MIDI CLOCK',
      getValue: () => {
        const bpm = Math.round(paramStore.values.get('arpTempo') ?? 120);
        return `Clock: ${instance.globalState.clockMode} (♩=${bpm})`;
      },
      onIncrement: () => {
        const modes = ['Auto', 'Internal', 'External'];
        const idx = (modes.indexOf(instance.globalState.clockMode) + 1) % modes.length;
        instance.globalState.clockMode = modes[idx];
      },
      onDecrement: () => {
        const modes = ['Auto', 'Internal', 'External'];
        const idx = (modes.indexOf(instance.globalState.clockMode) - 1 + modes.length) % modes.length;
        instance.globalState.clockMode = modes[idx];
      }
    },
    {
      id: 'g_dump',
      title: 'G06: SYSEX DATA DUMP',
      getValue: () => 'Press +/YES to Dump Patch',
      onIncrement: () => {
        bridge.send('exportSysexProgram', {});
        instance.flashMessage('SYSEX DUMP', '1 PROGRAM TRANSMITTED', 1400);
      },
      onDecrement: () => {
        bridge.send('exportSysexBank', {});
        instance.flashMessage('SYSEX DUMP', 'ALL DATA TRANSMITTED', 1400);
      }
    }
  ];
}
