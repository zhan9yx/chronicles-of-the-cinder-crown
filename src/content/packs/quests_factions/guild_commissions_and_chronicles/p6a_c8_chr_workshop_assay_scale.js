/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_workshop_assay_scale.js
 * Phase 6 (Wave P6A08) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_workshop_assay_scale` (工坊精密试金天平 / Workshop Precision Assay Scale).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.02m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_workshop_assay_scale';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '工坊精密试金天平',
  nameEn: 'Workshop Precision Assay Scale',
  lore: '铸币工坊与行会鉴定台专用的胡桃木底座黄铜双盘试金天平，底座附可抽拉标准砝码盒与调平铜脚，立柱配象牙刻度指针盘，双铜秤盘分置脉银原矿样本与校准黄铜砝码。',
  category: 'prop',
  functionalSlotType: 'workshop_assay_instrument',
  interactionPurpose: 'weigh_ore_and_verify_purity',
  voxelSizeMeters: 0.02,
  tags: Object.freeze(['guild', 'workshop', 'assay', 'scale', 'balance', 'brass', 'prop', 'c8', 'phase6']),
});

const VS = 0.02; // 20mm precision tabletop instrument micro-voxel
const GRID_W = 56; // 1.12m width
const GRID_H = 56; // 1.12m height
const GRID_D = 36; // 0.72m depth
const CX = 28;
const CZ = 18;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_assay_pans","kind":"control","socket":"sock_assay_scale_front","at":[0,0.42,0]}),
    Object.freeze({"id":"inspect_weight_set","kind":"clue","socket":"sock_assay_scale_front","at":[0,0.24,0.22]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'tabletop_or_floor',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.04, depth: 0.64, height: 1.06 }),
  semanticMaterialCategory: 'timber_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_assay_scale_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.42 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.8 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.0));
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

function stampWeighingPan(g, px, panY, pz, beamX, beamY, brassBright, brassAged, chainIron) {
  // Dished circular brass weighing pan (radius = 8)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 8.2) {
        const yOff = d > 6.4 ? 1 : 0;
        g.box(px + dx, panY + yOff, pz + dz, px + dx, panY + yOff + 1, pz + dz, d > 6.8 ? brassBright : brassAged, 'forged_metal');
      }
    }
  }
  // 3 taut suspension chains connecting pan rim cleanly up to beam-end shackle hook
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const rx = px + Math.round(Math.cos(ang) * 7.2);
    const rz = pz + Math.round(Math.sin(ang) * 7.2);
    drawLineVoxel(g, rx, panY + 2, rz, beamX, beamY - 2, pz, 0, chainIron, 'forged_metal');
  }
  // Brass stirrup hook under beam end
  g.box(beamX - 1, beamY - 3, pz - 1, beamX + 1, beamY, pz + 1, brassBright, 'forged_metal');
}

export function buildWorkshopAssayScale(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const mahoganyDark = paint('timber', 0x47261a); // semantic: timber
  const mahoganyMain = paint('timber', 0x693926); // semantic: timber
  const velvetPad = paint('silk', 0x5c1d22); // semantic: fabric
  const ivoryDial = paint('plaster', 0xe3dac5); // semantic: plaster
  const brassBright = paint('metal', 0xd6a847); // semantic: brass
  const brassAged = paint('metal', 0x9c762e); // semantic: brass
  const ironFine = paint('metal', 0x262b33); // semantic: forged_metal
  const silverOre = paint('metal', 0xcfd6de); // semantic: silver_metal
  const goldNugget = paint('metal', 0xdfb245); // semantic: gold_metal

  // 1. Grounded mahogany calibration-box base on 4 brass leveling thumb-screw feet (Y = 0..11)
  for (const [fx, fz] of [[CX - 22, CZ - 11], [CX + 22, CZ - 11], [CX - 22, CZ + 11], [CX + 22, CZ + 11]]) {
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, brassAged, 'forged_metal');
    g.box(fx - 1, 2, fz - 1, fx + 1, 3, fz + 1, brassBright, 'forged_metal');
  }
  // Stepped mahogany cabinet base
  g.box(CX - 24, 3, CZ - 13, CX + 24, 9, CZ + 13, mahoganyMain, 'timber');
  g.box(CX - 25, 3, CZ - 14, CX + 25, 4, CZ + 14, mahoganyDark, 'timber');
  g.box(CX - 23, 9, CZ - 12, CX + 23, 11, CZ + 12, mahoganyDark, 'timber');
  // Crimson velvet-lined recess along front base top for standard calibration weights
  g.box(CX - 18, 11, CZ + 4, CX + 18, 11, CZ + 10, velvetPad, 'silk');
  // Front pull-out drawer face & twin brass knobs
  g.box(CX - 18, 4, CZ + 13, CX + 18, 8, CZ + 14, mahoganyDark, 'timber');
  g.box(CX - 7, 5, CZ + 15, CX - 5, 7, CZ + 15, brassBright, 'forged_metal');
  g.box(CX + 5, 5, CZ + 15, CX + 7, 7, CZ + 15, brassBright, 'forged_metal');

  // Row of 5 graduated cylindrical brass calibration weights seated on front velvet tray
  const weights = [
    [CX - 14, 5, 2],
    [CX - 7, 4, 2],
    [CX, 4, 1],
    [CX + 7, 3, 1],
    [CX + 13, 2, 1],
  ];
  for (const [wx, wh, wr] of weights) {
    g.box(wx - wr, 12, CZ + 7 - wr, wx + wr, 12 + wh, CZ + 7 + wr, brassBright, 'forged_metal');
    g.box(wx, 13 + wh, CZ + 7, wx, 14 + wh, CZ + 7, brassAged, 'forged_metal');
  }

  // 2. Central fluted brass balance pillar & ivory vernier needle dial (Y = 11..49)
  // Stepped circular brass plinth collar
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.hypot(dx, dz) <= 5.2) {
        g.box(CX + dx, 11, CZ + dz, CX + dx, 13, CZ + dz, brassAged, 'forged_metal');
      }
      if (Math.hypot(dx, dz) <= 3.5) {
        g.box(CX + dx, 14, CZ + dz, CX + dx, 16, CZ + dz, brassBright, 'forged_metal');
      }
    }
  }
  // Tall turned brass central column
  g.box(CX - 2, 16, CZ - 2, CX + 2, 44, CZ + 2, brassBright, 'forged_metal');
  g.box(CX - 3, 26, CZ - 3, CX + 3, 28, CZ + 3, brassAged, 'forged_metal');
  g.box(CX - 3, 41, CZ - 3, CX + 3, 43, CZ + 3, brassAged, 'forged_metal');

  // Ivory-faced graduation scale plate & iron pointer needle on front of pillar
  g.box(CX - 5, 16, CZ + 2, CX + 5, 21, CZ + 3, ivoryDial, 'plaster');
  g.box(CX - 6, 15, CZ + 2, CX + 6, 16, CZ + 3, brassAged, 'forged_metal');
  // Graduation tick marks
  for (const tx of [CX - 4, CX - 2, CX, CX + 2, CX + 4]) {
    g.box(tx, 18, CZ + 4, tx, 20, CZ + 4, ironFine, 'forged_metal');
  }
  // Vertical iron indicator pointer needle descending from beam fulcrum
  g.box(CX, 20, CZ + 3, CX, 43, CZ + 3, ironFine, 'forged_metal');

  // Top fulcrum fork yoke & turned brass crown finial (Y = 44..53)
  g.box(CX - 4, 44, CZ - 2, CX + 4, 47, CZ + 2, brassAged, 'forged_metal');
  g.box(CX - 2, 48, CZ - 2, CX + 2, 50, CZ + 2, brassBright, 'forged_metal');
  g.box(CX - 1, 51, CZ - 1, CX + 1, 53, CZ + 1, brassBright, 'forged_metal');

  // 3. Tapered horizontal brass precision balance beam (X = CX - 21 .. CX + 21, Y = 45..47)
  g.box(CX - 20, 45, CZ - 1, CX + 20, 47, CZ + 1, brassBright, 'forged_metal');
  g.box(CX - 12, 44, CZ - 1, CX + 12, 48, CZ + 1, brassAged, 'forged_metal');
  // Fine brass zero-adjusting thumb screws on both beam tips
  g.box(CX - 23, 46, CZ, CX - 21, 46, CZ, ironFine, 'forged_metal');
  g.box(CX - 24, 45, CZ - 1, CX - 23, 47, CZ + 1, brassBright, 'forged_metal');
  g.box(CX + 21, 46, CZ, CX + 23, 46, CZ, ironFine, 'forged_metal');
  g.box(CX + 23, 45, CZ - 1, CX + 24, 47, CZ + 1, brassBright, 'forged_metal');

  // 4. Left & right suspended dished brass weighing pans + ore & calibration weights
  const panLX = CX - 18;
  const panRX = CX + 18;
  const panY = 19;
  stampWeighingPan(g, panLX, panY, CZ, panLX, 45, brassBright, brassAged, ironFine);
  stampWeighingPan(g, panRX, panY, CZ, panRX, 45, brassBright, brassAged, ironFine);

  // Left pan: raw faceted veinsilver & gold assay ore specimens
  g.box(panLX - 3, panY + 2, CZ - 3, panLX + 2, panY + 6, CZ + 2, silverOre, 'forged_metal');
  g.box(panLX - 1, panY + 6, CZ - 1, panLX + 1, panY + 8, CZ + 1, silverOre, 'forged_metal');
  g.box(panLX + 2, panY + 2, CZ + 1, panLX + 4, panY + 5, CZ + 3, goldNugget, 'forged_metal');

  // Right pan: two calibrated brass counterweights
  g.box(panRX - 3, panY + 2, CZ - 2, panRX + 1, panY + 7, CZ + 2, brassBright, 'forged_metal');
  g.box(panRX - 1, panY + 8, CZ, panRX - 1, panY + 9, CZ, brassAged, 'forged_metal');
  g.box(panRX + 2, panY + 2, CZ - 1, panRX + 4, panY + 5, CZ + 1, brassAged, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.62,
    metalness: 0.44,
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

export const build = buildWorkshopAssayScale;
export default buildWorkshopAssayScale;
