import {
  applyPunctuationAndNumbers,
  DEFAULT_ENGLISH_WORDS,
  SUPPORTED_LANGUAGES,
  toBritishEnglish,
  type CustomTextSettings,
  type Mode,
  type RngFn,
} from "@fizztype/shared";

export interface QuoteAsset {
  id: number;
  text: string;
  source: string;
  length: number;
}

export interface WordGeneratorOptions {
  mode: Mode;
  time: number;
  words: number;
  quoteLength: number[];
  language: string;
  punctuation: boolean;
  numbers: boolean;
  britishEnglish: boolean;
  customText?: CustomTextSettings;
  specificQuoteId?: number;
}

export interface GeneratedTestWords {
  words: string[];
  quote?: QuoteAsset;
  previousLastWord?: string;
}

const wordlistCache = new Map<string, string[]>();
const quotesCache = new Map<string, QuoteAsset[]>();

export function getCachedLanguageWordlist(languageId: string): string[] {
  return wordlistCache.get(languageId) ?? DEFAULT_ENGLISH_WORDS;
}

export function getCachedQuotesForLanguage(languageId = "english"): QuoteAsset[] {
  const key = languageId.startsWith("english") ? "english" : languageId;
  return quotesCache.get(key) ?? [];
}

export async function loadLanguageWordlist(languageId: string): Promise<string[]> {
  if (wordlistCache.has(languageId)) {
    return wordlistCache.get(languageId)!;
  }

  const spec = SUPPORTED_LANGUAGES.find((l) => l.id === languageId);
  if (!spec) {
    return DEFAULT_ENGLISH_WORDS;
  }

  try {
    const res = await fetch(spec.wordlistFile);
    if (!res.ok) return DEFAULT_ENGLISH_WORDS;
    const json = (await res.json()) as { words?: string[] };
    if (Array.isArray(json.words) && json.words.length > 0) {
      wordlistCache.set(languageId, json.words);
      return json.words;
    }
    return DEFAULT_ENGLISH_WORDS;
  } catch {
    return DEFAULT_ENGLISH_WORDS;
  }
}

export async function loadQuotesForLanguage(languageId = "english"): Promise<QuoteAsset[]> {
  const key = languageId.startsWith("english") ? "english" : languageId;
  if (quotesCache.has(key)) {
    return quotesCache.get(key)!;
  }

  try {
    const res = await fetch(`/quotes/${key}.json`);
    if (!res.ok) return [];
    const json = (await res.json()) as { quotes?: QuoteAsset[] };
    const quotes = Array.isArray(json.quotes) ? json.quotes : [];
    quotesCache.set(key, quotes);
    return quotes;
  } catch {
    return [];
  }
}

export function shuffleArray<T>(items: T[], rng: RngFn = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function pickRandomWords(
  pool: string[],
  count: number,
  options: {
    britishEnglish?: boolean;
    previousWord?: string;
    rng?: RngFn;
  } = {},
): string[] {
  const rng = options.rng ?? Math.random;
  const source = pool.length > 0 ? pool : DEFAULT_ENGLISH_WORDS;
  const result: string[] = [];
  let prev = options.previousWord;

  for (let i = 0; i < count; i++) {
    let candidate = source[Math.floor(rng() * source.length)]!;
    if (source.length > 1) {
      let guard = 0;
      while (candidate === prev && guard < 10) {
        candidate = source[Math.floor(rng() * source.length)]!;
        guard += 1;
      }
    }
    prev = candidate;
    result.push(options.britishEnglish ? toBritishEnglish(candidate) : candidate);
  }

  return result;
}

function classifyQuoteGroup(length: number): number {
  if (length <= 100) return 0;
  if (length <= 300) return 1;
  if (length <= 600) return 2;
  return 3;
}

function tokenizeCustomText(custom: CustomTextSettings, rng: RngFn): string[] {
  const rawTokens = custom.pipeDelimiter
    ? custom.text
        .join("|")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
    : custom.text
        .flatMap((t) => t.split(/\s+/))
        .map((s) => s.trim())
        .filter(Boolean);

  const tokens = rawTokens.length > 0 ? rawTokens : ["custom"];
  const limitCount =
    custom.limit.mode === "word" || custom.limit.mode === "section"
      ? Math.max(1, custom.limit.value || tokens.length)
      : tokens.length;

  if (custom.mode === "simple") {
    return custom.limit.mode === "word" ? tokens.slice(0, limitCount) : tokens;
  }

  if (custom.mode === "shuffle") {
    const shuffled = shuffleArray(tokens, rng);
    return custom.limit.mode === "word" ? shuffled.slice(0, limitCount) : shuffled;
  }

  if (custom.mode === "random") {
    return pickRandomWords(tokens, limitCount, { rng });
  }

  // repeat mode
  const targetLen =
    custom.limit.mode === "word" ? limitCount : Math.max(tokens.length, 50);
  const out: string[] = [];
  for (let i = 0; i < targetLen; i++) {
    out.push(tokens[i % tokens.length]!);
  }
  return out;
}

export function generateWords(
  options: WordGeneratorOptions,
  languagePool: string[] = DEFAULT_ENGLISH_WORDS,
  quotes: QuoteAsset[] = [],
  rng: RngFn = Math.random,
): GeneratedTestWords {
  if (options.mode === "zen") {
    return { words: [] };
  }

  if (options.mode === "quote") {
    const allowedGroups = new Set(options.quoteLength);
    const matching = options.specificQuoteId
      ? quotes.filter((q) => q.id === options.specificQuoteId)
      : allowedGroups.has(-1) || allowedGroups.has(-2) || allowedGroups.has(-3)
        ? quotes
        : quotes.filter((q) => allowedGroups.has(classifyQuoteGroup(q.length)));

    const pool = matching.length > 0 ? matching : quotes;
    if (pool.length === 0) {
      return { words: ["No", "quotes", "available"] };
    }
    const chosen = pool[Math.floor(rng() * pool.length)]!;
    const rawWords = chosen.text.split(/\s+/).filter(Boolean);
    const words = options.britishEnglish
      ? rawWords.map(toBritishEnglish)
      : rawWords;
    return { words, quote: chosen };
  }

  if (options.mode === "custom" && options.customText) {
    let words = tokenizeCustomText(options.customText, rng);
    if (options.britishEnglish) {
      words = words.map(toBritishEnglish);
    }
    if (options.punctuation || options.numbers) {
      words = applyPunctuationAndNumbers(words, {
        punctuation: options.punctuation,
        numbers: options.numbers,
        rng,
      });
    }
    return { words };
  }

  const initialCount =
    options.mode === "words" && options.words > 0 ? options.words : 100;

  const baseWords = pickRandomWords(languagePool, initialCount, {
    britishEnglish: options.britishEnglish,
    rng,
  });

  const finalWords =
    options.punctuation || options.numbers
      ? applyPunctuationAndNumbers(baseWords, {
          punctuation: options.punctuation,
          numbers: options.numbers,
          rng,
        })
      : baseWords;

  return {
    words: finalWords,
    previousLastWord: finalWords[finalWords.length - 1],
  };
}

export function appendMoreWords(
  existingWords: string[],
  batchSize: number,
  options: Pick<
    WordGeneratorOptions,
    "punctuation" | "numbers" | "britishEnglish"
  >,
  languagePool: string[] = DEFAULT_ENGLISH_WORDS,
  rng: RngFn = Math.random,
): string[] {
  const prevWord = existingWords[existingWords.length - 1];
  const baseWords = pickRandomWords(languagePool, batchSize, {
    britishEnglish: options.britishEnglish,
    previousWord: prevWord,
    rng,
  });

  return options.punctuation || options.numbers
    ? applyPunctuationAndNumbers(baseWords, {
        punctuation: options.punctuation,
        numbers: options.numbers,
        rng,
        startCapitalized: false,
      })
    : baseWords;
}
