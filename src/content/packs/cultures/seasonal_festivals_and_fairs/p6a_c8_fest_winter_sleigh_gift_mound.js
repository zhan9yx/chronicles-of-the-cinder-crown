/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p6a_c8_fest_winter_sleigh_gift_mound.js
 * Phase 6 Wave P6A07 standalone deterministic voxel prop module:
 * `c8_fest_winter_sleigh_gift_mound` (`pack_c8_seasonal_festivals_and_fairs`).
 *
 * Winter Sleigh Gift Mound (冬祭雪橇礼盒堆):
 * - Grounded festive crimson-lacquered wooden sleigh resting on twin curved forged-iron
 *   runners over a sculpted packed-snow base pad, trimmed with gilded brass rails.
 * - Loaded high with a colorful stepped mound of ribbon-wrapped winter festival gift boxes
 *   (crimson, pine-green, royal-indigo, plum, ivory) and a woven wicker parcel crate.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c8_fest_winter_sleigh_gift_mound';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c8_seasonal_festivals_and_fairs';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 76;
const GRID_H = 52;
const GRID_D = 52;
const CX = 38;
const CZ = 26;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '冬祭雪橇礼盒堆',
  nameEn: 'Winter Sleigh Gift Mound',
  category: 'prop',
  subCategory: 'winter_festival_sleigh',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'packed_winter_snow',
    'forged_iron_runner',
    'crimson_lacquered_wood',
    'gilded_brass_trim',
    'festive_gift_wrap_silk',
    'woven_wicker_crate',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"winter_sleigh_gifts","kind":"clue","socket":"sleigh_front_inspect","at":[0,0.84,0.56],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.88, y: 1.28, z: 1.26 }),
  placement: 'ground',
  semanticMaterialCategory: 'crimson_lacquered_wood',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sleigh_front_inspect',
      kind: 'inspect_festival_prop',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.05 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.15 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function addGiftBox(g, x0, y0, z0, x1, y1, z1, wrapMat, ribbonMat, wrapKey = 'silk', ribbonKey = 'silk') {
  g.box(x0, y0, z0, x1, y1, z1, wrapMat, wrapKey);
  const mx = Math.floor((x0 + x1) * 0.5);
  const mz = Math.floor((z0 + z1) * 0.5);
  // Crossed festive ribbon bands
  g.box(mx - 1, y0, z0, mx, y1 + 1, z1, ribbonMat, ribbonKey);
  g.box(x0, y0, mz - 1, x1, y1 + 1, mz, ribbonMat, ribbonKey);
  // Top bow knot
  g.box(mx - 2, y1 + 1, mz - 1, mx + 1, y1 + 2, mz, ribbonMat, ribbonKey);
  g.box(mx - 1, y1 + 1, mz - 2, mx, y1 + 2, mz + 1, ribbonMat, ribbonKey);
}

export function buildWinterSleighGiftMound(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.72,
  });

  // semantic: packed_winter_snow (1-voxel fine paint)
  const snowBase = paint('plaster', 0xe8f1f9);
  const snowShadow = paint('plaster', 0xcad9e8);
  // semantic: forged_iron_runner (1-voxel fine paint)
  const ironRunner = paint('metal', 0x2e343c);
  // semantic: crimson_lacquered_wood (1-voxel fine paint)
  const sleighRed = paint('timber', 0x9c2626);
  const sleighDark = paint('timber', 0x6b1818);
  const oakDeck = paint('timber', 0x6f4d31);
  // semantic: gilded_brass_trim (1-voxel fine paint)
  const brassGilt = paint('metal', 0xdcb049);
  // semantic: festive_gift_wrap_silk (1-voxel fine paint)
  const wrapGreen = paint('silk', 0x2d6b47);
  const wrapBlue = paint('silk', 0x2d548a);
  const wrapPlum = paint('silk', 0x76376b);
  const wrapCream = paint('silk', 0xefe3c8);
  const ribbonGold = paint('metal', 0xe5be58);
  const ribbonRed = paint('silk', 0xc93434);
  // semantic: woven_wicker_crate (1-voxel fine paint)
  const wicker = paint('thatch', 0xb68e54);

  // 1. Grounded packed-snow mound base (y = 0..2)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -35; dx <= 35; dx += 1) {
      const n = (dx * dx) / (35 * 35) + (dz * dz) / (22 * 22);
      if (n > 1.0) continue;
      g.box(CX + dx, 0, CZ + dz, CX + dx, n < 0.75 ? 2 : 1, CZ + dz, n > 0.85 ? snowShadow : snowBase, 'snow');
    }
  }

  // 2. Twin curved forged-iron & brass sleigh runners grounded firmly onto snow (y = 2..14)
  for (const rz of [CZ - 14, CZ + 14]) {
    // Flat gliding runner rail
    g.box(CX - 28, 2, rz - 1, CX + 24, 4, rz + 1, ironRunner, 'forged_metal');
    // Upward curved front prow curl (+X)
    g.box(CX + 25, 3, rz - 1, CX + 28, 6, rz + 1, ironRunner, 'forged_metal');
    g.box(CX + 29, 6, rz - 1, CX + 31, 12, rz + 1, brassGilt, 'brass');
    g.box(CX + 27, 12, rz - 1, CX + 30, 15, rz + 1, brassGilt, 'brass');
    // Vertical runner stanchions supporting sleigh chassis
    for (const sx of [CX - 22, CX - 6, CX + 10, CX + 20]) {
      g.box(sx - 1, 5, rz - 1, sx + 1, 11, rz + 1, ironRunner, 'forged_metal');
    }
  }
  // Cross tie-bars connecting left & right runners
  for (const sx of [CX - 22, CX - 6, CX + 10, CX + 20]) {
    g.box(sx - 1, 9, CZ - 14, sx + 1, 10, CZ + 14, oakDeck, 'timber');
  }

  // 3. Crimson-lacquered carved wooden sleigh body (y = 11..26)
  // Solid oak cargo deck floor
  g.box(CX - 26, 11, CZ - 15, CX + 22, 13, CZ + 15, oakDeck, 'timber');
  // Left & right crimson side panels with gilded top rails
  for (const sz of [CZ - 16, CZ + 14]) {
    g.box(CX - 26, 12, sz, CX + 22, 23, sz + 2, sleighRed, 'timber');
    g.box(CX - 27, 23, sz, CX + 23, 25, sz + 2, brassGilt, 'brass');
    if (isHighDetail) {
      g.box(CX - 24, 15, sz, CX + 20, 16, sz + 2, sleighDark, 'timber');
    }
  }
  // High curved rear backrest (-X)
  g.box(CX - 27, 12, CZ - 16, CX - 24, 29, CZ + 16, sleighRed, 'timber');
  g.box(CX - 28, 29, CZ - 16, CX - 23, 31, CZ + 16, brassGilt, 'brass');
  // Curved front dashboard (+X)
  g.box(CX + 21, 12, CZ - 16, CX + 24, 24, CZ + 16, sleighRed, 'timber');
  g.box(CX + 23, 24, CZ - 16, CX + 26, 26, CZ + 16, brassGilt, 'brass');

  // 4. Stepped festive gift box mound piled inside sleigh bed (y = 14..48)
  // Lower layer of large parcels & woven wicker crate
  addGiftBox(g, CX - 22, 14, CZ - 12, CX - 8, 28, CZ + 1, wrapGreen, ribbonGold, 'silk', 'brass');
  addGiftBox(g, CX - 21, 14, CZ + 3, CX - 9, 26, CZ + 12, wrapBlue, wrapCream, 'silk', 'silk');
  addGiftBox(g, CX - 6, 14, CZ - 12, CX + 8, 27, CZ + 2, wrapCream, ribbonRed, 'silk', 'silk');
  g.box(CX + 10, 14, CZ - 11, CX + 20, 25, CZ + 1, wicker, 'thatch');
  addGiftBox(g, CX - 4, 14, CZ + 4, CX + 14, 26, CZ + 13, wrapPlum, ribbonGold, 'silk', 'brass');

  // Upper stacked gift boxes rising above the gilded sleigh rails
  addGiftBox(g, CX - 18, 29, CZ - 9, CX - 5, 39, CZ + 4, sleighRed, ribbonGold, 'silk', 'brass');
  addGiftBox(g, CX - 3, 28, CZ - 8, CX + 9, 37, CZ + 5, wrapBlue, ribbonGold, 'silk', 'brass');
  if (isHighDetail) {
    addGiftBox(g, CX - 12, 40, CZ - 6, CX - 2, 47, CZ + 3, wrapGreen, ribbonRed, 'silk', 'silk');
  }

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.24,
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

export const build = buildWinterSleighGiftMound;
export default buildWinterSleighGiftMound;
