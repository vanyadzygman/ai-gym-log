export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'refactor', 'test', 'docs', 'chore', 'build', 'ci', 'style', 'perf'],
    ],
    'scope-enum': [
      2,
      'always',
      ['frontend', 'backend', 'shared', 'db', 'e2e', 'infra', 'docs', 'ai'],
    ],
  },
};
