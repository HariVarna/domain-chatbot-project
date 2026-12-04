import type { GameCard } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface SteamConfig {
  enabled: boolean;
  timeoutMs?: number;
}

interface SteamStoreSearchResponse {
  items?: Array<{
    id: number;
    name: string;
    tiny_image?: string;
    price?: {
      currency?: string;
      initial?: number;
      final?: number;
    };
  }>;
}

interface SteamAppDetailsEntry {
  success: boolean;
  data?: {
    steam_appid: number;
    name: string;
    short_description?: string;
    header_image?: string;
    developers?: string[];
    publishers?: string[];
    platforms?: {
      windows?: boolean;
      mac?: boolean;
      linux?: boolean;
    };
    genres?: Array<{ description?: string }>;
    release_date?: { date?: string; coming_soon?: boolean };
    metacritic?: { score?: number };
    price_overview?: {
      currency?: string;
      initial_formatted?: string;
      final_formatted?: string;
      discount_percent?: number;
    };
    pc_requirements?: {
      minimum?: string;
      recommended?: string;
    };
    screenshots?: Array<{ path_thumbnail?: string; path_full?: string }>;
  };
}

function stripHtml(raw?: string): string | undefined {
  if (!raw) return undefined;
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+\n/g, '\n')
    .trim();
}

export class SteamService {
  private readonly cache = new TtlCache<GameCard[]>(5 * 60 * 1000);

  constructor(private readonly config: SteamConfig) {}

  isConfigured(): boolean {
    return this.config.enabled;
  }

  async searchGames(query: string, limit = 5): Promise<GameCard[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `search:${query.toLowerCase()}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams({
      term: query,
      l: 'english',
      cc: 'US',
    });

    const searchRes = await fetchJson<SteamStoreSearchResponse>(
      'Steam',
      `https://store.steampowered.com/api/storesearch/?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    const items = (searchRes.items ?? []).slice(0, limit);
    const detailed = await Promise.all(
      items.map(async (item) => {
        try {
          const detail = await this.getGameById(String(item.id));
          if (detail) return detail;
        } catch {
          // Fall back to search-level summary if appdetails fails for an item
        }
        return {
          id: String(item.id),
          provider: 'steam' as const,
          title: item.name,
          coverUrl: item.tiny_image,
          platforms: ['PC (Steam)'],
          url: `https://store.steampowered.com/app/${item.id}`,
          fetchedAt: new Date().toISOString(),
        };
      })
    );

    this.cache.set(cacheKey, detailed);
    return detailed;
  }

  async getGameById(appId: string): Promise<GameCard | null> {
    if (!this.isConfigured()) return null;

    const cacheKey = `id:${appId}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.length > 0) return cached[0];

    const res = await fetchJson<Record<string, SteamAppDetailsEntry>>(
      'Steam',
      `https://store.steampowered.com/api/appdetails?appids=${encodeURIComponent(appId)}&cc=US&l=english`,
      {},
      this.config.timeoutMs ?? 10000
    );

    const entry = res?.[appId];
    if (!entry?.success || !entry.data) return null;

    const d = entry.data;
    const platforms: string[] = [];
    if (d.platforms?.windows) platforms.push('Windows');
    if (d.platforms?.mac) platforms.push('macOS');
    if (d.platforms?.linux) platforms.push('Linux');

    const card: GameCard = {
      id: String(d.steam_appid),
      provider: 'steam',
      title: d.name,
      summary: stripHtml(d.short_description),
      coverUrl: d.header_image,
      screenshots: d.screenshots
        ?.map((s) => s.path_full ?? s.path_thumbnail)
        .filter((u): u is string => Boolean(u))
        .slice(0, 4),
      platforms: platforms.length > 0 ? platforms : ['PC (Steam)'],
      genres: d.genres?.map((g) => g.description).filter((n): n is string => Boolean(n)),
      developers: d.developers,
      publishers: d.publishers,
      releaseDate: d.release_date?.date,
      rating: d.metacritic?.score,
      systemRequirements:
        d.pc_requirements?.minimum || d.pc_requirements?.recommended
          ? {
              minimum: stripHtml(d.pc_requirements.minimum),
              recommended: stripHtml(d.pc_requirements.recommended),
            }
          : undefined,
      priceInfo: d.price_overview
        ? {
            currency: d.price_overview.currency,
            initialFormatted: d.price_overview.initial_formatted || d.price_overview.final_formatted,
            finalFormatted: d.price_overview.final_formatted,
            discountPercent: d.price_overview.discount_percent,
            storeUrl: `https://store.steampowered.com/app/${d.steam_appid}`,
          }
        : undefined,
      url: `https://store.steampowered.com/app/${d.steam_appid}`,
      fetchedAt: new Date().toISOString(),
    };

    this.cache.set(cacheKey, [card]);
    return card;
  }
}
