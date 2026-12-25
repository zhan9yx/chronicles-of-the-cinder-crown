/**
 * @file src/content/packs/quests_factions/p6a_c5_qf_quest_guild_roofed_bounty_noticeboard.js
 * Phase 6 (Wave P6A10) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c5_qf_quest_guild_roofed_bounty_noticeboard` - 带瓦顶公会悬赏布告栏 (Guild Roofed Bounty Noticeboard).
 * Pack: `pack_c2_quests_factions_contracts`.
 *
 * Pure deterministic hard-voxel guild bounty board prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_qf_quest_guild_roofed_bounty_noticeboard';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '带瓦顶公会悬赏布告栏',
  nameEn: 'Guild Roofed Bounty Noticeboard',
  lore: '冒险者公会广场核心双面悬赏布告栏，阶梯方石基座立起斜撑重橡木双柱与锻铁卷涡挂灯，双面软木板钉满红漆蜡封羊皮纸悬赏委托单，顶覆双坡陶瓦檐顶与黄铜公会盾徽。',
  category: 'furnishing',
  pack: 'pack_c2_quests_factions_contracts',
  functionalSlotType: 'quest_noticeboard',
  interactionPurpose: 'browse_and_accept_guild_bounty_contracts',
  tags: Object.freeze(['quests_factions', 'guild', 'bounty_board', 'noticeboard', 'furnishing', 'c5', 'phase6']),
});

const VS = 0.02; // 20mm fine guild plaza carpentry resolution (strictly within furnishing ceiling)
const DESIGN_VS = 0.022;
const VSCALE = DESIGN_VS / VS; // 1.1
const sLo = (v) => Math.round(v * VSCALE);
const sHi = (v) => Math.max(sLo(v), Math.round((v + 1) * VSCALE) - 1);
const GRID_W = Math.round(112 * VSCALE); // 123 voxels -> 2.46m
const GRID_H = Math.round(124 * VSCALE); // 136 voxels -> 2.72m
const GRID_D = Math.round(64 * VSCALE); // 70 voxels -> 1.40m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"browse_bounties","kind":"clue","socket":"sock_bounty_board_front","at":[0,1.38,0.72]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'furnishing',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.35, depthM: 1.25, heightM: 2.68 }),
  semanticMaterialCategory: 'timber_oak_heavy',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_bounty_board_front","role":"quest_board","approachLocal":{"position":{"x":0,"y":0,"z":1.2}},"contactLocal":{"position":{"x":0,"y":0,"z":0.95}},"exitLocal":{"position":{"x":0,"y":0,"z":1.3}}}),
  ]),
});

function buildGuildBountyNoticeboardGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const ax = Math.max(0, sLo(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, sHi(Math.max(x0, x1)));
    const ay = Math.max(0, sLo(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, sHi(Math.max(y0, y1)));
    const az = Math.max(0, sLo(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, sHi(Math.max(z0, z1)));
    if (ax <= bx && ay <= by && az <= bz) g.box(ax, ay, az, bx, by, bz, col, mat);
  };

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.022m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const stonePlinth = isHighDetail ? paint('ashlar', 0x7d7a73) : shadeColorHex(0x7d7a73, 1.0); // stone_ashlar_plinth
  const stoneCap = isHighDetail ? paint('ashlar', 0xa6a196) : shadeColorHex(0xa6a196, 1.0); // stone_limestone_cap
  const oakHeavy = isHighDetail ? paint('timber', 0x4f3521) : shadeColorHex(0x4f3521, 1.0); // timber_oak_heavy
  const corkBoard = isHighDetail ? paint('timber', 0x8c6844) : shadeColorHex(0x8c6844, 1.0); // timber_cork_backing
  const tileRoof = isHighDetail ? paint('tile', 0x8c4432) : shadeColorHex(0x8c4432, 1.0); // roof_terracotta_tile
  const tileRidge = isHighDetail ? paint('tile', 0x633023) : shadeColorHex(0x633023, 1.0); // roof_terracotta_ridge
  const ironDark = isHighDetail ? paint('metal', 0x2c3138) : shadeColorHex(0x2c3138, 1.0); // metal_forged_iron
  const bronzeGold = isHighDetail ? paint('metal', 0xd4a33e) : shadeColorHex(0xd4a33e, 1.0); // metal_gilded_bronze
  const paperLight = isHighDetail ? paint('plaster', 0xe3d3b0) : shadeColorHex(0xe3d3b0, 1.0); // paper_bounty_parchment
  const paperAged = isHighDetail ? paint('plaster', 0xcbb68d) : shadeColorHex(0xcbb68d, 1.0); // paper_contract_aged
  const waxRed = isHighDetail ? paint('glaze', 0xa3262a) : shadeColorHex(0xa3262a, 1.0); // glaze_crimson_wax
  const inkDark = shadeColorHex(0x2e2620, 1.0); // ink_calligraphy
  const lampGlow = shadeColorHex(0xffe28a, 1.0); // emissive_guild_lantern

  // 1. Grounded stepped dressed-stone plinth (flush on y = 0)
  box(8, 0, 14, 103, 5, 49, stonePlinth, 'ashlar');
  box(12, 6, 18, 99, 9, 45, stoneCap, 'ashlar');

  // 2. Twin heavy mortised oak posts, stone shoe collars & diagonal knee braces (y=10..96)
  for (const px of [16, 88]) {
    box(px - 1, 10, 27, px + 8, 15, 36, stonePlinth, 'ashlar');
    box(px, 15, 28, px + 7, 96, 35, oakHeavy, 'timber');
    // Iron post bands
    box(px - 1, 30, 27, px + 8, 32, 36, ironDark, 'forged_metal');
    box(px - 1, 86, 27, px + 8, 88, 36, ironDark, 'forged_metal');
    // Front & rear diagonal foot braces
    for (let s = 0; s < 10; s += 1) {
      box(px + 1, 10 + s, 19 + s, px + 6, 12 + s, 21 + s, oakHeavy, 'timber');
      box(px + 1, 10 + s, 42 - s, px + 6, 12 + s, 44 - s, oakHeavy, 'timber');
    }
  }

  // 3. Broad framed double-sided bounty noticeboard panel (x=24..87, y=32..87, z=29..34)
  box(23, 30, 28, 88, 89, 35, oakHeavy, 'timber');
  box(26, 33, 29, 85, 86, 34, corkBoard, 'timber');
  // Decorative forged-iron corner gussets
  for (const [gx, gy] of [[23, 30], [84, 30], [23, 85], [84, 85]]) {
    box(gx, gy, 27, gx + 4, gy + 4, 36, ironDark, 'forged_metal');
  }

  // 4. Layered parchment bounty posters pinned across Front (+Z = 35) & Rear (-Z = 28)
  const frontPosters = [
    [29, 64, 41, 82, paperLight, true],
    [45, 66, 59, 83, paperAged, true],
    [63, 62, 77, 81, paperLight, true],
    [31, 40, 44, 58, paperAged, false],
    [48, 43, 61, 61, paperLight, true],
    [66, 38, 81, 56, paperAged, false],
  ];
  for (const [x0, y0, x1, y1, pCol, hasWax] of frontPosters) {
    box(x0, y0, 35, x1, y1, 35, pCol, 'fabric');
    // Brass pin head at top center
    const midX = Math.floor((x0 + x1) * 0.5);
    box(midX, y1 - 1, 36, midX + 1, y1, 36, bronzeGold, 'brass');
    // Ink script lines
    box(x0 + 2, y1 - 5, 36, x1 - 2, y1 - 4, 36, inkDark, 'fabric');
    box(x0 + 2, y1 - 9, 36, x1 - 4, y1 - 8, 36, inkDark, 'fabric');
    if (hasWax) {
      box(x1 - 4, y0 + 2, 36, x1 - 2, y0 + 4, 36, waxRed, 'glaze');
    }
  }
  // Rear-face posters
  const rearPosters = [
    [30, 58, 46, 80, paperAged],
    [52, 60, 68, 82, paperLight],
    [72, 50, 83, 74, paperAged],
    [34, 38, 50, 54, paperLight],
    [56, 38, 70, 55, paperAged],
  ];
  for (const [x0, y0, x1, y1, pCol] of rearPosters) {
    box(x0, y0, 28, x1, y1, 28, pCol, 'fabric');
    box(x0 + 2, y1 - 5, 27, x1 - 2, y1 - 4, 27, inkDark, 'fabric');
    box(x1 - 4, y0 + 2, 27, x1 - 2, y0 + 4, 27, waxRed, 'glaze');
  }

  // 5. Guild bronze shield crest mounted on upper front lintel & wrought-iron hanging lantern on West post
  box(49, 86, 35, 62, 95, 37, bronzeGold, 'brass');
  box(51, 88, 37, 60, 93, 38, waxRed, 'glaze');
  box(54, 89, 38, 57, 92, 38, bronzeGold, 'brass');

  // Iron scroll bracket & glowing guild lantern projecting from West post
  box(4, 82, 31, 16, 84, 32, ironDark, 'forged_metal');
  box(8, 78, 31, 15, 81, 32, ironDark, 'forged_metal');
  box(5, 68, 28, 11, 70, 34, ironDark, 'forged_metal');
  box(6, 70, 29, 10, 77, 33, lampGlow, 'emissive_rune');
  box(5, 77, 28, 11, 79, 34, ironDark, 'forged_metal');

  // 6. Full overhanging pitched terracotta-tile gable roof canopy (y=94..122)
  for (let step = 0; step <= 22; step += 1) {
    const ry = 94 + step;
    const zF = 53 - step;
    const zB = 10 + step;
    if (zB > zF) break;
    // Timber gable end trusses
    box(15, ry, zB, 23, ry, zF, oakHeavy, 'timber');
    box(88, ry, zB, 96, ry, zF, oakHeavy, 'timber');
    // Terracotta shingle slopes overhanging both ends
    box(6, ry, zF - 2, 105, ry + 1, zF, tileRoof, 'tile');
    box(6, ry, zB, 105, ry + 1, zB + 2, tileRoof, 'tile');
  }
  // Terracotta ridge cap & gilded guild finials at both roof ends
  box(5, 115, 30, 106, 118, 33, tileRidge, 'tile');
  box(6, 118, 30, 10, 122, 33, bronzeGold, 'brass');
  box(101, 118, 30, 105, 122, 33, bronzeGold, 'brass');

  return g;
}

export function buildGuildRoofedBountyNoticeboard(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildGuildBountyNoticeboardGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.18,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildGuildRoofedBountyNoticeboard;
export const buildVisual = buildGuildRoofedBountyNoticeboard;
export default buildGuildRoofedBountyNoticeboard;
