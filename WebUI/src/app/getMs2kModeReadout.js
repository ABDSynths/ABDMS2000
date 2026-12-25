// WebUI/src/app/getMs2kModeReadout.js — Lectura del modo de tira de botones (part of app.js).
// < 10 L. Depende de ctx: getMs2kModeState, buildMs2kModeReadout.

export function getMs2kModeReadout(ctx) {
  return ctx.buildMs2kModeReadout(ctx.getMs2kModeState(ctx));
}
