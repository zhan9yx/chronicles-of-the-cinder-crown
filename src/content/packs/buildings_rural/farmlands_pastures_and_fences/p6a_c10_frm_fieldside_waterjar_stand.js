/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p6a_c10_frm_fieldside_waterjar_stand.js
 * Phase 6 (Wave P6A08) Pure-Deterministic Hard-Voxel Prop Module:
 * `c10_frm_fieldside_waterjar_stand` (田畔空陶水缸木架 / Fieldside Dry Terracotta Waterjar Stand).
 * Pack: `pack_c10_farmlands_pastures_and_fences`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * zero static fake water voxels (strictly dry hollow closed-bottom terracotta jar shell),
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_fieldside_waterjar_stand';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c10_farmlands_pastures_and_fences',
  name: '田畔空陶水缸木架',
  nameEn: 'Fieldside Dry Terracotta Waterjar Stand',
  lore: '农田陌畔供耕者歇脚的木瓦遮阳陶缸架，石板基座承托榫卯橡木支架与空置厚壁红陶大水缸，半掩木盖与长柄木瓢挂于侧钩，旁置两只粗陶饮杯。',
  category: 'prop',
  functionalSlotType: 'farmland_rest_stand',
  interactionPurpose: 'inspect_fieldside_waterjar_stand',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['rural', 'farmland', 'waterjar', 'terracotta', 'stand', 'prop', 'c10', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m width
const GRID_H = 60;  // 1.875m height
const GRID_D = 44;  // 1.375m depth
const CX = 28;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_waterjar_basin","kind":"control","socket":"sock_waterjar_front","at":[-0.12,1.08,0.05]}),
    Object.freeze({"id":"inspect_ladle_hook","kind":"clue","socket":"sock_waterjar_front","at":[0.48,0.92,0.16]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.62, depth: 1.25, height: 1.82 }),
  semanticMaterialCategory: 'timber_and_terracotta',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_waterjar_front',
      role: 'interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.7));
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

export function buildFieldsideWaterjarStand(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const flagstone = paint('ashlar', 0x6b6a64); // semantic: stone
  const stoneEdge = paint('ashlar', 0x52524e); // semantic: ashlar
  const oakPost = paint('timber', 0x593e28); // semantic: timber
  const oakPlank = paint('timber', 0x7d5a3b); // semantic: timber
  const oakPale = paint('timber', 0x9c7852); // semantic: timber
  const shingleRoof = paint('tile', 0x4b3d32); // semantic: timber
  const shingleDark = paint('tile', 0x382d25); // semantic: timber
  const clayMain = paint('plaster', 0xa65336); // semantic: terracotta
  const clayShade = paint('plaster', 0x7d3b25); // semantic: terracotta
  const clayGlaze = paint('glaze', 0x8a452d); // semantic: terracotta
  const ironBand = paint('metal', 0x292e36); // semantic: forged_metal

  // 1. Grounded fieldstone paving pad (Y = 0..2)
  g.box(CX - 22, 0, CZ - 15, CX + 22, 2, CZ + 15, flagstone, 'stone');
  g.box(CX - 23, 0, CZ - 16, CX + 23, 1, CZ + 16, stoneEdge, 'ashlar');

  // 2. Mortised oak timber stand frame & slatted bench deck (Y = 2..47)
  // 4 corner posts grounded onto stone pad
  const pxL = CX - 19;
  const pxR = CX + 19;
  const pzB = CZ - 11;
  const pzF = CZ + 11;
  for (const px of [pxL, pxR]) {
    for (const pz of [pzB, pzF]) {
      g.box(px - 1, 2, pz - 1, px + 1, 47, pz + 1, oakPost, 'timber');
      // Stone post-foot collar
      g.box(px - 2, 2, pz - 2, px + 2, 4, pz + 2, stoneEdge, 'ashlar');
    }
  }
  // Lower bracing stretchers (Y = 7..9)
  g.box(pxL, 7, pzB, pxR, 9, pzB + 1, oakPost, 'timber');
  g.box(pxL, 7, pzF - 1, pxR, 9, pzF, oakPost, 'timber');
  g.box(pxL, 7, pzB, pxL + 1, 9, pzF, oakPost, 'timber');
  g.box(pxR - 1, 7, pzB, pxR, 9, pzF, oakPost, 'timber');

  // Main sturdy slatted jar platform shelf (Y = 13..16)
  g.box(pxL - 1, 13, pzB - 1, pxR + 1, 15, pzF + 1, oakPost, 'timber');
  for (let z = pzB; z <= pzF; z += 3) {
    g.box(pxL, 15, z, pxR, 16, Math.min(pzF, z + 1), oakPlank, 'timber');
  }
  // Diagonal timber knee braces under top eaves beams
  drawLineVoxel(g, pxL + 1, 38, pzF, pxL + 8, 45, pzF, 0, oakPost, 'timber');
  drawLineVoxel(g, pxR - 1, 38, pzF, pxR - 8, 45, pzF, 0, oakPost, 'timber');
  drawLineVoxel(g, pxL + 1, 38, pzB, pxL + 8, 45, pzB, 0, oakPost, 'timber');
  drawLineVoxel(g, pxR - 1, 38, pzB, pxR - 8, 45, pzB, 0, oakPost, 'timber');
  // Top plate beams
  g.box(pxL - 2, 45, pzB - 1, pxR + 2, 47, pzB + 1, oakPost, 'timber');
  g.box(pxL - 2, 45, pzF - 1, pxR + 2, 47, pzF + 1, oakPost, 'timber');

  // 3. Pitched timber-shingle sun-shelter canopy roof (Y = 47..57)
  const roofH = 10;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const zSpan = Math.round((1 - dy / roofH) * 16);
    const z0 = CZ - zSpan;
    const z1 = CZ + zSpan;
    const col = dy % 2 === 0 ? shingleRoof : shingleDark;
    g.box(pxL - 5, 47 + dy, z0, pxR + 5, 48 + dy, z0 + 2, col, 'tile');
    g.box(pxL - 5, 47 + dy, z1 - 2, pxR + 5, 48 + dy, z1, col, 'tile');
    if (z0 + 2 < z1 - 2) {
      g.box(pxL - 1, 47 + dy, z0 + 2, pxL + 1, 47 + dy, z1 - 2, oakPlank, 'timber');
      g.box(pxR - 1, 47 + dy, z0 + 2, pxR + 1, 47 + dy, z1 - 2, oakPlank, 'timber');
    }
  }
  // Ridge beam cap
  g.box(pxL - 6, 47 + roofH, CZ - 1, pxR + 6, 49 + roofH, CZ + 1, oakPost, 'timber');

  // 4. Large DRY hollow-cavity bulbous terracotta waterjar seated at (CX - 5, Y = 16..37, CZ)
  // Strictly empty closed-bottom dry clay cavity — ZERO static blue water voxels!
  const jarX = CX - 5;
  const jarZ = CZ;
  for (let y = 16; y <= 36; y += 1) {
    const t = (y - 16) / 20;
    // Classic bulbous amphora-jar profile: narrow foot -> wide belly -> cinched neck -> flared lip
    let rad;
    if (t < 0.25) rad = 6.2 + (t / 0.25) * 3.8;
    else if (t < 0.65) rad = 10.0 + Math.sin(((t - 0.25) / 0.4) * Math.PI) * 1.1;
    else if (t < 0.88) rad = 10.0 - ((t - 0.65) / 0.23) * 2.8;
    else rad = 7.2 + ((t - 0.88) / 0.12) * 1.4;

    const rInt = Math.ceil(rad);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const dist = Math.hypot(dx, dz);
        // Closed dry clay bottom (y <= 18) and hollow dry clay shell wall (dist >= rad - 2.0)
        if (dist <= rad && (y <= 18 || dist >= rad - 2.0)) {
          const isHoop = y === 24 || y === 31;
          const col = isHoop ? ironBand : (y > 33 ? clayGlaze : (y % 4 === 0 ? clayShade : clayMain));
          const mat = isHoop ? 'forged_metal' : (y > 33 ? 'glaze' : 'tile');
          g.box(jarX + dx, y, jarZ + dz, jarX + dx, y, jarZ + dz, col, mat);
        }
      }
    }
  }
  // Twin curved terracotta lug handles on -X and +X shoulders
  g.box(jarX - 11, 28, jarZ - 2, jarX - 9, 33, jarZ + 2, clayShade, 'tile');
  g.box(jarX + 9, 28, jarZ - 2, jarX + 11, 33, jarZ + 2, clayShade, 'tile');

  // Half-covering slatted oak wooden dust-lid resting cleanly atop jar mouth (Y = 37..38)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) <= 8.4) {
        g.box(jarX + dx, 37, jarZ + dz, jarX + dx, 37, jarZ + dz, oakPale, 'timber');
      }
    }
  }
  g.box(jarX - 5, 38, jarZ - 2, jarX - 3, 39, jarZ + 2, oakPost, 'timber');

  // 5. Two dry stoneware mugs on the right bench shelf & hanging wooden water-dipper ladle
  for (const [mx, mz] of [[CX + 11, CZ - 4], [CX + 13, CZ + 4]]) {
    for (let y = 17; y <= 22; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= 2.4 && (y === 17 || d >= 1.2)) {
            g.box(mx + dx, y, mz + dz, mx + dx, y, mz + dz, clayGlaze, 'glaze');
          }
        }
      }
    }
    g.box(mx + 2, 18, mz, mx + 3, 21, mz, clayShade, 'tile');
  }
  // Iron peg on right front post + hanging long-handled wooden gourd ladle
  g.box(pxR - 3, 34, pzF - 1, pxR - 1, 35, pzF, ironBand, 'forged_metal');
  drawLineVoxel(g, pxR - 3, 22, pzF - 1, pxR - 3, 34, pzF - 1, 0, oakPale, 'timber');
  g.box(pxR - 5, 19, pzF - 3, pxR - 2, 22, pzF, oakPlank, 'timber');
  g.clearBox(pxR - 4, 20, pzF - 2, pxR - 3, 22, pzF - 1);

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.14,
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

export const build = buildFieldsideWaterjarStand;
export default buildFieldsideWaterjarStand;
