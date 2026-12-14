import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { httpLogger } from "./config/logger.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { errorMiddleware, notFoundHandler } from "./middleware/error.js";
import { getHealth } from "./controllers/health.controller.js";

export function createApp(): Application {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(httpLogger);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/v1/health", getHealth);

  app.use(notFoundHandler);
  app.use(errorMiddleware);

  return app;
}
