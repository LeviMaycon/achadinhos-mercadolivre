import { serializeError } from './serialize-error';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

function detectComponent(): string {
  if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
    const extensionUrl = chrome.runtime.getURL('');
    if (typeof window !== 'undefined') {
      if (window.location.href.includes('popup')) return 'Popup';
      if (window.location.href.includes('options')) return 'Options';
      if (window.location.href.includes('offscreen')) return 'Offscreen';
      if (window.location.href.startsWith(extensionUrl)) return 'ServiceWorker';
    }
    return 'ServiceWorker';
  }
  return 'ContentScript';
}

function normalizeContext(context?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!context) return undefined;

  const normalized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(context)) {
    if (key === 'err' || key === 'error' || value instanceof Error) {
      const serialized = serializeError(value);
      normalized.errorName = serialized.name;
      normalized.errorMessage = serialized.message;
      if (serialized.stack) {
        normalized.errorStack = serialized.stack;
      }
      continue;
    }
    normalized[key] = value;
  }

  return normalized;
}

function appendContextToMessage(
  message: string,
  context?: Record<string, unknown>
): string {
  if (!context) return message;

  const suffixParts: string[] = [];

  if (typeof context.errorMessage === 'string' && context.errorMessage.length > 0) {
    suffixParts.push(context.errorMessage);
  }

  if (typeof context.url === 'string') {
    suffixParts.push(`url=${context.url}`);
  }

  if (typeof context.status === 'number') {
    suffixParts.push(`status=${context.status}`);
  }

  if (typeof context.failurePhase === 'string') {
    suffixParts.push(`phase=${context.failurePhase}`);
  }

  if (suffixParts.length === 0) {
    return message;
  }

  return `${message}: ${suffixParts.join(' | ')}`;
}

function log(
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>,
  cause?: unknown
): void {
  if (!IS_DEVELOPMENT && level === 'debug') return;

  const normalizedContext = normalizeContext(context);
  const component = detectComponent();
  const readableMessage = appendContextToMessage(message, normalizedContext);
  const prefix = `[${component}] ${readableMessage}`;

  const method =
    level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;

  if (level === 'error') {
    if (normalizedContext && cause !== undefined) {
      console.error(prefix, normalizedContext, cause);
      return;
    }

    if (normalizedContext) {
      console.error(prefix, normalizedContext);
      return;
    }

    if (cause !== undefined) {
      console.error(prefix, cause);
      return;
    }

    console.error(prefix);
    return;
  }

  if (normalizedContext) {
    method(prefix, normalizedContext);
    return;
  }

  method(prefix);
}

export const logger = {
  debug: (msg: string, ctx?: Record<string, unknown>): void => log('debug', msg, ctx),
  info: (msg: string, ctx?: Record<string, unknown>): void => log('info', msg, ctx),
  warn: (msg: string, ctx?: Record<string, unknown>): void => log('warn', msg, ctx),
  error: (msg: string, ctx?: Record<string, unknown>, cause?: unknown): void =>
    log('error', msg, ctx, cause),
};
