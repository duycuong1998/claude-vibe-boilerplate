// Every deploy has two commits: the code commit, then the log commit recording that deploy.
//   node scripts/check-release-commits.mjs code   before deploying
//   node scripts/check-release-commits.mjs log    after writing and committing the log
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const DEPLOY_LOG = 'infra/DEPLOY.md';
const LOG_FILES = new Set([DEPLOY_LOG, 'docs/PROGRESS.md', 'docs/HANDOFF.md']);

/**
 * Prints an error and exits with code 1.
 *
 * @param message - What is wrong and how to fix it.
 */
function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

/**
 * Runs a git command at the repository root and exits when it fails.
 *
 * @param args - Git arguments.
 * @returns The output.
 */
function git(...args) {
  const { status, stdout, stderr } = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (status !== 0) fail(`git ${args[0]}: ${stderr.trim()}`);
  return stdout.trim();
}

/**
 * Splits text into non-empty lines.
 *
 * @param text - Text to split.
 * @returns The lines.
 */
const lines = (text) => text.split('\n').filter(Boolean);

/**
 * Lists the files changed by a commit.
 *
 * @param commit - Commit hash.
 * @returns Paths relative to the repository root.
 */
const filesOf = (commit) =>
  lines(git('-c', 'core.quotePath=false', 'show', '--name-only', '--format=', commit));

/**
 * Describes a commit briefly.
 *
 * @param commit - Commit hash.
 * @returns Short hash and subject.
 */
const describe = (commit) => git('log', '-1', '--format=%h %s', commit);

/** Before deploying: the tree is clean and no commit mixes code with log files. */
function checkCode() {
  // Review commits since the previous log. The first commit of the repository holds everything, so skip it.
  const previousLog = lines(git('log', '--format=%H', '--skip=1', '--', DEPLOY_LOG))[0];
  const range = previousLog ? `${previousLog}..HEAD` : 'HEAD';
  for (const commit of lines(git('rev-list', '--no-merges', '--min-parents=1', range))) {
    const files = filesOf(commit);
    const logs = files.filter((file) => LOG_FILES.has(file));
    if (logs.length > 0 && logs.length < files.length) {
      fail(
        `Commit "${describe(commit)}" mixes code with log files (${logs.join(', ')}). Split it in two.`,
      );
    }
  }
  console.log(`✓ Code commit to deploy: ${describe('HEAD')}`);
}

/** After deploying: the last commit holds only log files and names the deployed commit. */
function checkLog() {
  const files = filesOf('HEAD');
  const others = files.filter((file) => !LOG_FILES.has(file));
  if (others.length > 0)
    fail(`The log commit may only hold log files, but it has: ${others.join(', ')}.`);
  if (!files.includes(DEPLOY_LOG)) fail(`The log commit must record the deploy in ${DEPLOY_LOG}.`);
  const added = lines(git('show', '--format=', '--unified=0', 'HEAD', '--', DEPLOY_LOG))
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .join('\n');
  const ancestors = lines(git('rev-list', 'HEAD^'));
  const mentioned = added.match(/\b[0-9a-f]{7,40}\b/g) ?? [];
  if (!mentioned.some((hash) => ancestors.some((commit) => commit.startsWith(hash)))) {
    fail('The new log line must contain the hash of the deployed code commit.');
  }
  console.log(`✓ Log commit: ${describe('HEAD')}`);
}

if (git('status', '--porcelain') !== '') fail('There are uncommitted changes.');
const mode = process.argv[2];
if (mode === 'code') checkCode();
else if (mode === 'log') checkLog();
else fail('Usage: check-release-commits.mjs code | log');
