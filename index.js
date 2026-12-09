import browser from './configs/browser.js';
import node from './configs/node.js';
import mocha from './configs/mocha.js';
import jsx from './configs/jsx.js';
import recommended from './configs/recommended.js';
import esm from './configs/esm.js';

import plugin from './lib/plugin.js';

plugin.configs = {
  browser,
  node,
  mocha,
  jsx,
  recommended,
  esm
};

export default plugin;