// Hard rules, do not loosen. To change them, write an ADR and wait for the project owner to approve it.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { commentRules, constantRules, namingConvention } from '../../eslint.config.js';

export default defineConfig(
  globalIgnores(['dist']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: { '@typescript-eslint/naming-convention': namingConvention },
  },
  {
    files: ['**/*.ts'],
    ignores: ['test/**', 'src/test/**', '**/*.test.*', '*.config.ts'],
    plugins: { jsdoc, ...constantRules.plugins },
    rules: { ...commentRules, ...constantRules.rules },
  },
  prettier,
);
