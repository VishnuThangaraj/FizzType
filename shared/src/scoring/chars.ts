export interface CharCountBreakdown {
  allCorrect: number;
  correctWord: number;
  incorrect: number;
  extra: number;
  missed: number;
  spaces: number;
}

export function countChars(
  inputWord: string,
  targetWord: string,
  creditPartial: boolean,
  committed: boolean,
): CharCountBreakdown {
  const inputChars = [...inputWord];
  const targetChars = [...targetWord];
  const maxLen = Math.max(inputChars.length, targetChars.length);

  let allCorrect = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;

  for (let i = 0; i < maxLen; i++) {
    if (i < inputChars.length && i < targetChars.length) {
      if (inputChars[i] === targetChars[i]) {
        allCorrect += 1;
      } else {
        incorrect += 1;
      }
    } else if (i >= targetChars.length) {
      extra += 1;
    } else if (committed) {
      missed += 1;
    }
  }

  let correctWord = 0;
  if (inputWord === targetWord && targetChars.length > 0) {
    correctWord = targetChars.length + (committed ? 1 : 0);
  } else if (
    !committed &&
    creditPartial &&
    inputChars.length > 0 &&
    inputChars.length <= targetChars.length &&
    targetWord.startsWith(inputWord)
  ) {
    correctWord = inputChars.length;
  }

  const spaces = committed ? 1 : 0;

  return {
    allCorrect,
    correctWord,
    incorrect,
    extra,
    missed,
    spaces,
  };
}
