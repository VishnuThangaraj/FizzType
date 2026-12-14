import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { errorMiddleware, notFoundMiddleware } from "../middleware/error.js";
import { createRateLimiter } from "../middleware/rate-limit.js";
import { requestIdMiddleware } from "../middleware/request-id.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../utils/app-error.js";

function buildTestApp() {
  const app = express();
  app.use(requestIdMiddleware);
  app.use(express.json());

  app.post(
    "/echo",
    validate({
      body: z.object({ name: z.string().min(3) }).strict(),
      query: z.object({ page: z.coerce.number().int().min(1).default(1) }),
    }),
    (req, res) => {
      res.status(200).json({ body: req.body, query: res.locals.validated.query });
    },
  );

  app.get("/dup", () => {
    const err = Object.assign(new Error("E11000"), { code: 11000, keyPattern: { email: 1 } });
    throw err;
  });

  app.get("/cast", () => {
    const err = Object.assign(new Error("Cast failed"), { name: "CastError", path: "_id" });
    throw err;
  });

  app.get("/app-err", () => {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  });

  app.get("/boom", () => {
    throw new Error("Sensitive database connection string leak");
  });

  app.get(
    "/limited",
    createRateLimiter({ windowMs: 60_000, max: 2 }),
    (_req, res) => {
      res.status(200).json({ ok: true });
    },
  );

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}

describe("Server middleware", () => {
  it("validates body and query and returns 422 on invalid input", async () => {
    const app = buildTestApp();
    const okRes = await request(app).post("/echo?page=2").send({ name: "alice" });
    expect(okRes.status).toBe(200);
    expect(okRes.body).toEqual({ body: { name: "alice" }, query: { page: 2 } });
    expect(okRes.headers["x-request-id"]).toBeTruthy();

    const badRes = await request(app).post("/echo").send({ name: "a" });
    expect(badRes.status).toBe(422);
    expect(badRes.body.code).toBe("VALIDATION_ERROR");
    expect(badRes.body.validationErrors.length).toBeGreaterThan(0);
  });

  it("maps malformed JSON to 400, duplicate key 11000 to 409, CastError to 400, and AppError", async () => {
    const app = buildTestApp();

    const jsonRes = await request(app)
      .post("/echo")
      .set("Content-Type", "application/json")
      .send("{invalid");
    expect(jsonRes.status).toBe(400);
    expect(jsonRes.body.code).toBe("BAD_REQUEST");

    const dupRes = await request(app).get("/dup");
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.code).toBe("CONFLICT");

    const castRes = await request(app).get("/cast");
    expect(castRes.status).toBe(400);
    expect(castRes.body.code).toBe("BAD_REQUEST");

    const authRes = await request(app).get("/app-err");
    expect(authRes.status).toBe(401);
    expect(authRes.body).toEqual({
      message: "Authentication required",
      code: "UNAUTHORIZED",
      data: null,
    });
  });

  it("enforces rate limit 429", async () => {
    const app = buildTestApp();
    expect((await request(app).get("/limited")).status).toBe(200);
    expect((await request(app).get("/limited")).status).toBe(200);
    const limited = await request(app).get("/limited");
    expect(limited.status).toBe(429);
    expect(limited.body.code).toBe("RATE_LIMITED");
  });

  it("hides internal error message in production", async () => {
    const prevEnv = process.env.NODE_ENV;
    const { env } = await import("../config/env.js");
    const mutableEnv = env as { NODE_ENV: string };
    const orig = mutableEnv.NODE_ENV;
    mutableEnv.NODE_ENV = "production";
    try {
      const app = buildTestApp();
      const res = await request(app).get("/boom");
      expect(res.status).toBe(500);
      expect(res.body.message).toBe("Internal server error");
    } finally {
      mutableEnv.NODE_ENV = orig;
      process.env.NODE_ENV = prevEnv;
    }
  });
});
