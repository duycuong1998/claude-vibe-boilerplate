// Shared by every hook. Written in Node so it behaves the same on Windows, Mac and Linux.
import { text } from 'node:stream/consumers';
import { isAbsolute, relative, resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '../..');

/**
 * Reads the hook input Claude Code sends on stdin.
 *
 * @returns The parsed JSON.
 */
export async function readInput() {
  return JSON.parse(await text(process.stdin));
}

/**
 * Blocks the action. On exit code 2 Claude Code stops it and shows stderr to Claude.
 *
 * @param message - Why it is blocked and what to do instead.
 */
export function block(message) {
  console.error(`⛔ ${message}`);
  process.exit(2);
}

/**
 * Makes a path relative to the project root, with forward slashes.
 *
 * @param file - Absolute path, or path relative to the project root.
 * @returns The relative path, or `undefined` for a file outside the project.
 */
export function projectPath(file) {
  const path = relative(root, resolve(root, file));
  if (path.startsWith('..') || isAbsolute(path)) return undefined;
  return path.replaceAll('\\', '/');
}

const HARD_RULES = [
  /(^|\/)eslint\.config\.js$/,
  /(^|\/)tsconfig[\w.]*\.json$/,
  /(^|\/)vitest\.config\.ts$/,
  /^\.prettierrc\.json$/,
  /^\.claude\/settings\.json$/,
  /^\.claude\/hooks\//,
  /^scripts\/check-boundaries\.mjs$/,
];

/**
 * Tells whether a file holds hard rules only the project owner may change.
 *
 * @param path - Path from `projectPath`.
 * @returns `true` for hard rules.
 */
export const isHardRule = (path) => HARD_RULES.some((pattern) => pattern.test(path));

/**
 * Tells whether a file is an .env file with real values.
 *
 * @param path - Path from `projectPath`.
 * @returns `true` for secrets, `false` for .env.example.
 */
export const isSecret = (path) => /(^|\/)\.env(\.(?!example$)[^/]+)?$/.test(path);
