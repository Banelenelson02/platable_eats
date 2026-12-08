import { z } from 'zod';
const schema = z.object({
  HOST: z.string().default('127.0.0.1'),
  PORT: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(65535)).default('4001'),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/.+/),
  MONGODB_DB_NAME: z.string().regex(/^plateable_reviews_(?:demo|test)(?:_[a-zA-Z0-9]+)?$/).default('plateable_reviews_demo'),
  FRONTEND_ORIGINS: z.string().default('http://localhost:8080,http://127.0.0.1:8080'),
  ALLOW_DEMO_WRITES: z.enum(['true', 'false']).default('false'),
});
export function loadConfig(env = process.env) {
  const parsed = schema.safeParse(env);
  if (!parsed.success) throw new Error('Invalid reviews service configuration');
  const c = parsed.data;
  const origins = c.FRONTEND_ORIGINS.split(',').map(v => v.trim());
  if (origins.some(v => {
    try { const u = new URL(v); return u.origin !== v || !['http:', 'https:'].includes(u.protocol); }
    catch { return true; }
  })) throw new Error('Use exact HTTP(S) frontend origins');
  const allowWrites = c.ALLOW_DEMO_WRITES === 'true';
  if (allowWrites && (c.HOST !== '127.0.0.1' || origins.some(v => !['localhost', '127.0.0.1'].includes(new URL(v).hostname)))) {
    throw new Error('Demo writes require a loopback server and local frontend origins');
  }
  return { host: c.HOST, port: c.PORT, uri: c.MONGODB_URI, dbName: c.MONGODB_DB_NAME, origins, allowWrites };
}
