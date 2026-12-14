import { Types } from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  ApeKeyModel,
  ConfigModel,
  ConnectionModel,
  QuoteRatingModel,
  ResultModel,
  UserModel,
} from "../models/index.js";
import { startTestDb, type TestDbHandle } from "./helpers/test-db.js";

describe("Mongoose models & indexes", () => {
  let testDb: TestDbHandle | undefined;

  beforeAll(async () => {
    testDb = await startTestDb();
    await Promise.all([
      UserModel.syncIndexes(),
      ApeKeyModel.syncIndexes(),
      QuoteRatingModel.syncIndexes(),
      ConnectionModel.syncIndexes(),
    ]);
  }, 60_000);

  afterAll(async () => {
    await testDb?.cleanup();
  });

  beforeEach(async () => {
    await Promise.all([
      UserModel.deleteMany({}),
      ResultModel.deleteMany({}),
      ConfigModel.deleteMany({}),
      ApeKeyModel.deleteMany({}),
      QuoteRatingModel.deleteMany({}),
      ConnectionModel.deleteMany({}),
    ]);
  });

  it("enforces case-insensitive unique username and excludes select:false fields", async () => {
    const u = await UserModel.create({
      name: "Alice",
      email: "alice@example.com",
      passwordHash: "hashed-pw",
    });

    const fetched = await UserModel.findById(u._id).lean();
    expect(fetched?.nameLower).toBe("alice");
    expect(fetched?.passwordHash).toBeUndefined();

    await expect(
      UserModel.create({
        name: "ALICE",
        email: "alice2@example.com",
        passwordHash: "x",
      }),
    ).rejects.toThrow();
  });

  it("rejects self-connections and duplicate quote ratings", async () => {
    const uid = new Types.ObjectId();
    await expect(
      ConnectionModel.create({
        initiatorUid: uid,
        receiverUid: uid,
      }),
    ).rejects.toThrow("Cannot create connection with yourself");

    await QuoteRatingModel.create({ quoteId: 1, uid, rating: 5 });
    await expect(
      QuoteRatingModel.create({ quoteId: 1, uid, rating: 4 }),
    ).rejects.toThrow();
  });

  it("hides keyHash on ApeKey queries by default", async () => {
    const uid = new Types.ObjectId();
    const key = await ApeKeyModel.create({
      uid,
      name: "CLI",
      keyHash: "sha256-secret-hash",
      keyPrefix: "ft_1234",
    });
    const found = await ApeKeyModel.findById(key._id).lean();
    expect(found?.name).toBe("CLI");
    expect(found?.keyHash).toBeUndefined();
  });
});
