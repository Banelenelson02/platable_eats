import express from 'express';
import cors from 'cors';
import { createRequire } from 'node:module';
import path from 'node:path';
import { reviewInput } from './validation.js';

const require = createRequire(import.meta.url);
const axiosBundle = path.join(path.dirname(require.resolve('axios/package.json')), 'dist', 'esm', 'axios.min.js');
function serialize(r) {
  return { id: String(r._id), displayName: r.displayName, rating: r.rating, comment: r.comment, createdAt: r.createdAt };
}
export function createApp({ Review, origins, allowWrites = false, isReady = () => true }) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const origin = req.get('Origin');
    if (origin && !origins.includes(origin)) return res.status(403).json({ error: 'Origin not allowed' });
    next();
  });
  app.use(cors({ origin: origins, methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
  app.use(express.json({ limit: '8kb' }));
  // Serve the installed Axios browser module, not a third-party CDN.
  app.get('/vendor/axios.min.js', (_req, res) => res.sendFile(axiosBundle));
  app.get('/health', (_req, res) => res.status(isReady() ? 200 : 503).json({ status: isReady() ? 'ok' : 'unavailable' }));
  app.get('/api/reviews', async (_req, res) => {
    if (!isReady()) return res.status(503).json({ error: 'Reviews unavailable' });
    const [result] = await Review.aggregate([{ $facet: {
      recent: [{ $sort: { createdAt: -1, _id: -1 } }, { $limit: 20 }],
      summary: [{ $group: { _id: null, count: { $sum: 1 }, average: { $avg: '$rating' } } }],
    }}]);
    const summary = result.summary[0];
    res.set('Cache-Control', 'no-store').json({
      reviews: result.recent.map(serialize),
      summary: { count: summary?.count ?? 0, average: summary?.average ?? null },
      allowWrites,
    });
  });
  app.post('/api/reviews', async (req, res) => {
    if (!allowWrites) return res.status(403).json({ error: 'Demo is read-only' });
    if (!isReady()) return res.status(503).json({ error: 'Reviews unavailable' });
    if (!req.is('application/json')) return res.status(415).json({ error: 'Expected JSON' });
    const parsed = reviewInput.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Enter a demo name, an integer rating from 1 to 5 and a 5–500 character comment.' });
    const review = await Review.create(parsed.data);
    res.status(201).json({ review: serialize(review) });
  });
  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use((err, _req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
    res.status(500).json({ error: 'Reviews service error' });
  });
  return app;
}
