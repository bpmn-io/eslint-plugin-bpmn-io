import { RuleTester } from 'eslint';

import bpmnIoPlugin from 'eslint-plugin-bpmn-io';

const rule = bpmnIoPlugin.rules['spec-spacing'];

const ruleTester = new RuleTester();

const lines = (...l) => l.join('\n');


ruleTester.run('spec-spacing', rule, {
  valid: [
    lines(
      'describe("a", function() {',
      '',
      '  beforeEach(function() {});',
      '',
      '  afterEach(function() {});',
      '',
      '',
      '  // comment',
      '  it.only("b", function() {}).timeout(10);',
      '',
      '});'
    ),

    // empty body
    'describe("a", function() {});',

    // non-blocks are ignored
    lines(
      'describe("a", () => {',
      '',
      '  let a;',
      '  beforeEach(() => {});',
      '',
      '});'
    ),

    // condition expressions around mocha blocks are recognized
    lines(
      'skipCI("mac") && it("a");',
      '',
      '',
      '!collectTranslations && describe("b", function() {',
      '',
      '  it("c");',
      '',
      '});'
    ),

    lines(
      'it("a");',
      '',
      '',
      'collectTranslations ? describe.skip("b", function() {',
      '',
      '  it("c");',
      '',
      '}) : describe("b", function() {',
      '',
      '  it("c");',
      '',
      '});'
    )
  ],

  invalid: [
    {
      code: lines(
        'describe("a", function() {',
        '  it("b");',
        '  it("c");',
        '});',
        'describe("d", function() {',
        '',
        '',
        '  it("e");',
        '',
        '',
        '',
        '  it("f");',
        '',
        '',
        '});'
      ),
      output: lines(
        'describe("a", function() {',
        '',
        '  it("b");',
        '',
        '',
        '  it("c");',
        '',
        '});',
        '',
        '',
        'describe("d", function() {',
        '',
        '  it("e");',
        '',
        '',
        '  it("f");',
        '',
        '});'
      ),
      errors: [
        { messageId: 'paddingStart' },
        { messageId: 'between' },
        { messageId: 'paddingEnd' },
        { messageId: 'between' },
        { messageId: 'paddingStart' },
        { messageId: 'between' },
        { messageId: 'paddingEnd' }
      ]
    },

    // trailing comments stay, leading comments move with the block
    {
      code: lines(
        'describe("a", function() { // foo',
        '  it("b"); // bar',
        '  // baz',
        '  it("c");',
        '});'
      ),
      output: lines(
        'describe("a", function() { // foo',
        '',
        '  it("b"); // bar',
        '',
        '',
        '  // baz',
        '  it("c");',
        '',
        '});'
      ),
      errors: [
        { messageId: 'paddingStart' },
        { messageId: 'between' },
        { messageId: 'paddingEnd' }
      ]
    },

    // same line
    {
      code: 'it("a"); it("b");',
      output: 'it("a");\n\n\nit("b");',
      errors: [ { messageId: 'between' } ]
    },

    // hooks are grouped with one empty line
    {
      code: lines(
        'beforeEach(function() {});',
        '',
        '',
        'afterEach(function() {});',
        'it("a");'
      ),
      output: lines(
        'beforeEach(function() {});',
        '',
        'afterEach(function() {});',
        '',
        '',
        'it("a");'
      ),
      errors: [
        { messageId: 'between' },
        { messageId: 'between' }
      ]
    },

    // conditional wrappers still count as mocha blocks
    {
      code: lines(
        'skipCI("mac") && it("a");',
        '',
        '!collectTranslations && describe("b", function() {',
        '  it("c");',
        '});'
      ),
      output: lines(
        'skipCI("mac") && it("a");',
        '',
        '',
        '!collectTranslations && describe("b", function() {',
        '',
        '  it("c");',
        '',
        '});'
      ),
      errors: [
        { messageId: 'between' },
        { messageId: 'paddingStart' },
        { messageId: 'paddingEnd' }
      ]
    }
  ]
});

console.log('spec-spacing: all tests passed');
