// Everything in the repository is written in English.
import { globSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const SOURCES = [
  '{apps,packages,scripts,infra}/**/*.{ts,tsx,js,mjs,css,html,prisma,sql,yaml,conf}',
  '{docs,infra,.claude}/**/*.{md,html,mjs}',
  '*.md',
  'infra/Dockerfile*',
  '*.{js,json,yaml}',
  '.env.example',
];
const SKIP = new Set(['node_modules', 'dist', 'coverage', '.turbo', 'generated']);
// Maps the words of the project owner, in their language, to names in the code.
const GLOSSARY = 'docs/GLOSSARY.md';
// These lines hold the project name, which may be in any language.
const PROJECT_NAME_LINES = {
  'apps/web/index.html': /<title>/,
  'CLAUDE.md': /^# /,
  'README.md': /^# /,
};
const NON_ENGLISH = /(?![a-z])\p{L}|\p{M}/iu;

const files = globSync(SOURCES, { cwd: root, exclude: (path) => SKIP.has(path.split(sep).at(-1)) })
  .map((path) => path.replaceAll(sep, '/'))
  .filter((path) => path !== GLOSSARY);

const errors = files.flatMap((path) =>
  readFileSync(join(root, path), 'utf8')
    .split('\n')
    .flatMap((line, i) =>
      NON_ENGLISH.test(line) && !PROJECT_NAME_LINES[path]?.test(line)
        ? [`${path}:${i + 1}: write this in English`]
        : [],
    ),
);

if (errors.length > 0) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'));
  process.exit(1);
}
console.log(`✓ Everything is in English (${files.length} files).`);
