/**
 * Teste do pipeline completo com dados simulados.
 */

import NewsAutomation from '../index.js';

const mockSearchResults = [
  // Pauta 1: BlackRock ETF - aparece em 5 fontes (alta relevância)
  {
    title: 'BlackRock Bitcoin ETF Surpasses $50 Billion in Assets',
    url: 'https://coindesk.com/blackrock-btc-etf-50b',
    snippet: 'BlackRock iShares Bitcoin Trust (IBIT) has surpassed $50 billion in total assets, marking a historic milestone for cryptocurrency ETFs.',
    source: 'coindesk.com',
    query: 'bitcoin latest news',
  },
  {
    title: 'BlackRock ETF Bitcoin atinge US$ 50 bilhões em ativos',
    url: 'https://cointelegraph.com.br/blackrock-etf-50bi',
    snippet: 'O ETF de Bitcoin da BlackRock, o IBIT, atingiu a marca histórica de US$ 50 bilhões em ativos sob gestão.',
    source: 'cointelegraph.com.br',
    query: 'bitcoin latest news',
  },
  {
    title: 'BlackRock BTC ETF Hits $50B Milestone',
    url: 'https://theblock.co/blackrock-50b',
    snippet: 'The iShares Bitcoin Trust has become the fastest-growing ETF in history, reaching $50 billion in AUM.',
    source: 'theblock.co',
    query: 'bitcoin latest news',
  },
  {
    title: 'BlackRock Bitcoin ETF reaches $50 billion',
    url: 'https://bloomberg.com/blackrock-bitcoin-etf',
    snippet: 'BlackRock Inc. Bitcoin fund crossed $50 billion in assets, reflecting growing institutional adoption.',
    source: 'bloomberg.com',
    query: 'institutional crypto investment',
  },
  {
    title: 'BlackRock IBIT hits $50B in AUM',
    url: 'https://decrypt.co/blackrock-ibit-50b',
    snippet: 'BlackRock IBIT Bitcoin ETF has reached $50 billion milestone, becoming dominant crypto investment vehicle.',
    source: 'decrypt.co',
    query: 'crypto ETF news',
  },

  // Pauta 2: Regulação Brasil - aparece em 3 fontes
  {
    title: 'Banco Central do Brasil avança na regulamentação do Drex',
    url: 'https://portaldobitcoin.uol.com.br/drex-regulamentacao',
    snippet: 'O Banco Central anunciou novas diretrizes para a segunda fase do Drex, incluindo testes de tokenização de títulos públicos.',
    source: 'portaldobitcoin.uol.com.br',
    query: 'Drex Brasil banco central',
  },
  {
    title: 'BCB divulga novas regras para o Drex',
    url: 'https://valor.globo.com/drex-bcb',
    snippet: 'Banco Central publica circular com novas regras para participação no piloto do Drex, a moeda digital brasileira.',
    source: 'valor.globo.com',
    query: 'Drex Brasil banco central',
  },
  {
    title: 'Drex: Banco Central anuncia fase 2 com tokenização',
    url: 'https://infomoney.com.br/drex-fase-2',
    snippet: 'Nova fase do Drex incluirá testes com tokenização de títulos do tesouro e integração com DeFi institucional.',
    source: 'infomoney.com.br',
    query: 'Drex Brasil banco central',
  },

  // Pauta 3: Notícia fraca - só 1 fonte (baixa relevância)
  {
    title: 'Small altcoin pumps 20% overnight',
    url: 'https://randomcrypto.com/altcoin-pump',
    snippet: 'An obscure altcoin has seen a 20% increase in price in the last 24 hours.',
    source: 'randomcrypto.com',
    query: 'crypto news today',
  },
];

async function runTest() {
  console.log('=== TESTE DO PIPELINE ===\n');

  try {
    const automation = new NewsAutomation('default');

    // Etapa 1: Ingerir
    automation.ingestSearchResults(mockSearchResults);
    console.log('✓ Resultados ingeridos\n');

    // Etapa 2: Analisar
    const ranked = automation.analyze();
    console.log('✓ Análise concluída');
    console.log(`  Pautas consolidadas: ${ranked.length}\n`);

    // Etapa 3: Selecionar
    const approved = automation.selectApproved(ranked);
    console.log(`✓ Seleção concluída`);
    console.log(`  Aprovadas: ${approved.length}\n`);

    // Etapa 4: Estruturar
    const structured = automation.structureNews(approved);
    console.log('✓ Dados estruturados gerados');
    for (const news of structured) {
      console.log(`  - [${news.arte.categoria_display}] ${news.arte.headline}`);
      console.log(`    Sub: ${news.arte.subheadline}`);
      console.log(`    Fontes: ${news.quantidade_de_fontes} | Score: ${news.relevancia_score}`);
    }

    // Etapa 5: Gerar artes
    console.log('\nGerando artes...');
    const arts = await automation.generateArtsLocal(structured);
    console.log(`✓ ${arts.length} arte(s) gerada(s)`);
    for (const art of arts) {
      console.log(`  → ${art.path}`);
    }

    // Etapa 6: Relatório
    const reportPath = automation.saveReport();
    console.log(`\n✓ Relatório salvo: ${reportPath}`);

    // Mostrar relatório formatado
    console.log(automation.formatReport());

    console.log('\n=== TESTE CONCLUÍDO COM SUCESSO ===');
  } catch (err) {
    console.error('ERRO:', err);
    process.exit(1);
  }
}

runTest();
