import { logger } from './logger';

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Partial<HTMLElementTagNameMap[K]> = {},
  children: (Node | string)[] = []
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element, attributes);

  for (const child of children) {
    element.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }

  return element;
}

export function safeSetTextContent(element: HTMLElement, text: string): void {
  element.textContent = text;
}

export function querySelector<T extends Element>(
  selector: string,
  context: Document | Element = document
): T | null {
  try {
    return context.querySelector<T>(selector);
  } catch {
    logger.warn('Invalid selector', { selector });
    return null;
  }
}

export function querySelectorAll<T extends Element>(
  selector: string,
  context: Document | Element = document
): T[] {
  try {
    return Array.from(context.querySelectorAll<T>(selector));
  } catch {
    logger.warn('Invalid selector', { selector });
    return [];
  }
}

export function waitForElement(
  selector: string,
  timeout = 10_000,
  context: Document | Element = document
): Promise<Element> {
  return new Promise((resolve, reject) => {
    const existing = context.querySelector(selector);
    if (existing) {
      resolve(existing);
      return;
    }

    const timer = setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Timeout waiting for element: ${selector}`));
    }, timeout);

    const observer = new MutationObserver(() => {
      const found = context.querySelector(selector);
      if (found) {
        clearTimeout(timer);
        observer.disconnect();
        resolve(found);
      }
    });

    const observeTarget = context instanceof Document ? context.body : context;
    if (!observeTarget) {
      clearTimeout(timer);
      reject(new Error('No observe target available'));
      return;
    }

    observer.observe(observeTarget, {
      childList: true,
      subtree: true,
    });
  });
}
