const detox = require('detox');

beforeAll(async () => {
  await detox.init(undefined, { initGlobals: true });
}, 120000);

afterAll(async () => {
  await detox.cleanup();
}); 