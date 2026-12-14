import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@fizztype/shared";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError } from "../utils/app-error.js";

function isMongoDuplicateError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function isMongooseCastError(err: unknown): boolean {
  return err instanceof Error && err.name === "CastError";
}

export function notFoundHandler(req: Request, res: Response): void {
  const payload: ApiErrorResponse = {
    message: `Unknown route (${req.method} ${req.path})`,
    code: "NOT_FOUND",
    data: null,
  };
  res.status(404).json(payload);
}

export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  void next;

  if (err instanceof AppError) {
    const payload: ApiErrorResponse = {
      message:
        err.expose || env.NODE_ENV !== "production"
          ? err.message
          : "Internal server error",
      code: err.code,
      data: null,
      ...(err.validationErrors !== undefined
        ? { validationErrors: err.validationErrors }
        : {}),
    };
    res.status(err.statusCode).json(payload);
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: unknown }).status === 400
  ) {
    res.status(400).json({
      message: "Malformed JSON request body",
      code: "BAD_REQUEST",
      data: null,
    } satisfies ApiErrorResponse);
    return;
  }

  if (isMongoDuplicateError(err)) {
    res.status(409).json({
      message: "Resource already exists",
      code: "CONFLICT",
      data: null,
    } satisfies ApiErrorResponse);
    return;
  }

  if (isMongooseCastError(err)) {
    res.status(400).json({
      message: "Invalid resource identifier",
      code: "BAD_REQUEST",
      data: null,
    } satisfies ApiErrorResponse);
    return;
  }

  logger.error({ err, path: req.path, method: req.method }, "Unhandled error");

  const message =
    env.NODE_ENV === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Internal server error";

  res.status(500).json({
    message,
    code: "INTERNAL_ERROR",
    data: null,
  } satisfies ApiErrorResponse);
}
