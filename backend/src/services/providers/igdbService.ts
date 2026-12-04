import type { GameCard } from '@gamenexus/shared';
import { ExternalApiError, fetchJson } from '../../utils/httpClient.js';
import { RateLimiter } from '../../utils/rateLimiter.js';
import { TtlCache } from '../../utils/ttlCache.js';

export interface IgdbConfig {
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  timeoutMs?: number;
}

interface TwitchTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface IgdbRawGame {
  id: number;
  name?: string;
  summary?: string;
  first_release_date?: number;
  total_rating?: number;
  url?: string;
  genres?: Array<{ name?: string }>;
  platforms?: Array<{ name?: string }>;
  involved_companies?: Array<{
    developer?: boolean;
    publisher?: boolean;
    company?: { name?: string };
  }>;
  franchises?: Array<{ name?: string }>;
  expansions?: Array<{ name?: string }>;
  cover?: { image_id?: string };
  screenshots?: Array<{ image_id?: string }>;
}

const IGDB_FIELDS = [
  'name',
  'summary',
  'first_release_date',
  'total_rating',
  'url',
  'genres.name',
  'platforms.name',
  'involved_companies.developer',
  'involved_companies.publisher',
  'involved_companies.company.name',
  'franchises.name',
  'expansions.name',
  'cover.image_id',
  'screenshots.image_id',
].join(',');

export class IgdbService {
  private accessToken: string | null = null;
  private tokenExpiresAt = 0;
  private inflightTokenPromise: Promise<string> | null = null;
  private readonly rateLimiter = new RateLimiter(4, 1000);
  private readonly cache = new TtlCache<GameCard[]>(5 * 60 * 1000);

  constructor(private readonly config: IgdbConfig) {}

  isConfigured(): boolean {
    return (
      this.config.enabled &&
      Boolean(this.config.clientId) &&
      Boolean(this.config.clientSecret)
    );
  }

  private async getAccessToken(forceRefresh = false): Promise<string> {
    if (!this.isConfigured()) {
      throw new ExternalApiError('IGDB', 'IGDB credentials are not configured');
    }

    if (!forceRefresh && this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    if (!forceRefresh && this.inflightTokenPromise) {
      return this.inflightTokenPromise;
    }

    const fetchToken = async (): Promise<string> => {
      const params = new URLSearchParams({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        grant_type: 'client_credentials',
      });

      const tokenData = await fetchJson<TwitchTokenResponse>(
        'IGDB-Auth',
        'https://id.twitch.tv/oauth2/token',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: params.toString(),
        },
        this.config.timeoutMs ?? 10000
      );

      if (!tokenData.access_token) {
        throw new ExternalApiError('IGDB-Auth', 'Invalid Twitch OAuth token response');
      }

      this.accessToken = tokenData.access_token;
      const ttlSeconds = Math.max(60, (tokenData.expires_in ?? 3600) - 60);
      this.tokenExpiresAt = Date.now() + ttlSeconds * 1000;
      return this.accessToken;
    };

    this.inflightTokenPromise = fetchToken().finally(() => {
      this.inflightTokenPromise = null;
    });
    return this.inflightTokenPromise;
  }

  private async queryGames(apicalypseBody: string, retried = false): Promise<IgdbRawGame[]> {
    await this.rateLimiter.acquire();
    const token = await this.getAccessToken(retried);

    try {
      return await fetchJson<IgdbRawGame[]>(
        'IGDB',
        'https://api.igdb.com/v4/games',
        {
          method: 'POST',
          headers: {
            'Client-ID': this.config.clientId,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'text/plain',
          },
          body: apicalypseBody,
        },
        this.config.timeoutMs ?? 10000
      );
    } catch (err) {
      if (!retried && err instanceof ExternalApiError && err.status === 401) {
        this.accessToken = null;
        return this.queryGames(apicalypseBody, true);
      }
      throw err;
    }
  }

  async searchGames(query: string, limit = 5): Promise<GameCard[]> {
    if (!this.isConfigured()) return [];

    const cacheKey = `search:${query.toLowerCase()}:${limit}`;
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const sanitized = query.replace(/"/g, '\\"');
    const body = `search "${sanitized}"; fields ${IGDB_FIELDS}; limit ${limit};`;
    const rows = await this.queryGames(body);

    const mapped = Array.isArray(rows) ? rows.map((row) => this.mapGame(row)) : [];
    this.cache.set(cacheKey, mapped);
    return mapped;
  }

  async getGameById(id: string): Promise<GameCard | null> {
    if (!this.isConfigured()) return null;

    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const cacheKey = `id:${numericId}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.length > 0) return cached[0];

    const body = `fields ${IGDB_FIELDS}; where id = ${numericId}; limit 1;`;
    const rows = await this.queryGames(body);

    const mapped = Array.isArray(rows) ? rows.map((row) => this.mapGame(row)) : [];
    if (mapped.length > 0) {
      this.cache.set(cacheKey, mapped);
      return mapped[0];
    }
    return null;
  }

  private mapGame(raw: IgdbRawGame): GameCard {
    const developers =
      raw.involved_companies
        ?.filter((c) => c.developer && c.company?.name)
        .map((c) => c.company!.name!) ?? [];

    const publishers =
      raw.involved_companies
        ?.filter((c) => c.publisher && c.company?.name)
        .map((c) => c.company!.name!) ?? [];

    return {
      id: String(raw.id),
      provider: 'igdb',
      title: raw.name ?? 'Unknown Title',
      summary: raw.summary,
      coverUrl: raw.cover?.image_id
        ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${raw.cover.image_id}.jpg`
        : undefined,
      screenshots: raw.screenshots
        ?.filter((s) => Boolean(s.image_id))
        .slice(0, 4)
        .map(
          (s) =>
            `https://images.igdb.com/igdb/image/upload/t_screenshot_big/${s.image_id}.jpg`
        ),
      platforms: raw.platforms?.map((p) => p.name).filter((n): n is string => Boolean(n)),
      genres: raw.genres?.map((g) => g.name).filter((n): n is string => Boolean(n)),
      developers: developers.length > 0 ? developers : undefined,
      publishers: publishers.length > 0 ? publishers : undefined,
      releaseDate: raw.first_release_date
        ? new Date(raw.first_release_date * 1000).toISOString().split('T')[0]
        : undefined,
      rating: typeof raw.total_rating === 'number' ? Math.round(raw.total_rating) : undefined,
      franchises: raw.franchises?.map((f) => f.name).filter((n): n is string => Boolean(n)),
      expansions: raw.expansions?.map((e) => e.name).filter((n): n is string => Boolean(n)),
      url: raw.url,
      fetchedAt: new Date().toISOString(),
    };
  }
}
