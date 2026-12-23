// Blocks imports against the layers: app → pages → features → shared (web), and into the internals of another module (api).
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const web = join(root, 'apps/web/src');
const modules = join(root, 'apps/api/src/modules');
const LAYERS = ['shared', 'features', 'pages', 'app'];
const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
const errors = [];

/**
 * Walks every import in a source tree.
 *
 * @param base - Folder to walk, skipped when missing.
 * @yields The file and the path it imports.
 */
function* imports(base) {
  if (!existsSync(base)) return;
  for (const name of globSync('**/*.{ts,tsx}', { cwd: base })) {
    const file = join(base, name);
    for (const [, spec] of readFileSync(file, 'utf8').matchAll(IMPORT)) yield { file, spec };
  }
}

/**
 * Splits a relative path into its parts.
 *
 * @param base - Folder the path is relative to.
 * @param path - Path to split.
 * @returns Folder names followed by the file name.
 */
const parts = (base, path) => relative(base, path).split(sep);

/**
 * Records a violation.
 *
 * @param file - Offending file.
 * @param message - Explanation.
 */
const report = (file, message) =>
  errors.push(`${relative(root, file).replaceAll(sep, '/')}: ${message}`);

for (const { file, spec } of imports(web)) {
  let target;
  if (spec.startsWith('@/')) target = join(web, spec.slice(2));
  else if (spec.startsWith('.')) target = resolve(dirname(file), spec);
  else continue;
  const [fromLayer, fromName] = parts(web, file);
  const [toLayer, toName, ...inner] = parts(web, target);
  const isFeatureComponent = fromLayer === 'features' && file.includes(`${sep}components${sep}`);
  if (isFeatureComponent && toLayer === 'shared' && toName === 'api') {
    report(file, 'components call the server through hooks in the api folder of the feature');
  }
  const from = LAYERS.indexOf(fromLayer);
  const to = LAYERS.indexOf(toLayer);
  if (from === -1 || to === -1) continue;
  if (to > from) report(file, `layer ${fromLayer} must not import layer ${toLayer} ("${spec}")`);
  if (toLayer !== 'features' || (fromLayer === 'features' && fromName === toName)) continue;
  if (fromLayer === 'features') report(file, `combine features in pages, do not import "${spec}"`);
  else if (inner.length > 0) report(file, `import features through index.ts only, not "${spec}"`);
}

for (const { file, spec } of imports(modules)) {
  if (!spec.startsWith('.')) continue;
  if (file.endsWith('.controller.ts') && spec.includes('/infra/')) {
    report(file, `controllers must not use infra, move this into the service ("${spec}")`);
  }
  const target = parts(modules, resolve(dirname(file), spec));
  if (target[0] === '..' || target[0] === parts(modules, file)[0]) continue;
  if (!/\.(service|module)\.js$/.test(spec)) {
    report(file, `use only the service or module of another module, do not import "${spec}"`);
  }
}

if (errors.length > 0) {
  console.error(errors.map((line) => `✗ ${line}`).join('\n'));
  process.exit(1);
}
console.log('✓ Import boundaries are respected.');
