import type { ProductData } from './domain';

export type SearchStatus = 'buscando' | 'concluido' | 'idle';

export interface UserSettings {
  enabled: boolean;
  searchIntervalMinutes: number;
}

export interface StorageSchema {
  storageVersion: number;
  settings: UserSettings;
  status: SearchStatus;
  resultados: ProductData[];
  total: number;
  categoriaAtual: number | null;
  totalCategorias: number;
  ultimaBusca: string | null;
}

export type StorageKey = keyof StorageSchema;
