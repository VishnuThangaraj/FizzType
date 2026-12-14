import mongoose from "mongoose";
import { logger } from "./logger.js";

export type DbStatus = "disconnected" | "connected" | "connecting" | "disconnecting";

export function getDbStatus(): DbStatus {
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

export async function connectDb(uri: string): Promise<typeof mongoose> {
  mongoose.set("sanitizeFilter", true);
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  logger.info("Connected to MongoDB");
  return conn;
}

export async function disconnectDb(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("Disconnected from MongoDB");
  }
}
