import nextPlugin from '@next/eslint-plugin-next';
import baseConfig from '@vittamarq/config/eslint';
import globals from 'globals';

/** @type {import('eslint').Linter.Config[]} */
const config = [
  ...baseConfig,
  nextPlugin.configs['core-web-vitals'],
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
];

export default config;
