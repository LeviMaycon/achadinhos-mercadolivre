import { parseHtmlInOffscreen } from './offscreen-manager';
import {
  CATEGORY_FETCH_DELAY_MS,
  CATEGORY_URLS,
  SESSION_IS_SEARCHING_KEY,
} from '@shared/constants';
import type { ProductData } from '@shared/types/domain';
import { deduplicateBy } from '@shared/utils/deduplicate';
import {
  delay,
  getSessionStorage,
  setBadge,
  setSessionStorage,
  setStorage,
} from '@shared/utils/chrome-api';
import {
  buildCategoryFetchErrorDetails,
  classifyHttpFailure,
  classifyNetworkError,
  classifyParseError,
  formatCategoryFetchErrorMessage,
  truncateResponseBody,
  type CategoryFetchErrorDetails,
} from '@shared/utils/fetch-debug';
import { errorContext } from '@shared/utils/serialize-error';
import { logger } from '@shared/utils/logger';

const FETCH_HEADERS: Readonly<Record<string, string>> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'pt-BR,pt;q=0.9',
};

function logCategoryFetchError(details: CategoryFetchErrorDetails, cause?: unknown): void {
  const payload = buildCategoryFetchErrorDetails(details);
  logger.error(
    `Category fetch error (${formatCategoryFetchErrorMessage(payload)})`,
    { ...payload },
    cause
  );
}

async function isSearchInProgress(): Promise<boolean> {
  const session = await getSessionStorage<{ isSearching?: boolean }>([
    SESSION_IS_SEARCHING_KEY,
  ]);
  return session[SESSION_IS_SEARCHING_KEY] === true;
}

async function setSearchInProgress(value: boolean): Promise<void> {
  await setSessionStorage({ [SESSION_IS_SEARCHING_KEY]: value });
}

async function scrapeUrl(url: string): Promise<ProductData[]> {
  let response: Response;

  try {
    response = await fetch(url, { headers: FETCH_HEADERS });
  } catch (err) {
    logCategoryFetchError(
      {
        url,
        failurePhase: classifyNetworkError(err),
        ...errorContext(err),
      },
      err
    );
    return [];
  }

  let responseBody = '';

  try {
    responseBody = await response.text();
  } catch (err) {
    logCategoryFetchError(
      {
        url,
        failurePhase: 'invalid_response',
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers.get('content-type'),
        ...errorContext(err),
      },
      err
    );
    return [];
  }

  if (!response.ok) {
    logCategoryFetchError({
      url,
      failurePhase: classifyHttpFailure(response.status),
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      responseBodyPreview: truncateResponseBody(responseBody),
    });
    return [];
  }

  if (!responseBody.trim()) {
    logCategoryFetchError({
      url,
      failurePhase: 'invalid_response',
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      responseBodyPreview: '(empty)',
    });
    return [];
  }

  try {
    return await parseHtmlInOffscreen(responseBody);
  } catch (err) {
    logCategoryFetchError(
      {
        url,
        failurePhase: classifyParseError(err),
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers.get('content-type'),
        htmlLength: responseBody.length,
        responseBodyPreview: truncateResponseBody(responseBody),
        ...errorContext(err),
      },
      err
    );
    return [];
  }
}

function deduplicateProducts(items: ProductData[]): ProductData[] {
  return deduplicateBy(items, 'link');
}

export async function searchAllCategories(force = false): Promise<void> {
  if (!force && (await isSearchInProgress())) {
    logger.info('Search already in progress, skipping');
    return;
  }

  await setSearchInProgress(true);
  logger.info('Starting category search');

  await setStorage({
    status: 'buscando',
    resultados: [],
    total: 0,
    categoriaAtual: 0,
    totalCategorias: CATEGORY_URLS.length,
  });

  await setBadge('...', '#888888');

  const collected: ProductData[] = [];

  try {
    for (let index = 0; index < CATEGORY_URLS.length; index++) {
      const url = CATEGORY_URLS[index];
      if (!url) continue;

      logger.info('Fetching category', { index: index + 1, total: CATEGORY_URLS.length, url });

      await setStorage({ categoriaAtual: index + 1 });

      const results = await scrapeUrl(url);
      collected.push(...results);

      const unique = deduplicateProducts(collected);
      await setStorage({ resultados: unique, total: unique.length });

      await delay(CATEGORY_FETCH_DELAY_MS);
    }

    const unique = deduplicateProducts(collected);
    logger.info('Search completed', { total: unique.length });

    await setStorage({
      status: 'concluido',
      resultados: unique,
      total: unique.length,
      ultimaBusca: new Date().toISOString(),
      categoriaAtual: null,
    });

    await setBadge(String(unique.length), '#E53935');
  } catch (err) {
    logger.error('Search failed', errorContext(err), err);
    await setStorage({ status: 'concluido', categoriaAtual: null });
    await setBadge('!', '#E53935');
  } finally {
    await setSearchInProgress(false);
  }
}
