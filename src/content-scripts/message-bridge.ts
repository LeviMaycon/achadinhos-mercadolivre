import browser from 'webextension-polyfill';
import type {
  ExtensionMessage,
  MessageResponse,
  ScrapePageResponseData,
} from '@shared/types/messages';
import { isExtensionMessage } from '@shared/types/messages';
import { getLatestProducts } from './observer';
import { parseProductsFromDocument } from '@shared/scraper/product-parser';
import { logger } from '@shared/utils/logger';

async function handleMessage(message: ExtensionMessage): Promise<MessageResponse> {
  if (message.action === 'SCRAPE_PAGE') {
    const products =
      getLatestProducts().length > 0
        ? getLatestProducts()
        : parseProductsFromDocument(document);

    const data: ScrapePageResponseData = { products };
    return {
      success: true,
      data,
      requestId: message.requestId,
    };
  }

  return {
    success: false,
    error: `Unsupported action in content script: ${message.action}`,
    requestId: message.requestId,
  };
}

export function registerMessageListener(): void {
  browser.runtime.onMessage.addListener(
    (
      message: unknown,
      _sender: browser.Runtime.MessageSender,
      sendResponse: (response: MessageResponse) => void
    ): true => {
      if (!isExtensionMessage(message)) {
        sendResponse({
          success: false,
          error: 'Invalid message format',
          requestId: 'unknown',
        });
        return true;
      }

      handleMessage(message)
        .then(sendResponse)
        .catch((err: Error) => {
          logger.error('Content script message handler failed', { err });
          sendResponse({
            success: false,
            error: err.message,
            requestId: message.requestId,
          });
        });

      return true;
    }
  );
}

export function connectPort(): browser.Runtime.Port {
  const port = browser.runtime.connect({ name: 'content-script' });

  port.onDisconnect.addListener(() => {
    logger.debug('Content script port disconnected');
  });

  return port;
}
