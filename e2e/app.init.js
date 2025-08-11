const detox = require('detox');
const adapter = require('detox/runners/jest/adapter');

jest.setTimeout(180000);

jasmine.getEnv().addReporter(adapter);

beforeAll(async () => {
  await detox.init(undefined, { initGlobals: true });
});

beforeEach(async () => {
  await adapter.beforeEach();
});

afterAll(async () => {
  await detox.cleanup();
}); 