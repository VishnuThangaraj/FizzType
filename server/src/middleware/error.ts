import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@fizztype/shared";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/app-error.js";

function isMongoDuplicateKeyError(err: unknown): err is { code: number; keyPattern?: Record<string, unknown> } {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function isCastError(err: unknown): err is { name: string; path?: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: unknown }).name === "CastError"
  );
}

export function notFoundMiddleware(_req: Request, res: Response<ApiErrorResponse>): void {
  res.status(404).json({
    message: "Route not found",
    code: "NOT_FOUND",
    data: null,
  });
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction,
): void {
  void _next;

  if (err instanceof AppError) {
    const payload: ApiErrorResponse = {
      message: err.expose || env.NODE_ENV !== "production" ? err.message : "Internal server error",
      code: err.code,
      data: null,
      ...(err.validationErrors ? { validationErrors: err.validationErrors } : {}),
    };
    res.status(err.statusCode).json(payload);
    return;
  }

  if (err instanceof SyntaxError && "status" in err && (err as { status?: unknown }).status === 400) {
    res.status(400).json({
      message: "Malformed JSON request body",
      code: "BAD_REQUEST",
      data: null,
    });
    return;
  }

  if (isMongoDuplicateKeyError(err)) {
    const fields = err.keyPattern ? Object.keys(err.keyPattern).join(", ") : "resource";
    res.status(409).json({
      message: `Duplicate ${fields} already exists`,
      code: "CONFLICT",
      data: null,
    });
    return;
  }

  if (isCastError(err)) {
    res.status(400).json({
      message: `Invalid identifier${err.path ? ` for ${err.path}` : ""}`,
      code: "BAD_REQUEST",
      data: null,
    });
    return;
  }

  logger.error({ err, requestId: res.locals.requestId }, "Unhandled server error");
  const message =
    env.NODE_ENV === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Unexpected server error";

  res.status(500).json({
    message,
    code: "INTERNAL_ERROR",
    data: null,
  });
}
