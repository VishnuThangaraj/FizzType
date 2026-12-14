import type { Response } from "express";
import type { ApiResponse } from "@fizztype/shared";

export function sendSuccess<T>(
  res: Response,
  message: string,
  data: T,
  statusCode = 200,
): void {
  const payload: ApiResponse<T> = { message, data };
  res.status(statusCode).json(payload);
}
