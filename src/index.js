import 'dotenv/config';
import { NewsSearcher } from './research/searcher.js';
import { RelevanceScorer } from './research/scorer.js';
import { EditorialEngine } from './editorial/editor.js';
import { VisualRenderer } from './visual/renderer.js';
import { loadProjectConfig } from './config/loader.js';
import { logger } from './utils/logger.js';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { DATA_DIR, ARTS_DIR } from './utils/paths.js';
import { format } from 'date-fns';

/**
 * Orquestrador principal da automação de notícias.
 *
 * PIPELINE INTEGRADO COM SKILLS:
 *
 * 1. PESQUISA (WebSearch + rss-agent-discovery + page-monitoring)
 *    → busca notícias reais em tempo real
 *
 * 2. ANÁLISE (searcher.js + scorer.js)
 *    → agrupa pautas e pontua relevância (0-100)
 *
 * 3. EDITORIAL (copywriting + headline-formulas + editor.js)
 *    → gera headlines profissionais e dados estruturados
 *
 * 4. VISUAL (ai-image-generation + social-media + renderer.js)
 *    → gera artes com IA ou canvas fallback
 *
 * 5. DISTRIBUIÇÃO (MCP Google Drive + Sheets)
 *    → upload e histórico
 *
 * ORQUESTRAÇÃO: opensquad (squad "news-daily")
 */

export class NewsAutomation {
  constructor(projectName) {
    this.projectName = projectName || process.env.ACTIVE_PROJECT || 'default';
    this.config = loadProjectConfig(this.projectName);
    this.searcher = new NewsSearcher({ maxResults: parseInt(process.env.MAX_SEARCH_RESULTS) || 50 });
    this.scorer = new RelevanceScorer();
    this.editor = new EditorialEngine(this.config);
    this.renderer = new VisualRenderer(this.config);

    this.report = {
      data: format(new Date(), 'yyyy-MM-dd'),
      hora: format(new Date(), 'HH:mm'),
      projeto: this.projectName,
      skills_usadas: [],
      total_encontradas: 0,
      total_consolidadas: 0,
      total_aprovadas: 0,
      ranking: [],
      aprovadas: [],
      artes_geradas: [],
      drive_uploads: [],
    };

    logger.info(`=== Automação iniciada | Projeto: ${this.projectName} ===`);
  }

  /**
   * ETAPA 1: Injetar resultados de busca
   * Aceita resultados de WebSearch, RSS, ou qualquer fonte
   */
  ingestSearchResults(results, source = 'websearch') {
    this.searcher.addRawResults(results);
    this.report.total_encontradas = this.searcher.getResults().length;
    this.report.skills_usadas.push(source);
    logger.info(`${results.length} resultados ingeridos via ${source}`);
  }

  /**
   * ETAPA 2: Agrupar e pontuar
   */
  analyze() {
    const groups = this.searcher.getGroupedResults();
    this.report.total_consolidadas = groups.length;
    logger.info(`${groups.length} pauta(s) consolidada(s)`);

    const ranked = this.scorer.rankGroups(groups);
    this.report.ranking = ranked.map(r => ({
      tema: r.tema_central,
      score: r.score,
      nivel: r.nivel_prioridade,
      fontes: r.quantidade_fontes,
    }));

    return ranked;
  }

  /**
   * ETAPA 3: Selecionar aprovadas
   */
  selectApproved(ranked) {
    const maxArts = parseInt(process.env.MAX_ARTS_PER_RUN) || 5;
    const approved = this.scorer.filterHighPriority(ranked, maxArts);
    this.report.total_aprovadas = approved.length;

    if (approved.length === 0) {
      logger.warn('Sem notícia forte o suficiente para geração de arte hoje.');
    }

    return approved;
  }

  /**
   * ETAPA 4: Gerar dados estruturados
   * Aplica princípios de copywriting e headline-formulas
   */
  structureNews(approved) {
    const structured = this.editor.processApproved(approved);
    this.report.aprovadas = structured;
    this.report.skills_usadas.push('editorial-engine');
    return structured;
  }

  /**
   * ETAPA 5: Gerar artes via canvas (fallback local)
   * O método preferido é ai-image-generation (chamado externamente pelo Claude)
   */
  async generateArtsLocal(structuredNews) {
    const arts = [];
    for (const news of structuredNews) {
      try {
        for (const formato of this.config.formatos_saida) {
          const result = await this.renderer.render(news, formato);
          arts.push(result);
        }
      } catch (err) {
        logger.error(`Erro ao gerar arte local: ${err.message}`);
      }
    }
    this.report.artes_geradas = arts.map(a => a.filename);
    this.report.skills_usadas.push('canvas-renderer');
    return arts;
  }

  /**
   * Registra arte gerada externamente (via ai-image-generation ou social-media skill)
   */
  registerExternalArt(filename, source = 'ai-image-generation') {
    this.report.artes_geradas.push(filename);
    if (!this.report.skills_usadas.includes(source)) {
      this.report.skills_usadas.push(source);
    }
  }

  /**
   * Registra upload no Google Drive
   */
  registerDriveUpload(fileId, fileName) {
    this.report.drive_uploads.push({ fileId, fileName });
    if (!this.report.skills_usadas.includes('google-drive')) {
      this.report.skills_usadas.push('google-drive');
    }
  }

  /**
   * ETAPA 6: Salvar relatório
   */
  saveReport() {
    mkdirSync(DATA_DIR, { recursive: true });
    const filename = `relatorio_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.json`;
    const path = join(DATA_DIR, filename);
    writeFileSync(path, JSON.stringify(this.report, null, 2), 'utf-8');
    logger.info(`Relatório salvo: ${path}`);
    return path;
  }

  /**
   * Execução completa do pipeline (modo local, sem skills externas)
   */
  async run(searchResults) {
    this.ingestSearchResults(searchResults);
    const ranked = this.analyze();
    const approved = this.selectApproved(ranked);

    if (approved.length === 0) {
      this.saveReport();
      return this.report;
    }

    const structured = this.structureNews(approved);
    await this.generateArtsLocal(structured);
    this.saveReport();

    return this.report;
  }

  /**
   * Retorna prompts para geração de imagem via ai-image-generation
   */
  generateImagePrompts(structuredNews) {
    const prompts = [];
    const cores = this.config.identidade_visual.paleta_de_cores;

    for (const news of structuredNews) {
      const prompt = [
        `Professional news card design, 1080x1080px square format.`,
        `Dark background with gradient from ${cores.fundo_principal} to ${cores.fundo_secundario}.`,
        `Accent color: ${cores.destaque}.`,
        `Category badge "${news.arte.categoria_display}" in accent color at top.`,
        `Large bold headline text: "${news.arte.headline}".`,
        `Smaller subtitle: "${news.arte.subheadline}".`,
        `Brand name "${this.config.nome_exibido_na_arte}" in top-left corner.`,
        `Clean, modern, professional design.`,
        `Technology and finance theme.`,
        `Subtle grid pattern in background.`,
        `High contrast, readable text.`,
        `No mockups, no phones, no people. Just the card design itself.`,
      ].join(' ');

      prompts.push({
        newsData: news,
        prompt,
        negative_prompt: 'blurry, low quality, mockup, phone, hands, people, watermark',
        dimensions: { width: 1080, height: 1080 },
      });
    }

    return prompts;
  }

  /**
   * Retorna dados formatados para Google Sheets (histórico)
   */
  getSheetsData() {
    return this.report.aprovadas.map(news => [
      this.report.data,
      news.arte.headline,
      news.arte.subheadline,
      news.arte.categoria_display,
      String(news.relevancia_score),
      String(news.quantidade_de_fontes),
      news.lista_de_fontes.join(', '),
      news.url_fonte_principal,
      news.palavras_chave.join(', '),
      news.impacto_resumido,
    ]);
  }

  /**
   * Retorna o relatório formatado para exibição
   */
  formatReport() {
    const r = this.report;
    const lines = [
      ``,
      `${'='.repeat(60)}`,
      `MONITORAMENTO DO DIA — ${r.data} ${r.hora}`,
      `Projeto: ${r.projeto}`,
      `Skills: ${r.skills_usadas.join(', ') || 'nenhuma'}`,
      `${'='.repeat(60)}`,
      ``,
      `Total de notícias encontradas: ${r.total_encontradas}`,
      `Total de pautas consolidadas: ${r.total_consolidadas}`,
      `Total de notícias aprovadas: ${r.total_aprovadas}`,
      ``,
      `--- RANKING DAS PAUTAS ---`,
    ];

    for (const item of r.ranking) {
      lines.push(`  [${item.nivel.toUpperCase()}] (${item.score}) ${item.tema} — ${item.fontes} fonte(s)`);
    }

    if (r.aprovadas.length > 0) {
      lines.push(``, `--- NOTÍCIAS APROVADAS ---`);
      for (const news of r.aprovadas) {
        lines.push(
          ``,
          `  HEADLINE: ${news.arte.headline}`,
          `  Subtítulo: ${news.arte.subheadline}`,
          `  Categoria: ${news.arte.categoria_display}`,
          `  Fontes: ${news.quantidade_de_fontes}`,
          `  Score: ${news.relevancia_score}`,
          `  Fonte display: ${news.arte.fonte_display}`,
        );
      }
    }

    if (r.artes_geradas.length > 0) {
      lines.push(``, `--- ARTES GERADAS ---`);
      for (const art of r.artes_geradas) {
        lines.push(`  ${art}`);
      }
    }

    if (r.drive_uploads.length > 0) {
      lines.push(``, `--- UPLOADS GOOGLE DRIVE ---`);
      for (const upload of r.drive_uploads) {
        lines.push(`  ${upload.fileName} (ID: ${upload.fileId})`);
      }
    }

    lines.push(``, `${'='.repeat(60)}`);
    return lines.join('\n');
  }
}

// --- CLI ---
const args = process.argv.slice(2);

if (args.includes('--list-projects')) {
  import('./config/loader.js').then(({ listProjects }) => {
    console.log('Projetos disponíveis:', listProjects());
  });
} else if (args.includes('--help')) {
  console.log(`
Noticias Automation — Pipeline de notícias cripto/blockchain

Uso via Claude Code:
  "Roda a automação diária de notícias"
  "Busca notícias de hoje sobre cripto"
  "Gera artes para as notícias do dia"

Skills integradas:
  - WebSearch → pesquisa de notícias
  - rss-agent-discovery → descoberta de feeds RSS
  - copywriting → headlines profissionais
  - headline-formulas → fórmulas de headline
  - ai-image-generation → artes com IA (FLUX/Gemini)
  - social-media → formatação para redes sociais
  - MCP Google Drive → upload e histórico
  - opensquad → orquestração multi-agent

Comandos:
  node src/index.js --help           Este help
  node src/index.js --list-projects  Listar projetos
`);
}

export default NewsAutomation;
