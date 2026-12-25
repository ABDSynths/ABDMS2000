// WebUI/src/ui/wavetableBrowser.js — Advanced Mode Wavetable Browser for 512-slot DWGS bank.
// Fachada < 170 L: instancia y cablea las partes (categorías / estado / waveform / render / overlay / api).
// Mantiene 100% de la API pública (ver git HEAD).
export { openWavetableBrowser, close, syncCatalogFromEngine, isBrowserOpen, getWaveName } from './parts/wavetableBrowser-api.js';
