import type { ProductData } from './domain';

export type MessageAction =
  | 'START_SEARCH'
  | 'SCRAPE_PAGE'
  | 'GET_STORAGE'
  | 'PING';

export interface BaseMessage {
  action: MessageAction;
  requestId: string;
}

export interface StartSearchMessage extends BaseMessage {
  action: 'START_SEARCH';
}

export interface ScrapePageMessage extends BaseMessage {
  action: 'SCRAPE_PAGE';
}

export interface GetStorageMessage extends BaseMessage {
  action: 'GET_STORAGE';
  keys: string[];
}

export interface PingMessage extends BaseMessage {
  action: 'PING';
}

export type ExtensionMessage =
  | StartSearchMessage
  | ScrapePageMessage
  | GetStorageMessage
  | PingMessage;

export interface MessageResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  requestId: string;
}

export interface ScrapePageResponseData {
  products: ProductData[];
}

export interface GetStorageResponseData {
  values: Record<string, unknown>;
}

export function createRequestId(): string {
  return crypto.randomUUID();
}

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  if (typeof record.action !== 'string' || typeof record.requestId !== 'string') {
    return false;
  }

  const validActions: MessageAction[] = [
    'START_SEARCH',
    'SCRAPE_PAGE',
    'GET_STORAGE',
    'PING',
  ];

  if (!validActions.includes(record.action as MessageAction)) {
    return false;
  }

  if (record.action === 'GET_STORAGE') {
    return Array.isArray(record.keys) && record.keys.every((key) => typeof key === 'string');
  }

  return true;
}

export function validateMessage(message: unknown): ExtensionMessage {
  if (!isExtensionMessage(message)) {
    throw new Error('Invalid message format');
  }
  return message;
}
