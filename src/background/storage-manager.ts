import {
  DEFAULT_SETTINGS,
  STORAGE_VERSION,
} from '@shared/constants';
import { StorageError } from '@shared/types/errors';
import type { StorageSchema, UserSettings } from '@shared/types/storage';
import { getStorage, setStorage } from '@shared/utils/chrome-api';
import { logger } from '@shared/utils/logger';

const DEFAULT_STORAGE: StorageSchema = {
  storageVersion: STORAGE_VERSION,
  settings: { ...DEFAULT_SETTINGS },
  status: 'idle',
  resultados: [],
  total: 0,
  categoriaAtual: null,
  totalCategorias: 0,
  ultimaBusca: null,
};

export async function initializeStorage(): Promise<void> {
  const existing = await getStorage<Record<string, unknown>>(['storageVersion', 'settings']);

  if (!existing.storageVersion) {
    await migrateLegacyStorage();
    return;
  }

  if (typeof existing.storageVersion === 'number' && existing.storageVersion < STORAGE_VERSION) {
    await setStorage({ storageVersion: STORAGE_VERSION });
  }
}

async function migrateLegacyStorage(): Promise<void> {
  const legacy = await getStorage<Record<string, unknown>>([
    'status',
    'resultados',
    'total',
    'categoriaAtual',
    'totalCategorias',
    'ultimaBusca',
  ]);

  const hasLegacyData =
    legacy.status !== undefined ||
    legacy.resultados !== undefined ||
    legacy.total !== undefined;

  if (hasLegacyData) {
    await setStorage({
      storageVersion: STORAGE_VERSION,
      settings: { ...DEFAULT_SETTINGS },
      status: (legacy.status as StorageSchema['status']) ?? 'idle',
      resultados: (legacy.resultados as StorageSchema['resultados']) ?? [],
      total: (legacy.total as number) ?? 0,
      categoriaAtual: (legacy.categoriaAtual as number | null) ?? null,
      totalCategorias: (legacy.totalCategorias as number) ?? 0,
      ultimaBusca: (legacy.ultimaBusca as string | null) ?? null,
    });
    logger.info('Legacy storage migrated', { version: STORAGE_VERSION });
    return;
  }

  await setStorage({ ...DEFAULT_STORAGE });
}

export async function getSetting<K extends keyof UserSettings>(
  key: K
): Promise<UserSettings[K] | null> {
  const result = await getStorage<{ settings: UserSettings }>(['settings']);
  return result.settings?.[key] ?? null;
}

export async function updateSettings(patch: Partial<UserSettings>): Promise<void> {
  const result = await getStorage<{ settings: UserSettings }>(['settings']);
  const current = result.settings ?? { ...DEFAULT_SETTINGS };
  await setStorage({ settings: { ...current, ...patch } });
}

export async function getStorageValues(
  keys: string[]
): Promise<Record<string, unknown>> {
  try {
    return await getStorage<Record<string, unknown>>(keys);
  } catch (err) {
    logger.error('Storage read failed', { err, keys });
    throw new StorageError('Failed to read storage', { keys, err: String(err) });
  }
}

export async function updateSearchState(
  patch: Partial<StorageSchema>
): Promise<void> {
  await setStorage({ ...patch });
}
