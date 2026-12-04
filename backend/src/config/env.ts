import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  SQLITE_DB_PATH: z.string().default('./data/gamenexus.db'),
  MOCK_AI_MIN_DELAY_MS: z.coerce.number().int().nonnegative().default(650),
  MOCK_AI_MAX_DELAY_MS: z.coerce.number().int().nonnegative().default(1300),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export function loadEnv(): EnvConfig {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
  }
  return parsed.data;
}

export const env = loadEnv();
