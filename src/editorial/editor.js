import { logger } from '../utils/logger.js';

/**
 * Camada Editorial
 *
 * Transforma grupos de notícias pontuadas em dados estruturados
 * prontos para geração de arte.
 *
 * Quando rodando via Claude Code, o Claude atua como editor:
 * ele analisa os snippets e gera headline, subtítulo, etc.
 * Este módulo fornece a estrutura e fallbacks para quando
 * o Claude não está disponível (modo offline).
 */

export class EditorialEngine {
  constructor(projectConfig) {
    this.config = projectConfig;
    this.tom = projectConfig.tom_editorial || 'informativo e direto';
    this.categorias = projectConfig.categorias_editoriais || [];
  }

  /**
   * Estrutura uma pauta pontuada em dados prontos para arte
   */
  structureNews(scoredGroup) {
    const bestItem = this.selectBestSource(scoredGroup);

    return {
      titulo_principal: this.cleanTitle(scoredGroup.tema_central),
      subtitulo: this.generateSubtitle(scoredGroup),
      resumo_curto: this.generateResume(scoredGroup),
      headline_curta: this.generateHeadline(scoredGroup),
      categoria: this.detectCategory(scoredGroup),
      tema_principal: this.detectMainTopic(scoredGroup),
      palavras_chave: this.extractKeywords(scoredGroup),
      data_publicacao: new Date().toISOString().split('T')[0],
      relevancia_score: scoredGroup.score,
      nivel_prioridade: scoredGroup.nivel_prioridade,
      quantidade_de_fontes: scoredGroup.quantidade_fontes,
      lista_de_fontes: scoredGroup.fontes.map(f => f.nome),
      url_fonte_principal: bestItem.url || scoredGroup.fontes[0]?.url || '',
      urls_fontes_secundarias: scoredGroup.fontes.slice(1).map(f => f.url),
      players_citados: this.extractPlayers(scoredGroup),
      impacto_resumido: this.generateImpactSummary(scoredGroup),
      observacoes_editoriais: '',

      // Textos prontos para a arte
      arte: {
        headline: this.generateHeadline(scoredGroup),
        subheadline: this.generateSubtitle(scoredGroup),
        linha_apoio: '',
        fonte_display: this.formatSourceDisplay(scoredGroup),
        categoria_display: this.detectCategory(scoredGroup).toUpperCase(),
      },
    };
  }

  selectBestSource(group) {
    const sorted = [...group.items].sort((a, b) => a.tier - b.tier);
    return sorted[0] || {};
  }

  cleanTitle(title) {
    if (!title) return '';
    // Remove prefixos comuns de portais
    return title
      .replace(/^(breaking|urgente|just in|alerta)[:!\s-]*/i, '')
      .trim();
  }

  generateHeadline(group) {
    // Headline curta: pegar o título mais forte e limitar
    const title = this.cleanTitle(group.tema_central);
    if (title.length <= 60) return title;
    // Cortar na última palavra inteira antes de 60 chars
    const cut = title.substring(0, 60);
    const lastSpace = cut.lastIndexOf(' ');
    return cut.substring(0, lastSpace > 30 ? lastSpace : 60);
  }

  generateSubtitle(group) {
    // Usar o snippet mais informativo
    const snippets = group.snippets || [];
    if (snippets.length === 0) return '';
    // Escolher o snippet mais curto e informativo
    const sorted = snippets
      .filter(s => s && s.length > 20)
      .sort((a, b) => a.length - b.length);
    const best = sorted[0] || snippets[0] || '';
    return best.length > 120 ? best.substring(0, 117) + '...' : best;
  }

  generateResume(group) {
    const snippets = (group.snippets || []).filter(Boolean);
    return snippets.slice(0, 3).join(' ').substring(0, 300);
  }

  detectCategory(group) {
    const text = [group.tema_central, ...(group.snippets || [])].join(' ').toLowerCase();

    const categoryMap = [
      { keywords: ['regulação', 'regulation', 'compliance', 'sec', 'cvm', 'law', 'lei'], cat: 'Regulação' },
      { keywords: ['bitcoin', 'btc', 'halving', 'mineração'], cat: 'Bitcoin' },
      { keywords: ['ethereum', 'eth', 'layer 2', 'l2'], cat: 'Ethereum' },
      { keywords: ['tokenização', 'tokenization', 'rwa', 'real world'], cat: 'Tokenização' },
      { keywords: ['stablecoin', 'usdt', 'usdc', 'tether', 'circle'], cat: 'Stablecoins' },
      { keywords: ['defi', 'dex', 'yield', 'lending'], cat: 'DeFi' },
      { keywords: ['cbdc', 'drex', 'digital currency', 'moeda digital'], cat: 'CBDC' },
      { keywords: ['etf', 'investment', 'investimento', 'fund'], cat: 'Mercado' },
      { keywords: ['bank', 'banco', 'swift', 'payment', 'pagamento'], cat: 'Infraestrutura' },
      { keywords: ['nft', 'metaverse', 'gaming'], cat: 'Web3' },
      { keywords: ['hack', 'exploit', 'security', 'segurança'], cat: 'Segurança' },
      { keywords: ['exchange', 'binance', 'coinbase', 'kraken'], cat: 'Exchanges' },
    ];

    for (const { keywords, cat } of categoryMap) {
      if (keywords.some(k => text.includes(k))) return cat;
    }
    return 'Blockchain';
  }

  detectMainTopic(group) {
    return this.cleanTitle(group.tema_central).split(/[:\-–—]/).shift().trim();
  }

  extractKeywords(group) {
    const text = [group.tema_central, ...(group.snippets || [])].join(' ').toLowerCase();
    const keywords = new Set();

    const important = [
      'bitcoin', 'ethereum', 'blockchain', 'cripto', 'crypto',
      'tokenização', 'stablecoin', 'defi', 'nft', 'web3',
      'regulação', 'etf', 'cbdc', 'drex', 'rwa',
    ];

    for (const kw of important) {
      if (text.includes(kw)) keywords.add(kw);
    }

    return [...keywords].slice(0, 8);
  }

  extractPlayers(group) {
    const text = [group.tema_central, ...(group.snippets || [])].join(' ').toLowerCase();
    const players = [
      'BlackRock', 'JPMorgan', 'Goldman Sachs', 'Fidelity', 'Visa', 'Mastercard',
      'PayPal', 'Coinbase', 'Binance', 'SEC', 'Banco Central', 'CVM',
      'Circle', 'Tether', 'Ripple', 'Stripe', 'Nubank', 'BTG', 'B3',
      'MicroStrategy', 'Tesla', 'Square', 'Block',
    ];

    return players.filter(p => text.includes(p.toLowerCase()));
  }

  generateImpactSummary(group) {
    const fontes = group.quantidade_fontes;
    const nivel = group.nivel_prioridade;
    return `Pauta com ${fontes} fonte(s), prioridade ${nivel}. Score: ${group.score}/100.`;
  }

  formatSourceDisplay(group) {
    if (group.quantidade_fontes >= 3) {
      return 'Fontes: múltiplos portais';
    }
    const names = group.fontes.slice(0, 2).map(f => f.nome);
    return `Fonte: ${names.join(', ')}`;
  }

  /**
   * Processa batch de pautas aprovadas
   */
  processApproved(approvedGroups) {
    logger.info(`Processando ${approvedGroups.length} pauta(s) aprovada(s)`);
    return approvedGroups.map(g => this.structureNews(g));
  }
}
