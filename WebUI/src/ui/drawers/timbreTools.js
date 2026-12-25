// WebUI/src/ui/drawers/timbreTools.js — Timbre copy/swap utilities (part of app.js).
// < 60 L. Depende de deps: paramStore, bridge, lcdProgrammer, buildTimbreRoutingNotice, devLog.

export function getTimbreParamPairs(deps) {
  const pairs = [];
  Object.keys(deps.PARAM_LOOKUP).forEach((id) => {
    if (id.startsWith('t2') && id.length > 2) {
      const t1Id = id.charAt(2).toLowerCase() + id.slice(3);
      if (deps.PARAM_LOOKUP[t1Id]) {
        pairs.push([t1Id, id]);
      }
    }
  });
  return pairs;
}

export function copyTimbre1To2(deps) {
  getTimbreParamPairs(deps).forEach(([t1Id, t2Id]) => {
    const val = deps.paramStore.get(t1Id);
    if (val !== undefined) {
      deps.paramStore.set(t2Id, val);
    }
  });
  deps.bridge.send('copyTimbre1To2', {});
  const lp = deps.lcdProgrammer();
  if (lp) {
    const notice = deps.buildTimbreRoutingNotice({ from: 1, to: 2 });
    lp.flashNotice(notice.line1, notice.line2);
  }
  deps.devLog('[Timbre 1 Copied to Timbre 2 (115 params)]');
}

export function copyTimbre2To1(deps) {
  getTimbreParamPairs(deps).forEach(([t1Id, t2Id]) => {
    const val = deps.paramStore.get(t2Id);
    if (val !== undefined) {
      deps.paramStore.set(t1Id, val);
    }
  });
  deps.bridge.send('copyTimbre2To1', {});
  const lp = deps.lcdProgrammer();
  if (lp) {
    const notice = deps.buildTimbreRoutingNotice({ from: 2, to: 1 });
    lp.flashNotice(notice.line1, notice.line2);
  }
  deps.devLog('[Timbre 2 Copied to Timbre 1 (115 params)]');
}

export function swapTimbres1And2(deps) {
  getTimbreParamPairs(deps).forEach(([t1Id, t2Id]) => {
    const v1 = deps.paramStore.get(t1Id);
    const v2 = deps.paramStore.get(t2Id);
    if (v1 !== undefined && v2 !== undefined) {
      deps.paramStore.set(t1Id, v2);
      deps.paramStore.set(t2Id, v1);
    }
  });
  deps.bridge.send('swapTimbres', {});
  const lp = deps.lcdProgrammer();
  if (lp) {
    const notice = deps.buildTimbreRoutingNotice({ from: 1, to: 2, op: 'swap' });
    lp.flashNotice(notice.line1, notice.line2);
  }
  deps.devLog('[Timbre 1 & Timbre 2 Swapped (115 params)]');
}
