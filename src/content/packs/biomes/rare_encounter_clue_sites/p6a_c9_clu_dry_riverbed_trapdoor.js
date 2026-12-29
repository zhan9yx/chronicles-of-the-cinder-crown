/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_dry_riverbed_trapdoor.js
 * Phase 6 Wave P6A03 standalone deterministic voxel prop module:
 * `c9_clu_dry_riverbed_trapdoor` (`pack_c9_rare_encounter_clue_sites`).
 *
 * Dry Riverbed Trapdoor (干涸河床活板门):
 * - Grounded dry cracked riverbed silt-and-cobble mound framing a recessed heavy oak
 *   cellar trapdoor set inside dressed stone curbing.
 * - Reinforced with 3 forged-iron strap hinges, riveted iron corner braces, a raised iron
 *   pull ring, and a weathered bronze padlock clasp.
 * - Strictly DRY: zero static water voxels anywhere (100% arid riverbed gravel/silt/stone).
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_clu_dry_riverbed_trapdoor';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_encounter_clue_sites';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 30;
const GRID_D = 64;
const CX = 32;
const CZ = 32;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '干涸河床活板门',
  nameEn: 'Dry Riverbed Trapdoor',
  category: 'prop',
  subCategory: 'rare_encounter_clue_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'dry_riverbed_silt',
    'river_cobble_stone',
    'dressed_hatch_curbing',
    'seasoned_oak_plank',
    'forged_iron_strap',
    'weathered_bronze_lock',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_trapdoor_hatch","kind":"door","socket":"trapdoor_front_open","at":[0,0.36,0.52],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.56, y: 0.70, z: 1.56 }),
  placement: 'ground',
  semanticMaterialCategory: 'dry_riverbed_silt',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'trapdoor_front_open',
      kind: 'open_trapdoor',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.76 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.24 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export function buildDryRiverbedTrapdoor(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.88,
  });

  // semantic: dry_riverbed_silt (1-voxel fine paint, zero water)
  const drySilt = paint('plaster', 0xa69478);
  const siltDark = paint('plaster', 0x85745a);
  // semantic: river_cobble_stone (1-voxel fine paint)
  const cobbleMid = paint('ashlar', 0x7a7870);
  const cobbleLight = paint('ashlar', 0x9c988e);
  // semantic: dressed_hatch_curbing (1-voxel fine paint)
  const curbStone = paint('ashlar', 0x676a6c);
  const curbCap = paint('ashlar', 0x8a8d8e);
  // semantic: seasoned_oak_plank (1-voxel fine paint)
  const oakPlank = paint('timber', 0x6e4e32);
  const oakDark = paint('timber', 0x4a3320);
  // semantic: forged_iron_strap (1-voxel fine paint)
  const ironDark = paint('metal', 0x2b3036);
  const ironRust = paint('metal', 0x5c3e2c);
  // semantic: weathered_bronze_lock (1-voxel fine paint)
  const bronzeLock = paint('metal', 0xb68b3e);

  // 1. Dry riverbed silt & gravel apron grounded flush on y = 0..5
  for (let dz = -29; dz <= 29; dz += 1) {
    for (let dx = -29; dx <= 29; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist > 29.5) continue;
      const h = dist < 21 ? 5 : (dist < 25 ? 3 : 1);
      const col = (dx + dz) % 7 === 0 ? siltDark : drySilt;
      g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, col, 'soil');
    }
  }

  // Scattered dry rounded river cobbles half-buried in silt around perimeter
  const cobbles = [
    [-22, -16, 4, 3], [20, -18, 4, 3], [-24, 12, 5, 4], [21, 14, 4, 3],
    [-10, -24, 4, 3], [12, 23, 5, 3], [-25, -2, 3, 4], [24, -4, 4, 4],
  ];
  for (const [ox, oz, rw, rd] of cobbles) {
    g.box(CX + ox - rw, 1, CZ + oz - rd, CX + ox + rw, 6, CZ + oz + rd, cobbleMid, 'stone');
    g.box(CX + ox - rw + 1, 7, CZ + oz - rd + 1, CX + ox + rw - 1, 8, CZ + oz + rd - 1, cobbleLight, 'stone');
  }

  // 2. Raised dressed-stone hatch curbing frame (x = CX-19..CX+19, z = CZ-19..CZ+19, y = 4..13)
  g.box(CX - 19, 4, CZ - 19, CX + 19, 12, CZ + 19, curbStone, 'ashlar');
  g.box(CX - 20, 12, CZ - 20, CX + 20, 13, CZ + 20, curbCap, 'ashlar');
  // Hollow recessed hatch well inside stone curb (dry solid oak floor inside, closed bottom)
  g.clearBox(CX - 14, 10, CZ - 14, CX + 14, 14, CZ + 14);

  // 3. Heavy oak plank trapdoor leaf seated inside stone frame (y = 10..14)
  g.box(CX - 14, 10, CZ - 14, CX + 14, 13, CZ + 14, oakPlank, 'timber');
  // Dark plank seam grooves along Z axis
  for (let px = CX - 10; px <= CX + 10; px += 5) {
    g.box(px, 13, CZ - 14, px, 13, CZ + 14, oakDark, 'timber');
  }
  // Oak border batten frame on top face
  g.box(CX - 14, 14, CZ - 14, CX + 14, 14, CZ - 12, oakDark, 'timber');
  g.box(CX - 14, 14, CZ + 12, CX + 14, 14, CZ + 14, oakDark, 'timber');
  g.box(CX - 14, 14, CZ - 14, CX - 12, 14, CZ + 14, oakDark, 'timber');
  g.box(CX + 12, 14, CZ - 14, CX + 14, 14, CZ + 14, oakDark, 'timber');

  // 4. Forged-iron strap hinges (rear -Z edge), corner brackets & pull-ring handle
  for (const hx of [CX - 9, CX, CX + 9]) {
    // Hinge barrel anchored across stone curb and door rear
    g.box(hx - 2, 14, CZ - 18, hx + 2, 16, CZ - 13, ironDark, 'forged_metal');
    // Long iron strap running forward across oak planks
    g.box(hx - 1, 14, CZ - 14, hx + 1, 15, CZ + 6, hx === CX ? ironRust : ironDark, 'forged_metal');
    if (isHighDetail) {
      for (const rz of [CZ - 10, CZ - 4, CZ + 2]) {
        g.set(hx, 16, rz, bronzeLock, 'forged_metal');
      }
    }
  }

  // Front (+Z) raised iron pull-ring & bronze padlock hasp
  g.box(CX - 5, 14, CZ + 9, CX + 5, 15, CZ + 13, ironDark, 'forged_metal');
  g.box(CX - 3, 16, CZ + 10, CX - 2, 20, CZ + 11, ironDark, 'forged_metal');
  g.box(CX + 2, 16, CZ + 10, CX + 3, 20, CZ + 11, ironDark, 'forged_metal');
  g.box(CX - 3, 20, CZ + 10, CX + 3, 21, CZ + 11, ironRust, 'forged_metal');

  // Heavy bronze padlock clasp bridging front door lip onto stone curb
  g.box(CX + 7, 14, CZ + 12, CX + 10, 16, CZ + 17, ironDark, 'forged_metal');
  g.box(CX + 7, 11, CZ + 16, CX + 10, 15, CZ + 19, bronzeLock, 'forged_metal');

  // Small drift of dry silt & pebbles swept onto one corner of the hatch
  if (isHighDetail) {
    g.box(CX - 18, 14, CZ - 18, CX - 10, 15, CZ - 12, drySilt, 'soil');
    g.box(CX - 16, 16, CZ - 16, CX - 13, 16, CZ - 14, cobbleLight, 'stone');
  }

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.20,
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

export const build = buildDryRiverbedTrapdoor;
export default buildDryRiverbedTrapdoor;
