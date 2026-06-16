import { describe, expect, it } from 'vitest';
import { errorContext, serializeError } from '@shared/utils/serialize-error';

describe('serializeError', () => {
  it('serializes Error instances', () => {
    const err = new TypeError('DOMParser is not defined');
    expect(serializeError(err)).toMatchObject({
      name: 'TypeError',
      message: 'DOMParser is not defined',
    });
  });

  it('serializes unknown values', () => {
    expect(serializeError('network down').message).toBe('network down');
  });
});

describe('errorContext', () => {
  it('maps errors to log-friendly fields', () => {
    const context = errorContext(new Error('fetch failed'));
    expect(context.errorMessage).toBe('fetch failed');
    expect(context.errorName).toBe('Error');
  });
});
