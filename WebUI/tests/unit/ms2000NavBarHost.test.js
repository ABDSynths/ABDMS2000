/**
 * @vitest-environment jsdom
 * ABDMS2000 — tests/unit/ms2000NavBarHost.test.js
 * Paridad de acciones, 11 familias L/D, ES/EN, Undo/Redo, Settings, AboutDialog único.
 */

import { describe, expect, it } from 'vitest';
import { AboutDialog, THEME_FAMILIES } from '@abdsynths/shared/components';
import {
  buildMs2000NavMenus, MS2000_NAV_ACTIONS,
} from '../../src/ui/ms2000NavBarMenus.js';
import { createMs2000NavBarHost } from '../../src/ui/ms2000NavBarHost.js';
import { createThemeController } from '../../src/ui/ms2000Theme.js';
import { createNotices } from '../../src/ui/ms2000Notices.js';
import { createHistory } from '../../src/ui/ms2000History.js';
import { createSettingsModal } from '../../src/ui/ms2000SettingsModal.js';
import { i18n, t, setLocale, getLocale } from '../../src/i18n/index.js';

function collectMenuActions(menus) {
  const actions = new Set();
  const walk = (items) => {
    for (const it of items || []) {
      if (it.separator) continue;
      if (it.action) actions.add(it.action);
      if (it.submenu) walk(it.submenu);
    }
  };
  for (const m of menus) walk(m.items);
  return actions;
}

describe('SynthNavBar host — menú parity vs setupNavbarMenus() inventory', () => {
  it('covers 100% of actions from the app.js inventory', () => {
    const menus = buildMs2000NavMenus(t);
    const actionsInMenus = collectMenuActions(menus);
    for (const action of MS2000_NAV_ACTIONS) {
      expect(actionsInMenus.has(action)).toBe(true);
    }
  });

  it('createMs2000NavBarHost mounts default menus without actions.buildMs2000NavMenus', () => {
    const settingsModal = { open: () => {}, destroy: () => {}, syncFromHost: () => {} };
    const history = createHistory();
    const notices = createNotices();
    const theme = createThemeController();
    const host = createMs2000NavBarHost({ theme, i18n, notices, history, settingsModal, actions: {} });
    expect(host.navBar).toBeDefined();
    const menus = host.navBar.options?.menus ?? [];
    expect(menus.length).toBeGreaterThan(0);
    const allActions = collectMenuActions(menus);
    for (const action of MS2000_NAV_ACTIONS) {
      expect(allActions.has(action)).toBe(true);
    }
    host.destroy();
    theme.destroy();
    notices.destroy();
  });
});

describe('SynthNavBar host — THEME_FAMILIES L/D', () => {
  it('View > Theme Family exposes all THEME_FAMILIES entries', () => {
    const menus = buildMs2000NavMenus(t);
    const viewMenu = menus.find((m) => m.name === 'View');
    const themeItem = viewMenu.items.find((i) => i.label === 'Theme Family');
    expect(themeItem.submenu.length).toBe(THEME_FAMILIES.length);
    const expectedIds = new Set(THEME_FAMILIES.map((f) => f.family));
    for (const item of themeItem.submenu) {
      expect(expectedIds.has(item.value)).toBe(true);
    }
  });

  it('View > Color Mode exposes dark and light', () => {
    const menus = buildMs2000NavMenus(t);
    const viewMenu = menus.find((m) => m.name === 'View');
    const colorItem = viewMenu.items.find((i) => i.label === 'Color Mode');
    const values = colorItem.submenu.map((i) => i.value);
    expect(values).toContain('dark');
    expect(values).toContain('light');
  });
});

describe('SynthNavBar host — ES/EN i18n', () => {
  it('switches locale ES <-> EN', () => {
    setLocale('en');
    expect(getLocale()).toBe('en');
    setLocale('es');
    expect(getLocale()).toBe('es');
  });
});

describe('SynthNavBar host — Undo/Redo + Settings + AboutDialog', () => {
  it('dispatches undo/redo to HistoryManager and open-settings to GlobalSettingsModal', () => {
    let undid = 0;
    let redid = 0;
    let opened = 0;
    const history = createHistory();
    const settingsModal = {
      open: () => { opened++; },
      destroy: () => {},
      syncFromHost: () => {},
    };
    const notices = createNotices();
    const theme = createThemeController();
    const host = createMs2000NavBarHost({
      theme, i18n, notices, history, settingsModal,
      actions: {
        undo: () => { undid++; history.undo?.(); },
        redo: () => { redid++; history.redo?.(); },
        'open-settings': () => settingsModal.open?.(),
      },
    });
    host.navBar.triggerAction('undo');
    host.navBar.triggerAction('redo');
    host.navBar.triggerAction('open-settings');
    expect(undid).toBe(1);
    expect(redid).toBe(1);
    expect(opened).toBe(1);
    host.destroy();
    theme.destroy();
    notices.destroy();
  });

  it('AboutDialog is a single unique instance', () => {
    const settingsModal = { open: () => {}, destroy: () => {}, syncFromHost: () => {} };
    const history = createHistory();
    const notices = createNotices();
    const theme = createThemeController();
    const host = createMs2000NavBarHost({ theme, i18n, notices, history, settingsModal, actions: {} });
    expect(host.aboutDialog).toBeInstanceOf(AboutDialog);
    expect(typeof host.aboutDialog.open).toBe('function');
    expect(typeof host.aboutDialog.checkForUpdates).toBe('function');
    host.destroy();
    theme.destroy();
    notices.destroy();
  });
});
