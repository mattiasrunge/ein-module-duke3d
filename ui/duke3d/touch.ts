import type { GameTouch, TouchControl } from '@games/adapter';
import type { Game } from '../../lib/api.ts';
import { type Binds, bindsFor, defaultKeysOf, keysOf } from './binds.ts';
import { codeOf } from './keys.ts';

/**
 * Duke Nukem 3D on a touch screen, beside the game: on the left a d-pad that walks and turns, slowly
 * near its middle and faster further out, opens with a tap in its middle, and
 * moves through the menus, with Menu and OK over it; by the game's edge a slider that aims up
 * and down, slid aside to jump or fire; on the right Fire, the largest and lowest, with
 * Open, Jump, Crouch, Run and the next weapon around it; and a finger dragged over the game turns
 * and aims, as the mouse does. Each button presses the player's own key for what it does, read from
 * their settings (`binds.ts`), or a new player's where they have none.
 */

const RED = '#c8342e';
const DARK = '#3a3a40';

/**
 * How far the mouse moves for each pixel a finger is dragged over the game: about half a turn across
 * the game's width on a phone, some 480 pixels. EDuke32 scales a mouse step by its default
 * sensitivities, 0.031337 × 25 × 25 ≈ 19.6, and turns by a 32nd of that in Build's angle, 2048 to
 * the turn: 3.5 × 480 × 19.6 / 32 ≈ 1030, half of 2048. Up and down it aims by a 64th, in an angle
 * of 1024 to the turn, so as far for each pixel.
 */
const LOOK = 3.5;

/**
 * How fast the d-pad turns with the thumb at its rim, in the mouse's steps a second: about 200° a
 * second, each step turning 19.6 / 32 of Build's 2048 angles to the turn (`LOOK`), 0.108°.
 */
const TURN = 1860;

/** How fast the slider aims up or down with the thumb at an end: about 100° a second, a step aiming as far as it turns. */
const AIM = 930;

/** The keys the menus read as a way to go, whatever they are bound to, by the way: the arrows and the keypad's. */
const MENU_KEYS = { up: ['Up', 'Kpad8'], down: ['Down', 'Kpad2'], left: ['Left', 'Kpad4'], right: ['Right', 'Kpad6'] };

/**
 * The browser's key a control presses for the function `name`: of the player's keys for it, the
 * first of `prefer` they have, else the most usual; a new player's key when they have none the game
 * is handed.
 */
function keyFor(binds: Binds, name: string, prefer: string[] = []): string {
  const keys = keysOf(binds, name);
  const lower = keys.map((key) => key.toLowerCase());
  const preferred = prefer.filter((key) => lower.includes(key.toLowerCase()));
  for (const key of [...preferred, ...keys, ...defaultKeysOf(name)]) {
    const code = codeOf(key);
    if (code) return code;
  }
  return '';
}

/**
 * The controls for the games page (`GameAdapter.touch`), each by an id of its own so a game's layout
 * can change it. The d-pad walks and turns on keys the menus also read as its ways where the
 * player has them, as a new player has the keypad's and the arrows; Menu and OK are Escape and Enter, which no
 * setting moves.
 */
export const touch: GameTouch<Game> = {
  controls(_game, kept) {
    const binds = bindsFor(kept);
    const button = (id: string, x: number, y: number, size: number, name: string, label: string, color = DARK): TouchControl => ({
      kind: 'button',
      id,
      x,
      y,
      size,
      key: keyFor(binds, name),
      label,
      color,
    });
    const pill = (id: string, x: number, key: string, label: string): TouchControl => ({ kind: 'button', id, x, y: 58, size: 40, key, label, shape: 'pill' });
    const left: TouchControl[] = [
      {
        kind: 'dpad',
        id: 'dpad',
        x: 50,
        y: 128,
        size: 92,
        keys: {
          up: keyFor(binds, 'Move_Forward', MENU_KEYS.up),
          down: keyFor(binds, 'Move_Backward', MENU_KEYS.down),
          left: keyFor(binds, 'Turn_Left', MENU_KEYS.left),
          right: keyFor(binds, 'Turn_Right', MENU_KEYS.right),
        },
        turn: TURN,
        center: { key: keyFor(binds, 'Open'), label: 'Open' },
      },
      pill('menu', 27, 'Escape', 'Menu'),
      pill('ok', 73, 'Enter', 'OK'),
    ];
    const right: TouchControl[] = [
      {
        kind: 'slider',
        id: 'aim',
        x: -22,
        y: 110,
        size: 130,
        look: AIM,
        keys: { left: keyFor(binds, 'Jump'), right: keyFor(binds, 'Fire') },
        labels: { left: 'Jump', right: 'Fire' },
      },
      button('fire', 62, 150, 54, 'Fire', 'Fire', RED),
      button('jump', 16, 148, 30, 'Jump', 'Jump'),
      button('crouch', 20, 186, 26, 'Crouch', 'Crouch'),
      button('open', 34, 104, 32, 'Open', 'Open'),
      button('run', 78, 90, 32, 'Run', 'Run'),
      button('weapon', 56, 46, 30, 'Next_Weapon', 'Weapon'),
    ];
    return { left, right };
  },
  look: LOOK,
};
