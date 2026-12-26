# Brasil Bancos (`angular-brasil-bancos`)

Diretório de **bancos brasileiros** feito em **Angular 22**, com interface em português e dados da [BrasilAPI](https://brasilapi.com.br/). Consulte códigos COMPE e ISPB, acompanhe os indicadores Selic, CDI e IPCA, busque instantaneamente, copie códigos e salve bancos favoritos.

![Captura de tela do Brasil Bancos com indicadores, lista de bancos e detalhes do Banco do Brasil](docs/screenshot.png)

## Funcionalidades

- **Indicadores econômicos** Selic, CDI e IPCA em cartões no topo, com descrição de cada um.
- **Diretório completo** de instituições (mais de 470) com logo, nome, sede, código COMPE e ISPB.
- **Busca instantânea** por nome (sem diferenciar acentos), código COMPE ou ISPB, com buscas rápidas dos bancos mais conhecidos.
- **Filtros** por bancos com código COMPE, sem código COMPE e favoritos, e **ordenação** por código ou nome (A–Z).
- **Detalhes do banco** com código COMPE, ISPB, sede e participação na COMPE.
- **Cópia** do código COMPE ou do ISPB com um clique, com confirmação visual.
- **Favoritos** salvos no `localStorage`, listados no painel de detalhes.
- **Paginação incremental** com *Mostrar mais*.
- **Estados de interface**: carregamento, erro com *Tentar novamente* (bancos e indicadores independentes), lista vazia e nenhum resultado.
- **Responsivo e acessível**: layout adaptável, `aria-pressed`, `aria-live` e rótulos para leitores de tela.

## APIs públicas consumidas (sem chave de API)

- `GET https://brasilapi.com.br/api/banks/v1`
- `GET https://brasilapi.com.br/api/taxas/v1`

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rota com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`) com cache via `shareReplay`
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos de bancos e indicadores
├── pages/banks-page/        # Página principal (indicadores, busca, lista, detalhes)
├── services/                # BrasilApiService (HTTP), FavoritesService (localStorage), ClipboardService
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Mapeamento, busca, ordenação e formatação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
