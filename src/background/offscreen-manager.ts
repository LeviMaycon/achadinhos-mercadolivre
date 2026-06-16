import type { ProductData } from '@shared/types/domain';
import type { MessageResponse, ScrapePageResponseData } from '@shared/types/messages';
import { createRequestId } from '@shared/types/messages';
import { errorContext } from '@shared/utils/serialize-error';
import { logger } from '@shared/utils/logger';

const OFFSCREEN_PATH = 'offscreen/offscreen.html';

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

export async function ensureOffscreenDocument(): Promise<void> {
  if (!chrome.offscreen?.createDocument) {
    throw new Error('Offscreen API is not available in this browser (Chrome 109+ required)');
  }

  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
  });

  if (existingContexts.length > 0) {
    return;
  }

  try {
    await chrome.offscreen.createDocument({
      url: chrome.runtime.getURL(OFFSCREEN_PATH),
      reasons: [chrome.offscreen.Reason.DOM_PARSER],
      justification:
        'Parse Mercado Livre category HTML to extract discounted products without opening a visible tab',
    });
  } catch (err) {
    logger.error('Failed to create offscreen document', errorContext(err), err);
    throw new Error(
      `Offscreen document setup failed: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  logger.info('Offscreen document created');
}

export async function parseHtmlInOffscreen(html: string): Promise<ProductData[]> {
  await ensureOffscreenDocument();

  const message: ParseHtmlMessage = {
    action: 'PARSE_HTML',
    requestId: createRequestId(),
    html,
  };

  let response: MessageResponse<ScrapePageResponseData> | undefined;

  try {
    response = (await chrome.runtime.sendMessage(message)) as MessageResponse<ScrapePageResponseData>;
  } catch (err) {
    logger.error('Offscreen runtime message failed', {
      htmlLength: html.length,
      requestId: message.requestId,
      ...errorContext(err),
    }, err);
    throw new Error(
      `Could not reach offscreen parser: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  if (!response) {
    throw new Error(
      'Offscreen parser returned no response — the offscreen document may not be listening'
    );
  }

  if (!response.success || !response.data) {
    throw new Error(response.error ?? 'Failed to parse HTML in offscreen document');
  }

  return response.data.products;
}

export function isOffscreenInternalMessage(value: unknown): boolean {
  return isParseHtmlMessage(value);
}
