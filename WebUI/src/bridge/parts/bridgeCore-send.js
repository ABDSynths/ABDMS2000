// WebUI/src/bridge/parts/bridgeCore-send.js — send() y routing de acciones (parte de bridgeCore.js).
import { announcesHostModel, hostModelPayload, answersHostInfo, hostInfoPayload } from '../../contracts/hostModel.js';

const IS_DEV = import.meta.env?.DEV === true;

export function BridgeCoreSend(instance) {
  function send(action, payload = {}) {
    const msg = { action, ...payload };
    if (instance.isWebView) {
      window.__JUCE__.backend.emitEvent('nativeEvent', msg);
    } else if (announcesHostModel(action)) {
      instance.emitLocal('hostModel', hostModelPayload());
    } else if (answersHostInfo(action)) {
      instance.emitLocal('hostInfo', hostInfoPayload());
    } else {
      switch (action) {
        case 'setParam':
          instance.wasmBridge.setParam(payload.paramId, payload.value);
          break;
        case 'noteOn':
          instance.wasmBridge.noteOn(payload.note, payload.velocity);
          break;
        case 'noteOff':
          instance.wasmBridge.noteOff(payload.note);
          break;
        case 'allNotesOff':
          instance.wasmBridge.allNotesOff();
          break;
        case 'pitchBend':
          instance.wasmBridge.pitchBend(payload.value);
          break;
        case 'modWheel':
          instance.wasmBridge.modWheel(payload.value);
          break;
        case 'setDiagnosticTone':
          instance.wasmBridge.setDiagnosticTone(payload.point, payload.frequency, payload.level);
          break;
        case 'triggerDiagnosticNote':
          instance.wasmBridge.triggerDiagnosticNote(payload.note, payload.velocity, payload.isNoteOn);
          break;
        case 'setDiagnosticBypass':
          instance.wasmBridge.setDiagnosticBypass(payload.stage, payload.enabled);
          break;
        case 'resetDiagnosticBypasses':
          instance.wasmBridge.resetDiagnosticBypasses();
          break;
        case 'setTempoBPM':
          instance.wasmBridge.setTempoBPM(payload.bpm);
          break;
        case 'selectProgram':
          // Browser mode applies WebUI factoryPresets parameter maps directly in app.js.
          // Do not apply the separate native C++ factory index here.
          instance._activeSlot = Math.max(0, Math.min(127, Number(payload.index) || 0));
          break;
        case 'hardware.listPorts':
          instance.emitLocal('hardware.ports', { inputs: [], outputs: [] });
          break;
        case 'hardware.selectPorts':
          break;
        case 'getWavetableCatalog':
        case 'getPresetCatalog':
          break;
        case 'preset.read': {
          const bank = instance._ensureBrowserBank();
          const slot = Math.max(0, Math.min(127, Number(payload.slot) || 0));
          const entry = bank[slot];
          instance.emitLocal('preset.data', {
            requestId: payload.requestId,
            slot,
            name: entry.name,
            payload: uint8ToBase64(entry.rawData),
          });
          break;
        }
        case 'bank.read': {
          const bank = instance._ensureBrowserBank();
          const slots = bank.map((entry, idx) => ({
            slot: idx,
            name: entry.name,
            payload: uint8ToBase64(entry.rawData),
          }));
          instance.emitLocal('bank.data', {
            requestId: payload.requestId,
            slots,
          });
          break;
        }
        case 'preset.write': {
          const bank = instance._ensureBrowserBank();
          const slot = Math.max(0, Math.min(127, Number(payload.slot) || 0));
          const raw = base64ToUint8(payload.payload);
          const name = (payload.name && String(payload.name).trim()) || extractNameFromBytes(raw, bank[slot]?.name || `Prog ${slot + 1}`);
          const padded = new Uint8Array(384);
          padded.set(raw.subarray(0, 384));
          const nameBytes = encodeAsciiName384(name);
          padded.set(nameBytes.subarray(0, 12), 0);
          if (!payload.audition) {
            bank[slot] = { slot, name, rawData: padded };
            instance._activeSlot = slot;
            instance.emitLocal('presetCatalog', {
              activeIndex: instance._activeSlot,
              programs: bank.map((b, i) => ({ index: i, name: b.name })),
            });
          }
          instance.emitLocal('preset.written', {
            requestId: payload.requestId,
            slot,
            name,
            audition: !!payload.audition,
          });
          break;
        }
        case 'bank.write': {
          const bank = instance._ensureBrowserBank();
          const incoming = Array.isArray(payload.slots) ? payload.slots : [];
          let count = 0;
          for (const item of incoming) {
            const slot = Number(item?.slot ?? -1);
            if (slot < 0 || slot >= 128) continue;
            const raw = base64ToUint8(item?.payload);
            const name = (item?.name && String(item.name).trim()) || extractNameFromBytes(raw, bank[slot]?.name || `Prog ${slot + 1}`);
            const padded = new Uint8Array(384);
            padded.set(raw.subarray(0, 384));
            const nameBytes = encodeAsciiName384(name);
            padded.set(nameBytes.subarray(0, 12), 0);
            bank[slot] = { slot, name, rawData: padded };
            count++;
          }
          instance.emitLocal('presetCatalog', {
            activeIndex: instance._activeSlot,
            programs: bank.map((b, i) => ({ index: i, name: b.name })),
          });
          instance.emitLocal('bank.written', {
            requestId: payload.requestId,
            count,
          });
          break;
        }
        case 'preset.capture': {
          const bank = instance._ensureBrowserBank();
          const slot = payload.slot !== undefined && payload.slot !== null
            ? Math.max(0, Math.min(127, Number(payload.slot) || 0))
            : instance._activeSlot;
          const entry = bank[slot] || { slot, name: 'Captured', rawData: encodeAsciiName384('Captured') };
          instance.emitLocal('preset.captured', {
            requestId: payload.requestId,
            slot,
            name: entry.name,
            payload: uint8ToBase64(entry.rawData),
          });
          break;
        }
        case 'writeProgramToSlot':
          instance.emitLocal('programWritten', { index: payload.index ?? 0, name: payload.name ?? '' });
          break;
        case 'exportSysexProgram':
        case 'beginGesture':
        case 'endGesture':
        case 'checkForUpdates':
        case 'getUpdateStatus':
          break;
        default:
          if (IS_DEV) console.warn('[BridgeCore] Unknown WASM action:', action, payload);
      }
    }
  }

  return { send };
}
