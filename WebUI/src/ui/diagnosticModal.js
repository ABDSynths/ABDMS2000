// WebUI/src/ui/diagnosticModal.js — Fachada < 195 L.
// Coordinador: instancia y cablea las partes (state / init-shell / init-listeners / tone / scope / api).
// Mantiene 100% de la API pública: clase DiagnosticModalController, diagnosticModal instancia.
import { bridge } from '../bridge/bridgeCore.js';
import { createModalDialog } from '@abdsynths/shared/components';
import { SHOW_DEV_TEST_MODE, DiagnosticModalState } from './parts/diagnosticModal-state.js';
import { initDiagnosticShell } from './parts/diagnosticModal-init-shell.js';
import { initDiagnosticListeners } from './parts/diagnosticModal-init-listeners.js';
import { DiagnosticModalTone } from './parts/diagnosticModal-tone.js';
import { DiagnosticModalScope } from './parts/diagnosticModal-scope.js';

const IS_DEV = import.meta.env?.DEV === true;
export { SHOW_DEV_TEST_MODE };

class DiagnosticModalController {
  constructor() {
    Object.assign(
      this,
      DiagnosticModalState(),
      DiagnosticModalTone(this),
      DiagnosticModalScope(this)
    );
  }

  init() {
    initDiagnosticShell(this);
    initDiagnosticListeners(this);
  }

  open() {
    if (!this.shell) return;
    this.shell.open();
    this._startScopeLoop();
  }

  close() {
    if (!this.shell) return;
    this.shell.close();
  }
}

export const diagnosticModal = new DiagnosticModalController();
