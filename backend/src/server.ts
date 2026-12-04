import { createApp } from './app.js';
import { env } from './config/env.js';

const { app, closeDb } = createApp({
  dbPath: env.SQLITE_DB_PATH,
  corsOrigin: env.CORS_ORIGIN,
  timeoutMs: env.REQUEST_TIMEOUT_MS,
  geminiApiKey: env.GEMINI_API_KEY,
  geminiModel: env.GEMINI_MODEL,
  igdbClientId: env.IGDB_CLIENT_ID,
  igdbClientSecret: env.IGDB_CLIENT_SECRET,
  rawgApiKey: env.RAWG_API_KEY,
  enableIgdb: env.ENABLE_IGDB,
  enableRawg: env.ENABLE_RAWG,
  enableSteam: env.ENABLE_STEAM,
  enableCheapShark: env.ENABLE_CHEAPSHARK,
  enableGamerPower: env.ENABLE_GAMERPOWER,
});

const server = app.listen(env.PORT, () => {
  console.log(`[GameNexus AI] Backend listening on http://localhost:${env.PORT}`);
});

function shutdown(signal: string) {
  console.log(`[GameNexus AI] Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
