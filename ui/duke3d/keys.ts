/**
 * The PC keyboard's scancodes, set 1, as Duke Nukem 3D read them from the keyboard's port, for the
 * browser's physical keys (`KeyboardEvent.code`), so a key goes up as the same key it went down as,
 * whatever the keyboard layout makes of it. An extended key, one the PC/AT keyboard added, has
 * 0xE0 above its code.
 */
const SCANCODES: Record<string, number> = {
  Escape: 0x01,
  Digit1: 0x02,
  Digit2: 0x03,
  Digit3: 0x04,
  Digit4: 0x05,
  Digit5: 0x06,
  Digit6: 0x07,
  Digit7: 0x08,
  Digit8: 0x09,
  Digit9: 0x0a,
  Digit0: 0x0b,
  Minus: 0x0c,
  Equal: 0x0d,
  Backspace: 0x0e,
  Tab: 0x0f,
  KeyQ: 0x10,
  KeyW: 0x11,
  KeyE: 0x12,
  KeyR: 0x13,
  KeyT: 0x14,
  KeyY: 0x15,
  KeyU: 0x16,
  KeyI: 0x17,
  KeyO: 0x18,
  KeyP: 0x19,
  BracketLeft: 0x1a,
  BracketRight: 0x1b,
  Enter: 0x1c,
  ControlLeft: 0x1d,
  KeyA: 0x1e,
  KeyS: 0x1f,
  KeyD: 0x20,
  KeyF: 0x21,
  KeyG: 0x22,
  KeyH: 0x23,
  KeyJ: 0x24,
  KeyK: 0x25,
  KeyL: 0x26,
  Semicolon: 0x27,
  Quote: 0x28,
  // The console's key.
  Backquote: 0x29,
  IntlBackslash: 0x29,
  ShiftLeft: 0x2a,
  Backslash: 0x2b,
  KeyZ: 0x2c,
  KeyX: 0x2d,
  KeyC: 0x2e,
  KeyV: 0x2f,
  KeyB: 0x30,
  KeyN: 0x31,
  KeyM: 0x32,
  Comma: 0x33,
  Period: 0x34,
  Slash: 0x35,
  ShiftRight: 0x36,
  NumpadMultiply: 0x37,
  AltLeft: 0x38,
  Space: 0x39,
  CapsLock: 0x3a,
  F1: 0x3b,
  F2: 0x3c,
  F3: 0x3d,
  F4: 0x3e,
  F5: 0x3f,
  F6: 0x40,
  F7: 0x41,
  F8: 0x42,
  F9: 0x43,
  F10: 0x44,
  NumLock: 0x45,
  ScrollLock: 0x46,
  Numpad7: 0x47,
  Numpad8: 0x48,
  Numpad9: 0x49,
  NumpadSubtract: 0x4a,
  Numpad4: 0x4b,
  Numpad5: 0x4c,
  Numpad6: 0x4d,
  NumpadAdd: 0x4e,
  Numpad1: 0x4f,
  Numpad2: 0x50,
  Numpad3: 0x51,
  Numpad0: 0x52,
  NumpadDecimal: 0x53,
  F11: 0x57,
  F12: 0x58,
  // As EDuke32 numbers it, an extended key.
  Pause: 0xe045,
  NumpadEnter: 0xe01c,
  ControlRight: 0xe01d,
  NumpadDivide: 0xe035,
  AltRight: 0xe038,
  Home: 0xe047,
  ArrowUp: 0xe048,
  PageUp: 0xe049,
  ArrowLeft: 0xe04b,
  ArrowRight: 0xe04d,
  End: 0xe04f,
  ArrowDown: 0xe050,
  PageDown: 0xe051,
  Insert: 0xe052,
  Delete: 0xe053,
};

/** The scancode for a physical key, or undefined for one the game has no use for. */
export function scancode(code: string): number | undefined {
  return SCANCODES[code];
}

/**
 * EDuke32's names for the keys, as its settings bind them (`bind "LCtrl" …`), in lower case, by the
 * browser's physical key for each: every key but a letter, a digit, a function key and the keypad's
 * digits, which `codeOf` names by a rule.
 */
const NAMES: Record<string, string> = {
  escape: 'Escape',
  '-': 'Minus',
  '=': 'Equal',
  bakspc: 'Backspace',
  tab: 'Tab',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  enter: 'Enter',
  lctrl: 'ControlLeft',
  ';': 'Semicolon',
  "'": 'Quote',
  '`': 'Backquote',
  lshift: 'ShiftLeft',
  backslash: 'Backslash',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  rshift: 'ShiftRight',
  'kpad*': 'NumpadMultiply',
  lalt: 'AltLeft',
  space: 'Space',
  caplck: 'CapsLock',
  numlck: 'NumLock',
  scrlck: 'ScrollLock',
  'kpad-': 'NumpadSubtract',
  'kpad+': 'NumpadAdd',
  'kpad.': 'NumpadDecimal',
  kpdent: 'NumpadEnter',
  rctrl: 'ControlRight',
  'kpad/': 'NumpadDivide',
  ralt: 'AltRight',
  pause: 'Pause',
  home: 'Home',
  up: 'ArrowUp',
  pgup: 'PageUp',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  end: 'End',
  down: 'ArrowDown',
  pgdn: 'PageDown',
  insert: 'Insert',
  delete: 'Delete',
};

/** The browser's physical key (`KeyboardEvent.code`) for a key as EDuke32 names it, `LCtrl` or `Kpad8`, or undefined for one the game is not handed. */
export function codeOf(name: string): string | undefined {
  const key = name.toLowerCase();
  const code = NAMES[key] ??
    (/^[a-z]$/.test(key)
      ? `Key${key.toUpperCase()}`
      : /^[0-9]$/.test(key)
      ? `Digit${key}`
      : /^f([1-9]|1[0-2])$/.test(key)
      ? key.toUpperCase()
      : /^kpad[0-9]$/.test(key)
      ? `Numpad${key.slice(4)}`
      : undefined);
  return code !== undefined && code in SCANCODES ? code : undefined;
}

/** The characters the keys type, unshifted and shifted, on a US keyboard, as the keys themselves are read. */
const CHARACTERS: Record<string, [string, string]> = {
  Space: [' ', ' '],
  Minus: ['-', '_'],
  Equal: ['=', '+'],
  BracketLeft: ['[', '{'],
  BracketRight: [']', '}'],
  Backslash: ['\\', '|'],
  Semicolon: [';', ':'],
  Quote: ["'", '"'],
  Comma: [',', '<'],
  Period: ['.', '>'],
  Slash: ['/', '?'],
  Digit1: ['1', '!'],
  Digit2: ['2', '@'],
  Digit3: ['3', '#'],
  Digit4: ['4', '$'],
  Digit5: ['5', '%'],
  Digit6: ['6', '^'],
  Digit7: ['7', '&'],
  Digit8: ['8', '*'],
  Digit9: ['9', '('],
  Digit0: ['0', ')'],
};

/**
 * The character a physical key types into the game's console and its menus' fields, on a US keyboard
 * as the keys are read, with Shift held or not. Undefined for a key that types nothing, the
 * console's key among them; Backspace and Enter are keys the game reads as keys.
 */
export function character(code: string, shift: boolean): string | undefined {
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return shift ? letter[1] : letter[1].toLowerCase();
  const typed = CHARACTERS[code];
  return typed && typed[shift ? 1 : 0];
}
