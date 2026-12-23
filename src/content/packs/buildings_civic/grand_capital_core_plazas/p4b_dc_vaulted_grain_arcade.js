/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_dc_vaulted_grain_arcade.js
 * Phase 4 Wave P4A07 - c9_cap_dc_vaulted_grain_arcade (晨冠穹顶谷物拱廊, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft 2-story capital market hall at 1/16m lattice (`groundOffsetY === 0`):
 * - Solid grounded sandstone plinth (y = 0..12) with 6 even-aligned South plaza steps and 6
 *   even-aligned North loading steps (`rise=2, run=4`).
 * - Front Plaza Arcade (+Z): triple vaulted stone trading arches (`x = 52, 103, 154`) with gilded
 *   wheat-sheaf keystone medallions, gold-and-cream striped market awnings, 2F cantilevered
 *   grain-weighing timber gallery with projecting scale beam & hanging brass pan, 4 front merchant
 *   banners, and wall-bracketed arcade lanterns (`emissive_lamp`).
 * - Rear Service Yard (-Z): tall grain-wagon loading archway, 2F projecting sack-hoist pulley beam
 *   with iron chain, stepped buttresses, iron-barred ventilation windows, rain downspouts, and 2
 *   rear merchant banners (`clothParts = 6`).
 * - Continuous, even-aligned 2-flight L-shaped solid oak staircase (`rise=2, run=4`, 16 voxels
 *   wide, 26.6 deg slope, 14 + 10 = 24 steps) ascending North along the East wall (`x = 160..175`)
 *   to a spacious NE mid-landing (`y = 40`) and turning West along the North wall (`z = 31..46`)
 *   to 2F (`FLOOR2_Y = 60`), clearing all 4 interior piers and all 4 portals with >= 44 voxels of
 *   headroom at both LOD0 and LOD1.
 * - Dual-slope warm terracotta tiled gable roof with gilded brass ridge crest, 4 skylight dormers,
 *   side arched 1F & timber-louvered 2F windows, and 24 recessed `glassPanes`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_dc_vaulted_grain_arcade';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 206;
const DIM_Y = 160;
const DIM_Z = 164;

const PLAN_A = 24;
const PLAN_B = 182;
const PLAN_C = 24;
const PLAN_D = 126;
const PLAN_MID = 103;

const GRADE = 12; // 0.75m grounded stone plinth (minY === 0)
const FLOOR1_Y = 12; // 0.75m 1F trading arcade floor
const FLOOR2_Y = 60; // 3.75m 2F dry-grain loft floor (48 voxels = 24 even steps of rise=2)
const PLATE = 108; // 6.75m eave wall plate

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
      id: 'front_center_trading_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 15, x1: PLAN_MID + 15, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: PLAN_D - 6, z1: PLAN_D + 2 }),
    }),
    Object.freeze({
      id: 'front_west_trading_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 39, x1: 65, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: PLAN_D - 6, z1: PLAN_D + 2 }),
    }),
    Object.freeze({
      id: 'front_east_trading_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 141, x1: 167, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: PLAN_D - 6, z1: PLAN_D + 2 }),
    }),
    Object.freeze({
      id: 'rear_wagon_loading_arch',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_MID - 14, x1: PLAN_MID + 14, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: PLAN_C - 2, z1: PLAN_C + 6 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grain_trading_arcade',
      name: '开放式谷物交易拱廊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'dry_grain_loft_gallery',
      name: '通风干粮储存与账房回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 6, x1: PLAN_B - 6, y0: FLOOR2_Y + 1, y1: PLATE - 2, z0: PLAN_C + 6, z1: PLAN_D - 6 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'arcade_oak_staircase_lshape',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({ x0: 118, x1: 175, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 31, z1: 104 }),
      direction: 'north_then_west',
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name: '晨冠穹顶谷物拱廊',
  shortName: 'vaulted_grain_arcade',
  category: 'building',
  stories: 2,
  walkable: true,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  tags: Object.freeze(['arcade', 'market', 'grain', 'dawn_crown', 'walkable']),
});

function createPalette() {
  return Object.freeze({
    // semantic: ashlar (warm Dawn-Crown sandstone arcade walls)
    wall: paint('ashlar', 0xb8a68c),
    // semantic: ashlar (shaded sandstone recesses)
    wallShade: paint('ashlar', 0xa29076),
    // semantic: stone (grounded sandstone plinth)
    plinth: paint('ashlar', 0x6b6052),
    // semantic: stone (deep foundation base stone)
    plinthDark: paint('ashlar', 0x544b3f),
    // semantic: ashlar (carved limestone quoins & arch voussoirs)
    quoin: paint('ashlar', 0xd4c3a7),
    // semantic: stone (mortar joint accent)
    quoinJoint: paint('ashlar', 0x7d7160),
    // semantic: timber (structural oak beams & gallery posts)
    oak: paint('timber', 0x755134),
    // semantic: timber (dark seasoned oak braces & balustrades)
    darkOak: paint('timber', 0x4d331f),
    // semantic: timber (loft oak floorboards)
    plank: paint('timber', 0x8c6645),
    // semantic: timber (light oak stair treads)
    plankLight: paint('timber', 0xa37b56),
    // semantic: tile (warm terracotta arcade roof tiles)
    roof: paint('tile', 0xa34b34),
    // semantic: tile (shaded terracotta ridge & dormer tiles)
    roofDark: paint('tile', 0x883b27),
    // semantic: tile (sunlit terracotta roof courses)
    roofLight: paint('tile', 0xb95c43),
    // semantic: forged_metal (wrought-iron hoist & window grilles)
    iron: paint('metal', 0x3a3f45),
    // semantic: brass (gilded wheat-sheaf keystones & ridge crest)
    brass: paint('metal', 0xcfa54a),
    // semantic: fabric (gold striped market awning)
    awningGold: paint('silk', 0xc98a2e),
    // semantic: fabric (cream striped market awning)
    awningCream: paint('silk', 0xefe3c8),
    bannerCrimson: 0x993028,
    bannerGold: 0xc2872b,
    // semantic: emissive_rune (warm arcade lantern glow)
    lampAmber: 0xffd785,
    // semantic: fabric (burlap grain sacks)
    grainSack: paint('thatch', 0xc8b288),
    grainSackDark: paint('thatch', 0xa89268),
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

function drawStrut(g, x0, y0, z0, x1, y1, z1, col, rad = 1, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, x - rad, y - rad, z - rad, x + rad, y + rad, z + rad, col, mat);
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

function addBracketLantern(g, wx, wy, wz, dirX, dirZ, PAL) {
  // Solid iron wall plate & cantilevered bracket (d = 0..5)
  fillBox(
    g,
    wx - (dirZ ? 1 : 0),
    wy + 1,
    wz - (dirX ? 1 : 0),
    wx + (dirZ ? 1 : 0),
    wy + 5,
    wz + (dirX ? 1 : 0),
    PAL.iron,
    MAT_METAL,
  );
  for (let d = 0; d <= 5; d += 1) {
    fillBox(g, wx + dirX * d, wy + 4, wz + dirZ * d, wx + dirX * d, wy + 4, wz + dirZ * d, PAL.iron, MAT_METAL);
  }
  const lx = wx + dirX * 5;
  const lz = wz + dirZ * 5;
  fillBox(g, lx - 1, wy + 3, lz - 1, lx + 1, wy + 4, lz + 1, PAL.iron, MAT_METAL);
  fillBox(g, lx - 1, wy, lz - 1, lx + 1, wy + 2, lz + 1, PAL.lampAmber, MAT_LAMP);
  fillBox(g, lx - 1, wy - 1, lz - 1, lx + 1, wy - 1, lz + 1, PAL.iron, MAT_METAL);
}

function carveVaultedArchZ(g, cx, y0, wallZ, halfW, h, PAL) {
  const z0 = wallZ - 6;
  const z1 = wallZ + 2;
  const springY = y0 + h - halfW * 0.45;
  for (let x = cx - halfW; x <= cx + halfW; x += 1) {
    const dx = (x - cx) / Math.max(halfW, 1);
    const archTop = Math.round(springY + Math.sqrt(Math.max(0, 1 - dx * dx)) * (halfW * 0.45));
    clearBox(g, x, y0, z0, x, archTop, z1);
    fillBox(g, x, archTop + 1, wallZ - 1, x, archTop + 4, wallZ + 2, (x & 2) === 0 ? PAL.quoin : PAL.quoinJoint);
  }
  // Gilded wheat-sheaf keystone medallion
  fillBox(g, cx - 2, y0 + h + 1, wallZ - 1, cx + 2, y0 + h + 6, wallZ + 3, PAL.brass, MAT_METAL);
}

function cutWindowZ(g, cx, y0, wallZ, outDir, halfU, h, PAL, rawPanes, opts = {}) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ + 5;
  const y1 = y0 + h - 1;
  clearBox(g, cx - halfU, y0, zIn, cx + halfU, y1, zOut);
  fillBox(g, cx - halfU - 2, y0 - 2, wallZ - 1, cx + halfU + 2, y0 - 1, wallZ + outDir * 2, PAL.quoin);
  fillBox(g, cx - halfU - 2, y1 + 1, wallZ - 1, cx + halfU + 2, y1 + 3, wallZ + outDir * 2, PAL.quoin);
  fillBox(g, cx - halfU - 2, y0, wallZ - 1, cx - halfU - 1, y1, wallZ + outDir, PAL.quoin);
  fillBox(g, cx + halfU + 1, y0, wallZ - 1, cx + halfU + 2, y1, wallZ + outDir, PAL.quoin);
  const midZ = Math.round((zIn + zOut) * 0.5);
  fillBox(g, cx, y0, midZ, cx, y1, midZ, PAL.darkOak);
  fillBox(g, cx - halfU, Math.round((y0 + y1) * 0.5), midZ, cx + halfU, Math.round((y0 + y1) * 0.5), midZ, PAL.darkOak);
  if (opts.barred) {
    for (let bx = cx - halfU + 3; bx <= cx + halfU - 3; bx += 4) {
      fillBox(g, bx, y0, wallZ, bx, y1, wallZ, PAL.iron, MAT_METAL);
    }
  }
  if (opts.arched) {
    fillBox(g, cx - halfU - 1, y1 + 3, wallZ - 1, cx + halfU + 1, y1 + 4, wallZ + outDir * 2, PAL.quoin);
    fillBox(g, cx - 1, y1 + 2, wallZ - 1, cx + 1, y1 + 5, wallZ + outDir * 2, PAL.brass, MAT_METAL);
  }
  rawPanes.push({
    gx: cx + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: midZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfU * 2 + 1) * VS), r4(h * VS)],
    tint: 0x9fc2d0,
  });
}

function cutWindowX(g, wallX, y0, cz, outDir, halfU, h, PAL, rawPanes, opts = {}) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX + 5;
  const y1 = y0 + h - 1;
  clearBox(g, xIn, y0, cz - halfU, xOut, y1, cz + halfU);
  fillBox(g, wallX - 1, y0 - 2, cz - halfU - 2, wallX + outDir * 2, y0 - 1, cz + halfU + 2, PAL.quoin);
  fillBox(g, wallX - 1, y1 + 1, cz - halfU - 2, wallX + outDir * 2, y1 + 3, cz + halfU + 2, PAL.quoin);
  fillBox(g, wallX - 1, y0, cz - halfU - 2, wallX + outDir, y1, cz - halfU - 1, PAL.quoin);
  fillBox(g, wallX - 1, y0, cz + halfU + 1, wallX + outDir, y1, cz + halfU + 2, PAL.quoin);
  const midX = Math.round((xIn + xOut) * 0.5);
  fillBox(g, midX, y0, cz, midX, y1, cz, PAL.darkOak);
  fillBox(g, midX, Math.round((y0 + y1) * 0.5), cz - halfU, midX, Math.round((y0 + y1) * 0.5), cz + halfU, PAL.darkOak);
  if (opts.louvered) {
    for (let ly = y1 - 5; ly <= y1 - 1; ly += 2) {
      fillBox(g, wallX, ly, cz - halfU, wallX, ly, cz + halfU, PAL.darkOak);
    }
  }
  if (opts.arched) {
    fillBox(g, wallX - 1, y1 + 3, cz - halfU - 1, wallX + outDir * 2, y1 + 4, cz + halfU + 1, PAL.quoin);
    fillBox(g, wallX - 1, y1 + 2, cz - 1, wallX + outDir * 2, y1 + 5, cz + 1, PAL.brass, MAT_METAL);
  }
  rawPanes.push({
    gx: midX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: cz + 0.5,
    rot: outDir > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [r4((halfU * 2 + 1) * VS), r4(h * VS)],
    tint: 0x9fc2d0,
  });
}

function buildStripedAwning(g, x0, x1, zWall, outSign, yTop, PAL) {
  const depth = 10;
  for (let d = 1; d <= depth; d += 1) {
    const z = zWall + outSign * d;
    const y = yTop - Math.floor(d * 0.55);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0 ? PAL.awningGold : PAL.awningCream;
      g.set(x, y, z, stripe);
      g.set(x, y + 1, z, stripe);
      if (d === depth && ((x - x0) % 4 === 1 || (x - x0) % 4 === 2)) {
        g.set(x, y - 1, z, stripe);
      }
    }
  }
  for (const sx of [x0 + 2, x1 - 2]) {
    drawStrut(g, sx, yTop - 9, zWall, sx, yTop - 4, zWall + outSign * (depth - 1), PAL.iron, 0, MAT_METAL);
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL = createPalette();
  const rawPanes = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const wallT = 6;

  /* ==========================================================================
   * 1. Grounded Sandstone Foundation Plinth & Plaza Approach Stairs
   * ======================================================================== */
  fillBox(g, a - 2, 0, c - 2, b + 2, GRADE, d + 2, PAL.plinth);
  fillBox(g, a - 3, 0, c - 3, b + 3, 3, d + 3, PAL.plinthDark);
  // 1F stone arcade floor
  fillBox(g, a + wallT, FLOOR1_Y - 1, c + wallT, b - wallT, FLOOR1_Y, d - wallT, PAL.quoin);

  // Front South Plaza Stairs (6 even-aligned broad steps, rise=2, run=4, z = 152 -> 129)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2; // 2..12
    const sz1 = d + 26 - s * 4;
    fillBox(g, 34, 0, d + 1, 172, syTop, sz1, s % 2 === 0 ? PAL.quoin : PAL.wall);
  }
  // Rear North Service Apron & 6 even-aligned loading steps (z = 0 -> 23)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const sz0 = s * 4;
    fillBox(g, mid - 18, 0, sz0, mid + 18, syTop, c - 1, s % 2 === 0 ? PAL.plinth : PAL.quoin);
  }

  /* ==========================================================================
   * 2. Main 2-Story Sandstone Masonry Shell, Stringcourses & Interior Piers
   * ======================================================================== */
  fillBox(g, a, FLOOR1_Y + 1, c, b, PLATE, d, PAL.wall);
  clearBox(g, a + wallT, FLOOR1_Y + 1, c + wallT, b - wallT, PLATE - 1, d - wallT);

  // Projecting stone stringcourses & corbelled eave cornices on all 4 facades
  for (const by of [FLOOR1_Y, FLOOR2_Y - 2, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    fillBox(g, a - proj, by, c - proj, b + proj, by + 2, d + proj, PAL.quoin);
    clearBox(g, a + wallT, by, c + wallT, b - wallT, by + 2, d - wallT);
  }

  // 2F oak plank floor slab (y = FLOOR2_Y-2 .. FLOOR2_Y)
  fillBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y - 1, d - wallT, PAL.oak);
  fillBox(g, a + wallT, FLOOR2_Y, c + wallT, b - wallT, FLOOR2_Y, d - wallT, PAL.plank);

  // 4 Interior stone & dark-oak structural columns + longitudinal summer beams
  for (const cx of [76, 130]) {
    for (const cz of [54, 96]) {
      fillBox(g, cx - 2, FLOOR1_Y + 1, cz - 2, cx + 2, PLATE - 1, cz + 2, PAL.quoin);
      fillBox(g, cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, FLOOR1_Y + 4, cz + 3, PAL.plinth);
    }
    fillBox(g, cx - 2, FLOOR2_Y - 4, c + wallT, cx + 2, FLOOR2_Y - 3, d - wallT, PAL.darkOak);
  }

  /* ==========================================================================
   * 3. Continuous Even-Aligned 2-Flight L-Shaped Oak Staircase (LOD0 & LOD1)
   *    Flight 1 (14 steps): x = 160..175 (w=16), z = 104 -> 49, y = 14..40
   *    NE Mid-Landing: x = 158..176, z = 31..48, y = 40
   *    Flight 2 (10 steps): z = 31..46 (w=16), x = 157 -> 118, y = 42..60
   * ======================================================================== */
  clearBox(g, 160, FLOOR2_Y - 2, 31, 176, PLATE - 3, 104);
  clearBox(g, 118, FLOOR2_Y - 2, 31, 160, PLATE - 3, 48);

  // Flight 1 (14 steps ascending North along East wall: y = 14..40)
  for (let s = 0; s < 14; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..40
    const sz1 = 104 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 160, FLOOR1_Y, sz0, 175, syTop - 1, sz1, PAL.oak);
    fillBox(g, 160, syTop, sz0, 175, syTop, sz1, PAL.plankLight);
  }
  // NE Mid-Landing (y = 40, grounded solidly to FLOOR1_Y)
  fillBox(g, 158, FLOOR1_Y, 31, 176, 39, 48, PAL.oak);
  fillBox(g, 158, 40, 31, 176, 40, 48, PAL.plankLight);

  // Flight 2 (10 steps turning West along North wall: y = 42..60 = FLOOR2_Y)
  for (let s = 0; s < 10; s += 1) {
    const syTop = 40 + (s + 1) * 2; // 42..60
    const sx1 = 157 - s * 4;
    const sx0 = sx1 - 3;
    fillBox(g, sx0, FLOOR1_Y, 31, sx1, syTop - 1, 46, PAL.oak);
    fillBox(g, sx0, syTop, 31, sx1, syTop, 46, PAL.plankLight);
  }

  // Guarantee generous headroom >= 44 voxels above every tread & mid-landing
  for (let s = 0; s < 14; s += 1) {
    const sy = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 104 - s * 4;
    clearBox(g, 160, sy + 1, sz1 - 3, 175, Math.min(PLATE - 3, sy + 46), sz1);
  }
  for (let s = 0; s < 10; s += 1) {
    const sy = 40 + (s + 1) * 2;
    const sx1 = 157 - s * 4;
    clearBox(g, sx1 - 3, sy + 1, 31, sx1, Math.min(PLATE - 3, sy + 46), 46);
  }
  clearBox(g, 158, 41, 31, 176, PLATE - 3, 48);

  // 2F protective dark-oak balustrade strictly OUTSIDE stairwell cutout
  fillBox(g, 158, FLOOR2_Y + 12, 49, 159, FLOOR2_Y + 14, 105, PAL.darkOak);
  fillBox(g, 158, FLOOR2_Y + 12, 104, 176, FLOOR2_Y + 14, 105, PAL.darkOak);
  fillBox(g, 118, FLOOR2_Y + 12, 47, 159, FLOOR2_Y + 14, 48, PAL.darkOak);
  for (let bz = 51; bz <= 103; bz += 8) {
    fillBox(g, 158, FLOOR2_Y + 1, bz, 159, FLOOR2_Y + 12, bz + 1, PAL.oak);
  }
  for (let bx = 120; bx <= 156; bx += 8) {
    fillBox(g, bx, FLOOR2_Y + 1, 47, bx + 1, FLOOR2_Y + 12, 48, PAL.oak);
  }

  /* ==========================================================================
   * 4. Front Plaza Arcade (+Z): Triple Vaulted Arches, Awnings & 2F Gallery
   * ======================================================================== */
  for (const px of [a + 4, 76, 130, b - 4]) {
    fillBox(g, px - 4, 0, d - 1, px + 4, FLOOR2_Y - 2, d + 3, PAL.quoin);
    fillBox(g, px - 3, FLOOR2_Y + 1, d - 1, px + 3, PLATE - 4, d + 2, PAL.quoin);
  }
  // ArchitecturalRelief stepped piers & sculpted arch rings on Front Plaza Arcade (+Z)
  const frontArcadeFrame = wallFrame(g, 'front', d);
  for (const px of [a + 4, 76, 130, b - 4]) {
    steppedPier(frontArcadeFrame, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 2,
      half: 4,
      stone: PAL.quoin,
      trim: PAL.plinth,
    });
  }
  // Triple vaulted stone trading arches (centers x = 52, 103, 154)
  carveVaultedArchZ(g, 52, FLOOR1_Y + 1, d, 13, 36, PAL);
  carveVaultedArchZ(g, mid, FLOOR1_Y + 1, d, 15, 36, PAL);
  carveVaultedArchZ(g, 154, FLOOR1_Y + 1, d, 13, 36, PAL);
  archRing(frontArcadeFrame, {
    center: mid,
    spring: FLOOR1_Y + 22,
    radius: 15,
    thickness: 3,
    depth: 2,
    stone: PAL.quoin,
    joint: PAL.quoinJoint,
    key: PAL.brass,
  });

  // Striped market awnings over left & right arcade bays
  buildStripedAwning(g, 34, 70, d, 1, FLOOR2_Y - 4, PAL);
  buildStripedAwning(g, 136, 172, d, 1, FLOOR2_Y - 4, PAL);

  // 2F Cantilevered Grain-Weighing Timber Gallery (x = 72..134, z = d+1..d+10)
  fillBox(g, 72, FLOOR2_Y - 1, d + 1, 134, FLOOR2_Y + 1, d + 10, PAL.oak);
  for (let bx = 76; bx <= 130; bx += 18) {
    fillBox(g, bx - 1, FLOOR2_Y - 6, d + 1, bx + 1, FLOOR2_Y - 2, d + 5, PAL.darkOak);
    fillBox(g, bx - 1, FLOOR2_Y - 3, d + 5, bx + 1, FLOOR2_Y - 2, d + 9, PAL.darkOak);
    fillBox(g, bx - 1, FLOOR2_Y + 2, d + 8, bx + 1, FLOOR2_Y + 34, d + 10, PAL.darkOak);
  }
  fillBox(g, 72, FLOOR2_Y + 11, d + 8, 134, FLOOR2_Y + 12, d + 10, PAL.oak);
  for (let rx = 74; rx <= 132; rx += 4) {
    fillBox(g, rx, FLOOR2_Y + 2, d + 9, rx, FLOOR2_Y + 10, d + 9, PAL.darkOak);
  }
  fillBox(g, 72, FLOOR2_Y + 33, d + 1, 134, FLOOR2_Y + 35, d + 10, PAL.oak);
  // Projecting grain-weighing scale beam & hanging brass pan (solidly anchored via chain)
  fillBox(g, mid - 1, FLOOR2_Y + 30, d + 10, mid + 1, FLOOR2_Y + 32, d + 16, PAL.darkOak);
  fillBox(g, mid, FLOOR2_Y + 27, d + 14, mid, FLOOR2_Y + 30, d + 15, PAL.iron, MAT_METAL);
  fillBox(g, mid - 5, FLOOR2_Y + 26, d + 14, mid + 5, FLOOR2_Y + 27, d + 15, PAL.brass, MAT_METAL);

  // Wall-bracketed front lanterns & 4 front banner poles
  addBracketLantern(g, 76, FLOOR1_Y + 30, d + 2, 0, 1, PAL);
  addBracketLantern(g, 130, FLOOR1_Y + 30, d + 2, 0, 1, PAL);
  for (const fx of [a + 4, 76, 130, b - 4]) {
    fillBox(g, fx - 1, PLATE - 10, d, fx + 1, PLATE - 9, d + 11, PAL.iron, MAT_METAL);
  }
  // Front 2F arched windows (3 glassPanes)
  for (const wx of [52, mid, 154]) {
    cutWindowZ(g, wx, FLOOR2_Y + 10, d, 1, 8, 18, PAL, rawPanes, { arched: true });
  }

  /* ==========================================================================
   * 5. Rear Service Yard (-Z): Wagon Loading Arch, Hoist Beam & Barred Windows
   * ======================================================================== */
  for (const px of [a + 4, 74, 132, b - 4]) {
    fillBox(g, px - 4, 0, c - 3, px + 4, FLOOR2_Y - 2, c + 1, PAL.quoin);
    fillBox(g, px - 3, FLOOR2_Y + 1, c - 2, px + 3, PLATE - 4, c + 1, PAL.quoin);
  }
  carveVaultedArchZ(g, mid, FLOOR1_Y + 1, c, 14, 36, PAL);

  // 2F Projecting Sack-Hoist Pulley Beam & Iron Chain
  fillBox(g, mid - 2, PLATE - 8, c - 13, mid + 2, PLATE - 4, c + 2, PAL.darkOak);
  drawStrut(g, mid, PLATE - 18, c - 1, mid, PLATE - 8, c - 10, PAL.darkOak, 1);
  fillBox(g, mid - 2, PLATE - 15, c - 12, mid + 2, PLATE - 9, c - 9, PAL.iron, MAT_METAL);
  fillBox(g, mid, FLOOR2_Y + 14, c - 10, mid, PLATE - 15, c - 10, PAL.iron, MAT_METAL);

  // Rear rain downspouts & 2 rear banner poles
  for (const dx of [a + 11, b - 11]) {
    fillBox(g, dx - 1, 0, c - 3, dx + 1, PLATE - 3, c - 1, PAL.iron, MAT_METAL);
    fillBox(g, dx - 2, PLATE - 6, c - 4, dx + 2, PLATE - 2, c - 1, PAL.iron, MAT_METAL);
  }
  for (const fx of [74, 132]) {
    fillBox(g, fx - 1, PLATE - 10, c - 11, fx + 1, PLATE - 9, c, PAL.iron, MAT_METAL);
  }
  // Rear 1F & 2F iron-barred ventilation windows (5 glassPanes)
  for (const wx of [50, 156]) {
    cutWindowZ(g, wx, FLOOR1_Y + 18, c, -1, 7, 18, PAL, rawPanes, { barred: true });
  }
  for (const wx of [50, mid, 156]) {
    cutWindowZ(g, wx, FLOOR2_Y + 12, c, -1, 7, 18, PAL, rawPanes, { barred: true });
  }

  /* ==========================================================================
   * 6. Left (-X) & Right (+X) Facades: Piers, Corbels, Windows & Lanterns
   * ======================================================================== */
  for (const side of [-1, 1]) {
    const planeX = side < 0 ? a : b;
    for (const pz of [c + 4, 58, 92, d - 4]) {
      fillBox(g, planeX + (side < 0 ? -3 : -1), 0, pz - 3, planeX + (side < 0 ? 1 : 3), FLOOR2_Y - 2, pz + 3, PAL.quoin);
      fillBox(g, planeX + (side < 0 ? -2 : -1), FLOOR2_Y + 1, pz - 3, planeX + (side < 0 ? 1 : 2), PLATE - 4, pz + 3, PAL.quoin);
    }
    const cx0 = side < 0 ? planeX - 4 : planeX + 1;
    const cx1 = side < 0 ? planeX - 1 : planeX + 4;
    for (let kz = c + 12; kz <= d - 12; kz += 12) {
      fillBox(g, cx0, PLATE - 8, kz - 1, cx1, PLATE - 5, kz + 1, PAL.plinth);
    }
    for (const wz of [41, 75, 109]) {
      cutWindowX(g, planeX, FLOOR1_Y + 14, wz, side, 7, 20, PAL, rawPanes, { arched: true });
      cutWindowX(g, planeX, FLOOR2_Y + 12, wz, side, 7, 18, PAL, rawPanes, { louvered: true });
    }
    addBracketLantern(g, planeX + side, FLOOR1_Y + 32, 58, side, 0, PAL);
    addBracketLantern(g, planeX + side, FLOOR1_Y + 32, 92, side, 0, PAL);
  }

  /* ==========================================================================
   * 7. Interior 1F Grain Sacks & 2F Ledger Counter (Clear of All Walkways)
   * ======================================================================== */
  // Stacked burlap grain sacks along West interior wall (x = 32..46, z = 42..62)
  fillBox(g, 32, FLOOR1_Y + 1, 42, 44, FLOOR1_Y + 7, 60, PAL.grainSack);
  fillBox(g, 33, FLOOR1_Y + 8, 44, 42, FLOOR1_Y + 13, 58, PAL.grainSackDark);
  // 2F Grain Ledger Counter in West bay (x = 36..58, z = 64..74)
  fillBox(g, 36, FLOOR2_Y + 1, 64, 58, FLOOR2_Y + 13, 72, PAL.oak);
  fillBox(g, 35, FLOOR2_Y + 14, 63, 59, FLOOR2_Y + 15, 73, PAL.plankLight);

  /* ==========================================================================
   * 8. Dual-Slope Warm Terracotta Tiled Roof & 4 Skylight Dormers
   * ======================================================================== */
  const rX0 = a - 6;
  const rX1 = b + 6;
  const rZ0 = c - 6;
  const rZ1 = d + 6;
  const ridgeZ = Math.floor((c + d) / 2); // 75
  const roofRise = 34;
  const halfSpan = ridgeZ - rZ0; // 57

  for (let ry = 0; ry <= roofRise; ry += 1) {
    const y = PLATE + ry;
    const zN = Math.round(rZ0 + (ry * halfSpan) / roofRise);
    const zS = Math.round(rZ1 - (ry * halfSpan) / roofRise);
    const col = ry % 3 === 0 ? PAL.roofLight : ry % 3 === 1 ? PAL.roof : PAL.roofDark;
    fillBox(g, rX0, y, zN, rX1, y, Math.min(ridgeZ, zN + 5), col);
    fillBox(g, rX0, y, Math.max(ridgeZ, zS - 5), rX1, y, zS, col);
    // East & West stone gable triangles
    if (zN + 4 < zS - 4) {
      const gz0 = Math.max(c, zN + 4);
      const gz1 = Math.min(d, zS - 4);
      if (gz0 <= gz1) {
        fillBox(g, a, y, gz0, a + wallT - 1, y, gz1, PAL.wall);
        fillBox(g, b - wallT + 1, y, gz0, b, y, gz1, PAL.wall);
      }
    }
  }
  // Gilded brass ridge crest
  fillBox(g, rX0, PLATE + roofRise + 1, ridgeZ - 1, rX1, PLATE + roofRise + 3, ridgeZ + 1, PAL.brass, MAT_METAL);

  // 4 Skylight Dormers (2 Front + 2 Rear = +4 glassPanes -> 24 total)
  for (const dz of [d, c]) {
    const outDir = dz === d ? 1 : -1;
    for (const dx of [64, 142]) {
      const z0 = outDir > 0 ? dz - 12 : dz - 1;
      const z1 = outDir > 0 ? dz + 1 : dz + 12;
      fillBox(g, dx - 8, PLATE + 5, z0, dx + 8, PLATE + 21, z1, PAL.oak);
      clearBox(g, dx - 5, PLATE + 8, z0 - outDir, dx + 5, PLATE + 18, z1 + outDir);
      fillBox(g, dx, PLATE + 8, dz, dx, PLATE + 18, dz, PAL.darkOak);
      fillBox(g, dx - 5, PLATE + 13, dz, dx + 5, PLATE + 13, dz, PAL.darkOak);
      for (let dy = 0; dy <= 7; dy += 1) {
        fillBox(g, dx - 9 + dy, PLATE + 21 + dy, z0 - 1, dx + 9 - dy, PLATE + 22 + dy, z1 + 1, PAL.roof);
      }
      rawPanes.push({
        gx: dx + 0.5,
        gy: PLATE + 13,
        gz: dz - outDir * 1.2 + 0.5,
        rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
        size: [r4(11 * VS), r4(11 * VS)],
        tint: 0x9fc2d0,
      });
    }
  }

  /* ==========================================================================
   * 9. Final Portal Clearance, Ground Pruning & Exact Bounds Alignment
   * ======================================================================== */
  clearBox(g, 39, FLOOR1_Y + 1, d - 6, 65, FLOOR1_Y + 34, d + 2);
  clearBox(g, mid - 15, FLOOR1_Y + 1, d - 6, mid + 15, FLOOR1_Y + 34, d + 2);
  clearBox(g, 141, FLOOR1_Y + 1, d - 6, 167, FLOOR1_Y + 34, d + 2);
  clearBox(g, mid - 14, FLOOR1_Y + 1, c - 2, mid + 14, FLOOR1_Y + 34, c + 6);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  const rawCloths = [
    { gx: a + 4, gy: PLATE - 24, gz: d + 9.5, rot: [0, 0, 0], size: [0.85, 2.3], tint: PAL.bannerGold, amp: 0.12, phase: 0.1 },
    { gx: 76, gy: PLATE - 24, gz: d + 9.5, rot: [0, 0, 0], size: [0.85, 2.3], tint: PAL.bannerCrimson, amp: 0.12, phase: 0.9 },
    { gx: 130, gy: PLATE - 24, gz: d + 9.5, rot: [0, 0, 0], size: [0.85, 2.3], tint: PAL.bannerCrimson, amp: 0.12, phase: 1.7 },
    { gx: b - 4, gy: PLATE - 24, gz: d + 9.5, rot: [0, 0, 0], size: [0.85, 2.3], tint: PAL.bannerGold, amp: 0.12, phase: 2.5 },
    { gx: 74, gy: PLATE - 24, gz: c - 9.5, rot: [0, Math.PI, 0], size: [0.85, 2.2], tint: PAL.bannerGold, amp: 0.11, phase: 0.5 },
    { gx: 132, gy: PLATE - 24, gz: c - 9.5, rot: [0, Math.PI, 0], size: [0.85, 2.2], tint: PAL.bannerGold, amp: 0.11, phase: 1.9 },
  ];

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amp,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,9.125,9.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.092,0,-2.089],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,3.85,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.089],"yaw":0,"sizeM":[3.27,3.85,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.65,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":3.7125,"floorY":0,"ceiling":3.47},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.2655,"z":-1.7177,"hx":2.072,"hz":1.9948,"floorY":0,"ceiling":3.47},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.2655,"z":2.0148,"hx":2.072,"hz":1.6978,"floorY":0,"ceiling":3.47},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.092,"z":0,"hx":2.2455,"hz":3.7125,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.2655,"z":0,"hx":2.072,"hz":3.7125,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7447,0,-1.7177],[1.0223,0,-1.7177]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.2655,0,-0.5208],[2.2655,0,0.9961]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7447,3.65,0],[1.0223,3.65,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.2655,0,-1.7177]},{"id":"target_f0_goods_vault","kind":"room","at":[2.2655,0,2.0148]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.092,3.65,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.2655,3.65,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.65,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.089,"hx":4.3375,"hz":1.6235,"floorY":0,"ceiling":3.47},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.3523,"z":1.6435,"hx":1.9853,"hz":2.069,"floorY":0,"ceiling":3.47},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.0053,"z":1.6435,"hx":2.3323,"hz":2.069,"floorY":0,"ceiling":3.47},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.089,"hx":4.3375,"hz":1.6235,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":1.6435,"hx":4.3375,"hz":2.069,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.3523,0,-1.1149],[-2.3523,0,0.4021]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.1611,0,1.6435],[0.6059,0,1.6435]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,3.65,-1.1149],[0,3.65,0.4021]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.089]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.3523,0,1.6435]},{"id":"target_f0_goods_vault","kind":"room","at":[2.0053,0,1.6435]},{"id":"target_f1_merchant_office","kind":"room","at":[0,3.65,-2.089]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,3.65,1.6435]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5313},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1262},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9731,"y":0.9,"z":-0.5738},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1262},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.1606},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.8606},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.1606},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6313]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9731,0.9,-0.5738]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.8606],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
