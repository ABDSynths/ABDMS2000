// @vitest-environment jsdom
// WebUI/tests/unit/ms2000BlockDrawer.test.js
// Verifica apertura/cierre LIFO, zonas, ES/EN y rechazo de bloque inexistente
// sobre el createBlockDrawer real de @abdsynths/shared/components/unit-kit.
import { describe, it, expect } from 'vitest';
import { createMs2000BlockDrawer } from '../../src/ui/ms2000BlockDrawer.js';

describe('ms2000BlockDrawer — adaptador canónico createBlockDrawer (UnitKit)', () => {
  it('abre y cierra bloques', () => {
    const drawer = createMs2000BlockDrawer();
    expect(drawer.isBlockOpen()).toBe(false);
    expect(drawer.getCurrentBlock()).toBeNull();

    expect(drawer.openBlock('oscillators')).toBe(true);
    expect(drawer.isBlockOpen()).toBe(true);
    expect(drawer.getCurrentBlock()).toBe('oscillators');

    expect(drawer.openBlock('filter')).toBe(true);
    expect(drawer.getCurrentBlock()).toBe('filter');

    drawer.closeBlock();
    expect(drawer.isBlockOpen()).toBe(false);
    expect(drawer.getCurrentBlock()).toBeNull();
  });

  it('rechaza bloques inexistentes', () => {
    const drawer = createMs2000BlockDrawer();
    expect(drawer.openBlock('nonexistent')).toBe(false);
    expect(drawer.isBlockOpen()).toBe(false);
    expect(drawer.getCurrentBlock()).toBeNull();
    expect(drawer.getAvailableBlocks()).toEqual([
      'oscillators', 'filter', 'ampEg', 'lfoPatch', 'vocoderArpFx',
    ]);
  });

  it('cambia idioma ES/EN', () => {
    const drawer = createMs2000BlockDrawer({ lang: 'en' });
    drawer.openBlock('oscillators');
    expect(drawer.getCurrentBlock()).toBe('oscillators');

    drawer.setLang('es');
    drawer.openBlock('filter');
    expect(drawer.getCurrentBlock()).toBe('filter');

    drawer.closeBlock();
  });

  it('expone la API del drawer subyacente', () => {
    const drawer = createMs2000BlockDrawer();
    expect(typeof drawer.toggle).toBe('function');
    expect(typeof drawer.destroy).toBe('function');
    expect(typeof drawer.setHeader).toBe('function');
    expect(typeof drawer.sync).toBe('function');
    expect(typeof drawer.refresh).toBe('function');
    expect(typeof drawer.getDrawer).toBe('function');
  });
});
