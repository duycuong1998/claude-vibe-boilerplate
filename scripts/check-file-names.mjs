// Checks file and folder names against docs/NAMING.md.
import { globSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEBAB_FILE = /^[a-z0-9]+(?:[-.][a-z0-9]+)*$/;
const WEB_FILE = /^[A-Za-z][A-Za-z0-9]*(?:\.(?:module|test))?$/;

const RULES = [
  { base: 'apps/api/src', file: KEBAB_FILE, hint: 'kebab-case, for example notes.service.ts' },
  { base: 'apps/api/test', file: KEBAB_FILE, hint: 'kebab-case, for example notes.test.ts' },
  { base: 'packages/shared/src', file: KEBAB_FILE, hint: 'kebab-case, for example note.ts' },
  { base: 'apps/web/src', file: WEB_FILE, hint: 'NoteList.tsx or noteQueries.ts' },
];

const errors = [];
for (const { base, file, hint } of RULES) {
  const names = globSync('**/*.{ts,tsx,css}', { cwd: join(root, base) });
  for (const name of names.filter((path) => !path.startsWith('generated'))) {
    const path = `${base}/${name.replaceAll(sep, '/')}`;
    if (!file.test(basename(name).replace(/\.\w+$/, '')))
      errors.push(`${path}: file name should be ${hint}`);
    const folders = dirname(name).split(sep);
    if (folders.some((folder) => folder !== '.' && !KEBAB.test(folder))) {
      errors.push(`${path}: folder names use kebab-case`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'));
  process.exit(1);
}
console.log('✓ File names follow the rules.');
