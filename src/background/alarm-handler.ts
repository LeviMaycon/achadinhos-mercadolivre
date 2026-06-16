import browser from 'webextension-polyfill';
import { ALARM_SEARCH, SEARCH_INTERVAL_MINUTES } from '@shared/constants';
import { searchAllCategories } from './search-coordinator';
import { logger } from '@shared/utils/logger';

export function registerAlarmHandlers(): void {
  browser.alarms.onAlarm.addListener((alarm: browser.Alarms.Alarm) => {
    if (alarm.name !== ALARM_SEARCH) return;

    void searchAllCategories().catch((err) => {
      logger.error('Scheduled search failed', { err });
    });
  });
}

export async function ensureSearchAlarm(): Promise<void> {
  const existing = await browser.alarms.get(ALARM_SEARCH);
  if (!existing) {
    await browser.alarms.create(ALARM_SEARCH, {
      periodInMinutes: SEARCH_INTERVAL_MINUTES,
    });
    logger.info('Search alarm created', { intervalMinutes: SEARCH_INTERVAL_MINUTES });
  }
}
