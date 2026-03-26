/**
 * ORQUESTRADOR REFATORADO
 *
 * Integra skills instaladas e ferramentas MCP no pipeline de notícias.
 *
 * MAPA DE INTEGRAÇÃO:
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │                        CAMADA 1 — PESQUISA                         │
 * │                                                                      │
 * │  WebSearch ──→ busca real de notícias por queries                   │
 * │  rss-agent-discovery ──→ descobre feeds RSS dos portais cripto      │
 * │  page-monitoring ──→ monitora portais por mudanças (breaking news)  │
 * │  tech-news-digest ──→ 151 fontes pré-configuradas (RSS/Twitter)    │
 * │                                                                      │
 * │  Resultado: lista bruta de notícias com fonte, título, snippet      │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │                        SCORING + AGRUPAMENTO                        │
 * │                                                                      │
 * │  scorer.js ──→ pontua cada grupo (7 critérios, 0-100)              │
 * │  searcher.js ──→ agrupa pautas por similaridade                    │
 * │                                                                      │
 * │  Resultado: pautas rankeadas com score e nível de prioridade       │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │                        CAMADA 2 — EDITORIAL                         │
 * │                                                                      │
 * │  copywriting skill ──→ princípios de copy profissional             │
 * │  headline-formulas skill ──→ fórmulas de headlines que convertem   │
 * │  editor.js ──→ estrutura dados + gera textos para arte             │
 * │                                                                      │
 * │  Resultado: dados estruturados com headline, subtítulo, categoria   │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │                        CAMADA 3 — VISUAL                            │
 * │                                                                      │
 * │  ai-image-generation skill ──→ gera artes com FLUX/Gemini          │
 * │  social-media skill ──→ formata para cada rede social              │
 * │  renderer.js ──→ fallback local via canvas                         │
 * │                                                                      │
 * │  Resultado: arte final em PNG (1080x1080, story, 4:5)             │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │                     CAMADA 4 — DISTRIBUIÇÃO                         │
 * │                                                                      │
 * │  MCP Google Drive ──→ upload de artes e relatórios                 │
 * │  MCP Google Sheets ──→ planilha de histórico de notícias           │
 * │  MCP Google Slides ──→ templates visuais configuráveis             │
 * │                                                                      │
 * │  Resultado: artes no Drive, histórico atualizado                    │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ORQUESTRAÇÃO:
 *  opensquad ──→ squad "news-daily" com agents especializados
 *  schedule skill ──→ execução diária automática
 *
 * COMO FUNCIONA:
 *  Este arquivo é o guia de referência para o Claude Code.
 *  Quando o usuário pede "roda a automação diária", o Claude segue
 *  este fluxo usando as tools e skills disponíveis.
 */

export const PIPELINE_STEPS = {
  // PASSO 1: Pesquisa de notícias
  research: {
    description: 'Buscar notícias em múltiplas fontes',
    tools: [
      {
        name: 'WebSearch',
        role: 'Busca principal de notícias',
        queries: 'Usar queries de src/research/sources.js',
        usage: 'Executar WebSearch para cada query prioritária',
      },
      {
        name: 'rss-agent-discovery',
        role: 'Descobrir feeds RSS dos portais',
        usage: 'npx -y rss-agent-discovery <urls dos portais>',
        when: 'Na primeira execução ou quando adicionar nova fonte',
      },
      {
        name: 'WebFetch',
        role: 'Extrair conteúdo detalhado de notícias específicas',
        usage: 'WebFetch na URL da notícia para extrair texto completo',
        when: 'Quando o snippet não é suficiente para avaliar a pauta',
      },
    ],
  },

  // PASSO 2: Análise e scoring
  analysis: {
    description: 'Agrupar pautas e pontuar relevância',
    tools: [
      {
        name: 'NewsSearcher (local)',
        role: 'Agrupamento por similaridade',
        file: 'src/research/searcher.js',
      },
      {
        name: 'RelevanceScorer (local)',
        role: 'Pontuação de 0-100 com 7 critérios',
        file: 'src/research/scorer.js',
      },
    ],
  },

  // PASSO 3: Curadoria editorial
  editorial: {
    description: 'Gerar textos profissionais para as artes',
    tools: [
      {
        name: 'copywriting skill',
        role: 'Aplicar princípios de copy profissional',
        usage: 'Usar ao gerar headlines e subtítulos — clareza > criatividade, benefícios > features',
      },
      {
        name: 'headline-formulas skill',
        role: 'Aplicar fórmulas de headline comprovadas',
        usage: 'Usar fórmulas como "X sem Y", "O Z para W", "Nunca mais X"',
      },
      {
        name: 'EditorialEngine (local)',
        role: 'Estruturar dados + categorizar + extrair keywords',
        file: 'src/editorial/editor.js',
      },
    ],
  },

  // PASSO 4: Geração visual
  visual: {
    description: 'Gerar artes prontas para publicação',
    tools: [
      {
        name: 'ai-image-generation skill',
        role: 'Gerar arte profissional via FLUX/Gemini',
        usage: 'Usar inference.sh ou API para gerar imagem a partir de prompt descritivo',
        priority: 'primary',
      },
      {
        name: 'social-media skill',
        role: 'Formatar posts + imagens para LinkedIn/Twitter',
        usage: 'Usar generate_social_image para dimensões corretas',
        priority: 'complementary',
      },
      {
        name: 'VisualRenderer (local)',
        role: 'Fallback: gerar arte via canvas programático',
        file: 'src/visual/renderer.js',
        priority: 'fallback',
      },
    ],
  },

  // PASSO 5: Distribuição
  distribution: {
    description: 'Salvar e compartilhar resultados',
    tools: [
      {
        name: 'MCP Google Drive - uploadFile',
        role: 'Upload das artes para o Drive',
        usage: 'mcp__gdrive__uploadFile com arte gerada',
      },
      {
        name: 'MCP Google Sheets - appendSpreadsheetRows',
        role: 'Registrar notícia no histórico',
        usage: 'mcp__gdrive__appendSpreadsheetRows com dados estruturados',
      },
      {
        name: 'MCP Google Drive - createFolder',
        role: 'Criar pasta do dia no Drive',
        usage: 'mcp__gdrive__createFolder para organizar por data',
      },
    ],
  },
};

export const ORCHESTRATION = {
  opensquad: {
    role: 'Orquestrar o pipeline completo com agents especializados',
    squad_name: 'news-daily',
    agents: [
      { name: 'Pesquisador', role: 'Busca e coleta de notícias' },
      { name: 'Editor', role: 'Curadoria editorial e textos' },
      { name: 'Designer', role: 'Geração visual das artes' },
      { name: 'Distribuidor', role: 'Upload e organização no Drive' },
    ],
  },
  schedule: {
    role: 'Execução diária automática',
    cron: '0 8 * * *', // 8h da manhã, todos os dias
    trigger: 'Rodar pipeline completo',
  },
};
