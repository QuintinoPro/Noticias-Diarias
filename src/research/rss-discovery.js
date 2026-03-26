/**
 * Módulo de descoberta de feeds RSS usando a skill rss-agent-discovery.
 *
 * Descobre feeds RSS nos portais de notícias cripto/blockchain
 * para complementar o WebSearch.
 */

import { execSync } from 'child_process';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { DATA_DIR } from '../utils/paths.js';
import { logger } from '../utils/logger.js';

// Portais prioritários para descoberta de RSS
const PORTALS_TO_SCAN = [
  'https://coindesk.com',
  'https://cointelegraph.com',
  'https://theblock.co',
  'https://decrypt.co',
  'https://blockworks.co',
  'https://bitcoinmagazine.com',
  'https://beincrypto.com',
  'https://dlnews.com',
  'https://portaldobitcoin.uol.com.br',
  'https://livecoins.com.br',
  'https://cointelegraph.com.br',
  'https://blocknews.com.br',
  'https://infomoney.com.br',
];

const CACHE_FILE = 'rss-feeds-cache.json';

export class RSSDiscovery {
  constructor() {
    this.cachePath = join(DATA_DIR, CACHE_FILE);
    this.feeds = this.loadCache();
  }

  loadCache() {
    try {
      if (existsSync(this.cachePath)) {
        return JSON.parse(readFileSync(this.cachePath, 'utf-8'));
      }
    } catch { /* ignore */ }
    return {};
  }

  saveCache() {
    try {
      writeFileSync(this.cachePath, JSON.stringify(this.feeds, null, 2), 'utf-8');
    } catch (err) {
      logger.error(`Erro ao salvar cache RSS: ${err.message}`);
    }
  }

  /**
   * Descobre feeds RSS de um portal usando rss-agent-discovery
   */
  discoverFeeds(url) {
    try {
      logger.info(`Descobrindo feeds RSS: ${url}`);
      const result = execSync(
        `npx -y rss-agent-discovery "${url}" --timeout 15000`,
        { encoding: 'utf-8', timeout: 30000 }
      );

      const data = JSON.parse(result);

      if (data.success && data.results?.[0]?.feeds?.length > 0) {
        const feeds = data.results[0].feeds;
        this.feeds[url] = {
          feeds,
          discovered_at: new Date().toISOString(),
        };
        logger.info(`  → ${feeds.length} feed(s) encontrado(s) em ${url}`);
        return feeds;
      }

      logger.info(`  → Nenhum feed encontrado em ${url}`);
      return [];
    } catch (err) {
      logger.warn(`  → Erro ao escanear ${url}: ${err.message}`);
      return [];
    }
  }

  /**
   * Descobre feeds em todos os portais prioritários
   */
  discoverAll(portals = PORTALS_TO_SCAN) {
    const allFeeds = [];

    for (const portal of portals) {
      // Usar cache se disponível e recente (< 7 dias)
      if (this.feeds[portal]) {
        const cacheAge = Date.now() - new Date(this.feeds[portal].discovered_at).getTime();
        if (cacheAge < 7 * 24 * 60 * 60 * 1000) {
          logger.debug(`  Cache hit para ${portal}`);
          allFeeds.push(...this.feeds[portal].feeds);
          continue;
        }
      }

      const feeds = this.discoverFeeds(portal);
      allFeeds.push(...feeds);
    }

    this.saveCache();
    logger.info(`Total de feeds RSS descobertos: ${allFeeds.length}`);
    return allFeeds;
  }

  /**
   * Retorna URLs de feeds já descobertos (do cache)
   */
  getCachedFeedUrls() {
    const urls = [];
    for (const [portal, data] of Object.entries(this.feeds)) {
      for (const feed of data.feeds || []) {
        urls.push({ portal, feedUrl: feed.url, type: feed.type });
      }
    }
    return urls;
  }
}
