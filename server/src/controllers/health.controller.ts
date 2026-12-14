import type { Request, Response } from "express";
import type { ApiResponse } from "@fizztype/shared";
import { SHARED_VERSION } from "@fizztype/shared";
import { getDbStatus, type DbConnectionStatus } from "../config/db.js";

export interface HealthData {
  status: "ok";
  db: DbConnectionStatus;
  uptime: number;
  version: string;
}

export function getHealth(_req: Request, res: Response<ApiResponse<HealthData>>): void {
  res.status(200).json({
    message: "ok",
    data: {
      status: "ok",
      db: getDbStatus(),
      uptime: process.uptime(),
      version: SHARED_VERSION,
    },
  });
}
