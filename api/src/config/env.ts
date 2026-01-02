import { z } from 'zod';

const EnvSchema = z.object({
  // Server
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().default(3002),
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),

  // Database
  db: z.object({
    host: z.string().default('localhost'),
    port: z.coerce.number().default(5432),
    name: z.string().default('zyp_user_credit'),
    user: z.string().default('postgres'),
    password: z.string().default('postgres'),
    poolMin: z.coerce.number().default(2),
    poolMax: z.coerce.number().default(10),
    url: z.string().optional(),
  }),

  // Redis
  redis: z.object({
    host: z.string().default('localhost'),
    port: z.coerce.number().default(6379),
    password: z.string().optional(),
    db: z.coerce.number().default(0),
  }),

  // JWT
  jwt: z.object({
    secret: z.string().default('your-secret-key-change-in-production'),
    expiry: z.string().default('24h'),
  }),

  // CORS
  allowedOrigins: z
    .string()
    .default(
      'http://localhost:3000,http://localhost:3001,http://localhost:3100,http://localhost:5173'
    ),

  // Rate Limiting
  rateLimit: z.object({
    windowMs: z.coerce.number().default(900000),
    maxRequests: z.coerce.number().default(10000),
    adminMaxRequests: z.coerce.number().default(10000),
  }),

  // Webhooks
  webhooks: z.object({
    timeoutMs: z.coerce.number().default(10000),
    maxRetries: z.coerce.number().default(3),
    retryBackoff: z.string().default('60,300,900'),
  }),

  // Monitoring
  sentry: z.object({
    dsn: z.string().optional(),
  }),
});

type EnvType = z.infer<typeof EnvSchema>;

function parseEnv(): EnvType {
  return EnvSchema.parse({
    nodeEnv: process.env.NODE_ENV,
    port: process.env.PORT,
    logLevel: process.env.LOG_LEVEL,
    db: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      name: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      poolMin: process.env.DB_POOL_MIN,
      poolMax: process.env.DB_POOL_MAX,
      url: process.env.DATABASE_URL,
    },
    redis: {
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      password: process.env.REDIS_PASSWORD,
      db: process.env.REDIS_DB,
    },
    jwt: {
      secret: process.env.JWT_SECRET,
      expiry: process.env.JWT_EXPIRY,
    },
    allowedOrigins: process.env.ALLOWED_ORIGINS,
    rateLimit: {
      windowMs: process.env.RATE_LIMIT_WINDOW_MS,
      maxRequests: process.env.RATE_LIMIT_MAX_REQUESTS,
      adminMaxRequests: process.env.RATE_LIMIT_ADMIN_MAX_REQUESTS,
    },
    webhooks: {
      timeoutMs: process.env.WEBHOOK_TIMEOUT_MS,
      maxRetries: process.env.WEBHOOK_MAX_RETRIES,
      retryBackoff: process.env.WEBHOOK_RETRY_BACKOFF,
    },
    sentry: {
      dsn: process.env.SENTRY_DSN,
    },
  });
}

export const env = parseEnv();
