import type { Request, Response } from "express";
import { getDbStatus, type DbStatus } from "../config/db.js";
import { sendSuccess } from "../utils/api-response.js";

const APP_START_TIME = Date.now();
const APP_VERSION = "0.1.0";

export function getHealth(_req: Request, res: Response): void {
  const data: {
    status: string;
    db: DbStatus;
    uptime: number;
    version: string;
  } = {
    status: "ok",
    db: getDbStatus(),
    uptime: Date.now() - APP_START_TIME,
    version: APP_VERSION,
  };
  sendSuccess(res, "ok", data);
}
