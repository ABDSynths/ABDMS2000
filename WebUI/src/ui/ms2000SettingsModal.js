/**
 * ABDMS2000 — ui/ms2000SettingsModal.js
 * GlobalSettingsModal: Audio Output/SR/Buffer, MIDI, 11/11 temas L/D,
 * idioma ES/EN y directorio <SuiteWorkspaceRoot> sin fallback silencioso IndexedDB.
 */

import { createGlobalSettingsModal } from '@abdsynths/shared/components';

export function createSettingsModal({
  theme,
  getLocale,
  setLocale,
  callNative,
  onBanksRootChange,
  getBanksRootDir,
} = {}) {
  const host = () => (typeof window !== 'undefined' ? window.__ABD_BRIDGE__ : null);

  const modal = createGlobalSettingsModal({
    id: 'abdms2000-global-settings-dialog',
    initialState: {
      locale: getLocale?.() || 'es',
      colorScheme: theme?.getScheme?.() || 'dark',
      themeFamily: theme?.getFamily?.() || 'ms2000',
    },
    isNative: () => Boolean(host()),
    getAudioConfig: () => ({
      isStandalone: true,
      audioDevices: [],
      currentAudioDevice: 0,
      sampleRates: [44100, 48000],
      currentSampleRate: 48000,
      bufferSizes: [128, 256, 512],
      currentBufferSize: 256,
    }),
    getMidiDevices: () => ({ inputs: [], outputs: [] }),
    onLocaleChange: (locale) => setLocale?.(locale),
    onSchemeChange: (scheme) => theme?.setScheme?.(scheme),
    onThemeFamilyChange: (family) => theme?.setFamily?.(family),
    onAudioConfigChange: () => {},
    onSelectMidiInput: () => {},
    onRefreshMidi: () => {},
    chooseWorkingDir: async () => {
      const res = await callNative?.('browseWorkspaceFolder');
      if (!res || res === 'cancelado') return '';
      const data = typeof res === 'string' ? JSON.parse(res) : res;
      return data?.path || '';
    },
    pickBanksRootDir: async () => {
      const res = await callNative?.('browseBanksFolder');
      if (!res || res === 'cancelado') return '';
      const data = typeof res === 'string' ? JSON.parse(res) : res;
      return data?.banksRootDir || data?.path || '';
    },
    getBanksRootDir: () => getBanksRootDir?.(),
    onBanksRootChange: (dir) => onBanksRootChange?.(dir),
  });

  async function open() {
    modal.syncFromHost({
      locale: getLocale?.() || 'es',
      colorScheme: theme?.getScheme?.() || 'dark',
      themeFamily: theme?.getFamily?.() || 'ms2000',
    });
    modal.open();
  }

  return {
    open,
    close: modal.close,
    render: modal.render,
    syncFromHost: modal.syncFromHost,
    destroy: modal.destroy,
    getState: modal.getState,
  };
}
