// Definição das fontes de pesquisa e queries por tema

export const SEARCH_QUERIES = [
  // Temas primários
  'blockchain news today',
  'bitcoin latest news',
  'ethereum news today',
  'crypto regulation news',
  'tokenization real world assets RWA',
  'stablecoin news',
  'CBDC digital currency news',
  'Drex Brasil banco central',
  'DeFi institutional news',
  'Web3 enterprise adoption',

  // Temas institucionais
  'banks blockchain adoption',
  'institutional crypto investment',
  'crypto ETF news',
  'digital asset custody news',
  'crypto compliance regulation',

  // Temas tecnológicos
  'blockchain infrastructure news',
  'on-chain payments news',
  'crypto exchange news today',
  'fintech blockchain integration',

  // Brasil específico
  'criptomoedas regulação Brasil',
  'tokenização ativos Brasil',
  'blockchain mercado financeiro Brasil',
];

export const TRUSTED_SOURCES = {
  tier1: [
    // Grandes portais internacionais
    'coindesk.com',
    'cointelegraph.com',
    'theblock.co',
    'decrypt.co',
    'bloomberg.com',
    'reuters.com',
    'forbes.com',
    'cnbc.com',
    'ft.com',
  ],
  tier2: [
    // Especializados confiáveis
    'blockworks.co',
    'defiant.io',
    'unchainedcrypto.com',
    'dlnews.com',
    'cryptoslate.com',
    'bitcoinmagazine.com',
    'watcher.guru',
    'beincrypto.com',
  ],
  tier3: [
    // Brasil e LATAM
    'portaldobitcoin.uol.com.br',
    'livecoins.com.br',
    'cointelegraph.com.br',
    'blocknews.com.br',
    'exame.com',
    'infomoney.com.br',
    'valor.globo.com',
  ],
  blocked: [
    // Sites a evitar
    'clickbait-crypto.com',
  ],
};

export function getSourceTier(url) {
  const domain = extractDomain(url);
  if (TRUSTED_SOURCES.tier1.some(s => domain.includes(s))) return 1;
  if (TRUSTED_SOURCES.tier2.some(s => domain.includes(s))) return 2;
  if (TRUSTED_SOURCES.tier3.some(s => domain.includes(s))) return 3;
  if (TRUSTED_SOURCES.blocked.some(s => domain.includes(s))) return -1;
  return 4; // fonte desconhecida
}

export function extractDomain(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}
