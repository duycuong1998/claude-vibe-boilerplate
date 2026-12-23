// Removes the sample notes feature: pnpm remove-sample
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const PRETTIER = join(root, 'node_modules/prettier/bin/prettier.cjs');
const MIGRATIONS = 'apps/api/prisma/migrations';
const REMOVED = [
  'packages/shared/src/note.ts',
  'apps/api/prisma/schema/note.prisma',
  'apps/api/src/modules/notes',
  'apps/api/test/notes.test.ts',
  'apps/web/src/features/notes',
  'apps/web/src/pages/NotesPage.tsx',
  'apps/web/src/pages/NotesPage.test.tsx',
  'docs/features/notes.md',
  'docs/artifacts/notes.html',
  'scripts/remove-sample.mjs',
];
const EDITS = [
  ['packages/shared/src/index.ts', /^.*'\.\/note\.js'.*\n/m, ''],
  ['apps/api/src/app.module.ts', /^import \{ NotesModule \}.*\n/m, ''],
  ['apps/api/src/app.module.ts', /, NotesModule\b/, ''],
  ['apps/web/src/app/App.tsx', /\bNotesPage\b/g, 'HomePage'],
  ['CLAUDE.md', /^.*`apps\/api\/src\/modules\/notes`.*\n\n/m, ''],
  ['docs/GLOSSARY.md', /^\|[^|\n]*\| `note` .*\n/m, ''],
  ['README.md', /<!-- sample-only -->[\s\S]*?<!-- \/sample-only -->\n+/, ''],
  ['package.json', /^ *"remove-sample":.*\n/m, ''],
];
const HOME_PAGE = `/**
 * First page of the app. Replace its content with the first real feature.
 *
 * @returns The page heading.
 */
export function HomePage() {
  return (
    <main>
      <h1>Home</h1>
    </main>
  );
}
`;

/**
 * Prints an error and exits with code 1.
 *
 * @param message - Explanation.
 */
function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

if (!existsSync(PRETTIER)) fail('Run pnpm install first.');

// Prepare every change before touching any file, so a failure leaves the project as it was.
const missing = REMOVED.filter((path) => !existsSync(join(root, path)));
if (missing.length > 0) fail(`The sample changed, remove it by hand. Missing: ${missing[0]}`);
const contents = new Map();
for (const [path, pattern, replacement] of EDITS) {
  const before =
    contents.get(path) ?? readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
  const after = before.replace(pattern, replacement);
  if (after === before) fail(`The sample changed, remove it by hand. Nothing to edit in ${path}`);
  contents.set(path, after);
}

const time = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const migration = `${MIGRATIONS}/${time}_drop_notes`;
mkdirSync(join(root, migration));
contents.set(`${migration}/migration.sql`, '-- DropTable\nDROP TABLE "notes";\n');
contents.set('apps/web/src/pages/HomePage.tsx', HOME_PAGE);

for (const [path, content] of contents) writeFileSync(join(root, path), content);
for (const path of REMOVED) rmSync(join(root, path), { recursive: true });

const formatted = [...contents.keys()].filter((path) => !path.endsWith('.sql'));
spawnSync(process.execPath, [PRETTIER, '--write', ...formatted], { cwd: root });
const generated = spawnSync('pnpm', ['--filter', '@app/api', 'db:generate'], {
  cwd: root,
  shell: process.platform === 'win32',
});
if (generated.status !== 0) console.warn('! Run pnpm --filter @app/api db:generate yourself.');

console.log(`✓ Removed the sample notes feature.

Next steps:
  pnpm check
  pnpm db:deploy    drops the notes table and every note in it`);
