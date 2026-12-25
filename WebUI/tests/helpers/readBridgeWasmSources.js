// WebUI/tests/helpers/readBridgeWasmSources.js — Lee y concatena
// WebUI/src/bridge/bridgeWasm.js + todos los WebUI/src/bridge/parts/bridgeWasm-*.js
// ordenados alfabéticamente, para que los tests que inspeccionan el código
// fuente lean el módulo completo, no solo la fachada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'bridge');

export function readBridgeWasmSources() {
  const facade = readFileSync(join(DIR, 'bridgeWasm.js'), 'utf8').replace(/\r\n/g, '\n');
  const parts = ['bridgeWasm-commands.js', 'bridgeWasm-diagnostic.js', 'bridgeWasm-init.js', 'bridgeWasm-messages.js', 'bridgeWasm-program.js', 'bridgeWasm-telemetry.js'];
  return [facade, ...parts.map((f) => readFileSync(join(DIR, 'parts', f), 'utf8').replace(/\r\n/g, '\n'))].join('\n');
}
