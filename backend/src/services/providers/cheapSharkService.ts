import type { PriceDeal } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface CheapSharkConfig {
  enabled: boolean;
  timeoutMs?: number;
}

interface CheapSharkGameItem {
  gameID: string;
  steamAppID?: string | null;
  cheapest: string;
  cheapestDealID: string;
  external: string;
  thumb?: string;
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

interface CheapSharkStore {
  storeID: string;
  storeName: string;
}

export class CheapSharkService {
  private readonly cache = new TtlCache<PriceDeal[]>(3 * 60 * 1000);
  private storeMapCache: Map<string, string> | null = null;

  constructor(private readonly config: CheapSharkConfig) {}

  isConfigured(): boolean {
    return this.config.enabled;
  }

  private async getStoreNames(): Promise<Map<string, string>> {
    if (this.storeMapCache) return this.storeMapCache;
    try {
      const stores = await fetchJson<CheapSharkStore[]>(
        'CheapShark',
        'https://www.cheapshark.com/api/1.0/stores',
        {},
        this.config.timeoutMs ?? 8000
      );
      const map = new Map<string, string>();
      for (const s of stores ?? []) {
        map.set(s.storeID, s.storeName);
      }
      this.storeMapCache = map;
      return map;
    } catch {
      return new Map();
    }
  }

  async searchDeals(titleQuery: string, limit = 3): Promise<PriceDeal[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `deals:${titleQuery.toLowerCase()}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams({
      title: titleQuery,
      limit: String(limit),
    });

    const games = await fetchJson<CheapSharkGameItem[]>(
      'CheapShark',
      `https://www.cheapshark.com/api/1.0/games?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    if (!Array.isArray(games) || games.length === 0) {
      return [];
    }

    const storeMap = await this.getStoreNames();
    const deals = await Promise.all(
      games.slice(0, limit).map(async (g): Promise<PriceDeal> => {
        const fetchedAt = new Date().toISOString();
        const fallbackUrl = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(g.cheapestDealID)}`;

        try {
          const dealDetail = await fetchJson<CheapSharkDealLookup>(
            'CheapShark',
            `https://www.cheapshark.com/api/1.0/deals?id=${encodeURIComponent(g.cheapestDealID)}`,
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
            dealUrl: fallbackUrl,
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
            dealUrl: fallbackUrl,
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
