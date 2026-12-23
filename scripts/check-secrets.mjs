// Finds secrets written into code. Prints only the file and line, never the value.
// A safety net for well-known key formats, not a replacement for reviewing before a commit.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const SECRET_FILE = /(^|\/)(\.env(\.(?!example$)[^/]+)?|[^/]+\.(pem|key|p12|pfx))$/;
const PATTERNS = [
  ['a private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ['an AWS key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['token GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{60,})/],
  ['an AI service key', /\bsk-[A-Za-z0-9_-]{32,}/],
  ['a Google key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['token Slack', /\bxox[abprs]-[0-9A-Za-z-]{20,}/],
  [
    'a password in a connection URL',
    /\b[a-z][a-z0-9+]*:\/\/[^\s:/@]+:(?!change-this-)[^\s@/${}]+@/,
  ],
];

const git = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
});
if (git.status !== 0) {
  console.error(
    '✗ A git repository is needed to know which files will be committed. Run git init first.',
  );
  process.exit(1);
}

const errors = [];
for (const path of git.stdout.split('\0')) {
  if (path === '' || path === 'pnpm-lock.yaml' || !existsSync(join(root, path))) continue;
  if (SECRET_FILE.test(path)) errors.push(`${path}: holds secrets, must not be committed`);
  const lines = readFileSync(join(root, path), 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const [name, pattern] of PATTERNS) {
      if (pattern.test(line)) errors.push(`${path}:${i + 1}: looks like ${name}`);
    }
  });
}

if (errors.length > 0) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'));
  console.error('Rotate any leaked secret. Removing it from the code is not enough.');
  process.exit(1);
}
console.log('✓ No secrets found in the code.');
