import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { getReviewModel } from '../src/models/Review.js';
import { createApp } from '../src/app.js';
let connection, Review, app;
before(async () => {
  if (!process.env.TEST_MONGODB_URI) throw new Error('TEST_MONGODB_URI is required');
  const dbName = 'plateable_reviews_test_' + randomUUID().replaceAll('-', '');
  connection = await mongoose.createConnection(process.env.TEST_MONGODB_URI, { dbName, serverSelectionTimeoutMS: 5000 }).asPromise();
  Review = getReviewModel(connection);
  await Review.init();
  app = createApp({ Review, origins: [], allowWrites: true });
});
after(async () => {
  if (connection) {
    try { await connection.dropDatabase(); } finally { await connection.close(); }
  }
});
test('empty list, persistence, validation and aggregate rating', async () => {
  const empty = await request(app).get('/api/reviews');
  assert.deepEqual(empty.body.summary, { count: 0, average: null });
  for (const rating of [5, 3]) {
    const res = await request(app).post('/api/reviews').send({ displayName: 'Demo diner', rating, comment: 'Synthetic feedback.' });
    assert.equal(res.status, 201);
    assert.equal(res.body.review.rating, rating);
    assert.ok(await Review.findById(res.body.review.id));
  }
  const invalid = await request(app).post('/api/reviews').send({ displayName: 'Demo diner', rating: 0, comment: 'Invalid rating' });
  assert.equal(invalid.status, 400);
  const list = await request(app).get('/api/reviews');
  assert.equal(list.status, 200);
  assert.equal(list.body.reviews.length, 2);
  assert.deepEqual(list.body.summary, { count: 2, average: 4 });
});
