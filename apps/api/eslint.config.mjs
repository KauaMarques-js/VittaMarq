import baseConfig from '@vittamarq/config/eslint';
import globals from 'globals';

/** @type {import('eslint').Linter.Config[]} */
const config = [
  ...baseConfig,
  {
    files: ['**/*.spec.ts', 'test/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },
];

export default config;
