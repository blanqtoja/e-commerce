export default {
  testEnvironment: 'node',
  transform: {},          // ❗ wyłącza babel
  testTimeout: 20000,
  globalSetup: './test/setup.js',
  globalTeardown: './test/teardown.js',
};
