import { describe, expect, it } from "vitest";
import { toBritishEnglish } from "@fizztype/shared";
import {
  appendMoreWords,
  generateWords,
  type QuoteAsset,
} from "../words-generator";

function makeSeededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("Words & quotes generator", () => {
  it("generates exact word counts in words mode with no consecutive duplicates", () => {
    const rng = makeSeededRng(7);
    const pool = ["alpha", "beta", "gamma", "delta"];
    const result = generateWords(
      {
        mode: "words",
        time: 15,
        words: 50,
        quoteLength: [1],
        language: "english",
        punctuation: false,
        numbers: false,
        britishEnglish: false,
      },
      pool,
      [],
      rng,
    );

    expect(result.words).toHaveLength(50);
    for (let i = 1; i < result.words.length; i++) {
      expect(result.words[i]).not.toBe(result.words[i - 1]);
    }
  });

  it("appends batches beyond 500 words without consecutive duplicates", () => {
    const rng = makeSeededRng(99);
    const pool = ["one", "two", "three", "four", "five"];
    let words = generateWords(
      {
        mode: "time",
        time: 120,
        words: 25,
        quoteLength: [1],
        language: "english",
        punctuation: false,
        numbers: false,
        britishEnglish: false,
      },
      pool,
      [],
      rng,
    ).words;

    while (words.length < 550) {
      words = words.concat(
        appendMoreWords(
          words,
          100,
          { punctuation: false, numbers: false, britishEnglish: false },
          pool,
          rng,
        ),
      );
    }

    expect(words.length).toBeGreaterThanOrEqual(550);
    for (let i = 1; i < words.length; i++) {
      expect(words[i]).not.toBe(words[i - 1]);
    }
  });

  it("injects punctuation, numbers, and British English spellings", () => {
    const rng = makeSeededRng(123);
    const result = generateWords(
      {
        mode: "words",
        time: 15,
        words: 30,
        quoteLength: [1],
        language: "english",
        punctuation: true,
        numbers: true,
        britishEnglish: true,
      },
      ["color", "flavor", "analyze", "center"],
      [],
      rng,
    );

    const joined = result.words.join(" ");
    expect(/[.,!?;:"()-]/.test(joined)).toBe(true);
    expect(/\d+/.test(joined)).toBe(true);
    expect(toBritishEnglish("Color")).toBe("Colour");
    expect(toBritishEnglish("analyze")).toBe("analyse");
  });

  it("supports quote filtering, custom text pipe delimiter, and zen mode", () => {
    const quotes: QuoteAsset[] = [
      { id: 1, text: "Short quote here.", source: "A", length: 17 },
      {
        id: 2,
        text: "A".repeat(150),
        source: "B",
        length: 150,
      },
    ];

    const quoteRes = generateWords(
      {
        mode: "quote",
        time: 15,
        words: 25,
        quoteLength: [0],
        language: "english",
        punctuation: false,
        numbers: false,
        britishEnglish: false,
      },
      [],
      quotes,
      makeSeededRng(1),
    );
    expect(quoteRes.quote?.id).toBe(1);

    const customRes = generateWords(
      {
        mode: "custom",
        time: 15,
        words: 25,
        quoteLength: [1],
        language: "english",
        punctuation: false,
        numbers: false,
        britishEnglish: false,
        customText: {
          text: ["first phrase | second phrase"],
          mode: "simple",
          limit: { mode: "none", value: 0 },
          pipeDelimiter: true,
        },
      },
      [],
      [],
    );
    expect(customRes.words).toEqual(["first phrase", "second phrase"]);

    const zenRes = generateWords({
      mode: "zen",
      time: 15,
      words: 25,
      quoteLength: [1],
      language: "english",
      punctuation: false,
      numbers: false,
      britishEnglish: false,
    });
    expect(zenRes.words).toEqual([]);
  });
});
