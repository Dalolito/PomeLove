import { readdirSync } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// module boundaries: app -> features -> shared, @/ imports only
const RELATIVE_IMPORTS = {
  group: ['./*', '../*'],
  message: 'Use @/ imports instead of relative paths.',
};

// the layer based folders were removed when the code moved to features
const LEGACY_FOLDERS = {
  group: [
    '@/actions/*',
    '@/application/*',
    '@/components/*',
    '@/domain/*',
    '@/hooks/*',
    '@/infrastructure/*',
    '@/lib/*',
  ],
  message:
    'This folder no longer exists: put the code in app/, features/<name>/ or shared/.',
};

const featureNames = readdirSync('src/features', { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name);

function restrictImports(...patterns) {
  return {
    'no-restricted-imports': [
      'error',
      { patterns: [RELATIVE_IMPORTS, LEGACY_FOLDERS, ...patterns] },
    ],
  };
}

// in flat config the last matching block replaces the rule options,
// so every block repeats the relative imports and legacy folders patterns
const boundaryRules = [
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: restrictImports(),
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrictImports({
      group: ['@/features/*', '@/app/*'],
      message: 'shared cannot import from features or app.',
    }),
  },
  ...featureNames.map(name => ({
    files: [`src/features/${name}/**/*.{ts,tsx}`],
    rules: restrictImports({
      group: [
        '@/features/*',
        `!@/features/${name}`,
        `!@/features/${name}/**`,
        '@/app/*',
      ],
      message:
        'A feature cannot import another feature or app; compose them in app/.',
    }),
  })),
];

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@next/next/no-img-element': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  ...boundaryRules,
];

export default eslintConfig;
