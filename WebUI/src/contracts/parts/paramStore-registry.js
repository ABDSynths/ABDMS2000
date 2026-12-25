// WebUI/src/contracts/parts/paramStore-registry.js — Get/subscribe/register (parte de paramStore.js).
export function ParamStoreRegistry(instance) {
  function get(paramId) {
    return instance.values.get(paramId);
  }

  function getValue(paramId) {
    return instance.values.get(paramId);
  }

  function onChange(paramId, callback) {
    if (!instance.listeners.has(paramId)) {
      instance.listeners.set(paramId, new Set());
    }
    instance.listeners.get(paramId).add(callback);
  }

  function offChange(paramId, callback) {
    if (instance.listeners.has(paramId)) {
      instance.listeners.get(paramId).delete(callback);
    }
  }

  function register(paramId, control) {
    if (!instance.controls.has(paramId)) {
      instance.controls.set(paramId, new Set());
    }
    instance.controls.get(paramId).add(control);

    if (instance.values.has(paramId)) {
      instance.applyToControl(control, instance.values.get(paramId));
    }
  }

  function unregister(paramId, control) {
    if (instance.controls.has(paramId)) {
      instance.controls.get(paramId).delete(control);
    }
  }

  function applyToControl(control, val) {
    if (!control) return;
    if (typeof control.setValue === 'function') {
      control.setValue(val, false);
    } else if (control.tagName === 'SELECT') {
      control.value = Math.round(val).toString();
    } else if (control.tagName === 'INPUT') {
      if (control.type === 'checkbox') {
        control.checked = val > 0.5;
      } else {
        control.value = val;
      }
    }
  }

  return { get, getValue, onChange, offChange, register, unregister, applyToControl };
}
