import type { GiveawayItem } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface GamerPowerConfig {
  enabled: boolean;
  timeoutMs?: number;
}

interface GamerPowerRaw {
  id: number;
  title: string;
  worth: string;
  thumbnail?: string;
  description?: string;
  type: string;
  platforms: string;
  end_date: string;
  open_giveaway_url: string;
  status?: string;
}

export class GamerPowerService {
  private readonly cache = new TtlCache<GiveawayItem[]>(5 * 60 * 1000);

  constructor(private readonly config: GamerPowerConfig) {}

  isConfigured(): boolean {
    return this.config.enabled;
  }

  async getActiveGiveaways(limit = 5, platformFilter?: string): Promise<GiveawayItem[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `giveaways:${platformFilter ?? 'all'}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams({ type: 'game' });
    if (platformFilter) {
      params.set('platform', platformFilter);
    }

    const raw = await fetchJson<GamerPowerRaw[] | { status?: number }>(
      'GamerPower',
      `https://www.gamerpower.com/api/giveaways?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    if (!Array.isArray(raw)) {
      return [];
    }

    const fetchedAt = new Date().toISOString();
    const mapped = raw
      .filter((item) => !item.status || item.status.toLowerCase() === 'active')
      .slice(0, limit)
      .map((item): GiveawayItem => ({
        id: item.id,
        title: item.title,
        worth: item.worth || 'Free',
        platforms: item.platforms,
        type: item.type,
        endDate: item.end_date || 'N/A',
        openGiveawayUrl: item.open_giveaway_url,
        thumbnail: item.thumbnail,
        description: item.description?.slice(0, 180),
        fetchedAt,
      }));

    this.cache.set(cacheKey, mapped);
    return mapped;
  }
}
