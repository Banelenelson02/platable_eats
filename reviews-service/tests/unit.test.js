import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { loadConfig } from '../src/config.js';
import { reviewInput } from '../src/validation.js';
import { createApp } from '../src/app.js';
const valid = { displayName: 'Demo diner', rating: 5, comment: 'A sample review.' };
const uri = { MONGODB_URI: 'mongodb://127.0.0.1:27017' };
test('accepts and trims valid reviews', () => {
  assert.equal(reviewInput.parse({ ...valid, displayName: ' Demo diner ' }).displayName, 'Demo diner');
});
test('rejects invalid ratings, strings and extra properties', () => {
  for (const rating of [0, 6, 2.5, '5']) assert.equal(reviewInput.safeParse({ ...valid, rating }).success, false);
  assert.equal(reviewInput.safeParse({ ...valid, comment: 'x'.repeat(501) }).success, false);
  assert.equal(reviewInput.safeParse({ ...valid, email: 'not accepted' }).success, false);
});
test('defaults to read-only and rejects remote writes', () => {
  assert.equal(loadConfig(uri).allowWrites, false);
  assert.throws(() => loadConfig({ ...uri, HOST: '0.0.0.0', ALLOW_DEMO_WRITES: 'true' }));
  assert.throws(() => loadConfig({ ...uri, FRONTEND_ORIGINS: 'https://example.com', ALLOW_DEMO_WRITES: 'true' }));
});
test('disabled write endpoint rejects POST', async () => {
  assert.equal((await request(createApp({ Review: {}, origins: [] })).post('/api/reviews').send(valid)).status, 403);
});
test('unapproved origin is rejected', async () => {
  const app = createApp({ Review: {}, origins: ['http://localhost:8080'] });
  assert.equal((await request(app).get('/api/reviews').set('Origin', 'https://example.com')).status, 403);
});
test('bad data and malformed JSON are rejected before database access', async () => {
  const app = createApp({ Review: {}, origins: [], allowWrites: true });
  assert.equal((await request(app).post('/api/reviews').send({ ...valid, rating: 6 })).status, 400);
  assert.equal((await request(app).post('/api/reviews').set('Content-Type', 'application/json').send('{')).status, 400);
});
test('health reports unavailable database', async () => {
  const app = createApp({ Review: {}, origins: [], isReady: () => false });
  assert.equal((await request(app).get('/health')).status, 503);
  assert.equal((await request(app).get('/api/reviews')).status, 503);
});
test('serves installed Axios browser module', async () => {
  const result = await request(createApp({ Review: {}, origins: [] })).get('/vendor/axios.min.js');
  assert.equal(result.status, 200);
  assert.match(result.headers['content-type'], /javascript/);
});
