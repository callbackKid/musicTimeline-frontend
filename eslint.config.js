import javascript from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import perfectionist from 'eslint-plugin-perfectionist';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
// globals has no named export for the browser set, so the whole object is imported
import globals from 'globals';
import typescript from 'typescript-eslint';

// The rules below enforce the checkable part of CODE_STYLE.md.
export default [
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
  },
  javascript.configs.recommended,
  ...typescript.configs.recommended,
  react.configs.flat.recommended,
  // React 17+ needs no `import React` for JSX
  react.configs.flat['jsx-runtime'],
  {
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
    settings: { react: { version: 'detect' } },
  },
  {
    files: ['src/**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      // keep UI components focused on a single responsibility (CODE_STYLE.md)
      'max-lines': ['error', { max: 330, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/pages/**/*Page.tsx'],
    rules: {
      // pages stay thin orchestrators: state in model/, pure logic in lib/, views in focused subcomponents
      'max-lines': ['error', { max: 180, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx,js}'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      // localStorage goes only through src/shared/lib/storage.ts (CODE_STYLE.md)
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message: 'Use load/save/remove from @/shared/lib/storage instead.',
        },
        {
          name: 'sessionStorage',
          message: 'Use @/shared/lib/storage instead of sessionStorage.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'window',
          property: 'localStorage',
          message: 'Use load/save/remove from @/shared/lib/storage instead.',
        },
        {
          object: 'window',
          property: 'sessionStorage',
          message: 'Use @/shared/lib/storage instead of sessionStorage.',
        },
      ],
    },
  },
  {
    files: ['src/shared/lib/storage.ts'],
    rules: {
      'no-restricted-globals': 'off',
      'no-restricted-properties': 'off',
    },
  },
  {
    files: ['public/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    files: ['*.config.{ts,js,mjs}', '.prettierrc.js', 'build-tools/**/*.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['.agents/**/*.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
  {
    plugins: { perfectionist },
    rules: {
      'perfectionist/sort-imports': [
        'error',
        {
          type: 'natural',
          order: 'asc',
          internalPattern: ['^@/.*'],
          groups: [
            'side-effect',
            'side-effect-style',
            'builtin',
            'external',
            'internal',
            ['parent', 'sibling', 'index'],
            'style',
            'unknown',
          ],
        },
      ],
      'perfectionist/sort-named-imports': ['error', { type: 'natural', order: 'asc' }],
      'perfectionist/sort-named-exports': ['error', { type: 'natural', order: 'asc' }],
      // types are imported as types, so they never reach the bundle
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      // no `value!`: handle the missing case, or prove it can't happen with a check
      '@typescript-eslint/no-non-null-assertion': 'error',
      // === and !== everywhere
      eqeqeq: ['error', 'always'],
      // no debug output left behind; errors and warnings remain allowed for real issues
      'no-console': ['error', { allow: ['error', 'warn'] }],
      // whole-word names; a and b stay allowed for comparator pairs
      'id-length': ['error', { min: 2, exceptions: ['a', 'b'], properties: 'never' }],
      // a <button> inside a form submits it unless it says type="button"
      'react/button-has-type': 'error',
      'react/jsx-no-target-blank': [
        'error',
        { enforceDynamicLinks: 'always', allowReferrer: false },
      ],
      'react/no-danger': 'error',
      'react/no-unstable-nested-components': ['error', { allowAsProps: true }],
      'react/self-closing-comp': 'error',
      'react/jsx-no-useless-fragment': ['error', { allowExpressions: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSEnumDeclaration',
          message: 'Use a union of string literals (or an as const array) instead of enum.',
        },
        {
          selector:
            "JSXOpeningElement[name.name=/^[a-z]/][name.name!='iframe'] > JSXAttribute[name.name='title']",
          message: 'Use data-tooltip instead of title on HTML elements.',
        },
      ],
      'no-else-return': 'error',
      'no-nested-ternary': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'vite.config.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...Object.assign(
        {},
        ...typescript.configs.strictTypeChecked.map((config) => config.rules ?? {})
      ),
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowBoolean: false, allowNullish: false },
      ],
      '@typescript-eslint/strict-boolean-expressions': [
        'error',
        {
          allowString: false,
          allowNumber: false,
          allowNullableObject: false,
          allowNullableBoolean: false,
          allowNullableString: false,
          allowNullableNumber: false,
          allowAny: false,
        },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  // last, so Prettier's formatting wins over any stylistic rule above
  eslintPluginPrettierRecommended,
  {
    // re-enabled after eslint-config-prettier (curly: 'all' never conflicts with Prettier)
    rules: {
      curly: ['error', 'all'],
    },
  },
  {
    ignores: ['dist/*', 'build/*', 'node_modules/*', '**/*.d.ts'],
  },
];
