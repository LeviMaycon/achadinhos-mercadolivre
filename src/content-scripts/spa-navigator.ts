type NavigationCallback = (url: string) => void;

export function observeSpaNavigation(callback: NavigationCallback): () => void {
  const originalPushState = history.pushState.bind(history);
  const originalReplaceState = history.replaceState.bind(history);

  history.pushState = function (...args: Parameters<History['pushState']>): void {
    originalPushState(...args);
    callback(window.location.href);
  };

  history.replaceState = function (...args: Parameters<History['replaceState']>): void {
    originalReplaceState(...args);
    callback(window.location.href);
  };

  const onPopState = (): void => callback(window.location.href);
  window.addEventListener('popstate', onPopState);

  return () => {
    history.pushState = originalPushState;
    history.replaceState = originalReplaceState;
    window.removeEventListener('popstate', onPopState);
  };
}
