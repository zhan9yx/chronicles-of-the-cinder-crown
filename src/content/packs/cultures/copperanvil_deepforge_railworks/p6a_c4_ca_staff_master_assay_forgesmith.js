/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p6a_c4_ca_staff_master_assay_forgesmith.js
 * Phase 6 (Wave P6A12) Pure-Deterministic Hard-Voxel Prop Module:
 * `c4_ca_staff_master_assay_forgesmith` (铜砧试金锻匠仪具台 / Master Assay Forgesmith Bench).
 * Pack: `pack_c4_culture_copperanvil_deepforge_railworks`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ca_staff_master_assay_forgesmith';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c4_culture_copperanvil_deepforge_railworks',
  name: '铜砧试金锻匠仪具台',
  nameEn: 'Master Assay Forgesmith Bench',
  lore: '铜砧深炉轨工坊首席试金锻匠的专用玄武岩面仪具工作台，左置铜角台砧与追纹锤钳，右设黄铜试金石硬度架、放大镜臂与合金账册，底层码放赤铜与脉银标准锭块。',
  category: 'prop',
  functionalSlotType: 'master_forgesmith_assay_bench',
  interactionPurpose: 'inspect_alloy_samples_and_forging_tools',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['culture', 'copperanvil', 'forgesmith', 'assay', 'workbench', 'prop', 'c4', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 62;  // 1.9375m width
const GRID_H = 56;  // 1.75m height
const GRID_D = 44;  // 1.375m depth
const CX = 31;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"station_master_assay_bench","kind":"station","socket":"sock_assay_bench_front","at":[0,0.92,0],"domain":"smithing_assay"}),
    Object.freeze({"id":"inspect_bench_anvil","kind":"clue","socket":"sock_assay_bench_front","at":[-0.52,0.98,0.06]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_or_courtyard_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.85, depth: 1.25, height: 1.68 }),
  semanticMaterialCategory: 'timber_and_copper_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_assay_bench_front',
      role: 'craft',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (r <= 0) {
      g.box(x, y, z, x, y, z, col, mat);
    } else {
      g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
    }
  }
}

export function buildMasterAssayForgesmith(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const basaltSlab = paint('ashlar', 0x33373e); // semantic: stone
  const touchstone = paint('ashlar', 0x202226); // semantic: stone
  const oakHeavy = paint('timber', 0x523824); // semantic: timber
  const oakPlank = paint('timber', 0x735134); // semantic: timber
  const ironDark = paint('metal', 0x252a32); // semantic: forged_metal
  const steelPolished = paint('metal', 0x8d97a3); // semantic: forged_metal
  const copperBright = paint('metal', 0xc4693b); // semantic: copper
  const copperDeep = paint('metal', 0x874322); // semantic: copper
  const brassGold = paint('metal', 0xd1a345); // semantic: brass
  const silverIngot = paint('metal', 0xcfd6de); // semantic: silver_metal
  const ledgerPaper = paint('plaster', 0xdfd3b6); // semantic: plaster
  const leatherCover = paint('fur', 0x5c261d); // semantic: leather
  const lampGlow = 0xffca66; // semantic: emissive_rune

  // 1. Heavy iron-shod timber frame bench grounded flush at Y = 0..27
  const x0 = CX - 27;
  const x1 = CX + 27;
  const z0 = CZ - 15;
  const z1 = CZ + 15;
  for (const lx of [x0 + 2, x1 - 2]) {
    for (const lz of [z0 + 2, z1 - 2]) {
      g.box(lx - 2, 0, lz - 2, lx + 2, 3, lz + 2, ironDark, 'forged_metal');
      g.box(lx - 2, 3, lz - 2, lx + 2, 24, lz + 2, oakHeavy, 'timber');
    }
  }
  // Lower heavy plank storage shelf (Y = 7..9) & stacked copper/veinsilver assay ingots
  g.box(x0 + 2, 7, z0 + 2, x1 - 2, 9, z1 - 2, oakPlank, 'timber');
  for (let i = 0; i < 3; i += 1) {
    g.box(x0 + 7 + i * 7, 10, CZ - 6, x0 + 12 + i * 7, 13, CZ + 6, copperBright, 'forged_metal');
  }
  g.box(x0 + 10, 14, CZ - 5, x0 + 16, 17, CZ + 5, copperDeep, 'forged_metal');
  for (let i = 0; i < 3; i += 1) {
    g.box(CX + 5 + i * 7, 10, CZ - 5, CX + 10 + i * 7, 13, CZ + 5, silverIngot, 'forged_metal');
  }
  g.box(CX + 9, 14, CZ - 4, CX + 15, 17, CZ + 4, silverIngot, 'forged_metal');

  // Heavy oak & basalt-inlaid workbench tabletop (Y = 24..28) with riveted copper edge band
  g.box(x0, 24, z0, x1, 27, z1, oakHeavy, 'timber');
  g.box(x0 + 2, 27, z0 + 2, x1 - 2, 28, z1 - 2, basaltSlab, 'stone');
  g.box(x0, 25, z1, x1, 27, z1 + 1, copperDeep, 'forged_metal');
  g.box(x0, 25, z0 - 1, x1, 27, z0, copperDeep, 'forged_metal');

  // 2. Left tabletop (-X): Master Copper-Horned Bench Anvil, Chasing Hammer & Tongs
  const anvX = CX - 16;
  const anvZ = CZ + 2;
  // Banded oak anvil bolster pad
  g.box(anvX - 5, 28, anvZ - 4, anvX + 5, 31, anvZ + 4, oakPlank, 'timber');
  // Forged steel anvil waist & copper-inlaid face/horn
  g.box(anvX - 4, 31, anvZ - 3, anvX + 4, 33, anvZ + 3, ironDark, 'forged_metal');
  g.box(anvX - 3, 33, anvZ - 2, anvX + 3, 36, anvZ + 2, ironDark, 'forged_metal');
  g.box(anvX - 6, 36, anvZ - 3, anvX + 5, 39, anvZ + 3, steelPolished, 'forged_metal');
  // Tapered copper-clad bick horn extending to -X
  g.box(anvX - 9, 37, anvZ - 2, anvX - 6, 39, anvZ + 2, copperBright, 'forged_metal');
  g.box(anvX - 11, 38, anvZ - 1, anvX - 9, 39, anvZ + 1, copperBright, 'forged_metal');
  // Chasing hammer resting beside anvil
  drawLineVoxel(g, anvX - 2, 29, anvZ + 8, anvX + 7, 29, anvZ + 9, 0, oakPlank, 'timber');
  g.box(anvX + 6, 29, anvZ + 7, anvX + 9, 31, anvZ + 11, steelPolished, 'forged_metal');

  // 3. Center-right tabletop: Touchstone Assay Block, Brass Loupe Stand & Open Alloy Ledger
  // Black basalt touchstone block with gold/silver streak marks
  g.box(CX - 3, 29, CZ + 3, CX + 5, 31, CZ + 10, touchstone, 'stone');
  g.box(CX - 1, 32, CZ + 5, CX + 3, 32, CZ + 5, brassGold, 'forged_metal');
  g.box(CX - 1, 32, CZ + 7, CX + 2, 32, CZ + 7, silverIngot, 'forged_metal');
  // Brass magnifying loupe arm mounted beside touchstone
  g.box(CX + 5, 29, CZ - 1, CX + 8, 30, CZ + 2, brassGold, 'forged_metal');
  g.box(CX + 6, 30, CZ, CX + 7, 38, CZ + 1, brassGold, 'forged_metal');
  drawLineVoxel(g, CX + 6, 38, CZ, CX + 1, 37, CZ + 6, 0, brassGold, 'forged_metal');
  g.box(CX - 1, 36, CZ + 5, CX + 2, 37, CZ + 8, brassGold, 'forged_metal');

  // Open deepforge alloy ledger book on far right tabletop
  const bkX = CX + 16;
  const bkZ = CZ + 3;
  g.box(bkX - 7, 29, bkZ - 5, bkX + 7, 30, bkZ + 5, leatherCover, 'fur');
  g.box(bkX - 6, 30, bkZ - 4, bkX - 1, 31, bkZ + 4, ledgerPaper, 'plaster');
  g.box(bkX + 1, 30, bkZ - 4, bkX + 6, 31, bkZ + 4, ledgerPaper, 'plaster');
  g.box(bkX, 30, bkZ - 4, bkX, 31, bkZ + 4, brassGold, 'forged_metal');

  // 4. Rear iron tool-rack gantry (Y = 28..50), hanging calipers/tongs & hooded copper lamp
  g.box(x0 + 3, 28, z0 + 2, x0 + 5, 50, z0 + 4, ironDark, 'forged_metal');
  g.box(x1 - 5, 28, z0 + 2, x1 - 3, 50, z0 + 4, ironDark, 'forged_metal');
  g.box(x0 + 3, 47, z0 + 2, x1 - 3, 49, z0 + 4, ironDark, 'forged_metal');
  g.box(x0 + 3, 38, z0 + 2, x1 - 3, 39, z0 + 4, copperDeep, 'forged_metal');
  // Hanging forged calipers, crucible tongs & hammers along tool bar
  for (const tx of [CX - 18, CX - 10, CX - 2, CX + 8]) {
    g.box(tx, 34, z0 + 4, tx + 1, 47, z0 + 5, steelPolished, 'forged_metal');
    g.box(tx - 1, 33, z0 + 4, tx + 2, 35, z0 + 5, ironDark, 'forged_metal');
  }
  // Copper hooded work-lamp mounted on right rear upright shining down on desk (`emissive_rune`)
  const lmX = CX + 18;
  g.box(lmX - 1, 48, z0 + 3, lmX + 1, 51, z0 + 11, copperBright, 'forged_metal');
  g.box(lmX - 3, 46, z0 + 8, lmX + 3, 49, z0 + 14, copperDeep, 'forged_metal');
  g.box(lmX - 2, 44, z0 + 9, lmX + 2, 46, z0 + 13, lampGlow, 'emissive_rune');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.36,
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

export const build = buildMasterAssayForgesmith;
export default buildMasterAssayForgesmith;
