import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  { ignores: ['dist/**', 'node_modules/**', 'public/**', 'src/generated/**', 'supabase/functions/**'] },

  // App code (browser, React)
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // JSX usage isn't seen by core no-unused-vars without the React plugin.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_', ignoreRestSiblings: true }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  // The registration/admin console and payment flow carried over from the
  // HexaVerse site. It is live production code, so it is kept as it was
  // rather than refactored for the React Compiler's advisory rules.
  {
    files: ['src/legacy/**/*.{js,jsx}', 'src/lib/{exportUtils,registrationService,validators,supabaseClient}.js'],
    rules: {
      'no-unused-vars': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },

  // Components copied from React Bits (reactbits.dev). They keep the latest
  // props in refs during render on purpose; kept close to upstream so they
  // are easy to update.
  {
    files: ['src/components/bits/**/*.{js,jsx}'],
    rules: { 'react-hooks/refs': 'off' },
  },

  // Node scripts and config
  {
    files: ['scripts/**/*.mjs', '*.config.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node },
    rules: js.configs.recommended.rules,
  },
];
