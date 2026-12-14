import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";

describe("GET /api/v1/health", () => {
  const app = createApp();

  it("returns 200 with health metadata", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("ok");
    expect(res.body.data.status).toBe("ok");
    expect(typeof res.body.data.uptime).toBe("number");
    expect(typeof res.body.data.version).toBe("string");
  });

  it("returns 404 JSON without stack traces on unknown paths", async () => {
    const res = await request(app).get("/api/v1/nonexistent");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      message: "Route not found",
      code: "NOT_FOUND",
      data: null,
    });
  });
});
