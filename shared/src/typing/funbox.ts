import type { RngFn } from "./punctuation.js";

export interface FunboxSpec {
  name: string;
  description: string;
  canGetPb: boolean;
  properties: string[];
  exclusiveGroup?: string;
}

export const FUNBOX_LIST: FunboxSpec[] = [
  { name: "58008", description: "Type random calculator-style numbers.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "ALL_CAPS", description: "Transforms every word to uppercase.", canGetPb: false, properties: ["casing"], exclusiveGroup: "casing" },
  { name: "rAnDoMcAsE", description: "Randomizes upper and lower case per character.", canGetPb: false, properties: ["casing"], exclusiveGroup: "casing" },
  { name: "sPoNgEcAsE", description: "Alternates lower and upper case characters.", canGetPb: false, properties: ["casing"], exclusiveGroup: "casing" },
  { name: "capitals", description: "Capitalizes the first letter of every word.", canGetPb: false, properties: ["casing"], exclusiveGroup: "casing" },
  { name: "backwards", description: "Reverses every word.", canGetPb: false, properties: ["wordTransform"] },
  { name: "ddoouubblleedd", description: "Doubles every letter in every word.", canGetPb: false, properties: ["wordTransform"] },
  { name: "rot13", description: "Applies ROT13 cipher to letters.", canGetPb: false, properties: ["wordTransform"] },
  { name: "morse", description: "Translates words into Morse code.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "binary", description: "Generates 8-bit binary strings.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "hexadecimal", description: "Generates hexadecimal bytes.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "IPv4", description: "Generates random IPv4 addresses.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "IPv6", description: "Generates random IPv6 addresses.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "ascii", description: "Generates printable ASCII strings.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "specials", description: "Generates special symbol clusters.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "gibberish", description: "Generates pronounceable nonsense syllables.", canGetPb: false, properties: ["generator"], exclusiveGroup: "generator" },
  { name: "underscore_spaces", description: "Replaces spaces between words with underscores.", canGetPb: false, properties: ["spacing"], exclusiveGroup: "spacing" },
  { name: "nospace", description: "Joins words without spaces.", canGetPb: false, properties: ["spacing"], exclusiveGroup: "spacing" },
  { name: "no_quit", description: "Disables quick restart during active test.", canGetPb: true, properties: ["behavior"] },
  { name: "mirror", description: "Horizontally mirrors the typing area.", canGetPb: true, properties: ["visual"], exclusiveGroup: "flip" },
  { name: "upside_down", description: "Turns the typing area upside down.", canGetPb: true, properties: ["visual"], exclusiveGroup: "flip" },
  { name: "memory", description: "Hides words after you start typing.", canGetPb: true, properties: ["visibility"], exclusiveGroup: "visibility" },
  { name: "read_ahead", description: "Hides the current word so you read ahead.", canGetPb: true, properties: ["visibility"], exclusiveGroup: "visibility" },
  { name: "crt", description: "Applies retro CRT scanline styling.", canGetPb: true, properties: ["visual"] },
  { name: "nausea", description: "Gently sways the words container.", canGetPb: true, properties: ["visual"] },
  { name: "earthquake", description: "Shakes words during active typing.", canGetPb: true, properties: ["visual"] },
  { name: "layoutfluid", description: "Cycles keyboard layout every word.", canGetPb: true, properties: ["layout"] },
];

const FUNBOX_MAP = new Map(FUNBOX_LIST.map((f) => [f.name, f]));

export function getFunboxSpec(name: string): FunboxSpec | undefined {
  return FUNBOX_MAP.get(name);
}

export function checkFunboxCompatibility(selected: string[]): {
  compatible: boolean;
  conflict?: string;
} {
  const seenGroups = new Map<string, string>();
  const seenNames = new Set<string>();

  for (const name of selected) {
    const spec = FUNBOX_MAP.get(name);
    if (!spec) {
      return { compatible: false, conflict: `Unknown funbox: ${name}` };
    }
    if (seenNames.has(name)) {
      return { compatible: false, conflict: `Duplicate funbox: ${name}` };
    }
    seenNames.add(name);

    if (spec.exclusiveGroup) {
      const prev = seenGroups.get(spec.exclusiveGroup);
      if (prev) {
        return {
          compatible: false,
          conflict: `${prev} is incompatible with ${name}`,
        };
      }
      seenGroups.set(spec.exclusiveGroup, name);
    }
  }

  return { compatible: true };
}

export function canGetPbWithFunbox(selected: string[]): boolean {
  for (const name of selected) {
    const spec = FUNBOX_MAP.get(name);
    if (spec && !spec.canGetPb) return false;
  }
  return true;
}

const MORSE_TABLE: Record<string, string> = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....",
  i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.",
  q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-",
  y: "-.--", z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--",
  "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
};

export function toRot13(word: string): string {
  return word.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function toMorse(word: string): string {
  return [...word.toLowerCase()]
    .map((ch) => MORSE_TABLE[ch] ?? ch)
    .join(" ");
}

function randomHexByte(rng: RngFn): string {
  return Math.floor(rng() * 256)
    .toString(16)
    .padStart(2, "0");
}

function randomOctet(rng: RngFn): number {
  return Math.floor(rng() * 256);
}

export function applyFunboxWordTransforms(
  words: string[],
  selected: string[],
  rng: RngFn = Math.random,
): string[] {
  if (selected.length === 0) return [...words];
  let out = [...words];

  for (const name of selected) {
    if (name === "58008") {
      out = out.map(() => String(10000 + Math.floor(rng() * 90000)));
    } else if (name === "binary") {
      out = out.map(() => Math.floor(rng() * 256).toString(2).padStart(8, "0"));
    } else if (name === "hexadecimal") {
      out = out.map(() => `0x${randomHexByte(rng)}${randomHexByte(rng)}`);
    } else if (name === "IPv4") {
      out = out.map(
        () => `${randomOctet(rng)}.${randomOctet(rng)}.${randomOctet(rng)}.${randomOctet(rng)}`,
      );
    } else if (name === "IPv6") {
      out = out.map(() =>
        Array.from({ length: 4 }, () => `${randomHexByte(rng)}${randomHexByte(rng)}`).join(":"),
      );
    } else if (name === "ascii") {
      const pool = "!@#$%^&*()_+-=[]{}|;:,.<>?/~";
      out = out.map((w) =>
        [...w].map(() => pool[Math.floor(rng() * pool.length)]!).join(""),
      );
    } else if (name === "specials") {
      const pool = "!@#$%^&*()-_=+[]{};:'\",.<>/?";
      out = out.map(() =>
        Array.from({ length: 4 }, () => pool[Math.floor(rng() * pool.length)]!).join(""),
      );
    } else if (name === "gibberish") {
      const cons = "bcdfghjklmnprstvwz";
      const vowels = "aeiou";
      out = out.map(() =>
        Array.from(
          { length: 2 + Math.floor(rng() * 2) },
          () =>
            cons[Math.floor(rng() * cons.length)]! +
            vowels[Math.floor(rng() * vowels.length)]!,
        ).join(""),
      );
    } else if (name === "morse") {
      out = out.map((w) => toMorse(w));
    } else if (name === "rot13") {
      out = out.map((w) => toRot13(w));
    } else if (name === "backwards") {
      out = out.map((w) => [...w].reverse().join(""));
    } else if (name === "ddoouubblleedd") {
      out = out.map((w) => [...w].map((c) => c + c).join(""));
    } else if (name === "ALL_CAPS") {
      out = out.map((w) => w.toUpperCase());
    } else if (name === "capitals") {
      out = out.map((w) => (w[0] ? w[0].toUpperCase() + w.slice(1) : w));
    } else if (name === "sPoNgEcAsE") {
      out = out.map((w) =>
        [...w].map((c, idx) => (idx % 2 === 1 ? c.toUpperCase() : c.toLowerCase())).join(""),
      );
    } else if (name === "rAnDoMcAsE") {
      out = out.map((w) =>
        [...w].map((c) => (rng() < 0.5 ? c.toUpperCase() : c.toLowerCase())).join(""),
      );
    }
  }

  if (selected.includes("underscore_spaces") && out.length > 1) {
    out = [out.join("_")];
  } else if (selected.includes("nospace") && out.length > 1) {
    out = [out.join("")];
  }

  return out;
}
