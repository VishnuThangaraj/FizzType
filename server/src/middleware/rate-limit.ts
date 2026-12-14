import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";

export interface RateLimitOptions {
  windowMs: number;
  limit: number;
  message?: string;
}

export function createRateLimiter(
  options: RateLimitOptions,
): RateLimitRequestHandler {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        message: options.message ?? "Too many requests, please try again later",
        code: "RATE_LIMITED",
        data: null,
      });
    },
  });
}
