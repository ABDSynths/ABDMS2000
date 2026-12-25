// WebUI/src/bridge/parts/bridgeCore-api.js — API pública de BridgeCore (parte de bridgeCore.js).
import { paramStore } from '../../contracts/paramStore.js';

export function BridgeCoreAPI(instance) {
  function setParam(paramId, value) {
    paramStore.set(paramId, value);
    instance.send('setParam', { paramId, value });
  }

  function beginGesture(paramId) {
    if (!paramId) return;
    instance.send('beginGesture', { paramId });
  }

  function endGesture(paramId) {
    if (!paramId) return;
    instance.send('endGesture', { paramId });
  }

  function noteOn(note, velocity = 0.8) {
    instance.send('noteOn', { note, velocity });
  }

  function noteOff(note, velocity = 0.0) {
    instance.send('noteOff', { note, velocity });
  }

  function allNotesOff() {
    instance.send('allNotesOff');
  }

  function setDiagnosticTone(point, frequency = 440.0, level = 0.25) {
    instance.send('setDiagnosticTone', { point, frequency, level });
  }

  function triggerDiagnosticNote(note, velocity = 0.8, isNoteOn = true) {
    instance.send('triggerDiagnosticNote', { note, velocity, isNoteOn });
  }

  function setDiagnosticBypass(stage, enabled = false) {
    instance.send('setDiagnosticBypass', { stage, enabled });
  }

  function resetDiagnosticBypasses() {
    instance.send('resetDiagnosticBypasses', {});
  }

  function pitchBend(value) {
    instance.send('pitchBend', { value });
  }

  function modWheel(value) {
    instance.send('modWheel', { value });
  }

  function setTempoBPM(bpm) {
    instance.send('setTempoBPM', { bpm });
  }

  function sendMidiCC(cc, value) {
    if (instance.isWebView) {
      window.__JUCE__.backend.emitEvent('nativeEvent', { action: 'sendMidiCC', cc, value });
    } else {
      instance.wasmBridge.midiCC(cc, value);
    }
  }

  return { setParam, beginGesture, endGesture, noteOn, noteOff, allNotesOff, setDiagnosticTone, triggerDiagnosticNote, setDiagnosticBypass, resetDiagnosticBypasses, pitchBend, modWheel, setTempoBPM, sendMidiCC };
}
