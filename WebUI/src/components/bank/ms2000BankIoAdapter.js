/**
 * @file ms2000BankIoAdapter.js
 * @brief Operaciones de exportacion, Fetch HW, edicion de presets y CRUD usuario para ABDMS2000.
 */

import { base64ToBytes, buildClassifiedFolder, bytesToBase64, parseAbdbankBytes, writeZipStoreEntries } from '@abdsynths/bank-manager-workspace';
import korgMs2000Contract from '@abdsynths/shared/bank-manager-contracts/Models/korg-ms2000.ts';

const enc = new TextEncoder();
const dec = new TextDecoder();

function triggerBrowserDownload(blob, fileName) {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function safeSlug(name, fallback = 'bank') {
  return String(name || fallback).replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function buildMs2000AbdbankZip({ bankName, modelId, brand = '', modelName = '', kind = 'Banks', origin = 'user', presetFormat = 'native', patches = [] }) {
  const manifest = {
    schemaVersion: 2, bankName, modelId,
    ...(brand ? { brand } : {}), ...(modelName ? { modelName } : {}), ...(kind ? { kind } : {}),
    origin, presetFormat, tags: [], updatedAt: new Date().toISOString(),
  };
  return writeZipStoreEntries(new Map([
    ['manifest.json', enc.encode(JSON.stringify(manifest, null, 2))],
    ['patches/bank.json', enc.encode(JSON.stringify(patches))],
  ]));
}

export function getMs2000HardwareStatus(synthBridge, meta) {
  const connected = Boolean(synthBridge?.hardwareConnected || synthBridge?.midiOutput);
  return {
    connected,
    deviceName: synthBridge?.midiOutput?.name || synthBridge?.hardwareDeviceName || (connected ? meta.displayName : ''),
  };
}

export function fetchMs2000FromHardware({ synthBridge, target, setStatus }) {
  if (typeof synthBridge?.send !== 'function') {
    setStatus('Synth bridge unavailable for hardware dump request');
    return false;
  }
  const reqBytes = korgMs2000Contract.buildDumpRequest?.('all', 1);
  if (!reqBytes?.length) return false;
  synthBridge.send('sendSysEx', { payload: bytesToBase64(reqBytes), bank: target?.id, action: 'dumpRequest' });
  setStatus(`Requested All-Data Dump from MS2000 (${target?.label || 'HW'})`);
  return true;
}

export function exportMs2000Bank({ bank, presets, meta, setStatus }) {
  const slug = safeSlug(bank?.name, 'ms2000-bank');
  const patches = (presets || []).map((p, i) => ({
    index: i, name: p?.name || `Program ${i + 1}`, category: p?.category || p?.patchData?.category || '',
    isFavorite: Boolean(p?.isFavorite), params: p?.patchData?.params || undefined, rawData: p?.patchData?.rawData || undefined,
  }));
  const zip = buildMs2000AbdbankZip({ bankName: bank?.name || slug, modelId: meta.modelId, origin: bank?.origin || 'user', presetFormat: bank?.presetFormat || 'native', patches });
  triggerBrowserDownload(new Blob([zip], { type: 'application/zip' }), `${slug}.abdbank`);
  setStatus(`Exported ${slug}.abdbank`);
}

export function exportMs2000Preset({ preset, slotIdx, setStatus }) {
  const num = String((Number(slotIdx) || 0) + 1).padStart(3, '0');
  const slug = `${num}_${safeSlug(preset?.name, 'program')}`;
  const payload = { name: preset?.name || `Program ${(Number(slotIdx) || 0) + 1}`, modelId: 'abd-sm002', category: preset?.category || '', patch: preset?.patchData || {} };
  triggerBrowserDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `${slug}.json`);
  setStatus(`Exported ${slug}.json`);
}

async function rewriteMs2000Bank({ bank, driver, mutate, refresh, setStatus, msg }) {
  if (!bank || bank.isBuiltIn || !/\.abdbank$/i.test(bank.relPath || '')) { setStatus('Only editable .abdbank user banks can be modified'); return false; }
  const res = await driver.readFile(bank.relPath, 'base64');
  if (!res?.ok) return false;
  const parsed = parseAbdbankBytes(base64ToBytes(res.content), bank.name);
  const bankBytes = parsed?.entries?.get('patches/bank.json');
  const arr = bankBytes ? JSON.parse(dec.decode(bankBytes)) : [];
  mutate(arr);
  const entries = parsed?.entries instanceof Map ? new Map(parsed.entries) : new Map();
  entries.set('patches/bank.json', enc.encode(JSON.stringify(arr)));
  await driver.writeFileAtomic(bank.relPath, bytesToBase64(writeZipStoreEntries(entries)), 'base64');
  await refresh(); if (msg) setStatus(msg);
  return true;
}

export function updateMs2000UserPreset({ bank, slotIdx, patchUpdate, driver, refresh, setStatus }) {
  const limit = Number(bank?.slotLimit) || 128;
  if (slotIdx < 0 || slotIdx >= limit) {
    setStatus?.(`Slot ${slotIdx + 1} exceeds bank limit (${limit})`);
    return false;
  }
  return rewriteMs2000Bank({
    bank, driver, refresh, setStatus, msg: `Updated slot ${slotIdx + 1}`,
    mutate: (arr) => {
      while (arr.length <= slotIdx) arr.push({ index: arr.length, name: `Init ${arr.length + 1}`, category: '' });
      const cur = arr[slotIdx] || { index: slotIdx, name: `Program ${slotIdx + 1}` };
      if (patchUpdate?.pastedPatch) { arr[slotIdx] = { ...patchUpdate.pastedPatch, index: slotIdx, name: patchUpdate.name || cur.name }; return; }
      arr[slotIdx] = {
        ...cur,
        ...(patchUpdate?.name !== undefined ? { name: patchUpdate.name } : {}),
        ...(patchUpdate?.category !== undefined ? { category: patchUpdate.category } : {}),
        ...(patchUpdate?.isFavorite !== undefined ? { isFavorite: Boolean(patchUpdate.isFavorite) } : {}),
      };
    },
  });
}

export function swapMs2000UserPresets({ bank, fromIdx, toIdx, driver, refresh, setStatus }) {
  return rewriteMs2000Bank({
    bank, driver, refresh, setStatus, msg: `Swapped slot ${fromIdx + 1} <-> ${toIdx + 1}`,
    mutate: (arr) => { const a = arr[fromIdx], b = arr[toIdx]; if (!a || !b) return; arr[fromIdx] = { ...b, index: fromIdx }; arr[toIdx] = { ...a, index: toIdx }; },
  });
}

export async function createNewMs2000Bank({ meta, driver, refresh, setStatus }) {
  const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
  const bankName = `MS2000 User ${stamp}`;
  const patches = Array.from({ length: meta.bankCapacity }, (_, i) => ({ index: i, name: `Init ${meta.getProgramAddress(i)}`, category: '' }));
  const brand = meta.manufacturer || 'Korg';
  const dir = buildClassifiedFolder({ brand, modelName: meta.displayName, kind: 'Banks', origin: 'User' });
  const zip = buildMs2000AbdbankZip({ bankName, modelId: meta.modelId, brand, modelName: meta.displayName, origin: 'user', presetFormat: 'native', patches });
  const relPath = `${dir}/ms2000-user-${stamp}.abdbank`;
  await driver.writeFileAtomic(relPath, bytesToBase64(zip), 'base64');
  await refresh(); setStatus(`Created ${bankName}`);
  return relPath;
}

export async function deleteMs2000Bank({ bank, driver, refresh, setStatus }) {
  if (!bank || bank.isBuiltIn) { setStatus('Factory banks are read-only'); return false; }
  await (driver.deleteItem || driver.deleteFile)?.(bank.relPath);
  await refresh(); setStatus(`Deleted ${bank.name}`);
  return true;
}
