// WebUI/src/bridge/parts/bridgeWasm-init.js — Inicialización de audio WASM (parte de bridgeWasm.js).

export async function initAudio(bridge, isDev) {
  if (bridge.isInitialized) return true;
  if (bridge._initPromise) return bridge._initPromise;

  bridge._initPromise = initAudioPipeline(bridge, isDev);
  try {
    return await bridge._initPromise;
  } finally {
    bridge._initPromise = null;
  }
}

async function initAudioPipeline(bridge, isDev) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    bridge.audioCtx = new AudioCtx({ latencyHint: 'interactive' });
    if (bridge.audioCtx.state === 'suspended') {
      await bridge.audioCtx.resume();
    }

    await bridge.audioCtx.audioWorklet.addModule('src/wasm/ms2000Worklet.js');

    const response = await fetch('src/wasm/ms2000_dsp.wasm');
    if (!response.ok) {
      throw new Error(`Failed to fetch WASM: ${response.status}`);
    }
    const wasmBinary = await response.arrayBuffer();
    if (isDev) {
      console.log(
        '[BridgeWasm] Fetched WASM binary:',
        (wasmBinary.byteLength / 1024).toFixed(1),
        'KB'
      );
    }

    bridge.workletNode = new AudioWorkletNode(
      bridge.audioCtx,
      'ms2000-worklet-processor',
      {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      }
    );

    const readyPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Timed out waiting for WASM_READY')),
        bridge._readyTimeoutMs
      );
      bridge._resolveWasmReady = () => {
        clearTimeout(timeout);
        resolve();
      };
      bridge._rejectWasmReady = (error) => {
        clearTimeout(timeout);
        reject(error);
      };
    });

    bridge.workletNode.port.onmessage = (event) => {
      bridge.handleMessage(event);
    };

    bridge.workletNode.port.postMessage({
      type: 'INIT_WASM',
      binary: wasmBinary,
      sampleRate: bridge.audioCtx.sampleRate,
      debug: isDev
    });

    bridge.masterGain = bridge.audioCtx.createGain();
    bridge.masterGain.gain.value = 0.85;
    bridge.workletNode.connect(bridge.masterGain);
    bridge.masterGain.connect(bridge.audioCtx.destination);

    await readyPromise;
    bridge.isInitialized = true;
    bridge._flushPendingMessages();
    if (isDev) {
      console.log(
        '[BridgeWasm] WASM AudioWorklet pipeline ready @',
        bridge.audioCtx.sampleRate,
        'Hz'
      );
    }
    return true;
  } catch (err) {
    console.error('[BridgeWasm] Init failed:', err);
    bridge.isInitialized = false;
    bridge._resolveWasmReady = null;
    bridge._rejectWasmReady = null;
    bridge._pendingMessages = [];
    try {
      bridge.workletNode?.disconnect();
      bridge.masterGain?.disconnect();
      await bridge.audioCtx?.close();
    } catch (_) { }
    bridge.workletNode = null;
    bridge.masterGain = null;
    bridge.audioCtx = null;
    return false;
  }
}
