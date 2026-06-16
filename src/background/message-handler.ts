import { isOffscreenInternalMessage } from '@background/offscreen-manager';
import type {
  ExtensionMessage,
  GetStorageMessage,
  GetStorageResponseData,
  MessageAction,
  MessageResponse,
} from '@shared/types/messages';
import { isExtensionMessage } from '@shared/types/messages';
import { ensureSearchAlarm } from './alarm-handler';
import { searchAllCategories } from './search-coordinator';
import { getStorageValues, initializeStorage } from './storage-manager';
import { errorContext } from '@shared/utils/serialize-error';
import { logger } from '@shared/utils/logger';
import browser from 'webextension-polyfill';

type MessageHandler<T extends ExtensionMessage, R> = (
  message: T,
  sender: browser.Runtime.MessageSender
) => Promise<MessageResponse<R>>;

const handlers = new Map<MessageAction, MessageHandler<ExtensionMessage, unknown>>();

handlers.set('START_SEARCH', async (message) => {
  await searchAllCategories(true);
  return {
    success: true,
    requestId: message.requestId,
  };
});

handlers.set('GET_STORAGE', async (message) => {
  const storageMessage = message as GetStorageMessage;
  const values = await getStorageValues(storageMessage.keys);
  const data: GetStorageResponseData = { values };
  return {
    success: true,
    data,
    requestId: message.requestId,
  };
});

handlers.set('PING', async (message) => {
  return {
    success: true,
    data: { pong: true },
    requestId: message.requestId,
  };
});

export function registerInstallHandlers(): void {
  browser.runtime.onInstalled.addListener(() => {
    void handleInstall().catch((err) => {
      logger.error('Install handler failed', errorContext(err));
    });
  });

  browser.runtime.onStartup.addListener(() => {
    void handleStartup().catch((err) => {
      logger.error('Startup handler failed', errorContext(err));
    });
  });
}

async function handleInstall(): Promise<void> {
  await initializeStorage();
  await ensureSearchAlarm();
  await searchAllCategories();
}

async function handleStartup(): Promise<void> {
  await initializeStorage();
  await ensureSearchAlarm();
}

export function registerMessageHandlers(): void {
  const listener = (
    message: unknown,
    sender: browser.Runtime.MessageSender,
    sendResponse: (response: MessageResponse) => void
  ): void | true => {
    if (isOffscreenInternalMessage(message)) {
      return;
    }

    if (!isExtensionMessage(message)) {
      return;
    }

    const handler = handlers.get(message.action);

    if (!handler) {
      sendResponse({
        success: false,
        error: `Unknown action: ${message.action}`,
        requestId: message.requestId,
      });
      return true;
    }

    handler(message, sender)
      .then(sendResponse)
      .catch((err: Error) => {
        logger.error('Message handler error', {
          action: message.action,
          ...errorContext(err),
        });
        sendResponse({
          success: false,
          error: err.message,
          requestId: message.requestId,
        });
      });

    return true;
  };

  browser.runtime.onMessage.addListener(
    listener as Parameters<typeof browser.runtime.onMessage.addListener>[0]
  );
}
