import { describe, expect, it } from 'vitest';
import { deduplicateBy } from '@shared/utils/deduplicate';

describe('deduplicateBy', () => {
  it('removes duplicate items by key', () => {
    const items = [
      { link: 'https://a.com', title: 'A' },
      { link: 'https://b.com', title: 'B' },
      { link: 'https://a.com', title: 'A duplicate' },
      { link: null, title: 'No link' },
    ];

    const result = deduplicateBy(items, 'link');
    expect(result).toHaveLength(2);
    expect(result[0]?.link).toBe('https://a.com');
    expect(result[1]?.link).toBe('https://b.com');
  });
});
