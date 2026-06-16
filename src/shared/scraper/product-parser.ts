import type { ProductData } from '../types/domain';
import { querySelector, querySelectorAll } from '../utils/dom';
import { logger } from '../utils/logger';
import {
  LINK_SELECTORS,
  PRODUCT_CONTAINER_SELECTORS,
  TITLE_SELECTORS,
} from './selectors';

function resolveFirstSelector(
  selectors: readonly string[],
  context: Document | Element
): Element | null {
  for (const selector of selectors) {
    const element = querySelector(selector, context);
    if (element) return element;
  }
  return null;
}

function resolveContainers(doc: Document | Element): Element[] {
  for (const selector of PRODUCT_CONTAINER_SELECTORS) {
    const found = querySelectorAll(selector, doc);
    if (found.length > 0) {
      logger.debug('Product containers resolved', { selector, count: found.length });
      return found;
    }
  }
  return [];
}

function extractPrice(bloco: Element | null): string | null {
  if (!bloco) return null;

  const inteiro = querySelector('.andes-money-amount__fraction', bloco)?.textContent?.trim();
  const centavos = querySelector('.andes-money-amount__cents', bloco)?.textContent?.trim();

  if (!inteiro) return null;
  return centavos ? `${inteiro},${centavos}` : inteiro;
}

function extractProduct(element: Element): ProductData | null {
  const titleElement = resolveFirstSelector(TITLE_SELECTORS, element);
  const title = titleElement?.textContent?.trim();
  if (!title) return null;

  const linkElement = resolveFirstSelector(LINK_SELECTORS, element) as HTMLAnchorElement | null;
  const link = linkElement?.href ?? null;

  const imageElement = querySelector<HTMLImageElement>('img', element);
  const image =
    imageElement?.src ??
    imageElement?.getAttribute('data-src') ??
    null;

  const blocoOriginal = querySelector('.andes-money-amount--previous', element);
  const precoOriginal = extractPrice(blocoOriginal);

  const blocoAtual = querySelector('.poly-price__current', element);
  const precoAtual = extractPrice(blocoAtual);

  const desconto = querySelector('.poly-price__disc_label', element)?.textContent?.trim() ?? null;
  const emPromocao = Boolean(blocoOriginal || desconto);

  if (!emPromocao) return null;

  return {
    title,
    price: precoAtual ?? '?',
    precoOriginal,
    desconto,
    link,
    image,
  };
}

export function parseProductsFromDocument(doc: Document | Element): ProductData[] {
  const containers = resolveContainers(doc);

  if (containers.length === 0) {
    logger.warn('No product containers found');
    return [];
  }

  const products: ProductData[] = [];

  for (const container of containers) {
    const product = extractProduct(container);
    if (product) {
      products.push(product);
    }
  }

  logger.debug('Products parsed', { count: products.length });
  return products;
}
