/** A level of a game's episodes: its map's name without `.map` in lower case (`e1l1`), Duke's volume and level from 0, and its title. */
export type Level = { map: string; volume: number; level: number; title: string };

/**
 * A game of the module, a `game` node in /archive/games, as `duke3d-games` answers it: what the
 * Games page reads of it (its `GameEntry`), and what the adapter needs to start it: its GRP and
 * the files beside it.
 */
export type InstalledGame = {
  /** The node's name, which is also how the game's page, a card and the player's saves remember it. */
  id: string;
  /** What the Games page calls it: Duke Nukem 3D's edition when the module knows its GRP, else the node's name. */
  title: string;
  state: 'installed';
  /** The game's node, `/archive/games/<id>`. */
  path: string;
  /** Its GRP, its size and its user maps, as the Games page shows them under its title. */
  detail: string;
  /** What the game is, for a game the module knows, shown under its title on its page. */
  description?: string;
  /** Its genre on the Games page: `Shooter`, as libretro's database names Duke Nukem 3D's. */
  genre: 'Shooter';
  /** The year it came out and who made it, for an edition the module knows. */
  year?: number;
  developer?: string;
  /** What it was made for, `dos`, and the most who play it at once. */
  platform: 'dos';
  players: number;
  /**
   * Its picture, `coverPath` once it is there: its title screen, read out of its GRP and written
   * there as a PNG the first time it is listed, or a frame taken on its page since; none when the GRP
   * has none.
   */
  cover?: string;
  /** `coverPhoto` in its node, where its picture is kept. */
  coverPath: string;
  /** The game's GRP, `duke3d.grp` or another `duke3d*.grp`, as named in the node. */
  grp: string;
  /** Every file in the node but its cover and hidden files, the GRP among them: the game loads them all, as Duke did from its directory. */
  files: string[];
  /** Bytes, the files together. */
  size: number;
  /** Its episodes' levels whose maps its GRP holds, in the order the episodes play them. */
  levels?: Level[];
  /**
   * The maps it is started or hosted on: its levels' (`e1l1`), then its user maps, the `.map` files in
   * its node, by name without `.map`; the shareware episode plays no user maps.
   */
  maps?: string[];
  /** Its levels' titles, by their maps' names: `e1l1`, `Hollywood Holocaust`. */
  mapTitles?: Record<string, string>;
  /** Whether it can be hosted for others to join: it has maps. */
  hostable?: boolean;
};

/** A free game the drop-in offers, which `games-fetch` fetches, while there is no game by its id. */
export type OfferedGame = {
  /** The name of the game node it is fetched into, and what `games-fetch duke3d` takes. */
  id: string;
  title: string;
  state: 'offered';
  /** Its genre on the Games page, as its offer in the drop-in says it. */
  genre?: string;
  /** What it is, and the bytes fetching it downloads. */
  about: string;
  download: number;
};

/** A game as `duke3d-games` answers it: installed, or offered to fetch. */
export type Game = InstalledGame | OfferedGame;

/** A pack as `duke3d-packs` answers it: what it is, and whether it is fetched, which every game then loads. */
export type Pack = {
  /** What `duke3d-fetch` takes. */
  id: string;
  title: string;
  about: string;
  /** Its file, in the packs folder when fetched. */
  file: string;
  /** Bytes, fetched or to fetch. */
  size: number;
  /** Its definitions files, which the game loads as modules of their own. */
  defs?: string[];
  /** The module's own definitions files for it, in the module's `assets/packs/`, loaded as modules after `defs`. */
  assets?: string[];
  fetched: boolean;
};
