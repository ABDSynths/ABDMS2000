/**
 * @file ms2000UnifiedBank.js
 * @brief Adaptador Zero-Iframe dirigido por ModelContract para ABDMS2000 (korg-ms2000 + microkorg + abd-sm002).
 */

import '@abdsynths/shared/styles/components/modal-dialog.css';
import '@abdsynths/shared/components/BankManager/unifiedBank.css';
import { openUniversalBankManager } from '@abdsynths/shared/components';
import { openWorkspaceBackupModal } from '@abdsynths/shared/components/BankManager/index.js';
import { createWorkspaceStorageDriver } from '@abdsynths/shared/utils/BanksStorage/index.js';
import { resolveContractMeta, createContractSysexDetector, buildModelCatalogFromContracts } from '@abdsynths/shared/components/BankManager/contractBankHelper.js';
import korgMs2000Contract, { korgMicrokorgContract, korgAbdSm002Contract } from '@abdsynths/shared/bank-manager-contracts/Models/korg-ms2000.ts';
import ms2000CoverUrl from '@abdsynths/shared/assets/models/korg-ms2000.webp';
import korgLogoUrl from '@abdsynths/shared/assets/brands/korg-logo-white.svg';
import {
  base64ToBytes, buildClassifiedFolder, bytesToBase64, classifyBank, createFormatImporterRegistry,
  createWorkspaceBackup, encodeCoverToWebpDataUrl, inspectBackupRestorePlan, parseAbdbankBytes,
  applyWorkspaceBackup, scanWorkspace, smartImportFiles,
} from '@abdsynths/bank-manager-workspace';
import {
  buildMs2000AbdbankZip, createNewMs2000Bank, deleteMs2000Bank, exportMs2000Bank, exportMs2000Preset,
  fetchMs2000FromHardware, getMs2000HardwareStatus, swapMs2000UserPresets, updateMs2000UserPreset,
} from './ms2000BankIoAdapter.js';

const dec = new TextDecoder();

export function createMs2000BankManagerModal({ synthBridge, getPrograms, getSelectedIndex, onSelectProgram, driver: customDriver, locale = 'en' } = {}) {
  const meta = resolveContractMeta(korgMs2000Contract, korgAbdSm002Contract);
  const scopeModels = meta.scopeModels;
  const modelCatalog = buildModelCatalogFromContracts(
    [korgAbdSm002Contract, korgMs2000Contract, korgMicrokorgContract],
    { brandLogos: { Korg: korgLogoUrl }, modelCovers: { 'abd-sm002': ms2000CoverUrl, 'korg-ms2000': ms2000CoverUrl } },
  );
  const driver = customDriver || createWorkspaceStorageDriver();
  const registry = createFormatImporterRegistry({
    detectSysexModel: createContractSysexDetector([korgMs2000Contract, korgMicrokorgContract, korgAbdSm002Contract]),
  });

  let handle = null;
  let catalogPatches = [];
  const setStatus = (msg) => { handle?.modal?.setStatus?.(msg); };

  const syncProgramsFromHost = () => {
    const progs = typeof getPrograms === 'function' ? getPrograms() : [];
    if (Array.isArray(progs) && progs.length > 0) {
      catalogPatches = progs.slice(0, meta.bankCapacity).map((p, idx) => ({
        index: idx, name: p?.name || `Program ${idx + 1}`,
        category: p?.category || p?.meta?.category || '', isPro: Boolean(p?.isAdvanced || p?.isPro), patchData: p,
      }));
    }
  };

  if (typeof synthBridge?.on === 'function') {
    const applyList = (list) => {
      if (!Array.isArray(list) || !list.length) return;
      catalogPatches = list.slice(0, meta.bankCapacity).map((p, idx) => ({
        index: Number.isFinite(Number(p.index ?? p.slot)) ? Number(p.index ?? p.slot) : idx,
        name: p.name || `Program ${idx + 1}`,
        category: p?.category || p?.meta?.category || '', isPro: Boolean(p?.isAdvanced || p?.isPro), patchData: p,
      }));
    };
    synthBridge.on('presetCatalog', (payload) => applyList(payload?.programs));
    synthBridge.on('bank.data', (payload) => applyList(payload?.slots));
  }

  const refresh = async () => {
    try { handle?.modal?.setWorkspaceData?.(await scanWorkspace({ driver, registry, scopeModels, modelCatalog })); }
    catch (err) { setStatus(`Workspace scan error: ${err?.message || 'failed'}`); }
  };

  const builtInBanks = [{
    relPath: `__builtin__/${meta.modelId}-internal`,
    name: `${meta.displayName} Internal Bank (${meta.bankLabels[0]}–${meta.bankLabels[meta.bankLabels.length - 1]})`,
    modelId: meta.modelId, brand: meta.manufacturer || 'Korg', modelName: meta.displayName, origin: 'official', author: meta.manufacturer,
    description: `Internal ${meta.bankCapacity} programs (${meta.bankLabels.length} banks x ${meta.programsPerBank})`,
    tags: ['factory', `${meta.bankCapacity}-programs`], presetFormat: 'native', isBuiltIn: true,
  }];

  const mapRow = (p, i) => ({
    index: i, slotLabel: meta.getProgramAddress(i), name: p?.name || `Program ${i + 1}`,
    category: p?.category || p?.meta?.category || '', isPro: Boolean(p?.isPro || p?.isAdvanced),
    isFavorite: Boolean(p?.isFavorite), patchData: p,
  });

  const getBankPresets = async (bank) => {
    if (bank?.isBuiltIn) { syncProgramsFromHost(); return catalogPatches.map(mapRow); }
    if (bank?.relPath && /\.abdbank$/i.test(bank.relPath)) {
      const res = await driver.readFile(bank.relPath, 'base64');
      if (res?.ok) {
        const parsed = parseAbdbankBytes(base64ToBytes(res.content), bank.name);
        const bytes = parsed?.entries?.get('patches/bank.json');
        const arr = bytes ? JSON.parse(dec.decode(bytes)) : (parsed?.manifest?.patches || []);
        return arr.map(mapRow);
      }
    }
    if (bank?.relPath && /\.json$/i.test(bank.relPath)) {
      const res = await driver.readFile(bank.relPath, 'utf8');
      if (res?.ok) { const parsed = JSON.parse(res.content); return (Array.isArray(parsed.patches) ? parsed.patches : []).map(mapRow); }
    }
    return [];
  };

  const importFiles = async (files) => {
    const res = await smartImportFiles({ files, driver, registry, modelCatalog, scopeModels, activeModelId: meta.modelId });
    await refresh();
    if (res.imported.length === 1 && res.imported[0]?.relPath) await handle?.modal?.selectBank?.(res.imported[0].relPath);
    if (res.summary) setStatus(res.summary);
  };

  const open = () => {
    if (handle) return;
    syncProgramsFromHost();
    synthBridge?.send?.('getPresetCatalog', {}); synthBridge?.send?.('bank.read', { system: 'native' });
    handle = openUniversalBankManager({
      hostModel: 'abd-sm002', modelId: meta.modelId, scopeModels,
      title: `ABDMS2000 — ${meta.displayName} / microKORG Bank Manager`,
      zeroIframe: true, lockModel: true, slotCapacity: meta.bankCapacity,
      hardwareTargets: meta.hardwareTargets, hardwareContracts: [korgMs2000Contract, korgMicrokorgContract],
      modelCatalog, modelCoverUrl: ms2000CoverUrl,
      selectedIndex: typeof getSelectedIndex === 'function' ? getSelectedIndex() : 0,
      builtInBanks, getBankPresets,
      models: [{ id: meta.modelId, name: meta.displayName }, { id: korgMicrokorgContract.modelId, name: korgMicrokorgContract.displayName }],
      patches: catalogPatches, locale, encodeCover: encodeCoverToWebpDataUrl,
      getHardwareStatus: () => getMs2000HardwareStatus(synthBridge, meta), useWebMidiFallback: true,
      onRefresh: refresh,
      onPickFolder: async () => { try { await driver.pickBanksRootDir?.(); await refresh(); } catch { /* cancelled */ } },
      onLoadSlot: (preset, idx) => {
        const slot = Number.isFinite(Number(idx)) ? Number(idx) : 0;
        if (typeof onSelectProgram === 'function') onSelectProgram(slot);
        else synthBridge?.send?.('loadProgram', { index: slot });
        setStatus(`Loaded ${preset?.slotLabel || ''} ${preset?.name || ''}`);
      },
      onLoadBank: async (bank) => {
        if (bank?.isBuiltIn || !bank?.relPath) return;
        const isJson = /\.json$/i.test(bank.relPath);
        const fileRes = await driver.readFile(bank.relPath, isJson ? 'utf8' : 'base64');
        if (!fileRes?.ok) return;
        if (/\.syx$/i.test(bank.relPath)) synthBridge?.send?.('sendSysEx', { payload: fileRes.content });
        else if (isJson) { const parsed = JSON.parse(fileRes.content); if (Array.isArray(parsed.patches)) catalogPatches = parsed.patches.slice(0, meta.bankCapacity); }
      },
      onSendToHardware: meta.supportsHardwareBulk ? async (bank, target) => {
        if (!bank?.relPath || bank.isBuiltIn) { setStatus(`Target: HW ${target?.label || ''}`); return; }
        const fileRes = await driver.readFile(bank.relPath, 'base64');
        if (fileRes?.ok) { synthBridge?.send?.('sendSysEx', { payload: fileRes.content, bank: target?.id }); setStatus(`Sent to HW ${target?.label || ''}`); }
      } : null,
      onFetchFromHardware: meta.supportsHardwareDumpRequest ? (target) => fetchMs2000FromHardware({ synthBridge, target: target || meta.hardwareTargets[0], setStatus }) : null,
      onExportBank: (bank, presets) => exportMs2000Bank({ bank, presets, meta, setStatus }),
      onExportPreset: (preset, slotIdx) => exportMs2000Preset({ preset, slotIdx, setStatus }),
      onEditPreset: (bank, slotIdx, patchUpdate) => updateMs2000UserPreset({ bank, slotIdx, patchUpdate, driver, refresh, setStatus }),
      onSwapPresets: (bank, fromIdx, toIdx) => swapMs2000UserPresets({ bank, fromIdx, toIdx, driver, refresh, setStatus }),
      onNewBank: async () => { const rel = await createNewMs2000Bank({ meta, driver, refresh, setStatus }); if (rel) await handle?.modal?.selectBank?.(rel); return rel; },
      onDeleteBank: (bank) => deleteMs2000Bank({ bank, driver, refresh, setStatus }),
      onDropFiles: importFiles,
      onImport: () => new Promise((resolve) => {
        const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = '.zip,.abdbank,.syx,.mid,.json';
        inp.onchange = async () => { await importFiles(inp.files); resolve(); }; inp.click();
      }),
      onSaveBank: async () => {
        syncProgramsFromHost();
        const bankName = String(synthBridge?.currentPatchName || `${meta.displayName} User Bank`);
        const slug = bankName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const sm = modelCatalog[0];
        const zip = buildMs2000AbdbankZip({ bankName, modelId: sm.modelId, brand: sm.brand, modelName: sm.modelName, origin: 'user', presetFormat: 'native', patches: catalogPatches });
        const relPath = `${buildClassifiedFolder({ brand: sm.brand, modelName: sm.modelName, kind: 'Banks', origin: 'User' })}/${slug}.abdbank`;
        await driver.writeFileAtomic(relPath, bytesToBase64(zip), 'base64');
        await refresh(); await handle?.modal?.selectBank?.(relPath); setStatus(`Saved ${bankName}.abdbank`);
      },
      onSaveProperties: async (payload, bank) => { const c = modelCatalog.find((m) => m.modelId === (payload.modelId || bank.modelId)) || modelCatalog[1]; await classifyBank({ driver, relPath: bank.relPath, metadata: { ...payload, modelId: c.modelId, brand: c.brand, modelName: c.modelName, kind: bank.kind || 'Banks' }, moveFile: payload.moveFile }); await refresh(); },
      onClassifyUnclassified: async (item, payload) => { const c = modelCatalog.find((m) => m.modelId === payload.modelId) || modelCatalog[1]; await classifyBank({ driver, relPath: item.relPath, metadata: { ...payload, brand: c.brand, modelName: c.modelName, kind: 'Banks' }, moveFile: payload.moveFile !== false }); await refresh(); },
      onOrganize: async (items) => { for (const b of items || []) { const c = modelCatalog.find((m) => m.modelId === b.modelId) || modelCatalog[1]; await classifyBank({ driver, relPath: b.relPath, metadata: { modelId: c.modelId, brand: c.brand, modelName: c.modelName, kind: b.kind || 'Banks', origin: b.origin || 'User', libraryName: b.libraryName }, moveFile: true }); } await refresh(); },
      onClose: () => { handle = null; },
      onOpenBackup: () => openWorkspaceBackupModal({
        banks: [],
        scopeModels,
        models: modelCatalog,
        locale,
        onCreateBackup: ({ selectedModels }) => createWorkspaceBackup({ driver, scopeModels, selectedModels }),
        onInspectBackupPlan: (backupBytes) => inspectBackupRestorePlan({ driver, backupBytes, scopeModels }),
        onApplyBackup: ({ backupBytes, selectedRelPaths, conflictStrategy }) => applyWorkspaceBackup({ driver, backupBytes, selectedRelPaths, conflictStrategy, scopeModels }),
        onRestored: async () => { await refresh(); },
      }),
    });
    refresh();
  };

  return { open, close: () => { if (!handle) return; const h = handle; handle = null; h.close(); }, toggle: () => (handle ? handle.close() : open()), isOpen: () => handle !== null };
}
