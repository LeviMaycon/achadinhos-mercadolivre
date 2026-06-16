import { describe, expect, it } from 'vitest';
import {
  classifyHttpFailure,
  classifyNetworkError,
  classifyParseError,
  truncateResponseBody,
} from '@shared/utils/fetch-debug';

describe('fetch-debug', () => {
  it('truncates long response bodies', () => {
    const body = 'a'.repeat(600);
    expect(truncateResponseBody(body)).toHaveLength(501);
    expect(truncateResponseBody(body).endsWith('…')).toBe(true);
  });

  it('classifies network failures', () => {
    expect(classifyNetworkError(new TypeError('Failed to fetch'))).toBe('network');
    expect(classifyNetworkError(new Error('CORS policy blocked'))).toBe('cors_or_blocked');
  });

  it('classifies http auth failures', () => {
    expect(classifyHttpFailure(403)).toBe('authentication');
    expect(classifyHttpFailure(500)).toBe('http_error');
  });

  it('classifies offscreen parse failures', () => {
    expect(classifyParseError(new Error('Could not establish connection'))).toBe('runtime_message');
    expect(classifyParseError(new Error('Offscreen API is not available'))).toBe('offscreen_setup');
  });
});
