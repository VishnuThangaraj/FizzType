export interface LanguageSpec {
  id: string;
  displayName: string;
  wordlistFile: string;
  rightToLeft?: boolean;
  noLazyMode?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageSpec[] = [
  { id: "english", displayName: "english", wordlistFile: "/wordlists/english.json" },
  { id: "english_1k", displayName: "english 1k", wordlistFile: "/wordlists/english_1k.json" },
  { id: "english_5k", displayName: "english 5k", wordlistFile: "/wordlists/english_5k.json" },
  { id: "spanish", displayName: "spanish", wordlistFile: "/wordlists/spanish.json" },
  { id: "french", displayName: "french", wordlistFile: "/wordlists/french.json" },
  { id: "german", displayName: "german", wordlistFile: "/wordlists/german.json" },
  {
    id: "code_javascript",
    displayName: "code javascript",
    wordlistFile: "/wordlists/code_javascript.json",
    noLazyMode: true,
  },
  {
    id: "code_typescript",
    displayName: "code typescript",
    wordlistFile: "/wordlists/code_typescript.json",
    noLazyMode: true,
  },
  {
    id: "code_python",
    displayName: "code python",
    wordlistFile: "/wordlists/code_python.json",
    noLazyMode: true,
  },
  {
    id: "code_rust",
    displayName: "code rust",
    wordlistFile: "/wordlists/code_rust.json",
    noLazyMode: true,
  },
];

export const BRITISH_ENGLISH_MAP: Record<string, string> = {
  color: "colour",
  colors: "colours",
  flavor: "flavour",
  flavors: "flavours",
  humor: "humour",
  honor: "honour",
  labor: "labour",
  neighbor: "neighbour",
  favor: "favour",
  favorite: "favourite",
  behavior: "behaviour",
  center: "centre",
  centers: "centres",
  meter: "metre",
  theater: "theatre",
  liter: "litre",
  fiber: "fibre",
  analyze: "analyse",
  analyzed: "analysed",
  organize: "organise",
  realize: "realise",
  recognize: "recognise",
  apologize: "apologise",
  memorize: "memorise",
  defense: "defence",
  offense: "offence",
  license: "licence",
  practice: "practise",
  program: "programme",
  programs: "programmes",
  traveler: "traveller",
  canceled: "cancelled",
  gray: "grey",
  catalog: "catalogue",
  dialog: "dialogue",
  check: "cheque",
  tire: "tyre",
  curb: "kerb",
  draft: "draught",
  plow: "plough",
  jewelry: "jewellery",
  pajamas: "pyjamas",
  aluminum: "aluminium",
};

export function toBritishEnglish(word: string): string {
  const lower = word.toLowerCase();
  const mapped = BRITISH_ENGLISH_MAP[lower];
  if (!mapped) return word;
  if (word[0] && word[0] === word[0].toUpperCase()) {
    return mapped[0]!.toUpperCase() + mapped.slice(1);
  }
  return mapped;
}

export const DEFAULT_ENGLISH_WORDS: string[] = [
  "the", "be", "of", "and", "a", "to", "in", "he", "have", "it",
  "that", "for", "they", "with", "as", "not", "on", "she", "at", "by",
  "this", "we", "you", "do", "but", "from", "or", "which", "one", "would",
  "all", "will", "there", "say", "who", "make", "when", "can", "more", "if",
  "no", "man", "out", "other", "so", "what", "time", "up", "go", "about",
  "than", "into", "could", "state", "only", "new", "year", "some", "take", "come",
  "these", "know", "see", "use", "get", "like", "then", "first", "any", "work",
  "now", "may", "such", "give", "over", "think", "most", "even", "find", "day",
  "also", "after", "way", "many", "must", "look", "before", "great", "back", "through",
  "long", "where", "much", "should", "well", "people", "down", "own", "just", "because",
  "good", "each", "those", "feel", "seem", "how", "high", "too", "place", "little",
  "world", "very", "still", "nation", "hand", "old", "life", "tell", "write", "become",
  "here", "show", "house", "both", "between", "need", "mean", "call", "develop", "under",
  "last", "right", "move", "thing", "general", "school", "never", "same", "another", "begin",
  "while", "number", "part", "turn", "real", "leave", "might", "want", "point", "form",
  "off", "child", "few", "small", "since", "against", "ask", "late", "home", "interest",
  "large", "person", "end", "open", "public", "follow", "during", "present", "without", "again",
  "hold", "govern", "around", "possible", "head", "consider", "word", "program", "problem", "however",
  "lead", "system", "set", "order", "eye", "plan", "run", "keep", "face", "fact",
  "group", "play", "stand", "increase", "early", "course", "change", "help", "line", "city",
];
