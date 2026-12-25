/**
 * ABDMS2000 — tests/unit/ms2000Phase2Services.test.js
 * Prueba los 5 bloques de Fase 2 Bloque 1: i18n, temas, notices, history, settingsModal.
 */

import { describe, expect, it } from 'vitest';

import { i18n, t, getLocale, setLocale, initI18n, onLocaleChange } from '../../src/i18n/index.js';
import { createThemeController, THEME_FAMILIES } from '../../src/ui/ms2000Theme.js';
import { createNotices } from '../../src/ui/ms2000Notices.js';
import { createHistory } from '../../src/ui/ms2000History.js';
import { createSettingsModal } from '../../src/ui/ms2000SettingsModal.js';
import { paramStore } from '../../src/contracts/paramStore.js';

describe('Fase 2 Bloque 1 — i18n ES/EN', () => {
  it('cambia de ES a EN y retorna el locale correcto', () => {
    expect(getLocale()).toBe('es');
    setLocale('en');
    expect(getLocale()).toBe('en');
    setLocale('es');
    expect(getLocale()).toBe('es');
  });

  it('t() traduce claves compartidas y específicas del MS2000', () => {
    setLocale('es');
    expect(t('common.close')).toBe('Cerrar');
    expect(t('synth.name')).toContain('MS2000');
    setLocale('en');
    expect(t('common.close')).toBe('Close');
    expect(t('synth.name')).toContain('MS2000');
  });

  it('initI18n cambia el locale correctamente', () => {
    initI18n('en');
    expect(getLocale()).toBe('en');
    initI18n('es');
    expect(getLocale()).toBe('es');
  });
});

describe('Fase 2 Bloque 1 — 11/11 THEME_FAMILIES L/D', () => {
  it('expone 11 familias con darkId y lightId', () => {
    expect(THEME_FAMILIES.length).toBe(11);
    for (const fam of THEME_FAMILIES) {
      expect(fam.darkId).toMatch(/-dark$/);
      expect(fam.lightId).toMatch(/-light$/);
    }
  });

  it('createThemeController aplica familia y esquema', () => {
    const ctrl = createThemeController({ defaultFamily: 'ms2000' });
    expect(ctrl.getFamily()).toBe('ms2000');
    const id = ctrl.apply();
    expect(id).toMatch(/-dark$|-light$/);
    ctrl.setScheme('light');
    expect(ctrl.getScheme()).toBe('light');
    ctrl.setFamily('neuron');
    expect(ctrl.getFamily()).toBe('neuron');
    ctrl.destroy();
  });

  it('getSynthMode preserva mapeo legacy ms2000/microkorg/advanced', () => {
    const ctrl = createThemeController({ defaultFamily: 'ms2000' });
    expect(ctrl.getSynthMode()).toBe(0);
    ctrl.setFamily('microkorg');
    expect(ctrl.getSynthMode()).toBe(1);
    ctrl.setFamily('advanced');
    expect(ctrl.getSynthMode()).toBe(2);
    ctrl.setFamily('neuron');
    expect(ctrl.getSynthMode()).toBe(0);
    ctrl.destroy();
  });
});

describe('Fase 2 Bloque 1 — NoticeService', () => {
  it('push/info/success/warn/error/list funcionan', () => {
    const n = createNotices();
    n.info('aviso de prueba');
    n.success('ok');
    n.warn('cuidado');
    n.error('fallo');
    const list = n.list();
    expect(list.length).toBe(3);
    expect(list.some((x) => x.severity === 'error')).toBe(true);
    n.destroy();
  });
});

describe('Fase 2 Bloque 1 — HistoryManager (Undo/Redo + Compare A/B)', () => {
  it('push/undo/redo/compare sobre paramStore snapshot', () => {
    const h = createHistory();
    h.initBaseline();
    expect(h.getStatus().canUndo).toBe(false);

    // Cambiar un valor real de paramStore para que el snapshot difiera del baseline
    paramStore.set('osc1Wave', 7);
    h.push('cambio test');
    expect(h.getStatus().canUndo).toBe(true);

    const undid = h.undo();
    expect(undid).toBe(true);

    const redid = h.redo();
    expect(redid).toBe(true);

    const mode = h.compare();
    expect(['A', 'B']).toContain(mode);

    // Restaurar valor original para no afectar otros tests
    paramStore.set('osc1Wave', 0);
  });
});

describe('Fase 2 Bloque 1 — GlobalSettingsModal', () => {
  it('createSettingsModal retorna API esperada y estado inicial', () => {
    const modal = createSettingsModal({
      theme: { getScheme: () => 'dark', getFamily: () => 'ms2000', setScheme: () => {}, setFamily: () => {} },
      getLocale: () => 'es',
      setLocale: () => {},
    });
    expect(typeof modal.open).toBe('function');
    expect(typeof modal.destroy).toBe('function');
    expect(typeof modal.getState).toBe('function');
    const state = modal.getState();
    expect(state.locale).toBe('es');
    expect(state.colorScheme).toBe('dark');
    expect(state.themeFamily).toBe('ms2000');
    modal.destroy();
  });
});
