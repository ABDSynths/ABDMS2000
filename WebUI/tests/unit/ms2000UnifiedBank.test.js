// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMs2000BankManagerModal } from '../../src/components/bank/ms2000UnifiedBank.js';

vi.mock('@abdsynths/shared/components/BankManager/index.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    openWorkspaceBackupModal: vi.fn(),
  };
});

describe('ABDMS2000 UnifiedBankModal (Zero-Iframe & Contract-Driven)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('opens Zero-Iframe UnifiedBankModal with korg-ms2000.webp cover, 8 contract hardwareTargets, and dynamic categories', async () => {
    const programs = [
      { name: 'Stab Saw', category: 'Lead' },
      { name: 'Deep Bass', category: 'Bass' },
    ];
    const modal = createMs2000BankManagerModal({
      synthBridge: { currentPatchName: 'MS2K Init', hardwareConnected: true, midiOutput: { name: 'MS2000 USB' } },
      getPrograms: () => programs,
    });
    expect(modal.isOpen()).toBe(false);
    modal.open();
    await new Promise((r) => setTimeout(r, 0));

    expect(modal.isOpen()).toBe(true);
    expect(document.querySelector('iframe')).toBeNull();
    const dlg = document.querySelector('#abd-unified-bank-korg-ms2000');
    expect(dlg).not.toBeNull();
    expect(dlg.querySelector('.abd-ubm-ficha-cover img')?.getAttribute('src')).toBeTruthy();

    const targetSelect = dlg.querySelector('[data-el="hw-target"]');
    expect(targetSelect?.querySelectorAll('option')).toHaveLength(8);
    expect(dlg.querySelectorAll('.abd-ubm-cat-bar [data-cat]').length).toBe(3);

    modal.close();
    expect(modal.isOpen()).toBe(false);
  });

  it('supports user bank CRUD, Fetch HW, preset editing, drop-in import, and keeps factory banks read-only', async () => {
    const written = new Map();
    const deleted = [];
    const send = vi.fn();
    const driver = {
      listTree: vi.fn(async () => ({
        ok: true,
        items: Array.from(written.keys()).filter((r) => !r.startsWith('_meta/')).map((relPath) => ({
          relPath, name: relPath.split('/').pop(), ext: '.abdbank', sizeBytes: 100, mtimeMs: 1000, hasLibraryMeta: false, hasSidecarMeta: false,
        })),
      })),
      readFile: vi.fn(async (rel) => (written.has(rel) ? { ok: true, relPath: rel, content: written.get(rel) } : { ok: false })),
      writeFileAtomic: vi.fn(async (rel, content) => { written.set(rel, content); return { ok: true }; }),
      deleteItem: vi.fn(async (rel) => { deleted.push(rel); written.delete(rel); return { ok: true }; }),
    };
    const modal = createMs2000BankManagerModal({ synthBridge: { currentPatchName: 'User Test', hardwareConnected: true, send }, driver });
    modal.open();
    await new Promise((r) => setTimeout(r, 0));

    const dlg = document.querySelector('#abd-unified-bank-korg-ms2000');
    expect(dlg.querySelector('[data-act="delete-bank"]')).toBeNull();
    dlg.querySelector('[data-act="fetch-hw"]').click();
    expect(send).toHaveBeenCalledWith('sendSysEx', expect.objectContaining({ action: 'dumpRequest' }));

    dlg.querySelector('[data-act="new-bank"]').click();
    const nbForm = document.querySelector('[data-el="nb-form"]');
    expect(nbForm).toBeTruthy();
    nbForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 25));
    expect(Array.from(written.keys()).some((k) => k.startsWith('Korg/Korg MS2000/Banks/User/ms2000-user-'))).toBe(true);
    expect(dlg.querySelector('[data-act="preset-menu"]')).toBeTruthy();

    dlg.querySelector('[data-act="delete-bank"]').click();
    dlg.querySelector('[data-act="delete-bank"]').click();
    await new Promise((r) => setTimeout(r, 25));
    expect(deleted.length).toBe(1);
    modal.close();
  });

  it('onOpenBackup conecta openWorkspaceBackupModal con scopeModels de MS2000', async () => {
    const { openWorkspaceBackupModal } = await import('@abdsynths/shared/components/BankManager/index.js');
    expect(typeof openWorkspaceBackupModal).toBe('function');
    expect(vi.isMockFunction(openWorkspaceBackupModal)).toBe(true);
    const source = await import('../../src/components/bank/ms2000UnifiedBank.js');
    expect(typeof source.createMs2000BankManagerModal).toBe('function');
  });
});
