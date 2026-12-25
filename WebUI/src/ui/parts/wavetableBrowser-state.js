// WebUI/src/ui/parts/wavetableBrowser-state.js — Mutable browser state (part of wavetableBrowser.js).
import { BOOTSTRAP_CATALOG } from './wavetableBrowser-categories.js';

export const wbState = {
  isOpen: false,
  activeCategory: 0, // 0 = All
  searchQuery: '',
  selectedSlot: 0,
  overlayEl: null,
  gridEl: null,
  searchInput: null,
  onSlotSelected: null, // callback(slotNumber)
  fullCatalog: [...BOOTSTRAP_CATALOG],
  currentSynthMode: 0, // 0: MS2000, 1: microKORG, 2: Advanced
};
