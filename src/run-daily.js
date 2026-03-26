/**
 * Script de execução diária.
 *
 * Este script é chamado programaticamente pelo orquestrador.
 * Recebe dados de busca via stdin (JSON) e executa o pipeline completo.
 *
 * Uso:
 *   echo '{"results": [...]}' | node src/run-daily.js [project-name]
 *
 * Ou importado como módulo:
 *   import { runDaily } from './run-daily.js';
 *   await runDaily(searchResults, 'default');
 */

import 'dotenv/config';
import NewsAutomation from './index.js';

export async function runDaily(searchResults, projectName = 'default') {
  const automation = new NewsAutomation(projectName);
  const report = await automation.run(searchResults);
  console.log(automation.formatReport());
  return report;
}

// Suporte stdin para execução via CLI
if (process.argv[1]?.endsWith('run-daily.js')) {
  let data = '';
  process.stdin.setEncoding('utf-8');
  process.stdin.on('data', chunk => { data += chunk; });
  process.stdin.on('end', async () => {
    try {
      const input = JSON.parse(data);
      const project = process.argv[2] || 'default';
      await runDaily(input.results || input, project);
    } catch (err) {
      console.error('Erro:', err.message);
      process.exit(1);
    }
  });
}
