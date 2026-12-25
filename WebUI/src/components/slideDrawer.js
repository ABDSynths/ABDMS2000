// WebUI/src/components/slideDrawer.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (dom / focus / events / api).
// Mantiene 100% de la API pública: clase SlideDrawer, instancia slideDrawer.
import { initSlideDrawerDOM } from './parts/slideDrawer-dom.js';
import { setupSlideDrawerFocus } from './parts/slideDrawer-focus.js';
import { attachSlideDrawerEvents } from './parts/slideDrawer-events.js';
import { SlideDrawerAPI } from './parts/slideDrawer-api.js';

export class SlideDrawer {
  constructor(options = {}) {
    this.options = options;
    this.containerId = options.containerId || 'sliding-drawer';
    this.backdropId = options.backdropId || 'sliding-drawer-backdrop';
    this.activeSection = null;
    this.onCloseCallback = null;
    this.isOpenState = false;
    this.lastOpenOptions = null;
    this.onTimbreChange = null;
    this.activeTimbre = 1;

    initSlideDrawerDOM(this);
    setupSlideDrawerFocus(this);
    attachSlideDrawerEvents(this);
    Object.assign(this, SlideDrawerAPI(this));
  }
}

export const slideDrawer = new SlideDrawer();
