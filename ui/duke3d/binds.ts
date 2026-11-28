import type { KeptFiles } from '@games/adapter';

/**
 * The player's keys and mouse buttons, as the game keeps them in their settings among their kept
 * files of it, which the games page reads again each time the game writes them: what the keys'
 * drawing (`pad.tsx`) and the touch controls (`touch.ts`) show and press.
 */

/** The files the game keeps the player's settings in, in their saves folder of the game: the keys' binds, and the rest, the mouse's buttons among it. */
const BINDS = 'settings.cfg';
const SETUP = 'eduke32.cfg';

/** The keys of a player who has not played yet, by their function's name, as EDuke32 names the keys (`engine/`). */
const DEFAULT_KEYS: Record<string, string[]> = {
  Move_Forward: ['W', 'Kpad8'],
  Move_Backward: ['S', 'Kpad2'],
  Turn_Left: ['Left', 'Kpad4'],
  Turn_Right: ['Right', 'Kpad6'],
  Strafe_Left: ['A'],
  Strafe_Right: ['D'],
  Fire: ['LCtrl', 'RCtrl'],
  Open: ['E'],
  Run: ['LShift', 'RShift'],
  Jump: ['Space', '/'],
  Crouch: ['C'],
  Next_Weapon: ["'"],
  Previous_Weapon: [';'],
  Center_View: ['KPad5'],
};

/** A new player's mouse buttons (`engine/`): the left fires, the right opens, the middle walks forward, the wheel changes weapon. */
const DEFAULT_BUTTONS = ['Fire', 'Open', 'Move_Forward', '', 'Next_Weapon', 'Previous_Weapon'];

/** The player's keys and mouse: each function's keys, by its name, and each mouse button's function, by its number in eduke32.cfg (`MouseButton0`). */
export type Binds = { keys: Map<string, string[]>; buttons: string[] };

/**
 * The keys in settings.cfg's text, its `bind "W" "gamefunc_Move_Forward"` lines, a key's functions
 * parted by `;`, and the mouse buttons in eduke32.cfg's, its `MouseButton0 = "Fire"` lines.
 */
function bindsOf(binds: string, setup: string): Binds {
  const keys = new Map<string, string[]>();
  for (const [, key, command] of binds.matchAll(/^bind\s+"([^"]+)"\s+(?:norepeat\s+)?"([^"]*)"/gm)) {
    for (const [, name] of command.matchAll(/gamefunc_(\w+)/g)) keys.set(name, [...keys.get(name) ?? [], key]);
  }
  const buttons: string[] = [];
  for (const [, index, name] of setup.matchAll(/^\s*MouseButton(\d)\s*=\s*"([^"]*)"/gm)) buttons[Number(index)] = name;
  return { keys, buttons };
}

/**
 * The player's keys and mouse: those of their settings, or those a new player starts with where
 * their settings have none yet, as the first eduke32.cfg the game writes as it starts has no mouse.
 */
export function bindsFor(kept: KeptFiles): Binds {
  const read = bindsOf(kept.text(BINDS) ?? '', kept.text(SETUP) ?? '');
  return {
    keys: read.keys.size > 0 ? read.keys : new Map(Object.entries(DEFAULT_KEYS)),
    buttons: read.buttons.length > 0 ? read.buttons : [...DEFAULT_BUTTONS],
  };
}

/** How usual a key is for an action, the most usual first: a letter, Space or a modifier, then another character's key (`,` strafes), an arrow, the rest (the keypad's). */
const usual = (key: string): number => /^([A-Z0-9]|Space|[LR](Shift|Ctrl|Alt))$/.test(key) ? 0 : key.length === 1 ? 1 : /^(Up|Down|Left|Right)$/.test(key) ? 2 : 3;

/** The keys bound to `name`, the most usual first. */
export const keysOf = (binds: Binds, name: string): string[] => [...binds.keys.get(name) ?? []].sort((a, b) => usual(a) - usual(b));

/** The keys a new player has for `name`, for a function the player has left without one. */
export const defaultKeysOf = (name: string): string[] => DEFAULT_KEYS[name] ?? [];
