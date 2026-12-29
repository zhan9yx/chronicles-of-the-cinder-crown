/**
 * @file src/content/packs/quests_factions/p6a_c5_qf_staff_town_lantern_night_watchman.js
 * Phase 6 Wave P6A11 standalone deterministic voxel prop module:
 * `c5_qf_staff_town_lantern_night_watchman` (`pack_c2_quests_factions_contracts`).
 *
 * Night Watchman's Town Lantern Post (守夜人提灯哨岗立架):
 * - Grounded dressed-stone curb plinth with forged-iron shoe collars anchoring a stout
 *   chamfered dark-oak watchman's lantern post, complete with a side bronze curfew bell
 *   and scrolled wrought-iron overhang jib suspending a hexagonal brass-framed night lantern.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_qf_staff_town_lantern_night_watchman';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_quests_factions_contracts';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 92;
const GRID_D = 44;
const CX = 20;
const CZ = 22;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '守夜人提灯哨岗立架',
  nameEn: 'Night Watchman Town Lantern Post',
  category: 'prop',
  subCategory: 'town_watch_lantern_post',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'dressed_cobble_curb',
    'seasoned_oak_post',
    'forged_iron_bracket',
    'cast_brass_lantern_cage',
    'warm_watch_flame',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"watchman_lantern_light","kind":"light","socket":"watch_post_inspect","at":[0.36,1.72,0],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.30, y: 2.28, z: 1.04 }),
  placement: 'ground',
  semanticMaterialCategory: 'seasoned_oak_post',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'watch_post_inspect',
      kind: 'inspect_watch_post',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.04 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export function buildTownLanternNightWatchman(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.78,
  });

  // semantic: dressed_cobble_curb (1-voxel fine paint)
  const stoneDark = paint('ashlar', 0x4c525a);
  const stoneLight = paint('ashlar', 0x767c82);
  // semantic: seasoned_oak_post (1-voxel fine paint)
  const oakDark = paint('timber', 0x473120);
  const oakMid = paint('timber', 0x694a30);
  // semantic: forged_iron_bracket (1-voxel fine paint)
  const ironDark = paint('metal', 0x242930);
  const ironMid = paint('metal', 0x434b54);
  // semantic: cast_brass_lantern_cage (1-voxel fine paint)
  const brassBell = paint('metal', 0xc99c42);
  const brassDark = paint('metal', 0x876528);
  // semantic: warm_watch_flame (emissive beacon)
  const flameGlow = 0xffe082;

  // 1. Grounded dressed-stone octagonal curb base (y = 0..14)
  g.box(CX - 12, 0, CZ - 12, CX + 12, 5, CZ + 12, stoneDark, 'stone');
  g.box(CX - 9, 6, CZ - 9, CX + 9, 11, CZ + 9, stoneLight, 'ashlar');
  g.box(CX - 6, 12, CZ - 6, CX + 6, 15, CZ + 6, ironDark, 'forged_metal');

  // 2. Stout chamfered dark-oak watchman's post shaft (y = 15..84)
  g.box(CX - 4, 15, CZ - 4, CX + 4, 83, CZ + 4, oakMid, 'timber');
  for (const [sx, sz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    g.clearBox(CX + sx, 17, CZ + sz, CX + sx, 81, CZ + sz);
  }
  // Bolted forged-iron reinforcing bands
  for (const by of [28, 52, 74]) {
    g.box(CX - 5, by, CZ - 5, CX + 5, by + 2, CZ + 5, ironDark, 'forged_metal');
  }
  // Iron finial cap atop post (y = 84..90)
  g.box(CX - 5, 84, CZ - 5, CX + 5, 85, CZ + 5, ironMid, 'forged_metal');
  g.box(CX - 3, 86, CZ - 3, CX + 3, 88, CZ + 3, brassDark, 'forged_metal');
  g.box(CX - 1, 89, CZ - 1, CX + 1, 90, CZ + 1, brassBell, 'forged_metal');

  // 3. Side curfew watch-bell bracket on -X side (y = 48..55)
  g.box(CX - 13, 52, CZ - 1, CX - 5, 54, CZ + 1, ironDark, 'forged_metal');
  g.box(CX - 12, 49, CZ - 1, CX - 10, 52, CZ + 1, brassDark, 'forged_metal');
  g.box(CX - 14, 45, CZ - 3, CX - 8, 49, CZ + 3, brassBell, 'forged_metal');
  g.box(CX - 12, 44, CZ - 1, CX - 10, 45, CZ + 1, ironDark, 'forged_metal');

  // 4. Scrolled wrought-iron lantern overhang arm extending +X (y = 66..81)
  g.box(CX + 4, 77, CZ - 2, CX + 24, 80, CZ + 2, ironDark, 'forged_metal');
  // Diagonal iron scroll strut supporting arm from shaft
  for (let k = 0; k <= 12; k += 1) {
    g.box(CX + 4 + k, 65 + k, CZ - 1, CX + 6 + k, 67 + k, CZ + 1, ironMid, 'forged_metal');
  }
  if (isHighDetail) {
    // Decorative iron scroll curl under tip
    g.box(CX + 23, 75, CZ - 1, CX + 25, 78, CZ + 1, ironMid, 'forged_metal');
  }

  // 5. Hanging hexagonal brass-and-iron night-watch lantern (centered at x = CX+19, y = 55..76)
  const LX = CX + 19;
  // Suspension iron chain link connecting arm to lantern crown
  g.box(LX - 1, 72, CZ - 1, LX + 1, 77, CZ + 1, ironDark, 'forged_metal');
  // Lantern pagoda hood & vent cap
  g.box(LX - 6, 68, CZ - 6, LX + 6, 70, CZ + 6, ironDark, 'forged_metal');
  g.box(LX - 4, 71, CZ - 4, LX + 4, 72, CZ + 4, brassDark, 'forged_metal');
  // Warm amber flame core inside lantern cage
  g.box(LX - 3, 59, CZ - 3, LX + 3, 67, CZ + 3, flameGlow, 'emissive_rune');
  // 4 corner brass mullions & bottom oil reservoir pan
  for (const [mx, mz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    g.box(LX + mx, 58, CZ + mz, LX + mx + (mx < 0 ? 1 : -1), 68, CZ + mz + (mz < 0 ? 1 : -1), brassBell, 'forged_metal');
  }
  g.box(LX - 6, 56, CZ - 6, LX + 6, 58, CZ + 6, brassDark, 'forged_metal');
  g.box(LX - 3, 54, CZ - 3, LX + 3, 55, CZ + 3, ironDark, 'forged_metal');

  // Oak duty notice board mounted on front (+Z) of lower shaft
  g.box(CX - 6, 32, CZ + 4, CX + 6, 44, CZ + 5, oakDark, 'timber');
  if (isHighDetail) {
    g.box(CX - 4, 34, CZ + 6, CX + 4, 42, CZ + 6, stoneLight, 'ashlar');
  }

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.30,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildTownLanternNightWatchman;
export default buildTownLanternNightWatchman;
export const kineticParts = Object.freeze([]);
