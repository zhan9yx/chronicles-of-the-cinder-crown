import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_dws_enc_cliffwall_cantilever_lodge';
export const entryId = id;

const VS = 1 / 16; // 0.0625 m/voxel
const DIM_X = 200;
const DIM_Y = 200;
const DIM_Z = 192;

// Main lodge structural footprint
const PLAN_A = 30;
const PLAN_B = 170;
const PLAN_C = 28;
const PLAN_D = 148;
const PLAN_MID_X = 100;
const PLAN_MID_Z = 88;
const WALL_T = 5;

// Vertical levels (all even-aligned for LOD0 & LOD1 continuity)
const GRADE = 12;
const FLOOR1_Y = 12;
const FLOOR2_Y = 60; // 48 voxels rise = 24 even-aligned steps (rise=2, run=4)
const PLATE = 112;   // 52 voxels 2F wall height
const RIDGE = 168;
const CHIMNEY_TOP = 184;

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  // semantic: stone (cliff-anchored dark basalt plinth)
  cliffDark: paint('ashlar', 0x3b4046),
  // semantic: ashlar (cliffside granite masonry base)
  cliffMid: paint('ashlar', 0x555b62),
  // semantic: ashlar (dressed cliffside stone trim & lintels)
  cliffLight: paint('ashlar', 0x777d84),
  // semantic: stone (deep mortar joint stone)
  stoneJoint: paint('ashlar', 0x2e3238),
  // semantic: stone (moss-draped cliff base stone)
  mossStone: paint('ashlar', 0x485a47),
  // semantic: plaster (upper lodge lime plaster walls)
  plasterCliff: paint('plaster', 0xbcb5a2),
  // semantic: plaster (shaded plaster bays)
  plasterShade: paint('plaster', 0xa39c89),
  // semantic: timber (heavy dark structural cantilever beams)
  timberDark: paint('timber', 0x3d2a1e),
  // semantic: timber (seasoned lodge framing timber)
  timberMid: paint('timber', 0x5c412d),
  // semantic: timber (warm gallery & balcony planking)
  timberWarm: paint('timber', 0x7e5a3e),
  // semantic: timber (light stair treads & loft boards)
  timberLight: paint('timber', 0x966e4d),
  // semantic: tile (steep dark slate roof tiles)
  slateDark: paint('tile', 0x2f3842),
  // semantic: tile (mid-tone slate roof courses)
  slateMid: paint('tile', 0x43505e),
  // semantic: tile (weathered slate dormer tiles)
  slateLight: paint('tile', 0x576675),
  // semantic: timber (expedition supply crates)
  crateSand: paint('timber', 0x9c7d54),
  // semantic: fabric (expedition wool blankets)
  blanketTeal: paint('silk', 0x3d6660),
  blanketAccent: paint('silk', 0x54857d),
  // semantic: fabric (parchment maps)
  parchment: paint('plaster', 0xd8cca8),
  // semantic: forged_metal (wrought-iron hoist & brackets)
  ironDark: paint('metal', 0x2b2f35),
  // semantic: brass (copper expedition lanterns)
  copperLamp: paint('metal', 0xa66e3d),
  // semantic: emissive_rune (lantern & hearth glow)
  lanternGlow: 0xffd57c,
  emberGlow: 0xff7a2f,
  curtainCanvas: 0xc9be9e,
  pennantCrimson: 0x8f342c,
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

function drawBeam3D(g, x0, y0, z0, x1, y1, z1, halfW, color, mat) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    fillBox(g, cx - halfW, cy - halfW, cz - halfW, cx + halfW, cy + halfW, cz + halfW, color, mat);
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

const inA = PLAN_A + WALL_T; // 35
const inB = PLAN_B - WALL_T; // 165
const inC = PLAN_C + WALL_T; // 33
const inD = PLAN_D - WALL_T; // 143

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID_X,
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
      id: 'main_entry_south',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 90, x1: 110, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 34, z0: PLAN_D - WALL_T, z1: PLAN_D + 2 }),
    }),
    Object.freeze({
      id: 'balcony_door_2f',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(16 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 92, x1: 108, y0: FLOOR2_Y + 1, y1: FLOOR2_Y + 36, z0: PLAN_D - WALL_T, z1: PLAN_D + 2 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cliff_vault_hall_1f',
      name: '1F Cliffside Stone Vault Hall',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: inA, x1: inB, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: inC, z1: inD }),
      walkable: true,
    }),
    Object.freeze({
      id: 'cantilever_loft_2f',
      name: '2F Panoramic Cantilever Timber Loft',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE * VS),
      boundsVoxels: Object.freeze({ x0: inA, x1: inB, y0: FLOOR2_Y + 1, y1: PLATE - 2, z0: inC, z1: inD }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_north_timber_stair',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({ x0: 36, x1: 85, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 122 }),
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

  // 1. Grounded cliff-anchored stone plinth & moss-stone base (y = 0..FLOOR1_Y)
  fillBox(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 4, PLAN_D + 6, PAL.cliffDark);
  fillBox(g, PLAN_A - 4, 5, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 4, PAL.cliffMid);
  fillBox(g, PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE, PLAN_D + 4, PAL.cliffLight);
  fillBox(g, PLAN_A - 5, 3, PLAN_C - 5, PLAN_B + 5, 6, PLAN_C - 4, PAL.mossStone);
  fillBox(g, PLAN_A - 5, 3, PLAN_D + 4, PLAN_B + 5, 6, PLAN_D + 5, PAL.mossStone);
  fillBox(g, PLAN_A - 5, 3, PLAN_C - 5, PLAN_A - 4, 6, PLAN_D + 5, PAL.mossStone);
  fillBox(g, PLAN_B + 4, 3, PLAN_C - 5, PLAN_B + 5, 6, PLAN_D + 5, PAL.mossStone);

  // Rear cliff-anchor buttress spurs
  for (const bx of [36, 68, 100, 132, 164]) {
    fillBox(g, bx - 5, 0, PLAN_C - 12, bx + 5, GRADE + 38, PLAN_C - 1, PAL.cliffDark);
    fillBox(g, bx - 4, GRADE + 39, PLAN_C - 8, bx + 4, FLOOR2_Y + 8, PLAN_C - 1, PAL.cliffMid);
    fillBox(g, bx - 5, FLOOR2_Y + 9, PLAN_C - 6, bx + 5, FLOOR2_Y + 12, PLAN_C - 1, PAL.cliffLight);
  }

  // 1F Stone Flagstone Interior Floor
  fillBox(g, inA, FLOOR1_Y - 1, inC, inB, FLOOR1_Y, inD, PAL.cliffMid);
  fillBox(g, inA + 8, FLOOR1_Y, inC + 8, inB - 8, FLOOR1_Y, inD - 8, PAL.cliffDark);

  // 2. Front Stone Entry Staircase (+Z, z = 149..172, 6 even-aligned steps rise=2, run=4)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const sz1 = 172 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 82, 0, sz0, 118, syTop - 1, sz1, PAL.cliffDark);
    fillBox(g, 82, syTop, sz0, 118, syTop, sz1, s % 2 === 0 ? PAL.cliffLight : PAL.cliffMid);
  }
  fillBox(g, 79, 0, 149, 81, GRADE + 6, 173, PAL.cliffDark);
  fillBox(g, 119, 0, 149, 121, GRADE + 6, 173, PAL.cliffDark);
  fillBox(g, 78, GRADE + 7, 149, 82, GRADE + 8, 174, PAL.cliffLight);
  fillBox(g, 118, GRADE + 7, 149, 122, GRADE + 8, 174, PAL.cliffLight);

  // 3. 1F Thick Ashlar Vault Walls (y = FLOOR1_Y+1 .. FLOOR2_Y-1)
  fillBox(g, PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y - 1, PLAN_D, PAL.cliffMid);
  clearBox(g, inA, FLOOR1_Y + 1, inC, inB, FLOOR2_Y - 1, inD);
  for (const by of [FLOOR1_Y + 12, FLOOR1_Y + 24, FLOOR1_Y + 36]) {
    fillBox(g, PLAN_A, by, PLAN_C, PLAN_B, by, PLAN_C, PAL.stoneJoint);
    fillBox(g, PLAN_A, by, PLAN_D, PLAN_B, by, PLAN_D, PAL.stoneJoint);
    fillBox(g, PLAN_A, by, PLAN_C, PLAN_A, by, PLAN_D, PAL.stoneJoint);
    fillBox(g, PLAN_B, by, PLAN_C, PLAN_B, by, PLAN_D, PAL.stoneJoint);
  }
  for (const qx of [PLAN_A - 1, PLAN_B + 1]) {
    for (let y = FLOOR1_Y + 2; y < FLOOR2_Y - 2; y += 8) {
      fillBox(g, qx - 1, y, PLAN_C - 1, qx + 1, y + 3, PLAN_C + 4, PAL.cliffLight);
      fillBox(g, qx - 1, y, PLAN_D - 4, qx + 1, y + 3, PLAN_D + 1, PAL.cliffLight);
    }
  }

  // 4. 2F Floor Slab (y = FLOOR2_Y - 2 .. FLOOR2_Y)
  fillBox(g, PLAN_A, FLOOR2_Y - 2, PLAN_C, PLAN_B, FLOOR2_Y - 1, PLAN_D, PAL.timberDark);
  fillBox(g, inA, FLOOR2_Y, inC, inB, FLOOR2_Y, inD, PAL.timberWarm);

  // 1F Heavy Interior Timber Columns & Ceiling Beams (clear of West/NW stairwell)
  for (const cx of [76, 122]) {
    for (const cz of [62, 114]) {
      fillBox(g, cx, FLOOR1_Y + 1, cz, cx + 3, FLOOR2_Y - 1, cz + 3, PAL.timberDark);
      fillBox(g, cx - 1, FLOOR1_Y + 1, cz - 1, cx + 4, FLOOR1_Y + 4, cz + 4, PAL.cliffLight);
      fillBox(g, cx - 2, FLOOR2_Y - 6, cz, cx + 5, FLOOR2_Y - 3, cz + 3, PAL.timberMid);
    }
    fillBox(g, cx, FLOOR2_Y - 4, inC, cx + 3, FLOOR2_Y - 2, inD, PAL.timberDark);
  }

  // 5. 2F Timber-and-Plaster Core Walls (y = FLOOR2_Y+1 .. PLATE)
  fillBox(g, PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, PAL.plasterCliff);
  clearBox(g, inA, FLOOR2_Y + 1, inC, inB, PLATE, inD);

  // Exterior horizontal belt courses & half-timber framing
  for (const by of [FLOOR2_Y - 1, FLOOR2_Y + 1, FLOOR2_Y + 26, PLATE - 2, PLATE]) {
    fillBox(g, PLAN_A - 1, by, PLAN_C - 1, PLAN_B + 1, by + 1, PLAN_C, PAL.timberDark);
    fillBox(g, PLAN_A - 1, by, PLAN_D, PLAN_B + 1, by + 1, PLAN_D + 1, PAL.timberDark);
    fillBox(g, PLAN_A - 1, by, PLAN_C - 1, PLAN_A, by + 1, PLAN_D + 1, PAL.timberDark);
    fillBox(g, PLAN_B, by, PLAN_C - 1, PLAN_B + 1, by + 1, PLAN_D + 1, PAL.timberDark);
  }
  for (const px of [PLAN_A, 54, 78, 122, 146, PLAN_B - 2]) {
    fillBox(g, px, FLOOR2_Y + 1, PLAN_D - 1, px + 2, PLATE, PLAN_D + 1, PAL.timberDark);
    fillBox(g, px, FLOOR2_Y + 1, PLAN_C - 1, px + 2, PLATE, PLAN_C + 1, PAL.timberDark);
  }
  for (const pz of [PLAN_C, 58, 88, 118, PLAN_D - 2]) {
    fillBox(g, PLAN_A - 1, FLOOR2_Y + 1, pz, PLAN_A + 1, PLATE, pz + 2, PAL.timberDark);
    fillBox(g, PLAN_B - 1, FLOOR2_Y + 1, pz, PLAN_B + 1, PLATE, pz + 2, PAL.timberDark);
  }

  // 6. Cantilevered 2F Wraparound Timber Gallery Balcony & Massive 45-deg Diagonal Struts
  const BAL_W = 18;
  const BAL_E = 182;
  const BAL_S = 164;
  fillBox(g, BAL_W, FLOOR2_Y - 2, PLAN_D + 1, BAL_E, FLOOR2_Y - 1, BAL_S, PAL.timberDark);
  fillBox(g, BAL_W, FLOOR2_Y, PLAN_D + 1, BAL_E, FLOOR2_Y, BAL_S, PAL.timberWarm);
  fillBox(g, BAL_W, FLOOR2_Y - 2, PLAN_C + 6, PLAN_A - 1, FLOOR2_Y - 1, PLAN_D, PAL.timberDark);
  fillBox(g, BAL_W, FLOOR2_Y, PLAN_C + 6, PLAN_A - 1, FLOOR2_Y, PLAN_D, PAL.timberWarm);
  fillBox(g, PLAN_B + 1, FLOOR2_Y - 2, PLAN_C + 6, BAL_E, FLOOR2_Y - 1, PLAN_D, PAL.timberDark);
  fillBox(g, PLAN_B + 1, FLOOR2_Y, PLAN_C + 6, BAL_E, FLOOR2_Y, PLAN_D, PAL.timberWarm);

  for (const sx of [24, 44, 66, 134, 156, 176]) {
    fillBox(g, sx - 3, 0, PLAN_D + 1, sx + 3, GRADE + 20, PLAN_D + 6, PAL.cliffDark);
    drawBeam3D(g, sx, GRADE + 16, PLAN_D + 2, sx, FLOOR2_Y - 2, BAL_S - 2, 2, PAL.timberDark);
    fillBox(g, sx - 2, FLOOR2_Y - 4, PLAN_D, sx + 2, FLOOR2_Y - 2, BAL_S, PAL.timberMid);
    fillBox(g, sx - 3, FLOOR2_Y - 5, BAL_S - 4, sx + 3, FLOOR2_Y - 1, BAL_S - 1, PAL.ironDark, MAT_METAL);
  }
  for (const sz of [46, 74, 102, 130]) {
    fillBox(g, PLAN_A - 6, 0, sz - 3, PLAN_A - 1, GRADE + 20, sz + 3, PAL.cliffDark);
    drawBeam3D(g, PLAN_A - 2, GRADE + 16, sz, BAL_W + 2, FLOOR2_Y - 2, sz, 2, PAL.timberDark);
    fillBox(g, BAL_W, FLOOR2_Y - 4, sz - 2, PLAN_A, FLOOR2_Y - 2, sz + 2, PAL.timberMid);
    if (sz < 70 || sz > 104) {
      fillBox(g, PLAN_B + 1, 0, sz - 3, PLAN_B + 6, GRADE + 20, sz + 3, PAL.cliffDark);
      drawBeam3D(g, PLAN_B + 2, GRADE + 16, sz, BAL_E - 2, FLOOR2_Y - 2, sz, 2, PAL.timberDark);
      fillBox(g, PLAN_B, FLOOR2_Y - 4, sz - 2, BAL_E, FLOOR2_Y - 2, sz + 2, PAL.timberMid);
    }
  }

  // Balcony Safety Railings & Gallery Eave Columns
  const RAIL_TOP = FLOOR2_Y + 14;
  fillBox(g, BAL_W, RAIL_TOP - 1, BAL_S - 1, BAL_E, RAIL_TOP, BAL_S, PAL.timberDark);
  fillBox(g, BAL_W, FLOOR2_Y + 4, BAL_S - 1, BAL_E, FLOOR2_Y + 5, BAL_S, PAL.timberMid);
  for (let rx = BAL_W + 4; rx <= BAL_E - 4; rx += 8) {
    fillBox(g, rx, FLOOR2_Y + 1, BAL_S - 1, rx + 1, RAIL_TOP - 1, BAL_S, PAL.timberWarm);
  }
  fillBox(g, BAL_W, RAIL_TOP - 1, PLAN_C + 6, BAL_W + 1, RAIL_TOP, BAL_S, PAL.timberDark);
  fillBox(g, BAL_W, FLOOR2_Y + 4, PLAN_C + 6, BAL_W + 1, FLOOR2_Y + 5, BAL_S, PAL.timberMid);
  for (let rz = PLAN_C + 10; rz <= BAL_S - 4; rz += 8) {
    fillBox(g, BAL_W, FLOOR2_Y + 1, rz, BAL_W + 1, RAIL_TOP - 1, rz + 1, PAL.timberWarm);
  }
  fillBox(g, BAL_E - 1, RAIL_TOP - 1, PLAN_C + 6, BAL_E, RAIL_TOP, 77, PAL.timberDark);
  fillBox(g, BAL_E - 1, RAIL_TOP - 1, 99, BAL_E, RAIL_TOP, BAL_S, PAL.timberDark);
  for (let rz = PLAN_C + 10; rz <= BAL_S - 4; rz += 8) {
    if (rz >= 76 && rz <= 100) continue;
    fillBox(g, BAL_E - 1, FLOOR2_Y + 1, rz, BAL_E, RAIL_TOP - 1, rz + 1, PAL.timberWarm);
  }
  for (const px of [BAL_W + 1, 44, 68, 132, 156, BAL_E - 2]) {
    fillBox(g, px - 1, FLOOR2_Y + 1, BAL_S - 2, px + 1, PLATE + 2, BAL_S, PAL.timberDark);
    drawBeam3D(g, px, PLATE - 10, BAL_S - 1, px, PLATE, BAL_S - 10, 1, PAL.timberMid);
  }
  for (const pz of [PLAN_C + 8, 60, 114]) {
    fillBox(g, BAL_W, FLOOR2_Y + 1, pz - 1, BAL_W + 2, PLATE + 2, pz + 1, PAL.timberDark);
    fillBox(g, BAL_E - 2, FLOOR2_Y + 1, pz - 1, BAL_E, PLATE + 2, pz + 1, PAL.timberDark);
  }
  for (const [px, pz] of [[BAL_W + 1, BAL_S - 1], [BAL_E - 2, BAL_S - 1], [BAL_W + 1, PLAN_C + 8], [BAL_E - 2, PLAN_C + 8]]) {
    fillBox(g, px, RAIL_TOP + 1, pz, px + 1, PLATE + 18, pz + 1, PAL.ironDark, MAT_METAL);
    fillBox(g, px - 2, PLATE + 15, pz, px + 3, PLATE + 16, pz + 1, PAL.copperLamp, MAT_METAL);
    clothRaw.push({
      gx: px + 3, gy: PLATE + 13, gz: pz + 0.5,
      size: [0.45, 0.24], rot: [0, 0, 0], tint: PAL.pennantCrimson, amp: 0.06,
    });
  }

  // 7. Front-Left Projecting Cargo Hoist Pulley Jib & Suspended Wooden Supply Basket
  const hoistX = 48;
  fillBox(g, hoistX - 2, PLATE - 4, PLAN_D - 2, hoistX + 2, PLATE, BAL_S + 14, PAL.timberDark);
  drawBeam3D(g, hoistX, PLATE - 18, BAL_S - 1, hoistX, PLATE - 4, BAL_S + 11, 1, PAL.timberMid);
  fillBox(g, hoistX - 2, PLATE - 8, BAL_S + 10, hoistX + 2, PLATE - 4, BAL_S + 14, PAL.ironDark, MAT_METAL);
  const basketTop = FLOOR2_Y + 12;
  const basketBot = FLOOR2_Y - 2;
  fillBox(g, hoistX, basketTop + 1, BAL_S + 11, hoistX + 1, PLATE - 7, BAL_S + 12, PAL.crateSand);
  fillBox(g, hoistX - 5, basketTop - 1, BAL_S + 6, hoistX + 6, basketTop, BAL_S + 17, PAL.timberDark);
  fillBox(g, hoistX - 5, basketBot, BAL_S + 6, hoistX + 6, basketTop - 2, BAL_S + 17, PAL.crateSand);
  clearBox(g, hoistX - 3, basketBot + 2, BAL_S + 8, hoistX + 4, basketTop - 2, BAL_S + 15);
  fillBox(g, hoistX - 5, basketBot, BAL_S + 6, hoistX + 6, basketBot + 1, BAL_S + 17, PAL.ironDark, MAT_METAL);

  // 8. Steep Double-Pitched Slate-Tile Roof + 4 Pitched Dormers
  const roofMinX = BAL_W - 2;
  const roofMaxX = BAL_E + 2;
  const roofMinZ = PLAN_C - 6;
  const roofMaxZ = BAL_S + 4;
  const halfSpanZ = Math.max(PLAN_MID_Z - roofMinZ, roofMaxZ - PLAN_MID_Z);
  const roofRise = RIDGE - PLATE;

  for (let z = roofMinZ; z <= roofMaxZ; z += 1) {
    const dist = Math.abs(z - PLAN_MID_Z);
    const roofY = Math.round(RIDGE - (dist / halfSpanZ) * roofRise);
    if (roofY < PLATE - 4) continue;
    const slateCol = (Math.floor(dist / 6) % 2 === 0) ? PAL.slateMid : PAL.slateDark;
    fillBox(g, roofMinX, roofY - 2, z, roofMaxX, roofY + 1, z, slateCol);
    fillBox(g, roofMinX, roofY - 4, z, roofMinX + 2, roofY - 2, z, PAL.timberDark);
    fillBox(g, roofMaxX - 2, roofY - 4, z, roofMaxX, roofY - 2, z, PAL.timberDark);
    if (z >= PLAN_C && z <= PLAN_D && roofY - 3 >= PLATE + 1) {
      fillBox(g, PLAN_A, PLATE + 1, z, PLAN_A + WALL_T - 1, roofY - 3, z, PAL.plasterShade);
      fillBox(g, PLAN_B - WALL_T + 1, PLATE + 1, z, PLAN_B, roofY - 3, z, PAL.plasterShade);
      if (Math.abs(z - PLAN_MID_Z) <= 2) {
        fillBox(g, PLAN_A - 1, PLATE + 1, z, PLAN_A, roofY - 2, z, PAL.timberDark);
        fillBox(g, PLAN_B, PLATE + 1, z, PLAN_B + 1, roofY - 2, z, PAL.timberDark);
      }
    }
  }
  fillBox(g, roofMinX - 1, RIDGE, PLAN_MID_Z - 2, roofMaxX + 1, RIDGE + 3, PLAN_MID_Z + 2, PAL.slateLight);
  fillBox(g, roofMinX - 1, RIDGE + 3, PLAN_MID_Z - 1, roofMaxX + 1, RIDGE + 4, PLAN_MID_Z + 1, PAL.ironDark, MAT_METAL);

  for (const dx of [62, 138]) {
    for (const side of [-1, 1]) {
      const dzBase = side > 0 ? 132 : 44;
      const dzFront = side > 0 ? 148 : 28;
      const z0 = Math.min(dzBase, dzFront);
      const z1 = Math.max(dzBase, dzFront);
      fillBox(g, dx - 10, PLATE + 6, z0, dx + 10, PLATE + 24, z1, PAL.plasterCliff);
      for (let ox = -12; ox <= 12; ox += 1) {
        const dyTop = PLATE + 34 - Math.round(Math.abs(ox) * 0.85);
        fillBox(g, dx + ox, dyTop - 2, z0 - 2, dx + ox, dyTop, z1 + 2, PAL.slateDark);
      }
      clearBox(g, dx - 6, PLATE + 10, z0 - 1, dx + 6, PLATE + 21, z1 + 1);
      fillBox(g, dx - 7, PLATE + 9, dzFront - 1, dx + 7, PLATE + 10, dzFront + 1, PAL.timberDark);
      fillBox(g, dx - 7, PLATE + 21, dzFront - 1, dx + 7, PLATE + 22, dzFront + 1, PAL.timberDark);
      panes.push({
        gx: dx + 0.5, gy: PLATE + 15.5, gz: dzFront + 0.5,
        size: [r4(12 * VS), r4(11 * VS)],
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        tint: 0xaad4e6,
      });
    }
  }

  // 9. Projecting East-Wall Stone Warming Stove & Continuous Hollow Chimney Flue
  fillBox(g, PLAN_B - 4, 0, 78, PLAN_B + 14, CHIMNEY_TOP, 98, PAL.cliffMid);
  clearBox(g, PLAN_B + 11, PLATE + 20, 78, PLAN_B + 14, CHIMNEY_TOP, 98);
  clearBox(g, PLAN_B - 4, PLATE + 20, 78, PLAN_B + 14, CHIMNEY_TOP, 80);
  clearBox(g, PLAN_B - 4, PLATE + 20, 96, PLAN_B + 14, CHIMNEY_TOP, 98);
  fillBox(g, PLAN_B - 3, CHIMNEY_TOP - 3, 80, PLAN_B + 11, CHIMNEY_TOP - 1, 96, PAL.cliffLight);
  fillBox(g, PLAN_B - 2, CHIMNEY_TOP, 81, PLAN_B + 10, CHIMNEY_TOP + 1, 95, PAL.slateDark);
  clearBox(g, PLAN_B - 6, FLOOR1_Y + 1, 83, PLAN_B + 6, FLOOR1_Y + 20, 93);
  clearBox(g, PLAN_B, FLOOR1_Y + 20, 85, PLAN_B + 6, CHIMNEY_TOP - 2, 91);
  clearBox(g, PLAN_B - 4, CHIMNEY_TOP - 6, 86, PLAN_B + 12, CHIMNEY_TOP - 4, 90);
  fillBox(g, PLAN_B - 3, FLOOR1_Y + 1, 84, PLAN_B + 4, FLOOR1_Y + 2, 92, PAL.ironDark, MAT_METAL);
  fillBox(g, PLAN_B - 1, FLOOR1_Y + 3, 86, PLAN_B + 3, FLOOR1_Y + 4, 90, PAL.emberGlow, MAT_LAMP);
  fillBox(g, PLAN_B - 7, FLOOR2_Y + 1, 80, PLAN_B - 5, FLOOR2_Y + 18, 96, PAL.cliffDark);
  fillBox(g, PLAN_B - 9, FLOOR2_Y + 18, 79, PLAN_B - 5, FLOOR2_Y + 20, 97, PAL.timberDark);

  // 10. Open Doorways, ArchitecturalRelief Portal Surround & Panoramic Recessed Windows
  const frontPortalFrame = wallFrame(g, 'front', PLAN_D);
  steppedPier(frontPortalFrame, {
    center: 86,
    base: FLOOR1_Y,
    spring: FLOOR1_Y + 34,
    half: 2,
    stone: PAL.cliffLight,
    trim: PAL.cliffMid,
  });
  steppedPier(frontPortalFrame, {
    center: 114,
    base: FLOOR1_Y,
    spring: FLOOR1_Y + 34,
    half: 2,
    stone: PAL.cliffLight,
    trim: PAL.cliffMid,
  });
  archRing(frontPortalFrame, {
    center: PLAN_MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: PAL.cliffLight,
    joint: PAL.stoneJoint,
    key: PAL.copperLamp,
  });
  clearBox(g, 90, FLOOR1_Y + 1, PLAN_D - WALL_T, 110, FLOOR1_Y + 34, PLAN_D + 2);
  fillBox(g, 88, FLOOR1_Y + 35, PLAN_D - 1, 112, FLOOR1_Y + 38, PLAN_D + 1, PAL.cliffLight);
  fillBox(g, 88, FLOOR1_Y + 1, PLAN_D - 1, 89, FLOOR1_Y + 35, PLAN_D + 1, PAL.timberDark);
  fillBox(g, 111, FLOOR1_Y + 1, PLAN_D - 1, 112, FLOOR1_Y + 35, PLAN_D + 1, PAL.timberDark);

  clearBox(g, 92, FLOOR2_Y + 1, PLAN_D - WALL_T, 108, FLOOR2_Y + 36, PLAN_D + 2);
  fillBox(g, 90, FLOOR2_Y + 37, PLAN_D - 1, 110, FLOOR2_Y + 39, PLAN_D + 1, PAL.timberDark);
  fillBox(g, 90, FLOOR2_Y + 1, PLAN_D - 1, 91, FLOOR2_Y + 37, PLAN_D + 1, PAL.timberDark);
  fillBox(g, 109, FLOOR2_Y + 1, PLAN_D - 1, 110, FLOOR2_Y + 37, PLAN_D + 1, PAL.timberDark);

  function addWindow(axis, wallPos, cCenter, yBot, yTop, halfSpan, faceDir) {
    const w = halfSpan * 2;
    const h = yTop - yBot;
    if (axis === 'z') {
      clearBox(g, cCenter - halfSpan, yBot, wallPos - WALL_T, cCenter + halfSpan, yTop, wallPos + WALL_T);
      fillBox(g, cCenter - halfSpan - 2, yBot - 2, wallPos - 2, cCenter + halfSpan + 2, yBot - 1, wallPos + 2, PAL.timberDark);
      fillBox(g, cCenter - halfSpan - 2, yTop + 1, wallPos - 2, cCenter + halfSpan + 2, yTop + 2, wallPos + 2, PAL.timberDark);
      fillBox(g, cCenter - halfSpan - 2, yBot, wallPos - 1, cCenter - halfSpan - 1, yTop, wallPos + 1, PAL.timberMid);
      fillBox(g, cCenter + halfSpan + 1, yBot, wallPos - 1, cCenter + halfSpan + 2, yTop, wallPos + 1, PAL.timberMid);
      fillBox(g, cCenter, yBot, wallPos, cCenter, yTop, wallPos, PAL.timberDark);
      panes.push({
        gx: cCenter + 0.5, gy: (yBot + yTop) * 0.5, gz: wallPos + 0.5,
        size: [r4(w * VS), r4(h * VS)],
        rot: [0, faceDir > 0 ? 0 : Math.PI, 0],
        tint: 0x9fcce0,
      });
    } else {
      clearBox(g, wallPos - WALL_T, yBot, cCenter - halfSpan, wallPos + WALL_T, yTop, cCenter + halfSpan);
      fillBox(g, wallPos - 2, yBot - 2, cCenter - halfSpan - 2, wallPos + 2, yBot - 1, cCenter + halfSpan + 2, PAL.timberDark);
      fillBox(g, wallPos - 2, yTop + 1, cCenter - halfSpan - 2, wallPos + 2, yTop + 2, cCenter + halfSpan + 2, PAL.timberDark);
      fillBox(g, wallPos - 1, yBot, cCenter - halfSpan - 2, wallPos + 1, yTop, cCenter - halfSpan - 1, PAL.timberMid);
      fillBox(g, wallPos - 1, yBot, cCenter + halfSpan + 1, wallPos + 1, yTop, cCenter + halfSpan + 2, PAL.timberMid);
      fillBox(g, wallPos, yBot, cCenter, wallPos, yTop, cCenter, PAL.timberDark);
      panes.push({
        gx: wallPos + 0.5, gy: (yBot + yTop) * 0.5, gz: cCenter + 0.5,
        size: [r4(w * VS), r4(h * VS)],
        rot: [0, faceDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        tint: 0x9fcce0,
      });
    }
  }

  for (const wx of [54, 74, 126, 146]) addWindow('z', PLAN_D - 2, wx, FLOOR1_Y + 14, FLOOR1_Y + 34, 6, 1);
  for (const wz of [64, 112]) addWindow('x', PLAN_A + 2, wz, FLOOR1_Y + 14, FLOOR1_Y + 34, 7, -1);
  addWindow('x', PLAN_B - 2, 54, FLOOR1_Y + 14, FLOOR1_Y + 34, 7, 1);
  addWindow('x', PLAN_B - 2, 122, FLOOR1_Y + 14, FLOOR1_Y + 34, 7, 1);

  for (const wx of [48, 70, 130, 152]) addWindow('z', PLAN_D - 2, wx, FLOOR2_Y + 12, FLOOR2_Y + 36, 7, 1);
  for (const wx of [62, 100, 138]) addWindow('z', PLAN_C + 2, wx, FLOOR2_Y + 14, FLOOR2_Y + 34, 7, -1);
  for (const wz of [56, 88, 120]) addWindow('x', PLAN_A + 2, wz, FLOOR2_Y + 12, FLOOR2_Y + 36, 8, -1);
  addWindow('x', PLAN_B - 2, 54, FLOOR2_Y + 12, FLOOR2_Y + 36, 8, 1);
  addWindow('x', PLAN_B - 2, 122, FLOOR2_Y + 12, FLOOR2_Y + 36, 8, 1);

  // 11. Continuous Walkable 2-Flight L-Shaped Timber Staircase (rise=2, run=4, w=16, 26.6 deg)
  clearBox(g, 35, FLOOR2_Y - 3, 33, 53, PLATE - 2, 122);
  clearBox(g, 52, FLOOR2_Y - 3, 33, 85, PLATE - 2, 50);

  // Flight 1 (16 steps ascending North along West wall, x = 36..51, width 16)
  for (let s = 0; s < 16; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 122 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 36, FLOOR1_Y, sz0, 51, syTop - 1, sz1, PAL.timberDark);
    fillBox(g, 36, syTop, sz0, 51, syTop, sz1, PAL.timberLight);
    clearBox(g, 36, syTop + 1, sz0, 51, Math.min(PLATE - 2, syTop + 52), sz1);
  }

  // NW Mid-Landing (y = 44, x = 36..53, z = 34..58, grounded solidly)
  fillBox(g, 36, FLOOR1_Y, 34, 53, 43, 58, PAL.timberDark);
  fillBox(g, 36, 44, 34, 53, 44, 58, PAL.timberWarm);
  clearBox(g, 36, 45, 34, 53, PLATE - 2, 58);

  // Flight 2 (8 steps turning East along North wall, z = 34..49, width 16)
  for (let s = 0; s < 8; s += 1) {
    const syTop = 44 + (s + 1) * 2;
    const sx0 = 54 + s * 4;
    const sx1 = sx0 + 3;
    fillBox(g, sx0, FLOOR1_Y, 34, sx1, syTop - 1, 49, PAL.timberDark);
    fillBox(g, sx0, syTop, 34, sx1, syTop, 49, PAL.timberLight);
    clearBox(g, sx0, syTop + 1, 34, sx1, PLATE - 2, 49);
  }

  // Clear unobstructed bottom approach & top exit landings
  clearBox(g, 36, FLOOR1_Y + 1, 123, 72, FLOOR2_Y - 4, 142);
  clearBox(g, 86, FLOOR2_Y + 1, 34, 126, PLATE - 2, 68);

  // 2F Stairwell Protective Timber Balustrade (strictly outside stairwell cutout)
  fillBox(g, 53, FLOOR2_Y + 1, 51, 54, FLOOR2_Y + 14, 124, PAL.timberDark);
  clearBox(g, 53, FLOOR2_Y + 3, 53, 54, FLOOR2_Y + 12, 122);
  for (let bz = 55; bz <= 121; bz += 6) {
    fillBox(g, 53, FLOOR2_Y + 1, bz, 54, FLOOR2_Y + 13, bz + 1, PAL.timberWarm);
  }
  fillBox(g, 36, FLOOR2_Y + 1, 123, 54, FLOOR2_Y + 14, 124, PAL.timberDark);
  clearBox(g, 38, FLOOR2_Y + 3, 123, 52, FLOOR2_Y + 12, 124);
  for (let bx = 40; bx <= 50; bx += 5) {
    fillBox(g, bx, FLOOR2_Y + 1, 123, bx + 1, FLOOR2_Y + 13, 124, PAL.timberWarm);
  }
  fillBox(g, 53, FLOOR2_Y + 1, 51, 85, FLOOR2_Y + 14, 52, PAL.timberDark);
  clearBox(g, 55, FLOOR2_Y + 3, 51, 83, FLOOR2_Y + 12, 52);
  for (let bx = 57; bx <= 82; bx += 5) {
    fillBox(g, bx, FLOOR2_Y + 1, 51, bx + 1, FLOOR2_Y + 13, 52, PAL.timberWarm);
  }

  // 12. Interior Expedition Furnishings (all well clear of stairs, doorways & landings)
  fillBox(g, 132, FLOOR1_Y + 1, 120, 144, FLOOR1_Y + 12, 132, PAL.crateSand);
  fillBox(g, 132, FLOOR1_Y + 1, 120, 144, FLOOR1_Y + 2, 132, PAL.timberDark);
  fillBox(g, 132, FLOOR1_Y + 11, 120, 144, FLOOR1_Y + 12, 132, PAL.timberDark);
  fillBox(g, 146, FLOOR1_Y + 1, 122, 156, FLOOR1_Y + 10, 132, PAL.timberWarm);
  fillBox(g, 135, FLOOR1_Y + 13, 122, 143, FLOOR1_Y + 20, 130, PAL.crateSand);

  fillBox(g, 132, FLOOR1_Y + 1, 46, 134, FLOOR1_Y + 10, 48, PAL.timberDark);
  fillBox(g, 150, FLOOR1_Y + 1, 46, 152, FLOOR1_Y + 10, 48, PAL.timberDark);
  fillBox(g, 132, FLOOR1_Y + 1, 54, 134, FLOOR1_Y + 10, 56, PAL.timberDark);
  fillBox(g, 150, FLOOR1_Y + 1, 54, 152, FLOOR1_Y + 10, 56, PAL.timberDark);
  fillBox(g, 130, FLOOR1_Y + 11, 44, 154, FLOOR1_Y + 12, 58, PAL.timberLight);
  fillBox(g, 136, FLOOR1_Y + 13, 47, 148, FLOOR1_Y + 13, 55, PAL.parchment);

  fillBox(g, 132, FLOOR2_Y + 1, 42, 158, FLOOR2_Y + 6, 62, PAL.timberDark);
  fillBox(g, 134, FLOOR2_Y + 7, 44, 156, FLOOR2_Y + 10, 60, PAL.blanketTeal);
  fillBox(g, 134, FLOOR2_Y + 10, 44, 144, FLOOR2_Y + 11, 60, PAL.blanketAccent);
  fillBox(g, 150, FLOOR2_Y + 10, 46, 155, FLOOR2_Y + 13, 58, PAL.parchment);

  fillBox(g, 86, FLOOR2_Y + 1, 114, 88, FLOOR2_Y + 11, 124, PAL.timberDark);
  fillBox(g, 112, FLOOR2_Y + 1, 114, 114, FLOOR2_Y + 11, 124, PAL.timberDark);
  fillBox(g, 84, FLOOR2_Y + 12, 112, 116, FLOOR2_Y + 13, 126, PAL.timberWarm);
  fillBox(g, 90, FLOOR2_Y + 14, 114, 110, FLOOR2_Y + 14, 124, PAL.parchment);

  // 13. Anchored Copper Gallery & Interior Lanterns
  function addWallLantern(x, y, z, attachDx, attachDz) {
    fillBox(g, Math.min(x, x + attachDx), y + 3, Math.min(z, z + attachDz), Math.max(x, x + attachDx), y + 4, Math.max(z, z + attachDz), PAL.ironDark, MAT_METAL);
    fillBox(g, x - 1, y + 2, z - 1, x + 1, y + 3, z + 1, PAL.copperLamp, MAT_METAL);
    fillBox(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, PAL.copperLamp, MAT_METAL);
    fillBox(g, x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.lanternGlow, MAT_LAMP);
  }
  addWallLantern(85, FLOOR1_Y + 26, PLAN_D + 2, 0, -3);
  addWallLantern(115, FLOOR1_Y + 26, PLAN_D + 2, 0, -3);
  addWallLantern(86, FLOOR2_Y + 28, PLAN_D + 2, 0, -3);
  addWallLantern(114, FLOOR2_Y + 28, PLAN_D + 2, 0, -3);
  addWallLantern(44, FLOOR2_Y + 32, BAL_S - 4, 0, 3);
  addWallLantern(156, FLOOR2_Y + 32, BAL_S - 4, 0, 3);
  addWallLantern(100, FLOOR1_Y + 30, inC + 2, 0, -3);
  addWallLantern(100, FLOOR2_Y + 32, inC + 2, 0, -3);

  // 14. Windbreak Canvas Curtains along Cantilevered Gallery
  for (const cx of [32, 56, 144, 168]) {
    clothRaw.push({
      gx: cx, gy: FLOOR2_Y + 32, gz: BAL_S - 1,
      size: [0.85, 1.85], rot: [0, 0, 0], tint: PAL.curtainCanvas, amp: 0.05,
    });
  }
  for (const cz of [48, 76, 104, 132]) {
    clothRaw.push({
      gx: BAL_W + 1, gy: FLOOR2_Y + 32, gz: cz,
      size: [0.85, 1.85], rot: [0, Math.PI * 0.5, 0], tint: PAL.curtainCanvas, amp: 0.05,
    });
    if (cz < 72 || cz > 102) {
      clothRaw.push({
        gx: BAL_E - 1, gy: FLOOR2_Y + 32, gz: cz,
        size: [0.85, 1.85], rot: [0, -Math.PI * 0.5, 0], tint: PAL.curtainCanvas, amp: 0.05,
      });
    }
  }
  clothRaw.push(
    { gx: 89, gy: FLOOR2_Y + 26, gz: PLAN_D + 2, size: [0.42, 1.6], rot: [0, 0, 0], tint: PAL.pennantCrimson, amp: 0.05 },
    { gx: 111, gy: FLOOR2_Y + 26, gz: PLAN_D + 2, size: [0.42, 1.6], rot: [0, 0, 0], tint: PAL.pennantCrimson, amp: 0.05 },
  );

  // 15. Final Portal Clearance, Ground Pruning & Exact Bounds Alignment
  clearBox(g, 90, FLOOR1_Y + 1, PLAN_D - WALL_T, 110, FLOOR1_Y + 34, PLAN_D + 2);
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
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,11.625,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.3,"hz":4.15,"floorY":0,"ceiling":9.8812}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.9375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1156,"y":0,"z":-0.0281},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1156,"y":0,"z":-0.7781},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1156,"y":0,"z":-0.0281},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1156,"y":0,"z":-0.2337},"yaw":3.1416},"contactLocal":{"position":{"x":1.1156,"y":0,"z":-0.9337},"yaw":3.1416},"exitLocal":{"position":{"x":1.1156,"y":0,"z":-0.2337},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.8375},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.9875},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.8375},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.0375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1156,0,-0.7781],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1156,0,-0.9337],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.9875]}]});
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
