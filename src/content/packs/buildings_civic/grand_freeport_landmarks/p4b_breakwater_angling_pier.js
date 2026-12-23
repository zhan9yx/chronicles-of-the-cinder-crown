/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_breakwater_angling_pier.js
 * Phase 4 Wave P4A11 - c9_fpt_breakwater_angling_pier (防波海钓石堤, 真实多层可通行精修重制).
 *
 * Independent V3 Mastercraft Freeport maritime breakwater & two-story tide pavilion at 1/16m
 * lattice (`groundOffsetY === 0`):
 * - Grounded coastal granite foundation with tide-moss banding, staggered seaward riprap armor
 *   boulders, sloped spray-deflecting seawall parapet, and 3 clean arched tidal culvert tunnels
 *   framed by cutwater stepped granite buttresses (zero water voxels).
 * - Walkable 3-level layout connected by continuous even-aligned staircases (`rise=2, run=4`,
 *   26.6 deg slope, >= 14 voxels wide, guaranteed connected at both LOD0 and LOD1):
 *   1) Sunken harbor-side angling stone terraces (`LOWER_DECK_Y = 24`) <-> Main breakwater
 *      promenade & 1F Tide Pavilion (`DECK_Y = 40`) via an 8-step broad granite staircase.
 *   2) 1F Tide Pavilion (`DECK_Y = 40`) <-> 2F Belvedere Observation Gallery (`PAV_F2_Y = 88`)
 *      via a 2-flight L-shaped stone-and-timber staircase (16 + 8 = 24 steps, 46+ voxels headroom).
 * - Cantilevered timber promenade sun-canopy pergola with 3 sailcloth sun-awnings & 4 harbor
 *   wind-pennants (`clothParts`), weathered oak fender pilings, iron mooring bollards, dry stone
 *   bait trough, hipped coastal slate roof, and seaward bronze navigation beacon with glazed
 *   storm lantern (`glassPanes` + `emissive_lamp`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_breakwater_angling_pier';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const DIM_X = 220;
const DIM_Y = 188;
const DIM_Z = 176;

const PLAN_A = 18;
const PLAN_B = 196;
const PLAN_C = 28;
const PLAN_D = 148;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 107
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 88

// Even-aligned vertical levels (groundOffsetY === 0, minY === 0)
const GRADE = 12;        // 0.75m coastal granite foundation skirt
const LOWER_DECK_Y = 24; // 1.50m sunken harbor-side angling stone terraces
const DECK_Y = 40;       // 2.50m main breakwater promenade & 1F Tide Pavilion (+16 = 8 steps)
const PAV_X0 = 132;      // seaward two-story tide pavilion X start
const PAV_X1 = 194;      // seaward two-story tide pavilion X end
const PAV_F2_Y = 88;     // 5.50m 2F Tide Pavilion observation gallery (+48 = 24 steps)
const PLATE_Y = 136;     // 8.50m pavilion upper eave plate (48 voxels 2F clear height)
const SURVEY_PLATE_Y = 112;

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  graniteDeep: paint('ashlar', 0x4b5458), // rough_stone
  graniteMid: paint('ashlar', 0x5c666b), // dressed_stone
  graniteLight: paint('ashlar', 0x768287), // dressed_stone
  tideMoss: paint('ashlar', 0x3b5e4c), // rough_stone (coastal tide moss banding)
  limestone: paint('ashlar', 0xd9d4c7), // dressed_stone
  limestoneWarm: paint('ashlar', 0xc7c0b0), // dressed_stone
  quoinDark: paint('ashlar', 0x687278), // rough_stone
  corniceCream: paint('plaster', 0xeae5da), // plaster_white
  oakDark: paint('timber', 0x453222), // timber_beam
  oakPlank: paint('timber', 0x6e5138), // timber_plank
  oakLight: paint('timber', 0x8c694b), // timber_plank
  slateBlue: paint('tile', 0x3b5463), // slate_tile
  slateDark: paint('tile', 0x20303b), // slate_tile
  ironDark: paint('metal', 0x2a2f36), // forged_metal
  bronze: paint('metal', 0x9a7838), // brass
  verdigris: paint('metal', 0x4a7c70), // forged_metal
  beaconGlow: 0xffcc66, // emissive_lamp
  sailCream: 0xe8dcc4, // banner_cloth (numeric tint for clothParts)
  sailTeal: 0x2c637a, // banner_cloth (numeric tint for clothParts)
  pennantCrimson: 0xb8382c, // banner_cloth (numeric tint for clothParts)
  pennantNavy: 0x245d78, // banner_cloth (numeric tint for clothParts)
});

const r3 = (v) => Number(v.toFixed(3));
const r4 = (v) => Number(v.toFixed(4));

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const xa = Math.max(0, Math.min(x0, x1) | 0);
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1) | 0);
  const ya = Math.max(0, Math.min(y0, y1) | 0);
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1) | 0);
  const za = Math.max(0, Math.min(z0, z1) | 0);
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1) | 0);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const cVal = typeof color === 'function' ? color(x, y, z) : color;
        if (mat) g.set(x, y, z, cVal, mat);
        else g.set(x, y, z, cVal);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1) | 0);
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1) | 0);
  const ya = Math.max(0, Math.min(y0, y1) | 0);
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1) | 0);
  const za = Math.max(0, Math.min(z0, z1) | 0);
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1) | 0);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  const strideY = X * Z;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0, cx: 0, cz: 0 };
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampMooringBollard(g, bx, yBase, bz) {
  fillBox(g, bx - 3, yBase, bz - 3, bx + 3, yBase + 2, bz + 3, PAL.graniteLight);
  fillBox(g, bx - 2, yBase + 3, bz - 2, bx + 2, yBase + 4, bz + 2, PAL.ironDark, MAT_METAL);
  fillBox(g, bx - 1, yBase + 5, bz - 1, bx + 1, yBase + 10, bz + 1, PAL.ironDark, MAT_METAL);
  fillBox(g, bx - 2, yBase + 10, bz - 2, bx + 2, yBase + 12, bz + 2, PAL.ironDark, MAT_METAL);
  fillBox(g, bx - 1, yBase + 13, bz - 1, bx + 1, yBase + 13, bz + 1, PAL.bronze, MAT_METAL);
}

function stampBalustradeX(g, x0, x1, yBase, zPos) {
  if (x1 <= x0) return;
  fillBox(g, x0, yBase, zPos - 1, x1, yBase + 2, zPos + 1, PAL.graniteLight);
  fillBox(g, x0, yBase + 11, zPos - 2, x1, yBase + 13, zPos + 2, PAL.corniceCream);
  for (let x = x0 + 3; x <= x1 - 3; x += 6) {
    fillBox(g, x, yBase + 3, zPos - 1, x + 1, yBase + 10, zPos + 1, PAL.limestone);
  }
}

function stampBalustradeZ(g, z0, z1, yBase, xPos) {
  if (z1 <= z0) return;
  fillBox(g, xPos - 1, yBase, z0, xPos + 1, yBase + 2, z1, PAL.graniteLight);
  fillBox(g, xPos - 2, yBase + 11, z0, xPos + 2, yBase + 13, z1, PAL.corniceCream);
  for (let z = z0 + 3; z <= z1 - 3; z += 6) {
    fillBox(g, xPos - 1, yBase + 3, z, xPos + 1, yBase + 10, z + 1, PAL.limestone);
  }
}

function stampTimberFenderPiling(g, px, pz, yTop) {
  fillBox(g, px - 2, 0, pz - 2, px + 2, yTop, pz + 2, PAL.oakDark);
  fillBox(g, px - 1, yTop + 1, pz - 1, px + 1, yTop + 3, pz + 1, PAL.oakLight);
  for (const hy of [GRADE + 2, yTop - 3]) {
    fillBox(g, px - 2, hy, pz - 2, px + 2, hy + 1, pz + 2, PAL.ironDark, MAT_METAL);
  }
}

function stampPennantStaff(g, sx, yBase, sz, height, clothRaw, phase, tint, yaw = 0) {
  fillBox(g, sx - 1, yBase, sz - 1, sx + 1, yBase + 3, sz + 1, PAL.bronze, MAT_METAL);
  fillBox(g, sx, yBase + 4, sz, sx, yBase + height, sz, PAL.ironDark, MAT_METAL);
  fillBox(g, sx - 1, yBase + height, sz - 1, sx + 1, yBase + height + 2, sz + 1, PAL.bronze, MAT_METAL);
  clothRaw.push({
    gx: sx + 5,
    gy: yBase + height - 5,
    gz: sz + 0.5,
    rot: [0, yaw, 0],
    size: [r4(10 * VS), r4(7 * VS)],
    tint,
    pin: 'left',
    amp: 0.11,
    phase,
  });
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((DECK_Y - LOWER_DECK_Y) * VS),
    r3((PAV_F2_Y - DECK_Y) * VS),
    r3((PLATE_Y - PAV_F2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'pavilion_west_promenade_arch',
      face: 'left',
      floor: 2,
      clearWidthMeters: r3(44 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: PAV_X0 - 2, x1: PAV_X0 + 6, y0: DECK_Y + 1, y1: DECK_Y + 36, z0: PLAN_MID_Z - 22, z1: PLAN_MID_Z + 22 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'freeport_sunken_angling_terraces',
      name: '港湾下沉海钓石台',
      floor: 1,
      floorYMeters: r3(LOWER_DECK_Y * VS),
      ceilingYMeters: r3((DECK_Y + 24) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PAV_X0 - 6, y0: LOWER_DECK_Y + 1, y1: DECK_Y + 20, z0: PLAN_D - 20, z1: PLAN_D - 2 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'freeport_breakwater_promenade_and_pavilion_1f',
      name: '防波堤栈道与观潮亭一层',
      floor: 2,
      floorYMeters: r3(DECK_Y * VS),
      ceilingYMeters: r3((PAV_F2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PAV_X1 - 6, y0: DECK_Y + 1, y1: PAV_F2_Y - 3, z0: PLAN_C + 8, z1: PLAN_D - 22 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'freeport_tide_pavilion_gallery_2f',
      name: '观潮亭二层海景眺望回廊',
      floor: 3,
      floorYMeters: r3(PAV_F2_Y * VS),
      ceilingYMeters: r3(PLATE_Y * VS),
      boundsVoxels: Object.freeze({ x0: PAV_X0 + 5, x1: PAV_X1 - 5, y0: PAV_F2_Y + 1, y1: PLATE_Y - 2, z0: PLAN_C + 8, z1: PLAN_D - 8 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'harbor_angling_terrace_stair',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 14,
      boundsVoxels: Object.freeze({ x0: 42, x1: 73, y0: LOWER_DECK_Y, y1: DECK_Y, z0: PLAN_D - 20, z1: PLAN_D - 7 }),
    }),
    Object.freeze({
      id: 'pavilion_east_north_lshape_stair',
      fromFloor: 2,
      toFloor: 3,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 14,
      boundsVoxels: Object.freeze({ x0: 142, x1: 188, y0: DECK_Y, y1: PAV_F2_Y, z0: 38, z1: 122 }),
    }),
  ]),
});

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const midZ = PLAN_MID_Z;

  // =========================================================================
  // 1. GROUNDED COASTAL GRANITE FOUNDATION & BREAKWATER BODY (y = 0..DECK_Y)
  // =========================================================================
  fillBox(g, a - 6, 0, c - 6, b + 12, 7, d + 6, PAL.graniteDeep);
  fillBox(g, a - 4, 8, c - 4, b + 10, GRADE, d + 4, PAL.tideMoss);
  fillBox(g, a - 3, GRADE, c - 3, b + 8, GRADE + 1, d + 3, PAL.graniteLight);

  // Main granite breakwater causeway body (y = GRADE+1 .. DECK_Y)
  fillBox(g, a, GRADE + 1, c, b, DECK_Y - 1, d - 20, PAL.graniteMid);
  // Harbor-side lower shelf supporting sunken angling terraces (z = d-20..d)
  fillBox(g, a, GRADE + 1, d - 20, b, LOWER_DECK_Y - 1, d, PAL.graniteMid);
  // Paved limestone promenade deck & sunken angling terrace slabs
  fillBox(g, a, DECK_Y - 1, c + 4, b, DECK_Y, d - 20, PAL.limestoneWarm);
  fillBox(g, a, LOWER_DECK_Y - 1, d - 20, b, LOWER_DECK_Y, d, PAL.graniteLight);
  // Seaward pavilion head full-width deck (x = PAV_X0-4 .. b)
  fillBox(g, PAV_X0 - 4, GRADE + 1, d - 20, b, DECK_Y - 1, d, PAL.graniteMid);
  fillBox(g, PAV_X0 - 4, DECK_Y - 1, c + 4, b, DECK_Y, d - 2, PAL.limestone);

  // =========================================================================
  // 2. SEAWARD RIPRAP ARMOR BOULDERS & SLOPED WAVE-DEFLECTOR PARAPET (-Z)
  // =========================================================================
  const riprapBlocks = [
    [a + 2, 22, c - 11, c - 2, 16],
    [a + 18, 38, c - 13, c - 1, 20],
    [a + 36, 54, c - 10, c - 1, 14],
    [a + 52, 72, c - 14, c - 1, 24],
    [a + 70, 88, c - 11, c - 1, 18],
    [a + 86, 106, c - 13, c - 1, 22],
    [a + 104, 122, c - 10, c - 1, 16],
    [a + 120, 140, c - 14, c - 1, 24],
    [a + 138, 158, c - 11, c - 1, 20],
    [a + 156, 178, c - 13, c - 1, 22],
    [a + 174, 198, c - 10, c - 1, 18],
  ];
  for (const [rx0, rx1, rz0, rz1, rTop] of riprapBlocks) {
    fillBox(g, rx0, 0, rz0, rx1, rTop, rz1, PAL.graniteDeep);
    fillBox(g, rx0 + 2, rTop + 1, rz0 + 2, rx1 - 2, rTop + 5, rz1, PAL.graniteMid);
    fillBox(g, rx0 + 4, rTop + 6, rz0 + 4, rx1 - 4, rTop + 8, rz1, PAL.graniteLight);
  }
  for (let rz = c + 4; rz <= d - 16; rz += 18) {
    const bump = (rz % 36 === 0) ? 10 : 6;
    fillBox(g, b + 1, 0, rz, b + bump + 4, GRADE + 12 + (bump >> 1), rz + 14, PAL.graniteDeep);
    fillBox(g, b + 1, GRADE + 13, rz + 2, b + bump, GRADE + 20, rz + 12, PAL.graniteMid);
  }

  // Sloped wave-deflector granite seawall parapet along seaward -Z side (x = a..PAV_X0)
  for (let s = 0; s < 6; s += 1) {
    const py = DECK_Y + s * 3;
    const pz0 = c - 1 + Math.floor(s * 0.5);
    const pz1 = c + 7 - Math.floor(s * 0.35);
    fillBox(g, a, py, pz0, PAV_X0, py + 2, pz1, s < 4 ? PAL.graniteMid : PAL.graniteLight);
  }
  fillBox(g, a - 1, DECK_Y + 18, c - 2, PAV_X0, DECK_Y + 20, c + 6, PAL.corniceCream);

  // =========================================================================
  // 3. THREE CLEAN ARCHED TIDAL CULVERT TUNNELS (ZERO WATER VOXELS)
  // =========================================================================
  const rearStamp = wallFrame(g, 'rear', c);
  const frontStamp = wallFrame(g, 'front', d);
  const innerHarborStamp = wallFrame(g, 'front', d - 20);
  const culvertXs = [50, 92, 134];
  const culvertR = 9;

  for (const cx of culvertXs) {
    clearBox(g, cx - culvertR, GRADE + 1, c - 15, cx + culvertR, GRADE + 9, d + 6);
    for (let dx = -culvertR; dx <= culvertR; dx += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, culvertR * culvertR - dx * dx)));
      clearBox(g, cx + dx, GRADE + 9, c - 15, cx + dx, GRADE + 9 + archH, d + 6);
    }
    archRing(rearStamp, {
      center: cx, spring: GRADE + 9, radius: culvertR + 1, thickness: 3, depth: 3,
      stone: PAL.corniceCream, joint: PAL.graniteDeep,
    });
    archRing(innerHarborStamp, {
      center: cx, spring: GRADE + 9, radius: culvertR + 1, thickness: 2, depth: 2,
      stone: PAL.corniceCream, joint: PAL.graniteDeep,
    });
  }

  for (const px of [a + 12, 71, 113, 154, 180]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: DECK_Y + 14, half: 4, stone: PAL.quoinDark, trim: PAL.corniceCream });
  }
  for (const px of [a + 12, 71, 113]) {
    steppedPier(frontStamp, { center: px, base: 4, spring: LOWER_DECK_Y - 1, half: 3, stone: PAL.quoinDark, trim: PAL.graniteLight });
  }

  // =========================================================================
  // 4. LANDWARD GATEWAY (-X), ANGLING TERRACE STAIRS (rise=2, run=4) & FENDERS
  // =========================================================================
  // Landward -X approach steps rising from y=0 to DECK_Y
  for (let t = 0; t < 14; t += 1) {
    const sy = Math.min(DECK_Y, GRADE + (t + 1) * 2);
    const sx = Math.max(2, a - 14 + t * 2);
    fillBox(g, sx, 0, midZ - 24, sx + 1, sy - 1, midZ + 18, t % 2 === 0 ? PAL.graniteMid : PAL.graniteLight);
    fillBox(g, sx, sy, midZ - 24, sx + 1, sy, midZ + 18, PAL.limestone);
  }
  fillBox(g, a - 14, 0, midZ - 30, a + 14, DECK_Y + 14, midZ - 25, PAL.quoinDark);
  fillBox(g, a - 14, 0, midZ + 19, a + 14, DECK_Y + 14, midZ + 24, PAL.quoinDark);
  fillBox(g, a - 15, DECK_Y + 15, midZ - 31, a - 9, DECK_Y + 18, midZ - 24, PAL.corniceCream);
  fillBox(g, a - 15, DECK_Y + 15, midZ + 18, a - 9, DECK_Y + 18, midZ + 25, PAL.corniceCream);

  const leftStamp = wallFrame(g, 'left', a);
  steppedPier(leftStamp, { center: c + 12, base: GRADE, spring: DECK_Y + 14, half: 4, stone: PAL.quoinDark, trim: PAL.corniceCream });
  steppedPier(leftStamp, { center: d - 10, base: 4, spring: LOWER_DECK_Y + 6, half: 3, stone: PAL.quoinDark, trim: PAL.corniceCream });

  // Continuous Even-Aligned Stone Staircase: Promenade (DECK_Y=40) <-> Sunken Angling Terrace (LOWER_DECK_Y=24)
  // Top landing flush with promenade at x = 28..41, z = d-20..d-7 (y = DECK_Y)
  fillBox(g, 28, LOWER_DECK_Y, d - 20, 41, DECK_Y - 1, d - 7, PAL.graniteMid);
  fillBox(g, 28, DECK_Y, d - 20, 41, DECK_Y, d - 7, PAL.limestoneWarm);
  clearBox(g, 28, DECK_Y + 1, d - 24, 41, DECK_Y + 40, d - 7);
  // 8 even-aligned steps (rise=2, run=4, w=14, x = 42..73, y = 38..24)
  for (let s = 0; s < 8; s += 1) {
    const syTop = DECK_Y - (s + 1) * 2; // 38, 36, ..., 24
    const sx0 = 42 + s * 4;
    const sx1 = sx0 + 3;
    fillBox(g, sx0, LOWER_DECK_Y, d - 20, sx1, syTop - 1, d - 7, PAL.graniteMid);
    fillBox(g, sx0, syTop, d - 20, sx1, syTop, d - 7, PAL.limestoneWarm);
    clearBox(g, sx0, syTop + 1, d - 20, sx1, DECK_Y + 40, d - 7);
  }
  // Ensure unobstructed bottom landing on sunken angling terrace (x = 74..122, z = d-20..d-4)
  clearBox(g, 74, LOWER_DECK_Y + 1, d - 20, 122, DECK_Y + 36, d - 4);

  // Promenade balustrades overlooking sunken angling terrace (leaving x = 28..42 open for stair entry!)
  stampBalustradeX(g, 43, PAV_X0 - 5, DECK_Y + 1, d - 22);

  // Heavy weathered oak timber rubbing fenders & pilings along sheltered harbor edge (+Z)
  for (let fx = a + 6; fx <= b - 6; fx += 16) {
    const topY = fx >= PAV_X0 - 4 ? DECK_Y + 10 : LOWER_DECK_Y + 10;
    stampTimberFenderPiling(g, fx, d + 2, topY);
  }
  fillBox(g, a + 4, LOWER_DECK_Y - 5, d + 1, b - 4, LOWER_DECK_Y - 3, d + 3, PAL.oakPlank);
  fillBox(g, a + 4, GRADE + 4, d + 1, b - 4, GRADE + 6, d + 3, PAL.oakDark);

  // Cast-iron mooring bollards along angling stone ledges & pier head
  for (const bx of [84, 112]) {
    stampMooringBollard(g, bx, LOWER_DECK_Y + 1, d - 3);
  }
  stampMooringBollard(g, 166, DECK_Y + 1, d - 4);

  // Dry carved granite live-fish trough beside pavilion entrance (zero water voxels)
  fillBox(g, PAV_X0 - 18, DECK_Y + 1, c + 12, PAV_X0 - 8, DECK_Y + 10, c + 28, PAL.graniteLight);
  clearBox(g, PAV_X0 - 16, DECK_Y + 3, c + 14, PAV_X0 - 10, DECK_Y + 10, c + 26);
  fillBox(g, PAV_X0 - 14, DECK_Y + 2, c + 19, PAV_X0 - 12, DECK_Y + 2, c + 21, PAL.bronze, MAT_METAL);

  // =========================================================================
  // 5. CANTILEVERED PROMENADE TIMBER SUN-CANOPY PERGOLA & SAILCLOTH AWNINGS
  // =========================================================================
  const pergolaPostsX = [46, 72, 98, 122];
  const pergTopY = DECK_Y + 42; // y = 82
  for (const px of pergolaPostsX) {
    fillBox(g, px - 2, DECK_Y + 1, c + 6, px + 2, DECK_Y + 10, c + 10, PAL.quoinDark);
    fillBox(g, px - 1, DECK_Y + 11, c + 7, px + 1, pergTopY, c + 9, PAL.oakDark);
    fillBox(g, px - 2, DECK_Y + 1, d - 28, px + 2, DECK_Y + 10, d - 24, PAL.quoinDark);
    fillBox(g, px - 1, DECK_Y + 11, d - 27, px + 1, pergTopY, d - 25, PAL.oakDark);
    for (let k = 0; k < 8; k += 1) {
      fillBox(g, px - 1, pergTopY - 9 + k, c + 10 + k, px + 1, pergTopY - 7 + k, c + 11 + k, PAL.oakPlank);
      fillBox(g, px - 1, pergTopY - 9 + k, d - 28 - k, px + 1, pergTopY - 7 + k, d - 27 - k, PAL.oakPlank);
    }
    fillBox(g, px - 1, pergTopY, c - 2, px + 1, pergTopY + 3, d - 12, PAL.oakDark);
    fillBox(g, px - 2, pergTopY + 1, d - 13, px + 2, pergTopY + 2, d - 11, PAL.bronze, MAT_METAL);
  }
  fillBox(g, 42, pergTopY + 3, c + 6, 126, pergTopY + 5, c + 9, PAL.oakPlank);
  fillBox(g, 42, pergTopY + 3, midZ - 6, 126, pergTopY + 5, midZ - 3, PAL.oakPlank);
  fillBox(g, 42, pergTopY + 3, d - 28, 126, pergTopY + 5, d - 25, PAL.oakPlank);

  const awningCentersX = [59, 85, 110];
  const awningTints = [PAL.sailCream, PAL.sailTeal, PAL.sailCream];
  for (let i = 0; i < awningCentersX.length; i += 1) {
    clothRaw.push({
      gx: awningCentersX[i],
      gy: pergTopY + 2,
      gz: midZ - 8,
      rot: [Math.PI / 2, 0, 0],
      size: [r4(22 * VS), r4(64 * VS)],
      tint: awningTints[i],
      pin: 'top',
      amp: 0.05,
      phase: r3(i * 1.1),
    });
  }

  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ - 27, 32, clothRaw, 0.3, PAL.pennantCrimson, 0);
  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ + 21, 32, clothRaw, 1.5, PAL.pennantNavy, 0);
  stampPennantStaff(g, 72, pergTopY + 6, c + 7, 24, clothRaw, 2.4, PAL.pennantNavy, 0);
  stampPennantStaff(g, 122, pergTopY + 6, c + 7, 24, clothRaw, 3.2, PAL.pennantCrimson, 0);

  // =========================================================================
  // 6. SEAWARD TWO-STORY STONE-AND-TIMBER TIDE PAVILION (x = 132..194)
  // =========================================================================
  const pX0 = PAV_X0;
  const pX1 = PAV_X1;
  const pZ0 = c + 4; // 32
  const pZ1 = d - 4; // 144
  const pMidX = Math.floor((pX0 + pX1) / 2); // 163

  // 1F Stone Corner Bastion Piers with Quoins (y = DECK_Y+1 .. PAV_F2_Y)
  const pavCorners = [
    [pX0, pZ0],
    [pX1 - 6, pZ0],
    [pX0, pZ1 - 6],
    [pX1 - 6, pZ1 - 6],
  ];
  for (const [cx0, cz0] of pavCorners) {
    fillBox(g, cx0, DECK_Y + 1, cz0, cx0 + 6, PAV_F2_Y, cz0 + 6, PAL.limestone);
    fillBox(g, cx0 - 1, DECK_Y + 1, cz0 - 1, cx0 + 7, DECK_Y + 7, cz0 + 7, PAL.quoinDark);
    fillBox(g, cx0 - 1, PAV_F2_Y - 4, cz0 - 1, cx0 + 7, PAV_F2_Y, cz0 + 7, PAL.corniceCream);
    for (let qy = DECK_Y + 10; qy < PAV_F2_Y - 6; qy += 10) {
      fillBox(g, cx0 - 1, qy, cz0 - 1, cx0 + 7, qy + 3, cz0 + 7, PAL.quoinDark);
    }
  }

  // 1F Arched Stone Entablature & Open Passable Archways on all 4 sides
  fillBox(g, pX0, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ0 + 4, PAL.limestone);
  fillBox(g, pX0, PAV_F2_Y - 12, pZ1 - 4, pX1, PAV_F2_Y, pZ1, PAL.limestone);
  fillBox(g, pX0, PAV_F2_Y - 12, pZ0, pX0 + 4, PAV_F2_Y, pZ1, PAL.limestone);
  fillBox(g, pX1 - 4, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ1, PAL.limestone);

  const pRearStamp = wallFrame(g, 'rear', pZ0);
  const pFrontStamp = wallFrame(g, 'front', pZ1);
  const pLeftStamp = wallFrame(g, 'left', pX0);
  const pRightStamp = wallFrame(g, 'right', pX1);

  archRing(pRearStamp, { center: pMidX, spring: PAV_F2_Y - 20, radius: 20, thickness: 3, depth: 3, stone: PAL.corniceCream, joint: PAL.quoinDark });
  archRing(pFrontStamp, { center: pMidX, spring: PAV_F2_Y - 20, radius: 20, thickness: 3, depth: 3, stone: PAL.corniceCream, joint: PAL.quoinDark });
  archRing(pLeftStamp, { center: midZ, spring: PAV_F2_Y - 22, radius: 24, thickness: 3, depth: 3, stone: PAL.corniceCream, joint: PAL.quoinDark });
  archRing(pRightStamp, { center: midZ, spring: PAV_F2_Y - 22, radius: 24, thickness: 3, depth: 3, stone: PAL.corniceCream, joint: PAL.quoinDark });

  // 1F balustrades enclosing seaward -Z & +X flanks (leaving -X promenade entry & +Z wide open)
  stampBalustradeX(g, pX0 + 7, pX1 - 7, DECK_Y + 1, pZ0 + 2);
  stampBalustradeZ(g, pZ0 + 7, midZ - 14, DECK_Y + 1, pX1 - 2);
  stampBalustradeZ(g, midZ + 14, pZ1 - 7, DECK_Y + 1, pX1 - 2);

  // 2F Pavilion Floor Slab & Projecting Cornice Balcony (y = PAV_F2_Y-2 .. PAV_F2_Y)
  fillBox(g, pX0 - 3, PAV_F2_Y - 2, pZ0 - 3, pX1 + 3, PAV_F2_Y - 1, pZ1 + 3, PAL.oakDark);
  fillBox(g, pX0 - 4, PAV_F2_Y, pZ0 - 4, pX1 + 4, PAV_F2_Y, pZ1 + 4, PAL.corniceCream);
  fillBox(g, pX0 + 2, PAV_F2_Y, pZ0 + 2, pX1 - 2, PAV_F2_Y, pZ1 - 2, PAL.oakPlank);

  // =========================================================================
  // 7. CONTINUOUS 2-FLIGHT L-SHAPED PAVILION STAIRCASE (rise=2, run=4, w=14)
  //    Flight 1 (16 steps): x = 175..188, z = 122 -> 59, y = 42..72
  //    NE Mid-Landing: x = 174..188, z = 38..58, y = 72
  //    Flight 2 (8 steps): z = 38..51, x = 173 -> 142, y = 74..88 = PAV_F2_Y
  // =========================================================================
  // Cut stairwell opening in 2F floor slab & clear generous headroom (>= 46 voxels)
  clearBox(g, 173, PAV_F2_Y - 3, 37, 189, PLATE_Y - 2, 122);
  clearBox(g, 142, PAV_F2_Y - 3, 37, 174, PLATE_Y - 2, 52);

  // Flight 1 (16 steps ascending North along East inner side)
  for (let s = 0; s < 16; s += 1) {
    const syTop = DECK_Y + (s + 1) * 2; // 42..72
    const sz1 = 122 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 175, DECK_Y, sz0, 188, syTop - 1, sz1, PAL.graniteMid);
    fillBox(g, 175, syTop, sz0, 188, syTop, sz1, PAL.oakLight);
    clearBox(g, 175, syTop + 1, sz0, 188, PLATE_Y - 2, sz1);
  }

  // NE Mid-Landing (y = 72, solidly grounded to DECK_Y)
  fillBox(g, 174, DECK_Y, 38, 188, 71, 58, PAL.graniteMid);
  fillBox(g, 174, 72, 38, 188, 72, 58, PAL.oakPlank);
  clearBox(g, 174, 73, 38, 188, PLATE_Y - 2, 58);

  // Flight 2 (8 steps turning West along North inner side, reaching PAV_F2_Y = 88)
  for (let s = 0; s < 8; s += 1) {
    const syTop = 72 + (s + 1) * 2; // 74..88
    const sx1 = 173 - s * 4;
    const sx0 = sx1 - 3;
    fillBox(g, sx0, DECK_Y, 38, sx1, syTop - 1, 51, PAL.graniteMid);
    fillBox(g, sx0, syTop, 38, sx1, syTop, 51, PAL.oakLight);
    clearBox(g, sx0, syTop + 1, 38, sx1, PLATE_Y - 2, 51);
  }

  // Ensure unobstructed 1F bottom approach (South of Flight 1) & 2F top exit landing (West & South of Flight 2)
  clearBox(g, 140, DECK_Y + 1, 123, 188, PAV_F2_Y - 4, 138);
  clearBox(g, 136, PAV_F2_Y + 1, 38, 141, PLATE_Y - 2, 70);
  clearBox(g, 136, PAV_F2_Y + 1, 53, 172, PLATE_Y - 2, 136);

  // 2F Protective Timber Stairwell Balustrade (strictly OUTSIDE cutout, keeping exit x=136..145 open!)
  fillBox(g, 172, PAV_F2_Y + 1, 53, 173, PAV_F2_Y + 13, 124, PAL.oakDark);
  clearBox(g, 172, PAV_F2_Y + 3, 55, 173, PAV_F2_Y + 11, 122);
  for (let bz = 57; bz <= 121; bz += 6) {
    fillBox(g, 172, PAV_F2_Y + 1, bz, 173, PAV_F2_Y + 12, bz + 1, PAL.oakPlank);
  }
  fillBox(g, 146, PAV_F2_Y + 1, 52, 173, PAV_F2_Y + 13, 53, PAL.oakDark);
  clearBox(g, 148, PAV_F2_Y + 3, 52, 171, PAV_F2_Y + 11, 53);
  for (let bx = 150; bx <= 170; bx += 6) {
    fillBox(g, bx, PAV_F2_Y + 1, 52, bx + 1, PAV_F2_Y + 12, 53, PAL.oakPlank);
  }

  // 2F Timber-and-Limestone Observation Belvedere Arcade (y = PAV_F2_Y+1 .. PLATE_Y)
  const f2PostsX = [pX0 + 2, pMidX - 10, pMidX + 10, pX1 - 2];
  const f2PostsZ = [pZ0 + 2, midZ - 18, midZ + 18, pZ1 - 2];
  for (const fx of f2PostsX) {
    for (const fz of [pZ0 + 2, pZ1 - 2]) {
      fillBox(g, fx - 2, PAV_F2_Y + 1, fz - 2, fx + 2, PLATE_Y, fz + 2, PAL.oakDark);
      fillBox(g, fx - 2, PAV_F2_Y + 1, fz - 2, fx + 2, PAV_F2_Y + 11, fz + 2, PAL.limestone);
    }
  }
  for (const fz of f2PostsZ) {
    for (const fx of [pX0 + 2, pX1 - 2]) {
      fillBox(g, fx - 2, PAV_F2_Y + 1, fz - 2, fx + 2, PLATE_Y, fz + 2, PAL.oakDark);
      fillBox(g, fx - 2, PAV_F2_Y + 1, fz - 2, fx + 2, PAV_F2_Y + 11, fz + 2, PAL.limestone);
    }
  }
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 1, pZ0 + 2);
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 1, pZ1 - 2);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 1, pX0 + 2);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 1, pX1 - 2);

  // Windward (-Z & +X) glazed storm-window panels in 2F pavilion
  for (const wx of [pX0 + 12, pMidX, pX1 - 12]) {
    panes.push({
      gx: wx, gy: PAV_F2_Y + 24, gz: pZ0 + 2,
      rot: [0, 0, 0], size: [r4(14 * VS), r4(18 * VS)], tint: 0xcbe6f2,
    });
  }
  for (const wz of [pZ0 + 20, midZ, pZ1 - 20]) {
    panes.push({
      gx: pX1 - 2, gy: PAV_F2_Y + 24, gz: wz,
      rot: [0, Math.PI / 2, 0], size: [r4(22 * VS), r4(18 * VS)], tint: 0xcbe6f2,
    });
  }

  // 2F Timber Eave Ring Beam & Hipped Coastal Slate-Blue Tile Roof
  fillBox(g, pX0 - 4, PLATE_Y - 3, pZ0 - 4, pX1 + 4, PLATE_Y + 1, pZ1 + 4, PAL.oakDark);
  const roofMaxStep = 34;
  for (let s = 0; s <= roofMaxStep; s += 1) {
    const ry = PLATE_Y + 2 + s;
    const rx0 = pX0 - 6 + s;
    const rx1 = pX1 + 6 - s;
    const rz0 = pZ0 - 6 + s;
    const rz1 = pZ1 + 6 - s;
    if (rx0 >= rx1 || rz0 >= rz1) break;
    fillBox(g, rx0, ry, rz0, rx1, ry + 1, rz1, s % 4 === 0 ? PAL.slateDark : PAL.slateBlue);
    if (s > 1 && rx1 - rx0 > 8 && rz1 - rz0 > 8) {
      clearBox(g, rx0 + 4, ry, rz0 + 4, rx1 - 4, ry, rz1 - 4);
    }
  }
  const pavPeakY = PLATE_Y + 2 + roofMaxStep;
  fillBox(g, pMidX - 2, pavPeakY, midZ - 26, pMidX + 2, pavPeakY + 3, midZ + 26, PAL.bronze, MAT_METAL);
  fillBox(g, pMidX - 1, pavPeakY + 4, midZ - 24, pMidX + 1, pavPeakY + 12, midZ - 22, PAL.verdigris);
  fillBox(g, pMidX - 1, pavPeakY + 4, midZ + 22, pMidX + 1, pavPeakY + 12, midZ + 24, PAL.verdigris);

  // =========================================================================
  // 8. SEAWARD BRONZE NAVIGATION BEACON COLUMN & GLAZED LANTERN (+X TIP)
  // =========================================================================
  const bcX = b + 8; // x = 204
  const bcZ = midZ;  // z = 88
  fillBox(g, bcX - 8, 0, bcZ - 10, bcX + 8, DECK_Y + 6, bcZ + 10, PAL.graniteDeep);
  fillBox(g, bcX - 6, DECK_Y + 7, bcZ - 8, bcX + 6, DECK_Y + 18, bcZ + 8, PAL.quoinDark);
  fillBox(g, bcX - 7, DECK_Y + 17, bcZ - 9, bcX + 7, DECK_Y + 19, bcZ + 9, PAL.corniceCream);

  fillBox(g, bcX - 4, DECK_Y + 20, bcZ - 4, bcX + 4, DECK_Y + 32, bcZ + 4, PAL.bronze, MAT_METAL);
  fillBox(g, bcX - 3, DECK_Y + 33, bcZ - 3, bcX + 3, 146, bcZ + 3, PAL.bronze, MAT_METAL);
  for (let by = DECK_Y + 44; by <= 136; by += 18) {
    fillBox(g, bcX - 4, by, bcZ - 4, bcX + 4, by + 2, bcZ + 4, PAL.verdigris);
  }
  fillBox(g, bcX - 7, 146, bcZ - 7, bcX + 7, 149, bcZ + 7, PAL.bronze, MAT_METAL);
  fillBox(g, bcX - 3, 150, bcZ - 3, bcX + 3, 151, bcZ + 3, PAL.bronze, MAT_METAL);
  fillBox(g, bcX - 2, 152, bcZ - 2, bcX + 2, 166, bcZ + 2, PAL.beaconGlow, MAT_LAMP);
  for (const [cx, cz] of [[bcX - 5, bcZ - 5], [bcX + 5, bcZ - 5], [bcX - 5, bcZ + 5], [bcX + 5, bcZ + 5]]) {
    fillBox(g, cx, 150, cz, cx, 168, cz, PAL.bronze, MAT_METAL);
  }
  panes.push(
    { gx: bcX, gy: 159, gz: bcZ + 5.2, rot: [0, 0, 0], size: [r4(10 * VS), r4(16 * VS)], tint: 0xffe6a8 },
    { gx: bcX, gy: 159, gz: bcZ - 5.2, rot: [0, 0, 0], size: [r4(10 * VS), r4(16 * VS)], tint: 0xffe6a8 },
    { gx: bcX + 5.2, gy: 159, gz: bcZ, rot: [0, Math.PI / 2, 0], size: [r4(10 * VS), r4(16 * VS)], tint: 0xffe6a8 },
    { gx: bcX - 5.2, gy: 159, gz: bcZ, rot: [0, Math.PI / 2, 0], size: [r4(10 * VS), r4(16 * VS)], tint: 0xffe6a8 },
  );
  for (let s = 0; s < 6; s += 1) {
    const rad = 6 - s;
    fillBox(g, bcX - rad, 168 + s * 2, bcZ - rad, bcX + rad, 169 + s * 2, bcZ + rad, s % 2 === 0 ? PAL.verdigris : PAL.bronze, s % 2 === 0 ? undefined : MAT_METAL);
  }
  fillBox(g, bcX, 180, bcZ, bcX, 186, bcZ, PAL.bronze, MAT_METAL);

  // =========================================================================
  // 9. GROUNDING PRUNE & EXACT BOUNDS ALIGNMENT (groundOffsetY === 0)
  // =========================================================================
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
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amp ?? 0.08,
        phase: cp.phase ?? r3(idx * 0.85),
      }),
    ),
  );

  const fluidContainer = Object.freeze({
    id: 'breakwater_live_fish_trough',
    kind: 'coastal_live_fish_trough',
    dryShell: true,
    liquidKind: 'harbor_seawater',
    capacityLiters: 240,
    fillLevel: 0,
    boundsVoxels: Object.freeze({
      x0: PAV_X0 - 16,
      x1: PAV_X0 - 10,
      y0: DECK_Y + 3,
      y1: DECK_Y + 10,
      z0: c + 14,
      z1: c + 26,
    }),
    positionLocal: toLocal(PAV_X0 - 13, DECK_Y + 3, c + 20),
  });

  return finish(entryId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    fluidContainer,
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
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,11.625,8.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.104,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.104,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":3.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.883,"z":-1.5452,"hx":2.642,"hz":1.7923,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.883,"z":1.8123,"hx":2.642,"hz":1.5253,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.662,"z":0,"hx":2.863,"hz":3.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.883,"z":0,"hx":2.642,"hz":3.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9442,0,-1.5452],[1.2978,0,-1.5452]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.883,0,-0.4698],[2.883,0,0.8971]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9442,4.2,0],[1.2978,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.883,0,-1.5452]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.883,0,1.8123]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.662,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.883,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.104,"z":0,"hx":2.421,"hz":3.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.441,"z":-1.8122,"hx":3.084,"hz":1.5253,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.441,"z":1.5453,"hx":3.084,"hz":1.7923,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.104,"z":0,"hx":2.421,"hz":3.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.441,"z":0,"hx":3.084,"hz":3.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.6514,0,-1.8122],[0.5906,0,-1.8122]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.441,0,-0.897],[2.441,0,0.4699]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.6514,4.2,0],[0.5906,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.104,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.441,0,-1.8122]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.441,0,1.5453]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.104,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.441,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1812,"y":0.9,"z":0.1712},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1812,"y":0.9,"z":-0.5288},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1812,"y":0.9,"z":0.1712},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3781,"y":0,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.3781,"y":0,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":1.3781,"y":0,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1812,0.9,-0.5288]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3781,0,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
