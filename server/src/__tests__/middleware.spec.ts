import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { errorMiddleware } from "../middleware/error.js";
import { createRateLimiter } from "../middleware/rate-limit.js";
import { requestIdMiddleware } from "../middleware/request-id.js";

function buildTestRouterApp() {
  const app = express();
  app.use(requestIdMiddleware);
  app.use(express.json());

  app.post(
    "/test-validate",
    validate({
      body: z.object({ count: z.number().int().positive() }).strict(),
    }),
    (req, res) => {
      res.status(200).json({ count: req.body.count });
    },
  );

  app.get("/test-dup", (_req, _res, next) => {
    const err = Object.assign(new Error("E11000 duplicate key"), {
      code: 11000,
    });
    next(err);
  });

  app.get("/test-cast", (_req, _res, next) => {
    const err = new Error("Cast to ObjectId failed");
    err.name = "CastError";
    next(err);
  });

  app.get("/test-crash", () => {
    throw new Error("Sensitive internal detail");
  });

  app.get(
    "/test-limit",
    createRateLimiter({ windowMs: 60_000, limit: 2 }),
    (_req, res) => {
      res.status(200).json({ ok: true });
    },
  );

  app.use(errorMiddleware);
  return app;
}

describe("Server middlewares", () => {
  const app = buildTestRouterApp();

  it("attaches x-request-id header", async () => {
    const res = await request(app).get("/test-limit");
    expect(res.headers["x-request-id"]).toBeTruthy();
  });

  it("returns 422 with validationErrors on invalid Zod body", async () => {
    const res = await request(app)
      .post("/test-validate")
      .send({ count: -1 });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("VALIDATION_ERROR");
    expect(Array.isArray(res.body.validationErrors)).toBe(true);
    expect(res.body.validationErrors[0]).toContain("count");
  });

  it("maps Mongo 11000 duplicate key to 409 CONFLICT", async () => {
    const res = await request(app).get("/test-dup");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("CONFLICT");
  });

  it("maps Mongoose CastError to 400 BAD_REQUEST", async () => {
    const res = await request(app).get("/test-cast");
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("BAD_REQUEST");
  });

  it("returns 500 on unhandled error", async () => {
    const res = await request(app).get("/test-crash");
    expect(res.status).toBe(500);
    expect(res.body.code).toBe("INTERNAL_ERROR");
  });

  it("enforces rate limits with 429 RATE_LIMITED", async () => {
    const rlApp = buildTestRouterApp();
    await request(rlApp).get("/test-limit").expect(200);
    await request(rlApp).get("/test-limit").expect(200);
    const blocked = await request(rlApp).get("/test-limit");
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe("RATE_LIMITED");
  });
});
