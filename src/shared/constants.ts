export const STORAGE_VERSION = 1;

export const ALARM_SEARCH = 'buscaAutomatica' as const;

export const SEARCH_INTERVAL_MINUTES = 30;

export const CATEGORY_FETCH_DELAY_MS = 800;

export const MUTATION_DEBOUNCE_MS = 200;

export const MERCADO_LIVRE_ORIGIN = 'https://www.mercadolivre.com.br';

export const CATEGORY_URLS: readonly string[] = [
  'https://www.mercadolivre.com.br/ofertas',
  'https://lista.mercadolivre.com.br/celulares-telefones/_Discount_1',
  'https://lista.mercadolivre.com.br/celulares-telefones/acessorios-celulares/_Discount_1',
  'https://lista.mercadolivre.com.br/informatica/_Discount_1',
  'https://lista.mercadolivre.com.br/informatica/componentes-pc/_Discount_1',
  'https://lista.mercadolivre.com.br/informatica/pc-mesa/computadores/_Discount_1',
  'https://lista.mercadolivre.com.br/eletronicos-audio-video/audio/fones-ouvido/_Discount_1',
  'https://lista.mercadolivre.com.br/eletronicos-audio-video/audio/_Discount_1',
  'https://lista.mercadolivre.com.br/games/video-games/_Discount_1',
  'https://lista.mercadolivre.com.br/casa-moveis-decoracao/_Discount_1',
  'https://lista.mercadolivre.com.br/eletrodomesticos/_Discount_1',
  'https://lista.mercadolivre.com.br/esportes-fitness/_Discount_1',
  'https://lista.mercadolivre.com.br/ferramentas/_Discount_1',
  'https://lista.mercadolivre.com.br/animais/_Discount_1',
  'https://lista.mercadolivre.com.br/saude/_Discount_1',
  'https://lista.mercadolivre.com.br/acessorios-veiculos/_Discount_1',
  'https://lista.mercadolivre.com.br/beleza-cuidado-pessoal/_Discount_1',
  'https://lista.mercadolivre.com.br/calcados-roupas-bolsas/_Discount_1',
  'https://lista.mercadolivre.com.br/bebes/_Discount_1',
  'https://lista.mercadolivre.com.br/brinquedos-hobbies/_Discount_1',
];

export const DEFAULT_SETTINGS = {
  enabled: true,
  searchIntervalMinutes: SEARCH_INTERVAL_MINUTES,
} as const;

export const SESSION_IS_SEARCHING_KEY = 'isSearching';
