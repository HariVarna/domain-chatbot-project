import type { GameCard, SourceCitation } from '@gamenexus/shared';
import type { IgdbService } from './igdbService.js';
import type { RawgService } from './rawgService.js';
import type { SteamService } from './steamService.js';

export interface CatalogLookupResult {
  games: GameCard[];
  citations: SourceCitation[];
  errors: string[];
}

/**
 * Coordinates game database lookups with strict provider fallback:
 * IGDB -> RAWG -> Steam Store (without silently merging conflicting records).
 */
export class GameCatalogService {
  constructor(
    private readonly igdb: IgdbService,
    private readonly rawg: RawgService,
    private readonly steam: SteamService
  ) {}

  async searchGames(query: string, limit = 5): Promise<CatalogLookupResult> {
    const errors: string[] = [];

    if (this.igdb.isConfigured()) {
      try {
        const igdbGames = await this.igdb.searchGames(query, limit);
        if (igdbGames.length > 0) {
          return {
            games: igdbGames,
            citations: [
              {
                provider: 'igdb',
                label: 'IGDB Game Database',
                url: igdbGames[0].url || 'https://www.igdb.com',
                fetchedAt: igdbGames[0].fetchedAt,
              },
            ],
            errors,
          };
        }
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'IGDB lookup failed');
      }
    }

    if (this.rawg.isConfigured()) {
      try {
        const rawgGames = await this.rawg.searchGames(query, limit);
        if (rawgGames.length > 0) {
          return {
            games: rawgGames,
            citations: [
              {
                provider: 'rawg',
                label: 'RAWG Video Games Database',
                url: rawgGames[0].url || 'https://rawg.io',
                fetchedAt: rawgGames[0].fetchedAt,
              },
            ],
            errors,
          };
        }
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'RAWG lookup failed');
      }
    }

    if (this.steam.isConfigured()) {
      try {
        const steamGames = await this.steam.searchGames(query, limit);
        if (steamGames.length > 0) {
          return {
            games: steamGames,
            citations: [
              {
                provider: 'steam',
                label: 'Steam Store',
                url: steamGames[0].url || 'https://store.steampowered.com',
                fetchedAt: steamGames[0].fetchedAt,
              },
            ],
            errors,
          };
        }
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'Steam Store lookup failed');
      }
    }

    return { games: [], citations: [], errors };
  }

  async getGameDetails(
    provider: 'igdb' | 'rawg' | 'steam',
    id: string
  ): Promise<GameCard | null> {
    if (provider === 'igdb') return this.igdb.getGameById(id);
    if (provider === 'rawg') return this.rawg.getGameById(id);
    if (provider === 'steam') return this.steam.getGameById(id);
    return null;
  }
}
