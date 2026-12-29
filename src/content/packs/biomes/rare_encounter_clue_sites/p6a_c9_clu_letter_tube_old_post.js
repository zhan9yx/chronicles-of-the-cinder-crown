/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_letter_tube_old_post.js
 * Phase 6 Wave P6A03 standalone deterministic voxel prop module:
 * `c9_clu_letter_tube_old_post` (`pack_c9_rare_encounter_clue_sites`).
 *
 * Letter Tube Old Post (旧驿信筒柱):
 * - Grounded roadside cobble-and-ashlar milestone plinth supporting a stout chamfered
 *   weathered oak courier post with forged-iron ground collars and pitched copper rain hood.
 * - Mounted mid-shaft with a horizontal riveted brass courier letter tube in iron brackets,
 *   showing a wax-sealed parchment scroll peeking from the unlatched end-cap, plus a carved
 *   wooden waymarker arm pointing down the old post road.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.02m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_clu_letter_tube_old_post';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_encounter_clue_sites';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 88;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '旧驿信筒柱',
  nameEn: 'Letter Tube Old Post',
  category: 'prop',
  subCategory: 'rare_encounter_clue_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'roadside_cobble_plinth',
    'weathered_oak_post',
    'patinated_copper_hood',
    'riveted_brass_tube',
    'forged_iron_bracket',
    'parchment_and_wax_seal',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_letter_tube_read","kind":"text","socket":"post_front_read","at":[0,1.04,0.24],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.04, y: 1.74, z: 1.04 }),
  placement: 'ground',
  semanticMaterialCategory: 'weathered_oak_post',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'post_front_read',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.90 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.02 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export function buildLetterTubeOldPost(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.80,
  });

  // semantic: roadside_cobble_plinth (1-voxel fine paint)
  const cobbleDark = paint('ashlar', 0x5c5e5a);
  const cobbleLight = paint('ashlar', 0x87867d);
  const mossPad = paint('plaster', 0x556c49);
  // semantic: weathered_oak_post (1-voxel fine paint)
  const oakDark = paint('timber', 0x4f3926);
  const oakMid = paint('timber', 0x6e5137);
  const oakSign = paint('endgrain', 0x99764f);
  // semantic: patinated_copper_hood (1-voxel fine paint)
  const copperHood = paint('metal', 0x447c6d);
  const copperTrim = paint('metal', 0x2f594e);
  // semantic: riveted_brass_tube (1-voxel fine paint)
  const brassMain = paint('metal', 0xc89a42);
  const brassDark = paint('metal', 0x8c6928);
  // semantic: forged_iron_bracket (1-voxel fine paint)
  const ironDark = paint('metal', 0x282d33);
  // semantic: parchment_and_wax_seal (1-voxel fine paint)
  const parchment = paint('silk', 0xe8dcc0);
  const waxRed = paint('glaze', 0xa62c2b);

  // 1. Stepped roadside cobble plinth grounded flush on y = 0..14
  g.box(CX - 14, 0, CZ - 14, CX + 14, 5, CZ + 14, cobbleDark, 'ashlar');
  g.box(CX - 11, 6, CZ - 11, CX + 11, 11, CZ + 11, cobbleLight, 'ashlar');
  g.box(CX - 8, 12, CZ - 8, CX + 8, 14, CZ + 8, cobbleDark, 'ashlar');
  // Moss tufts at base corners
  if (isHighDetail) {
    g.box(CX - 15, 0, CZ + 8, CX - 10, 3, CZ + 14, mossPad, 'foliage');
    g.box(CX + 9, 0, CZ - 15, CX + 15, 3, CZ - 10, mossPad, 'foliage');
  }

  // 2. Stout chamfered weathered oak courier post (y = 14..78)
  g.box(CX - 5, 14, CZ - 5, CX + 5, 77, CZ + 5, oakMid, 'timber');
  // Chamfer corners slightly for authentic hand-hewn silhouette
  for (const [sx, sz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    g.clearBox(CX + sx, 16, CZ + sz, CX + sx, 75, CZ + sz);
  }
  // Forged-iron reinforcing collars at base, mid-shaft, and upper neck
  for (const cy of [15, 42, 66]) {
    g.box(CX - 6, cy, CZ - 6, CX + 6, cy + 2, CZ + 6, ironDark, 'forged_metal');
  }

  // 3. Carved wooden directional waymarker sign arm on upper shaft (y = 58..64, +X)
  g.box(CX + 5, 58, CZ - 1, CX + 22, 64, CZ + 1, oakSign, 'endgrain');
  g.box(CX + 23, 59, CZ - 1, CX + 24, 63, CZ + 1, oakSign, 'endgrain');
  g.box(CX + 25, 60, CZ - 1, CX + 26, 62, CZ + 1, oakSign, 'endgrain');
  // Diagonal knee brace supporting the sign arm
  for (let k = 0; k < 7; k += 1) {
    g.box(CX + 5 + k, 51 + k, CZ - 1, CX + 6 + k, 52 + k, CZ + 1, oakDark, 'timber');
  }

  // 4. Horizontal riveted brass courier letter tube strapped to front (+Z) of post (y = 45..55)
  // Twin forged-iron mounting cradles anchoring tube solidly to post
  for (const bx of [CX - 6, CX + 6]) {
    g.box(bx - 1, 46, CZ + 4, bx + 1, 54, CZ + 14, ironDark, 'forged_metal');
  }
  // Cylindrical horizontal brass tube (x = CX-13..CX+12, center y = 50, z = CZ+10, r = 4)
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      if (dy * dy + dz * dz > 18) continue;
      const isBand = Math.abs(dy) === 4 || Math.abs(dz) === 4;
      g.box(CX - 13, 50 + dy, CZ + 10 + dz, CX + 11, 50 + dy, CZ + 10 + dz, isBand ? brassDark : brassMain, 'brass');
    }
  }
  // Closed riveted left end-cap (-X)
  g.box(CX - 15, 46, CZ + 6, CX - 14, 54, CZ + 14, brassDark, 'brass');
  // Unlatched hinged right end-cap (+X) hanging slightly open below
  g.box(CX + 12, 42, CZ + 7, CX + 13, 47, CZ + 13, brassDark, 'brass');
  // Rolled parchment scroll peeking out of open right end of brass tube, bound with red wax seal
  g.box(CX + 11, 48, CZ + 8, CX + 18, 52, CZ + 12, parchment, 'silk');
  g.box(CX + 14, 48, CZ + 8, CX + 15, 52, CZ + 12, waxRed, 'glaze');

  // 5. Pitched miniature patinated-copper rain hood crowning the post (y = 76..86)
  for (let step = 0; step <= 8; step += 1) {
    const hw = 13 - step;
    g.box(CX - hw, 77 + step, CZ - hw, CX + hw, 77 + step, CZ + hw, step % 2 === 0 ? copperHood : copperTrim, 'brass');
  }
  // Finial brass spire knob at top of rain hood
  g.box(CX - 2, 85, CZ - 2, CX + 2, 86, CZ + 2, brassMain, 'brass');
  g.box(CX - 1, 87, CZ - 1, CX + 1, 87, CZ + 1, brassMain, 'brass');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
    metalness: 0.28,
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

export const build = buildLetterTubeOldPost;
export default buildLetterTubeOldPost;
