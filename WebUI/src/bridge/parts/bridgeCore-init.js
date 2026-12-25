// WebUI/src/bridge/parts/bridgeCore-init.js — initWebAudio (parte de bridgeCore.js).
export async function initWebAudio(bridge) {
  if (!bridge.isWebView) {
    const ready = await bridge.wasmBridge.initAudio();
    if (ready && !bridge._hasSyncedInitialState) {
      bridge._hasSyncedInitialState = true;
      if (paramStore?.values) {
        for (const [paramId, val] of paramStore.values.entries()) {
          bridge.wasmBridge.setParam(paramId, val);
        }
      }
    }
    return ready;
  }
  return true;
}
