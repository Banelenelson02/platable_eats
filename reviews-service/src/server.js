import mongoose from 'mongoose';
import { loadConfig } from './config.js';
import { getReviewModel } from './models/Review.js';
import { createApp } from './app.js';

async function main() {
  const config = loadConfig();
  await mongoose.connect(config.uri, { dbName: config.dbName, serverSelectionTimeoutMS: 5000, bufferCommands: false });
  const Review = getReviewModel(mongoose.connection);
  await Review.init();
  const app = createApp({ Review, origins: config.origins, allowWrites: config.allowWrites,
    isReady: () => mongoose.connection.readyState === 1 });
  const server = app.listen(config.port, config.host, () => console.log('Reviews service listening on port ' + config.port));
  server.once('error', async () => {
    console.error('Reviews server failed to listen');
    process.exitCode = 1;
    await mongoose.disconnect().catch(() => {});
  });
  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    server.close(async error => {
      if (error) process.exitCode = 1;
      await mongoose.disconnect().catch(() => { process.exitCode = 1; });
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
main().catch(async () => {
  console.error('Reviews startup failed. Check environment and MongoDB availability.');
  process.exitCode = 1;
  await mongoose.disconnect().catch(() => {});
});
