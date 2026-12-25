// WebUI/src/ui/parts/lcdProgrammer-pages-menu.js — Edit Mode pages 1-16 (part of lcdProgrammer.js).
// Factory function combines pages 1-8 and 9-16.
import { buildMenuPages1 } from './lcdProgrammer-pages-menu-1.js';
import { buildMenuPages2 } from './lcdProgrammer-pages-menu-2.js';

export function buildMenuPages(instance) {
  return [
    ...buildMenuPages1(instance),
    ...buildMenuPages2(instance),
  ];
}
