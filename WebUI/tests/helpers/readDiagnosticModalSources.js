// WebUI/tests/helpers/readDiagnosticModalSources.js — Lee y concatena
// WebUI/src/ui/diagnosticModal.js + todos los WebUI/src/ui/parts/diagnosticModal-*.js
// ordenados alfabéticamente, para que los tests que inspeccionan el código
// fuente lean el módulo completo, no solo la fachada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'WebUI', 'src', 'ui', 'parts');

export function readDiagnosticModalSources() {
  const facade = readFileSync(join(process.cwd(), 'WebUI', 'src', 'ui', 'diagnosticModal.js'), 'utf8').replace(/\r\n/g, '\n');
  const parts = ['diagnosticModal-init-listeners.js', 'diagnosticModal-init-shell.js', 'diagnosticModal-scope.js', 'diagnosticModal-state.js', 'diagnosticModal-tone.js'];
  return [facade, ...parts.map((f) => readFileSync(join(DIR, f), 'utf8').replace(/\r\n/g, '\n'))].join('\n');
}
