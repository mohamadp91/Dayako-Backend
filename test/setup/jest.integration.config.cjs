const base = require('./jest.base.cjs')

module.exports = {
  ...base,
  testMatch: ['<rootDir>/test/integration/**/*.spec.ts'],
  setupFiles: ['<rootDir>/test/setup/integration.setup.ts'],
  testTimeout: 15000,
}
