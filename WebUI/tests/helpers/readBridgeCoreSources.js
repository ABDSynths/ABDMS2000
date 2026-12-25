// WebUI/tests/helpers/readBridgeCoreSources.js — Lee y concatena
// WebUI/src/bridge/bridgeCore.js + todos los WebUI/src/bridge/parts/bridgeCore-*.js
// ordenados alfabéticamente, para que los tests que inspeccionan el código
// fuente lean el módulo completo, no solo la fachada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'bridge');

export function readBridgeCoreSources() {
  const facade = readFileSync(join(DIR, 'bridgeCore.js'), 'utf8').replace(/\r\n/g, '\n');
  const parts = ['bridgeCore-api.js', 'bridgeCore-bank.js', 'bridgeCore-core.js', 'bridgeCore-events.js', 'bridgeCore-init.js', 'bridgeCore-send.js'];
  return [facade, ...parts.map((f) => readFileSync(join(DIR, 'parts', f), 'utf8').replace(/\r\n/g, '\n'))].join('\n');
}
