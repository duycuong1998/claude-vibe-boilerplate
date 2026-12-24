// Hard rules, do not loosen. Shared by every package, explained in docs/NAMING.md,
// docs/COMMENTS.md and docs/CONSTANTS.md.
const TYPE_PREFIX = { regex: '^[IT][A-Z][a-z]', match: false };

export const namingConvention = [
  'error',
  { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
  { selector: 'import', format: ['camelCase', 'PascalCase'] },
  { selector: 'function', format: ['camelCase', 'PascalCase'] },
  // PascalCase is for React components and NestJS decorators.
  { selector: 'variable', format: ['camelCase', 'PascalCase'], leadingUnderscore: 'allow' },
  {
    selector: 'variable',
    modifiers: ['const', 'global'],
    format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
  },
  {
    selector: 'variable',
    types: ['boolean'],
    format: ['PascalCase'],
    prefix: ['is', 'has', 'can', 'should'],
  },
  { selector: 'variable', modifiers: ['destructured'], format: null },
  { selector: 'typeLike', format: ['PascalCase'], custom: TYPE_PREFIX },
  // Property names also follow external APIs, environment variables and libraries, so they are free.
  { selector: ['objectLiteralProperty', 'typeProperty'], format: null },
];

/** Packages using these rules must register the `jsdoc` plugin (eslint-plugin-jsdoc). */
export const commentRules = {
  'jsdoc/require-jsdoc': [
    'error',
    {
      checkConstructors: true,
      contexts: [
        'TSAbstractMethodDefinition',
        // Named functions. Inline callbacks passed to libraries are exempt.
        'VariableDeclarator > ArrowFunctionExpression',
        'PropertyDefinition > ArrowFunctionExpression',
        'VariableDeclarator > FunctionExpression',
        'Property[method=true] > FunctionExpression',
      ],
      require: {
        ClassDeclaration: true,
        ClassExpression: true,
        FunctionDeclaration: true,
        MethodDefinition: true,
      },
    },
  ],
  'jsdoc/require-description': ['error', { contexts: ['any'] }],
  'jsdoc/require-param': ['error', { checkConstructors: true, checkDestructured: false }],
  'jsdoc/require-param-description': 'error',
  'jsdoc/check-param-names': ['error', { checkDestructured: false }],
  'jsdoc/require-returns': 'error',
  'jsdoc/require-returns-description': 'error',
  'jsdoc/no-types': 'error',
  'jsdoc/empty-tags': 'error',
};

const ALLOWED_NUMBERS = [0, 1];
const PATH_OR_URL = /^(\/[a-z]|[a-z][a-z\d+.-]*:\/\/)/i;
const COMPARISONS = ['===', '!==', '==', '!='];
/** Nodes that may stand between a value and the constant naming it. */
const TRANSPARENT = [
  'ArrayExpression',
  'BinaryExpression',
  'ObjectExpression',
  'Property',
  'TemplateLiteral',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'UnaryExpression',
];

/**
 * Tells whether a value already has a name: a constant at the top of the file, a readonly class
 * field or an enum member.
 *
 * @param node - The literal or template to inspect.
 * @returns `true` when the value needs no further naming.
 */
function isNamed(node) {
  let parent = node.parent;
  while (TRANSPARENT.includes(parent.type)) parent = parent.parent;
  if (parent.type === 'TSEnumMember') return true;
  if (parent.type === 'PropertyDefinition') return parent.readonly;
  if (parent.type !== 'VariableDeclarator' || parent.parent.kind !== 'const') return false;
  return ['Program', 'ExportNamedDeclaration'].includes(parent.parent.parent.type);
}

/**
 * Tells whether a string decides a branch: `x === 'admin'` or `case 'admin'`. `typeof` is exempt.
 *
 * @param node - The string literal to inspect.
 * @returns `true` when code branches on the string.
 */
function isCompared({ parent, value }) {
  if (value === '') return false;
  if (parent.type === 'SwitchCase') return true;
  if (parent.type !== 'BinaryExpression' || !COMPARISONS.includes(parent.operator)) return false;
  return ![parent.left, parent.right].some((side) => side.operator === 'typeof');
}

const noHardcodedValues = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      number: 'Hardcoded number {{value}}. Give it a named constant, see docs/CONSTANTS.md.',
      path: 'Hardcoded path or URL "{{value}}". Give it a named constant, see docs/CONSTANTS.md.',
      compared:
        'Code branches on the text "{{value}}". Compare with a constant, see docs/CONSTANTS.md.',
    },
  },
  create(context) {
    const report = (node, messageId, value) => {
      if (!isNamed(node)) context.report({ node, messageId, data: { value } });
    };
    return {
      Literal(node) {
        const { parent, value } = node;
        if (parent.type === 'TSLiteralType' || parent.source === node) return;
        if (typeof value === 'number' && !ALLOWED_NUMBERS.includes(value)) {
          report(node, 'number', node.raw);
        }
        if (typeof value !== 'string') return;
        if (isCompared(node)) report(node, 'compared', value);
        else if (PATH_OR_URL.test(value)) report(node, 'path', value);
      },
      TemplateLiteral(node) {
        const start = node.quasis[0].value.cooked;
        if (PATH_OR_URL.test(start)) report(node, 'path', start);
      },
    };
  },
};

/** Spread into a config block that covers product code, not tests. */
export const constantRules = {
  plugins: { local: { rules: { 'no-hardcoded-values': noHardcodedValues } } },
  rules: { 'local/no-hardcoded-values': 'error' },
};

export default [];
