import baseConfig from '@vittamarq/config/eslint';

/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    ignores: ['apps/**'],
  },
  ...baseConfig,
];

export default config;
