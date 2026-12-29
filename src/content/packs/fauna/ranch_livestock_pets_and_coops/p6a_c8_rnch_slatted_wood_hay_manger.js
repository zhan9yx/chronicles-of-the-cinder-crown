/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_slatted_wood_hay_manger.js
 * Phase 6 (Wave P6A06) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_rnch_slatted_wood_hay_manger` - 木栅干草食槽 (Slatted Wood Hay Manger).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Pure deterministic hard-voxel ranch livestock feeder prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_slatted_wood_hay_manger';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '木栅干草食槽',
  nameEn: 'Slatted Wood Hay Manger',
  lore: '牧场牲畜用硬木榫卯木栅干草食槽，配下层防撒木底槽、V形斜木栅栏与满载金黄干草堆，槽角以锻铁包箍加固，顶覆双坡木瓦防雨顶棚。',
  category: 'prop',
  pack: 'pack_c8_ranch_livestock_pets_and_coops',
  functionalSlotType: 'ranch_feeder',
  interactionPurpose: 'refill_livestock_hay_manger',
  tags: Object.freeze(['fauna', 'ranch', 'hay_manger', 'livestock', 'prop', 'c8', 'phase6']),
});

const VS = 0.02; // 20mm fine ranch timber resolution
const GRID_W = 116; // 2.32m
const GRID_H = 84; // 1.68m
const GRID_D = 72; // 1.44m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"refill_hay","kind":"control","socket":"sock_hay_manger_feed","at":[0,0.85,0.72]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.1, depthM: 1.3, heightM: 1.65 }),
  semanticMaterialCategory: 'timber_oak_heavy',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_hay_manger_feed","role":"ranch_feed","approachLocal":{"position":{"x":0,"y":0,"z":1.17}},"contactLocal":{"position":{"x":0,"y":0,"z":0.92}},"exitLocal":{"position":{"x":0,"y":0,"z":1.27}}}),
  ]),
});

function buildHayMangerGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.02m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const yardStone = isHighDetail ? paint('ashlar', 0x6d6558) : shadeColorHex(0x6d6558, 1.0); // stone_farmyard_cobble
  const oakHeavy = isHighDetail ? paint('timber', 0x5a3d26) : shadeColorHex(0x5a3d26, 1.0); // timber_oak_heavy
  const pineSlat = isHighDetail ? paint('timber', 0x8d663e) : shadeColorHex(0x8d663e, 1.0); // timber_pine_slat
  const hayGold = isHighDetail ? paint('thatch', 0xcfa94c) : shadeColorHex(0xcfa94c, 1.0); // thatch_golden_hay
  const hayShade = isHighDetail ? paint('thatch', 0xa38036) : shadeColorHex(0xa38036, 1.0); // thatch_hay_aged
  const woodShingle = isHighDetail ? paint('tile', 0x4f3a29) : shadeColorHex(0x4f3a29, 1.0); // roof_wood_shingle
  const ironStrap = isHighDetail ? paint('metal', 0x2f343a) : shadeColorHex(0x2f343a, 1.0); // metal_forged_iron

  // 1. Grounded farmyard cobble pad & skid runners (flush on y = 0)
  g.box(8, 0, 10, 107, 1, 61, yardStone, 'stone');
  g.box(14, 2, 14, 20, 5, 57, oakHeavy, 'timber');
  g.box(95, 2, 14, 101, 5, 57, oakHeavy, 'timber');

  // 2. Four sturdy vertical oak corner posts rising to rain canopy eaves (y=5..60)
  for (const [px, pz] of [[15, 16], [96, 16], [15, 51], [96, 51]]) {
    g.box(px, 5, pz, px + 4, 60, pz + 4, oakHeavy, 'timber');
    // Iron corner reinforcement straps at trough height
    g.box(px - 1, 18, pz - 1, px + 5, 20, pz + 5, ironStrap, 'forged_metal');
    g.box(px - 1, 28, pz - 1, px + 5, 29, pz + 5, ironStrap, 'forged_metal');
  }
  // End cross-stretchers & lower braces
  g.box(15, 12, 16, 19, 15, 55, oakHeavy, 'timber');
  g.box(96, 12, 16, 100, 15, 55, oakHeavy, 'timber');
  g.box(15, 56, 16, 100, 59, 20, oakHeavy, 'timber');
  g.box(15, 56, 51, 100, 59, 55, oakHeavy, 'timber');

  // 3. Lower wooden catch-trough crib (x=18..97, y=18..29, z=18..53)
  g.box(18, 18, 18, 97, 29, 53, pineSlat, 'timber');
  g.clearBox(21, 21, 21, 94, 29, 50);
  // Dark oak rim rails along catch-trough lip
  g.box(17, 28, 17, 98, 30, 20, oakHeavy, 'timber');
  g.box(17, 28, 51, 98, 30, 54, oakHeavy, 'timber');
  // Scattered loose hay resting inside catch trough
  g.box(21, 21, 21, 94, 24, 50, hayShade, 'thatch');

  // 4. V-shaped slatted wooden hay rack (y=28..54)
  // Solid plank end cheeks forming the V-trough ends
  for (let dy = 0; dy <= 24; dy += 1) {
    const spread = Math.round(dy * 0.45);
    const zMin = 30 - spread;
    const zMax = 41 + spread;
    g.box(19, 28 + dy, zMin, 21, 28 + dy, zMax, oakHeavy, 'timber');
    g.box(94, 28 + dy, zMin, 96, 28 + dy, zMax, oakHeavy, 'timber');
  }
  // Top and bottom longitudinal crib rails on both sides
  g.box(19, 51, 18, 96, 54, 21, oakHeavy, 'timber');
  g.box(19, 51, 50, 96, 54, 53, oakHeavy, 'timber');
  g.box(19, 28, 29, 96, 30, 31, oakHeavy, 'timber');
  g.box(19, 28, 40, 96, 30, 42, oakHeavy, 'timber');

  // Slanted individual wooden feed slats spaced along both Front and Rear sides
  for (let sx = 24; sx <= 90; sx += 6) {
    for (let dy = 0; dy <= 23; dy += 1) {
      const spread = Math.round(dy * 0.45);
      g.box(sx, 29 + dy, 30 - spread, sx + 2, 29 + dy, 31 - spread, pineSlat, 'timber');
      g.box(sx, 29 + dy, 40 + spread, sx + 2, 29 + dy, 41 + spread, pineSlat, 'timber');
    }
  }

  // 5. Generous mounded golden hay packed tightly inside the V-rack (y=29..58)
  for (let x = 22; x <= 93; x += 1) {
    for (let dy = 0; dy <= 28; dy += 1) {
      const spread = Math.min(11, Math.round(dy * 0.42));
      const dome = Math.round(Math.sin(((x - 22) / 71) * Math.PI) * 5 + Math.sin(x * 0.31) * 1.5);
      if (dy > 23 + dome) continue;
      const z0 = Math.max(21, 31 - spread);
      const z1 = Math.min(50, 40 + spread);
      g.box(x, 29 + dy, z0, x, 29 + dy, z1, dy < 10 ? hayShade : hayGold, 'thatch');
    }
  }

  // 6. Pitched shingled timber rain-hood roof canopy (y=60..81)
  // Gable end king-post trusses
  for (let step = 0; step <= 18; step += 1) {
    const ry = 60 + step;
    const inset = Math.round((step / 18) * 24);
    const zL = 10 + inset;
    const zR = 61 - inset;
    if (zL > zR) break;
    g.box(15, ry, zL, 19, ry, zR, oakHeavy, 'timber');
    g.box(96, ry, zL, 100, ry, zR, oakHeavy, 'timber');
    // Shingled roof slopes overhanging both sides & ends, meeting ridge beam flush
    g.box(10, ry, zL, 105, ry + 1, Math.min(zR, zL + 3), woodShingle, 'tile');
    g.box(10, ry, Math.max(zL, zR - 3), 105, ry + 1, zR, woodShingle, 'tile');
  }
  // Ridge cap timber beam & iron ridge straps
  g.box(9, 78, 34, 106, 81, 37, oakHeavy, 'timber');
  g.box(18, 79, 33, 21, 82, 38, ironStrap, 'forged_metal');
  g.box(56, 79, 33, 59, 82, 38, ironStrap, 'forged_metal');
  g.box(94, 79, 33, 97, 82, 38, ironStrap, 'forged_metal');

  // 7. Spare tied hay bale resting beside right leg on ground
  g.box(80, 2, 26, 94, 12, 46, hayGold, 'thatch');
  g.box(80, 2, 32, 94, 12, 33, oakHeavy, 'timber');
  g.box(80, 2, 40, 94, 12, 41, oakHeavy, 'timber');

  return g;
}

export function buildSlattedWoodHayManger(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildHayMangerGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.12,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildSlattedWoodHayManger;
export const buildVisual = buildSlattedWoodHayManger;
export default buildSlattedWoodHayManger;
