import browser from 'webextension-polyfill';
import type { ExtensionMessage } from '../types/messages';

export async function getStorage<T extends Record<string, unknown>>(
  keys: string[]
): Promise<Partial<T>> {
  return browser.storage.local.get(keys) as Promise<Partial<T>>;
}

export async function setStorage(items: Record<string, unknown>): Promise<void> {
  await browser.storage.local.set(items);
}

export async function getSessionStorage<T extends Record<string, unknown>>(
  keys: string[]
): Promise<Partial<T>> {
  if (browser.storage.session) {
    return browser.storage.session.get(keys) as Promise<Partial<T>>;
  }
  const prefixedKeys = keys.map((key) => `session:${key}`);
  const result = await browser.storage.local.get(prefixedKeys);
  const mapped: Record<string, unknown> = {};
  keys.forEach((key, index) => {
    const prefixedKey = prefixedKeys[index];
    if (prefixedKey && prefixedKey in result) {
      mapped[key] = result[prefixedKey];
    }
  });
  return mapped as Partial<T>;
}

export async function setSessionStorage(items: Record<string, unknown>): Promise<void> {
  if (browser.storage.session) {
    await browser.storage.session.set(items);
    return;
  }
  const prefixed: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(items)) {
    prefixed[`session:${key}`] = value;
  }
  await browser.storage.local.set(prefixed);
}

export async function removeSessionStorage(keys: string[]): Promise<void> {
  if (browser.storage.session) {
    await browser.storage.session.remove(keys);
    return;
  }
  await browser.storage.local.remove(keys.map((key) => `session:${key}`));
}

export async function queryTabs(
  queryInfo: browser.Tabs.QueryQueryInfoType
): Promise<browser.Tabs.Tab[]> {
  return browser.tabs.query(queryInfo);
}

export async function sendMessageToTab<T>(
  tabId: number,
  message: ExtensionMessage
): Promise<T> {
  return browser.tabs.sendMessage(tabId, message) as Promise<T>;
}

export async function sendRuntimeMessage<T>(message: ExtensionMessage): Promise<T> {
  return browser.runtime.sendMessage(message) as Promise<T>;
}

export async function setBadge(text: string, color: string): Promise<void> {
  await browser.action.setBadgeText({ text });
  await browser.action.setBadgeBackgroundColor({ color });
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
