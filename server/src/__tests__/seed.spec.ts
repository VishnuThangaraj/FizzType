import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PublicStatModel, QuoteModel } from "../models/index.js";
import { seedDatabase } from "../scripts/seed.js";
import { clearTestDb, startTestDb, stopTestDb } from "./helpers/test-db.js";

describe("seedDatabase", () => {
  beforeAll(async () => {
    await startTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await stopTestDb();
  });

  it("is idempotent across repeated runs", async () => {
    await seedDatabase();
    await seedDatabase();

    const globalStats = await PublicStatModel.findById("global");
    expect(globalStats).not.toBeNull();
    expect(globalStats?.testsCompleted).toBe(0);

    const quotesCount = await QuoteModel.countDocuments();
    expect(quotesCount).toBe(6);
  });
});
