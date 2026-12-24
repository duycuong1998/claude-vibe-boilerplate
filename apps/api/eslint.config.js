// Hard rules, do not loosen. To change them, write an ADR and wait for the project owner to approve it.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { commentRules, constantRules, namingConvention } from '../../eslint.config.js';

export default defineConfig(
  globalIgnores(['dist', 'src/generated']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/naming-convention': namingConvention,
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      'no-console': 'error',
      eqeqeq: 'error',
      'no-eval': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[property.name=/^[$](query|execute)RawUnsafe$/]',
          message: 'Do not build SQL from strings. Use $queryRaw as a tagged template.',
        },
      ],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'no-restricted-imports': [
        'error',
        {
          paths: ['fs', 'node:fs', 'fs/promises', 'node:fs/promises'].map((name) => ({
            name,
            message: 'Do not store files on disk. Use FileStorage (S3).',
          })),
        },
      ],
    },
  },
  { files: ['src/config/load-env.ts', 'test/**'], rules: { 'no-restricted-imports': 'off' } },
  {
    files: ['**/*.ts'],
    ignores: ['test/**', 'src/test/**', '**/*.test.*', '*.config.ts'],
    plugins: { jsdoc, ...constantRules.plugins },
    rules: { ...commentRules, ...constantRules.rules },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/config/**', '**/*.test.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Read configuration through APP_CONFIG.' },
      ],
    },
  },
  prettier,
);
