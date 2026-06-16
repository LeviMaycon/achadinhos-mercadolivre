export type FetchFailurePhase =
  | 'network'
  | 'cors_or_blocked'
  | 'http_error'
  | 'authentication'
  | 'invalid_response'
  | 'offscreen_setup'
  | 'offscreen_parse'
  | 'runtime_message'
  | 'unknown';

export interface CategoryFetchErrorDetails {
  url: string;
  failurePhase: FetchFailurePhase;
  status?: number;
  statusText?: string;
  contentType?: string | null;
  responseBodyPreview?: string;
  htmlLength?: number;
  errorName?: string;
  errorMessage?: string;
  errorStack?: string;
}

const RESPONSE_BODY_PREVIEW_MAX = 500;

export function truncateResponseBody(body: string, maxLength = RESPONSE_BODY_PREVIEW_MAX): string {
  const normalized = body.replace(/\s+/g, ' ').trim();
  if (!normalized) return '(empty)';
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength)}…`;
}

export function classifyNetworkError(err: unknown): FetchFailurePhase {
  const message = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();

  if (message.includes('cors') || message.includes('cross-origin')) {
    return 'cors_or_blocked';
  }

  if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('net::') ||
    message.includes('dns') ||
    message.includes('timeout')
  ) {
    return 'network';
  }

  return 'unknown';
}

export function classifyHttpFailure(status: number): FetchFailurePhase {
  if (status === 401 || status === 403) {
    return 'authentication';
  }
  return 'http_error';
}

export function classifyParseError(err: unknown): FetchFailurePhase {
  const message = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();

  if (message.includes('offscreen api is not available')) {
    return 'offscreen_setup';
  }

  if (
    message.includes('could not establish connection') ||
    message.includes('receiving end does not exist')
  ) {
    return 'runtime_message';
  }

  if (message.includes('parse') || message.includes('domparser')) {
    return 'offscreen_parse';
  }

  return 'offscreen_parse';
}

export function buildCategoryFetchErrorDetails(
  details: CategoryFetchErrorDetails
): CategoryFetchErrorDetails {
  return details;
}

export function formatCategoryFetchErrorMessage(details: CategoryFetchErrorDetails): string {
  const parts = [
    `phase=${details.failurePhase}`,
    `url=${details.url}`,
  ];

  if (details.status !== undefined) {
    parts.push(`status=${details.status}`);
  }

  if (details.statusText) {
    parts.push(`statusText=${details.statusText}`);
  }

  if (details.errorMessage) {
    parts.push(`error=${details.errorMessage}`);
  }

  return parts.join(' | ');
}
