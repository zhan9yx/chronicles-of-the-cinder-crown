/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_iv_veinsilver_assay_vault.js
 * Phase 4 Wave P4A09 - c9_cap_iv_veinsilver_assay_vault (铁脉青纹银验库, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft Ironvein mountain-capital assay vault at 1/16m lattice (`groundOffsetY === 0`):
 * - Solid grounded granite-basalt foundation plinth (y = 0..12) with 6 even-aligned South arrival
 *   steps (`rise=2, run=4`), battered anti-sapper socle, and stepped blast-proof buttresses inlaid
 *   with luminous cyan-silver Veinsilver ore veins (`emissive_lamp`).
 * - Front Cast-Iron Vault Arch Portal (`x = 72..116`) with swung-open riveted armored doors,
 *   wall-bracketed silver-blue lanterns, and sculpted Veinsilver Assay Balance-Scale stone crest.
 * - Walkable 2-story interior: 1F assay vestibule opening through a wide riveted-iron treasury
 *   archway into the main vault & cupellation furnace bay, connected to the 2F assay accounting &
 *   guard gallery via a continuous even-aligned 2-flight L-shaped granite staircase (`rise=2, run=4`,
 *   16 voxels wide, 26.6 deg slope, 14 + 10 = 24 steps) with >= 44 voxels of clear headroom at both
 *   LOD0 and LOD1.
 * - Copper-ribbed barrel-vault roof (`metallic_forged`) with bronze ridge crest, central stepped
 *   octagonal verdigris-copper assay dome, East-rear cupellation furnace with unobstructed hollow
 *   vertical through-flue (`y = 30..154`), rear iron mine-cart spur & armored ore hatch, 26
 *   recessed iron-barred windows (`glassPanes`), and 4 Ironvein guild banners (`clothParts`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_veinsilver_assay_vault';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 192;
const DIM_Y = 172;
const DIM_Z = 166;

const PLAN_A = 22;
const PLAN_B = 166;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = 94;

const GRADE = 12; // 0.75m grounded granite-basalt plinth (minY === 0)
const FLOOR1_Y = 12; // 0.75m 1F assay vestibule & treasury vault
const FLOOR2_Y = 60; // 3.75m 2F assay accounting & guard gallery (48 voxels = 24 even steps)
const PLATE = 108; // 6.75m wall plate

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE - FLOOR2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_vault_arch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 22, x1: PLAN_MID + 22, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 42, z0: PLAN_D - 6, z1: PLAN_D + 2 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'veinsilver_assay_vestibule_and_vault_1f',
      name: '一楼验纯门厅与主金库',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'assay_ledger_and_guard_gallery_2f',
      name: '二楼验纯账房与巡检回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR2_Y + 1, y1: PLATE - 2, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'vault_west_lshape_staircase',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({ x0: 28, x1: 85, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 31, z1: 108 }),
      direction: 'north_then_east',
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name: '青纹银验库',
  nameEn: 'Veinsilver Basalt Assay Vault',
  capitalKey: 'ironvein',
  category: 'building',
  stories: 2,
  walkable: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2_Y,
  plate: PLATE,
  voxelSizeMeters: VS,
  tags: Object.freeze(['vault', 'assay', 'ironvein', 'veinsilver', 'walkable']),
});

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
function createPalette() {
  return Object.freeze({
    plinth: paint('ashlar', 0x31353e), // stone_basalt_plinth
    basalt: paint('ashlar', 0x4a505c), // stone_basalt_wall
    granite: paint('ashlar', 0x6b7280), // stone_granite_dressed
    trim: paint('ashlar', 0x9ca4b0), // stone_granite_trim
    silverStone: paint('ashlar', 0xb8c6d4), // stone_veinsilver_ashlar
    floor1: paint('ashlar', 0x505662), // stone_floor_vault
    floor2: paint('ashlar', 0x636975), // stone_floor_gallery
    treadStone: paint('ashlar', 0x7b8391), // stone_stair_tread
    hearthBrick: paint('ashlar', 0x743a2c), // masonry_furnace_brick
    soot: paint('plaster', 0x211c1b), // soot_furnace_flue
    copper: paint('metal', 0x467a6c), // metal_copper_patina
    copperDark: paint('metal', 0x325a50), // metal_copper_rib
    bronze: paint('metal', 0xba8240), // metal_bronze_trim
    iron: paint('metal', 0x292e36), // metal_iron_forged
    ironLight: paint('metal', 0x434a56), // metal_iron_plate
    veinCyan: 0x62d9f2, // emissive_lamp
    lanternCyan: 0x8ce8ff, // emissive_lamp
    furnaceGlow: 0xff9233, // emissive_lamp
    bannerBlue: 0x3b6f94, // fabric_banner_cloth
    rawPlinth: 0x31353e,
  });
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  const isFn = typeof col === 'function';
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        const cVal = isFn ? col(x, y, z) : col;
        if (mat) g.set(x, y, z, cVal, mat);
        else g.set(x, y, z, cVal);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampBlastButtressZ(g, cx, zWall, dirZ, yTop, PAL, withVein = false) {
  const z1 = zWall + dirZ;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  const z5 = zWall + dirZ * 5;
  fillBox(g, cx - 5, 0, Math.min(z1, z5), cx + 5, GRADE + 12, Math.max(z1, z5), PAL.plinth);
  fillBox(g, cx - 5, GRADE + 13, Math.min(z1, z5), cx + 5, GRADE + 14, Math.max(z1, z5), PAL.trim);
  fillBox(g, cx - 4, GRADE + 15, Math.min(z1, z4), cx + 4, FLOOR2_Y - 2, Math.max(z1, z4), PAL.granite);
  fillBox(g, cx - 5, FLOOR2_Y - 1, Math.min(z1, z5), cx + 5, FLOOR2_Y + 1, Math.max(z1, z5), PAL.copper, MAT_METAL);
  fillBox(g, cx - 3, FLOOR2_Y + 2, Math.min(z1, z3), cx + 3, yTop - 3, Math.max(z1, z3), PAL.granite);
  fillBox(g, cx - 4, yTop - 2, Math.min(z1, z4), cx + 4, yTop, Math.max(z1, z4), PAL.trim);
  if (withVein) {
    fillBox(g, cx, GRADE + 20, z4, cx, FLOOR2_Y - 6, z4, PAL.veinCyan, MAT_LAMP);
    fillBox(g, cx, FLOOR2_Y + 6, z3, cx, yTop - 8, z3, PAL.veinCyan, MAT_LAMP);
  }
}

function stampBlastButtressX(g, xWall, cz, dirX, yTop, PAL, withVein = false) {
  const x1 = xWall + dirX;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  const x5 = xWall + dirX * 5;
  fillBox(g, Math.min(x1, x5), 0, cz - 5, Math.max(x1, x5), GRADE + 12, cz + 5, PAL.plinth);
  fillBox(g, Math.min(x1, x5), GRADE + 13, cz - 5, Math.max(x1, x5), GRADE + 14, cz + 5, PAL.trim);
  fillBox(g, Math.min(x1, x4), GRADE + 15, cz - 4, Math.max(x1, x4), FLOOR2_Y - 2, cz + 4, PAL.granite);
  fillBox(g, Math.min(x1, x5), FLOOR2_Y - 1, cz - 5, Math.max(x1, x5), FLOOR2_Y + 1, cz + 5, PAL.copper, MAT_METAL);
  fillBox(g, Math.min(x1, x3), FLOOR2_Y + 2, cz - 3, Math.max(x1, x3), yTop - 3, cz + 3, PAL.granite);
  fillBox(g, Math.min(x1, x4), yTop - 2, cz - 4, Math.max(x1, x4), yTop, cz + 4, PAL.trim);
  if (withVein) {
    fillBox(g, x4, GRADE + 20, cz, x4, FLOOR2_Y - 6, cz, PAL.veinCyan, MAT_LAMP);
    fillBox(g, x3, FLOOR2_Y + 6, cz, x3, yTop - 8, cz, PAL.veinCyan, MAT_LAMP);
  }
}

function carveVaultWindowZ(g, wx, wy, zWall, dirZ, halfW, height, PAL, panes) {
  const zIn = dirZ > 0 ? zWall - 6 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 6;
  const zBar = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;
  const zHoodTip = zWall + dirZ * 4;

  clearBox(g, wx - halfW, wy, zIn, wx + halfW, wy + height - 1, zOut);
  fillBox(g, wx - halfW - 2, wy + height, Math.min(zWall, zFace2), wx + halfW + 2, wy + height + 1, Math.max(zWall, zFace2), PAL.trim);
  fillBox(g, wx - halfW - 2, wy - 2, Math.min(zBar, zSillOut), wx + halfW + 2, wy - 1, Math.max(zBar, zSillOut), PAL.trim);
  fillBox(g, wx - halfW - 2, wy, Math.min(zWall, zFace2), wx - halfW - 1, wy + height, Math.max(zWall, zFace2), PAL.granite);
  fillBox(g, wx + halfW + 1, wy, Math.min(zWall, zFace2), wx + halfW + 2, wy + height, Math.max(zWall, zFace2), PAL.granite);
  // Copper drip hood
  fillBox(g, wx - halfW - 3, wy + height + 2, Math.min(zWall + dirZ, zHoodTip), wx + halfW + 3, wy + height + 3, Math.max(zWall + dirZ, zHoodTip), PAL.copper, MAT_METAL);
  // Forged-iron bars
  for (let bx = wx - halfW + 2; bx <= wx + halfW - 2; bx += 3) {
    fillBox(g, bx, wy, zBar, bx, wy + height - 1, zBar, PAL.iron, MAT_METAL);
  }
  fillBox(g, wx - halfW, wy + Math.floor(height * 0.5), zBar, wx + halfW, wy + Math.floor(height * 0.5), zBar, PAL.iron, MAT_METAL);

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.5,
    gz: zBar + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 + 0.4) * VS), r4((height - 0.4) * VS)],
    tint: 0xc9ecf5,
  });
}

function carveVaultWindowX(g, xWall, wy, wz, dirX, halfD, height, PAL, panes) {
  const xIn = dirX > 0 ? xWall - 6 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 6;
  const xBar = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;
  const xHoodTip = xWall + dirX * 4;

  clearBox(g, xIn, wy, wz - halfD, xOut, wy + height - 1, wz + halfD);
  fillBox(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 2, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 2, PAL.trim);
  fillBox(g, Math.min(xBar, xSillOut), wy - 2, wz - halfD - 2, Math.max(xBar, xSillOut), wy - 1, wz + halfD + 2, PAL.trim);
  fillBox(g, Math.min(xWall, xFace2), wy, wz - halfD - 2, Math.max(xWall, xFace2), wy + height, wz - halfD - 1, PAL.granite);
  fillBox(g, Math.min(xWall, xFace2), wy, wz + halfD + 1, Math.max(xWall, xFace2), wy + height, wz + halfD + 2, PAL.granite);
  fillBox(g, Math.min(xWall + dirX, xHoodTip), wy + height + 2, wz - halfD - 3, Math.max(xWall + dirX, xHoodTip), wy + height + 3, wz + halfD + 3, PAL.copper, MAT_METAL);
  for (let bz = wz - halfD + 2; bz <= wz + halfD - 2; bz += 3) {
    fillBox(g, xBar, wy, bz, xBar, wy + height - 1, bz, PAL.iron, MAT_METAL);
  }
  fillBox(g, xBar, wy + Math.floor(height * 0.5), wz - halfD, xBar, wy + Math.floor(height * 0.5), wz + halfD, PAL.iron, MAT_METAL);

  panes.push({
    gx: xBar + 0.5,
    gy: wy + height * 0.5,
    gz: wz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4((halfD * 2 + 0.4) * VS), r4((height - 0.4) * VS)],
    tint: 0xc9ecf5,
  });
}

function stampIronLantern(g, lx, ly, lz, ax, az, PAL) {
  fillBox(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), PAL.iron, MAT_METAL);
  fillBox(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, PAL.bronze, MAT_METAL);
  fillBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternCyan, MAT_LAMP);
  fillBox(g, lx, ly - 1, lz, lx, ly - 1, lz, PAL.iron, MAT_METAL);
}

function stampAssayBalanceCrest(g, cx, baseY, zWall, PAL) {
  fillBox(g, cx - 16, baseY, zWall + 1, cx + 16, baseY + 18, zWall + 2, PAL.granite);
  fillBox(g, cx - 17, baseY - 1, zWall + 1, cx + 17, baseY, zWall + 3, PAL.trim);
  fillBox(g, cx - 17, baseY + 19, zWall + 1, cx + 17, baseY + 20, zWall + 3, PAL.trim);
  fillBox(g, cx - 1, baseY + 2, zWall + 3, cx + 1, baseY + 15, zWall + 4, PAL.silverStone);
  fillBox(g, cx - 4, baseY + 2, zWall + 3, cx + 4, baseY + 3, zWall + 4, PAL.silverStone);
  fillBox(g, cx, baseY + 16, zWall + 4, cx, baseY + 17, zWall + 4, PAL.veinCyan, MAT_LAMP);
  fillBox(g, cx - 12, baseY + 13, zWall + 3, cx + 12, baseY + 14, zWall + 4, PAL.bronze, MAT_METAL);
  for (const s of [-1, 1]) {
    const px = cx + s * 10;
    fillBox(g, px, baseY + 7, zWall + 3, px, baseY + 12, zWall + 3, PAL.iron, MAT_METAL);
    fillBox(g, px - 3, baseY + 5, zWall + 3, px + 3, baseY + 6, zWall + 4, PAL.silverStone);
    fillBox(g, px - 2, baseY + 7, zWall + 4, px + 2, baseY + 7, zWall + 4, PAL.veinCyan, MAT_LAMP);
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL = createPalette();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const wallT = 6;

  /* ==========================================================================
   * 1. Solid Grounded Granite-Basalt Foundation Plinth & South Arrival Stairs
   * ======================================================================== */
  fillBox(g, a - 5, 0, c - 5, b + 5, GRADE, d + 5, PAL.plinth);
  fillBox(g, mid - 24, 0, c - 14, mid + 24, GRADE, c - 5, PAL.plinth);
  // Front South Treasury Arrival Stairs (6 even-aligned broad steps, rise=2, run=4, z = 154 -> 131)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const sz1 = d + 26 - s * 4;
    fillBox(g, mid - 26, 0, d + 1, mid + 26, syTop, sz1, s % 2 === 0 ? PAL.granite : PAL.plinth);
  }

  /* ==========================================================================
   * 2. Heavy 6-Cell Thick Basalt Treasury Shell, Floor Slabs & Partition Wall
   * ======================================================================== */
  fillBox(g, a, FLOOR1_Y + 1, c, b, PLATE, d, PAL.basalt);
  clearBox(g, a + wallT, FLOOR1_Y + 1, c + wallT, b - wallT, PLATE - 1, d - wallT);

  // 1F stone paving & 2F reinforced granite vault deck
  fillBox(g, a + wallT, FLOOR1_Y, c + wallT, b - wallT, FLOOR1_Y, d - wallT, PAL.floor1);
  fillBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y, d - wallT, PAL.floor2);

  // 1F Interior Treasury Partition Wall (x = 46..b-6, z = 78..82, clearing west stair bay x = 28..45)
  fillBox(g, 46, FLOOR1_Y + 1, 78, b - wallT, FLOOR2_Y - 3, 82, PAL.granite);
  clearBox(g, mid - 20, FLOOR1_Y + 1, 77, mid + 20, FLOOR1_Y + 40, 83);
  fillBox(g, mid - 21, FLOOR1_Y + 1, 78, mid - 20, FLOOR1_Y + 40, 82, PAL.iron, MAT_METAL);
  fillBox(g, mid + 20, FLOOR1_Y + 1, 78, mid + 21, FLOOR1_Y + 40, 82, PAL.iron, MAT_METAL);
  fillBox(g, mid - 21, FLOOR1_Y + 40, 78, mid + 21, FLOOR1_Y + 42, 82, PAL.iron, MAT_METAL);

  /* ==========================================================================
   * 3. Continuous Even-Aligned 2-Flight L-Shaped Granite Staircase (LOD0 & LOD1)
   *    Flight 1 (14 steps): x = 28..43 (w=16), z = 108 -> 53, y = 14..40
   *    NW Mid-Landing: x = 28..45, z = 31..52, y = 40
   *    Flight 2 (10 steps): z = 31..46 (w=16), x = 46 -> 85, y = 42..60
   * ======================================================================== */
  clearBox(g, 28, FLOOR2_Y - 2, 31, 45, PLATE - 3, 108);
  clearBox(g, 45, FLOOR2_Y - 2, 31, 85, PLATE - 3, 46);

  // Flight 1 (14 steps ascending North along West wall: y = 14..40)
  for (let s = 0; s < 14; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..40
    const sz1 = 108 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 28, FLOOR1_Y, sz0, 43, syTop - 1, sz1, PAL.granite);
    fillBox(g, 28, syTop, sz0, 43, syTop, sz1, PAL.treadStone);
  }
  // NW Mid-Landing (y = 40, grounded solidly to FLOOR1_Y)
  fillBox(g, 28, FLOOR1_Y, 31, 45, 39, 52, PAL.granite);
  fillBox(g, 28, 40, 31, 45, 40, 52, PAL.treadStone);

  // Flight 2 (10 steps turning East along North wall: y = 42..60 = FLOOR2_Y)
  for (let s = 0; s < 10; s += 1) {
    const syTop = 40 + (s + 1) * 2; // 42..60
    const sx0 = 46 + s * 4;
    const sx1 = sx0 + 3;
    fillBox(g, sx0, FLOOR1_Y, 31, sx1, syTop - 1, 46, PAL.granite);
    fillBox(g, sx0, syTop, 31, sx1, syTop, 46, PAL.treadStone);
  }

  // Enforce generous headroom >= 44 voxels above every tread & mid-landing
  for (let s = 0; s < 14; s += 1) {
    const sy = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 108 - s * 4;
    clearBox(g, 28, sy + 1, sz1 - 3, 43, Math.min(PLATE - 3, sy + 46), sz1);
  }
  for (let s = 0; s < 10; s += 1) {
    const sy = 40 + (s + 1) * 2;
    const sx0 = 46 + s * 4;
    clearBox(g, sx0, sy + 1, 31, sx0 + 3, Math.min(PLATE - 3, sy + 46), 46);
  }
  clearBox(g, 28, 41, 31, 45, PLATE - 3, 52);

  // 2F protective iron-and-bronze stairwell balustrade strictly OUTSIDE cutout
  fillBox(g, 46, FLOOR2_Y + 12, 47, 47, FLOOR2_Y + 14, 109, PAL.bronze, MAT_METAL);
  fillBox(g, 28, FLOOR2_Y + 12, 109, 47, FLOOR2_Y + 14, 110, PAL.bronze, MAT_METAL);
  fillBox(g, 46, FLOOR2_Y + 12, 47, 85, FLOOR2_Y + 14, 48, PAL.bronze, MAT_METAL);
  for (let bz = 49; bz <= 107; bz += 10) {
    fillBox(g, 46, FLOOR2_Y + 1, bz, 47, FLOOR2_Y + 12, bz + 1, PAL.iron, MAT_METAL);
  }
  for (let bx = 50; bx <= 84; bx += 8) {
    fillBox(g, bx, FLOOR2_Y + 1, 47, bx + 1, FLOOR2_Y + 12, 48, PAL.iron, MAT_METAL);
  }

  /* ==========================================================================
   * 4. Perimeter Socle, Copper Belt Courses, Buttresses & Veinsilver Inlays
   * ======================================================================== */
  // Exterior battered socle (only on outer faces, never clearing interior stairs)
  fillBox(g, a - 2, FLOOR1_Y + 1, c - 2, b + 2, FLOOR1_Y + 10, c - 1, PAL.plinth);
  fillBox(g, a - 2, FLOOR1_Y + 1, d + 1, b + 2, FLOOR1_Y + 10, d + 2, PAL.plinth);
  fillBox(g, a - 2, FLOOR1_Y + 1, c - 2, a - 1, FLOOR1_Y + 10, d + 2, PAL.plinth);
  fillBox(g, b + 1, FLOOR1_Y + 1, c - 2, b + 2, FLOOR1_Y + 10, d + 2, PAL.plinth);

  fillBox(g, a - 3, FLOOR1_Y + 11, c - 3, b + 3, FLOOR1_Y + 12, c - 1, PAL.trim);
  fillBox(g, a - 3, FLOOR1_Y + 11, d + 1, b + 3, FLOOR1_Y + 12, d + 3, PAL.trim);
  fillBox(g, a - 3, FLOOR1_Y + 11, c - 3, a - 1, FLOOR1_Y + 12, d + 3, PAL.trim);
  fillBox(g, b + 1, FLOOR1_Y + 11, c - 3, b + 3, FLOOR1_Y + 12, d + 3, PAL.trim);

  // Exterior copper belt course & upper cornice (only on outer faces, preserving 2F slab & stairs)
  fillBox(g, a - 3, FLOOR2_Y - 2, c - 3, b + 3, FLOOR2_Y, c, PAL.copper, MAT_METAL);
  fillBox(g, a - 3, FLOOR2_Y - 2, d, b + 3, FLOOR2_Y, d + 3, PAL.copper, MAT_METAL);
  fillBox(g, a - 3, FLOOR2_Y - 2, c - 3, a, FLOOR2_Y, d + 3, PAL.copper, MAT_METAL);
  fillBox(g, b, FLOOR2_Y - 2, c - 3, b + 3, FLOOR2_Y, d + 3, PAL.copper, MAT_METAL);

  fillBox(g, a - 3, PLATE - 4, c - 3, b + 3, PLATE - 2, c, PAL.trim);
  fillBox(g, a - 3, PLATE - 4, d, b + 3, PLATE - 2, d + 3, PAL.trim);
  fillBox(g, a - 3, PLATE - 4, c - 3, a, PLATE - 2, d + 3, PAL.trim);
  fillBox(g, b, PLATE - 4, c - 3, b + 3, PLATE - 2, d + 3, PAL.trim);

  for (const bx of [a + 2, 62, 126, b - 2]) {
    stampBlastButtressZ(g, bx, d, 1, PLATE, PAL, bx === 62 || bx === 126);
  }
  for (const bx of [a + 2, 56, 86, 114, b - 2]) {
    stampBlastButtressZ(g, bx, c, -1, PLATE, PAL, bx === 56 || bx === 114);
  }
  for (const bz of [c + 2, 50, 76, 102, d - 2]) {
    stampBlastButtressX(g, a, bz, -1, PLATE, PAL, bz === 50 || bz === 102);
    stampBlastButtressX(g, b, bz, 1, PLATE, PAL, bz === 50 || bz === 102);
  }

  /* ==========================================================================
   * 5. Front Cast-Iron Vault Arch Portal, Balance-Scale Crest & Windows
   * ======================================================================== */
  const portalHalfW = 22;
  const portalSpring = FLOOR1_Y + 34;
  clearBox(g, mid - portalHalfW, FLOOR1_Y + 1, d - 7, mid + portalHalfW, FLOOR1_Y + 42, d + 7);
  fillBox(g, mid - portalHalfW - 4, FLOOR1_Y + 1, d - 1, mid - portalHalfW - 1, portalSpring, d + 4, PAL.granite);
  fillBox(g, mid + portalHalfW + 1, FLOOR1_Y + 1, d - 1, mid + portalHalfW + 4, portalSpring, d + 4, PAL.granite);
  fillBox(g, mid - portalHalfW - 4, FLOOR1_Y + 43, d - 1, mid + portalHalfW + 4, FLOOR1_Y + 46, d + 5, PAL.trim);
  fillBox(g, mid - 3, FLOOR1_Y + 43, d + 1, mid + 3, FLOOR1_Y + 48, d + 6, PAL.silverStone);
  // ArchitecturalRelief: stepped vault piers & radial granite-veinsilver arch ring
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  for (const bx of [a + 2, 62, 126, b - 2]) {
    steppedPier(frontFace, { center: bx, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 3, stone: PAL.granite, trim: PAL.trim });
  }
  for (const bx of [a + 2, 56, 114, b - 2]) {
    steppedPier(rearFace, { center: bx, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 3, stone: PAL.granite, trim: PAL.trim });
  }
  archRing(frontFace, {
    center: mid,
    spring: portalSpring,
    radius: portalHalfW,
    thickness: 4,
    depth: 4,
    stone: PAL.trim,
    joint: PAL.rawPlinth,
    key: PAL.silverStone,
  });

  // Swung-open armored cast-iron vault doors, lanterns & guild banners
  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? mid - portalHalfW - 2 : mid + portalHalfW;
    const dx1 = s < 0 ? mid - portalHalfW : mid + portalHalfW + 2;
    fillBox(g, dx0, FLOOR1_Y + 1, d + 2, dx1, portalSpring - 2, d + 12, PAL.iron, MAT_METAL);
    for (const hy of [FLOOR1_Y + 10, FLOOR1_Y + 22, FLOOR1_Y + 30]) {
      fillBox(g, dx0, hy, d + 2, dx1, hy + 1, d + 12, PAL.bronze, MAT_METAL);
    }
    stampIronLantern(g, mid + s * (portalHalfW + 8), FLOOR1_Y + 34, d + 5, mid + s * (portalHalfW + 8), d, PAL);
    clothRaw.push({
      gx: mid + s * (portalHalfW + 13),
      gy: FLOOR1_Y + 44,
      gz: d + 4.4,
      rot: [0, 0, 0],
      size: [0.58, 1.45],
      tint: PAL.bannerBlue,
      amp: 0.055,
    });
  }

  stampAssayBalanceCrest(g, mid, FLOOR2_Y + 8, d, PAL);

  // Front, Side & Rear Iron-Barred Fortified Vault Windows (26 glassPanes)
  for (const wx of [42, 146]) {
    carveVaultWindowZ(g, wx, FLOOR1_Y + 20, d, 1, 6, 18, PAL, panes);
    carveVaultWindowZ(g, wx, FLOOR2_Y + 12, d, 1, 6, 18, PAL, panes);
  }
  for (const wz of [37, 63, 89, 114]) {
    carveVaultWindowX(g, a, FLOOR1_Y + 20, wz, -1, 5, 18, PAL, panes);
    carveVaultWindowX(g, a, FLOOR2_Y + 12, wz, -1, 5, 18, PAL, panes);
    carveVaultWindowX(g, b, FLOOR1_Y + 20, wz, 1, 5, 18, PAL, panes);
    carveVaultWindowX(g, b, FLOOR2_Y + 12, wz, 1, 5, 18, PAL, panes);
  }
  clothRaw.push(
    { gx: a - 5.2, gy: FLOOR2_Y + 18, gz: 76, rot: [0, -Math.PI * 0.5, 0], size: [0.55, 1.35], tint: PAL.bannerBlue, amp: 0.05 },
    { gx: b + 5.2, gy: FLOOR2_Y + 18, gz: 76, rot: [0, Math.PI * 0.5, 0], size: [0.55, 1.35], tint: PAL.bannerBlue, amp: 0.05 },
  );

  for (const wx of [39, 71, 100]) {
    carveVaultWindowZ(g, wx, FLOOR1_Y + 20, c, -1, 5, 18, PAL, panes);
    carveVaultWindowZ(g, wx, FLOOR2_Y + 12, c, -1, 5, 18, PAL, panes);
  }
  // Rear iron mine-cart spur rails & armored ore delivery hatch
  fillBox(g, mid - 8, FLOOR1_Y + 1, c - 13, mid - 7, FLOOR1_Y + 1, c, PAL.iron, MAT_METAL);
  fillBox(g, mid + 7, FLOOR1_Y + 1, c - 13, mid + 8, FLOOR1_Y + 1, c, PAL.iron, MAT_METAL);
  for (let tz = c - 12; tz <= c - 2; tz += 3) {
    fillBox(g, mid - 10, FLOOR1_Y, tz, mid + 10, FLOOR1_Y, tz, PAL.ironLight, MAT_METAL);
  }
  fillBox(g, mid - 11, FLOOR1_Y + 1, c - 2, mid + 11, FLOOR1_Y + 18, c - 1, PAL.iron, MAT_METAL);
  fillBox(g, mid - 12, FLOOR1_Y + 18, c - 3, mid + 12, FLOOR1_Y + 20, c - 1, PAL.trim);

  /* ==========================================================================
   * 6. Copper-Ribbed Barrel-Vault Roof & Stepped Octagonal Assay Dome
   * ======================================================================== */
  const cz = (c + d) * 0.5;
  const halfD = (d - c) * 0.5;
  const rise = 26;
  const over = 5;
  const vaultY = (z) => {
    const v = Math.min(1, Math.abs(z - cz) / Math.max(1, halfD));
    return PLATE + 2 + Math.round(rise * Math.sqrt(Math.max(0, 1 - v * v * 0.92)));
  };

  for (let z = c; z <= d; z += 1) {
    const h = vaultY(z);
    fillBox(g, a, PLATE, z, a + 5, h - 1, z, PAL.basalt);
    fillBox(g, b - 5, PLATE, z, b, h - 1, z, PAL.basalt);
  }
  for (let z = c - over; z <= d + over; z += 1) {
    const h = vaultY(z);
    const low = Math.min(h - 2, vaultY(z - 1), vaultY(z + 1));
    fillBox(g, a - over, low, z, b + over, h, z, PAL.copper, MAT_METAL);
    for (let rx = a; rx <= b; rx += 16) {
      fillBox(g, rx, low, z, rx, h + 1, z, PAL.copperDark, MAT_METAL);
    }
  }
  const ridgeY = vaultY(cz);
  fillBox(g, a - over, ridgeY + 1, Math.round(cz) - 1, b + over, ridgeY + 3, Math.round(cz) + 1, PAL.bronze, MAT_METAL);

  // Central Stepped Octagonal Verdigris-Copper Assay Dome
  const czi = Math.round(cz);
  const drumBase = ridgeY - 2;
  const drumTop = ridgeY + 10;
  for (let y = drumBase; y <= drumTop; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= 13 && oct >= 10) {
          const dc = y === drumTop ? PAL.trim : PAL.granite; g.set(mid + dx, y, czi + dz, typeof dc === 'function' ? dc(mid + dx, y, czi + dz) : dc);
        }
      }
    }
  }
  for (let dy = 1; dy <= 12; dy += 1) {
    const rad = Math.max(1, Math.round(13 * Math.cos((dy / 12) * Math.PI * 0.48)));
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rad && oct >= Math.max(0, rad - 2)) {
          g.set(mid + dx, drumTop + dy, czi + dz, PAL.copper(mid + dx, drumTop + dy, czi + dz), MAT_METAL);
        }
      }
    }
  }
  fillBox(g, mid - 1, drumTop + 12, czi - 1, mid + 1, drumTop + 17, czi + 1, PAL.bronze, MAT_METAL);

  /* ==========================================================================
   * 7. East-Rear Cupellation Assay Furnace Chimney with Unobstructed Flue
   * ======================================================================== */
  const chCx = 138;
  const chZ0 = c - 8;
  const chZ1 = c + 8;
  fillBox(g, chCx - 10, 0, chZ0, chCx + 10, FLOOR2_Y + 4, chZ1, PAL.hearthBrick);
  fillBox(g, chCx - 11, FLOOR1_Y + 11, chZ0 - 1, chCx + 11, FLOOR1_Y + 13, chZ0, PAL.trim);
  fillBox(g, chCx - 11, FLOOR2_Y - 1, chZ0 - 1, chCx + 11, FLOOR2_Y + 1, chZ0, PAL.copper, MAT_METAL);
  fillBox(g, chCx - 8, FLOOR2_Y + 5, chZ0 + 2, chCx + 8, 150, chZ1 - 2, PAL.granite);
  fillBox(g, chCx - 10, 147, chZ0, chCx + 10, 150, chZ1, PAL.trim);
  for (const sx of [chCx - 8, chCx + 6]) {
    for (const sz of [chZ0 + 2, chZ1 - 4]) {
      fillBox(g, sx, 151, sz, sx + 2, 154, sz + 2, PAL.granite);
    }
  }
  fillBox(g, chCx - 9, 155, chZ0 + 1, chCx + 9, 156, chZ1 - 1, PAL.copper, MAT_METAL);

  // 1F Cupellation Furnace Firebox & Hollow Vertical Through-Flue
  clearBox(g, chCx - 6, FLOOR1_Y + 3, chZ0 + 5, chCx + 6, FLOOR1_Y + 20, chZ1 + 1);
  fillBox(g, chCx - 6, FLOOR1_Y + 3, chZ0 + 4, chCx + 6, FLOOR1_Y + 20, chZ0 + 5, PAL.soot);
  fillBox(g, chCx - 5, FLOOR1_Y + 2, chZ0 + 6, chCx + 5, FLOOR1_Y + 3, chZ1 - 2, PAL.furnaceGlow, MAT_LAMP);
  clearBox(g, chCx - 3, FLOOR1_Y + 18, chZ0 + 6, chCx + 3, 154, chZ1 - 6);

  /* ==========================================================================
   * 8. Final Portal Clearance, Ground Pruning & Exact Bounds Alignment
   * ======================================================================== */
  clearBox(g, mid - portalHalfW, FLOOR1_Y + 1, d - 6, mid + portalHalfW, FLOOR1_Y + 42, d + 2);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amp,
        phase: r3(idx * 0.77),
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,10.25,9.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.822,0,-1.949],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.822,0,0],"yaw":0,"sizeM":[0.99,2.9333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.822,2.7333,0],"yaw":0,"sizeM":[0.99,2.9333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.949],"yaw":0,"sizeM":[3.27,2.9333,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,2.7333,-1.949],"yaw":0,"sizeM":[3.27,2.9333,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.7333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.7333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.822,"z":0,"hx":1.953,"hz":3.4625,"floorY":0,"ceiling":2.5533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.973,"z":-1.6027,"hx":1.802,"hz":1.8598,"floorY":0,"ceiling":2.5533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.973,"z":1.8797,"hx":1.802,"hz":1.5828,"floorY":0,"ceiling":2.5533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.822,"z":0,"hx":1.953,"hz":3.4625,"floorY":2.7333,"ceiling":2.5533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.973,"z":0,"hx":1.802,"hz":3.4625,"floorY":2.7333,"ceiling":2.5533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-1.822,"z":0,"hx":1.953,"hz":3.4625,"floorY":5.4666,"ceiling":2.5533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":1.973,"z":0,"hx":1.802,"hz":3.4625,"floorY":5.4666,"ceiling":2.5533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6502,0,-1.6027],[0.8918,0,-1.6027]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.973,0,-0.4868],[1.973,0,0.93]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6502,2.7333,0],[0.8918,2.7333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.6502,5.4666,0],[0.8918,5.4666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.822,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.973,0,-1.6027]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.973,0,1.8797]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.822,2.7333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.973,2.7333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-1.822,5.4666,0]},{"id":"target_f2_garret_store","kind":"room","at":[1.973,5.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,2.7333,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,2.7333,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-1.949,"hx":3.775,"hz":1.5135,"floorY":0,"ceiling":2.5533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.0485,"z":1.5335,"hx":1.7265,"hz":1.929,"floorY":0,"ceiling":2.5533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.7465,"z":1.5335,"hx":2.0285,"hz":1.929,"floorY":0,"ceiling":2.5533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-1.949,"hx":3.775,"hz":1.5135,"floorY":2.7333,"ceiling":2.5533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.5335,"hx":3.775,"hz":1.929,"floorY":2.7333,"ceiling":2.5533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":0,"z":-1.949,"hx":3.775,"hz":1.5135,"floorY":5.4666,"ceiling":2.5533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":0,"z":1.5335,"hx":3.775,"hz":1.929,"floorY":5.4666,"ceiling":2.5533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.0485,0,-1.0409],[-2.0485,0,0.3761]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.0126,0,1.5335],[0.5294,0,1.5335]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,2.7333,-1.0409],[0,2.7333,0.3761]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[0,5.4666,-1.0409],[0,5.4666,0.3761]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-1.949]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.0485,0,1.5335]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.7465,0,1.5335]},{"id":"target_f1_landing_hall","kind":"room","at":[0,2.7333,-1.949]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,2.7333,1.5335]},{"id":"target_f2_study_loft","kind":"room","at":[0,5.4666,-1.949]},{"id":"target_f2_garret_store","kind":"room","at":[0,5.4666,1.5335]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2813},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8719,"y":0.9,"z":0.1562},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8719,"y":0.9,"z":-0.5438},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8719,"y":0.9,"z":0.1562},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0172,"y":0,"z":-0.1156},"yaw":3.1416},"contactLocal":{"position":{"x":1.0172,"y":0,"z":-0.8156},"yaw":3.1416},"exitLocal":{"position":{"x":1.0172,"y":0,"z":-0.1156},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3813]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8719,0.9,-0.5438]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0172,0,-0.8156],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
