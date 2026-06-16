import browser from 'webextension-polyfill';
import type { ProductData } from '@shared/types/domain';
import { createRequestId } from '@shared/types/messages';
import type { SearchStatus } from '@shared/types/storage';
import { createElement, safeSetTextContent } from '@shared/utils/dom';
import { sanitizeText, sanitizeUrl } from '@shared/utils/sanitize';
import { logger } from '@shared/utils/logger';

interface PopupStorageState {
  status?: SearchStatus;
  resultados?: ProductData[];
  categoriaAtual?: number | null;
  totalCategorias?: number;
  ultimaBusca?: string | null;
}

const STORAGE_KEYS = [
  'status',
  'resultados',
  'categoriaAtual',
  'totalCategorias',
  'ultimaBusca',
] as const;

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Element not found: ${id}`);
  }
  return element as T;
}

function renderEmptyMessage(container: HTMLElement, message: string): void {
  container.replaceChildren();
  const paragraph = createElement('p', { className: 'empty' }, [message]);
  container.append(paragraph);
}

function renderProductItem(item: ProductData): HTMLElement {
  const info = createElement('div', { className: 'info' });

  const title = createElement('p', { className: 'titulo' });
  safeSetTextContent(title, item.title);
  info.append(title);

  const precos = createElement('div', { className: 'precos' });

  if (item.precoOriginal) {
    const precoDe = createElement('span', { className: 'preco-de' }, [
      `R$ ${sanitizeText(item.precoOriginal)}`,
    ]);
    precos.append(precoDe);
  }

  const precoPor = createElement('span', { className: 'preco-por' }, [
    `R$ ${sanitizeText(item.price)}`,
  ]);
  precos.append(precoPor);

  if (item.desconto) {
    const badge = createElement('span', { className: 'badge' }, [
      sanitizeText(item.desconto),
    ]);
    precos.append(badge);
  }

  info.append(precos);

  const safeLink = sanitizeUrl(item.link);
  if (safeLink) {
    const link = createElement('a', {
      href: safeLink,
      target: '_blank',
      rel: 'noopener noreferrer',
    }, ['Ver produto']);
    info.append(link);
  }

  const itemDiv = createElement('div', { className: 'item' });

  const safeImage = sanitizeUrl(item.image);
  if (safeImage) {
    const img = createElement('img', {
      src: safeImage,
      alt: sanitizeText(item.title),
    });
    itemDiv.append(img);
  }

  itemDiv.append(info);
  return itemDiv;
}

function renderProducts(products: ProductData[]): void {
  const container = getElement<HTMLElement>('resultados');
  const counter = getElement<HTMLElement>('contador');

  safeSetTextContent(counter, String(products.length));
  container.replaceChildren();

  if (products.length === 0) {
    renderEmptyMessage(container, 'Nenhuma promocao encontrada.');
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const product of products) {
    fragment.append(renderProductItem(product));
  }
  container.append(fragment);
}

function updateStatus(data: PopupStorageState): void {
  const statusEl = getElement<HTMLElement>('status');
  const searchButton = getElement<HTMLButtonElement>('btnBuscar');
  const progressBar = getElement<HTMLElement>('barraProgresso');

  if (data.status === 'buscando') {
    const category = data.categoriaAtual ?? '?';
    const total = data.totalCategorias ?? '?';
    safeSetTextContent(statusEl, `Categoria ${category} de ${total}...`);
    searchButton.disabled = true;
    safeSetTextContent(searchButton, 'Buscando...');
    progressBar.style.display = 'block';
    return;
  }

  searchButton.disabled = false;
  safeSetTextContent(searchButton, 'Buscar novamente');
  progressBar.style.display = 'none';

  if (data.ultimaBusca) {
    const date = new Date(data.ultimaBusca);
    const formatted = date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    safeSetTextContent(statusEl, `Atualizado as ${formatted}`);
  } else {
    safeSetTextContent(statusEl, '');
  }
}

function applyStorageState(data: PopupStorageState): void {
  updateStatus(data);

  if (data.resultados && data.resultados.length > 0) {
    renderProducts(data.resultados);
  } else if (data.status !== 'buscando') {
    renderEmptyMessage(
      getElement('resultados'),
      'Nenhuma promocao ainda. Clique em buscar.'
    );
  }
}

async function loadInitialState(): Promise<void> {
  const data = await browser.storage.local.get([...STORAGE_KEYS]);
  applyStorageState(data as PopupStorageState);
}

function registerStorageListener(): void {
  browser.storage.onChanged.addListener(
    (changes: Record<string, browser.Storage.StorageChange>, areaName: string) => {
      if (areaName !== 'local') return;

      const hasRelevantChange = STORAGE_KEYS.some((key) => key in changes);
      if (!hasRelevantChange) return;

      void browser.storage.local.get([...STORAGE_KEYS]).then((data: PopupStorageState) => {
        applyStorageState(data);
      });
    }
  );
}

async function startSearch(): Promise<void> {
  renderEmptyMessage(getElement('resultados'), 'Iniciando busca...');
  safeSetTextContent(getElement('contador'), '...');

  try {
    await browser.runtime.sendMessage({
      action: 'START_SEARCH',
      requestId: createRequestId(),
    });
  } catch (err) {
    logger.error('Failed to start search', { err });
    renderEmptyMessage(
      getElement('resultados'),
      'Erro ao iniciar busca. Tente novamente.'
    );
  }
}

function registerEventListeners(): void {
  getElement<HTMLButtonElement>('btnBuscar').addEventListener('click', () => {
    void startSearch();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  registerEventListeners();
  registerStorageListener();
  void loadInitialState();
});
