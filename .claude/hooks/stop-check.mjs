// Before Claude ends its turn: changed code must pass boundaries, types and lint.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { block, readInput, root } from './shared.mjs';

const input = await readInput();
// Already blocked once in this turn, so let it stop and avoid an endless loop.
if (input.stop_hook_active) process.exit(0);

/**
 * Runs a program at the project root.
 *
 * @param command - Program to run.
 * @param args - Its arguments.
 * @returns Exit status and output.
 */
const run = (command, args) => spawnSync(command, args, { cwd: root, encoding: 'utf8' });
const turbo = join(root, 'node_modules/turbo/bin/turbo');
const changed = run('git', ['status', '--porcelain', '--', 'apps', 'packages']);
if (changed.status !== 0 || changed.stdout === '' || !existsSync(turbo)) process.exit(0);

const checks = [
  ['Import boundaries', [join(root, 'scripts/check-boundaries.mjs')]],
  ['Typecheck or lint', [turbo, 'run', 'typecheck', 'lint', '--output-logs=errors-only']],
];
for (const [name, args] of checks) {
  const { status, stdout, stderr } = run(process.execPath, args);
  if (status !== 0)
    block(
      `${name} failed, fix it before reporting the work as done:\n${stdout}${stderr}`.slice(-6000),
    );
}
