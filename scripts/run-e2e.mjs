// Runs scripts/e2e-ego.mjs in Ego Lite (`ego-browser nodejs`) against the current dist/ build.
// Ego Lite scripts do not inherit the working directory or env, so this fills in the project path.
// The script writes its report to docs/e2e-last-run.txt; this runner prints it and sets the exit code.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = resolve(root, 'docs/e2e-last-run.txt');
const source = readFileSync(resolve(root, 'scripts/e2e-ego.mjs'), 'utf8');
const script = source.replaceAll('__ROOT__', JSON.stringify(root).slice(1, -1));

rmSync(reportPath, { force: true });
const result = spawnSync('ego-browser', ['nodejs'], { input: script, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
if (result.error) {
  console.error(`Could not start ego-browser: ${result.error.message}`);
  process.exit(1);
}
if (!existsSync(reportPath)) {
  console.error('No report was written. Ego Lite output:');
  console.error(`${result.stdout ?? ''}${result.stderr ?? ''}`);
  process.exit(1);
}
const report = readFileSync(reportPath, 'utf8');
process.stdout.write(report);
process.exit(report.includes('E2E PASS') ? 0 : 1);
