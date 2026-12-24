// Every feature needs a document and an artifact, and both must be updated when its code changes.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const CODE_ROOTS = ['apps/api/src/modules', 'apps/web/src/features'];
const DOC_KINDS = [
  { folder: 'docs/features', extension: '.md' },
  { folder: 'docs/artifacts', extension: '.html' },
];
// Technical modules users never see. Adding a name here needs a reason.
const NOT_FEATURES = new Set(['health']);
// Feature code outside the feature folders. Its document lists these files so they are checked too.
const SPREAD_ROOTS = ['packages/shared/src', 'apps/api/prisma/schema', 'apps/web/src/pages'];
// Shared by the whole app, belongs to no feature.
const NO_FEATURE = new Set([
  'packages/shared/src/api.ts',
  'packages/shared/src/error.ts',
  'packages/shared/src/index.ts',
  'apps/api/prisma/schema/base.prisma',
  'apps/web/src/pages/HomePage.tsx',
  'apps/web/src/pages/NotFoundPage.tsx',
]);
const TEST_FILE = /\.test\.tsx?$/;
const LISTED_PATH = /`((?:apps|packages)\/[^`\s<>*]*[^`\s<>*/])\/?`/g;
const REMOTE_RESOURCE =
  /<(?:script|img|iframe|video|audio|source|link)\b[^>]*\b(?:src|href)=["']?(?:https?:)?\/\/|@import|url\(["']?(?:https?:)?\/\//i;

/**
 * Lists a folder.
 *
 * @param path - Path relative to the repository root.
 * @param type - `Dirent` method used as a filter: `isFile` or `isDirectory`.
 * @returns Matching entries, empty when the folder is missing.
 */
const list = (path, type) =>
  existsSync(join(root, path))
    ? readdirSync(join(root, path), { withFileTypes: true }).filter((entry) => entry[type]())
    : [];

/**
 * Runs a git command at the repository root.
 *
 * @param args - Git arguments.
 * @returns The output, or `undefined` when git fails, for example before the first commit.
 */
function git(...args) {
  const { status, stdout } = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return status === 0 ? stdout.split('\0').join('\n').trim() : undefined;
}

/**
 * Finds files changed on this branch compared with main, including uncommitted ones.
 *
 * @returns Paths relative to the repository root.
 */
function changedFiles() {
  const base = ['origin/main', 'main'].map((ref) => git('merge-base', 'HEAD', ref)).find(Boolean);
  const tracked = git('diff', '--name-only', '-z', base ?? 'HEAD');
  if (tracked === undefined) return [];
  const untracked = git('ls-files', '-z', '--others', '--exclude-standard') ?? '';
  return `${tracked}\n${untracked}`.split('\n').filter(Boolean);
}

/**
 * Reads the source paths a feature document lists in backticks.
 *
 * @param name - Feature name.
 * @returns Files and folders relative to the repository root, empty when there is no document.
 */
function listedPaths(name) {
  const path = join(root, 'docs/features', `${name}.md`);
  if (!existsSync(path)) return [];
  return [...readFileSync(path, 'utf8').matchAll(LISTED_PATH)].map(([, listed]) => listed);
}

/**
 * Tells whether a file is one of the given paths or inside one of them.
 *
 * @param file - File relative to the repository root.
 * @param paths - Files and folders relative to the repository root.
 * @returns `true` when the file is covered.
 */
const isCovered = (file, paths) =>
  paths.some((path) => file === path || file.startsWith(`${path}/`));

const errors = [];
const changed = changedFiles();
const features = new Set(
  CODE_ROOTS.flatMap((path) => list(path, 'isDirectory').map((entry) => entry.name)).filter(
    (name) => !NOT_FEATURES.has(name),
  ),
);

/**
 * Tells whether the code of a feature changed.
 *
 * @param name - Feature name.
 * @returns `true` when a source file changed.
 */
const isCodeChanged = (name) =>
  changed.some(
    (path) =>
      !TEST_FILE.test(path) &&
      isCovered(path, [...CODE_ROOTS.map((base) => `${base}/${name}`), ...listedPaths(name)]),
  );

for (const name of features) {
  for (const path of listedPaths(name).filter((listed) => !existsSync(join(root, listed)))) {
    errors.push(`docs/features/${name}.md: ${path} does not exist`);
  }
}

const allListed = [...features].flatMap(listedPaths);
for (const base of SPREAD_ROOTS) {
  for (const { name } of list(base, 'isFile')) {
    const path = `${base}/${name}`;
    if (!TEST_FILE.test(path) && !NO_FEATURE.has(path) && !isCovered(path, allListed)) {
      errors.push(`${path}: list this file in the document of its feature in docs/features`);
    }
  }
}

for (const { folder, extension } of DOC_KINDS) {
  for (const name of features) {
    const path = `${folder}/${name}${extension}`;
    if (!existsSync(join(root, path))) {
      errors.push(`${path}: missing. Copy it from ${folder}/_template${extension}`);
    } else if (isCodeChanged(name) && !changed.includes(path)) {
      errors.push(`${path}: the code changed but this file was not updated`);
    }
  }
  for (const { name } of list(folder, 'isFile')) {
    const isTemplate = name.startsWith('_');
    if (!isTemplate && !features.has(name.slice(0, -extension.length))) {
      errors.push(`${folder}/${name}: the code of this feature no longer exists`);
    }
    const isArtifact = extension === '.html';
    if (isArtifact && REMOTE_RESOURCE.test(readFileSync(join(root, folder, name), 'utf8'))) {
      errors.push(
        `${folder}/${name}: artifacts must be self-contained and load nothing from the network`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'));
  process.exit(1);
}
console.log('✓ Feature documents and artifacts are complete.');
