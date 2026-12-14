export const SHARED_VERSION = "0.1.0";

export interface ApiResponse<T = unknown> {
  message: string;
  data: T | null;
}

export interface ValidationErrorResponse {
  message: string;
  validationErrors: string[];
}
