/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_harbor_customs_counter.js
 * Phase 6 (Wave P6A10) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_chr_harbor_customs_counter` - 港务海关柜台 (Harbor Customs Inspection Counter).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Pure deterministic hard-voxel civic customs counter prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_harbor_customs_counter';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '港务海关柜台',
  nameEn: 'Harbor Customs Inspection Counter',
  lore: '港务署通关核验专用胡桃木雕花柜台，正面设嵌板柜身、黄铜护脚杆与铁包角，台面半侧架设黄铜铁栅窗口，摊开航运舱单簿、黄铜天平、火漆印章与柜下税箱。',
  category: 'prop',
  pack: 'pack_c8_guild_commissions_and_chronicles',
  functionalSlotType: 'civic_counter',
  interactionPurpose: 'declare_harbor_cargo_and_pay_customs_duty',
  tags: Object.freeze(['quests_factions', 'guild_commissions', 'harbor_customs', 'counter', 'prop', 'c8', 'phase6']),
});

const VS = 0.02; // 20mm fine civic furniture resolution
const GRID_W = 116; // 2.32m
const GRID_H = 84; // 1.68m
const GRID_D = 68; // 1.36m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"declare_cargo","kind":"control","socket":"sock_customs_clerk","at":[0,1.05,0.72]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'indoor_or_covered',
  footprint: Object.freeze({ widthM: 2.2, depthM: 1.2, heightM: 1.64 }),
  semanticMaterialCategory: 'timber_walnut_dark',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_customs_clerk","role":"npc_clerk","approachLocal":{"position":{"x":0,"y":0,"z":-1.03}},"contactLocal":{"position":{"x":0,"y":0,"z":-0.78}},"exitLocal":{"position":{"x":0,"y":0,"z":-1.13}}}),
    Object.freeze({"id":"sock_customs_patron","role":"patron_interact","approachLocal":{"position":{"x":0,"y":0,"z":1.1}},"contactLocal":{"position":{"x":0,"y":0,"z":0.85}},"exitLocal":{"position":{"x":0,"y":0,"z":1.2}}}),
  ]),
});

function buildHarborCustomsCounterGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.02m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const stonePlinth = isHighDetail ? paint('ashlar', 0x596068) : shadeColorHex(0x596068, 1.0); // stone_harbor_plinth
  const walnutDark = isHighDetail ? paint('timber', 0x4a311e) : shadeColorHex(0x4a311e, 1.0); // timber_walnut_dark
  const oakPanel = isHighDetail ? paint('timber', 0x785233) : shadeColorHex(0x785233, 1.0); // timber_oak_panel
  const mahoganyTop = isHighDetail ? paint('timber', 0x633722) : shadeColorHex(0x633722, 1.0); // timber_mahogany_polish
  const brassGold = isHighDetail ? paint('metal', 0xd4a442) : shadeColorHex(0xd4a442, 1.0); // metal_brass_teller
  const ironDark = isHighDetail ? paint('metal', 0x2b3038) : shadeColorHex(0x2b3038, 1.0); // metal_forged_iron
  const vellumPaper = isHighDetail ? paint('silk', 0xe3d9c3) : shadeColorHex(0xe3d9c3, 1.0); // paper_manifest_vellum
  const crimsonLeather = isHighDetail ? paint('silk', 0x7d2429) : shadeColorHex(0x7d2429, 1.0); // leather_ledger_crimson
  const waxSeal = isHighDetail ? paint('glaze', 0xb32a2e) : shadeColorHex(0xb32a2e, 1.0); // wax_customs_seal

  // 1. Grounded harbor-stone plinth & toe-kick base (flush on y = 0)
  g.box(8, 0, 12, 107, 4, 54, stonePlinth, 'ashlar');

  // 2. Main paneled customs counter cabinet body (x=10..105, y=5..47, z=16..50)
  g.box(10, 5, 16, 105, 47, 50, walnutDark, 'timber');
  // Hollow clerk knee-well & rear shelving bay on Rear (-Z)
  g.clearBox(16, 5, 16, 99, 43, 41);
  // Internal rear divider & mid-shelf for customs clerk
  g.box(56, 5, 18, 59, 43, 42, walnutDark, 'timber');
  g.box(16, 24, 18, 56, 26, 42, oakPanel, 'timber');

  // Recessed coffered oak panels along Front (+Z = 50) & Sides
  for (const px0 of [15, 38, 61, 84]) {
    g.box(px0, 10, 49, px0 + 17, 41, 51, oakPanel, 'timber');
    g.box(px0 + 2, 12, 50, px0 + 15, 39, 51, walnutDark, 'timber');
    g.box(px0 + 4, 14, 50, px0 + 13, 37, 51, oakPanel, 'timber');
  }
  // Brass patron foot rail along front base
  g.box(14, 7, 54, 101, 9, 56, brassGold, 'forged_metal');
  for (const fx of [18, 57, 97]) {
    g.box(fx, 5, 50, fx + 2, 9, 56, brassGold, 'forged_metal');
  }
  // Forged iron corner straps
  for (const [cx, cz] of [[9, 49], [104, 49], [9, 15], [104, 15]]) {
    g.box(cx, 5, cz, cx + 2, 47, cz + 2, ironDark, 'forged_metal');
  }

  // 3. Overhanging polished mahogany counter slab (y=48..51, x=7..108, z=14..54)
  g.box(7, 48, 14, 108, 51, 54, mahoganyTop, 'timber');
  g.box(7, 48, 53, 108, 49, 54, brassGold, 'forged_metal');

  // 4. Raised brass-bar customs teller grille screen on West half (x=10..62, y=52..78, z=47..50)
  // Corner walnut posts & top cornice lintel
  g.box(10, 52, 46, 14, 78, 51, walnutDark, 'timber');
  g.box(58, 52, 46, 62, 78, 51, walnutDark, 'timber');
  g.box(9, 76, 45, 63, 81, 52, walnutDark, 'timber');
  g.box(11, 78, 44, 61, 80, 53, brassGold, 'forged_metal');
  // Vertical brass teller bars with pass-through arched gap at bottom center (x=28..44, y=52..61)
  for (let bx = 17; bx <= 55; bx += 4) {
    const startY = bx >= 28 && bx <= 44 ? 62 : 52;
    g.box(bx, startY, 48, bx + 1, 75, 49, brassGold, 'forged_metal');
  }
  // Horizontal brass transom bar across teller window
  g.box(14, 62, 48, 58, 63, 49, brassGold, 'forged_metal');
  g.box(14, 71, 48, 58, 72, 49, brassGold, 'forged_metal');

  // 5. Desktop customs instruments: Open shipping manifest ledger, brass balance scale, wax seal & inkwell
  // Open crimson-leather bound manifest ledger (x=26..46, y=52..54, z=26..40)
  g.box(25, 52, 25, 47, 53, 41, crimsonLeather, 'silk');
  g.box(27, 53, 27, 35, 55, 39, vellumPaper, 'fabric');
  g.box(37, 53, 27, 45, 55, 39, vellumPaper, 'fabric');

  // Brass harbor duty balance scale on East open counter (x=72..94, y=52..72)
  g.box(79, 52, 32, 87, 55, 40, brassGold, 'forged_metal');
  g.box(82, 56, 35, 84, 71, 37, brassGold, 'forged_metal');
  g.box(71, 69, 35, 95, 71, 37, brassGold, 'forged_metal');
  // Hanging scale chains & brass weighing pans
  g.box(72, 61, 36, 73, 68, 36, ironDark, 'forged_metal');
  g.box(93, 61, 36, 94, 68, 36, ironDark, 'forged_metal');
  g.box(69, 59, 33, 76, 61, 39, brassGold, 'forged_metal');
  g.box(90, 59, 33, 97, 61, 39, brassGold, 'forged_metal');

  // Stacked tariff scroll rolls & crimson wax seal stamp
  g.box(65, 52, 20, 77, 55, 24, vellumPaper, 'fabric');
  g.box(67, 52, 25, 79, 55, 29, vellumPaper, 'fabric');
  g.box(50, 52, 32, 54, 57, 36, walnutDark, 'timber');
  g.box(50, 52, 32, 54, 53, 36, waxSeal, 'glaze');

  // 6. Iron-bound customs duty strongbox tucked under East rear bay
  g.box(64, 5, 22, 92, 22, 38, oakPanel, 'timber');
  g.box(64, 13, 22, 92, 15, 38, ironDark, 'forged_metal');
  g.box(68, 5, 22, 70, 22, 38, ironDark, 'forged_metal');
  g.box(86, 5, 22, 88, 22, 38, ironDark, 'forged_metal');
  g.box(76, 12, 21, 80, 16, 22, brassGold, 'forged_metal');

  return g;
}

export function buildHarborCustomsCounter(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildHarborCustomsCounterGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.28,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildHarborCustomsCounter;
export const buildVisual = buildHarborCustomsCounter;
export default buildHarborCustomsCounter;
