/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p6a_c6_home_mooring_wood_post.js
 * Phase 6 Wave P6A07 standalone deterministic voxel furnishing module:
 * `c6_home_mooring_wood_post` (`pack_c6_isekai_slow_life_homestead`).
 *
 * Mooring Wood Post with Coiled Hawser (系船木桩缆绳柱):
 * - Grounded dry quay-edge dressed granite & cobble plinth supporting a stout weathered
 *   oak mooring bollard bound with riveted forged-iron hoop bands and a side mooring ring.
 * - Crowned with a domed patinated-copper rain cap and wrapped with thick coiled hemp
 *   hawser rope around the shaft and neatly coiled on the dry stone base.
 * - Strictly DRY: zero static water voxels anywhere (quay-edge stone + timber + rope only).
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.02m) fine `paint()` sampling.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c6_home_mooring_wood_post';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c6_isekai_slow_life_homestead';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 66;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '系船木桩缆绳柱',
  nameEn: 'Mooring Wood Post with Coiled Hawser',
  category: 'furnishing',
  subCategory: 'homestead_wharf_bollard',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'quay_granite_plinth',
    'weathered_oak_bollard',
    'forged_iron_mooring_ring',
    'patinated_copper_cap',
    'coiled_hemp_hawser',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"mooring_post_tie","kind":"control","socket":"mooring_front_tie","at":[0,0.78,0.24],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.04, y: 1.30, z: 1.04 }),
  placement: 'ground',
  semanticMaterialCategory: 'weathered_oak_bollard',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'mooring_front_tie',
      kind: 'tie_mooring',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.90 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.00 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function fillCyl(g, cx, cz, y0, y1, r, mat, key) {
  const r2 = r * r + 0.5;
  for (let dz = -r; dz <= r; dz += 1) {
    for (let dx = -r; dx <= r; dx += 1) {
      if (dx * dx + dz * dz > r2) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, key);
    }
  }
}

export function buildMooringWoodPost(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.84,
  });

  // semantic: quay_granite_plinth (1-voxel fine paint, strictly dry quay stone)
  const graniteDark = paint('ashlar', 0x565c62);
  const graniteLight = paint('ashlar', 0x7c8288);
  const mossTrim = paint('plaster', 0x4f6846);
  // semantic: weathered_oak_bollard (1-voxel fine paint)
  const oakPost = paint('timber', 0x6b4e34);
  const oakDark = paint('timber', 0x4a3422);
  const oakEnd = paint('endgrain', 0x8f6c4a);
  // semantic: forged_iron_mooring_ring (1-voxel fine paint)
  const ironDark = paint('metal', 0x262b31);
  const ironRivet = paint('metal', 0x4b535c);
  // semantic: patinated_copper_cap (1-voxel fine paint)
  const copperCap = paint('metal', 0x447d6e);
  // semantic: coiled_hemp_hawser (1-voxel fine paint)
  const ropeMain = paint('silk', 0xc2a673);
  const ropeShade = paint('silk', 0x9c8254);

  // 1. Dry quay-edge dressed granite & cobble plinth grounded flush on y = 0..10
  g.box(CX - 22, 0, CZ - 22, CX + 22, 5, CZ + 22, graniteDark, 'ashlar');
  g.box(CX - 18, 6, CZ - 18, CX + 18, 9, CZ + 18, graniteLight, 'ashlar');
  g.box(CX - 13, 10, CZ - 13, CX + 13, 11, CZ + 13, graniteDark, 'ashlar');
  // Corner stone curb blocks & subtle dry moss tufts
  if (isHighDetail) {
    g.box(CX - 22, 6, CZ - 22, CX - 16, 7, CZ - 16, graniteLight, 'ashlar');
    g.box(CX + 16, 6, CZ + 16, CX + 22, 7, CZ + 22, graniteLight, 'ashlar');
    g.box(CX - 21, 0, CZ + 14, CX - 16, 3, CZ + 21, mossTrim, 'foliage');
  }

  // 2. Stout cylindrical weathered oak mooring bollard shaft (y = 10..58)
  fillCyl(g, CX, CZ, 10, 57, 9, oakPost, 'timber');
  // Horizontal cleats / cross-pin horn near top of bollard for rope hitching
  g.box(CX - 15, 48, CZ - 2, CX + 15, 52, CZ + 2, oakDark, 'timber');
  g.box(CX - 16, 49, CZ - 1, CX - 15, 51, CZ + 1, oakEnd, 'endgrain');
  g.box(CX + 15, 49, CZ - 1, CX + 16, 51, CZ + 1, oakEnd, 'endgrain');

  // 3. Riveted forged-iron hoop bands & front mooring iron ring
  for (const by of [13, 44, 54]) {
    fillCyl(g, CX, CZ, by, by + 2, 10, ironDark, 'iron');
    if (isHighDetail) {
      for (const [rx, rz] of [[10, 0], [-10, 0], [0, 10], [0, -10]]) {
        g.set(CX + rx, by + 1, CZ + rz, ironRivet, 'forged_metal');
      }
    }
  }
  // Heavy forged-iron mooring ring bracket on +Z face (y = 33..43)
  g.box(CX - 2, 41, CZ + 9, CX + 2, 44, CZ + 12, ironDark, 'iron');
  // Ring hanging solidly from bracket
  g.box(CX - 4, 34, CZ + 11, CX - 3, 41, CZ + 13, ironDark, 'iron');
  g.box(CX + 3, 34, CZ + 11, CX + 4, 41, CZ + 13, ironDark, 'iron');
  g.box(CX - 4, 33, CZ + 11, CX + 4, 35, CZ + 13, ironRivet, 'forged_metal');

  // 4. Thick braided hemp hawser rope wound tightly around mid-shaft (y = 20..32)
  for (let y = 20; y <= 32; y += 1) {
    const rOuter = (y % 3 === 0) ? 12 : 11;
    const col = (y % 2 === 0) ? ropeMain : ropeShade;
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 8.5 && d <= rOuter + 0.3) {
          g.set(CX + dx, y, CZ + dz, col, 'fabric');
        }
      }
    }
  }

  // Coiled spare hawser rope resting neatly on the dry granite plinth beside the post (+X, +Z)
  const RCX = CX + 12;
  const RCZ = CZ + 8;
  for (let y = 10; y <= 14; y += 1) {
    const col = y % 2 === 0 ? ropeMain : ropeShade;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 3.2 && d <= 7.2) {
          g.set(RCX + dx, y, RCZ + dz, col, 'fabric');
        }
      }
    }
  }
  // Rope tail linking shaft wrap down to base coil (zero floating segments)
  g.box(CX + 8, 14, CZ + 3, CX + 11, 20, CZ + 6, ropeMain, 'fabric');

  // 5. Domed patinated-copper rain cap crowning the bollard (y = 58..64)
  fillCyl(g, CX, CZ, 58, 59, 10, copperCap, 'brass');
  fillCyl(g, CX, CZ, 60, 61, 8, copperCap, 'brass');
  fillCyl(g, CX, CZ, 62, 63, 5, copperCap, 'brass');
  g.box(CX - 2, 64, CZ - 2, CX + 2, 64, CZ + 2, ironRivet, 'forged_metal');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.22,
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

export const build = buildMooringWoodPost;
export default buildMooringWoodPost;
