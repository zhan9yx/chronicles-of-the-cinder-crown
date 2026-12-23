/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_thickwall_supply_armory.js
 * Phase 4 Wave P4A08 - c9_cap_fg_thickwall_supply_armory (霜门厚壁远征军需库, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft Frostgate fortress-armory at 1/16m lattice (`groundOffsetY === 0`):
 * - Solid grounded stepped dark-basalt foundation skirt (y = 0..12) with even-aligned stone
 *   approach steps at Front (+Z) and Rear (-Z) pass-through double-door cargo portals.
 * - Heavy battered corner bastions with forged-iron armor straps, staggered stepped basalt
 *   buttresses, jettied mid-story timber-and-stone belt course with corbel brackets, and
 *   double-iron-bound masonry bands across all four elevations.
 * - Independent Right-Flank (+X) raised supply-cart unloading dock with dual stepped access
 *   ramps, sloped snow-capped slate canopy on braced timber posts, side cargo doorway with
 *   interior steps, and a 2F projecting heavy timber hoist crane jib with iron chain & cargo hook.
 * - Continuous, even-aligned 2-flight L-shaped stone-and-timber staircase (`rise=2, run=4`,
 *   16 voxels wide, 26.6 deg slope, 18 + 6 = 24 steps) ascending North along the West wall
 *   (`x = 34..49`, `z = 127 -> 56`) to a spacious NW mid-landing (`y = 48`) and turning East
 *   along the North wall (`z = 34..49`, `x = 50 -> 73`) to 2F (`FLOOR2_Y = 60`), clearing all
 *   portals and colonnade piers with >= 44 voxels of headroom at both LOD0 and LOD1.
 * - Steep snow-capped slate gable roof with frost-trim stone verge coping, raised ridge
 *   ventilation clerestory skylight monitor, recessed iron-barred arrow-slits & arched clerestory
 *   windows (`glassPanes`), storm lanterns (`emissive_lamp`), and Frostgate expedition banners
 *   (`clothParts`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_fg_thickwall_supply_armory';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 224;
const DIM_Y = 186;
const DIM_Z = 204;

const PLAN_A = 26;
const PLAN_B = 166;
const PLAN_C = 28;
const PLAN_D = 156;
const PLAN_MID = 96;
const PLAN_MID_Z = 92;

const GRADE = 12; // 0.75m grounded basalt plinth (minY === 0)
const FLOOR1_Y = 12; // 0.75m 1F supply dispatch hall
const FLOOR2_Y = 60; // 3.75m 2F dry armor & archery loft (48 voxels = 24 even steps of rise=2)
const PLATE_Y = 114; // 7.125m roof wall plate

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
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_cargo_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(48 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 24, x1: PLAN_MID + 24, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 42, z0: PLAN_D - 6, z1: PLAN_D + 2 }),
    }),
    Object.freeze({
      id: 'rear_cargo_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(40 * VS),
      clearHeightMeters: r3(40 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 20, x1: PLAN_MID + 20, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 40, z0: PLAN_C - 2, z1: PLAN_C + 6 }),
    }),
    Object.freeze({
      id: 'right_dock_cargo_door',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_B - 6, x1: PLAN_B + 2, y0: FLOOR1_Y + 9, y1: FLOOR1_Y + 41, z0: PLAN_MID_Z - 14, z1: PLAN_MID_Z + 14 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'frostgate_supply_dispatch_hall_1f',
      name: '一楼军需调度大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'frostgate_dry_armor_archery_loft_2f',
      name: '二楼轻甲弓箭干库',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE_Y * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'armory_west_lshape_staircase',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({ x0: 34, x1: 73, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 127 }),
      direction: 'north_then_east',
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name: '远征军需库',
  nameEn: 'Thick-Wall Expedition Supply Armory',
  capitalKey: 'frostgate',
  category: 'building',
  stories: 2,
  walkable: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  voxelSizeMeters: VS,
  tags: Object.freeze(['armory', 'frostgate', 'fortress', 'supply', 'walkable']),
});

function createPalette() {
  return Object.freeze({
    basaltDeep: paint('ashlar', 0x262b33), // rough_stone
    basaltMid: paint('ashlar', 0x39404b), // dressed_stone
    basaltLight: paint('ashlar', 0x525b69), // dressed_stone
    frostTrim: paint('ashlar', 0x8491a1), // dressed_stone
    snowCap: paint('plaster', 0xdce6f0), // plaster_white
    slateRoof: paint('tile', 0x242d39), // slate_tile
    slateDark: paint('tile', 0x1a212b), // slate_tile
    timberDark: paint('timber', 0x3a281d), // timber_beam
    timberWarm: paint('timber', 0x5a3f2c), // timber_plank
    timberPlank: paint('timber', 0x6e4f38), // timber_plank
    timberLight: paint('timber', 0x866347), // timber_plank
    floorStone: paint('ashlar', 0x454c57), // flagstone
    ironDark: paint('metal', 0x252a32), // forged_metal
    ironSteel: paint('metal', 0x5b6675), // forged_metal
    bronzeBrass: paint('metal', 0xb68a3d), // brass
    crimsonTrim: paint('silk', 0x881f2b), // banner_cloth
    crimsonHex: 0x881f2b, // banner_cloth (numeric tint for clothParts)
    bannerBlue: 0x2f4b6e, // banner_cloth (numeric tint for clothParts)
    emberGlow: 0xffb347, // emissive_lamp
    crateWood: paint('timber', 0x7c5b3e), // timber_plank
  });
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        const cVal = typeof col === 'function' ? col(x, y, z) : col;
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

function stampArmoryWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, PAL, panes, arched = false) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zProj = zWall + dirZ * 3;
  const zMid = dirZ > 0 ? zWall - 2 : zWall + 2;

  clearBox(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  fillBox(g, cx - halfW - 3, yBase - 2, Math.min(zWall, zProj), cx + halfW + 3, yBase - 1, Math.max(zWall, zProj), PAL.frostTrim);
  fillBox(g, cx - halfW - 2, yBase, Math.min(zWall + dirZ, zProj), cx - halfW - 1, yBase + height, Math.max(zWall + dirZ, zProj), PAL.basaltLight);
  fillBox(g, cx + halfW + 1, yBase, Math.min(zWall + dirZ, zProj), cx + halfW + 2, yBase + height, Math.max(zWall + dirZ, zProj), PAL.basaltLight);

  if (arched) {
    fillBox(g, cx - halfW - 2, yBase + height, Math.min(zWall, zProj), cx + halfW + 2, yBase + height + 2, Math.max(zWall, zProj), PAL.frostTrim);
    fillBox(g, cx - 2, yBase + height + 2, Math.min(zWall, zProj), cx + 2, yBase + height + 4, Math.max(zWall, zProj), PAL.frostTrim);
  } else {
    fillBox(g, cx - halfW - 3, yBase + height, Math.min(zWall, zProj), cx + halfW + 3, yBase + height + 2, Math.max(zWall, zProj), PAL.basaltLight);
    fillBox(g, cx - halfW - 3, yBase + height + 3, Math.min(zWall + dirZ, zProj), cx + halfW + 3, yBase + height + 3, Math.max(zWall + dirZ, zProj), PAL.snowCap);
  }

  // Forged-iron security grille bars
  fillBox(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, PAL.ironDark, MAT_METAL);
  const barY1 = yBase + Math.floor(height * 0.35);
  const barY2 = yBase + Math.floor(height * 0.7);
  fillBox(g, cx - halfW, barY1, zMid, cx + halfW, barY1, zMid, PAL.ironSteel, MAT_METAL);
  fillBox(g, cx - halfW, barY2, zMid, cx + halfW, barY2, zMid, PAL.ironSteel, MAT_METAL);

  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + dirZ * 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(height * VS)],
    tint: 0xc4deec,
  });
}

function stampArmoryWindowX(g, cz, yBase, height, halfW, xWall, dirX, PAL, panes, arched = false) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xProj = xWall + dirX * 3;
  const xMid = dirX > 0 ? xWall - 2 : xWall + 2;

  clearBox(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 1, cz + halfW);
  fillBox(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 3, Math.max(xWall, xProj), yBase - 1, cz + halfW + 3, PAL.frostTrim);
  fillBox(g, Math.min(xWall + dirX, xProj), yBase, cz - halfW - 2, Math.max(xWall + dirX, xProj), yBase + height, cz - halfW - 1, PAL.basaltLight);
  fillBox(g, Math.min(xWall + dirX, xProj), yBase, cz + halfW + 1, Math.max(xWall + dirX, xProj), yBase + height, cz + halfW + 2, PAL.basaltLight);

  if (arched) {
    fillBox(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 2, Math.max(xWall, xProj), yBase + height + 2, cz + halfW + 2, PAL.frostTrim);
    fillBox(g, Math.min(xWall, xProj), yBase + height + 2, cz - 2, Math.max(xWall, xProj), yBase + height + 4, cz + 2, PAL.frostTrim);
  } else {
    fillBox(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 3, Math.max(xWall, xProj), yBase + height + 2, cz + halfW + 3, PAL.basaltLight);
    fillBox(g, Math.min(xWall + dirX, xProj), yBase + height + 3, cz - halfW - 3, Math.max(xWall + dirX, xProj), yBase + height + 3, cz + halfW + 3, PAL.snowCap);
  }

  fillBox(g, xMid, yBase, cz, xMid, yBase + height - 1, cz, PAL.ironDark, MAT_METAL);
  const barY1 = yBase + Math.floor(height * 0.35);
  const barY2 = yBase + Math.floor(height * 0.7);
  fillBox(g, xMid, barY1, cz - halfW, xMid, barY1, cz + halfW, PAL.ironSteel, MAT_METAL);
  fillBox(g, xMid, barY2, cz - halfW, xMid, barY2, cz + halfW, PAL.ironSteel, MAT_METAL);

  panes.push({
    gx: xMid + dirX * 0.5,
    gy: yBase + height * 0.5,
    gz: cz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(height * VS)],
    tint: 0xc4deec,
  });
}

function stampWallLanternZ(g, cx, yBase, zWall, dirZ, PAL) {
  const zArm = zWall + dirZ * 4;
  fillBox(g, cx - 1, yBase, Math.min(zWall, zArm), cx + 1, yBase + 1, Math.max(zWall, zArm), PAL.ironDark, MAT_METAL);
  fillBox(g, cx - 1, yBase + 2, zArm - 1, cx + 1, yBase + 5, zArm + 1, PAL.emberGlow, MAT_LAMP);
  fillBox(g, cx - 2, yBase + 6, zArm - 2, cx + 2, yBase + 7, zArm + 2, PAL.ironDark, MAT_METAL);
  fillBox(g, cx - 2, yBase + 1, zArm - 2, cx + 2, yBase + 1, zArm + 2, PAL.ironSteel, MAT_METAL);
}

function stampWallBannerZ(g, cx, yTop, zWall, dirZ, PAL, clothRaw, phase, tint) {
  const zArm = zWall + dirZ * 4;
  fillBox(g, cx - 1, yTop - 1, Math.min(zWall - dirZ, zArm), cx + 1, yTop + 1, Math.max(zWall - dirZ, zArm), PAL.ironDark, MAT_METAL);
  fillBox(g, cx - 6, yTop, zArm, cx + 6, yTop + 1, zArm, PAL.ironSteel, MAT_METAL);
  fillBox(g, cx - 7, yTop, zArm, cx - 7, yTop + 1, zArm, PAL.bronzeBrass, MAT_METAL);
  fillBox(g, cx + 7, yTop, zArm, cx + 7, yTop + 1, zArm, PAL.bronzeBrass, MAT_METAL);
  clothRaw.push({
    gx: cx + 0.5,
    gy: yTop - 13,
    gz: zArm + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(12 * VS), r4(24 * VS)],
    tint,
    phase,
  });
}

function stampWallBannerX(g, cz, yTop, xWall, dirX, PAL, clothRaw, phase, tint) {
  const xArm = xWall + dirX * 4;
  fillBox(g, Math.min(xWall - dirX, xArm), yTop - 1, cz - 1, Math.max(xWall - dirX, xArm), yTop + 1, cz + 1, PAL.ironDark, MAT_METAL);
  fillBox(g, xArm, yTop, cz - 6, xArm, yTop + 1, cz + 6, PAL.ironSteel, MAT_METAL);
  fillBox(g, xArm, yTop, cz - 7, xArm, yTop + 1, cz - 7, PAL.bronzeBrass, MAT_METAL);
  fillBox(g, xArm, yTop, cz + 7, xArm, yTop + 1, cz + 7, PAL.bronzeBrass, MAT_METAL);
  clothRaw.push({
    gx: xArm + dirX * 0.6,
    gy: yTop - 13,
    gz: cz + 0.5,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [r4(12 * VS), r4(24 * VS)],
    tint,
    phase,
  });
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
  const midZ = PLAN_MID_Z;
  const wallT = 6;

  /* ==========================================================================
   * 1. Solid Grounded Stepped Basalt Foundation Skirt & Cargo Approach Stairs
   * ======================================================================== */
  fillBox(g, a - 8, 0, c - 8, b + 8, 6, d + 8, PAL.basaltDeep);
  fillBox(g, a - 5, 7, c - 5, b + 5, GRADE, d + 5, PAL.basaltMid);
  fillBox(g, a - 6, GRADE - 1, c - 6, b + 6, GRADE, d + 6, PAL.frostTrim);
  // 1F stone-flagged floor
  fillBox(g, a + 5, FLOOR1_Y - 1, c + 5, b - 5, FLOOR1_Y, d - 5, PAL.floorStone);

  // Front (+Z) & Rear (-Z) 6 even-aligned stone approach steps (rise=2, run=4)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const fz1 = d + 28 - s * 4;
    fillBox(g, mid - 26, 0, d + 1, mid + 26, syTop, fz1, s % 2 === 0 ? PAL.floorStone : PAL.basaltLight);
    const rz0 = 4 + s * 4;
    fillBox(g, mid - 22, 0, rz0, mid + 22, syTop, c - 1, s % 2 === 0 ? PAL.floorStone : PAL.basaltLight);
  }

  /* ==========================================================================
   * 2. Thick-Wall 1F & 2F Armory Shell, Jettied Belt, Bastions & Buttresses
   * ======================================================================== */
  fillBox(g, a, FLOOR1_Y + 1, c, b, PLATE_Y, d, PAL.basaltMid);
  clearBox(g, a + wallT, FLOOR1_Y + 1, c + wallT, b - wallT, PLATE_Y - 1, d - wallT);

  // Exterior battered plinth molding
  fillBox(g, a - 3, FLOOR1_Y + 1, c - 3, b + 3, FLOOR1_Y + 8, d + 3, PAL.basaltDeep);
  clearBox(g, a, FLOOR1_Y + 1, c, b, FLOOR1_Y + 8, d);
  fillBox(g, a - 3, FLOOR1_Y + 9, c - 3, b + 3, FLOOR1_Y + 10, d + 3, PAL.frostTrim);
  clearBox(g, a, FLOOR1_Y + 9, c, b, FLOOR1_Y + 10, d);

  // Jettied mid-story heavy timber-and-stone belt course
  fillBox(g, a - 3, FLOOR2_Y - 3, c - 3, b + 3, FLOOR2_Y, d + 3, PAL.timberDark);
  fillBox(g, a - 4, FLOOR2_Y + 1, c - 4, b + 4, FLOOR2_Y + 2, d + 4, PAL.frostTrim);
  clearBox(g, a + wallT, FLOOR2_Y - 3, c + wallT, b - wallT, FLOOR2_Y + 2, d - wallT);

  // 2F dry timber plank floor slab (y = FLOOR2_Y-2 .. FLOOR2_Y)
  fillBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y - 1, d - wallT, PAL.timberWarm);
  fillBox(g, a + wallT, FLOOR2_Y, c + wallT, b - wallT, FLOOR2_Y, d - wallT, PAL.timberPlank);

  // Forged-iron horizontal wall-strap bands
  for (const sy of [FLOOR1_Y + 22, FLOOR2_Y - 7, FLOOR2_Y + 24, PLATE_Y - 8]) {
    fillBox(g, a - 1, sy, c - 1, b + 1, sy + 1, c - 1, PAL.ironDark, MAT_METAL);
    fillBox(g, a - 1, sy, d + 1, b + 1, sy + 1, d + 1, PAL.ironDark, MAT_METAL);
    fillBox(g, a - 1, sy, c - 1, a - 1, sy + 1, d + 1, PAL.ironDark, MAT_METAL);
    fillBox(g, b + 1, sy, c - 1, b + 1, sy + 1, d + 1, PAL.ironDark, MAT_METAL);
  }

  // Timber corbel brackets beneath 2F belt course
  for (let x = a + 8; x <= b - 8; x += 14) {
    fillBox(g, x - 1, FLOOR2_Y - 8, d + 1, x + 1, FLOOR2_Y - 4, d + 3, PAL.timberWarm);
    fillBox(g, x - 1, FLOOR2_Y - 8, c - 3, x + 1, FLOOR2_Y - 4, c - 1, PAL.timberWarm);
  }
  for (let z = c + 8; z <= d - 8; z += 14) {
    fillBox(g, a - 3, FLOOR2_Y - 8, z - 1, a - 1, FLOOR2_Y - 4, z + 1, PAL.timberWarm);
    fillBox(g, b + 1, FLOOR2_Y - 8, z - 1, b + 3, FLOOR2_Y - 4, z + 1, PAL.timberWarm);
  }

  // 4 Corner Fortified Bastions with iron armor straps
  for (const [cx, cz] of [[a, c], [a, d], [b, c], [b, d]]) {
    fillBox(g, cx - 5, 0, cz - 5, cx + 5, FLOOR2_Y + 2, cz + 5, PAL.basaltDeep);
    fillBox(g, cx - 4, FLOOR2_Y + 3, cz - 4, cx + 4, PLATE_Y + 2, cz + 4, PAL.basaltLight);
    fillBox(g, cx - 6, FLOOR1_Y + 10, cz - 6, cx + 6, FLOOR1_Y + 12, cz + 6, PAL.frostTrim);
    fillBox(g, cx - 5, FLOOR2_Y + 1, cz - 5, cx + 5, FLOOR2_Y + 3, cz + 5, PAL.frostTrim);
    fillBox(g, cx - 5, PLATE_Y - 1, cz - 5, cx + 5, PLATE_Y + 2, cz + 5, PAL.frostTrim);
    for (const yb of [FLOOR1_Y + 26, FLOOR2_Y + 18, FLOOR2_Y + 36]) {
      fillBox(g, cx - 5, yb, cz - 5, cx + 5, yb + 1, cz + 5, PAL.ironDark, MAT_METAL);
    }
  }

  // Staggered stepped buttresses on all 4 facades
  for (const bx of [a + 24, a + 44, b - 44, b - 24]) {
    fillBox(g, bx - 3, 0, d - 1, bx + 3, FLOOR2_Y - 2, d + 3, PAL.basaltDeep);
    fillBox(g, bx - 2, FLOOR2_Y + 3, d - 1, bx + 2, PLATE_Y - 4, d + 2, PAL.basaltLight);
    fillBox(g, bx - 3, 0, c - 3, bx + 3, FLOOR2_Y - 2, c + 1, PAL.basaltDeep);
    fillBox(g, bx - 2, FLOOR2_Y + 3, c - 2, bx + 2, PLATE_Y - 4, c + 1, PAL.basaltLight);
  }
  for (const bz of [c + 22, c + 45, midZ, d - 45, d - 22]) {
    fillBox(g, a - 3, 0, bz - 3, a + 1, FLOOR2_Y - 2, bz + 3, PAL.basaltDeep);
    fillBox(g, a - 2, FLOOR2_Y + 3, bz - 2, a + 1, PLATE_Y - 4, bz + 2, PAL.basaltLight);
  }
  for (const bz of [c + 20, c + 44, d - 44, d - 20]) {
    fillBox(g, b - 1, 0, bz - 3, b + 3, FLOOR2_Y - 2, bz + 3, PAL.basaltDeep);
    fillBox(g, b - 1, FLOOR2_Y + 3, bz - 2, b + 2, PLATE_Y - 4, bz + 2, PAL.basaltLight);
  }

  /* ==========================================================================
   * 3. Continuous Even-Aligned 2-Flight L-Shaped Staircase (LOD0 & LOD1)
   *    Flight 1 (18 steps): x = 34..49 (w=16), z = 127 -> 56, y = 14..48
   *    NW Mid-Landing: x = 34..49, z = 34..55, y = 48
   *    Flight 2 (6 steps): z = 34..49 (w=16), x = 50 -> 73, y = 50..60
   * ======================================================================== */
  clearBox(g, 34, FLOOR2_Y - 2, 34, 49, PLATE_Y - 3, 127);
  clearBox(g, 49, FLOOR2_Y - 2, 34, 73, PLATE_Y - 3, 49);

  // Flight 1 (18 steps ascending North along West wall: y = 14..48)
  for (let s = 0; s < 18; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..48
    const sz1 = 127 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 34, FLOOR1_Y, sz0, 49, syTop - 1, sz1, s % 2 === 0 ? PAL.basaltMid : PAL.basaltLight);
    fillBox(g, 34, syTop, sz0, 49, syTop, sz1, PAL.timberLight);
  }
  // NW Mid-Landing (y = 48, grounded solidly to FLOOR1_Y)
  fillBox(g, 34, FLOOR1_Y, 34, 49, 47, 55, PAL.basaltMid);
  fillBox(g, 34, 48, 34, 49, 48, 55, PAL.timberLight);

  // Flight 2 (6 steps turning East along North wall: y = 50..60 = FLOOR2_Y)
  for (let s = 0; s < 6; s += 1) {
    const syTop = 48 + (s + 1) * 2; // 50..60
    const sx0 = 50 + s * 4;
    const sx1 = sx0 + 3;
    fillBox(g, sx0, FLOOR1_Y, 34, sx1, syTop - 1, 49, s % 2 === 0 ? PAL.basaltMid : PAL.basaltLight);
    fillBox(g, sx0, syTop, 34, sx1, syTop, 49, PAL.timberLight);
  }

  // Enforce generous headroom >= 44 voxels above every tread & mid-landing
  for (let s = 0; s < 18; s += 1) {
    const sy = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 127 - s * 4;
    clearBox(g, 34, sy + 1, sz1 - 3, 49, Math.min(PLATE_Y - 3, sy + 46), sz1);
  }
  for (let s = 0; s < 6; s += 1) {
    const sy = 48 + (s + 1) * 2;
    const sx0 = 50 + s * 4;
    clearBox(g, sx0, sy + 1, 34, sx0 + 3, Math.min(PLATE_Y - 3, sy + 46), 49);
  }
  clearBox(g, 34, 49, 34, 49, PLATE_Y - 3, 55);

  // 2F stairwell protective timber balustrade strictly OUTSIDE cutout
  fillBox(g, 50, FLOOR2_Y + 12, 50, 51, FLOOR2_Y + 14, 128, PAL.timberWarm);
  fillBox(g, 34, FLOOR2_Y + 12, 128, 51, FLOOR2_Y + 14, 129, PAL.timberWarm);
  fillBox(g, 50, FLOOR2_Y + 12, 50, 73, FLOOR2_Y + 14, 51, PAL.timberWarm);
  for (let bz = 52; bz <= 126; bz += 10) {
    fillBox(g, 50, FLOOR2_Y + 1, bz, 51, FLOOR2_Y + 12, bz + 1, PAL.timberDark);
  }
  for (let bx = 54; bx <= 72; bx += 8) {
    fillBox(g, bx, FLOOR2_Y + 1, 50, bx + 1, FLOOR2_Y + 12, 51, PAL.timberDark);
  }

  // 1F structural basalt colonnade piers separating central dispatch nave from side bay
  for (const pz of [c + 34, midZ, d - 34]) {
    fillBox(g, mid + 28, FLOOR1_Y + 1, pz - 3, mid + 33, FLOOR2_Y - 3, pz + 3, PAL.basaltMid);
    fillBox(g, mid + 27, FLOOR2_Y - 6, pz - 4, mid + 34, FLOOR2_Y - 3, pz + 4, PAL.timberDark);
  }

  /* ==========================================================================
   * 4. Front & Rear Pass-Through Double-Door Cargo Portals + Windows & Banners
   * ======================================================================== */
  const doorHalf = 24;
  clearBox(g, mid - doorHalf, FLOOR1_Y + 1, d - 7, mid + doorHalf, FLOOR1_Y + 42, d + 5);
  fillBox(g, mid - doorHalf - 5, FLOOR1_Y + 1, d + 1, mid - doorHalf - 1, FLOOR1_Y + 34, d + 5, PAL.basaltLight);
  fillBox(g, mid + doorHalf + 1, FLOOR1_Y + 1, d + 1, mid + doorHalf + 5, FLOOR1_Y + 34, d + 5, PAL.basaltLight);
  fillBox(g, mid - doorHalf - 5, FLOOR1_Y + 43, d - 1, mid + doorHalf + 5, FLOOR1_Y + 46, d + 5, PAL.frostTrim);
  // Open double iron-studded timber cargo door leaves swung inward
  fillBox(g, mid - doorHalf, FLOOR1_Y + 1, d - 16, mid - doorHalf + 2, FLOOR1_Y + 40, d - 6, PAL.timberDark);
  fillBox(g, mid + doorHalf - 2, FLOOR1_Y + 1, d - 16, mid + doorHalf, FLOOR1_Y + 40, d - 6, PAL.timberDark);

  const rearHalf = 20;
  clearBox(g, mid - rearHalf, FLOOR1_Y + 1, c - 5, mid + rearHalf, FLOOR1_Y + 40, c + 7);
  fillBox(g, mid - rearHalf - 4, FLOOR1_Y + 1, c - 5, mid - rearHalf - 1, FLOOR1_Y + 32, c - 1, PAL.basaltLight);
  fillBox(g, mid + rearHalf + 1, FLOOR1_Y + 1, c - 5, mid + rearHalf + 4, FLOOR1_Y + 32, c - 1, PAL.basaltLight);
  fillBox(g, mid - rearHalf - 4, FLOOR1_Y + 41, c - 5, mid + rearHalf + 4, FLOOR1_Y + 44, c + 1, PAL.frostTrim);

  // ArchitecturalRelief portal piers & arch rings (flush within existing portal depth)
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  steppedPier(frontFace, {
    center: mid - doorHalf - 3,
    base: FLOOR1_Y + 1,
    spring: FLOOR1_Y + 34,
    half: 3,
    stone: PAL.basaltLight,
    trim: PAL.frostTrim,
  });
  steppedPier(frontFace, {
    center: mid + doorHalf + 3,
    base: FLOOR1_Y + 1,
    spring: FLOOR1_Y + 34,
    half: 3,
    stone: PAL.basaltLight,
    trim: PAL.frostTrim,
  });
  archRing(frontFace, {
    center: mid,
    spring: FLOOR1_Y + 20,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: PAL.basaltLight,
    joint: PAL.basaltDeep,
    key: PAL.frostTrim,
  });
  steppedPier(rearFace, {
    center: mid - rearHalf - 3,
    base: FLOOR1_Y + 1,
    spring: FLOOR1_Y + 32,
    half: 3,
    stone: PAL.basaltLight,
    trim: PAL.frostTrim,
  });
  steppedPier(rearFace, {
    center: mid + rearHalf + 3,
    base: FLOOR1_Y + 1,
    spring: FLOOR1_Y + 32,
    half: 3,
    stone: PAL.basaltLight,
    trim: PAL.frostTrim,
  });
  archRing(rearFace, {
    center: mid,
    spring: FLOOR1_Y + 21,
    radius: 19,
    thickness: 3,
    depth: 4,
    stone: PAL.basaltLight,
    joint: PAL.basaltDeep,
    key: PAL.frostTrim,
  });

  // Front (+Z) & Rear (-Z) windows
  for (const wx of [a + 14, a + 34, b - 34, b - 14]) {
    stampArmoryWindowZ(g, wx, FLOOR1_Y + 16, 24, 4, d, 1, PAL, panes, false);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 24, 5, d, 1, PAL, panes, true);
    stampArmoryWindowZ(g, wx, FLOOR1_Y + 16, 24, 4, c, -1, PAL, panes, false);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 24, 5, c, -1, PAL, panes, true);
  }
  for (const wx of [mid - 12, mid + 12]) {
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 26, 6, d, 1, PAL, panes, true);
    stampArmoryWindowZ(g, wx, FLOOR2_Y + 12, 26, 6, c, -1, PAL, panes, true);
  }
  // Central 2F Frostgate heraldic plaque on front facade
  fillBox(g, mid - 3, FLOOR2_Y + 4, d + 1, mid + 3, PLATE_Y - 2, d + 3, PAL.basaltLight);
  fillBox(g, mid - 2, FLOOR2_Y + 18, d + 4, mid + 2, FLOOR2_Y + 30, d + 4, PAL.crimsonTrim);
  fillBox(g, mid, FLOOR2_Y + 19, d + 5, mid, FLOOR2_Y + 29, d + 5, PAL.bronzeBrass, MAT_METAL);
  fillBox(g, mid - 2, FLOOR2_Y + 24, d + 5, mid + 2, FLOOR2_Y + 24, d + 5, PAL.bronzeBrass, MAT_METAL);

  // Left (-X) & Right (+X) windows
  for (const wz of [c + 12, c + 34, c + 56, d - 56, d - 34, d - 12]) {
    stampArmoryWindowX(g, wz, FLOOR1_Y + 16, 24, 4, a, -1, PAL, panes, false);
    stampArmoryWindowX(g, wz, FLOOR2_Y + 12, 24, 5, a, -1, PAL, panes, true);
  }
  for (const wz of [c + 11, c + 32, d - 32, d - 11]) {
    stampArmoryWindowX(g, wz, FLOOR1_Y + 16, 24, 4, b, 1, PAL, panes, false);
    stampArmoryWindowX(g, wz, FLOOR2_Y + 12, 24, 5, b, 1, PAL, panes, true);
  }

  // Storm lanterns & Frostgate expedition banners
  stampWallLanternZ(g, mid - doorHalf - 6, FLOOR1_Y + 28, d, 1, PAL);
  stampWallLanternZ(g, mid + doorHalf + 6, FLOOR1_Y + 28, d, 1, PAL);
  stampWallLanternZ(g, mid - rearHalf - 5, FLOOR1_Y + 26, c, -1, PAL);
  stampWallLanternZ(g, mid + rearHalf + 5, FLOOR1_Y + 26, c, -1, PAL);

  stampWallBannerZ(g, a + 24, FLOOR2_Y + 40, d + 1, 1, PAL, clothRaw, 0.2, PAL.crimsonHex);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 40, d + 1, 1, PAL, clothRaw, 1.4, PAL.crimsonHex);
  stampWallBannerZ(g, a + 24, FLOOR2_Y + 40, c - 1, -1, PAL, clothRaw, 2.3, PAL.bannerBlue);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 40, c - 1, -1, PAL, clothRaw, 3.1, PAL.bannerBlue);
  stampWallBannerX(g, midZ, FLOOR2_Y + 40, a - 1, -1, PAL, clothRaw, 0.9, PAL.crimsonHex);
  stampWallBannerX(g, c + 44, FLOOR2_Y + 40, b + 1, 1, PAL, clothRaw, 2.0, PAL.bannerBlue);

  /* ==========================================================================
   * 5. Right-Flank (+X) Supply-Cart Unloading Dock, Snow Canopy & Hoist Crane
   * ======================================================================== */
  const dockX0 = b + 1;
  const dockX1 = b + 36;
  const dockZ0 = c + 24;
  const dockZ1 = d - 24;
  const dockTopY = FLOOR1_Y + 8; // 20

  fillBox(g, dockX0, 0, dockZ0 - 2, dockX1 + 2, 6, dockZ1 + 2, PAL.basaltDeep);
  fillBox(g, dockX0, 7, dockZ0, dockX1, dockTopY - 1, dockZ1, PAL.basaltMid);
  fillBox(g, dockX0, dockTopY, dockZ0, dockX1, dockTopY, dockZ1, PAL.floorStone);
  fillBox(g, dockX1, dockTopY - 2, dockZ0, dockX1 + 1, dockTopY + 1, dockZ1, PAL.timberDark);
  for (const bz of [dockZ0 + 6, midZ, dockZ1 - 6]) {
    fillBox(g, dockX1 - 2, dockTopY + 1, bz - 1, dockX1, dockTopY + 6, bz + 1, PAL.ironDark, MAT_METAL);
  }
  // Dual even-aligned stepped stone access ramps at front & rear of dock
  for (let s = 0; s < 4; s += 1) {
    const ry = FLOOR1_Y + (4 - s) * 2;
    fillBox(g, dockX0 + 4, 0, dockZ1 + 1 + s * 4, dockX1 - 6, ry, dockZ1 + 4 + s * 4, PAL.basaltMid);
    fillBox(g, dockX0 + 4, 0, dockZ0 - 4 - s * 4, dockX1 - 6, ry, dockZ0 - 1 - s * 4, PAL.basaltMid);
  }
  // Side cargo doorway & interior stone steps down to 1F floor
  clearBox(g, b - 6, dockTopY + 1, midZ - 14, b + 3, FLOOR1_Y + 41, midZ + 14);
  for (let s = 0; s < 4; s += 1) {
    fillBox(g, b - 18 + s * 4, FLOOR1_Y + 1, midZ - 13, b - 6, FLOOR1_Y + (s + 1) * 2, midZ + 13, PAL.floorStone);
  }

  // Snow-shedding sloped canopy on 4 braced posts
  for (const pz of [dockZ0 + 4, midZ - 18, midZ + 18, dockZ1 - 4]) {
    fillBox(g, dockX1 - 5, dockTopY + 1, pz - 2, dockX1 - 1, dockTopY + 7, pz + 2, PAL.basaltLight);
    fillBox(g, dockX1 - 4, dockTopY + 8, pz - 1, dockX1 - 2, FLOOR1_Y + 44, pz + 1, PAL.timberDark);
    fillBox(g, dockX1 - 5, dockTopY + 8, pz - 2, dockX1 - 1, dockTopY + 9, pz + 2, PAL.ironDark, MAT_METAL);
  }
  fillBox(g, dockX1 - 5, FLOOR1_Y + 43, dockZ0 + 2, dockX1 - 1, FLOOR1_Y + 46, dockZ1 - 2, PAL.timberDark);
  for (let dx = 0; dx <= 40; dx += 1) {
    const ry = Math.round(FLOOR2_Y + 9 - dx * 0.42);
    fillBox(g, dockX0 + dx, ry - 1, dockZ0 - 2, dockX0 + dx, ry, dockZ1 + 2, PAL.timberDark);
    fillBox(g, dockX0 + dx, ry + 1, dockZ0 - 2, dockX0 + dx, ry + 2, dockZ1 + 2, PAL.slateRoof);
    if (dx % 4 < 3) fillBox(g, dockX0 + dx, ry + 3, dockZ0 - 1, dockX0 + dx, ry + 3, dockZ1 + 1, PAL.snowCap);
  }

  // 2F Right-Flank Loading Hatch & Projecting Heavy Timber Hoist Crane Jib
  fillBox(g, b - 1, FLOOR2_Y + 4, midZ - 12, b + 1, FLOOR2_Y + 34, midZ + 12, PAL.timberWarm);
  fillBox(g, b + 1, FLOOR2_Y + 34, midZ - 13, b + 3, FLOOR2_Y + 36, midZ + 13, PAL.frostTrim);
  const jibY = FLOOR2_Y + 38; // 98
  const jibTipX = b + 48; // 214
  fillBox(g, b - 6, jibY, midZ - 2, jibTipX, jibY + 4, midZ + 2, PAL.timberDark);
  fillBox(g, b + 1, jibY - 1, midZ - 3, b + 6, jibY + 5, midZ + 3, PAL.ironDark, MAT_METAL);
  fillBox(g, jibTipX - 6, jibY - 1, midZ - 3, jibTipX, jibY + 5, midZ + 3, PAL.ironDark, MAT_METAL);
  for (let s = 0; s <= 24; s += 1) {
    fillBox(g, b + 1 + s, jibY - 24 + s, midZ - 2, b + 3 + s, jibY - 22 + s, midZ + 2, PAL.timberWarm);
  }
  const hookX = jibTipX - 4;
  fillBox(g, hookX - 2, jibY - 6, midZ - 2, hookX + 2, jibY - 1, midZ + 2, PAL.ironDark, MAT_METAL);
  fillBox(g, hookX - 1, jibY - 5, midZ - 3, hookX + 1, jibY - 2, midZ + 3, PAL.bronzeBrass, MAT_METAL);
  fillBox(g, hookX, jibY - 34, midZ, hookX + 1, jibY - 6, midZ + 1, PAL.ironSteel, MAT_METAL);
  fillBox(g, hookX - 3, jibY - 36, midZ - 2, hookX + 4, jibY - 34, midZ + 2, PAL.ironDark, MAT_METAL);
  fillBox(g, hookX - 2, jibY - 40, midZ - 1, hookX + 2, jibY - 39, midZ + 1, PAL.ironSteel, MAT_METAL);

  /* ==========================================================================
   * 6. Steep Snow-Capped Slate Gable Roof & Ridge Ventilation Clerestory Monitor
   * ======================================================================== */
  fillBox(g, a - 6, PLATE_Y - 1, c - 6, b + 6, PLATE_Y + 1, d + 6, PAL.timberDark);
  const roofHalfZ = Math.floor((d - c) / 2) + 7; // 71
  const roofPitch = 0.6;
  const ridgeY = PLATE_Y + Math.round(roofHalfZ * roofPitch); // 157

  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zS = midZ + dz;
    const zN = midZ - dz;
    fillBox(g, a - 6, ry - 2, zS, b + 6, ry, zS, PAL.slateRoof);
    fillBox(g, a - 6, ry - 2, zN, b + 6, ry, zN, PAL.slateRoof);
    if (dz % 5 !== 4 && dz > 10) {
      fillBox(g, a - 5, ry + 1, zS, b + 5, ry + 1, zS, PAL.snowCap);
      fillBox(g, a - 5, ry + 1, zN, b + 5, ry + 1, zN, PAL.snowCap);
    }
    if (dz <= roofHalfZ - 5) {
      fillBox(g, a, PLATE_Y, zN, a + 5, ry - 2, zN, PAL.basaltMid);
      fillBox(g, a, PLATE_Y, zS, a + 5, ry - 2, zS, PAL.basaltMid);
      fillBox(g, b - 5, PLATE_Y, zN, b, ry - 2, zN, PAL.basaltMid);
      fillBox(g, b - 5, PLATE_Y, zS, b, ry - 2, zS, PAL.basaltMid);
    }
  }
  fillBox(g, a - 6, ridgeY, midZ - 2, b + 6, ridgeY + 3, midZ + 2, PAL.ironDark, MAT_METAL);

  // Raised Roof Ventilation Clerestory Skylight Monitor
  const monX0 = a + 34;
  const monX1 = b - 34;
  const monZ0 = midZ - 11;
  const monZ1 = midZ + 11;
  const monBaseY = ridgeY - 6;
  const monTopY = ridgeY + 12;

  fillBox(g, monX0, monBaseY, monZ0, monX1, monTopY, monZ0 + 2, PAL.timberDark);
  fillBox(g, monX0, monBaseY, monZ1 - 2, monX1, monTopY, monZ1, PAL.timberDark);
  fillBox(g, monX0, monBaseY, monZ0, monX0 + 3, monTopY, monZ1, PAL.basaltLight);
  fillBox(g, monX1 - 3, monBaseY, monZ0, monX1, monTopY, monZ1, PAL.basaltLight);
  clearBox(g, monX0 + 4, monBaseY, monZ0 + 3, monX1 - 4, monTopY - 1, monZ1 - 3);

  for (let mx = monX0 + 10; mx <= monX1 - 10; mx += 16) {
    clearBox(g, mx - 4, monBaseY + 6, monZ1 - 3, mx + 4, monTopY - 3, monZ1 + 1);
    clearBox(g, mx - 4, monBaseY + 6, monZ0 - 1, mx + 4, monTopY - 3, monZ0 + 3);
    panes.push(
      { gx: mx + 0.5, gy: monBaseY + 10.5, gz: monZ1 - 0.5, rot: [0, 0, 0], size: [r4(9 * VS), r4(9 * VS)], tint: 0xd0e8f4 },
      { gx: mx + 0.5, gy: monBaseY + 10.5, gz: monZ0 + 0.5, rot: [0, Math.PI, 0], size: [r4(9 * VS), r4(9 * VS)], tint: 0xd0e8f4 },
    );
  }
  for (let dz = 0; dz <= 13; dz += 1) {
    const my = monTopY + Math.round((13 - dz) * 0.6);
    fillBox(g, monX0 - 3, my - 1, midZ + dz, monX1 + 3, my, midZ + dz, PAL.slateDark);
    fillBox(g, monX0 - 3, my - 1, midZ - dz, monX1 + 3, my, midZ - dz, PAL.slateDark);
    if (dz > 2) {
      fillBox(g, monX0 - 2, my + 1, midZ + dz, monX1 + 2, my + 1, midZ + dz, PAL.snowCap);
      fillBox(g, monX0 - 2, my + 1, midZ - dz, monX1 + 2, my + 1, midZ - dz, PAL.snowCap);
    }
  }
  fillBox(g, monX0 - 2, monTopY + 8, midZ - 1, monX1 + 2, monTopY + 10, midZ + 1, PAL.ironDark, MAT_METAL);

  /* ==========================================================================
   * 7. Final Portal Clearance, Ground Pruning & Exact Bounds Alignment
   * ======================================================================== */
  clearBox(g, mid - doorHalf, FLOOR1_Y + 1, d - 6, mid + doorHalf, FLOOR1_Y + 40, d + 2);
  clearBox(g, mid - rearHalf, FLOOR1_Y + 1, c - 2, mid + rearHalf, FLOOR1_Y + 38, c + 6);
  clearBox(g, b - 6, dockTopY + 1, midZ - 14, b + 2, FLOOR1_Y + 40, midZ + 14);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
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
    clothRaw.map((cp) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: cp.phase,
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,11.25,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.452,0,-2.579],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.579],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.6555,"z":-2.1203,"hx":2.432,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.6555,"z":2.4873,"hx":2.432,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.452,"z":0,"hx":2.6355,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8707,0,-2.1203],[1.1963,0,-2.1203]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.6555,0,-0.6399],[2.6555,0,1.2271]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8707,4.2,0],[1.1963,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.6555,0,-2.1203]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.6555,0,2.4873]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.452,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.6555,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.579,"hx":5.0875,"hz":2.0085,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.7573,"z":2.0285,"hx":2.3303,"hz":2.559,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.3503,"z":2.0285,"hx":2.7373,"hz":2.559,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.579,"hx":5.0875,"hz":2.0085,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.0285,"hx":5.0875,"hz":2.559,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.7573,0,-1.3739],[-2.7573,0,0.4931]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.3591,0,2.0285],[0.7079,0,2.0285]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.3739],[0,4.2,0.4931]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.579]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.7573,0,2.0285]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.3503,0,2.0285]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.579]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.0285]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1081,"y":0.9,"z":0.0212},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1081,"y":0.9,"z":-0.6788},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1081,"y":0.9,"z":0.0212},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2928,"y":0,"z":-0.3181},"yaw":3.1416},"contactLocal":{"position":{"x":1.2928,"y":0,"z":-1.0181},"yaw":3.1416},"exitLocal":{"position":{"x":1.2928,"y":0,"z":-0.3181},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1081,0.9,-0.6788]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2928,0,-1.0181],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
