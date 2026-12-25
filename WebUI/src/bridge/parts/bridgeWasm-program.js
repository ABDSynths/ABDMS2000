// WebUI/src/bridge/parts/bridgeWasm-program.js — Carga de programas/patch (parte de bridgeWasm.js).
export function loadProgram(bridge, programIndex) {
  bridge._post({ type: 'LOAD_PROGRAM', programIndex });
}

export function initPatch(bridge) {
  bridge._post({ type: 'INIT_PATCH' });
}

export function randomizePatch(bridge) {
  bridge._post({ type: 'RANDOMIZE_PATCH' });
}
