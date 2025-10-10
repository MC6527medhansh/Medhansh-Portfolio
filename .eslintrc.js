module.exports = {
  parser: '@typescript-eslint/parser',
  extends: ['next/core-web-vitals'],
  ignorePatterns: ['*.css'],
  rules: {
    '@typescript-eslint/no-unused-vars': 'warn',
    '@typescript-eslint/no-explicit-any': 'off',
  }
}
