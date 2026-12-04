import { createApp } from './app.js';
import { env } from './config/env.js';

const { app, closeDb } = createApp({
  dbPath: env.SQLITE_DB_PATH,
  corsOrigin: env.CORS_ORIGIN,
  mockAiMinDelayMs: env.MOCK_AI_MIN_DELAY_MS,
  mockAiMaxDelayMs: env.MOCK_AI_MAX_DELAY_MS,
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
