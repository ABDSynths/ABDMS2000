// WebUI/src/app/setActiveTimbre.js — Cambia el timbre activo (part of app.js).
// < 25 L. Depende de ctx: activeTimbre, lcdProgrammer, slideDrawer,
// refreshAllDashboardCards, refreshMs2kBottomStrip, buildEditTimbreNotice.

export function setActiveTimbre(ctx, timbreNum, silent = false) {
  ctx.activeTimbre = timbreNum === 2 ? 2 : 1;
  const btnT1 = document.getElementById('btn-timbre-1');
  const btnT2 = document.getElementById('btn-timbre-2');
  if (btnT1) btnT1.classList.toggle('active', ctx.activeTimbre === 1);
  if (btnT2) btnT2.classList.toggle('active', ctx.activeTimbre === 2);
  document.body.setAttribute('data-active-timbre', String(ctx.activeTimbre));
  if (ctx.lcdProgrammer()) ctx.lcdProgrammer().activeTimbre = ctx.activeTimbre;
  ctx.slideDrawer.setActiveTimbre(ctx.activeTimbre);
  ctx.refreshAllDashboardCards();
  ctx.refreshMs2kBottomStrip();
  if (!silent && ctx.lcdProgrammer()) {
    const timbreNotice = ctx.buildEditTimbreNotice({ timbre: ctx.activeTimbre });
    ctx.lcdProgrammer().flashNotice(timbreNotice.line1, timbreNotice.line2);
  }
}
