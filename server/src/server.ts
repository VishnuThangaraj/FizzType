import { createApp } from "./app.js";
import { connectDb, disconnectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { initCache } from "./config/redis.js";

async function start() {
  initCache();
  if (env.MONGO_URI) {
    await connectDb(env.MONGO_URI);
  } else {
    logger.warn("MONGO_URI is not set; starting without database connection");
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`FizzType server listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal: string) => {
    logger.info(`Received ${signal}, closing server...`);
    server.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
