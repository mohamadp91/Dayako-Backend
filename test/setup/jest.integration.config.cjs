const base = require('./jest.base.cjs')

module.exports = {
    ...base,
    testMatch: ['<rootDir>/test/integration/**/*.spec.ts'],
    testTimeout: 15000,
}