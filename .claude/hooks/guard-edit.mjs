// Before a file is edited: blocks protected files and code that bypasses the rules.
import { spawnSync } from 'node:child_process';
import { block, isHardRule, isSecret, projectPath, readInput, root } from './shared.mjs';

const { tool_input: input } = await readInput();
const path = projectPath(input.file_path);
if (path === undefined) process.exit(0);

if (isSecret(path)) block(`${path} holds secrets. Edit only .env.example.`);
if (isHardRule(path)) {
  block(
    `${path} is a hard rule. Write an ADR (/adr) so the project owner can approve and edit it.`,
  );
}
if (/\/migrations\/.+\.sql$/.test(path)) {
  const tracked = spawnSync('git', ['ls-files', '--error-unmatch', path], { cwd: root });
  if (tracked.status === 0) block('Do not edit a committed migration. Create a new one.');
}

if (/^(apps|packages)\/.+\.tsx?$/.test(path)) {
  const content = [input.content, input.new_string, ...(input.edits ?? []).map((e) => e.new_string)]
    .filter((part) => typeof part === 'string')
    .join('\n');
  const banned = /eslint-disable|@ts-ignore|@ts-nocheck|\b(?:it|test|describe)\.(?:skip|only)\b/;
  const found = banned.exec(content);
  if (found) block(`Do not use "${found[0]}" to bypass the rules. Fix the code.`);
}
