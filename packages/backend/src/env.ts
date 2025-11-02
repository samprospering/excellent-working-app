import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  JWT_ACCESS_EXPIRES_MIN: z.coerce.number().int().positive().default(15),
  JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),
  REFRESH_COOKIE_NAME: z.string().min(1).default('prosper_refresh_token'),
  EMAIL_ENCRYPTION_KEY: z.string().min(16).default('change_this_to_32_byte_key'),
  PORT: z.coerce.number().default(4000),
  // Back-compat with existing var name
  BACKEND_PORT: z.string().optional(),
});

export type Env = z.infer<typeof envSchema> & { PORT: number };

const parsed = envSchema.parse(process.env);
// Prefer PORT over BACKEND_PORT; coerce if provided
const port = parsed.BACKEND_PORT ? Number(parsed.BACKEND_PORT) : parsed.PORT;

export const env: Env = { ...parsed, PORT: port };
