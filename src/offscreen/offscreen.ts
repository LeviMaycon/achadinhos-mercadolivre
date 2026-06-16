import { parseProductsFromDocument } from '@shared/scraper/product-parser';
import type { MessageResponse, ScrapePageResponseData } from '@shared/types/messages';
import { errorContext } from '@shared/utils/serialize-error';
import { logger } from '@shared/utils/logger';

interface ParseHtmlMessage {
  action: 'PARSE_HTML';
  requestId: string;
  html: string;
}

function isParseHtmlMessage(value: unknown): value is ParseHtmlMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as ParseHtmlMessage).action === 'PARSE_HTML' &&
    typeof (value as ParseHtmlMessage).requestId === 'string' &&
    typeof (value as ParseHtmlMessage).html === 'string'
  );
}

function parseHtml(html: string): ScrapePageResponseData {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const products = parseProductsFromDocument(doc);
  return { products };
}

chrome.runtime.onMessage.addListener(
  (
    message: unknown,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse<ScrapePageResponseData>) => void
  ): true | undefined => {
    if (!isParseHtmlMessage(message)) {
      return undefined;
    }

    try {
      const data = parseHtml(message.html);
      sendResponse({
        success: true,
        data,
        requestId: message.requestId,
      });
    } catch (err) {
      logger.error('Offscreen HTML parse failed', errorContext(err));
      sendResponse({
        success: false,
        error: err instanceof Error ? err.message : 'Parse failed',
        requestId: message.requestId,
      });
    }

    return true;
  }
);
