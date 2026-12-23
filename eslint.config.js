// Hard rules, do not loosen. Shared by every package, explained in docs/NAMING.md and docs/COMMENTS.md.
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

export default [];
