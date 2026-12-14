import { describe, expect, it } from "vitest";
import { SHARED_VERSION } from "../index.js";

describe("@fizztype/shared smoke", () => {
  it("exports SHARED_VERSION", () => {
    expect(SHARED_VERSION).toBe("0.1.0");
  });
});
