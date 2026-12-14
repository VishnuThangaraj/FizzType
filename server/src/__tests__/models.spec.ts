import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  ApeKeyModel,
  ConfigModel,
  ConnectionModel,
  PublicStatModel,
  QuoteModel,
  QuoteRatingModel,
  ResultModel,
  UserModel,
} from "../models/index.js";
import { clearTestDb, startTestDb, stopTestDb } from "./helpers/test-db.js";

describe("Mongoose models & indexes", () => {
  beforeAll(async () => {
    await startTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await stopTestDb();
  });

  it("enforces unique email and case-insensitive username, and hides passwordHash by default", async () => {
    const alice = await UserModel.create({
      name: "Alice",
      email: "Alice@Example.com",
      passwordHash: "$2b$12$hashedpasswordvalue",
    });

    const fetched = await UserModel.findById(alice._id);
    expect(fetched?.name).toBe("Alice");
    expect(fetched?.email).toBe("alice@example.com");
    expect(fetched?.passwordHash).toBeUndefined();

    const withSecret = await UserModel.findById(alice._id).select("+passwordHash");
    expect(withSecret?.passwordHash).toBe("$2b$12$hashedpasswordvalue");

    await expect(
      UserModel.create({
        name: "alice",
        email: "other@example.com",
      }),
    ).rejects.toMatchObject({ code: 11000 });

    await expect(
      UserModel.create({
        name: "Bob",
        email: "alice@example.com",
      }),
    ).rejects.toMatchObject({ code: 11000 });
  });

  it("hides ApeKey keyHash by default and enforces uniqueness", async () => {
    const user = await UserModel.create({ name: "KeyOwner", email: "key@example.com" });
    const created = await ApeKeyModel.create({
      uid: user._id,
      name: "CLI key",
      keyHash: "sha256-unique-hash-value",
      keyPrefix: "ft_12345",
    });

    const queried = await ApeKeyModel.findById(created._id);
    expect(queried?.keyHash).toBeUndefined();

    await expect(
      ApeKeyModel.create({
        uid: user._id,
        name: "Duplicate hash",
        keyHash: "sha256-unique-hash-value",
        keyPrefix: "ft_12345",
      }),
    ).rejects.toMatchObject({ code: 11000 });
  });

  it("prevents self-connections and duplicate QuoteRatings", async () => {
    const user1 = await UserModel.create({ name: "UserOne", email: "u1@example.com" });
    const user2 = await UserModel.create({ name: "UserTwo", email: "u2@example.com" });

    await expect(
      ConnectionModel.create({
        initiatorUid: user1._id,
        receiverUid: user1._id,
      }),
    ).rejects.toThrow("Cannot create a connection with yourself");

    const conn = await ConnectionModel.create({
      initiatorUid: user1._id,
      receiverUid: user2._id,
    });
    expect(conn.status).toBe("pending");

    await QuoteModel.create({
      numericId: 1,
      language: "english",
      text: "To be, or not to be, that is the question whether tis nobler.",
      source: "Hamlet",
      length: 62,
      group: 0,
      approved: true,
    });

    await QuoteRatingModel.create({ quoteId: 1, uid: user1._id, rating: 5 });
    await expect(
      QuoteRatingModel.create({ quoteId: 1, uid: user1._id, rating: 4 }),
    ).rejects.toMatchObject({ code: 11000 });

    await ConfigModel.create({ uid: user1._id, config: { mode: "time", time: 15 } });
    await ResultModel.create({
      uid: user1._id,
      wpm: 80,
      rawWpm: 85,
      acc: 96,
      consistency: 85,
      charStats: [100, 2, 0, 0],
      charTotal: 102,
      mode: "time",
      mode2: "15",
      language: "english",
      testDuration: 15,
      timestamp: Date.now(),
    });
    await PublicStatModel.create({ _id: "global", testsStarted: 1, testsCompleted: 1, timeTyping: 15 });
  });
});
