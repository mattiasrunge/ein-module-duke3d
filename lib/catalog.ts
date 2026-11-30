import { coverPathOf, keepCover } from '@games/cover';
import { type GameNode, gameNodes } from '@games/nodes';
import { offeredGames } from '@games/offers';
import { type Command, COVER_LINK_NAME, type NodeAttrs } from '@ein/client';
import type { Game, InstalledGame } from './api.ts';
import { coverOf } from './cover.ts';
import { byRank, descriptionOf, GRP_FILE, isKnown, isShareware, MAP_FILE, titleOf } from './games.ts';
import { levelsOf } from './levels.ts';

/** `bytes` as a person reads a size: `11 MB`. */
const sizeText = (bytes: number): string =>
  bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} kB`;

/** The game in the game node `node`, as `duke3d-games` lists it; undefined when it is no game, a node without a base GRP. */
async function readGame(cmd: Command, { name, path }: GameNode): Promise<InstalledGame | undefined> {
  const children = await cmd.sys.vfs.children<NodeAttrs & { size?: number }>(cmd.access, path).catch(() => []);
  // Its cover is the module's, not the game's; its hidden files, its touch layout and its servers, are the games module's.
  const files = children.filter((child) => child.node.type !== 'directory' && child.name !== COVER_LINK_NAME && !child.name.startsWith('.')).map((child) => ({
    name: child.name,
    size: child.node.attrs.size ?? 0,
  }));
  // The game plays the first base GRP by name (`-gamegrp`); the list names the game by it.
  const grp = files.filter((file) => GRP_FILE.test(file.name)).sort((a, b) => a.name.localeCompare(b.name))[0];
  if (!grp) return undefined;
  const size = files.reduce((sum, file) => sum + file.size, 0);
  const levels = await levelsOf(cmd, `${path}/${grp.name}`).catch(() => []);
  // A user map by an episode level's name is played in its place, as Duke plays a map beside the GRP.
  const userMaps = isShareware(grp.size)
    ? []
    : files.map((file) => MAP_FILE.exec(file.name)?.[1]).filter((map): map is string => map !== undefined && !levels.some((level) => level.map === map.toLowerCase())).sort();
  const maps = [...levels.map((level) => level.map), ...userMaps];
  const cover = await keepCover(cmd, path, () => coverOf(cmd, `${path}/${grp.name}`));
  const mapsText = userMaps.length === 0 ? '' : userMaps.length === 1 ? ' · 1 user map' : ` · ${userMaps.length} user maps`;
  const title = titleOf(name, grp.size);
  const description = descriptionOf(title);
  return {
    id: name,
    title,
    state: 'installed',
    path,
    detail: `${grp.name} · ${sizeText(size)}${mapsText}`,
    genre: 'Shooter',
    ...(description ? { description } : {}),
    // An edition the module knows is 3D Realms' of 1996; any GRP is a DOS game, which eight play together.
    ...(isKnown(grp.size) ? { year: 1996, developer: '3D Realms' } : {}),
    platform: 'dos',
    players: 8,
    ...(cover ? { cover } : {}),
    coverPath: coverPathOf(path),
    grp: grp.name,
    files: files.map((file) => file.name).sort(),
    size,
    ...(levels.length > 0 ? { levels } : {}),
    ...(maps.length > 0 ? { maps, mapTitles: Object.fromEntries(levels.map((level) => [level.map, level.title])), hostable: true } : {}),
    // The shareware episode plays no user maps, so a map dropped for it could never be played.
    ...(isShareware(grp.size) ? { sealed: true } : {}),
  };
}

/**
 * The module's games, its game nodes in /archive/games that hold a base GRP, the shareware episode
 * first, then the free games the drop-in offers that are not there, as `duke3d-games` lists them.
 * With `only`, a game's path, that game alone when it is one of the module's, or none: what
 * someone who opened a share link to it reads, who may not list /archive/games.
 */
export async function findGames(cmd: Command, only?: string): Promise<Game[]> {
  const nodes = await gameNodes(cmd, 'duke3d', only);
  const installed = (await Promise.all(nodes.map((node) => readGame(cmd, node).catch(() => undefined)))).filter((game) => game !== undefined).sort(byRank);
  return only !== undefined ? installed : [...installed, ...await offeredGames(cmd, 'duke3d')];
}
