/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_unrusted_stone_blade.js
 * Phase 6 Wave P6A03 standalone deterministic voxel prop module:
 * `c9_clu_unrusted_stone_blade` (`pack_c9_rare_encounter_clue_sites`).
 *
 * Unrusted Stone Blade (不锈石剑):
 * - Grounded split-granite boulder outcrop with mossy crevices and flanking cairn stones,
 *   anchoring a gleaming unrusted silver-steel broadsword driven cleanly into the rock cleft.
 * - Features beveled fuller blade, winged cast-bronze crossguard, corded leather grip,
 *   and a faceted sapphire pommel stone.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.02m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_clu_unrusted_stone_blade';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_encounter_clue_sites';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 76;
const GRID_D = 56;
const CX = 28;
const CZ = 28;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '不锈石剑',
  nameEn: 'Unrusted Stone Blade',
  category: 'prop',
  subCategory: 'rare_encounter_clue_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'weathered_granite',
    'mossy_cairn_stone',
    'unrusted_silver_steel',
    'cast_bronze_guard',
    'wrapped_leather_grip',
    'pommel_sapphire',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"clue_blade_inspect","kind":"clue","socket":"blade_front_inspect","at":[0,1.05,0.25],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.12, y: 1.50, z: 1.12 }),
  placement: 'ground',
  semanticMaterialCategory: 'weathered_granite',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'blade_front_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.08 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export function buildUnrustedStoneBlade(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.72,
  });

  // semantic: weathered_granite (1-voxel fine paint)
  const rockDark = paint('ashlar', 0x4f555c);
  const rockMid = paint('ashlar', 0x6f757c);
  const rockLight = paint('ashlar', 0x8f949a);
  // semantic: mossy_cairn_stone (1-voxel fine paint)
  const mossPad = paint('plaster', 0x4e6b44);
  // semantic: unrusted_silver_steel (1-voxel fine paint)
  const bladeBright = paint('metal', 0xd8e0e8);
  const bladeFuller = paint('metal', 0x8e9aa8);
  // semantic: cast_bronze_guard (1-voxel fine paint)
  const guardBronze = paint('metal', 0x9b7438);
  const guardGilt = paint('metal', 0xdcb252);
  // semantic: wrapped_leather_grip (1-voxel fine paint)
  const gripLeather = paint('fur', 0x523121);
  // semantic: pommel_sapphire (glazed accent)
  const pommelGem = paint('glaze', 0x2e6fd1);

  // 1. Sculpted split-granite outcrop grounded flush on y = 0..24
  for (let y = 0; y <= 24; y += 1) {
    const t = y / 24;
    const rx = Math.round(22 * (1 - t * 0.42) + Math.sin(y * 0.45) * 1.4);
    const rz = Math.round(20 * (1 - t * 0.46) + Math.cos(y * 0.35) * 1.2);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const norm = (dx * dx) / (rx * rx + 0.1) + (dz * dz) / (rz * rz + 0.1);
        if (norm > 1.0) continue;
        // Natural cleft groove near the summit where the blade is driven in
        if (y >= 20 && Math.abs(dx) <= 1 && Math.abs(dz) <= 5) continue;
        const col = y < 6 ? rockDark : (y > 18 ? rockLight : rockMid);
        g.set(CX + dx, y, CZ + dz, col, 'stone');
      }
    }
  }

  // Moss cushions & flanking weathered offering cairn stones grounded at y = 0
  g.box(CX - 19, 0, CZ + 8, CX - 11, 7, CZ + 16, rockMid, 'stone');
  g.box(CX - 18, 8, CZ + 9, CX - 12, 10, CZ + 15, rockLight, 'stone');
  g.box(CX + 11, 0, CZ - 16, CX + 19, 6, CZ - 9, rockDark, 'stone');
  g.box(CX + 12, 7, CZ - 15, CX + 18, 8, CZ - 10, mossPad, 'foliage');
  if (isHighDetail) {
    g.box(CX - 14, 0, CZ - 14, CX - 8, 3, CZ - 9, mossPad, 'foliage');
    g.box(CX + 10, 0, CZ + 10, CX + 17, 4, CZ + 16, mossPad, 'foliage');
    g.box(CX - 9, 17, CZ + 6, CX - 4, 19, CZ + 10, mossPad, 'foliage');
  }

  // 2. Gleaming unrusted silver-steel broadsword driven into the rock cleft (y = 18..55)
  // Blade rises from y = 18 (embedded solidly inside boulder) to crossguard at y = 55
  for (let y = 18; y <= 55; y += 1) {
    const halfW = y < 24 ? 2 : 3;
    // Outer razor bevel edges
    g.box(CX - halfW, y, CZ, CX + halfW, y, CZ, bladeBright, 'forged_metal');
    // Thickened diamond ridge core along Z = CZ-1..CZ+1
    g.box(CX - (halfW - 1), y, CZ - 1, CX + (halfW - 1), y, CZ + 1, bladeBright, 'forged_metal');
    // Central recessed fuller groove on front & back faces
    if (y >= 26 && y <= 52) {
      g.set(CX, y, CZ - 1, bladeFuller, 'forged_metal');
      g.set(CX, y, CZ + 1, bladeFuller, 'forged_metal');
    }
  }

  // 3. Ornate winged cast-bronze crossguard (y = 55..59)
  g.box(CX - 11, 56, CZ - 2, CX + 11, 58, CZ + 2, guardBronze, 'brass');
  g.box(CX - 4, 55, CZ - 3, CX + 4, 59, CZ + 3, guardGilt, 'brass');
  // Upturned quillon wing tips
  g.box(CX - 13, 57, CZ - 1, CX - 11, 60, CZ + 1, guardGilt, 'brass');
  g.box(CX + 11, 57, CZ - 1, CX + 13, 60, CZ + 1, guardGilt, 'brass');

  // 4. Corded leather grip with gilded ferrules (y = 60..69)
  g.box(CX - 1, 60, CZ - 1, CX + 1, 69, CZ + 1, gripLeather, 'fur');
  if (isHighDetail) {
    g.box(CX - 2, 60, CZ - 1, CX + 2, 60, CZ + 1, guardGilt, 'brass');
    g.box(CX - 2, 64, CZ - 1, CX + 2, 64, CZ + 1, guardBronze, 'brass');
    g.box(CX - 2, 69, CZ - 1, CX + 2, 69, CZ + 1, guardGilt, 'brass');
  }

  // 5. Faceted bronze pommel housing & inset sapphire jewel (y = 70..74)
  g.box(CX - 3, 70, CZ - 2, CX + 3, 73, CZ + 2, guardBronze, 'brass');
  g.box(CX - 2, 74, CZ - 1, CX + 2, 74, CZ + 1, guardGilt, 'brass');
  g.box(CX - 1, 71, CZ - 2, CX + 1, 72, CZ + 2, pommelGem, 'glaze');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.34,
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

export const build = buildUnrustedStoneBlade;
export default buildUnrustedStoneBlade;
