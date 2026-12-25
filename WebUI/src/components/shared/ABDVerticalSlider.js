// WebUI/src/components/shared/ABDVerticalSlider.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (dom / events / geometry / api).
// Mantiene 100% de la API pública: clase ABDVerticalSlider.
import { paramStore } from '../../contracts/paramStore.js';
import { bridge } from '../../bridge/bridgeCore.js';
import { buildSliderDom } from './parts/abdVerticalSlider-dom.js';
import { attachSliderEvents } from './parts/abdVerticalSlider-events.js';
import { calculateValueFromClientY } from './parts/abdVerticalSlider-geometry.js';
import { SliderAPI } from './parts/abdVerticalSlider-api.js';

export class ABDVerticalSlider {
  constructor(container, options = {}) {
    this.container = typeof container === 'string'
      ? document.querySelector(container)
      : container;
    if (!this.container) throw new Error('ABDVerticalSlider: container not found');

    this.paramId = options.paramId || '';
    this.label = options.label || '';
    this.min = options.min !== undefined ? options.min : 0;
    this.max = options.max !== undefined ? options.max : 127;
    this.defaultValue = options.defaultValue !== undefined ? options.defaultValue : 127;
    this.step = options.step !== undefined ? options.step : 1;
    this.height = options.height || 110;
    this.trackWidth = options.trackWidth || 6;
    this.thumbSize = options.thumbSize || 16;
    this.showValue = options.showValue !== false;
    this.showLabel = options.showLabel !== false;
    this.unit = options.unit || '';
    this.displayFormatter = options.displayFormatter || ((v) => `${Math.round(v)}${this.unit ? ' ' + this.unit : ''}`);
    this.onChange = options.onChange || null;

    let initialValue = this.defaultValue;
    if (this.paramId) {
      const stored = paramStore.get(this.paramId);
      if (stored !== undefined) initialValue = stored;
    }
    this.value = Math.max(this.min, Math.min(this.max, initialValue));

    this.isDragging = false;

    buildSliderDom(this);
    attachSliderEvents(this);

    Object.assign(this, SliderAPI(this));

    this.updateVisuals();

    if (this.paramId) {
      paramStore.register(this.paramId, this);
    }
  }
}
