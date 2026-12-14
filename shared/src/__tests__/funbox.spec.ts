import { describe, expect, it } from "vitest";
import {
  applyFunboxWordTransforms,
  canGetPbWithFunbox,
  checkFunboxCompatibility,
  toMorse,
  toRot13,
} from "../index.js";

describe("Funbox metadata & transforms", () => {
  it("detects incompatible funbox combinations", () => {
    expect(checkFunboxCompatibility(["mirror", "upside_down"])).toEqual({
      compatible: false,
      conflict: "mirror is incompatible with upside_down",
    });
    expect(checkFunboxCompatibility(["ALL_CAPS", "sPoNgEcAsE"]).compatible).toBe(false);
    expect(checkFunboxCompatibility(["mirror", "no_quit"]).compatible).toBe(true);
    expect(checkFunboxCompatibility(["unknown_box"]).compatible).toBe(false);
  });

  it("checks PB eligibility for funboxes", () => {
    expect(canGetPbWithFunbox(["mirror", "no_quit"])).toBe(true);
    expect(canGetPbWithFunbox(["ALL_CAPS"])).toBe(false);
  });

  it("transforms words accurately for rot13, morse, backwards, ddoouubblleedd, ALL_CAPS, IPv4, binary, 58008", () => {
    expect(toRot13("Hello")).toBe("Uryyb");
    expect(toMorse("sos")).toBe("... --- ...");
    expect(applyFunboxWordTransforms(["cat"], ["backwards"])).toEqual(["tac"]);
    expect(applyFunboxWordTransforms(["ab"], ["ddoouubblleedd"])).toEqual(["aabb"]);
    expect(applyFunboxWordTransforms(["Hello"], ["ALL_CAPS"])).toEqual(["HELLO"]);

    const seeded = () => 0.5;
    expect(applyFunboxWordTransforms(["x"], ["IPv4"], seeded)[0]).toMatch(
      /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
    );
    expect(applyFunboxWordTransforms(["x"], ["binary"], seeded)[0]).toMatch(/^[01]{8}$/);
    expect(applyFunboxWordTransforms(["x"], ["58008"], seeded)[0]).toMatch(/^\d{5}$/);
    expect(applyFunboxWordTransforms(["a", "b"], ["underscore_spaces"])).toEqual(["a_b"]);
  });
});
