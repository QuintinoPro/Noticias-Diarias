import { SEARCH_QUERIES, getSourceTier } from './sources.js';
import { logger } from '../utils/logger.js';

/**
 * Módulo de pesquisa de notícias.
 *
 * Este módulo é projetado para ser chamado pelo Claude Code (via WebSearch tool)
 * ou por APIs de busca configuráveis. O fluxo principal usa o Claude como orquestrador
 * que executa as buscas e alimenta os resultados aqui para processamento.
 */

export class NewsSearcher {
  constructor(config = {}) {
    this.maxResults = config.maxResults || 50;
    this.queries = config.customQueries || SEARCH_QUERIES;
    this.rawResults = [];
  }

  /**
   * Adiciona resultados brutos de busca (vindos do WebSearch ou API)
   */
  addRawResults(results) {
    for (const result of results) {
      const tier = getSourceTier(result.url || '');
      if (tier === -1) {
        logger.debug(`Fonte bloqueada: ${result.url}`);
        continue;
      }

      this.rawResults.push({
        titulo: result.title || '',
        url: result.url || '',
        snippet: result.snippet || result.description || '',
        fonte: result.source || extractDomainFromUrl(result.url),
        tier,
        data_encontrada: new Date().toISOString(),
        query_origem: result.query || '',
      });
    }
    logger.info(`Total de resultados brutos: ${this.rawResults.length}`);
  }

  /**
   * Agrupa notícias sobre o mesmo tema
   */
  groupByTopic() {
    const groups = [];

    for (const item of this.rawResults) {
      const matched = groups.find(g => this.isSameTopic(g.items[0], item));
      if (matched) {
        matched.items.push(item);
      } else {
        groups.push({
          tema_central: item.titulo,
          items: [item],
        });
      }
    }

    // Enriquecer cada grupo
    return groups.map(g => ({
      tema_central: g.items[0].titulo,
      quantidade_fontes: g.items.length,
      fontes: g.items.map(i => ({ nome: i.fonte, url: i.url, tier: i.tier })),
      melhor_tier: Math.min(...g.items.map(i => i.tier)),
      snippets: g.items.map(i => i.snippet),
      items: g.items,
    }));
  }

  /**
   * Verifica se dois resultados falam do mesmo tema (heurística simples)
   * Em produção, isso seria feito via embeddings ou Claude
   */
  isSameTopic(a, b) {
    const textA = `${a.titulo} ${a.snippet || ''}`;
    const textB = `${b.titulo} ${b.snippet || ''}`;
    const wordsA = this.extractKeywords(textA);
    const wordsB = this.extractKeywords(textB);
    if (wordsA.length === 0 || wordsB.length === 0) return false;

    const setB = new Set(wordsB);
    const intersection = wordsA.filter(w => setB.has(w));

    // Jaccard similarity
    const union = new Set([...wordsA, ...wordsB]);
    const jaccard = intersection.length / union.size;

    // Also check overlap ratio against the smaller set
    const overlapRatio = intersection.length / Math.min(wordsA.length, wordsB.length);

    // Match if either metric passes threshold
    return jaccard > 0.2 || overlapRatio > 0.45;
  }

  extractKeywords(text) {
    if (!text) return [];
    const stopwords = new Set([
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'and', 'or', 'but', 'not', 'as', 'by', 'from', 'that', 'this',
      'it', 'its', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'um', 'uma',
      'para', 'com', 'por', 'que', 'se', 'o', 'e', 'é', 'os', 'as',
    ]);
    return text
      .toLowerCase()
      .replace(/[^a-záàâãéèêíïóôõöúçñ0-9\s]/gi, '')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopwords.has(w));
  }

  getResults() {
    return this.rawResults;
  }

  getGroupedResults() {
    return this.groupByTopic();
  }
}

function extractDomainFromUrl(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return 'unknown';
  }
}
