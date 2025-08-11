module.exports = {
  testRunner: 'jest-circus/runner',
  testTimeout: 180000,
  testMatch: ['**/?(*.)+(e2e).[jt]s?(x)'],
  setupFilesAfterEnv: ['./app.init.js'],
}; 