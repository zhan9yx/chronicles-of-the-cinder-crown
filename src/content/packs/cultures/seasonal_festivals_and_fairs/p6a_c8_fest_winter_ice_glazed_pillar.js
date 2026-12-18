/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p6a_c8_fest_winter_ice_glazed_pillar.js
 * Phase 6 Wave P6A07 standalone deterministic voxel prop module:
 * `c8_fest_winter_ice_glazed_pillar` (`pack_c8_seasonal_festivals_and_fairs`).
 *
 * Winter Ice-Glazed Lantern Pillar (冬祭冰釉灯柱):
 * - Grounded octagonal dark-basalt plinth with packed-snow collar, rising into a
 *   faceted celadon-ice glazed ceramic shaft banded with gilded bronze festival rings.
 * - Crowned by an openwork bronze lantern housing enclosing a warm amber festival beacon
 *   and topped with a frost-glazed tiered finial spire.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c8_fest_winter_ice_glazed_pillar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c8_seasonal_festivals_and_fairs';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 96;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '冬祭冰釉灯柱',
  nameEn: 'Winter Ice-Glazed Lantern Pillar',
  category: 'prop',
  subCategory: 'winter_festival_lantern',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'dark_basalt_plinth',
    'packed_winter_snow',
    'ice_glazed_ceramic',
    'gilded_festival_bronze',
    'warm_lantern_beacon',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"winter_pillar_lantern","kind":"light","socket":"pillar_front_inspect","at":[0,1.72,0],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.15, y: 2.38, z: 1.15 }),
  placement: 'ground',
  semanticMaterialCategory: 'ice_glazed_ceramic',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'pillar_front_inspect',
      kind: 'inspect_festival_prop',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.60 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.02 }),
        yawRad: 0,
      }),
    }),
  ]),
});

function fillOct(g, cx, cz, y0, y1, r, mat, key) {
  const cut = Math.floor(r * 1.42);
  for (let dz = -r; dz <= r; dz += 1) {
    const az = Math.abs(dz);
    const maxDx = Math.min(r, cut - az);
    if (maxDx < 0) continue;
    g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, mat, key);
  }
}

export function buildWinterIceGlazedPillar(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.56,
  });

  // semantic: dark_basalt_plinth (1-voxel fine paint)
  const basaltDark = paint('ashlar', 0x3b424c);
  const basaltMid = paint('ashlar', 0x56606e);
  // semantic: packed_winter_snow (1-voxel fine paint)
  const snowBright = paint('plaster', 0xedf4fb);
  // semantic: ice_glazed_ceramic (1-voxel fine paint)
  const iceGlaze = paint('glaze', 0x8ecae6);
  const iceDeep = paint('glaze', 0x4d94b8);
  const icePale = paint('glaze', 0xcbe8f6);
  // semantic: gilded_festival_bronze (1-voxel fine paint)
  const bronzeDark = paint('metal', 0x73562e);
  const bronzeGilt = paint('metal', 0xdca946);
  // semantic: warm_lantern_beacon (emissive core)
  const beaconWarm = 0xffd77a;

  // 1. Stepped octagonal dark-basalt plinth grounded flush on y = 0..15
  fillOct(g, CX, CZ, 0, 5, 19, basaltDark);
  fillOct(g, CX, CZ, 6, 11, 15, basaltMid);
  fillOct(g, CX, CZ, 12, 14, 12, bronzeDark, 'forged_metal');
  // Packed snow rim resting on plinth ledge
  fillOct(g, CX, CZ, 6, 7, 17, snowBright);
  fillOct(g, CX, CZ, 12, 13, 13, snowBright);

  // 2. Faceted ice-glazed ceramic column shaft (y = 15..58)
  fillOct(g, CX, CZ, 15, 58, 8, iceGlaze, 'glazed_ceramic');
  // Vertical ice-crystal fluting ribs & bronze festival rings
  if (isHighDetail) {
    for (const [rx, rz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) {
      g.box(CX + rx - 1, 16, CZ + rz - 1, CX + rx + 1, 57, CZ + rz + 1, icePale, 'glazed_ceramic');
    }
    for (const [rx, rz] of [[6, 6], [-6, 6], [6, -6], [-6, -6]]) {
      g.box(CX + rx, 16, CZ + rz, CX + rx, 57, CZ + rz, iceDeep, 'glazed_ceramic');
    }
  }
  for (const ry of [24, 38, 52]) {
    fillOct(g, CX, CZ, ry, ry + 1, 9, bronzeGilt, 'forged_metal');
  }

  // 3. Flared lantern capital platform (y = 59..64)
  fillOct(g, CX, CZ, 59, 60, 11, bronzeDark, 'forged_metal');
  fillOct(g, CX, CZ, 61, 63, 14, iceDeep, 'glazed_ceramic');
  fillOct(g, CX, CZ, 64, 64, 15, bronzeGilt, 'forged_metal');

  // 4. Openwork winter lantern chamber with warm beacon core (y = 65..78)
  // Glowing amber festival lantern core
  g.box(CX - 5, 66, CZ - 5, CX + 5, 76, CZ + 5, beaconWarm, 'emissive_lamp');
  // Thin translucent-style ice-glaze lattice framing
  for (const [px, pz] of [
    [-9, -9], [9, -9], [-9, 9], [9, 9],
    [-9, 0], [9, 0], [0, -9], [0, 9],
  ]) {
    g.box(CX + px - 1, 65, CZ + pz - 1, CX + px + 1, 78, CZ + pz + 1, bronzeDark, 'forged_metal');
  }
  if (isHighDetail) {
    // Mid-height gilded lantern gallery band
    g.box(CX - 10, 71, CZ - 10, CX + 10, 72, CZ - 9, bronzeGilt, 'forged_metal');
    g.box(CX - 10, 71, CZ + 9, CX + 10, 72, CZ + 10, bronzeGilt, 'forged_metal');
    g.box(CX - 10, 71, CZ - 10, CX - 9, 72, CZ + 10, bronzeGilt, 'forged_metal');
    g.box(CX + 9, 71, CZ - 10, CX + 10, 72, CZ + 10, bronzeGilt, 'forged_metal');
  }

  // 5. Tiered ice-glazed pagoda lantern roof & frosted spire finial (y = 79..94)
  fillOct(g, CX, CZ, 79, 80, 16, iceDeep, 'glazed_ceramic');
  fillOct(g, CX, CZ, 81, 82, 13, iceGlaze, 'glazed_ceramic');
  fillOct(g, CX, CZ, 83, 84, 10, snowBright);
  fillOct(g, CX, CZ, 85, 86, 7, icePale, 'glazed_ceramic');
  fillOct(g, CX, CZ, 87, 89, 4, bronzeGilt, 'forged_metal');
  g.box(CX - 1, 90, CZ - 1, CX + 1, 94, CZ + 1, bronzeGilt, 'forged_metal');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.52,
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

export const build = buildWinterIceGlazedPillar;
export default buildWinterIceGlazedPillar;
