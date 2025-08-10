import { buildLockedLink, buildMessageLink } from '../src/services/deeplink';

describe('deeplink helpers', () => {
  test('buildMessageLink', () => {
    const url = buildMessageLink('abc 123');
    expect(url).toBe('flappymsg://message/abc%20123');
  });
  test('buildLockedLink', () => {
    const url = buildLockedLink('id');
    expect(url).toBe('flappymsg://locked/id');
  });
}); 