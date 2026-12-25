// WebUI/src/components/shared/parts/abdVerticalSlider-events.js — Eventos del slider vertical (parte de ABDVerticalSlider.js).
import { bridge } from '../../../bridge/bridgeCore.js';

export function attachSliderEvents(instance) {
  instance.handlePointerDown = (e) => {
    if (e.button !== 0) return;
    instance.isDragging = true;
    instance.wrapper.classList.add('abd-vslider--active');
    if (instance.paramId) bridge.beginGesture(instance.paramId);
    try {
      instance.trackContainer.setPointerCapture(e.pointerId);
    } catch {}
    instance.handleUserEdit(instance.calculateValueFromClientY(e.clientY));
  };

  instance.handlePointerMove = (e) => {
    if (!instance.isDragging) return;
    instance.handleUserEdit(instance.calculateValueFromClientY(e.clientY));
  };

  instance.handlePointerUp = (e) => {
    if (!instance.isDragging) return;
    instance.isDragging = false;
    instance.wrapper.classList.remove('abd-vslider--active');
    if (instance.paramId) bridge.endGesture(instance.paramId);
    try {
      if (instance.trackContainer.hasPointerCapture(e.pointerId)) {
        instance.trackContainer.releasePointerCapture(e.pointerId);
      }
    } catch {}
  };

  instance.trackContainer.addEventListener('pointerdown', instance.handlePointerDown);
  instance.trackContainer.addEventListener('pointermove', instance.handlePointerMove);
  instance.trackContainer.addEventListener('pointerup', instance.handlePointerUp);
  instance.trackContainer.addEventListener('pointercancel', instance.handlePointerUp);

  instance.trackContainer.addEventListener('dblclick', (e) => {
    e.preventDefault();
    if (instance.paramId) bridge.beginGesture(instance.paramId);
    instance.handleUserEdit(instance.defaultValue);
    if (instance.paramId) bridge.endGesture(instance.paramId);
  });

  instance.trackContainer.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const stepVal = instance.step || 1;
    const newVal = Math.max(instance.min, Math.min(instance.max, instance.value + dir * stepVal));
    if (instance.paramId) bridge.beginGesture(instance.paramId);
    instance.handleUserEdit(newVal);
    if (instance.paramId) bridge.endGesture(instance.paramId);
  }, { passive: false });

  instance.wrapper.addEventListener('keydown', (e) => {
    let handled = true;
    const stepVal = instance.step || 1;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      instance.handleUserEdit(Math.min(instance.max, instance.value + stepVal));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      instance.handleUserEdit(Math.max(instance.min, instance.value - stepVal));
    } else if (e.key === 'PageUp') {
      instance.handleUserEdit(Math.min(instance.max, instance.value + stepVal * 10));
    } else if (e.key === 'PageDown') {
      instance.handleUserEdit(Math.max(instance.min, instance.value - stepVal * 10));
    } else if (e.key === 'Home') {
      instance.handleUserEdit(instance.min);
    } else if (e.key === 'End') {
      instance.handleUserEdit(instance.max);
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
    }
  });
}
