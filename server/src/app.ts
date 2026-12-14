import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import type { ApiResponse } from "@fizztype/shared";
import { env } from "./config/env.js";
import { httpLogger } from "./config/logger.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { errorMiddleware, notFoundHandler } from "./middleware/error.js";

const APP_START_TIME = Date.now();
const APP_VERSION = "0.1.0";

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

  app.get("/api/v1/health", (_req: Request, res: Response) => {
    const body: ApiResponse<{
      status: string;
      uptime: number;
      version: string;
    }> = {
      message: "ok",
      data: {
        status: "ok",
        uptime: Date.now() - APP_START_TIME,
        version: APP_VERSION,
      },
    };
    res.status(200).json(body);
  });

  app.use(notFoundHandler);
  app.use(errorMiddleware);

  return app;
}
