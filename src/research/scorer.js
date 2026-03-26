import { logger } from '../utils/logger.js';

/**
 * Sistema de scoring de relevância para notícias.
 *
 * Pontuação de 0 a 100:
 * - 80-100: Alta prioridade (gerar arte)
 * - 50-79:  Média prioridade (considerar)
 * - 0-49:   Baixa prioridade (descartar)
 */

const WEIGHTS = {
  recorrencia: 25,        // até 25 pontos - quantas fontes cobriram
  impacto_mercado: 20,    // até 20 pontos - impacto potencial
  relevancia_tematica: 15, // até 15 pontos - alinhamento com temas prioritários
  autoridade_fontes: 15,   // até 15 pontos - qualidade das fontes
  atualidade: 10,          // até 10 pontos - quão recente
  potencial_editorial: 10, // até 10 pontos - qualidade para arte
  sinal_institucional: 5,  // até 5 pontos - envolvimento de players grandes
};

const TEMAS_PRIORITARIOS = [
  'tokenização', 'tokenization', 'rwa', 'real world asset',
  'stablecoin', 'cbdc', 'drex',
  'regulação', 'regulation', 'compliance',
  'etf', 'institucional', 'institutional',
  'bitcoin', 'ethereum', 'blockchain',
  'defi', 'web3', 'pagamento', 'payment',
  'banco', 'bank', 'custody', 'custódia',
  'fintech',
];

const PLAYERS_INSTITUCIONAIS = [
  'blackrock', 'jpmorgan', 'goldman sachs', 'fidelity', 'visa', 'mastercard',
  'paypal', 'stripe', 'coinbase', 'binance', 'sec', 'fed', 'ecb', 'bcb',
  'banco central', 'cvm', 'swift', 'circle', 'tether', 'ripple',
  'microsoft', 'google', 'amazon', 'meta', 'apple', 'world bank',
  'imf', 'bis', 'itaú', 'bradesco', 'nubank', 'btg', 'b3',
];

export class RelevanceScorer {
  constructor(config = {}) {
    this.weights = { ...WEIGHTS, ...config.weights };
  }

  /**
   * Pontua um grupo de notícias consolidadas
   */
  scoreGroup(group) {
    const scores = {
      recorrencia: this.scoreRecorrencia(group),
      impacto_mercado: this.scoreImpactoMercado(group),
      relevancia_tematica: this.scoreRelevancia(group),
      autoridade_fontes: this.scoreAutoridade(group),
      atualidade: this.scoreAtualidade(group),
      potencial_editorial: this.scorePotencialEditorial(group),
      sinal_institucional: this.scoreSinalInstitucional(group),
    };

    const total = Object.entries(scores).reduce((sum, [key, val]) => {
      return sum + (val * this.weights[key]);
    }, 0);

    const finalScore = Math.round(total * 100) / 100;

    let nivel;
    if (finalScore >= 70) nivel = 'alta';
    else if (finalScore >= 45) nivel = 'media';
    else nivel = 'baixa';

    return {
      score: finalScore,
      nivel_prioridade: nivel,
      detalhes: scores,
    };
  }

  // --- Critérios individuais (retornam 0 a 1) ---

  scoreRecorrencia(group) {
    const fontes = group.quantidade_fontes || 1;
    if (fontes >= 6) return 1.0;
    if (fontes >= 4) return 0.85;
    if (fontes >= 3) return 0.65;
    if (fontes >= 2) return 0.4;
    return 0.15;
  }

  scoreImpactoMercado(group) {
    const text = this.getFullText(group).toLowerCase();
    let score = 0;

    const highImpactTerms = [
      'billion', 'bilhão', 'trillion', 'trilhão',
      'acquisition', 'aquisição', 'merger', 'fusão',
      'ban', 'proibição', 'approval', 'aprovação',
      'launch', 'lançamento', 'partnership', 'parceria',
      'hack', 'exploit', 'breach', 'collapse',
      'record', 'recorde', 'all-time', 'ath',
      'regulation', 'regulamentação', 'law', 'lei',
    ];

    const matches = highImpactTerms.filter(term => text.includes(term));
    score = Math.min(matches.length / 3, 1);

    return score;
  }

  scoreRelevancia(group) {
    const text = this.getFullText(group).toLowerCase();
    const matches = TEMAS_PRIORITARIOS.filter(t => text.includes(t));
    return Math.min(matches.length / 4, 1);
  }

  scoreAutoridade(group) {
    const melhorTier = group.melhor_tier || 4;
    if (melhorTier === 1) return 1.0;
    if (melhorTier === 2) return 0.75;
    if (melhorTier === 3) return 0.5;
    return 0.2;
  }

  scoreAtualidade(group) {
    // Se temos data, calcular; senão, assumir que é recente (veio de busca diária)
    return 0.8;
  }

  scorePotencialEditorial(group) {
    const titulo = group.tema_central || '';
    // Headlines curtas e claras pontuam mais
    if (titulo.length > 10 && titulo.length < 80) return 0.8;
    if (titulo.length >= 80) return 0.5;
    return 0.3;
  }

  scoreSinalInstitucional(group) {
    const text = this.getFullText(group).toLowerCase();
    const matches = PLAYERS_INSTITUCIONAIS.filter(p => text.includes(p));
    return Math.min(matches.length / 2, 1);
  }

  // --- Utils ---

  getFullText(group) {
    const parts = [
      group.tema_central || '',
      ...(group.snippets || []),
    ];
    return parts.join(' ');
  }

  /**
   * Pontua e rankeia uma lista de grupos
   */
  rankGroups(groups) {
    const scored = groups.map(g => ({
      ...g,
      ...this.scoreGroup(g),
    }));

    scored.sort((a, b) => b.score - a.score);

    logger.info(`Ranking: ${scored.length} pautas pontuadas`);
    scored.forEach((s, i) => {
      logger.debug(`#${i + 1} [${s.nivel_prioridade}] (${s.score}) ${s.tema_central}`);
    });

    return scored;
  }

  /**
   * Filtra apenas alta prioridade
   */
  filterHighPriority(rankedGroups, maxArts = 5) {
    return rankedGroups
      .filter(g => g.nivel_prioridade === 'alta')
      .slice(0, maxArts);
  }
}
