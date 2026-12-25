/**
 * ABDMS2000 — i18n/index.js
 * Tier-2 reactive i18n wrapper on @abdsynths/shared/i18n.
 * Merges SHARED_EN/SHARED_ES with MS2000-specific dictionaries.
 */

import {
  SHARED_EN as SHARED_EN_BASE,
  SHARED_ES as SHARED_ES_BASE,
  deepMergeLocales,
  createSynthI18n,
} from '@abdsynths/shared/i18n';
import { SHARED_EN as MS2000_EN } from './en.js';
import { SHARED_ES as MS2000_ES } from './es.js';

const locales = {
  en: deepMergeLocales(SHARED_EN_BASE, MS2000_EN),
  es: deepMergeLocales(SHARED_ES_BASE, MS2000_ES),
};

export const i18n = createSynthI18n({
  locales,
  storageKey: 'abdms2000.locale',
  defaultLocale: 'es',
});

export const t = (key, vars) => i18n.t(key, vars);
export const getLocale = () => i18n.getLocale();
export const setLocale = (loc) => {
  const next = loc === 'en' ? 'en' : 'es';
  i18n.setLocale(next);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = next;
  }
  return next;
};
export const initI18n = (preferredLocale) => {
  const cur = preferredLocale || getLocale();
  return setLocale(cur === 'en' ? 'en' : 'es');
};
export const onLocaleChange = (cb) => i18n.onLocaleChange(cb);
export { deepMergeLocales };
export { locales, MS2000_EN, MS2000_ES };
