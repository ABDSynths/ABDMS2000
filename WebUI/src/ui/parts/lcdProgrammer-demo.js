// WebUI/src/ui/parts/lcdProgrammer-demo.js — Demo sequence playback (part of lcdProgrammer.js).
import { paramStore } from '../../contracts/paramStore.js';

export function toggleDemoSequence(instance) {
  if (instance.isDemoPlaying) {
    instance.stopDemoSequence();
    instance.flashMessage('DEMO STOPPED', instance.getProgramLabel(), 1000);
  } else {
    instance.startDemoSequence();
  }
}

export function startDemoSequence(instance) {
  instance.stopDemoSequence();
  instance.isDemoPlaying = true;
  instance._demoStep = 0;
  document.getElementById('btn-lcd-demo')?.classList.add('active');

  // Classic Korg MS2000 Trance / Electro Demo Pattern (C minor / Eb / F / G)
  const demoPattern = [
    [48, 60, 67], [63], [60], [70],
    [48, 60, 68], [67], [63], [60],
    [44, 56, 63], [67], [68], [72],
    [43, 55, 62], [67], [71], [74]
  ];

  const playStep = () => {
    if (!instance.isDemoPlaying) return;
    for (const n of instance._demoActiveNotes) {
      instance.bridge.noteOff(n);
    }
    instance._demoActiveNotes = [];

    const notes = demoPattern[instance._demoStep % demoPattern.length] || [60];
    for (const n of notes) {
      instance.bridge.noteOn(n, 0.85);
      instance._demoActiveNotes.push(n);
    }
    instance._demoStep = (instance._demoStep + 1) % demoPattern.length;
  };

  const bpm = Math.max(40, Math.min(240, Math.round(paramStore.values.get('arpTempo') ?? 125)));
  const stepMs = Math.round((60000 / bpm) / 2); // 8th-note groove
  instance.flashMessage('♪ MS2000 DEMO ♪', `${instance.getProgramLabel()} (♩=${bpm})`, 1600);
  playStep();
  instance._demoTimer = setInterval(playStep, stepMs);
}

export function stopDemoSequence(instance) {
  if (instance._demoTimer) {
    clearInterval(instance._demoTimer);
    instance._demoTimer = null;
  }
  if (instance._demoActiveNotes.length > 0) {
    for (const n of instance._demoActiveNotes) {
      instance.bridge.noteOff(n);
    }
    instance._demoActiveNotes = [];
  }
  instance.isDemoPlaying = false;
  document.getElementById('btn-lcd-demo')?.classList.remove('active');
}
