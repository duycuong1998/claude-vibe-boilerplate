// Before a command runs: blocks commands that are hard to undo or that bypass the checks.
// A safety net against mistakes, not a security boundary.
import { spawnSync } from 'node:child_process';
import { block, isHardRule, isSecret, projectPath, readInput, root } from './shared.mjs';

const PROTECTED_BRANCHES = new Set(['main', 'master']);
// The log commit made after a deploy, see infra/DEPLOY.md.
const LOG_FILES = new Set(['infra/DEPLOY.md', 'docs/PROGRESS.md', 'docs/HANDOFF.md']);

/**
 * Splits a command line into commands. Quoted text stays one word.
 *
 * @param command - The full command line.
 * @returns One list of words per command.
 */
function parse(command) {
  const commands = [[]];
  const token = /\s*(?:(&&|\|\||[;|&\n])|(>{1,2})|((?:"(?:\\.|[^"])*"|'[^']*'|[^\s"';|&>])+))/gy;
  for (const [, separator, redirect, word] of command.matchAll(token)) {
    if (separator) commands.push([]);
    else commands.at(-1).push(redirect ?? word.replace(/"((?:\\.|[^"])*)"|'([^']*)'/g, '$1$2'));
  }
  return commands;
}

/**
 * Drops global options such as `git -C folder`.
 *
 * @param words - Words of one command.
 * @returns The git subcommand and its arguments, empty when the command is not git.
 */
function gitArgs(words) {
  const start = words.findIndex((word) => /(^|[\\/])git(\.exe)?$/.test(word));
  if (start === -1) return [];
  let i = start + 1;
  while (words[i]?.startsWith('-')) i += /^-[Cc]$/.test(words[i]) ? 2 : 1;
  return words.slice(i);
}

/**
 * Looks for a one-letter option, also inside a group such as `-fd`.
 *
 * @param args - Arguments to search.
 * @param letter - The option letter.
 * @returns `true` when the option is present.
 */
const hasShortFlag = (args, letter) =>
  args.some((arg) => /^-[a-zA-Z]+$/.test(arg) && arg.includes(letter));

/**
 * Runs a read-only git command at the project root.
 *
 * @param args - Git arguments.
 * @returns The output, or `undefined` when git fails.
 */
function git(...args) {
  const { status, stdout } = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return status === 0 ? stdout.trim() : undefined;
}

/**
 * Blocks git commands that lose work or skip the checks.
 *
 * @param args - The git subcommand and its arguments.
 */
function checkGit([action, ...args]) {
  const has = (...flags) => args.some((arg) => flags.includes(arg));
  if (has('--no-verify') || (action === 'commit' && has('-n'))) block('Do not skip git hooks.');
  if (action === 'push') {
    const forced = args.some((arg) => arg.startsWith('--force') || arg.startsWith('+'));
    if (forced || hasShortFlag(args, 'f')) block('Do not force push.');
  }
  if (action === 'reset' && has('--hard'))
    block('Do not run git reset --hard: it loses uncommitted changes.');
  if (action === 'clean' && (has('--force') || hasShortFlag(args, 'f'))) {
    block('Do not run git clean -f: it deletes uncommitted files.');
  }
  if (action === 'add' && has('.', '-A', '--all'))
    block('Add the files you checked one by one, not everything.');
}

// Branch and files as they will be once the earlier commands of the same line have run.
let upcomingBranch;
const upcomingFiles = [];

/**
 * Blocks commits on the main branch, except the first commit and the log commit of a deploy.
 *
 * @param args - The git subcommand and its arguments.
 */
function checkMainCommit([action, ...args]) {
  if (action === 'switch' || (action === 'checkout' && !args.includes('--'))) {
    const names = args.filter((arg) => !arg.startsWith('-'));
    if (names.length > 0) upcomingBranch = names[0];
  }
  if (action === 'add') upcomingFiles.push(...args.filter((arg) => !arg.startsWith('-')));
  if (action !== 'commit') return;

  const branch = upcomingBranch ?? git('symbolic-ref', '--short', 'HEAD');
  const isFirstCommit = git('rev-parse', '--verify', 'HEAD') === undefined;
  if (!PROTECTED_BRANCHES.has(branch) || isFirstCommit) return;

  const staged = git('-c', 'core.quotePath=false', 'diff', '--cached', '--name-only') ?? '';
  const files = [...staged.split('\n').filter(Boolean), ...upcomingFiles.map(projectPath)];
  const takesMore =
    hasShortFlag(args, 'a') || args.some((arg) => /^--(all|amend|include|only)$/.test(arg));
  const isLogCommit = files.length > 0 && files.every((file) => LOG_FILES.has(file));
  if (takesMore || !isLogCommit) {
    block(
      `Do not commit on ${branch}. Create a branch first: git switch -c claude/<task-name>. ` +
        'Only the log commit after a deploy goes here, with its files added beforehand. ' +
        'If the project owner wants the commit on this branch, they run it themselves.',
    );
  }
}

/**
 * Blocks commands that wipe the database or the Docker data volumes.
 *
 * @param words - Words of one command.
 */
function checkDataLoss(words) {
  const has = (...options) => words.some((word) => options.includes(word));
  const advice = 'Ask the project owner to run it if it is really needed.';
  if (words.some((word) => /(^|[\\/])prisma(\.cmd)?$/.test(word))) {
    const isReset = has('migrate') && has('reset');
    if (isReset || has('--force-reset', '--accept-data-loss')) {
      block(`This wipes the database. ${advice}`);
    }
  }
  const down = words.findIndex((word) => word === 'down' || /^(docker|services):down$/.test(word));
  if (down !== -1) {
    const options = words.slice(down + 1);
    const isVolumes = options.some((option) => /^--volumes(=true)?$/.test(option));
    if (isVolumes || hasShortFlag(options, 'v')) {
      block(`This deletes the database and file volumes. ${advice}`);
    }
  }
  const isDocker = words.some((word) => /(^|[\\/])docker(\.exe)?$/.test(word));
  if (isDocker && has('volume') && has('rm', 'remove', 'prune')) {
    block(`This deletes data volumes. ${advice}`);
  }
  if (isDocker && has('prune') && has('--volumes')) block(`This deletes data volumes. ${advice}`);
  const isSql = has('psql', 'execute');
  if (
    has('dropdb') ||
    (isSql && words.some((word) => /\bdrop\s+(database|schema)\b/i.test(word)))
  ) {
    block(`This wipes the database. ${advice}`);
  }
}

const { tool_input: input } = await readInput();
for (const words of parse(input.command ?? '')) {
  checkGit(gitArgs(words));
  checkMainCommit(gitArgs(words));
  checkDataLoss(words);
  words.forEach((word, i) => {
    if (word.startsWith('-') || /[\r\n]/.test(word)) return;
    const path = projectPath(word);
    if (path === undefined) return;
    if (isSecret(path) && words[i - 1] !== '--env-file')
      block(`Do not read or change ${path} with a command.`);
    const isWrite =
      words[i - 1]?.startsWith('>') ||
      /^(tee|rm|mv|del|Remove-Item|Set-Content|Out-File)$/i.test(words[0]) ||
      (words[0] === 'sed' && words.some((other) => other.startsWith('-i')));
    if (isWrite && isHardRule(path))
      block(`${path} is a hard rule, do not change it with a command.`);
  });
}
