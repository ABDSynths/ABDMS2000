// WebUI/src/bridge/parts/bridgeWasm-telemetry.js — Telemetría (parte de bridgeWasm.js).
export function onSnapshot(bridge, callback) {
  bridge._snapshotCallback = callback;
}
