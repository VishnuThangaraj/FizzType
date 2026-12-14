export type RngFn = () => number;

export function capitalizeWord(word: string): string {
  if (!word) return word;
  return word[0]!.toUpperCase() + word.slice(1);
}

export function generateRandomNumberWord(rng: RngFn = Math.random): string {
  const digits = 1 + Math.floor(rng() * 4);
  const min = digits === 1 ? 0 : 10 ** (digits - 1);
  const max = 10 ** digits - 1;
  return String(min + Math.floor(rng() * (max - min + 1)));
}

export interface PunctuationOptions {
  punctuation: boolean;
  numbers: boolean;
  rng?: RngFn;
  startCapitalized?: boolean;
}

export function applyPunctuationAndNumbers(
  baseWords: string[],
  options: PunctuationOptions,
): string[] {
  const rng = options.rng ?? Math.random;
  if (!options.punctuation && !options.numbers) {
    return [...baseWords];
  }

  const out: string[] = [];
  let shouldCapitalize = options.startCapitalized ?? true;

  for (let i = 0; i < baseWords.length; i++) {
    let word = baseWords[i]!;

    // Inject random numbers (~12% probability when numbers enabled)
    if (options.numbers && rng() < 0.12) {
      out.push(generateRandomNumberWord(rng));
      shouldCapitalize = false;
    }

    if (!options.punctuation) {
      out.push(word);
      continue;
    }

    if (shouldCapitalize) {
      word = capitalizeWord(word);
      shouldCapitalize = false;
    }

    const roll = rng();
    if (roll < 0.08) {
      // Quoted word
      word = `"${word}"`;
    } else if (roll < 0.12) {
      // Parenthesized word
      word = `(${word})`;
    } else if (roll < 0.20) {
      word = `${word},`;
    } else if (roll < 0.28) {
      const endings = [".", ".", ".", "!", "?"];
      const ending = endings[Math.floor(rng() * endings.length)]!;
      word = `${word}${ending}`;
      shouldCapitalize = true;
    } else if (roll < 0.31) {
      word = `${word};`;
    } else if (roll < 0.33) {
      word = `${word}:`;
    } else if (roll < 0.36 && i + 1 < baseWords.length) {
      word = `${word}-${baseWords[i + 1]!}`;
      i += 1;
    }

    out.push(word);
  }

  return out;
}
