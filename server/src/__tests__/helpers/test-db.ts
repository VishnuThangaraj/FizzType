import "dotenv/config";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDb, disconnectDb } from "../../config/db.js";

export interface TestDbHandle {
  uri: string;
  cleanup: () => Promise<void>;
}

function hasSystemLibSsl3(): boolean {
  return (
    existsSync("/usr/lib/x86_64-linux-gnu/libssl.so.3") ||
    existsSync("/lib/x86_64-linux-gnu/libssl.so.3")
  );
}

function buildEphemeralTestUri(baseUri: string): { uri: string; dbName: string } {
  const dbName = `fizztype_test_${randomUUID().replace(/-/g, "")}`;
  const parsed = new URL(baseUri);
  parsed.pathname = `/${dbName}`;
  return { uri: parsed.toString(), dbName };
}

export async function startTestDb(): Promise<TestDbHandle> {
  if (process.env.TEST_MONGO_URI) {
    const uri = process.env.TEST_MONGO_URI;
    await connectDb(uri);
    return {
      uri,
      cleanup: async () => {
        if (mongoose.connection.name.startsWith("fizztype_test_")) {
          await mongoose.connection.dropDatabase();
        }
        await disconnectDb();
      },
    };
  }

  if (hasSystemLibSsl3()) {
    try {
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await connectDb(uri);
      return {
        uri,
        cleanup: async () => {
          await disconnectDb();
          await mongoServer.stop();
        },
      };
    } catch {
      // Fall through to MONGO_URI ephemeral test database
    }
  }

  if (process.env.MONGO_URI) {
    const { uri, dbName } = buildEphemeralTestUri(process.env.MONGO_URI);
    await connectDb(uri);
    return {
      uri,
      cleanup: async () => {
        if (mongoose.connection.name === dbName) {
          await mongoose.connection.dropDatabase();
        }
        await disconnectDb();
      },
    };
  }

  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await connectDb(uri);
  return {
    uri,
    cleanup: async () => {
      await disconnectDb();
      await mongoServer.stop();
    },
  };
}
