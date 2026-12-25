// WebUI/src/app/tParam.js — Resuelve ID de parámetro por timbre activo (part of app.js).
// < 20 L. Depende de ctx: activeTimbre, PARAM_LOOKUP.

export function tParam(baseId, activeTimbre, PARAM_LOOKUP) {
  if (activeTimbre === 2) {
    const t2Id = 't2' + baseId.charAt(0).toUpperCase() + baseId.slice(1);
    if (PARAM_LOOKUP[t2Id]) return t2Id;
  }
  return baseId;
}
