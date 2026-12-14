import { pathToFileURL } from "node:url";
import { connectDb, disconnectDb } from "../config/db.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { PublicStatModel, QuoteModel } from "../models/index.js";

interface SeedQuote {
  numericId: number;
  language: string;
  text: string;
  source: string;
}

const STARTER_PUBLIC_DOMAIN_QUOTES: SeedQuote[] = [
  {
    numericId: 1,
    language: "english",
    text: "You have power over your mind, not outside events. Realize this, and you will find strength.",
    source: "Marcus Aurelius, Meditations",
  },
  {
    numericId: 2,
    language: "english",
    text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
    source: "Jane Austen, Pride and Prejudice",
  },
  {
    numericId: 3,
    language: "english",
    text: "Nothing is so painful to the human mind as a great and sudden change.",
    source: "Mary Shelley, Frankenstein",
  },
  {
    numericId: 4,
    language: "english",
    text: "Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.",
    source: "Abraham Lincoln, Gettysburg Address",
  },
  {
    numericId: 5,
    language: "english",
    text: "Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.",
    source: "Herman Melville, Moby-Dick",
  },
  {
    numericId: 6,
    language: "english",
    text: "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair.",
    source: "Charles Dickens, A Tale of Two Cities",
  },
];

function classifyQuoteGroup(length: number): 0 | 1 | 2 | 3 {
  if (length <= 100) return 0;
  if (length <= 300) return 1;
  if (length <= 600) return 2;
  return 3;
}

export async function seedDatabase(): Promise<void> {
  await PublicStatModel.updateOne(
    { _id: "global" },
    {
      $setOnInsert: {
        _id: "global",
        testsStarted: 0,
        testsCompleted: 0,
        timeTyping: 0,
        speedHistogram: {},
      },
    },
    { upsert: true },
  );

  for (const quote of STARTER_PUBLIC_DOMAIN_QUOTES) {
    const length = quote.text.length;
    await QuoteModel.updateOne(
      { numericId: quote.numericId },
      {
        $setOnInsert: {
          numericId: quote.numericId,
          language: quote.language,
          text: quote.text,
          source: quote.source,
          length,
          group: classifyQuoteGroup(length),
          approved: true,
          submittedBy: null,
          ratingSum: 0,
          ratingCount: 0,
        },
      },
      { upsert: true },
    );
  }
}

async function runCli(): Promise<void> {
  if (!env.MONGO_URI) {
    throw new Error("MONGO_URI is required to run database seed");
  }
  await connectDb(env.MONGO_URI);
  try {
    await seedDatabase();
    logger.info("Seed completed successfully");
  } finally {
    await disconnectDb();
  }
}

const isDirectEntry =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectEntry) {
  runCli().catch((err) => {
    logger.error({ err }, "Seed failed");
    process.exit(1);
  });
}
