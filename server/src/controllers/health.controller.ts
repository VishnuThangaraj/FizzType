import type { Request, Response } from "express";
import type { ApiResponse } from "@fizztype/shared";
import { SHARED_VERSION } from "@fizztype/shared";

export interface HealthData {
  status: "ok";
  uptime: number;
  version: string;
}

export function getHealth(_req: Request, res: Response<ApiResponse<HealthData>>): void {
  res.status(200).json({
    message: "ok",
    data: {
      status: "ok",
      uptime: process.uptime(),
      version: SHARED_VERSION,
    },
  });
}
