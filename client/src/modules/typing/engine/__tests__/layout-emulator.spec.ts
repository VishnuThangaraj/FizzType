import { describe, expect, it } from "vitest";
import { emulateKeyCharacter, isOppositeShiftValid } from "../layout-emulator";

describe("Keyboard layout emulator & oppositeShiftMode (P6-T04)", () => {
  it("translates QWERTY KeyD -> 'e' on Dvorak and KeyD -> 's' on Colemak and KeyR -> 'w' on Workman", () => {
    expect(
      emulateKeyCharacter({ code: "KeyD", shiftKey: false, layout: "dvorak" }),
    ).toBe("e");
    expect(
      emulateKeyCharacter({ code: "KeyD", shiftKey: true, layout: "dvorak" }),
    ).toBe("E");

    expect(
      emulateKeyCharacter({ code: "KeyD", shiftKey: false, layout: "colemak" }),
    ).toBe("s");
    expect(
      emulateKeyCharacter({ code: "KeyR", shiftKey: false, layout: "workman" }),
    ).toBe("w");

    expect(
      emulateKeyCharacter({ code: "KeyD", shiftKey: false, layout: "default" }),
    ).toBeNull();
  });

  it("enforces oppositeShiftMode hand parity", () => {
    // Left Shift + Left-hand KeyQ is rejected when mode="on"
    expect(
      isOppositeShiftValid({
        code: "KeyQ",
        shiftKey: true,
        shiftSide: "left",
        mode: "on",
      }),
    ).toBe(false);

    // Right Shift + Left-hand KeyQ is allowed
    expect(
      isOppositeShiftValid({
        code: "KeyQ",
        shiftKey: true,
        shiftSide: "right",
        mode: "on",
      }),
    ).toBe(true);

    // When off, anything is allowed
    expect(
      isOppositeShiftValid({
        code: "KeyQ",
        shiftKey: true,
        shiftSide: "left",
        mode: "off",
      }),
    ).toBe(true);
  });
});
