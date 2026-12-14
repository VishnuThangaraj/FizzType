import express, {
  type Application,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import type { ApiResponse } from "@fizztype/shared";
import { env } from "./config/env.js";

const APP_START_TIME = Date.now();
const APP_VERSION = "0.1.0";

export function createApp(): Application {
  const app = express();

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

  app.use((req: Request, res: Response) => {
    res.status(404).json({
      message: `Unknown route (${req.method} ${req.path})`,
      code: "NOT_FOUND",
      data: null,
    });
  });

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      void _next;
      if (
        err instanceof SyntaxError &&
        "status" in err &&
        err.status === 400
      ) {
        res.status(400).json({
          message: "Malformed JSON request body",
          code: "BAD_REQUEST",
          data: null,
        });
        return;
      }

      const status = 500;
      const message =
        env.NODE_ENV === "production"
          ? "Internal server error"
          : err instanceof Error
            ? err.message
            : "Internal server error";
      res.status(status).json({
        message,
        code: "INTERNAL_ERROR",
        data: null,
      });
    },
  );

  return app;
}
