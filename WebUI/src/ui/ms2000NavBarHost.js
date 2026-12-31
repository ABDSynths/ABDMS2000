/**
 * ABDMS2000 — ui/ms2000NavBarHost.js
 * Host de SynthNavBar + AboutDialog único conectado a los servicios del Bloque 1.
 * Capa opt-in: no elimina setupNavbarMenus() ni setupAboutModal() de app.js.
 */

import { createSynthNavBar, createAboutDialog } from '@abdsynths/shared/components';
import { buildMs2000NavMenus } from './ms2000NavBarMenus.js';
import { BUILD_INFO } from '../contracts/buildVersion.js';

export function createMs2000NavBarHost({
  container,
  theme,
  i18n,
  notices,
  history,
  settingsModal,
  actions = {},
  locale = 'es',
} = {}) {
  const aboutDialog = createAboutDialog({
    id: 'abdms2000-about-dialog',
    appName: 'ABDMS2000',
    subtitle: 'Virtual Analog / DWGS Synthesizer Emulator',
    description: 'Tri-Mode PolyBLEP VA + DWGS 64 Waves + 16-Band Vocoder.',
    version: BUILD_INFO?.version ?? '1.0.0',
    buildNumber: BUILD_INFO?.buildNumber ?? '',
    repo: 'ABDSynths/ABDMS2000',
    manualUrl: 'https://github.com/ABDSynths/ABDMS2000#readme',
    locale,
    theme: theme?.getFamily?.(),
    mode: theme?.getScheme?.(),
    getJuceBackend: () => null,
  });

  const navActions = {
    'set-theme-family': (v) => theme?.setFamily?.(v),
    'set-color-mode': (v) => theme?.setScheme?.(v),
    'toggle-theme': () => theme?.toggleScheme?.(),
    'set-locale': (v) => {
      i18n?.setLocale?.(v);
      settingsModal?.syncFromHost?.({ locale: v });
    },
    undo: () => { history?.undo?.(); notices?.info?.('Undo'); },
    redo: () => { history?.redo?.(); notices?.info?.('Redo'); },
    compare: () => { const m = history?.compare?.(); if (m) notices?.info?.(`Compare ${m}`); },
    'open-settings': () => settingsModal?.open?.(),
    'open-about': () => aboutDialog.open(),
    'check-updates': () => { aboutDialog.open(); aboutDialog.checkForUpdates?.(); },
    ...actions,
  };

  const menus = (actions.buildMs2000NavMenus || buildMs2000NavMenus)(i18n?.t);

  const navBar = createSynthNavBar({
    container,
    menus,
    brand: { title: 'ABDMS2000', subtitle: 'Virtual Analog / DWGS Synthesizer' },
    actions: navActions,
    activeValues: {},
    locale,
    aboutDialog,
    enableGlobalShortcuts: true,
  });

  return {
    navBar,
    aboutDialog,
    destroy: () => { navBar.destroy(); aboutDialog.destroy(); },
    setLocale: (loc) => { navBar.setLocale(loc); aboutDialog.setLocale(loc); },
  };
}
