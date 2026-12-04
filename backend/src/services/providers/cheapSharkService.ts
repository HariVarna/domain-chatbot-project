import type { PriceDeal } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { RateLimiter } from '../../utils/rateLimiter.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface CheapSharkConfig {
  enabled: boolean;
  baseUrl?: string;
  timeoutMs?: number;
}

export interface CheapSharkStore {
  storeID: string;
  storeName: string;
  isActive: number;
}

export interface CheapSharkGameSummary {
  gameID: string;
  steamAppID?: string | null;
  cheapest: string;
  cheapestDealID: string;
  external: string;
  thumb?: string;
}

export interface CheapSharkGameDetail {
  info?: {
    title: string;
    steamAppID?: string | null;
    thumb?: string;
  };
  cheapestPriceEver?: {
    price: string;
    date: number;
  };
  deals?: Array<{
    storeID: string;
    dealID: string;
    price: string;
    retailPrice: string;
    savings: string;
  }>;
}

interface CheapSharkDealLookup {
  gameInfo?: {
    storeID: string;
    name: string;
    salePrice: string;
    retailPrice: string;
  };
  cheapestPrice?: {
    price?: string;
  };
}

export class CheapSharkService {
  private readonly baseUrl: string;
  private readonly cache = new TtlCache<PriceDeal[]>(3 * 60 * 1000);
  private readonly storeCache = new TtlCache<CheapSharkStore[]>(30 * 60 * 1000);
  private readonly rateLimiter = new RateLimiter(2, 1000);

  constructor(private readonly config: CheapSharkConfig) {
    this.baseUrl = (config.baseUrl || 'https://www.cheapshark.com/api/1.0').replace(/\/+$/, '');
  }

  isConfigured(): boolean {
    return this.config.enabled;
  }

  async getStores(): Promise<CheapSharkStore[]> {
    if (!this.isConfigured()) return [];

    const cached = this.storeCache.get('stores');
    if (cached) return cached;

    await this.rateLimiter.acquire();
    const stores = await fetchJson<CheapSharkStore[]>(
      'CheapShark',
      `${this.baseUrl}/stores`,
      {},
      this.config.timeoutMs ?? 8000
    );

    const active = Array.isArray(stores) ? stores.filter((s) => s.isActive === 1) : [];
    this.storeCache.set('stores', active);
    return active;
  }

  private async getStoreMap(): Promise<Map<string, string>> {
    try {
      const stores = await this.getStores();
      const map = new Map<string, string>();
      for (const s of stores) {
        map.set(s.storeID, s.storeName);
      }
      return map;
    } catch {
      return new Map();
    }
  }

  async searchGames(titleQuery: string, limit = 5): Promise<CheapSharkGameSummary[]> {
    if (!this.isConfigured()) return [];

    await this.rateLimiter.acquire();
    const params = new URLSearchParams({
      title: titleQuery,
      limit: String(limit),
    });

    const games = await fetchJson<CheapSharkGameSummary[]>(
      'CheapShark',
      `${this.baseUrl}/games?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    return Array.isArray(games) ? games : [];
  }

  async getGameDetails(gameId: string): Promise<CheapSharkGameDetail | null> {
    if (!this.isConfigured()) return null;
    if (!/^\d+$/.test(gameId)) return null;

    await this.rateLimiter.acquire();
    const detail = await fetchJson<CheapSharkGameDetail>(
      'CheapShark',
      `${this.baseUrl}/games?id=${encodeURIComponent(gameId)}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    if (!detail || !detail.info) return null;
    return detail;
  }

  async searchDeals(titleQuery: string, limit = 3): Promise<PriceDeal[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `deals:${titleQuery.toLowerCase()}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const games = await this.searchGames(titleQuery, limit);
    if (games.length === 0) return [];

    const storeMap = await this.getStoreMap();
    const deals = await Promise.all(
      games.slice(0, limit).map(async (g): Promise<PriceDeal> => {
        const fetchedAt = new Date().toISOString();
        const originalDealUrl = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(
          g.cheapestDealID
        )}`;

        try {
          await this.rateLimiter.acquire();
          const dealDetail = await fetchJson<CheapSharkDealLookup>(
            'CheapShark',
            `${this.baseUrl}/deals?id=${encodeURIComponent(g.cheapestDealID)}`,
            {},
            this.config.timeoutMs ?? 8000
          );

          const info = dealDetail.gameInfo;
          const normal = Number(info?.retailPrice ?? g.cheapest);
          const sale = Number(info?.salePrice ?? g.cheapest);
          const savings =
            normal > 0 && sale < normal
              ? Math.round(((normal - sale) / normal) * 100)
              : 0;

          return {
            title: info?.name || g.external,
            storeName: (info?.storeID && storeMap.get(info.storeID)) || 'PC Digital Store',
            normalPrice: `$${normal.toFixed(2)}`,
            salePrice: `$${sale.toFixed(2)}`,
            savingsPercent: savings,
            historicalLow: dealDetail.cheapestPrice?.price
              ? `$${Number(dealDetail.cheapestPrice.price).toFixed(2)}`
              : undefined,
            dealUrl: originalDealUrl,
            thumbUrl: g.thumb,
            fetchedAt,
          };
        } catch {
          return {
            title: g.external,
            storeName: 'PC Digital Store',
            normalPrice: `$${Number(g.cheapest).toFixed(2)}`,
            salePrice: `$${Number(g.cheapest).toFixed(2)}`,
            savingsPercent: 0,
            dealUrl: originalDealUrl,
            thumbUrl: g.thumb,
            fetchedAt,
          };
        }
      })
    );

    this.cache.set(cacheKey, deals);
    return deals;
  }
}
