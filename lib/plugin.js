import specSpacing from './rules/spec-spacing.js';

/**
 * Plugin object shared between `index.js` and the configs that register it,
 * so that ESLint sees a single plugin instance.
 */
export default {
  meta: {
    name: 'eslint-plugin-bpmn-io'
  },
  rules: {
    'spec-spacing': specSpacing
  }
};
