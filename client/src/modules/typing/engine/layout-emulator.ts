import {
  KEYBOARD_ROW_CODES,
  translatePhysicalKeyCode,
} from "@fizztype/shared";

const LEFT_HAND_CODES = new Set<string>([
  KEYBOARD_ROW_CODES.row1.slice(0, 6),
  KEYBOARD_ROW_CODES.row2.slice(0, 5),
  KEYBOARD_ROW_CODES.row3.slice(0, 5),
  KEYBOARD_ROW_CODES.row4.slice(0, 5),
].flat());

const RIGHT_HAND_CODES = new Set<string>([
  KEYBOARD_ROW_CODES.row1.slice(6),
  KEYBOARD_ROW_CODES.row2.slice(5),
  KEYBOARD_ROW_CODES.row3.slice(5),
  KEYBOARD_ROW_CODES.row4.slice(5),
].flat());

export function getKeyHand(code: string): "left" | "right" | null {
  if (LEFT_HAND_CODES.has(code)) return "left";
  if (RIGHT_HAND_CODES.has(code)) return "right";
  return null;
}

export function isOppositeShiftValid(options: {
  code: string;
  shiftKey: boolean;
  shiftSide: "left" | "right" | null;
  mode: "off" | "on" | "keymap";
}): boolean {
  if (options.mode === "off" || !options.shiftKey || !options.shiftSide) {
    return true;
  }
  const keyHand = getKeyHand(options.code);
  if (!keyHand) return true;
  return keyHand !== options.shiftSide;
}

export function emulateKeyCharacter(options: {
  code: string;
  shiftKey: boolean;
  layout: string;
}): string | null {
  if (!options.layout || options.layout === "default") {
    return null;
  }
  return translatePhysicalKeyCode(
    options.code,
    options.shiftKey,
    options.layout,
  );
}
