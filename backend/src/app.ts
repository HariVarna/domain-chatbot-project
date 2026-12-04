import cors from 'cors';
import express, { type Express } from 'express';
import { ChatRepository } from './db/chatRepository.js';
import { createDatabase } from './db/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { securityHeaders } from './middleware/security.js';
import { createChatRouter } from './routes/chatRoutes.js';
import { ChatOrchestrator } from './services/chatOrchestrator.js';
import { GeminiService } from './services/geminiService.js';
import { CheapSharkService } from './services/providers/cheapSharkService.js';
import { GameCatalogService } from './services/providers/gameCatalogService.js';
import { GamerPowerService } from './services/providers/gamerPowerService.js';
import { IgdbService } from './services/providers/igdbService.js';
import { RawgService } from './services/providers/rawgService.js';
import { SteamService } from './services/providers/steamService.js';

export interface AppOptions {
  dbPath: string;
  corsOrigin: string;
  timeoutMs?: number;
  geminiApiKey?: string;
  geminiModel?: string;
  igdbClientId?: string;
  igdbClientSecret?: string;
  rawgApiKey?: string;
  enableIgdb?: boolean;
  enableRawg?: boolean;
  enableSteam?: boolean;
  steamCountryCode?: string;
  steamLanguage?: string;
  enableCheapShark?: boolean;
  cheapSharkBaseUrl?: string;
  enableGamerPower?: boolean;
  gamerPowerBaseUrl?: string;
  rateLimitWindowMs?: number;
  rateLimitMaxRequests?: number;
}

export function createApp(options: AppOptions): { app: Express; closeDb: () => void } {
  const db = createDatabase(options.dbPath);
  const repository = new ChatRepository(db);
  const timeoutMs = options.timeoutMs ?? 12000;

  const gemini = new GeminiService({
    apiKey: options.geminiApiKey ?? '',
    model: options.geminiModel ?? 'gemini-2.5-flash',
    timeoutMs,
  });

  const igdb = new IgdbService({
    enabled: options.enableIgdb ?? true,
    clientId: options.igdbClientId ?? '',
    clientSecret: options.igdbClientSecret ?? '',
    timeoutMs,
  });

  const rawg = new RawgService({
    enabled: options.enableRawg ?? false,
    apiKey: options.rawgApiKey ?? '',
    timeoutMs,
  });

  const steam = new SteamService({
    enabled: options.enableSteam ?? true,
    countryCode: options.steamCountryCode ?? 'in',
    language: options.steamLanguage ?? 'english',
    timeoutMs,
  });

  const cheapShark = new CheapSharkService({
    enabled: options.enableCheapShark ?? true,
    baseUrl: options.cheapSharkBaseUrl,
    timeoutMs,
  });

  const gamerPower = new GamerPowerService({
    enabled: options.enableGamerPower ?? true,
    baseUrl: options.gamerPowerBaseUrl,
    timeoutMs,
  });

  const catalog = new GameCatalogService(igdb, rawg, steam);
  const orchestrator = new ChatOrchestrator(gemini, catalog, cheapShark, gamerPower);

  const app = express();

  const allowedOrigins = options.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(securityHeaders);
  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '64kb' }));

  const apiRateLimiter = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60 * 1000,
    maxRequests: options.rateLimitMaxRequests ?? 60,
  });

  app.use('/api/messages', apiRateLimiter);
  app.use('/api/games', apiRateLimiter);

  app.use(
    '/api',
    createChatRouter(repository, orchestrator, catalog, cheapShark, gamerPower, () => ({
      gemini: gemini.isConfigured(),
      igdb: igdb.isConfigured(),
      rawg: rawg.isConfigured(),
      steam: steam.isConfigured(),
      cheapshark: cheapShark.isConfigured(),
      gamerpower: gamerPower.isConfigured(),
    }))
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);

  return {
    app,
    closeDb: () => db.close(),
  };
}
