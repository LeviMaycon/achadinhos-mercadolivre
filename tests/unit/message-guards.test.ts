import { describe, expect, it } from 'vitest';
import { isExtensionMessage } from '@shared/types/messages';

describe('isExtensionMessage', () => {
  it('accepts valid START_SEARCH message', () => {
    expect(
      isExtensionMessage({
        action: 'START_SEARCH',
        requestId: 'abc-123',
      })
    ).toBe(true);
  });

  it('accepts valid GET_STORAGE message', () => {
    expect(
      isExtensionMessage({
        action: 'GET_STORAGE',
        requestId: 'abc-123',
        keys: ['status', 'resultados'],
      })
    ).toBe(true);
  });

  it('rejects invalid messages', () => {
    expect(isExtensionMessage(null)).toBe(false);
    expect(isExtensionMessage({ action: 'UNKNOWN' })).toBe(false);
    expect(
      isExtensionMessage({
        action: 'GET_STORAGE',
        requestId: 'abc',
        keys: [1, 2],
      })
    ).toBe(false);
  });
});
