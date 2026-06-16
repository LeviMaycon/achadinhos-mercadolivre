import { connectPort, registerMessageListener } from './message-bridge';
import { startObserver, stopObserver } from './observer';
import { observeSpaNavigation } from './spa-navigator';
import { logger } from '@shared/utils/logger';

declare global {
  interface Window {
    __achadinhoInjected?: boolean;
  }
}

let cleanupNavigation: (() => void) | null = null;
let currentUrl = window.location.href;

function onNavigate(url: string): void {
  logger.debug('SPA navigation detected', { url });
  stopObserver();
  startObserver();
}

function onDOMReady(): void {
  startObserver();
  cleanupNavigation = observeSpaNavigation((newUrl) => {
    if (newUrl === currentUrl) return;
    currentUrl = newUrl;
    onNavigate(newUrl);
  });
}

function initialize(): void {
  registerMessageListener();
  const port = connectPort();

  port.onDisconnect.addListener(() => {
    stopObserver();
    if (cleanupNavigation) {
      cleanupNavigation();
      cleanupNavigation = null;
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDOMReady, { once: true });
  } else {
    onDOMReady();
  }
}

if (window.__achadinhoInjected) {
  logger.debug('Content script already initialized');
} else {
  window.__achadinhoInjected = true;
  initialize();
}
