/**
 * ABDMS2000 — ui/ms2000History.js
 * HistoryManager sobre el snapshot de parámetros de paramStore.
 * Undo/Redo + Compare A/B.
 */

import { createHistoryManager } from '@abdsynths/shared/utils';
import { paramStore } from '../contracts/paramStore.js';

export function createHistory({ maxSteps = 50, coalesceMs = 350 } = {}) {
  const history = createHistoryManager({ maxSteps, coalesceMs });

  const snapshot = () => ({ params: Object.fromEntries(paramStore.values) });

  const push = (label = 'param change') =>
    history.push(snapshot(), label);

  const undo = () => {
    const result = history.undo();
    if (!result) return false;
    paramStore.syncAll(result.state.params || {});
    return true;
  };

  const redo = () => {
    const result = history.redo();
    if (!result) return false;
    paramStore.syncAll(result.state.params || {});
    return true;
  };

  const compare = () => {
    const result = history.toggleCompare(snapshot());
    if (!result) return null;
    paramStore.syncAll(result.state.params || {});
    return result.mode;
  };

  const initBaseline = () => history.init(snapshot());

  const getStatus = () => history.getStatus();

  return {
    history,
    push,
    undo,
    redo,
    compare,
    initBaseline,
    snapshot,
    getStatus,
  };
}
