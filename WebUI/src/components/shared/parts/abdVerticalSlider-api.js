// WebUI/src/components/shared/parts/abdVerticalSlider-api.js — API del slider vertical (parte de ABDVerticalSlider.js).
import { paramStore } from '../../../contracts/paramStore.js';
import { bridge } from '../../../bridge/bridgeCore.js';

export function SliderAPI(instance) {
  function updateVisuals() {
    const norm = (instance.value - instance.min) / (instance.max - instance.min || 1);
    const percent = Math.max(0, Math.min(100, norm * 100));
    instance.fillEl.style.height = `${percent}%`;
    instance.thumbEl.style.bottom = `${percent}%`;

    const formatted = instance.displayFormatter(instance.value);
    if (instance.valueEl) {
      instance.valueEl.textContent = formatted;
    }
    instance.wrapper.setAttribute('aria-valuenow', String(instance.value));
    instance.wrapper.setAttribute('aria-valuetext', formatted);
  }

  function handleUserEdit(newVal) {
    if (newVal === instance.value) return;
    instance.value = newVal;
    updateVisuals();

    if (instance.paramId) {
      paramStore.set(instance.paramId, newVal);
      bridge.setParam(instance.paramId, newVal);
    }
    if (instance.onChange) {
      instance.onChange(newVal, instance.paramId);
    }
  }

  function setValue(val, notify = false) {
    const clamped = Math.max(instance.min, Math.min(instance.max, val));
    if (clamped === instance.value) return;
    instance.value = clamped;
    updateVisuals();

    if (notify) {
      if (instance.paramId) {
        paramStore.set(instance.paramId, instance.value);
        bridge.setParam(instance.paramId, instance.value);
      }
      if (instance.onChange) {
        instance.onChange(instance.value, instance.paramId);
      }
    }
  }

  function getValue() {
    return instance.value;
  }

  function destroy() {
    if (instance.paramId) {
      paramStore.unregister(instance.paramId, instance);
    }
    instance.trackContainer.removeEventListener('pointerdown', instance.handlePointerDown);
    instance.trackContainer.removeEventListener('pointermove', instance.handlePointerMove);
    instance.trackContainer.removeEventListener('pointerup', instance.handlePointerUp);
    instance.trackContainer.removeEventListener('pointercancel', instance.handlePointerUp);
    instance.wrapper.remove();
  }

  return { updateVisuals, handleUserEdit, setValue, getValue, destroy };
}
