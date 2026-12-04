import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

const boolFlag = (defaultValue: boolean) =>
  z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return defaultValue;
      if (typeof val === 'boolean') return val;
      return val.trim().toLowerCase() === 'true';
    });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  SQLITE_DB_PATH: z.string().default('./data/gamenexus.db'),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(12000),

  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),

  IGDB_CLIENT_ID: z.string().trim().optional().default(''),
  IGDB_CLIENT_SECRET: z.string().trim().optional().default(''),

  RAWG_API_KEY: z.string().trim().optional().default(''),

  ENABLE_IGDB: boolFlag(true),
  ENABLE_RAWG: boolFlag(false),

  ENABLE_STEAM: boolFlag(true),
  STEAM_COUNTRY_CODE: z.string().trim().min(2).max(5).default('in'),
  STEAM_LANGUAGE: z.string().trim().min(2).default('english'),

  ENABLE_CHEAPSHARK: boolFlag(true),
  CHEAPSHARK_BASE_URL: z
    .string()
    .trim()
    .url()
    .default('https://www.cheapshark.com/api/1.0'),

  ENABLE_GAMERPOWER: boolFlag(true),
  GAMERPOWER_BASE_URL: z
    .string()
    .trim()
    .url()
    .default('https://www.gamerpower.com/api'),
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
