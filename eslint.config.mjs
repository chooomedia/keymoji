// ESLint flat config (introduced 29.12.2026, non-blocking in CI at first).
// Scope: app source (src/, Svelte 3 + TS), the browser extension and the
// Node build scripts. Findings are reported by `npm run lint`; CI runs it with
// continue-on-error until the existing findings are worked off.
import js from '@eslint/js';
import globals from 'globals';
import svelte from 'eslint-plugin-svelte';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    {
        ignores: [
            'build/**',
            'build-extension/**',
            'node_modules/**',
            'keymoji-backend/**',
            'coverage/**',
            '**/*.min.js',
            'public/**',
            '.claude/**'
        ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    // Svelte rules only on .svelte files: some wrap core rules that crash on
    // plain JS (svelte/no-inner-declarations on scripts/*.js).
    ...svelte.configs['flat/recommended'].map(config => ({
        ...config,
        files: config.files ?? ['**/*.svelte']
    })),
    {
        // Browser code (app and extension) is ESM.
        files: ['src/**/*.{js,ts,svelte}'],
        languageOptions: {
            sourceType: 'module',
            globals: { ...globals.browser, ...globals.webextensions }
        }
    },
    {
        files: ['src/**/*.svelte'],
        languageOptions: {
            parserOptions: { parser: tseslint.parser }
        }
    },
    {
        // Node build scripts and tests are CommonJS.
        files: ['scripts/**/*.js', 'webpack/**/*.js', '*.config.js', '*.cjs'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node }
        },
        rules: {
            '@typescript-eslint/no-require-imports': 'off'
        }
    },
    {
        // Playwright tests run browser code inside page.evaluate().
        files: ['scripts/**/*.test.js'],
        languageOptions: { globals: { ...globals.node, ...globals.browser } }
    },
    {
        // Legacy manual/Jest test scripts.
        files: ['tests/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node, ...globals.browser, ...globals.jest }
        },
        rules: { '@typescript-eslint/no-require-imports': 'off' }
    },
    {
        // Shared CommonJS modules inside src/ used by both browser and Node.
        files: ['src/utils/seoFacts.js', 'src/utils/extensionLandingI18n.js', 'src/utils/blogTitle.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node }
        },
        rules: {
            '@typescript-eslint/no-require-imports': 'off'
        }
    },
    {
        rules: {
            // Unused arguments prefixed with _ are intentional.
            '@typescript-eslint/no-unused-vars': [
                'warn',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }
            ],
            'no-unused-vars': 'off'
        }
    },
    {
        // typescript-eslint's no-unused-vars crashes on the Svelte AST
        // (Svelte 3 + eslint-plugin-svelte 3); use the core rule there.
        files: ['**/*.svelte'],
        rules: {
            '@typescript-eslint/no-unused-vars': 'off',
            'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }]
        }
    },
    {
        // CommonJS/ESM modules have their own scope; `const crypto =
        // require('crypto')` shadows the Node global, it does not redeclare it.
        files: ['scripts/**/*.js', 'webpack/**/*.js', '*.config.js', 'tests/**/*.js'],
        rules: { 'no-redeclare': ['error', { builtinGlobals: false }] }
    }
);
