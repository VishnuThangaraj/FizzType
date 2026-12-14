import {
  CustomTextSettingsSchema,
  PartialConfigSchema,
  type Config,
  type CustomTextSettings,
  type Difficulty,
  type Mode,
  type PartialConfig,
} from "@fizztype/shared";

const MAX_ENCODED_SETTINGS_LENGTH = 8192;

export interface ShareTestSettingsPayload {
  mode?: Mode;
  mode2?: string | number;
  punctuation?: boolean;
  numbers?: boolean;
  language?: string;
  difficulty?: Difficulty;
  funbox?: string[];
  customText?: CustomTextSettings;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64u: string): string {
  const normalized = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padding);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function validateSharePayload(raw: unknown): ShareTestSettingsPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const configCandidate: Record<string, unknown> = {};
  if (record.mode !== undefined) configCandidate.mode = record.mode;
  if (record.punctuation !== undefined) configCandidate.punctuation = record.punctuation;
  if (record.numbers !== undefined) configCandidate.numbers = record.numbers;
  if (record.language !== undefined) configCandidate.language = record.language;
  if (record.difficulty !== undefined) configCandidate.difficulty = record.difficulty;
  if (record.funbox !== undefined) configCandidate.funbox = record.funbox;

  const configResult = PartialConfigSchema.safeParse(configCandidate);
  if (!configResult.success) {
    return null;
  }

  let validatedMode2: string | number | undefined;
  if (record.mode2 !== undefined) {
    if (
      (typeof record.mode2 === "string" && record.mode2.length <= 32) ||
      (typeof record.mode2 === "number" &&
        Number.isFinite(record.mode2) &&
        record.mode2 >= 0)
    ) {
      validatedMode2 = record.mode2;
    } else {
      return null;
    }
  }

  let validatedCustomText: CustomTextSettings | undefined;
  if (record.customText !== undefined) {
    const customResult = CustomTextSettingsSchema.safeParse(record.customText);
    if (!customResult.success) {
      return null;
    }
    validatedCustomText = customResult.data;
  }

  return {
    mode: configResult.data.mode,
    mode2: validatedMode2,
    punctuation: configResult.data.punctuation,
    numbers: configResult.data.numbers,
    language: configResult.data.language,
    difficulty: configResult.data.difficulty,
    funbox: configResult.data.funbox,
    customText: validatedCustomText,
  };
}

export function encodeTestSettings(payload: ShareTestSettingsPayload): string {
  const validated = validateSharePayload(payload);
  if (!validated) {
    throw new Error("Invalid test settings payload");
  }
  return toBase64Url(JSON.stringify(validated));
}

export function decodeTestSettings(
  encoded: string,
):
  | { ok: true; data: ShareTestSettingsPayload }
  | { ok: false; error: string } {
  if (!encoded || encoded.length > MAX_ENCODED_SETTINGS_LENGTH) {
    return { ok: false, error: "Invalid or oversized testSettings parameter." };
  }

  try {
    const json = fromBase64Url(encoded);
    const parsed: unknown = JSON.parse(json);
    const validated = validateSharePayload(parsed);
    if (!validated) {
      return { ok: false, error: "Invalid testSettings payload." };
    }
    return { ok: true, data: validated };
  } catch {
    return { ok: false, error: "Failed to decode testSettings parameter." };
  }
}

export function payloadToConfigPatch(
  payload: ShareTestSettingsPayload,
): { patch: PartialConfig; customText?: CustomTextSettings } {
  const patch: PartialConfig = {};

  if (payload.mode) {
    patch.mode = payload.mode;
  }

  if (payload.mode2 !== undefined) {
    const numeric = Number(payload.mode2);
    if (payload.mode === "time" && Number.isFinite(numeric) && numeric >= 0) {
      patch.time = Math.min(86400, Math.round(numeric));
    } else if (payload.mode === "words" && Number.isFinite(numeric) && numeric >= 0) {
      patch.words = Math.min(10000, Math.round(numeric));
    }
  }

  if (typeof payload.punctuation === "boolean") patch.punctuation = payload.punctuation;
  if (typeof payload.numbers === "boolean") patch.numbers = payload.numbers;
  if (payload.language) patch.language = payload.language;
  if (payload.difficulty) patch.difficulty = payload.difficulty;
  if (payload.funbox) patch.funbox = payload.funbox;

  return {
    patch,
    customText: payload.customText,
  };
}

export function buildShareTestUrl(
  origin: string,
  config: Config,
  customText: CustomTextSettings,
  options: { includeCustomText?: boolean; includeFunbox?: boolean } = {},
): string {
  const mode2 =
    config.mode === "time"
      ? config.time
      : config.mode === "words"
        ? config.words
        : config.mode;

  const payload: ShareTestSettingsPayload = {
    mode: config.mode,
    mode2,
    punctuation: config.punctuation,
    numbers: config.numbers,
    language: config.language,
    difficulty: config.difficulty,
  };

  if (options.includeFunbox !== false && config.funbox.length > 0) {
    payload.funbox = config.funbox;
  }

  if (options.includeCustomText !== false && config.mode === "custom") {
    payload.customText = customText;
  }

  const encoded = encodeTestSettings(payload);
  return `${origin}/?testSettings=${encoded}`;
}
