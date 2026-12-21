import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['**/dist/**', '**/coverage/**', '**/.next/**', '**/next-env.d.ts', 'contracts/**'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['{packages,apps,tests}/*/src/**/*.{ts,tsx}'],
    // Copied from the design catalog (design.anth.ing) as it is, so that a later copy replaces it cleanly.
    ignores: ['apps/dashboard/src/anthing/**'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'block-like', next: '*' },
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program > FunctionDeclaration',
          message: 'Export every function in a file. Move a helper to its own file and leave it out of index.ts.',
        },
        {
          selector: 'Program > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)',
          message: 'Export every function in a file. Move a helper to its own file and leave it out of index.ts.',
        },
      ],
    },
  },
  {
    files: ['{packages,apps,tests}/*/src/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^\\.', message: 'Import from the package barrel, e.g. @fair-fx/core.' }] },
      ],
    },
  },
);
