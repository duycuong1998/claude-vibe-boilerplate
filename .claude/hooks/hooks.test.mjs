import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const LOG_FILE = 'docs/PROGRESS.md';
const repos = [];
after(() => {
  for (const repo of repos) rmSync(repo, { recursive: true, force: true });
});

/**
 * Runs git and fails the test when git fails.
 *
 * @param cwd - Folder to run in.
 * @param args - Git arguments.
 */
function git(cwd, ...args) {
  const identity = ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid'];
  const { status, stderr } = spawnSync('git', [...identity, ...args], { cwd, encoding: 'utf8' });
  assert.equal(status, 0, stderr);
}

/**
 * Creates a temporary repository holding a copy of the hooks.
 *
 * @param branch - Current branch.
 * @param hasCommit - Whether the repository already has a commit.
 * @returns Path of the repository.
 */
function createRepo(branch, hasCommit = true) {
  const repo = mkdtempSync(join(tmpdir(), 'hooks-'));
  repos.push(repo);
  cpSync(import.meta.dirname, join(repo, '.claude/hooks'), { recursive: true });
  mkdirSync(join(repo, 'docs'));
  writeFileSync(join(repo, LOG_FILE), '');
  writeFileSync(join(repo, 'code.ts'), '');
  git(repo, 'init', '-q', `--initial-branch=${branch}`);
  if (hasCommit) git(repo, 'commit', '-q', '--allow-empty', '--no-gpg-sign', '-m', 'first');
  return repo;
}

/**
 * Runs a hook the way Claude Code does.
 *
 * @param repo - Repository holding the hook.
 * @param hook - File name of the hook.
 * @param toolInput - Input of the tool being checked.
 * @returns `true` when the hook blocks it.
 */
function isBlocked(repo, hook, toolInput) {
  const result = spawnSync(process.execPath, [join(repo, '.claude/hooks', hook)], {
    input: JSON.stringify({ tool_input: toolInput }),
    encoding: 'utf8',
  });
  assert.ok([0, 2].includes(result.status), result.stderr);
  return result.status === 2;
}

const onBranch = createRepo('claude/task');
const onMain = createRepo('main');
const onNewRepo = createRepo('main', false);
const withLogStaged = createRepo('main');
git(withLogStaged, 'add', LOG_FILE);
const withCodeStaged = createRepo('main');
git(withCodeStaged, 'add', LOG_FILE, 'code.ts');

const commands = [
  [
    onBranch,
    true,
    [
      'git push --force',
      'git push -f origin main',
      'git push origin +main',
      'git -C apps push --force-with-lease',
      'pnpm test && git reset --hard HEAD~1',
      'git clean -fd',
      'git add .',
      'git add -A',
      'git commit --no-verify -m "x"',
      'cat .env',
      'type apps\\..\\.env',
      'echo x > .env',
      'echo "{}" > .claude/settings.json',
      'sed -i s/error/off/ apps/web/eslint.config.js',
      'prisma migrate reset --force',
      'pnpm --filter @app/api exec prisma migrate reset',
      'npx prisma db push --accept-data-loss',
      'docker compose -f infra/compose.dev.yaml --env-file .env down -v',
      'docker-compose down --volumes',
      'pnpm services:down -v',
      'pnpm docker:down --volumes',
      'docker volume rm my-app-dev_postgres',
      'docker system prune -a --volumes',
      'psql -c "DROP DATABASE app"',
      'git switch main && git commit -m "x"',
    ],
  ],
  [
    onBranch,
    false,
    [
      'git push origin claude/sign-up-form',
      'git push -u origin claude/export-file',
      'git commit -m "block git push --force; git add . and docker compose down -v"',
      'git add apps/web/src/main.tsx',
      'git reset HEAD apps/web/src/main.tsx',
      'cat .env.example',
      'docker compose --env-file .env up -d',
      'docker compose -f infra/compose.dev.yaml --env-file .env down',
      'pnpm services:down',
      'docker run -v data:/data alpine ls',
      'pnpm db:migrate --name add_status',
      'pnpm exec prisma migrate deploy',
      'cat apps/web/eslint.config.js',
    ],
  ],
  [
    onMain,
    true,
    [
      'git commit -m "x"',
      'git add code.ts && git commit -m "x"',
      `git add ${LOG_FILE} && git commit -am "x"`,
      'git commit --amend -m "x"',
    ],
  ],
  [
    onMain,
    false,
    [
      'git switch -c claude/task && git commit -m "x"',
      'git checkout -b claude/task; git commit -m "x"',
      `git add ${LOG_FILE} && git commit -m "docs: deploy abc1234 to stg"`,
      'git log -1',
    ],
  ],
  [onNewRepo, false, ['git commit -m "chore: initialize project"']],
  [withLogStaged, false, ['git commit -m "docs: deploy abc1234 to stg"']],
  [withCodeStaged, true, ['git commit -m "docs: deploy abc1234 to stg"']],
];
for (const [repo, expected, lines] of commands) {
  for (const command of lines) {
    test(`${expected ? 'blocks' : 'allows'}: ${command}`, () =>
      assert.equal(isBlocked(repo, 'guard-command.mjs', { command }), expected));
  }
}

const source = 'apps/web/src/main.tsx';
const edits = [
  [true, { file_path: '.env', content: 'A=1' }],
  [true, { file_path: 'apps/api/tsconfig.build.json', content: '{}' }],
  [true, { file_path: '.claude/hooks/shared.mjs', content: '' }],
  [true, { file_path: source, new_string: '// eslint-disable-next-line' }],
  [true, { file_path: source, edits: [{ new_string: "it.skip('x')" }] }],
  [false, { file_path: '.env.example', content: 'A=' }],
  [false, { file_path: source, new_string: 'const a = 1;' }],
];
for (const [expected, input] of edits) {
  test(`${expected ? 'blocks' : 'allows'} editing ${JSON.stringify(input)}`, () =>
    assert.equal(isBlocked(onBranch, 'guard-edit.mjs', input), expected));
}
