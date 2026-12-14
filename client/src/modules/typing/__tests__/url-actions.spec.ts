import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "@fizztype/shared";
import {
  buildShareTestUrl,
  decodeTestSettings,
  encodeTestSettings,
  payloadToConfigPatch,
} from "../url-actions";

describe("URL test settings encoding/decoding (P5-T07)", () => {
  it("encodes and decodes valid test settings round-trip", () => {
    const encoded = encodeTestSettings({
      mode: "words",
      mode2: 25,
      punctuation: true,
      numbers: false,
      language: "spanish",
      difficulty: "expert",
      funbox: ["ALL_CAPS"],
    });

    const decoded = decodeTestSettings(encoded);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.data.mode).toBe("words");
      expect(decoded.data.mode2).toBe(25);
      expect(decoded.data.punctuation).toBe(true);
      expect(decoded.data.language).toBe("spanish");
      expect(decoded.data.funbox).toEqual(["ALL_CAPS"]);

      const { patch } = payloadToConfigPatch(decoded.data);
      expect(patch.words).toBe(25);
      expect(patch.language).toBe("spanish");
    }

    const url = buildShareTestUrl(
      "https://fizztype.app",
      { ...DEFAULT_CONFIG, mode: "words", words: 25 },
      {
        text: ["hello"],
        mode: "simple",
        limit: { mode: "none", value: 0 },
        pipeDelimiter: false,
      },
    );
    expect(url.startsWith("https://fizztype.app/?testSettings=")).toBe(true);
  });

  it("rejects corrupt or oversized payloads safely", () => {
    expect(decodeTestSettings("!!!not-base64!!!").ok).toBe(false);
    expect(decodeTestSettings("a".repeat(9000)).ok).toBe(false);
    expect(decodeTestSettings(btoa('{"mode":"invalid_mode"}')).ok).toBe(false);
  });
});
