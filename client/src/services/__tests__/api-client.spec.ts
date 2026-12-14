import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, ApiClientError, configureApiAuth } from "../api-client";

describe("apiClient", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    configureApiAuth(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses 200 ApiResponse envelopes", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: "ok", data: { status: "ok" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const data = await apiClient.get<{ status: string }>("/api/v1/health");
    expect(data).toEqual({ status: "ok" });
  });

  it("throws ApiClientError with validationErrors on 422", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          data: null,
          validationErrors: ['"email" Required'],
        }),
        { status: 422, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(apiClient.post("/api/v1/auth/login", {})).rejects.toMatchObject({
      name: "ApiClientError",
      status: 422,
      code: "VALIDATION_ERROR",
      validationErrors: ['"email" Required'],
    });
  });

  it("performs single-flight token refresh and retries once on 401", async () => {
    let token = "expired-token";
    const refreshMock = vi.fn(async () => {
      token = "fresh-token";
      return token;
    });

    configureApiAuth({
      getAccessToken: () => token,
      refreshAccessToken: refreshMock,
    });

    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ message: "Expired", code: "UNAUTHORIZED", data: null }),
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ message: "Expired", code: "UNAUTHORIZED", data: null }),
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "ok", data: { ok: 1 } }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "ok", data: { ok: 2 } }), { status: 200 }),
      );

    const [a, b] = await Promise.all([
      apiClient.get<{ ok: number }>("/api/v1/a"),
      apiClient.get<{ ok: number }>("/api/v1/b"),
    ]);

    expect(a).toEqual({ ok: 1 });
    expect(b).toEqual({ ok: 2 });
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("converts network failures and non-JSON 502 responses into ApiClientError", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(apiClient.get("/api/v1/health")).rejects.toBeInstanceOf(ApiClientError);

    fetchMock.mockResolvedValueOnce(
      new Response("<html>Bad Gateway</html>", { status: 502, statusText: "Bad Gateway" }),
    );
    await expect(apiClient.get("/api/v1/health")).rejects.toMatchObject({
      status: 502,
      code: "NETWORK_ERROR",
    });
  });
});
