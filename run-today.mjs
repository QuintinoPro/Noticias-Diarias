import { NewsAutomation } from './src/index.js';

const automation = new NewsAutomation('bee');

const results = [
  // Bitcoin
  { title: 'Bitcoin sobe para $67.834 com alivio tarifario e tensao geopolitica', url: 'https://finance.yahoo.com/personal-finance/investing/article/bitcoin-and-ethereum-price-today-tuesday-march-31-2026', snippet: 'BTC abre 31/03 em US$66.727. Indice Medo & Ganancia: 8/100 (medo extremo). ETFs de Bitcoin registraram US$2.8B em saques na semana. AUM ainda em US$86.9B.', query: 'bitcoin news today' },
  { title: 'Bitcoin Rises 1.30% Amid Extreme Fear — What\'s Next?', url: 'https://blockchainmagazine.net/web-stories-bitcoin-today-2026-03-30/', snippet: 'BTC holds above $67K despite bearish sentiment showing resilience and potential accumulation at current levels.', query: 'bitcoin news today' },
  { title: 'Bitcoin tops $72,000 as crypto rallies despite stronger dollar', url: 'https://www.coindesk.com/markets/2026/03/13/bitcoin-outperforms-stocks-tops-usd72-000-even-as-dollar-strengthens', snippet: 'Bitcoin outperforms stocks, tops $72,000 even as dollar strengthens amid institutional inflows in March 2026.', query: 'bitcoin news today' },

  // Ethereum
  { title: 'Ethereum Foundation stakes 22.517 ETH em maior acao de staking da historia', url: 'https://finance.yahoo.com/personal-finance/investing/article/bitcoin-and-ethereum-price-today-tuesday-march-31-2026-performance-mixed', snippet: 'Ethereum Foundation staked 22,517 ETH (~US$46.2M) em 30/03, maior staking unico ja feito. Total agora: 24.623 ETH (~US$50M).', query: 'ethereum news today' },
  { title: 'Ethereum Foundation lanca pq.ethereum.org para seguranca pos-quantica', url: 'https://coinmarketcap.com/cmc-ai/ethereum/latest-updates/', snippet: 'Ethereum Foundation launched pq.ethereum.org, dedicated resource for post-quantum cryptography security. ETH trading near $2,070.', query: 'ethereum news today' },
  { title: 'Institutional Ethereum Forum em NY reune BlackRock, JPMorgan, Visa e Mastercard', url: 'https://en.coinotag.com/analysis/eth-technical-analysis-march-31-2026-will-it-rise-or-fall', snippet: 'David Walsh announced closed-door Institutional Ethereum Forum in New York City with executives from BlackRock, JPMorgan, Visa, Mastercard, Stripe, Nasdaq.', query: 'ethereum institutional' },

  // Regulacao
  { title: 'SEC e CFTC classificam 16 criptos como commodities incluindo Bitcoin ETH e SOL', url: 'https://www.coindesk.com/policy/2026/03/17/u-s-sec-issues-first-ever-definitions-for-what-crypto-assets-are-securities', snippet: 'SEC/CFTC joint rule classifies 16 crypto assets as digital commodities. Bitcoin, Ethereum, Solana, Cardano confirmed as commodities. Staking confirmed not a securities transaction. CFTC gets spot market jurisdiction.', query: 'crypto regulation news' },
  { title: 'Kraken recebe conta master no Federal Reserve primeira exchange da historia', url: 'https://www.swlaw.com/publication/crypto-finally-gets-its-rulebook-landmark-sec-cftc-guidance-arrives/', snippet: 'Kraken Financial became the first digital asset bank to receive a Federal Reserve master account. Kansas City Fed approved limited-purpose account giving Kraken direct access to Fedwire.', query: 'crypto regulation news' },
  { title: 'CLARITY Act: Polymarket aponta 72% de chance de aprovacao com stablecoin yield deal', url: 'https://phemex.com/blogs/crypto-regulation-changes-march-2026', snippet: 'Stablecoin yield deal on March 20 removed last major obstacle to CLARITY Act. Polymarket gives bill 72% odds of being signed into law. Most consequential month for US crypto since Bitcoin ETF approval in 2024.', query: 'crypto regulation CLARITY Act' },

  // RWA
  { title: 'Tokenizacao de ativos reais atinge US$26.4 bilhoes alta de 4x em um ano', url: 'https://www.pymnts.com/blockchain/2026/tokenized-real-world-asset-value-jumps-fourfold-to-26-billion/', snippet: 'Tokenized RWA value surged fourfold to $26.4 billion. JPMorgan Onyx processed over $900B in tokenized repo transactions. Six categories passed $1B mark.', query: 'tokenization RWA news' },
  { title: 'JPMorgan Citi e Goldman Sachs aceleram tokenizacao de bonds e private equity', url: 'https://coinpedia.org/news/tokenized-real-world-assets-rwa-go-mainstream-in-2026/', snippet: 'Citi, HSBC, and Goldman Sachs launched tokenization pilots for bonds, trade finance, and private equity. Ethereum hosts over 60% of all tokenized assets by value.', query: 'tokenization RWA institutional' },

  // Stablecoin
  { title: 'Mercado de stablecoins atinge US$316 bilhoes em marco de 2026', url: 'https://news.bitcoin.com/top-5-stablecoins-control-89-of-316b-market-as-sector-edges-higher-in-march-2026/', snippet: 'Top 5 stablecoins control 89% of $316B market. Market expected to grow 5x to $2T by 2028. Stablecoin velocity doubled in two years, turning over 6x per month on average.', query: 'stablecoin news' },
  { title: 'Stablecoins viram pagamentos invisiveis no Sudeste Asiatico com volume 40x maior', url: 'https://www.coindesk.com/business/2026/03/29/stablecoin-payments-go-invisible-in-southeast-asia-as-crypto-card-business-surges', snippet: 'StraitsX launches XSGD and XUSD on Solana. 40x surge in transaction volume and 83x increase in card issuance between 2024 and 2025. Stablecoins going invisible in Southeast Asia payments.', query: 'stablecoin payments adoption' },

  // Institucional
  { title: '73% dos investidores institucionais vao aumentar alocacao em cripto em 2026', url: 'https://www.coindesk.com/business/2026/03/18/large-investors-are-doubling-down-on-crypto-but-getting-a-lot-pickier-about-risk', snippet: '73% of institutional investors plan to increase digital asset allocations. 66% get exposure through spot crypto ETFs. Structural shift toward yield-generating strategies mirroring traditional fixed income.', query: 'institutional crypto investment' },
  { title: 'ETFs de Bitcoin retomam inflows institucionais e AUM chega a US$86.9 bilhoes', url: 'https://www.hedgeco.net/news/03/2026/bitcoins-etf-engine-roars-back-why-institutional-inflows-are-powering-cryptos-march-2026-jump.html', snippet: 'Renewed wave of institutional capital flowing into spot Bitcoin ETFs driving powerful rebound in March 2026. Bitcoin ETF AUM remains at $86.92B despite recent outflows.', query: 'bitcoin ETF institutional' },

  // Drex
  { title: 'Drex: Banco Central do Brasil lanca CBDC sem blockchain em 2026', url: 'https://www.livebitcoinnews.com/central-bank-of-brazil-accelerates-drex-rollout-moves-away-from-blockchain/', snippet: 'Brazil CBDC Drex will forgo blockchain for 2026 launch. First phase focused on credit lien reconciliation infrastructure. Second phase will implement blockchain. Launch expected first half of 2026.', query: 'CBDC Drex Brasil' },

  // DeFi
  { title: 'DeFi Development Corp reporta crescimento de 442% em receita no ano fiscal 2025', url: 'https://www.globenewswire.com/news-release/2026/03/30/3265024/0/en/DeFi-Development-Corp-Reports-442-Revenue-Growth-for-FY-2025.html', snippet: 'DeFi Development Corp (Nasdaq: DFDV) reports 442% revenue growth for FY 2025. DeFi Technologies reports record revenue of $99.1M and record net income of $62.7M for FY 2025.', query: 'DeFi news' },
  { title: 'US House realiza audiencia sobre tokenizacao e futuro dos mercados de capitais', url: 'https://defieducationfund.substack.com/p/defi-debrief-week-of-march-23-2026', snippet: 'US House Committee on Financial Services held hearing on Tokenization and the Future of Securities on March 25, 2026. CFTC Chairman directed staff to provide guidance on DeFi software developer registration.', query: 'DeFi regulation hearing' },
];

automation.ingestSearchResults(results, 'websearch');
const ranked = automation.analyze();
const approved = automation.selectApproved(ranked);
const structured = automation.structureNews(approved);

console.log(JSON.stringify({ ranked: automation.report.ranking, approved: structured }, null, 2));
