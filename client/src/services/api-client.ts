import type { ApiErrorCode, ApiErrorResponse, ApiResponse } from "@fizztype/shared";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly validationErrors?: string[];

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    validationErrors?: string[],
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.validationErrors = validationErrors;
  }
}

export interface ApiAuthHooks {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onAuthFailure?: () => void;
}

let authHooks: ApiAuthHooks | null = null;
let inflightRefresh: Promise<string | null> | null = null;

export function configureApiAuth(hooks: ApiAuthHooks | null): void {
  authHooks = hooks;
  inflightRefresh = null;
}

async function runSingleFlightRefresh(): Promise<string | null> {
  if (!authHooks) return null;
  if (!inflightRefresh) {
    inflightRefresh = authHooks.refreshAccessToken().finally(() => {
      inflightRefresh = null;
    });
  }
  return inflightRefresh;
}

export interface RequestOptions {
  skipAuth?: boolean;
  skipRefreshRetry?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  try {
    const json = (await res.json()) as Partial<ApiErrorResponse>;
    return new ApiClientError(
      res.status,
      json.code ?? (res.status === 422 ? "VALIDATION_ERROR" : "INTERNAL_ERROR"),
      json.message ?? res.statusText ?? "Request failed",
      json.validationErrors,
    );
  } catch {
    return new ApiClientError(
      res.status,
      res.status >= 500 ? "NETWORK_ERROR" : "BAD_REQUEST",
      res.statusText || `Request failed with status ${res.status}`,
    );
  }
}

async function executeRequest<T>(
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  if (!options.skipAuth && authHooks) {
    const token = authHooks.getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "include",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network request failed";
    throw new ApiClientError(0, "NETWORK_ERROR", message);
  }

  if (
    res.status === 401 &&
    !options.skipAuth &&
    !options.skipRefreshRetry &&
    authHooks
  ) {
    const nextToken = await runSingleFlightRefresh();
    if (nextToken) {
      return executeRequest<T>(method, path, body, {
        ...options,
        skipRefreshRetry: true,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${nextToken}`,
        },
      });
    }
    authHooks.onAuthFailure?.();
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const payload = (await res.json()) as ApiResponse<T>;
  return payload.data as T;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    executeRequest<T>("GET", path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    executeRequest<T>("POST", path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    executeRequest<T>("PATCH", path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    executeRequest<T>("PUT", path, body, options),
  del: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    executeRequest<T>("DELETE", path, body, options),
};
