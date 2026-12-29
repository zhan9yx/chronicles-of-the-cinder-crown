/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_grain_price_board.js
 * Phase 6 (Wave P6A10) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_chr_grain_price_board` - 粮价行情牌 (Grain Exchange Price Board).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Pure deterministic hard-voxel civic trade prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_grain_price_board';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '粮价行情牌',
  nameEn: 'Grain Exchange Price Board',
  lore: '商道粮市双柱木构行情黑板牌，石砌稳固底座立起斜撑橡木框架与青石瓦防雨檐顶，板面分栏列明小麦大麦市价与黄铜滑珠刻度，底侧倚放样品粮袋与黄铜量斗。',
  category: 'prop',
  pack: 'pack_c8_guild_commissions_and_chronicles',
  functionalSlotType: 'trade_noticeboard',
  interactionPurpose: 'check_daily_grain_exchange_prices',
  tags: Object.freeze(['quests_factions', 'guild_commissions', 'grain_price_board', 'trade', 'prop', 'c8', 'phase6']),
});

const VS = 0.02; // 20mm fine market carpentry resolution
const GRID_W = 96; // 1.92m
const GRID_H = 116; // 2.32m
const GRID_D = 56; // 1.12m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_grain_prices","kind":"clue","socket":"sock_grain_board_read","at":[0,1.35,0.58]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 1.8, depthM: 0.96, heightM: 2.28 }),
  semanticMaterialCategory: 'timber_oak_heavy',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_grain_board_read","role":"inspect_board","approachLocal":{"position":{"x":0,"y":0,"z":1.1}},"contactLocal":{"position":{"x":0,"y":0,"z":0.85}},"exitLocal":{"position":{"x":0,"y":0,"z":1.2}}}),
  ]),
});

function buildGrainPriceBoardGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.02m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const stoneBase = isHighDetail ? paint('ashlar', 0x6b675f) : shadeColorHex(0x6b675f, 1.0); // stone_cobble_plinth
  const oakHeavy = isHighDetail ? paint('timber', 0x593c25) : shadeColorHex(0x593c25, 1.0); // timber_oak_heavy
  const walnutTrim = isHighDetail ? paint('timber', 0x7d5736) : shadeColorHex(0x7d5736, 1.0); // timber_walnut_trim
  const chalkSlate = isHighDetail ? paint('ashlar', 0x282d33) : shadeColorHex(0x282d33, 1.0); // stone_slate_chalkboard
  const chalkMark = isHighDetail ? paint('plaster', 0xdfd8c8) : shadeColorHex(0xdfd8c8, 1.0); // plaster_chalk_marking
  const parchment = isHighDetail ? paint('silk', 0xd6c39c) : shadeColorHex(0xd6c39c, 1.0); // fabric_tariff_slip
  const slateRoof = isHighDetail ? paint('tile', 0x384857) : shadeColorHex(0x384857, 1.0); // roof_slate_shingle
  const ironBolt = isHighDetail ? paint('metal', 0x2c3238) : shadeColorHex(0x2c3238, 1.0); // metal_forged_iron
  const brassTrim = isHighDetail ? paint('metal', 0xcfa042) : shadeColorHex(0xcfa042, 1.0); // metal_brass_ledger
  const burlapSack = isHighDetail ? paint('silk', 0xb29768) : shadeColorHex(0xb29768, 1.0); // fabric_burlap_sack
  const grainWheat = isHighDetail ? paint('thatch', 0xdcb44e) : shadeColorHex(0xdcb44e, 1.0); // grain_sample_wheat
  const waxRed = isHighDetail ? paint('glaze', 0x9c282b) : shadeColorHex(0x9c282b, 1.0); // wax_guild_seal

  // 1. Grounded cobblestone footing blocks & timber cross-sills (flush on y = 0)
  g.box(8, 0, 12, 87, 5, 43, stoneBase, 'ashlar');
  g.box(12, 6, 15, 24, 10, 40, oakHeavy, 'timber');
  g.box(71, 6, 15, 83, 10, 40, oakHeavy, 'timber');

  // 2. Twin mortised heavy oak uprights & diagonal knee braces (y=10..94)
  g.box(15, 10, 24, 21, 94, 31, oakHeavy, 'timber');
  g.box(74, 10, 24, 80, 94, 31, oakHeavy, 'timber');
  // Foot braces front & back
  for (const px of [16, 75]) {
    for (let s = 0; s < 9; s += 1) {
      g.box(px, 10 + s, 16 + s, px + 4, 12 + s, 18 + s, walnutTrim, 'timber');
      g.box(px, 10 + s, 37 - s, px + 4, 12 + s, 39 - s, walnutTrim, 'timber');
    }
    // Forged iron base anchor brackets
    g.box(px - 1, 10, 23, px + 5, 14, 32, ironBolt, 'forged_metal');
  }
  // Horizontal lower & upper transom beams
  g.box(15, 32, 24, 80, 36, 31, oakHeavy, 'timber');
  g.box(15, 86, 24, 80, 91, 31, oakHeavy, 'timber');

  // 3. Framed double-sided slate price chalkboard (x=22..73, y=37..85, z=26..29)
  g.box(21, 36, 25, 74, 86, 30, walnutTrim, 'timber');
  g.box(23, 38, 26, 72, 84, 29, chalkSlate, 'ashlar');
  // Brass corner gussets on board frame
  for (const [bx, by] of [[21, 36], [70, 36], [21, 82], [70, 82]]) {
    g.box(bx, by, 24, bx + 4, by + 4, 31, brassTrim, 'brass');
  }
  // Header guild crest bar with gilded grain emblem
  g.box(34, 86, 23, 61, 92, 32, oakHeavy, 'timber');
  g.box(38, 88, 22, 57, 90, 33, brassTrim, 'brass');

  // 4. Chalk price ledger columns, brass price-index slider rods & pinned tariff slip on Front (+Z) & Rear (-Z)
  // Vertical divider line & 5 horizontal commodity rows
  g.box(46, 42, 30, 47, 81, 30, chalkMark, 'plaster');
  for (let row = 0; row < 5; row += 1) {
    const ry = 46 + row * 7;
    // Commodity name bar (left) & price digits bar (right)
    g.box(26, ry, 30, 42 - (row % 2) * 3, ry + 1, 30, chalkMark, 'plaster');
    g.box(50, ry, 30, 62 + (row % 3) * 2, ry + 1, 30, chalkMark, 'plaster');
    // Brass price slider bead on right edge
    g.box(66, ry - 1, 30, 70, ry + 2, 31, brassTrim, 'brass');
  }
  // Pinned parchment official grain tariff notice on lower-left board corner
  g.box(25, 40, 30, 37, 54, 31, parchment, 'fabric');
  g.box(30, 52, 31, 32, 54, 32, waxRed, 'glaze');

  // Rear face summary lines
  g.box(26, 76, 25, 68, 78, 25, chalkMark, 'plaster');
  g.box(26, 66, 25, 58, 68, 25, chalkMark, 'plaster');
  g.box(26, 56, 25, 64, 58, 25, chalkMark, 'plaster');
  g.box(26, 46, 25, 52, 48, 25, chalkMark, 'plaster');

  // Chalk ledge tray along bottom front of board
  g.box(22, 35, 30, 73, 37, 34, walnutTrim, 'timber');
  g.box(32, 38, 31, 40, 39, 33, chalkMark, 'plaster');

  // 5. Overhanging pitched slate-shingle rain canopy roof (y=93..114)
  for (let step = 0; step <= 16; step += 1) {
    const ry = 93 + step;
    const zF = 44 - step;
    const zB = 11 + step;
    if (zB > zF) break;
    // Timber rafters at both ends
    g.box(14, ry, zB, 22, ry, zF, oakHeavy, 'timber');
    g.box(73, ry, zB, 81, ry, zF, oakHeavy, 'timber');
    // Slate roof shingles
    g.box(8, ry, zF - 2, 87, ry + 1, zF, slateRoof, 'tile');
    g.box(8, ry, zB, 87, ry + 1, zB + 2, slateRoof, 'tile');
  }
  // Ridge cap beam & brass finials
  g.box(7, 109, 26, 88, 112, 29, oakHeavy, 'timber');
  g.box(8, 112, 26, 11, 115, 29, brassTrim, 'brass');
  g.box(84, 112, 26, 87, 115, 29, brassTrim, 'brass');

  // 6. Grain sample burlap sack & brass measuring scoop resting on base plinth
  g.box(28, 6, 22, 42, 22, 35, burlapSack, 'fabric');
  g.box(30, 22, 24, 40, 26, 33, grainWheat, 'thatch'); // open sample grain top
  g.box(28, 18, 22, 42, 20, 35, burlapSack, 'fabric'); // folded burlap collar
  // Brass grain-measure cylindrical scoop beside sack
  g.box(46, 6, 25, 54, 15, 33, brassTrim, 'brass');
  g.clearBox(48, 8, 27, 52, 15, 31);
  g.box(48, 8, 27, 52, 13, 31, grainWheat, 'thatch');

  return g;
}

export function buildGrainPriceBoard(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildGrainPriceBoardGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.20,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildGrainPriceBoard;
export const buildVisual = buildGrainPriceBoard;
export default buildGrainPriceBoard;
