// WebUI/src/bridge/parts/bridgeCore-events.js — Eventos on/off/emitLocal (parte de bridgeCore.js).
export function BridgeCoreEvents(instance) {
  function on(event, callback) {
    if (!instance.listeners.has(event)) {
      instance.listeners.set(event, new Set());
    }
    instance.listeners.get(event).add(callback);
    return () => instance.off(event, callback);
  }

  function off(event, callback) {
    if (instance.listeners.has(event)) {
      instance.listeners.get(event).delete(callback);
    }
  }

  function emitLocal(event, data) {
    if (instance.listeners.has(event)) {
      instance.listeners.get(event).forEach(cb => cb(data));
    }
  }

  return { on, off, emitLocal };
}
