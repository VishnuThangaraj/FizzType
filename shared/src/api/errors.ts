export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR"
  | "NETWORK_ERROR";

export interface ApiResponse<T = null> {
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  message: string;
  code?: ApiErrorCode | string;
  validationErrors?: string[];
  data?: null;
}
