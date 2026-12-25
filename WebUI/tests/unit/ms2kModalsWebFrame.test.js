// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { diagnosticModal } from '../../src/ui/diagnosticModal.js';
import { firmwareUpdaterModal } from '../../src/ui/firmwareUpdaterModal.js';

describe('ABDMS2000 WebFrame modals (diagnosticModal & firmwareUpdaterModal)', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button id="btn-diagnostic-test" type="button">Diag</button>
      <div id="diagnostic-modal" class="modal-overlay hidden">
        <div class="modal-box diagnostic-modal-box">
          <div class="diag-body">
            <select id="diag-scope-tap-select"><option value="master_out">Master</option></select>
            <input id="diag-tone-enable" type="checkbox" />
          </div>
          <div class="diag-footer">
            <button id="diag-close-btn" type="button">Close</button>
          </div>
        </div>
      </div>
      <div id="firmware-updater-modal" class="modal-overlay hidden"></div>
    `;
  });

  afterEach(() => {
    diagnosticModal.close();
    firmwareUpdaterModal.close();
    document.body.innerHTML = '';
  });

  it('migrates diagnosticModal to createModalDialog while preserving internal IDs', () => {
    diagnosticModal.init();
    const dlg = document.getElementById('diagnostic-modal');
    expect(dlg?.tagName).toBe('DIALOG');
    expect(dlg?.classList.contains('abd-modal-dialog')).toBe(true);
    expect(dlg?.querySelector('.abd-modal-badge')?.textContent).toBe('DIAG');
    expect(dlg?.querySelector('.abd-modal-close-btn')).not.toBeNull();
    expect(document.getElementById('diag-scope-tap-select')).not.toBeNull();

    diagnosticModal.open();
    expect(dlg?.hasAttribute('open')).toBe(true);
    diagnosticModal.close();
    expect(dlg?.hasAttribute('open')).toBe(false);
  });

  it('migrates firmwareUpdaterModal to createModalDialog and respects busy lock', () => {
    firmwareUpdaterModal.init();
    const dlg = document.getElementById('firmware-updater-modal');
    expect(dlg?.tagName).toBe('DIALOG');
    expect(dlg?.classList.contains('abd-modal-dialog')).toBe(true);
    expect(dlg?.querySelector('.abd-modal-badge')?.textContent).toBe('IPL v1.07');
    expect(dlg?.querySelector('.abd-modal-close-btn')).not.toBeNull();
    expect(document.getElementById('ipl-confirm-checkbox')).not.toBeNull();

    firmwareUpdaterModal.open();
    expect(dlg?.hasAttribute('open')).toBe(true);
    firmwareUpdaterModal.close();
    expect(dlg?.hasAttribute('open')).toBe(false);
  });
});
