import type { GiveawayItem } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface GamerPowerConfig {
  enabled: boolean;
  baseUrl?: string;
  timeoutMs?: number;
}

interface GamerPowerRaw {
  id: number;
  title: string;
  worth: string;
  thumbnail?: string;
  image?: string;
  description?: string;
  type: string;
  platforms: string;
  end_date: string;
  open_giveaway_url: string;
  status?: string;
}

function isNotExpired(item: GamerPowerRaw): boolean {
  if (item.status && item.status.toLowerCase() !== 'active') {
    return false;
  }
  if (item.end_date && item.end_date !== 'N/A') {
    const parsed = Date.parse(item.end_date.replace(' ', 'T') + 'Z');
    if (!Number.isNaN(parsed) && parsed < Date.now()) {
      return false;
    }
  }
  return true;
}

export class GamerPowerService {
  private readonly baseUrl: string;
  private readonly cache = new TtlCache<GiveawayItem[]>(5 * 60 * 1000);

  constructor(private readonly config: GamerPowerConfig) {
    this.baseUrl = (config.baseUrl || 'https://www.gamerpower.com/api').replace(/\/+$/, '');
  }

  isConfigured(): boolean {
    return this.config.enabled;
  }

  async getActiveGiveaways(
    limit = 5,
    platformFilter?: string,
    categoryType: 'game' | 'loot' | 'beta' | 'all' = 'game'
  ): Promise<GiveawayItem[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `giveaways:${categoryType}:${platformFilter ?? 'all'}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (categoryType !== 'all') {
      params.set('type', categoryType);
    }
    if (platformFilter) {
      params.set('platform', platformFilter);
    }

    const qs = params.toString();
    const url = `${this.baseUrl}/giveaways${qs ? `?${qs}` : ''}`;

    const raw = await fetchJson<GamerPowerRaw[] | { status?: number; status_message?: string }>(
      'GamerPower',
      url,
      {},
      this.config.timeoutMs ?? 10000
    );

    if (!Array.isArray(raw)) {
      return [];
    }

    const fetchedAt = new Date().toISOString();
    const mapped = raw
      .filter(isNotExpired)
      .slice(0, limit)
      .map((item): GiveawayItem => ({
        id: item.id,
        title: item.title,
        worth: item.worth || 'Free',
        platforms: item.platforms,
        type: item.type,
        endDate: item.end_date || 'N/A',
        openGiveawayUrl: item.open_giveaway_url,
        thumbnail: item.thumbnail || item.image,
        description: item.description?.slice(0, 180),
        fetchedAt,
      }));

    this.cache.set(cacheKey, mapped);
    return mapped;
  }
}
