// Hard rules, do not loosen. To change them, write an ADR and wait for the project owner to approve it.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { commentRules, constantRules, namingConvention } from '../../eslint.config.js';

const ban = (selector, message) => ({ selector, message });

export default defineConfig(
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      jsxA11y.flatConfigs.strict,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/naming-convention': namingConvention,
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-alert': 'error',
      eqeqeq: 'error',
      'no-eval': 'error',
      'no-nested-ternary': 'error',
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'no-restricted-syntax': [
        'error',
        ban("JSXAttribute[name.name='dangerouslySetInnerHTML']", 'Do not insert HTML strings.'),
        ban('MemberExpression[property.name=/^(inner|outer)HTML$/]', 'Do not insert HTML strings.'),
        ban("CallExpression[callee.name='fetch']", 'Call the server through apiClient.'),
        ban("MemberExpression[object.name='localStorage']", 'Do not store data in localStorage.'),
      ],
    },
  },
  { files: ['src/shared/api/apiClient.ts'], rules: { 'no-restricted-syntax': 'off' } },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['test/**', 'src/test/**', '**/*.test.*', '*.config.ts'],
    plugins: { jsdoc, ...constantRules.plugins },
    rules: { ...commentRules, ...constantRules.rules },
  },
  prettier,
);
