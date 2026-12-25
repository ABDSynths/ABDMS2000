// WebUI/tests/helpers/readAppSources.js — Lee y concatena
// WebUI/src/app.js + todos los WebUI/src/app/*.js para que los tests
// que inspeccionan el código fuente lean los módulos extraídos.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'app');

export function readAppSources() {
  const facade = readFileSync(join(process.cwd(), 'WebUI', 'src', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
  const files = [
    'aboutModal.js',
    'bottomStrip.js',
    'bottomStrip-events.js',
    'bottomStrip-events-b.js',
    'bottomStrip-events-c.js',
    'getMs2kModeReadout.js',
    'getMs2kModeState.js',
    'setActiveTimbre.js',
    'tParam.js',
    'bottomStrip-render.js',
    'boot.js',
    'commonUtilityDrawers.js',
    'dashboardCards.js',
    'dashboardRefresh.js',
    'dashboardRefresh-b.js',
    'hardwarePages.js',
    'inputControls.js',
    'midiConfigModal.js',
    'midiConfigModal-ui.js',
    'menuActions.js',
    'menuActions-b.js',
    'navbar.js',
    'sysexInspector.js',
    'themeAudio.js',
  ];
  return [facade, ...files.map((f) => readFileSync(join(DIR, f), 'utf8').replace(/\r\n/g, '\n'))].join('\n');
}
