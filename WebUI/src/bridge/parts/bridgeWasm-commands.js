// WebUI/src/bridge/parts/bridgeWasm-commands.js — Comandos al worklet WASM (parte de bridgeWasm.js).
export function noteOn(bridge, note, velocity = 0.8) {
  bridge._post({ type: 'NOTE_ON', note, velocity });
}

export function noteOff(bridge, note) {
  bridge._post({ type: 'NOTE_OFF', note });
}

export function allNotesOff(bridge) {
  bridge._post({ type: 'ALL_NOTES_OFF' });
}

export function midiCC(bridge, cc, value) {
  if (cc === 120 || cc === 123) {
    bridge.allNotesOff();
  }
}

export function pitchBend(bridge, value) {
  const clamped = Math.max(-1, Math.min(1, Number(value) || 0));
  bridge._post({ type: 'SET_PARAM', paramId: 'pitchBend', value: clamped });
}

export function modWheel(bridge, value) {
  const num = Number(value) || 0;
  const raw127 = num <= 1.0 ? num * 127.0 : Math.min(127.0, num);
  bridge._post({ type: 'SET_PARAM', paramId: 'modWheel', value: raw127 });
}

export function setParam(bridge, paramId, value) {
  bridge._post({ type: 'SET_PARAM', paramId, value });
}

export function setTempoBPM(bridge, bpm) {
  const clampedBpm = Math.max(20, Math.min(300, Number(bpm) || 120));
  bridge._post({ type: 'SET_PARAM', paramId: 'arpTempo', value: clampedBpm });
}

export function setAllParams(bridge, paramsObj) {
  if (!paramsObj) return;
  for (const [key, value] of Object.entries(paramsObj)) {
    bridge._post({ type: 'SET_PARAM', paramId: key, value });
  }
}
