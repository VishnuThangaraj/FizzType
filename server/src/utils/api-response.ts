import type { Response } from "express";
import type { ApiResponse } from "@fizztype/shared";

export function ok<T>(
  res: Response<ApiResponse<T>>,
  message: string,
  data: T,
  statusCode = 200,
): void {
  res.status(statusCode).json({
    message,
    data,
  });
}
