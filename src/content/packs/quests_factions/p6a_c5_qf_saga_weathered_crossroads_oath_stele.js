/**
 * @file src/content/packs/quests_factions/p6a_c5_qf_saga_weathered_crossroads_oath_stele.js
 * Phase 6 Wave P6A11 standalone deterministic voxel prop module:
 * `c5_qf_saga_weathered_crossroads_oath_stele` (`pack_c2_quests_factions_contracts`).
 *
 * Weathered Crossroads Oath Stele (风化十字路口誓言石碑):
 * - Grounded stepped mossy cobble-and-ashlar plinth supporting a tall wind-eroded
 *   granite oath stele with notched crown, recessed bronze oath-inscription tablet,
 *   four-way crossroads emblem relief, and a grounded iron offering dish at its base.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.025m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_qf_saga_weathered_crossroads_oath_stele';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_quests_factions_contracts';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 86;
const GRID_D = 44;
const CX = 26;
const CZ = 22;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '风化十字路口誓言石碑',
  nameEn: 'Weathered Crossroads Oath Stele',
  category: 'prop',
  subCategory: 'quest_oath_monument',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'weathered_granite_stele',
    'mossy_roadside_cobble',
    'tarnished_oath_bronze',
    'forged_iron_brazier',
    'amber_ember_ash',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"oath_stele_inscription","kind":"text","socket":"stele_front_read","at":[0,1.15,0.24],"rotation":[0,0,0,1]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 1.25, y: 2.12, z: 1.05 }),
  placement: 'ground',
  semanticMaterialCategory: 'weathered_granite_stele',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'stele_front_read',
      kind: 'read_monument',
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

export function buildWeatheredCrossroadsOathStele(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.88,
  });

  // semantic: weathered_granite_stele (1-voxel fine paint)
  const stoneDark = paint('ashlar', 0x565a5e);
  const stoneMid = paint('ashlar', 0x7e8180);
  const stoneLight = paint('ashlar', 0xa3a49e);
  // semantic: mossy_roadside_cobble (1-voxel fine paint)
  const mossPad = paint('plaster', 0x4f6b45);
  // semantic: tarnished_oath_bronze (1-voxel fine paint)
  const bronzeOld = paint('metal', 0x7a6238);
  const bronzeGilt = paint('metal', 0xc8a352);
  // semantic: forged_iron_brazier (1-voxel fine paint)
  const ironDark = paint('metal', 0x2a2f35);
  // semantic: amber_ember_ash
  const emberGlow = 0xe88d3a;

  // 1. Grounded stepped cobble & ashlar crossroads plinth (y = 0..14)
  g.box(CX - 22, 0, CZ - 17, CX + 22, 4, CZ + 17, stoneDark, 'ashlar');
  g.box(CX - 18, 5, CZ - 13, CX + 18, 10, CZ + 13, stoneMid, 'ashlar');
  g.box(CX - 14, 11, CZ - 10, CX + 14, 14, CZ + 10, stoneLight, 'ashlar');
  // Moss cushions nestled into plinth steps
  if (isHighDetail) {
    g.box(CX - 21, 5, CZ + 11, CX - 14, 6, CZ + 16, mossPad, 'foliage');
    g.box(CX + 13, 5, CZ - 16, CX + 21, 6, CZ - 11, mossPad, 'foliage');
    g.box(CX - 13, 15, CZ - 9, CX - 8, 16, CZ - 5, mossPad, 'foliage');
  }

  // 2. Tall tapering weathered granite stele monolith (y = 14..82)
  g.box(CX - 11, 14, CZ - 6, CX + 11, 68, CZ + 6, stoneMid, 'ashlar');
  // Stepped arched gable crown with wind-eroded weathered notches
  g.box(CX - 9, 69, CZ - 5, CX + 9, 75, CZ + 5, stoneLight, 'ashlar');
  g.box(CX - 6, 76, CZ - 4, CX + 6, 80, CZ + 4, stoneLight, 'ashlar');
  g.box(CX - 3, 81, CZ - 3, CX + 3, 83, CZ + 3, stoneMid, 'ashlar');
  // Carved weathered erosion chips on upper-right edge
  g.clearBox(CX + 8, 62, CZ - 6, CX + 11, 68, CZ + 6);
  g.clearBox(CX - 11, 48, CZ - 6, CX - 10, 52, CZ - 4);

  // Side buttress stone pilasters flanking lower stele
  g.box(CX - 13, 14, CZ - 4, CX - 11, 40, CZ + 4, stoneDark, 'ashlar');
  g.box(CX + 11, 14, CZ - 4, CX + 13, 40, CZ + 4, stoneDark, 'ashlar');

  // 3. Recessed front (+Z) oath-inscription tablet & bronze crossroads compass emblem
  g.clearBox(CX - 7, 26, CZ + 5, CX + 7, 60, CZ + 6);
  g.box(CX - 7, 26, CZ + 4, CX + 7, 60, CZ + 4, stoneDark, 'ashlar');
  // Bronze frame around oath tablet
  g.box(CX - 8, 25, CZ + 5, CX + 8, 26, CZ + 6, bronzeOld, 'forged_metal');
  g.box(CX - 8, 60, CZ + 5, CX + 8, 61, CZ + 6, bronzeOld, 'forged_metal');
  g.box(CX - 8, 25, CZ + 5, CX - 7, 61, CZ + 6, bronzeOld, 'forged_metal');
  g.box(CX + 7, 25, CZ + 5, CX + 8, 61, CZ + 6, bronzeOld, 'forged_metal');
  // Inlaid gilded bronze inscription lines & crossroads star emblem
  if (isHighDetail) {
    for (let ly = 30; ly <= 48; ly += 4) {
      g.box(CX - 5, ly, CZ + 5, CX + 5, ly + 1, CZ + 5, bronzeGilt, 'forged_metal');
    }
    // Crossroads 4-way diamond crest above inscription
    g.box(CX - 1, 52, CZ + 5, CX + 1, 58, CZ + 6, bronzeGilt, 'forged_metal');
    g.box(CX - 4, 54, CZ + 5, CX + 4, 56, CZ + 6, bronzeGilt, 'forged_metal');
  }

  // Rear (-Z) carved stone crossroads directional band
  g.box(CX - 8, 44, CZ - 7, CX + 8, 48, CZ - 6, stoneLight, 'ashlar');
  g.box(CX - 2, 38, CZ - 7, CX + 2, 54, CZ - 6, bronzeOld, 'forged_metal');

  // 4. Grounded forged-iron oath offering brazier dish on front step (+Z, y = 5..14)
  g.box(CX - 4, 5, CZ + 10, CX + 4, 9, CZ + 15, ironDark, 'forged_metal');
  g.box(CX - 6, 10, CZ + 9, CX + 6, 13, CZ + 16, ironDark, 'forged_metal');
  g.clearBox(CX - 4, 12, CZ + 11, CX + 4, 14, CZ + 14);
  g.box(CX - 3, 12, CZ + 11, CX + 3, 12, CZ + 14, emberGlow, 'emissive_lamp');

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.18,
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

export const build = buildWeatheredCrossroadsOathStele;
export default buildWeatheredCrossroadsOathStele;
