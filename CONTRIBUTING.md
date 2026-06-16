# Contribuindo

Obrigado por considerar contribuir com o **Achadinhos Mercado Livre**!

## Como contribuir

1. Faça um fork do repositório
2. Crie uma branch a partir de `main`:
   ```bash
   git checkout -b feat/minha-melhoria
   ```
3. Instale as dependências e valide suas alterações:
   ```bash
   npm install
   npm run lint
   npm test
   npm run build
   ```
4. Commit suas mudanças usando [Conventional Commits](https://www.conventionalcommits.org/):
   ```bash
   git commit -m "feat: adiciona filtro por faixa de preço"
   ```
5. Abra um Pull Request descrevendo o problema e a solução

## Padrão de commits

| Tipo | Uso |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `docs` | Documentação |
| `test` | Testes |
| `refactor` | Refatoração sem mudança de comportamento |
| `chore` | Build, CI, dependências |
| `perf` | Melhoria de performance |

Exemplos:

```
feat: adiciona busca manual por categoria
fix: corrige parsing de preço com centavos
docs: atualiza instruções de instalação
test: cobre deduplicação por link
```

## Código

- TypeScript com `strict` mode
- Sem `any` sem justificativa
- Reutilize utilitários em `src/shared/`
- Rode `npm run lint` antes de abrir o PR

## Reportar bugs

Abra uma issue incluindo:

- Navegador e versão
- Passos para reproduzir
- Comportamento esperado vs. obtido
- Logs do service worker (se aplicável)
