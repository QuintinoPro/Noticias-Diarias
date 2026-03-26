# Noticias Automation — Guia de Execução

Este projeto é uma automação de monitoramento de notícias cripto/blockchain com geração de artes visuais.

## Como executar a automação diária

Quando o usuário pedir para rodar a automação, seguir estas etapas na ordem:

### ETAPA 1 — Pesquisa de notícias (WebSearch)

Executar buscas usando WebSearch com as queries abaixo (escolher as 8-10 mais relevantes do dia):

```
blockchain news today 2026
bitcoin latest news today
ethereum news today
crypto regulation news 2026
tokenization real world assets RWA news
stablecoin news today
CBDC Drex Brasil news
institutional crypto investment news
DeFi news today
Web3 enterprise adoption news
crypto ETF news today
criptomoedas regulação Brasil
tokenização ativos Brasil
```

Para cada resultado relevante, coletar: title, url, snippet, source.

### ETAPA 2 — Processamento (Node.js local)

Alimentar os resultados no pipeline:

```bash
cd e:/CLAUDE/NOTICIAS
node -e "
import NewsAutomation from './src/index.js';
const automation = new NewsAutomation('default');
const results = JSON.parse(process.argv[1]);
automation.ingestSearchResults(results);
const ranked = automation.analyze();
const approved = automation.selectApproved(ranked);
const structured = automation.structureNews(approved);
console.log(JSON.stringify({ ranked: automation.report.ranking, approved: structured }, null, 2));
" '[...resultados aqui...]'
```

Ou executar via `src/run-daily.js` com os resultados em stdin.

### ETAPA 3 — Curadoria editorial

Para cada notícia aprovada, usar princípios das skills:

**copywriting**: Headlines claras > criativas. Benefícios > features. Sem jargão desnecessário.
**headline-formulas**: Usar fórmulas como:
  - "[Entidade] [ação] [resultado específico]"
  - "[Tema]: [o que aconteceu e por que importa]"
  - "[Número/dado] [consequência]"

O Claude pode reescrever as headlines geradas automaticamente pelo editor.js aplicando esses princípios.

### ETAPA 4 — Geração visual

**Opção A (preferida): ai-image-generation via inference.sh**
O método `generateImagePrompts()` do NewsAutomation retorna prompts prontos.
Invocar via CLI:

```bash
infsh app run falai/flux-dev-lora --input '{"prompt": "<prompt da notícia>", "image_size": "square_hd"}'
```

Ou para Gemini:
```bash
infsh app run google/gemini-3-pro-image-preview --input '{"prompt": "<prompt>"}'
```

**Opção B: social-media skill**
Usar `generate_social_image` para imagens otimizadas por plataforma (LinkedIn, Twitter).

**Opção C (fallback): canvas local**
Executar `automation.generateArtsLocal(structured)` para gerar via @napi-rs/canvas.
Não requer API externa — sempre funciona.

### ETAPA 5 — Distribuição (Google Drive)

Usar ferramentas MCP do Google Drive:

1. `mcp__gdrive__createFolder` — criar pasta do dia
2. `mcp__gdrive__uploadFile` — upload das artes
3. `mcp__gdrive__appendSpreadsheetRows` — registrar no histórico

### ETAPA 6 — Relatório

Chamar `automation.saveReport()` e `automation.formatReport()` para salvar e exibir.

## Estrutura do projeto

```
src/
├── index.js              ← Orquestrador principal
├── orchestrator.js       ← Mapa de integração com skills
├── run-daily.js          ← Script de execução via stdin
├── research/
│   ├── searcher.js       ← Agrupamento por similaridade
│   ├── scorer.js         ← Scoring 0-100 (7 critérios)
│   ├── sources.js        ← Queries e fontes classificadas
│   └── rss-discovery.js  ← Descoberta de RSS via skill
├── editorial/
│   └── editor.js         ← Estruturação editorial
├── visual/
│   └── renderer.js       ← Geração de arte (canvas fallback)
├── config/
│   ├── loader.js         ← Config white label
│   └── schema.js         ← Schemas de validação
└── utils/
    ├── paths.js          ← Caminhos do projeto
    └── logger.js         ← Logger
```

## Skills integradas

| Skill | Etapa | Uso |
|-------|-------|-----|
| WebSearch | Pesquisa | Busca principal de notícias |
| rss-agent-discovery | Pesquisa | Descobre feeds RSS dos portais |
| page-monitoring | Pesquisa | Monitora portais por mudanças |
| copywriting | Editorial | Princípios de copy profissional |
| headline-formulas | Editorial | Fórmulas de headlines |
| ai-image-generation | Visual | Gera artes com FLUX/Gemini |
| social-media | Visual | Formata para redes sociais |
| MCP Google Drive | Distribuição | Upload e histórico |
| MCP Google Sheets | Distribuição | Planilha de histórico |
| opensquad | Orquestração | Squad "news-daily" |

## White label

Cada projeto fica em `projects/[nome]/config.json`. Trocar projeto = trocar a pasta.
O projeto ativo é definido em `.env` (ACTIVE_PROJECT) ou passado como argumento.
