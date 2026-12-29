/**
 * @file src/content/packs/cultures/kingdom_morningstar/p6a_c3_ms_quest_charter_of_wheatwind_valley.js
 * Phase 6 Wave P6A11 standalone deterministic voxel prop module:
 * `c3_ms_quest_charter_of_wheatwind_valley` (`pack_c3_culture_kingdom_morningstar`).
 *
 * Charter of Wheatwind Valley Lectern & Scroll Case (麦风谷特许宪章案台):
 * - Grounded Morningstar limestone plinth supporting a carved golden-oak royal lectern
 *   draped with crimson velvet, displaying the unfurled parchment Charter of Wheatwind Valley
 *   pinned by gilded wheat-sheaf brass rollers, crimson royal wax seal, inkwell, and scroll case.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.02m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ms_quest_charter_of_wheatwind_valley';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_kingdom_morningstar';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 68;
const GRID_D = 52;
const CX = 29;
const CZ = 26;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '麦风谷特许宪章案台',
  nameEn: 'Charter of Wheatwind Valley Lectern',
  category: 'prop',
  subCategory: 'royal_charter_lectern',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'morningstar_limestone_plinth',
    'carved_golden_oak',
    'royal_crimson_velvet',
    'gilded_wheat_brass',
    'vellum_charter_parchment',
    'crimson_royal_wax_seal',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"wheatwind_charter_text","kind":"text","socket":"charter_front_read","at":[0,1.12,0.22],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.12, y: 1.34, z: 1.00 }),
  placement: 'ground',
  semanticMaterialCategory: 'carved_golden_oak',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'charter_front_read',
      kind: 'read_charter',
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

export function buildCharterOfWheatwindValley(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.76,
  });

  // semantic: morningstar_limestone_plinth (1-voxel fine paint)
  const stonePlinth = paint('ashlar', 0xc8bfa8);
  const stoneDark = paint('ashlar', 0x9c927d);
  // semantic: carved_golden_oak (1-voxel fine paint)
  const oakMain = paint('timber', 0x7a512d);
  const oakDark = paint('timber', 0x4f331b);
  // semantic: royal_crimson_velvet (1-voxel fine paint)
  const velvetRed = paint('silk', 0x8f242b);
  const velvetTrim = paint('metal', 0xdcb14a);
  // semantic: gilded_wheat_brass (1-voxel fine paint)
  const brassGilt = paint('metal', 0xd9ad46);
  const brassDark = paint('metal', 0x8f6b24);
  // semantic: vellum_charter_parchment (1-voxel fine paint)
  const parchment = paint('silk', 0xf2e6cc);
  const inkLine = paint('silk', 0x3b3530);
  // semantic: crimson_royal_wax_seal (glazed accent)
  const waxSeal = paint('glaze', 0xb8252a);

  // 1. Grounded stepped Morningstar limestone base (y = 0..8)
  g.box(CX - 23, 0, CZ - 19, CX + 23, 4, CZ + 19, stoneDark, 'ashlar');
  g.box(CX - 19, 5, CZ - 15, CX + 19, 8, CZ + 15, stonePlinth, 'ashlar');

  // 2. Carved oak lectern pedestal with twin side piers & cross-stretcher (y = 9..46)
  for (const px of [CX - 14, CX + 14]) {
    g.box(px - 3, 9, CZ - 11, px + 3, 13, CZ + 11, oakDark, 'timber');
    g.box(px - 2, 14, CZ - 7, px + 2, 44, CZ + 7, oakMain, 'timber');
    g.box(px - 3, 44, CZ - 10, px + 3, 47, CZ + 10, oakDark, 'timber');
  }
  // Central recessed paneled oak modesty cabinet & velvet runner drape
  g.box(CX - 11, 14, CZ - 5, CX + 11, 44, CZ + 5, oakDark, 'timber');
  g.box(CX - 7, 16, CZ + 5, CX + 7, 45, CZ + 6, velvetRed, 'silk');
  g.box(CX - 7, 15, CZ + 6, CX + 7, 16, CZ + 6, velvetTrim, 'brass');
  if (isHighDetail) {
    // Gilded Morningstar sunburst emblem on front velvet drape
    g.box(CX - 3, 28, CZ + 7, CX + 3, 34, CZ + 7, brassGilt, 'brass');
    g.box(CX - 1, 26, CZ + 7, CX + 1, 36, CZ + 7, brassGilt, 'brass');
    g.box(CX - 5, 30, CZ + 7, CX + 5, 32, CZ + 7, brassGilt, 'brass');
  }

  // 3. Wide sloped lectern desk table (y = 47..58, sloping up toward -Z)
  for (let s = 0; s < 10; s += 1) {
    const z0 = CZ + 11 - s * 2;
    const z1 = z0 + 1;
    const yTop = 48 + s;
    g.box(CX - 22, 47, z0, CX + 22, yTop, z1, oakMain, 'timber');
  }
  // Front lip stop rail preventing scroll from sliding off
  g.box(CX - 22, 49, CZ + 11, CX + 22, 51, CZ + 13, oakDark, 'timber');
  g.box(CX - 22, 51, CZ + 12, CX + 22, 51, CZ + 13, brassGilt, 'brass');

  // 4. Unfurled Charter of Wheatwind Valley parchment & gilded scroll rollers
  for (let s = 1; s < 9; s += 1) {
    const z0 = CZ + 11 - s * 2;
    const yTop = 49 + s;
    g.box(CX - 14, yTop, z0, CX + 10, yTop + 1, z0 + 1, parchment, 'fabric');
    if (isHighDetail && s % 2 === 0) {
      // Dark calligraphic charter text lines
      g.box(CX - 11, yTop + 1, z0, CX + 7, yTop + 1, z0, inkLine, 'fabric');
    }
  }
  // Gilded brass top & bottom scroll rollers
  g.box(CX - 16, 58, CZ - 8, CX + 12, 60, CZ - 5, brassGilt, 'brass');
  g.box(CX - 16, 50, CZ + 8, CX + 12, 52, CZ + 10, brassGilt, 'brass');
  // Prominent crimson royal wax seal & dangling gold ribbon at bottom-right of charter
  g.box(CX + 5, 51, CZ + 5, CX + 9, 53, CZ + 9, waxSeal, 'glaze');
  g.box(CX + 6, 50, CZ + 9, CX + 8, 51, CZ + 12, brassGilt, 'silk');

  // 5. Flanking royal charter cylindrical scroll case & brass inkwell on right desk shelf (+X)
  g.box(CX + 13, 52, CZ - 4, CX + 19, 57, CZ + 8, velvetRed, 'silk');
  g.box(CX + 13, 52, CZ - 5, CX + 19, 57, CZ - 4, brassDark, 'brass');
  g.box(CX + 13, 52, CZ + 8, CX + 19, 57, CZ + 9, brassGilt, 'brass');
  // Small brass inkwell pot on upper-left desk corner
  g.box(CX - 20, 56, CZ - 6, CX - 16, 60, CZ - 2, brassDark, 'brass');
  g.box(CX - 19, 61, CZ - 5, CX - 17, 62, CZ - 3, brassGilt, 'brass');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.26,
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

export const build = buildCharterOfWheatwindValley;
export default buildCharterOfWheatwindValley;
