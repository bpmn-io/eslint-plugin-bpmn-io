const SUITE_NAMES = [
  'describe', 'context', 'suite',
  'xdescribe', 'xcontext'
];

const HOOK_NAMES = [
  'before', 'after', 'beforeEach', 'afterEach',
  'beforeAll', 'afterAll',
  'setup', 'teardown', 'suiteSetup', 'suiteTeardown'
];

const BLOCK_NAMES = [
  ...SUITE_NAMES,
  ...HOOK_NAMES,
  'it', 'specify', 'test',
  'xit', 'xspecify'
];

const MODIFIERS = [ 'only', 'skip' ];

const EMPTY_LINES_BETWEEN = 2;
const EMPTY_LINES_BETWEEN_HOOKS = 1;
const EMPTY_LINES_PADDING = 1;


/**
 * Return the mocha block name (`describe`, `it`, ...) of a call expression,
 * unwrapping chained calls such as `it(...).timeout(100)`.
 *
 * @param {import('estree').Node} node
 *
 * @return {string|null}
 */
function getBlockName(node) {

  if (node && node.type === 'LogicalExpression') {
    return getBlockName(node.right);
  }

  if (node && node.type === 'ConditionalExpression') {
    return getBlockName(node.consequent) || getBlockName(node.alternate);
  }

  if (!node || node.type !== 'CallExpression') {
    return null;
  }

  // it(...).timeout(...), describe(...).retries(...)
  while (
    node.callee.type === 'MemberExpression' &&
    node.callee.object.type === 'CallExpression'
  ) {
    node = node.callee.object;
  }

  const callee = node.callee;

  if (callee.type === 'Identifier') {
    return BLOCK_NAMES.includes(callee.name) ? callee.name : null;
  }

  // it.only(...), describe.skip(...)
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object.type === 'Identifier' &&
    callee.property.type === 'Identifier' &&
    BLOCK_NAMES.includes(callee.object.name) &&
    MODIFIERS.includes(callee.property.name)
  ) {
    return callee.object.name;
  }

  return null;
}

/**
 * @param {import('estree').Node} statement
 *
 * @return {boolean}
 */
function isMochaBlock(statement) {
  return (
    statement.type === 'ExpressionStatement' &&
    !!getBlockName(statement.expression)
  );
}

/**
 * @param {import('estree').Node} statement
 *
 * @return {boolean}
 */
function isHook(statement) {
  return HOOK_NAMES.includes(getBlockName(statement.expression));
}

/**
 * Return the callback body of a `describe(...)` call.
 *
 * @param {import('estree').CallExpression} node
 *
 * @return {import('estree').BlockStatement|null}
 */
function getSuiteBody(node) {

  // outer call of a chain, i.e. `.timeout(...)` in `describe(...).timeout(...)`
  if (node.callee.type === 'MemberExpression' && node.callee.object.type === 'CallExpression') {
    return null;
  }

  if (!SUITE_NAMES.includes(getBlockName(node))) {
    return null;
  }

  const fn = node.arguments[node.arguments.length - 1];

  if (
    !fn ||
    (fn.type !== 'FunctionExpression' && fn.type !== 'ArrowFunctionExpression') ||
    fn.body.type !== 'BlockStatement'
  ) {
    return null;
  }

  return fn.body;
}

function isComment(token) {
  return token.type === 'Line' || token.type === 'Block';
}

function emptyLines(count) {
  return `${count} empty line${count === 1 ? '' : 's'}`;
}


/**
 * Enforce bpmn.io spacing conventions in mocha specs:
 *
 *   * two empty lines between sibling mocha blocks (`describe`, `it`, hooks, ...)
 *   * one empty line between sibling hooks, as they form a single setup block
 *   * one empty line at the start and the end of every `describe` body
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export default {
  meta: {
    type: 'layout',
    docs: {
      description: 'Enforce bpmn.io spacing conventions in mocha specs'
    },
    fixable: 'whitespace',
    schema: [],
    messages: {
      between: 'Expected {{ expected }} between mocha blocks, found {{ actual }}.',
      paddingStart: 'Expected {{ expected }} at the start of `{{ name }}` body, found {{ actual }}.',
      paddingEnd: 'Expected {{ expected }} at the end of `{{ name }}` body, found {{ actual }}.'
    }
  },

  create(context) {

    const sourceCode = context.sourceCode;

    /**
     * Return the given token or the last comment trailing it on the same line.
     */
    function getLineEnd(token) {
      let next = sourceCode.getTokenAfter(token, { includeComments: true });

      while (next && isComment(next) && next.loc.start.line === token.loc.end.line) {
        token = next;
        next = sourceCode.getTokenAfter(token, { includeComments: true });
      }

      return token;
    }

    /**
     * Ensure exactly <expected> empty lines between two adjacent tokens.
     */
    function checkGap(before, after, expected, report) {

      const gap = sourceCode.text.slice(before.range[1], after.range[0]);

      if (/\S/.test(gap)) {
        return;
      }

      const lines = gap.split(/\r?\n/);
      const actual = lines.length - 2;

      if (actual === expected) {
        return;
      }

      const indent = lines.length > 1
        ? lines[lines.length - 1]
        : sourceCode.lines[before.loc.end.line - 1].match(/^\s*/)[0];

      const lineBreak = gap.includes('\r\n') ? '\r\n' : '\n';

      report({
        expected: emptyLines(expected),
        actual: actual < 0 ? 'none (same line)' : actual
      }, fixer => fixer.replaceTextRange(
        [ before.range[1], after.range[0] ],
        lineBreak.repeat(expected + 1) + indent
      ));
    }

    function checkBetween(statements) {

      for (let i = 1; i < statements.length; i++) {

        const previous = statements[i - 1];
        const current = statements[i];

        if (!isMochaBlock(previous) || !isMochaBlock(current)) {
          continue;
        }

        const before = getLineEnd(sourceCode.getLastToken(previous));
        const after = sourceCode.getTokenAfter(before, { includeComments: true });

        const expected = isHook(previous) && isHook(current)
          ? EMPTY_LINES_BETWEEN_HOOKS
          : EMPTY_LINES_BETWEEN;

        checkGap(before, after, expected, (data, fix) => {
          context.report({
            node: current,
            messageId: 'between',
            data,
            fix
          });
        });
      }
    }

    function checkPadding(node) {

      const body = getSuiteBody(node);

      if (!body) {
        return;
      }

      const name = getBlockName(node);

      const openBrace = sourceCode.getFirstToken(body);
      const closeBrace = sourceCode.getLastToken(body);

      const start = getLineEnd(openBrace);
      const first = sourceCode.getTokenAfter(start, { includeComments: true });

      // ignore empty bodies
      if (first === closeBrace) {
        return;
      }

      checkGap(start, first, EMPTY_LINES_PADDING, (data, fix) => {
        context.report({
          loc: openBrace.loc,
          messageId: 'paddingStart',
          data: { ...data, name },
          fix
        });
      });

      const last = sourceCode.getTokenBefore(closeBrace, { includeComments: true });

      checkGap(last, closeBrace, EMPTY_LINES_PADDING, (data, fix) => {
        context.report({
          loc: closeBrace.loc,
          messageId: 'paddingEnd',
          data: { ...data, name },
          fix
        });
      });
    }

    return {
      Program(node) {
        checkBetween(node.body);
      },

      BlockStatement(node) {
        checkBetween(node.body);
      },

      SwitchCase(node) {
        checkBetween(node.consequent);
      },

      CallExpression(node) {
        checkPadding(node);
      }
    };
  }
};
