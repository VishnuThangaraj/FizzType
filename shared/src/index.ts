export const SHARED_VERSION = "0.1.0";

export interface ApiResponse<T = null> {
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  message: string;
  code?: string;
  validationErrors?: string[];
  data?: null;
}
