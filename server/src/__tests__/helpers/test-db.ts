import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { connectDb, disconnectDb } from "../../config/db.js";

let mongoServer: MongoMemoryServer | null = null;
let fallbackDbCreated = false;

export async function startTestDb(): Promise<string> {
  let uri = process.env.TEST_MONGO_URI;

  if (!uri) {
    try {
      mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
    } catch {
      const dbName = `fizztype_test_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      uri = `mongodb://127.0.0.1:27017/${dbName}`;
      fallbackDbCreated = true;
    }
  }

  await connectDb(uri);
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.syncIndexes()),
  );
  return uri;
}

export async function clearTestDb(): Promise<void> {
  const collections = mongoose.connection.collections;
  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
}

export async function stopTestDb(): Promise<void> {
  if (fallbackDbCreated && mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    fallbackDbCreated = false;
  }
  await disconnectDb();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}
