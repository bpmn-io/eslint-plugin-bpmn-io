import mochaPlugin from 'eslint-plugin-mocha';

import bpmnIoPlugin from '../lib/plugin.js';

export default [
  mochaPlugin.configs.recommended,
  {
    plugins: {
      'bpmn-io': bpmnIoPlugin
    },
    rules: {
      'bpmn-io/spec-spacing': 'error',

      // superseded by bpmn-io/spec-spacing
      'mocha/consistent-spacing-between-blocks': 'off',

      'mocha/no-exclusive-tests': 'error',
      'mocha/no-pending-tests': 'off',
      'mocha/no-skipped-tests': 'off',
      'mocha/no-setup-in-describe': 'off',
      'mocha/no-sibling-hooks': 'off',
      'mocha/max-top-level-suites': 'off',
    },
    languageOptions: {
      globals: {
        expect: false
      }
    }
  }
];