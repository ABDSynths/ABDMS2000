// WebUI/tests/helpers/readDrawerSources.js — Lee y concatena todos los módulos de
// WebUI/src/ui/drawers/ para que los tests que inspeccionan el código fuente
// lean los módulos extraídos, no solo app.js.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'ui', 'drawers');

export function readDrawerSources() {
  const files = [
    'index.js',
    'oscDrawers.js',
    'mixerDrawer.js',
    'vocoderConfigDrawer.js',
    'vocoderBandsDrawer.js',
    'filterAmpDrawers.js',
    'egDrawers.js',
    'lfoDrawers.js',
    'modMatrixDrawer.js',
    'arpDrawer.js',
    'arpParts.js',
    'modSeqDrawer.js',
    'modSeqParts.js',
    'fxDrawers.js',
    'timbreTools.js',
    'voiceDrawer.js',
    'pitchGlobalDrawers.js',
  ];
  return files.map((f) => readFileSync(join(DIR, f), 'utf8').replace(/\r\n/g, '\n')).join('\n');
}
