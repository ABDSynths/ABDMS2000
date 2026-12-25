// WebUI/tests/helpers/readLcdProgrammerSources.js — Lee y concatena
// WebUI/src/ui/lcdProgrammer.js + todos los WebUI/src/ui/parts/lcdProgrammer-*.js
// ordenados alfabéticamente, para que los tests que inspeccionan el código
// fuente lean el módulo completo, no solo la fachada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'ui', 'parts');

export function readLcdProgrammerSources() {
  const facade = readFileSync(join(process.cwd(), 'WebUI', 'src', 'ui', 'lcdProgrammer.js'), 'utf8').replace(/\r\n/g, '\n');
  const parts = [
    'lcdProgrammer-display.js',
    'lcdProgrammer-demo.js',
    'lcdProgrammer-load.js',
    'lcdProgrammer-nav.js',
    'lcdProgrammer-browser.js',
    'lcdProgrammer-pages.js',
    'lcdProgrammer-pages-menu.js',
    'lcdProgrammer-pages-menu-1.js',
    'lcdProgrammer-pages-menu-2.js',
    'lcdProgrammer-pages-global.js',
  ];
  return [facade, ...parts.map((f) => readFileSync(join(DIR, f), 'utf8').replace(/\r\n/g, '\n'))].join('\n');
}
