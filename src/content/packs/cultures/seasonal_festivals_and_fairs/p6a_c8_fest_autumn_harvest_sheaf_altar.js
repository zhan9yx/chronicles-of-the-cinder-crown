/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p6a_c8_fest_autumn_harvest_sheaf_altar.js
 * Phase 6 (Wave P6A06) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_fest_autumn_harvest_sheaf_altar` - 秋收麦束祭台 (Autumn Harvest Sheaf Altar).
 * Pack: `pack_c8_seasonal_festivals_and_fairs`.
 *
 * Pure deterministic hard-voxel seasonal festival prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_autumn_harvest_sheaf_altar';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '秋收麦束祭台',
  nameEn: 'Autumn Harvest Sheaf Altar',
  lore: '两级暖砂岩祭台托起雕花橡木庆典供桌，桌覆绯红金边织锦台布，正中矗立系有红金缎带的硕大金黄麦束礼柱，两侧陈列秋收南瓜、柳编谷筐与双座青铜丰收灯架。',
  category: 'prop',
  pack: 'pack_c8_seasonal_festivals_and_fairs',
  functionalSlotType: 'festival_altar',
  interactionPurpose: 'offer_harvest_blessing_at_sheaf_altar',
  tags: Object.freeze(['cultures', 'seasonal_festival', 'autumn', 'harvest_altar', 'prop', 'c8', 'phase6']),
});

const VS = 0.022; // 22mm fine festival centerpiece resolution
const GRID_W = 108; // 2.376m
const GRID_H = 104; // 2.288m
const GRID_D = 96; // 2.112m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"offer_blessing","kind":"control","socket":"sock_harvest_altar_offer","at":[0,0.92,0.95]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.2, depthM: 1.9, heightM: 2.22 }),
  semanticMaterialCategory: 'stone_sandstone_warm',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_harvest_altar_offer","role":"festival_interact","approachLocal":{"position":{"x":0,"y":0,"z":1.4}},"contactLocal":{"position":{"x":0,"y":0,"z":1.15}},"exitLocal":{"position":{"x":0,"y":0,"z":1.5}}}),
  ]),
});

function stampPumpkin(g, cx, y0, cz, rx, ry, rind, stem) {
  for (let dy = 0; dy <= ry * 2; dy += 1) {
    const ny = (dy - ry) / Math.max(1, ry);
    const sliceR = Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rx; dz <= rx; dz += 1) {
        const ang = Math.atan2(dz, dx);
        const rib = 1 + 0.08 * Math.cos(ang * 8);
        if (Math.hypot(dx, dz) <= rx * sliceR * rib) {
          g.set(cx + dx, y0 + dy, cz + dz, rind, 'foliage');
        }
      }
    }
  }
  g.box(cx - 1, y0 + ry * 2, cz - 1, cx + 1, y0 + ry * 2 + 3, cz + 1, stem, 'timber');
}

function buildHarvestSheafAltarGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const cx = 54;
  const cz = 48;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.022m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const sandstone = isHighDetail ? paint('ashlar', 0xb89f7d) : shadeColorHex(0xb89f7d, 1.0); // stone_sandstone_warm
  const stoneDark = isHighDetail ? paint('ashlar', 0x8a755b) : shadeColorHex(0x8a755b, 1.0); // stone_sandstone_base
  const oakAltar = isHighDetail ? paint('timber', 0x593922) : shadeColorHex(0x593922, 1.0); // timber_oak_carved
  const crimsonCloth = isHighDetail ? paint('silk', 0x8f242c) : shadeColorHex(0x8f242c, 1.0); // fabric_crimson_runner
  const wheatGold = isHighDetail ? paint('thatch', 0xdfb349) : shadeColorHex(0xdfb349, 1.0); // thatch_golden_wheat
  const wheatWarm = isHighDetail ? paint('thatch', 0xc29232) : shadeColorHex(0xc29232, 1.0); // thatch_wheat_bound
  const wicker = isHighDetail ? paint('thatch', 0xa17740) : shadeColorHex(0xa17740, 1.0); // thatch_wicker_weave
  const pumpkinOrange = isHighDetail ? paint('plaster', 0xd66e22) : shadeColorHex(0xd66e22, 1.0); // organic_pumpkin_rind
  const stemGreen = isHighDetail ? paint('timber', 0x455c32) : shadeColorHex(0x455c32, 1.0); // organic_pumpkin_stem
  const bronzeGold = isHighDetail ? paint('metal', 0xcf9a3c) : shadeColorHex(0xcf9a3c, 1.0); // metal_gilded_bronze
  const ironStand = isHighDetail ? paint('metal', 0x30343a) : shadeColorHex(0x30343a, 1.0); // metal_forged_iron
  const lampGlow = shadeColorHex(0xffe28a, 1.0); // emissive_festival_lantern

  // 1. Two-tier stepped warm sandstone harvest dais grounded flush on y = 0
  g.box(8, 0, 10, 99, 6, 85, stoneDark, 'ashlar');
  g.box(14, 7, 16, 93, 13, 79, sandstone, 'ashlar');
  // Front ceremonial step apron
  g.box(34, 0, 80, 73, 6, 89, sandstone, 'ashlar');

  // 2. Carved oak festival altar table (x=22..85, y=14..40, z=26..66)
  // Corner carved stone & oak altar pillars
  for (const [px, pz] of [[24, 28], [78, 28], [24, 58], [78, 58]]) {
    g.box(px, 14, pz, px + 5, 36, pz + 5, oakAltar, 'timber');
    g.box(px - 1, 14, pz - 1, px + 6, 17, pz + 6, stoneDark, 'ashlar');
  }
  // Recessed altar panel core with stone trim
  g.box(28, 16, 32, 79, 36, 60, sandstone, 'ashlar');
  g.box(22, 37, 26, 85, 41, 66, oakAltar, 'timber');
  g.box(21, 40, 25, 86, 41, 67, bronzeGold, 'brass');

  // Draped crimson-and-gold woven harvest altar runner hanging down Front (+Z) and Rear (-Z)
  g.box(40, 41, 24, 67, 42, 68, crimsonCloth, 'silk');
  g.box(40, 20, 66, 67, 41, 68, crimsonCloth, 'silk');
  g.box(40, 20, 24, 67, 41, 26, crimsonCloth, 'silk');
  // Gold embroidered border strips on runner
  g.box(40, 20, 67, 42, 41, 68, bronzeGold, 'brass');
  g.box(65, 20, 67, 67, 41, 68, bronzeGold, 'brass');
  g.box(40, 20, 67, 67, 22, 68, bronzeGold, 'brass');

  // 3. Towering central bound golden wheat sheaf monument (y=42..98)
  for (let dy = 0; dy <= 55; dy += 1) {
    const t = dy / 55;
    // Hourglass sheaf silhouette: wide flared base, cinched waist at t=0.45, blooming head crown at t=0.82
    let r;
    if (t < 0.45) {
      r = Math.round(13 - t * 13);
    } else if (t < 0.85) {
      r = Math.round(7 + (t - 0.45) * 20);
    } else {
      r = Math.round(15 * (1 - (t - 0.85) / 0.18));
    }
    r = Math.max(2, r);
    const isSash = dy >= 22 && dy <= 28;
    const isGoldCord = dy === 22 || dy === 28;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > r + 0.3) continue;
        if (isGoldCord && dist >= r - 1.2) {
          g.set(cx + dx, 42 + dy, cz + dz, bronzeGold, 'brass');
        } else if (isSash && dist >= r - 1.2) {
          g.set(cx + dx, 42 + dy, cz + dz, crimsonCloth, 'silk');
        } else {
          const stalk = (Math.abs(dx) + Math.abs(dz) + dy) % 3 === 0;
          g.set(cx + dx, 42 + dy, cz + dz, dy > 38 ? wheatGold : (stalk ? wheatWarm : wheatGold), 'thatch');
        }
      }
    }
  }
  // Flowing crimson ceremonial ribbon tails hanging from sheaf waist
  g.box(cx - 5, 42, cz + 7, cx - 2, 65, cz + 9, crimsonCloth, 'silk');
  g.box(cx + 2, 46, cz + 7, cx + 5, 65, cz + 9, crimsonCloth, 'silk');

  // 4. Sculpted ribbed autumn harvest pumpkins & woven wicker grain offering baskets
  stampPumpkin(g, 31, 42, 48, 7, 5, pumpkinOrange, stemGreen);
  stampPumpkin(g, 77, 42, 50, 6, 5, pumpkinOrange, stemGreen);
  stampPumpkin(g, 20, 14, 70, 6, 5, pumpkinOrange, stemGreen);
  stampPumpkin(g, 88, 14, 68, 5, 4, pumpkinOrange, stemGreen);

  // Woven wicker grain offering basket on East altar top
  g.box(71, 42, 34, 83, 50, 46, wicker, 'thatch');
  g.clearBox(73, 45, 36, 81, 50, 44);
  g.box(73, 45, 36, 81, 52, 44, wheatGold, 'thatch');
  // Ceramic offering chalice & bread loaves on West altar top
  g.box(26, 42, 35, 34, 48, 43, bronzeGold, 'brass');
  g.box(27, 48, 36, 33, 51, 42, wheatWarm, 'thatch');

  // 5. Twin tall forged-iron & bronze festival lantern stands flanking rear dais corners
  for (const lx of [16, 91]) {
    g.box(lx - 3, 14, 22, lx + 3, 18, 28, ironStand, 'forged_metal');
    g.box(lx - 1, 18, 24, lx + 1, 74, 26, ironStand, 'forged_metal');
    g.box(lx - 1, 72, 24, lx + 1, 74, 34, ironStand, 'forged_metal');
    // Hanging bronze lantern housing with warm glow core
    g.box(lx - 3, 60, 30, lx + 3, 62, 36, bronzeGold, 'brass');
    g.box(lx - 2, 62, 31, lx + 2, 69, 35, lampGlow, 'emissive_rune');
    g.box(lx - 3, 69, 30, lx + 3, 71, 36, bronzeGold, 'brass');
  }

  return g;
}

export function buildAutumnHarvestSheafAltar(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildHarvestSheafAltarGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.20,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildAutumnHarvestSheafAltar;
export const buildVisual = buildAutumnHarvestSheafAltar;
export default buildAutumnHarvestSheafAltar;
