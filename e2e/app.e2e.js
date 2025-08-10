describe('FlappyMessageApp', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  it('should show home and navigate to game, then compose', async () => {
    await expect(element(by.text('FlappyMessage'))).toBeVisible();
    await element(by.id('btn-play')).tap();
    await device.pressBack();
    await element(by.id('btn-compose')).tap();
    await device.pressBack();
  });
}); 