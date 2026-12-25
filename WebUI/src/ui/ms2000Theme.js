/**
 * ABDMS2000 — ui/ms2000Theme.js
 * 11/11 THEME_FAMILIES (Light/Dark) + createThemeController.
 * Preserva mapeo compatible con IDs previos de MS2000_THEMES (ms2000/microkorg/advanced).
 */

import {
  createThemeManager,
  THEME_FAMILIES,
  getThemeFamily,
} from '@abdsynths/shared/components';

// Familias canonicas del MS2000 con sus payloads de synthMode legacy (bridge nativo).
const MS2000_MODE_PAYLOAD = {
  ms2000: 0,
  microkorg: 1,
  advanced: 2,
};

export { THEME_FAMILIES };

export function createThemeController(options = {}) {
  const manager = createThemeManager({
    defaultFamily: options.defaultFamily || 'ms2000',
    familyStorageKey: 'abdms2000.themeFamily',
    schemeStorageKey: 'abdms2000.colorMode',
  });

  let family = manager.getFamily();
  let scheme = manager.getRenderedScheme();

  const apply = (nextFamily = family, nextScheme = scheme) => {
    if (nextFamily) manager.setFamily(nextFamily);
    if (nextScheme === 'light' || nextScheme === 'dark') {
      manager.setScheme(nextScheme);
      scheme = nextScheme;
    }
    family = manager.getFamily();
    const themeId = manager.apply(scheme);
    options.onChange?.({ family, scheme, themeId });
    return themeId;
  };

  const synthModeFor = (fam) => MS2000_MODE_PAYLOAD[fam] ?? 0;

  return {
    manager,
    families: THEME_FAMILIES,
    apply,
    getFamily: () => family,
    getScheme: () => scheme,
    getFamilyMeta: () => getThemeFamily(family) || THEME_FAMILIES[0],
    getSynthMode: () => synthModeFor(family),
    setFamily: (next) => apply(next, scheme),
    setScheme: (next) => apply(family, next),
    toggleScheme: () => apply(family, scheme === 'dark' ? 'light' : 'dark'),
    destroy: () => manager.destroy(),
  };
}
