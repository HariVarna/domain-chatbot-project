import cors from 'cors';
import express, { type Express } from 'express';
import { ChatRepository } from './db/chatRepository.js';
import { createDatabase } from './db/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createChatRouter } from './routes/chatRoutes.js';
import { MockAiService } from './services/mockAiService.js';

export interface AppOptions {
  dbPath: string;
  corsOrigin: string;
  mockAiMinDelayMs: number;
  mockAiMaxDelayMs: number;
}

export function createApp(options: AppOptions): { app: Express; closeDb: () => void } {
  const db = createDatabase(options.dbPath);
  const repository = new ChatRepository(db);
  const aiService = new MockAiService({
    minDelayMs: options.mockAiMinDelayMs,
    maxDelayMs: options.mockAiMaxDelayMs,
  });

  const app = express();

  const allowedOrigins = options.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createChatRouter(repository, aiService));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);

  return {
    app,
    closeDb: () => db.close(),
  };
}
