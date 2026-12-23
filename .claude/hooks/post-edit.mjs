// After a file is edited: formats it, then lints it so Claude can fix problems right away.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { block, projectPath, readInput, root } from './shared.mjs';

const { tool_input: input } = await readInput();
const path = projectPath(input.file_path);
const prettier = join(root, 'node_modules/prettier/bin/prettier.cjs');
if (path === undefined || !existsSync(join(root, path)) || !existsSync(prettier)) process.exit(0);

spawnSync(process.execPath, [prettier, '--write', '--ignore-unknown', path], { cwd: root });

const app = /^(apps\/[^/]+)\/(.+\.tsx?)$/.exec(path);
if (app) {
  const cwd = join(root, app[1]);
  const eslint = join(cwd, 'node_modules/eslint/bin/eslint.js');
  if (!existsSync(eslint)) process.exit(0);
  const args = [eslint, '--max-warnings=0', '--no-warn-ignored', app[2]];
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) block(`Lint errors in ${path}:\n${result.stdout}${result.stderr}`);
}
