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

export interface ApiResponse<T = unknown> {
  message: string;
  data: T | null;
}

export interface ApiErrorResponse {
  message: string;
  code: ApiErrorCode;
  data: null;
  validationErrors?: string[];
}

export interface ValidationErrorResponse {
  message: string;
  code?: ApiErrorCode;
  validationErrors: string[];
}
