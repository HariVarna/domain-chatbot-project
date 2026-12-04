import type { GameCard } from '@gamenexus/shared';
import { fetchJson } from '../../utils/httpClient.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface RawgConfig {
  enabled: boolean;
  apiKey: string;
  timeoutMs?: number;
}

interface RawgSearchResponse {
  results?: Array<{
    id: number;
    name: string;
    released?: string;
    background_image?: string;
    rating?: number;
    platforms?: Array<{ platform?: { name?: string }; requirements?: { minimum?: string; recommended?: string } }>;
    genres?: Array<{ name?: string }>;
    short_screenshots?: Array<{ image?: string }>;
    slug?: string;
  }>;
}

interface RawgDetailResponse {
  id: number;
  name: string;
  description_raw?: string;
  released?: string;
  background_image?: string;
  rating?: number;
  website?: string;
  slug?: string;
  platforms?: Array<{
    platform?: { name?: string };
    requirements?: { minimum?: string; recommended?: string };
  }>;
  genres?: Array<{ name?: string }>;
  developers?: Array<{ name?: string }>;
  publishers?: Array<{ name?: string }>;
}

export class RawgService {
  private readonly cache = new TtlCache<GameCard[]>(5 * 60 * 1000);

  constructor(private readonly config: RawgConfig) {}

  isConfigured(): boolean {
    return this.config.enabled && Boolean(this.config.apiKey);
  }

  async searchGames(query: string, limit = 5): Promise<GameCard[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `search:${query.toLowerCase()}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams({
      key: this.config.apiKey,
      search: query,
      page_size: String(limit),
    });

    const data = await fetchJson<RawgSearchResponse>(
      'RAWG',
      `https://api.rawg.io/api/games?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    const results = (data.results ?? []).map((item): GameCard => {
      const pcPlatform = item.platforms?.find(
        (p) => p.platform?.name?.toLowerCase() === 'pc'
      );
      return {
        id: String(item.id),
        provider: 'rawg',
        title: item.name,
        coverUrl: item.background_image,
        screenshots: item.short_screenshots
          ?.map((s) => s.image)
          .filter((img): img is string => Boolean(img))
          .slice(0, 4),
        platforms: item.platforms
          ?.map((p) => p.platform?.name)
          .filter((n): n is string => Boolean(n)),
        genres: item.genres
          ?.map((g) => g.name)
          .filter((n): n is string => Boolean(n)),
        releaseDate: item.released,
        rating: typeof item.rating === 'number' ? Math.round(item.rating * 20) : undefined,
        systemRequirements: pcPlatform?.requirements
          ? {
              minimum: pcPlatform.requirements.minimum,
              recommended: pcPlatform.requirements.recommended,
            }
          : undefined,
        url: item.slug ? `https://rawg.io/games/${item.slug}` : undefined,
        fetchedAt: new Date().toISOString(),
      };
    });

    this.cache.set(cacheKey, results);
    return results;
  }

  async getGameById(id: string): Promise<GameCard | null> {
    if (!this.isConfigured()) return null;

    const cacheKey = `id:${id}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.length > 0) return cached[0];

    const params = new URLSearchParams({ key: this.config.apiKey });
    const item = await fetchJson<RawgDetailResponse>(
      'RAWG',
      `https://api.rawg.io/api/games/${encodeURIComponent(id)}?${params.toString()}`,
      {},
      this.config.timeoutMs ?? 10000
    );

    const pcPlatform = item.platforms?.find(
      (p) => p.platform?.name?.toLowerCase() === 'pc'
    );

    const card: GameCard = {
      id: String(item.id),
      provider: 'rawg',
      title: item.name,
      summary: item.description_raw?.slice(0, 500),
      coverUrl: item.background_image,
      platforms: item.platforms
        ?.map((p) => p.platform?.name)
        .filter((n): n is string => Boolean(n)),
      genres: item.genres
        ?.map((g) => g.name)
        .filter((n): n is string => Boolean(n)),
      developers: item.developers
        ?.map((d) => d.name)
        .filter((n): n is string => Boolean(n)),
      publishers: item.publishers
        ?.map((p) => p.name)
        .filter((n): n is string => Boolean(n)),
      releaseDate: item.released,
      rating: typeof item.rating === 'number' ? Math.round(item.rating * 20) : undefined,
      systemRequirements: pcPlatform?.requirements
        ? {
            minimum: pcPlatform.requirements.minimum,
            recommended: pcPlatform.requirements.recommended,
          }
        : undefined,
      url: item.slug ? `https://rawg.io/games/${item.slug}` : item.website,
      fetchedAt: new Date().toISOString(),
    };

    this.cache.set(cacheKey, [card]);
    return card;
  }
}
