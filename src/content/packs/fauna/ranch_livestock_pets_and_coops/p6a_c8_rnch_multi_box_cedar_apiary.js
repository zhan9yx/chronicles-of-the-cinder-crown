/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_multi_box_cedar_apiary.js
 * Phase 6 (Wave P6A06) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_rnch_multi_box_cedar_apiary` - 多层雪松蜂箱 (Multi-Box Cedar Apiary).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Pure deterministic hard-voxel ranch apiary prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_multi_box_cedar_apiary';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '多层雪松蜂箱',
  nameEn: 'Multi-Box Cedar Apiary',
  lore: '青石板与厚橡木支架长凳上并列三座双层与三层雪松叠式蜂箱，箱体带指接边条、外挑蜜蜂起降台与氧化铜斜顶盖，长凳旁搁置黄铜吹烟壶与蜂蜡巢框。',
  category: 'prop',
  pack: 'pack_c8_ranch_livestock_pets_and_coops',
  functionalSlotType: 'ranch_apiary',
  interactionPurpose: 'harvest_honeycomb_and_tend_cedar_hives',
  tags: Object.freeze(['fauna', 'ranch', 'apiary', 'beehive', 'cedar', 'prop', 'c8', 'phase6']),
});

const VS = 0.018; // 18mm fine apiary carpentry resolution
const GRID_W = 112; // 2.016m
const GRID_H = 80; // 1.440m
const GRID_D = 80; // 1.440m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"harvest_hive","kind":"control","socket":"sock_apiary_harvest","at":[0,0.72,0.65]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 1.85, depthM: 1.25, heightM: 1.38 }),
  semanticMaterialCategory: 'timber_cedar_hive',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_apiary_harvest","role":"ranch_harvest","approachLocal":{"position":{"x":0,"y":0,"z":1.15}},"contactLocal":{"position":{"x":0,"y":0,"z":0.9}},"exitLocal":{"position":{"x":0,"y":0,"z":1.25}}}),
  ]),
});

function stampHiveStack(g, x0, y0, z0, tiers, cedar, cedarDark, copper, iron, slotDark) {
  const w = 26;
  const d = 28;
  // Bottom board with projecting front bee landing porch
  g.box(x0, y0, z0, x0 + w, y0 + 2, z0 + d + 5, cedarDark, 'timber');
  // Recessed entrance slot on front (+Z)
  g.box(x0 + 5, y0 + 2, z0 + d - 2, x0 + w - 5, y0 + 3, z0 + d + 1, slotDark, 'timber');

  let curY = y0 + 3;
  for (let t = 0; t < tiers; t += 1) {
    const boxH = t === 0 ? 14 : 11;
    // Main cedar box body
    g.box(x0 + 1, curY, z0 + 1, x0 + w - 1, curY + boxH - 1, z0 + d - 1, cedar, 'timber');
    // Corner dovetail dark strips & horizontal side hand-grips
    for (const [cx, cz] of [[x0 + 1, z0 + 1], [x0 + w - 2, z0 + 1], [x0 + 1, z0 + d - 2], [x0 + w - 2, z0 + d - 2]]) {
      g.box(cx, curY, cz, cx + 1, curY + boxH - 1, cz + 1, cedarDark, 'timber');
    }
    // Recessed finger-cleat handle bar on front & rear
    g.box(x0 + 7, curY + boxH - 4, z0, x0 + w - 7, curY + boxH - 2, z0 + 1, cedarDark, 'timber');
    g.box(x0 + 7, curY + boxH - 4, z0 + d - 1, x0 + w - 7, curY + boxH - 2, z0 + d, cedarDark, 'timber');
    // Horizontal seam lip between stacked boxes
    g.box(x0, curY + boxH - 1, z0, x0 + w, curY + boxH - 1, z0 + d, cedarDark, 'timber');
    // Iron side latch clips
    g.box(x0, curY + boxH - 3, z0 + 12, x0, curY + boxH + 1, z0 + 15, iron, 'forged_metal');
    g.box(x0 + w, curY + boxH - 3, z0 + 12, x0 + w, curY + boxH + 1, z0 + 15, iron, 'forged_metal');
    curY += boxH;
  }

  // Overhanging pitched copper-clad telescoping roof lid
  g.box(x0 - 2, curY, z0 - 2, x0 + w + 2, curY + 2, z0 + d + 3, cedarDark, 'timber');
  for (let step = 0; step < 6; step += 1) {
    const rz0 = z0 - 2 + step * 5;
    const rz1 = Math.min(z0 + d + 4, rz0 + 6);
    const ry = curY + 6 - Math.floor(step * 0.7);
    g.box(x0 - 2, curY + 2, rz0, x0 + w + 2, ry, rz1, copper, 'brass');
  }
}

function buildCedarApiaryGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.018m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const flagstone = isHighDetail ? paint('ashlar', 0x6c6f6d) : shadeColorHex(0x6c6f6d, 1.0); // stone_flagstone_pad
  const oakStand = isHighDetail ? paint('timber', 0x523824) : shadeColorHex(0x523824, 1.0); // timber_oak_stand
  const cedarHive = isHighDetail ? paint('timber', 0xb37a46) : shadeColorHex(0xb37a46, 1.0); // timber_cedar_hive
  const cedarDark = isHighDetail ? paint('timber', 0x8a5930) : shadeColorHex(0x8a5930, 1.0); // timber_cedar_dark
  const copperLid = isHighDetail ? paint('metal', 0x4f7e70) : shadeColorHex(0x4f7e70, 1.0); // metal_copper_verdigris
  const ironClip = isHighDetail ? paint('metal', 0x2c3238) : shadeColorHex(0x2c3238, 1.0); // metal_iron_latch
  const brassSmoker = isHighDetail ? paint('metal', 0xcf9e3e) : shadeColorHex(0xcf9e3e, 1.0); // metal_brass_smoker
  const waxComb = isHighDetail ? paint('thatch', 0xe0ad38) : shadeColorHex(0xe0ad38, 1.0); // wax_honeycomb_gold
  const leatherDark = isHighDetail ? paint('fur', 0x693c24) : shadeColorHex(0x693c24, 1.0); // leather_bellows_brown
  const slotDark = shadeColorHex(0x1f1812, 1.0); // hive_entrance_shadow

  // 1. Grounded stone flagstone yard pad (flush on y = 0)
  g.box(6, 0, 12, 105, 2, 68, flagstone, 'ashlar');

  // 2. Heavy mortised oak apiary trestle bench (y=3..16)
  for (const lx of [10, 54, 98]) {
    g.box(lx, 3, 20, lx + 4, 14, 24, oakStand, 'timber');
    g.box(lx, 3, 52, lx + 4, 14, 56, oakStand, 'timber');
    g.box(lx, 7, 24, lx + 4, 10, 52, oakStand, 'timber');
  }
  // Longitudinal bench rails & planked deck
  g.box(10, 13, 22, 102, 15, 26, oakStand, 'timber');
  g.box(10, 13, 50, 102, 15, 54, oakStand, 'timber');
  g.box(8, 16, 18, 104, 17, 58, oakStand, 'timber');

  // 3. Three multi-tier stacked cedar bee hive boxes (2-tier, 3-tier center, 2-tier right)
  stampHiveStack(g, 11, 18, 22, 2, cedarHive, cedarDark, copperLid, ironClip, slotDark);
  stampHiveStack(g, 43, 18, 22, 3, cedarHive, cedarDark, copperLid, ironClip, slotDark);
  stampHiveStack(g, 75, 18, 22, 2, cedarHive, cedarDark, copperLid, ironClip, slotDark);

  // 4. Beekeeping tools: wooden honeycomb frame leaning against left stand + brass bellows smoker
  // Leaning cedar honey frame with golden wax comb cells
  g.box(16, 3, 59, 36, 19, 61, cedarHive, 'timber');
  g.box(18, 5, 59, 34, 17, 61, waxComb, 'thatch');
  g.box(15, 18, 59, 37, 20, 61, cedarDark, 'timber'); // top frame bar ears

  // Brass hand-bellows bee smoker resting on stone pad in front of right hive
  g.box(82, 3, 59, 89, 13, 66, brassSmoker, 'brass');
  g.box(83, 14, 60, 88, 17, 65, brassSmoker, 'brass');
  g.box(85, 18, 62, 87, 20, 64, ironClip, 'forged_metal'); // nozzle spout
  g.box(90, 4, 60, 95, 11, 65, leatherDark, 'fur'); // leather bellows accordion
  g.box(95, 3, 60, 96, 12, 65, cedarDark, 'timber'); // wooden bellows paddle

  // Stacked spare honey-jar crate tucked under central bench bay
  g.box(46, 3, 28, 64, 12, 46, cedarDark, 'timber');
  g.clearBox(48, 5, 30, 62, 12, 44);
  g.box(49, 5, 31, 54, 11, 36, waxComb, 'thatch');
  g.box(56, 5, 37, 61, 11, 42, waxComb, 'thatch');

  return g;
}

export function buildMultiBoxCedarApiary(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildCedarApiaryGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.76,
    metalness: 0.22,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildMultiBoxCedarApiary;
export const buildVisual = buildMultiBoxCedarApiary;
export default buildMultiBoxCedarApiary;
