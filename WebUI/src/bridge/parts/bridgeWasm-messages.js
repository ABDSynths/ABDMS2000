// WebUI/src/bridge/parts/bridgeWasm-messages.js — Reenvío de mensajes al worklet WASM (parte de bridgeWasm.js).
const IS_DEV = import.meta.env?.DEV === true;

export function postMessage(bridge, msg) {
  if (bridge.isInitialized && bridge.workletNode) {
    bridge.workletNode.port.postMessage(msg);
    return;
  }
  if (bridge._initPromise || bridge.workletNode) {
    bridge._pendingMessages.push(msg);
  }
}

export function flushPendingMessages(bridge) {
  if (!bridge.isInitialized || !bridge.workletNode || bridge._pendingMessages.length === 0) {
    return;
  }
  const pending = bridge._pendingMessages;
  bridge._pendingMessages = [];
  for (const message of pending) {
    bridge.workletNode.port.postMessage(message);
  }
}

export function handleMessage(bridge, event) {
  const data = event.data;
  if (data.type === 'WASM_READY') {
    if (IS_DEV) console.log('[BridgeWasm] WASM engine ready (renderer: raw-wasm-cpp)');
    bridge._resolveWasmReady?.();
    bridge._resolveWasmReady = null;
    bridge._rejectWasmReady = null;
  } else if (data.type === 'WASM_RENDERING') {
    if (IS_DEV) {
      console.log('[BridgeWasm] Audio rendering confirmed by raw C++ WASM:', data.blockSize, 'samples');
    }
  } else if (data.type === 'SNAPSHOT' && bridge._snapshotCallback) {
    bridge._snapshotCallback(data.snapshot);
  } else if (data.type === 'WASM_ERROR') {
    const error = new Error(data.error || 'WASM initialization failed');
    console.error('[BridgeWasm] WASM error in worklet:', error.message);
    bridge._rejectWasmReady?.(error);
    bridge._resolveWasmReady = null;
    bridge._rejectWasmReady = null;
  }
}
