export type KeyPair = [unshifted: string, shifted: string];

export interface KeyboardLayoutSpec {
  id: string;
  displayName: string;
  type: "ansi" | "iso";
  keys: {
    row1: KeyPair[];
    row2: KeyPair[];
    row3: KeyPair[];
    row4: KeyPair[];
  };
}

export const KEYBOARD_ROW_CODES = {
  row1: [
    "Backquote",
    "Digit1",
    "Digit2",
    "Digit3",
    "Digit4",
    "Digit5",
    "Digit6",
    "Digit7",
    "Digit8",
    "Digit9",
    "Digit0",
    "Minus",
    "Equal",
  ],
  row2: [
    "KeyQ",
    "KeyW",
    "KeyE",
    "KeyR",
    "KeyT",
    "KeyY",
    "KeyU",
    "KeyI",
    "KeyO",
    "KeyP",
    "BracketLeft",
    "BracketRight",
    "Backslash",
  ],
  row3: [
    "KeyA",
    "KeyS",
    "KeyD",
    "KeyF",
    "KeyG",
    "KeyH",
    "KeyJ",
    "KeyK",
    "KeyL",
    "Semicolon",
    "Quote",
  ],
  row4: [
    "KeyZ",
    "KeyX",
    "KeyC",
    "KeyV",
    "KeyB",
    "KeyN",
    "KeyM",
    "Comma",
    "Period",
    "Slash",
  ],
} as const;

const DEFAULT_ROW1: KeyPair[] = [
  ["`", "~"],
  ["1", "!"],
  ["2", "@"],
  ["3", "#"],
  ["4", "$"],
  ["5", "%"],
  ["6", "^"],
  ["7", "&"],
  ["8", "*"],
  ["9", "("],
  ["0", ")"],
  ["-", "_"],
  ["=", "+"],
];

function pairsFromChars(lowerRow: string, upperRow?: string): KeyPair[] {
  const upper = upperRow ?? lowerRow.toUpperCase();
  const out: KeyPair[] = [];
  for (let i = 0; i < lowerRow.length; i++) {
    out.push([lowerRow[i]!, upper[i] ?? lowerRow[i]!.toUpperCase()]);
  }
  return out;
}

export const KEYBOARD_LAYOUTS: Record<string, KeyboardLayoutSpec> = {
  qwerty: {
    id: "qwerty",
    displayName: "qwerty",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("qwertyuiop"),
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("asdfghjkl"), [";", ":"], ["'", '"']],
      row4: [...pairsFromChars("zxcvbnm"), [",", "<"], [".", ">"], ["/", "?"]],
    },
  },
  dvorak: {
    id: "dvorak",
    displayName: "dvorak",
    type: "ansi",
    keys: {
      row1: [
        ["`", "~"],
        ["1", "!"],
        ["2", "@"],
        ["3", "#"],
        ["4", "$"],
        ["5", "%"],
        ["6", "^"],
        ["7", "&"],
        ["8", "*"],
        ["9", "("],
        ["0", ")"],
        ["[", "{"],
        ["]", "}"],
      ],
      row2: [
        ["'", '"'],
        [",", "<"],
        [".", ">"],
        ...pairsFromChars("pyfgcrl"),
        ["/", "?"],
        ["=", "+"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("aoeuidhtns"), ["-", "_"]],
      row4: [[";", ":"], ...pairsFromChars("qjkxbmwvz")],
    },
  },
  colemak: {
    id: "colemak",
    displayName: "colemak",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("qwfpgjluy"),
        [";", ":"],
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("arstdhneio"), ["'", '"']],
      row4: [...pairsFromChars("zxcvbkm"), [",", "<"], [".", ">"], ["/", "?"]],
    },
  },
  colemak_dh: {
    id: "colemak_dh",
    displayName: "colemak dh",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("qwfpbjluy"),
        [";", ":"],
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("arstgmneio"), ["'", '"']],
      row4: [...pairsFromChars("zxcdvkh"), [",", "<"], [".", ">"], ["/", "?"]],
    },
  },
  workman: {
    id: "workman",
    displayName: "workman",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("qdrwbjfup"),
        [";", ":"],
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("ashtgyneoi"), ["'", '"']],
      row4: [...pairsFromChars("zxmcvkl"), [",", "<"], [".", ">"], ["/", "?"]],
    },
  },
  azerty: {
    id: "azerty",
    displayName: "azerty",
    type: "iso",
    keys: {
      row1: [
        ["²", ""],
        ["&", "1"],
        ["é", "2"],
        ['"', "3"],
        ["'", "4"],
        ["(", "5"],
        ["-", "6"],
        ["è", "7"],
        ["_", "8"],
        ["ç", "9"],
        ["à", "0"],
        [")", "°"],
        ["=", "+"],
      ],
      row2: [
        ...pairsFromChars("azertyuiop"),
        ["^", "¨"],
        ["$", "£"],
        ["*", "µ"],
      ],
      row3: [...pairsFromChars("qsdfghjklm"), ["ù", "%"]],
      row4: [...pairsFromChars("wxcvbn"), [",", "?"], [";", "."], [":", "/"], ["!", "§"]],
    },
  },
  qwertz: {
    id: "qwertz",
    displayName: "qwertz",
    type: "iso",
    keys: {
      row1: [
        ["^", "°"],
        ["1", "!"],
        ["2", '"'],
        ["3", "§"],
        ["4", "$"],
        ["5", "%"],
        ["6", "&"],
        ["7", "/"],
        ["8", "("],
        ["9", ")"],
        ["0", "="],
        ["ß", "?"],
        ["´", "`"],
      ],
      row2: [
        ...pairsFromChars("qwertzuiop"),
        ["ü", "Ü"],
        ["+", "*"],
        ["#", "'"],
      ],
      row3: [...pairsFromChars("asdfghjkl"), ["ö", "Ö"], ["ä", "Ä"]],
      row4: [...pairsFromChars("yxcvbnm"), [",", ";"], [".", ":"], ["-", "_"]],
    },
  },
  norman: {
    id: "norman",
    displayName: "norman",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("qwdfkjurl"),
        [";", ":"],
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("asetgynioh"), ["'", '"']],
      row4: [...pairsFromChars("zxcvbpm"), [",", "<"], [".", ">"], ["/", "?"]],
    },
  },
  halmak: {
    id: "halmak",
    displayName: "halmak",
    type: "ansi",
    keys: {
      row1: DEFAULT_ROW1,
      row2: [
        ...pairsFromChars("wlrbz"),
        [";", ":"],
        ...pairsFromChars("qudj"),
        ["[", "{"],
        ["]", "}"],
        ["\\", "|"],
      ],
      row3: [...pairsFromChars("shnt"), [",", "<"], [".", ">"], ...pairsFromChars("aeoi"), ["'", '"']],
      row4: [...pairsFromChars("fmvc"), ["/", "?"], ...pairsFromChars("gpxky")],
    },
  },
};

export const SUPPORTED_LAYOUT_IDS = Object.keys(KEYBOARD_LAYOUTS);

export function getLayoutSpec(layoutId: string): KeyboardLayoutSpec {
  if (!layoutId || layoutId === "default" || layoutId === "overrideSync") {
    return KEYBOARD_LAYOUTS.qwerty!;
  }
  return KEYBOARD_LAYOUTS[layoutId] ?? KEYBOARD_LAYOUTS.qwerty!;
}

export function translatePhysicalKeyCode(
  code: string,
  shiftKey: boolean,
  layoutId: string,
): string | null {
  if (!code) return null;
  const spec = getLayoutSpec(layoutId);
  const rows: Array<keyof typeof KEYBOARD_ROW_CODES> = [
    "row1",
    "row2",
    "row3",
    "row4",
  ];

  for (const rowKey of rows) {
    const codes = KEYBOARD_ROW_CODES[rowKey];
    const idx = (codes as readonly string[]).indexOf(code);
    if (idx >= 0) {
      const pair = spec.keys[rowKey][idx];
      if (!pair) return null;
      return shiftKey ? pair[1] || pair[0] : pair[0];
    }
  }

  return null;
}
