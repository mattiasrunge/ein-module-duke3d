import type { KeptFiles } from '@games/adapter';
import { KeyCap, MouseDrawing, PadDrawing, PadNote } from '@games/keyboard';
import type { Game } from '../../lib/api.ts';
import { bindsFor, keysOf } from './binds.ts';

/**
 * The keyboard and the mouse Duke Nukem 3D is played with, drawn with the player's keys on them:
 * the keys they move, open, jump, crouch and run with, and what the mouse's buttons and wheel do.
 * The keys are the game's own, which the player changes in its menu, so the drawing only shows
 * them: they are read from the player's settings among their kept files of the game, which the games
 * page reads again each time the game writes them.
 */

/** EDuke32's mouse buttons by their number in eduke32.cfg (`MouseButton0`): the left, the right, the middle, the thumb's, the wheel up and down. */
const LEFT = 0;
const RIGHT = 1;
const MIDDLE = 2;
const WHEEL_UP = 4;
const WHEEL_DOWN = 5;

/** What a function does, as the drawing names it; a function not here is named by its name, its underscores spaces. */
const ACTIONS: Record<string, string> = {
  Move_Forward: 'Forward',
  Move_Backward: 'Back',
  Turn_Left: 'Turn left',
  Turn_Right: 'Turn right',
  Strafe_Left: 'Left',
  Strafe_Right: 'Right',
  Next_Weapon: 'Next weapon',
  Previous_Weapon: 'Prev weapon',
  Quick_Kick: 'Kick',
  Inventory: 'Use item',
  Holo_Duke: 'Holoduke',
  NightVision: 'Night vision',
  MedKit: 'Medkit',
  TurnAround: 'Turn around',
  AutoRun: 'Always run',
};

const actionOf = (name: string): string => ACTIONS[name] ?? name.replace(/_/g, ' ');

/** A key's name short enough for a key cap: `A`, `↑` for Up, `⇧` for LShift, `N8` for Kpad8. */
function keyLabel(key: string): string {
  const named: Record<string, string> = {
    Up: '↑',
    Down: '↓',
    Left: '←',
    Right: '→',
    Space: 'Space',
    LShift: '⇧',
    RShift: '⇧',
    LCtrl: 'Ctrl',
    RCtrl: 'Ctrl',
    LAlt: 'Alt',
    RAlt: 'Alt',
    Enter: '⏎',
    KpdEnt: '⏎',
    Tab: '⇥',
    BakSpc: '⌫',
    CapLck: '⇪',
    Escape: 'Esc',
    Insert: 'Ins',
    Delete: 'Del',
  };
  return named[key] ?? key.replace(/^Kpad/, 'N').slice(0, 4);
}

/** A key's name in full, for a tooltip: `A`, `up arrow`, `left Shift`, `keypad 8`. */
function keyName(key: string): string {
  if (/^(Up|Down|Left|Right)$/.test(key)) return `${key.toLowerCase()} arrow`;
  const side = /^([LR])(Shift|Ctrl|Alt)$/.exec(key);
  if (side) return `${side[1] === 'L' ? 'left' : 'right'} ${side[2]}`;
  const named: Record<string, string> = { KpdEnt: 'keypad Enter', BakSpc: 'Backspace', CapLck: 'Caps Lock', ScrLck: 'Scroll Lock', NumLck: 'Num Lock' };
  return named[key] ?? key.replace(/^Kpad/, 'keypad ');
}

/** A key cap at `x`,`y`, `w` wide: the player's key for the action on it, the action's name under it, dim when no key does it. */
function Cap({ x, y, w, action, keys }: { x: number; y: number; w: number; action: string; keys: string[] }) {
  const title = keys.length ? `${action}: ${keys.map(keyName).join(' or ')}` : `${action}: no key`;
  return <KeyCap id={action} x={x} y={y} w={w} label={keys.length ? keyLabel(keys[0]) : undefined} name={action} title={title} dim={!keys.length} />;
}

/** The mouse at `x`,`y`: what its buttons do on them, and its wheel's two ways and its click under them. */
function Mouse({ x, y, buttons }: { x: number; y: number; buttons: string[] }) {
  const button = (index: number) => buttons[index] ? actionOf(buttons[index]) : '';
  const click = button(MIDDLE);
  return (
    <MouseDrawing
      x={x}
      y={y}
      left={button(LEFT)}
      right={button(RIGHT)}
      wheel={{ up: button(WHEEL_UP) || 'nothing', down: button(WHEEL_DOWN) || 'nothing' }}
      middle={click}
      title={`Left button: ${button(LEFT) || 'nothing'}. Right button: ${button(RIGHT) || 'nothing'}. Middle button: ${click || 'nothing'}. Wheel up: ${
        button(WHEEL_UP) || 'nothing'
      }, down: ${button(WHEEL_DOWN) || 'nothing'}.`}
    />
  );
}

/**
 * The keys and the mouse `game` is played with, the player's keys on them. Beside forward and back
 * are the keys that strafe when the player strafes with letters, as WASD does, and those that turn
 * otherwise, as Duke's arrows do. An `editable` one, in the Keys dialog, says under it where in the
 * game's menu they are changed.
 */
export function DukePad({ editable, kept }: { game: Game; editable: boolean; kept: KeptFiles }) {
  const binds = bindsFor(kept);
  const keys = (name: string) => keysOf(binds, name);
  const strafes = /^[A-Z]$/.test(keys('Strafe_Left')[0] ?? '');
  const left = strafes ? 'Strafe_Left' : 'Turn_Left';
  const right = strafes ? 'Strafe_Right' : 'Turn_Right';
  return (
    <PadDrawing below={editable && <PadNote>The keys are changed in the game, in Options › Control Setup.</PadNote>}>
      <Cap x={78} y={2} w={34} action='Forward' keys={keys('Move_Forward')} />
      <Cap x={0} y={42} w={34} action='Fire' keys={keys('Fire')} />
      <Cap x={40} y={42} w={34} action={strafes ? 'Left' : 'Turn L'} keys={keys(left)} />
      <Cap x={78} y={42} w={34} action='Back' keys={keys('Move_Backward')} />
      <Cap x={116} y={42} w={34} action={strafes ? 'Right' : 'Turn R'} keys={keys(right)} />
      <Cap x={162} y={42} w={34} action='Jump' keys={keys('Jump')} />
      <Cap x={0} y={82} w={60} action='Run' keys={keys('Run')} />
      <Cap x={66} y={82} w={90} action='Open' keys={keys('Open')} />
      <Cap x={162} y={82} w={34} action='Crouch' keys={keys('Crouch')} />
      <Mouse x={222} y={4} buttons={binds.buttons} />
    </PadDrawing>
  );
}
