export const PRODUCT_CONTAINER_SELECTORS = [
  'li.ui-search-layout__item',
  '[class*="ui-search-layout__item"]',
  '.poly-card',
  '[class*="poly-card"]',
] as const;

export const TITLE_SELECTORS = [
  'h2.ui-search-item__title',
  '.poly-component__title',
  '[class*="title"]',
] as const;

export const LINK_SELECTORS = [
  'a.ui-search-link',
  'a[href*="MLB"]',
  'a',
] as const;
