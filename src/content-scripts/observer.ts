import { MUTATION_DEBOUNCE_MS } from '@shared/constants';
import { parseProductsFromDocument } from '@shared/scraper/product-parser';
import type { ProductData } from '@shared/types/domain';
import { logger } from '@shared/utils/logger';

let observer: MutationObserver | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let latestProducts: ProductData[] = [];

type ProductsCallback = (products: ProductData[]) => void;

let onProductsUpdated: ProductsCallback | null = null;

function runScrape(): void {
  latestProducts = parseProductsFromDocument(document);
  if (onProductsUpdated) {
    onProductsUpdated(latestProducts);
  }
}

export function getLatestProducts(): ProductData[] {
  return latestProducts;
}

export function startObserver(callback?: ProductsCallback): void {
  stopObserver();
  onProductsUpdated = callback ?? null;
  runScrape();

  const target = document.body;
  if (!target) {
    logger.warn('Cannot start observer: document.body unavailable');
    return;
  }

  observer = new MutationObserver(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      runScrape();
    }, MUTATION_DEBOUNCE_MS);
  });

  observer.observe(target, { childList: true, subtree: true });
}

export function stopObserver(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

export function createDebouncedObserver(
  target: Node,
  callback: MutationCallback,
  options: MutationObserverInit,
  debounceMs = MUTATION_DEBOUNCE_MS
): MutationObserver {
  let localDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  const debouncedObserver = new MutationObserver((mutations, obs) => {
    if (localDebounceTimer) clearTimeout(localDebounceTimer);
    localDebounceTimer = setTimeout(() => callback(mutations, obs), debounceMs);
  });

  debouncedObserver.observe(target, options);
  return debouncedObserver;
}
