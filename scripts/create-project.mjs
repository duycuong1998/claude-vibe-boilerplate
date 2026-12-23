// Creates a project from the template: pnpm create-project <new folder> "<Project name>"
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const [folder, title] = process.argv.slice(2);

/**
 * Prints an error and exits with code 1.
 *
 * @param message - Explanation.
 */
function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

if (!folder || !title) fail('Usage: pnpm create-project <new folder> "<Project name>"');
const target = resolve(process.cwd(), folder);
const slug = basename(target);
if (!/^[a-z][a-z0-9-]*$/.test(slug))
  fail('The folder name may contain only lowercase letters a-z, digits and hyphens.');
if (/[<>&"`\\\r\n]/.test(title)) fail('The project name must not contain < > & " ` \\.');
if (existsSync(target)) fail(`${target} already exists and will not be overwritten.`);
if (!existsSync(dirname(target))) fail(`Folder not found: ${dirname(target)}.`);
if (!relative(root, target).startsWith('..'))
  fail('Create the project outside the template folder.');

const SKIP = new Set(['node_modules', '.git', 'dist', 'coverage', '.turbo', 'generated', '.env']);
const SKIP_PATHS = new Set(['LICENSE', 'PROPOSAL.md', join('scripts', 'create-project.mjs')]);
cpSync(root, target, {
  recursive: true,
  filter: (source) => {
    const path = relative(root, source);
    return !path.split(sep).some((part) => SKIP.has(part)) && !SKIP_PATHS.has(path);
  },
});

/**
 * Edits a file of the new project.
 *
 * @param file - Path relative to the new project root.
 * @param change - Receives the old content and returns the new content.
 */
function edit(file, change) {
  const path = join(target, file);
  const before = readFileSync(path, 'utf8');
  const after = change(before);
  if (after === before) fail(`The template changed, nothing to replace in ${file}.`);
  writeFileSync(path, after);
}

edit('package.json', (text) => {
  const pkg = JSON.parse(text);
  pkg.name = slug;
  delete pkg.scripts['create-project'];
  return `${JSON.stringify(pkg, null, 2)}\n`;
});
edit('CLAUDE.md', (text) => text.replace(/^# .*$/m, () => `# ${title}`));
edit('apps/web/index.html', (text) => text.replace(/(?<=<title>).*(?=<\/title>)/, () => title));
edit('README.md', (text) =>
  text
    .replace(/^# .*$/m, () => `# ${title}`)
    .replace(/<!-- template-only -->[\s\S]*?<!-- \/template-only -->\n+/, ''),
);

edit('.env.example', (text) => text.replace(/^PROJECT_NAME=.*$/m, `PROJECT_NAME=${slug}`));

/**
 * Generates a random password.
 *
 * @returns 36 hexadecimal characters.
 */
const secret = () => randomBytes(18).toString('hex');
const password = secret();
const env = readFileSync(join(target, '.env.example'), 'utf8')
  .replaceAll('change-this-password', password)
  .replace('change-this-key', secret());
writeFileSync(join(target, '.env'), env, { mode: 0o600 });

const git = spawnSync('git', ['init', '--initial-branch=main'], { cwd: target });
if (git.status !== 0) {
  rmSync(join(target, '.git'), { recursive: true, force: true });
  console.warn('! Could not create a git repository, run git init yourself.');
}

console.log(`✓ Created ${target}

Next steps:
  cd ${target}
  pnpm install
  pnpm docker:dev`);
