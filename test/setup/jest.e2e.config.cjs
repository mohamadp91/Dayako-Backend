const base = require('./jest.base.cjs')

module.exports = {
    ...base,
    testMatch: ['<rootDir>/test/e2e/**/*.e2e-spec.ts'],
    setupFiles: ['<rootDir>/test/setup/e2e.setup.ts'],
    testTimeout: 30000,
}