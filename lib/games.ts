/**
 * What the module knows of Duke Nukem 3D's games. A game is a `game` node in /archive/games
 * (`@games/nodes`) holding a `duke3d*.grp`, as Duke Nukem 3D's directory held it: its GRP, and
 * beside it whatever else the game reads, a user map, CON files or demos. The free game the
 * module's drop-in offers `games-fetch` makes one of; a GRP or a folder dropped on the Games page is
 * uploaded into a new one.
 */

/** A base GRP, as EDuke32 looks for one: `duke3d.grp`, `DUKE3D.GRP`, `duke3d_atomic.grp`. */
export const GRP_FILE = /^duke3d.*\.grp$/i;

/**
 * The game types a game is hosted in, as the drop-in's `multiplayer.modes` names them, by Duke's
 * number for each (`ud.m_coop`, global.cpp's `g_gametypeNames`).
 */
export const MODES: Record<string, number> = { dukematch: 0, coop: 1, 'dukematch-nospawn': 2, team: 3, lms: 5 };

/**
 * The bots' skills, as the drop-in's `multiplayer.bots.skills` names them, by the engine's
 * number for each (`Net_SeatBots`), Duke's skill names from the worst.
 */
export const SKILLS: Record<string, number> = { 'piece-of-cake': 0, 'lets-rock': 1, 'come-get-some': 2, 'damn-im-good': 3 };

/** A user map beside the GRP, by its name without `.map`, which the game is started on with `-map`. */
export const MAP_FILE = /^(.+)\.map$/i;

/** The size of the shareware episode's GRP, 1.3D's. */
const SHAREWARE = 11035779;

/** The editions the module knows, by their GRP's size, as EDuke32 knows them. */
const EDITIONS: Record<number, string> = {
  [SHAREWARE]: 'Duke Nukem 3D (shareware)',
  26524524: 'Duke Nukem 3D',
  44348015: 'Duke Nukem 3D: Atomic Edition',
  44356548: 'Duke Nukem 3D: Atomic Edition',
};

/** What each edition is, by its title, for its page. */
const DESCRIPTIONS: Record<string, string> = {
  'Duke Nukem 3D (shareware)':
    "L.A. Meltdown, the first episode of 3D Realms' Duke Nukem 3D (1996): Duke against the alien invaders in a wrecked Los Angeles, free to play and pass on.",
  'Duke Nukem 3D': "3D Realms' 1996 first-person shooter: Duke against the alien invaders across Los Angeles, a space station and the moon, one-liner by one-liner.",
  'Duke Nukem 3D: Atomic Edition':
    "3D Realms' Duke Nukem 3D (1996) with its fourth episode, The Birth: Duke against the alien invaders from Los Angeles to the moon and back, one-liner by one-liner.",
};

/** What the edition titled `title` is, when the module knows it. */
export const descriptionOf = (title: string): string | undefined => DESCRIPTIONS[title];

/** The title of the game named `name` whose GRP is `size` bytes. */
export function titleOf(name: string, size: number): string {
  return EDITIONS[size] ?? name;
}

/** Whether a GRP of `size` bytes is one of the editions the module knows, 3D Realms' own. */
export const isKnown = (size: number): boolean => size in EDITIONS;

/** Whether a GRP of `size` bytes is the shareware episode's, which plays no user map, as Duke's shareware never did. */
export const isShareware = (size: number): boolean => size === SHAREWARE;

/** The shareware episode first, then the whole game, then the rest by name. */
const rank = (title: string) => title === 'Duke Nukem 3D (shareware)' ? 0 : Object.values(EDITIONS).includes(title) ? 1 : 2;

export const byRank = (a: { title: string; id: string }, b: { title: string; id: string }): number => rank(a.title) - rank(b.title) || a.id.localeCompare(b.id);
