<p align="center">
  <img src="assets/logo.png" alt="Achadinhos Mercado Livre" width="128" />
</p>

<h1 align="center">Achadinhos Mercado Livre</h1>

<p align="center">
  Extensão de navegador que encontra promoções automaticamente nas categorias do Mercado Livre.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-blue?logo=googlechrome&logoColor=white" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License" />
  <img src="https://img.shields.io/badge/Chrome-109%2B-4285F4?logo=googlechrome&logoColor=white" alt="Chrome 109+" />
  <img src="https://img.shields.io/badge/tests-vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>

---

## Visão geral

O **Achadinhos Mercado Livre** é uma extensão para Chrome (e navegadores compatíveis com Manifest V3) que monitora **20 categorias** do Mercado Livre com filtro de desconto, extrai produtos em promoção e exibe tudo em um popup organizado.

A extensão roda em segundo plano: busca as categorias, salva os resultados localmente e atualiza automaticamente a cada **30 minutos** — sem precisar manter uma aba do Mercado Livre aberta.

```mermaid
flowchart LR
    A[Service Worker] -->|fetch HTML| B[Mercado Livre]
    A -->|parse| C[Offscreen Document]
    C -->|produtos| D[chrome.storage]
    D -->|exibe| E[Popup]
    A -->|alarme 30min| A
```

---

## Funcionalidades

- **Busca automática** em 20 categorias do Mercado Livre com desconto
- **Detecção de promoções** — identifica preço anterior, preço atual e percentual de desconto
- **Deduplicação** de produtos por link
- **Popup interativo** com lista de achadinhos, contador e barra de progresso
- **Badge no ícone** com a quantidade de promoções encontradas
- **Atualização periódica** via alarme a cada 30 minutos
- **Content script** para scraping em tempo real nas páginas do Mercado Livre
- **Suporte a SPA** — detecta navegação sem reload completo
- **Arquitetura MV3** com TypeScript, mensagens tipadas e testes unitários

---

## Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- Google Chrome 109+ (necessário para a API Offscreen)

### Instalação para desenvolvimento

```bash
# Clone o repositório
git clone https://github.com/LeviMaycon/achadinhos-mercadolivre.git
cd achadinhos-mercadolivre

# Instale as dependências
npm install

# Compile a extensão
npm run build
```

### Carregar no Chrome

1. Abra `chrome://extensions`
2. Ative o **Modo do desenvolvedor** (canto superior direito)
3. Clique em **Carregar sem compactação**
4. Selecione a pasta **`dist/`** do projeto

> **Importante:** carregue a pasta `dist/`, não a raiz do repositório.

---

## Como usar

1. Após instalar, a extensão inicia a busca automaticamente
2. Clique no ícone da extensão para abrir o **popup**
3. Veja a lista de produtos em promoção com preço, desconto e link direto
4. Use o botão **"Buscar agora"** para forçar uma nova busca
5. O badge no ícone mostra quantas promoções foram encontradas

| Estado | Badge | Significado |
|---|---|---|
| Buscando | `...` (cinza) | Varredura em andamento |
| Concluído | `42` (vermelho) | 42 promoções encontradas |
| Erro | `!` (vermelho) | Falha na busca |

---

## Estrutura do projeto

```
achadinhos-mercadolivre/
├── src/
│   ├── background/          # Service worker — orquestra buscas e alarmes
│   ├── content-scripts/     # Scripts injetados nas páginas do Mercado Livre
│   ├── offscreen/           # Documento oculto para parsing HTML (DOMParser)
│   ├── popup/               # Interface do popup da extensão
│   └── shared/              # Tipos, utilitários, parser e constantes
├── tests/
│   ├── unit/                # Testes unitários (Vitest)
│   └── fixtures/            # HTML de exemplo para testes
├── scripts/                 # Scripts de build (Vite)
├── assets/                  # Ícones da extensão
├── dist/                    # Saída compilada (gerada pelo build)
├── manifest.dist.json       # Manifest MV3 (copiado para dist/)
├── package.json
├── tsconfig.json
└── README.md
```

### Componentes principais

| Componente | Responsabilidade |
|---|---|
| `search-coordinator.ts` | Busca HTML das categorias e coordena o parsing |
| `offscreen-manager.ts` | Cria documento offscreen e delega parsing via DOM |
| `product-parser.ts` | Extrai produtos em promoção do HTML |
| `popup.ts` | Renderiza resultados com DOM seguro |
| `alarm-handler.ts` | Agenda buscas automáticas a cada 30 minutos |

---

## Desenvolvimento

### Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run build` | Compila TypeScript e gera `dist/` |
| `npm run dev` | Build em modo watch |
| `npm test` | Executa testes unitários |
| `npm run lint` | Verifica código com ESLint |
| `npm run typecheck` | Verifica tipos sem emitir arquivos |

### Fluxo de trabalho

```bash
# 1. Faça suas alterações em src/
# 2. Valide
npm run lint && npm test && npm run build

# 3. Recarregue a extensão em chrome://extensions
# 4. Teste o popup e verifique logs do service worker
```

### Permissões

| Permissão | Motivo |
|---|---|
| `storage` | Salvar resultados e estado da busca |
| `alarms` | Busca automática periódica |
| `offscreen` | Parsing HTML com DOMParser |
| `tabs` / `scripting` | Comunicação com content scripts |
| `host_permissions` | Fetch nas páginas do Mercado Livre |

---

## Contribuição

Contribuições são bem-vindas! Consulte [CONTRIBUTING.md](CONTRIBUTING.md) para:

- Padrão de **Conventional Commits**
- Fluxo de fork → branch → PR
- Checklist de validação antes do envio

```bash
git checkout -b feat/minha-feature
# ... alterações ...
git commit -m "feat: descrição clara da mudança"
```

---

## Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

---

<p align="center">
  Feito com foco em simplicidade, performance e código aberto.
</p>
