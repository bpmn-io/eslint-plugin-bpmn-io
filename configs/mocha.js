import mochaPlugin from 'eslint-plugin-mocha';

export default [
  mochaPlugin.configs.recommended,
  {
    rules: {
      'mocha/no-exclusive-tests': 'error',
      'mocha/no-pending-tests': 'off',
      'mocha/no-skipped-tests': 'off',
      'mocha/no-setup-in-describe': 'off',
      'mocha/no-sibling-hooks': 'off',
      'mocha/max-top-level-suites': 'off',
      'no-restricted-syntax': [ 'error', {
        selector: ':matches(CallExpression[callee.name=/^(it|specify)$/], CallExpression[callee.object.name=/^(it|specify)$/]) TryStatement[finalizer]',
        message: 'Use test hooks (after, afterEach) for cleanup instead of try-finally.'
      } ]
    },
    languageOptions: {
      globals: {
        expect: false
      }
    }
  }
];