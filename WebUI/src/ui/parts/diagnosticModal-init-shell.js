// WebUI/src/ui/parts/diagnosticModal-init-shell.js — Creación del shell modal (parte de diagnosticModal.js).
import { createModalDialog } from '@abdsynths/shared/components';
import { SHOW_DEV_TEST_MODE } from './diagnosticModal-state.js';

export function initDiagnosticShell(instance) {
  const legacyOverlay = document.getElementById('diagnostic-modal');
  instance.btnNav = document.getElementById('btn-diagnostic-test');

  if (!SHOW_DEV_TEST_MODE) {
    if (instance.btnNav) instance.btnNav.style.display = 'none';
    if (legacyOverlay) legacyOverlay.style.display = 'none';
    return;
  }

  const diagBody = legacyOverlay?.querySelector('.diag-body');
  const diagFooter = legacyOverlay?.querySelector('.diag-footer');
  legacyOverlay?.remove();

  instance.shell = createModalDialog({
    id: 'diagnostic-modal',
    badge: 'DIAG',
    title: 'TEST MODE & DSP DIAGNOSTICS',
    subtitle: 'Signal Injector & Live Stage Probes',
    className: 'ms2k-diag-dialog',
    width: 'min(720px, 95vw)',
    maxHeight: '90vh',
    closeLabel: 'Close (Esc)',
    onClose: () => {
      instance._stopScopeLoop();
      if (instance.activeLatchedNotes.size > 0) instance.panic();
    },
  });
  instance.modal = instance.shell.dialog;
  if (diagBody) instance.shell.body.appendChild(diagBody);
  if (diagFooter) instance.shell.body.appendChild(diagFooter);

  if (instance.btnNav) {
    instance.btnNav.addEventListener('click', () => instance.open());
  }

  document.getElementById('diag-close-btn')?.addEventListener('click', () => instance.close());
}
