import express, { type Application, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { getHealth } from "./controllers/health.controller.js";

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

  app.get("/api/v1/health", getHealth);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      message: "Route not found",
      code: "NOT_FOUND",
      data: null,
    });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    const isSyntaxError =
      err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400;
    if (isSyntaxError) {
      res.status(400).json({
        message: "Malformed JSON request body",
        code: "BAD_REQUEST",
        data: null,
      });
      return;
    }

    res.status(500).json({
      message: env.NODE_ENV === "production" ? "Internal server error" : "Unexpected server error",
      code: "INTERNAL_ERROR",
      data: null,
    });
  });

  return app;
}
