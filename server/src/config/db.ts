import mongoose from "mongoose";
import { logger } from "./logger.js";

export type DbConnectionStatus = "connected" | "connecting" | "disconnected" | "disconnecting";

export async function connectDb(uri: string): Promise<void> {
  mongoose.set("sanitizeFilter", true);

  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(uri);
  logger.info("Connected to MongoDB");
}

export async function disconnectDb(): Promise<void> {
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
  logger.info("Disconnected from MongoDB");
}

export function getDbStatus(): DbConnectionStatus {
  switch (mongoose.connection.readyState) {
    case 1:
      return "connected";
    case 2:
      return "connecting";
    case 3:
      return "disconnecting";
    default:
      return "disconnected";
  }
}
