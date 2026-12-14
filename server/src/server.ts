import { createApp } from "./app.js";
import { connectDb, disconnectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function start(): Promise<void> {
  if (env.SKIP_DB !== "true") {
    if (!env.MONGO_URI) {
      throw new Error("MONGO_URI is required unless SKIP_DB=true");
    }
    await connectDb(env.MONGO_URI);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, "FizzType server listening");
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, "Shutting down FizzType server");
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
