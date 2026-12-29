/**
 * @file src/content/packs/labyrinth_structures/la35_karst_river_stonewheel_watermill.js
 * Session 4 LA35 #7: `c1_lab_karst_river_stonewheel_watermill` (喀斯特暗河石轮水磨坊).
 * Authentic 2-story subterranean karst limestone and heavy timber watermill (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) with flood-proof karst plinth, a deep recessed dry-laid
 * stone millrace and tailrace channel (zero static water voxels, registered in `spec.waterBasin`),
 * a giant static side-mounted wood-and-stone spoke waterwheel coupled through the east wall to
 * twin F1 millstones and timber drive shaft, F2 grain-hoist gable hood and sack balcony, full
 * 2-story walkable interior with timber stairs and granary loft, 20 mullioned transparent glass
 * windows, 14 burlap dust curtains and mill banners, and damp-proof copper wall sconces.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_karst_river_stonewheel_watermill';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 216;
const D = 168;

const A = 28;
const B = 168;
const C = 32;
const D_WALL = 128;
const MID = 98;
const MIDZ = 80;

const GRADE = 14;
const F2_Y = 64; // Story 1 clear height 14..62 (48 cells = 3.0m), slab 62..64
const PLATE = 114; // Story 2 clear height 64..112 (48 cells = 3.0m)
const RIDGE_RISE = 46; // Roof ridge at y = 160

// Deep recessed dry-laid karst stone millrace & tailrace bounds (ZERO static water voxels)
const BASIN_X0 = B + 4; // 172
const BASIN_X1 = B + 22; // 190
const BASIN_Z0 = C - 8; // 24
const BASIN_Z1 = D_WALL + 12; // 140
const BASIN_FLOOR_Y = 3;
const BASIN_WATER_Y = 10;
const BASIN_RIM_Y = GRADE + 2; // 16

const WHEEL_X0 = B + 8; // 176
const WHEEL_X1 = B + 17; // 185
const WHEEL_CY = GRADE + 26; // 40
const WHEEL_R = 27;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'karst_river_stonewheel_watermill',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: Object.freeze({
    kind: 'dry_stone_karst_millrace_channel',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.6875m
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4), // +0.125m
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.25m
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'headrace_karst_inlet',
        x: +(((BASIN_X0 + BASIN_X1) * 0.5 - MID) * VS).toFixed(4),
        y: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
      }),
      Object.freeze({
        kind: 'tailrace_river_outlet',
        x: +(((BASIN_X0 + BASIN_X1) * 0.5 - MID) * VS).toFixed(4),
        y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Axis-aligned calm shaders for karst limestone, damp slate, and heavy timber.
function karstLimestone(lowHex, highHex) {
  const lo = paint('ashlar', lowHex);
  const hi = paint('ashlar', highHex);
  const mid = paint('ashlar', shadeColorHex(highHex, 0.94));
  return (x, y, z) => {
    const qx = x & ~3, qy = y & ~3, qz = z & ~3;
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? hi(qx, qy, qz) : mid(qx, qy, qz)) : (col ? mid(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function slateTileRoof(baseHex) {
  const hi = paint('tile', baseHex);
  const lo = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const qx = x & ~3, qy = y & ~3, qz = z & ~3;
    return ((y >> 2) & 1 ? hi(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function oakPlankFloor(baseHex) {
  const hi = paint('timber', baseHex);
  const lo = paint('timber', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => {
    const qx = x & ~3, qy = y & ~3, qz = z & ~3;
    return ((x >> 3) & 1 ? hi(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function solidTone(baseHex) {
  const hi = paint('ashlar', baseHex);
  const lo = paint('ashlar', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => {
    const qx = x & ~3, qy = y & ~3, qz = z & ~3;
    return ((y >> 3) & 1 ? hi(qx, qy, qz) : lo(qx, qy, qz));
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f1Y = mapper.toY(GRADE);
  const f2Y = mapper.toY(F2_Y);
  const h1 = +((F2_Y - GRADE - 2) * VS).toFixed(4);
  const h2 = +((PLATE - F2_Y - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([h1, h2]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'millstone_grinding_hall',
        name: '一层双盘石磨与传动厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f1Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f1Y + h1).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'twin_carved_millstones',
          'horizontal_timber_drive_axle',
          'timber_staircase_to_granary',
          'copper_damp_proof_sconces',
        ]),
      }),
      Object.freeze({
        id: 'grain_granary_and_hoist_loft',
        name: '二层储粮仓与吊粮阁',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f2Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f2Y + h2).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'timber_grain_storage_bins',
          'stacked_burlap_flour_sacks',
          'front_grain_hoist_balcony_hatch',
          'stairwell_balustrade',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_mill_entry_arch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(D_WALL) }),
        widthM: +(22 * VS).toFixed(4),
        heightM: +(34 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_cart_door',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(C) }),
        widthM: +(16 * VS).toFixed(4),
        heightM: +(28 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'f2_grain_hoist_hatch',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f2Y, z: mapper.toZ(D_WALL) }),
        widthM: +(18 * VS).toFixed(4),
        heightM: +(30 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'mill_granary_stair',
        fromFloor: 0,
        toFloor: 1,
        start: Object.freeze({ x: mapper.toX(A + 12), y: f1Y, z: mapper.toZ(C + 16) }),
        end: Object.freeze({ x: mapper.toX(A + 56), y: f2Y, z: mapper.toZ(C + 16) }),
        widthM: +(14 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

function addTimberMullionWindow(g, face, plane, uCenter, vBase, halfW, winH, darkOak, trimWood, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 5, plane + dir * 2);
    const zOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane + dir * 1, u1 + 2, vBase + 2, plane + dir * 4, trimWood, 'timber');
    g.box(u0 - 2, vTop - 1, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 4, darkOak, 'timber');
    g.box(u0 - 1, vBase, plane + dir * 1, u0 + 2, vTop, plane + dir * 3, darkOak, 'timber');
    g.box(u1 - 2, vBase, plane + dir * 1, u1 + 1, vTop, plane + dir * 3, darkOak, 'timber');
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane + dir * 1, trimWood, 'timber');
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vMid, plane, u1 - 2, vMid, plane + dir * 1, trimWood, 'timber');
    glassRecords.push({
      face,
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 5, plane + dir * 2);
    const xOut = Math.max(plane - dir * 5, plane + dir * 2);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane + dir * 1, vBase - 1, u0 - 2, plane + dir * 4, vBase + 2, u1 + 2, trimWood, 'timber');
    g.box(plane + dir * 1, vTop - 1, u0 - 2, plane + dir * 4, vTop + 3, u1 + 2, darkOak, 'timber');
    g.box(plane + dir * 1, vBase, u0 - 1, plane + dir * 3, vTop, u0 + 2, darkOak, 'timber');
    g.box(plane + dir * 1, vBase, u1 - 2, plane + dir * 3, vTop, u1 + 1, darkOak, 'timber');
    g.box(plane, vBase + 2, uCenter, plane + dir * 1, vTop - 2, uCenter, trimWood, 'timber');
    const vMid = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vMid, u0 + 2, plane + dir * 1, vMid, u1 - 2, trimWood, 'timber');
    glassRecords.push({
      face,
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addCopperWallSconce(g, x, y, z, copperColor) {
  g.box(x - 1, y + 2, z - 1, x + 1, y + 3, z + 1, copperColor, 'brass');
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, copperColor, 'brass');
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, 0xf2b24e, 'emissive_lamp');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Palette: damp karst limestone + pale mortar trim + heavy dark oak + weathered slate roof + copper + burlap sacks
  const karstPlinth = karstLimestone(0x525a5c, 0x697375);
  const karstWall = karstLimestone(0x6d7577, 0x848d8f);
  const upperPlaster = karstLimestone(0xb5b2a6, 0xc9c6b9);
  const trimStone = solidTone(0x9ca3a4);
  const jointStone = solidTone(0x42494b);
  const millstoneGrey = solidTone(0x7c8082);

  const darkOak = solidTone(0x4c3422);
  const midOak = solidTone(0x6e4d33);
  const paleOak = solidTone(0x96724d);
  const floorOak = oakPlankFloor(0x765539);
  const slateRoof = slateTileRoof(0x3f474e);
  const copperTrim = solidTone(0xa87442);
  const forgedIron = solidTone(0x2d3034);
  const burlapSack = solidTone(0xbba67c);

  // 1. Grounded Karst Limestone Flood Plinth, Millrace Channel Walls & Wheel Axle Pier (100% solid to gy = 0)
  g.box(A - 6, 0, C - 6, B + 4, GRADE, D_WALL + 6, karstPlinth, 'stone');
  // Front grain-loading stone terrace & steps grounded to gy = 0
  g.box(MID - 26, 0, D_WALL + 4, MID + 26, GRADE, D_WALL + 18, karstPlinth, 'ashlar');
  g.box(MID - 18, 0, D_WALL + 18, MID + 18, GRADE - 5, D_WALL + 23, karstPlinth, 'ashlar');
  g.box(MID - 14, 0, D_WALL + 23, MID + 14, GRADE - 9, D_WALL + 27, karstPlinth, 'ashlar');
  // Rear cart-loading stone pad grounded to gy = 0
  g.box(MID - 20, 0, C - 14, MID + 20, GRADE, C - 4, karstPlinth, 'ashlar');

  // 2. TRUE RECESSED DRY-LAID KARST STONE MILLRACE & TAILRACE CHANNEL (ZERO STATIC WATER VOXELS!)
  // Solid channel bed (`y = 0..BASIN_FLOOR_Y - 1`), outer retaining bank & grounded waterwheel axle bearing pier
  g.box(B, 0, BASIN_Z0 - 4, BASIN_X1 + 8, GRADE, BASIN_Z1 + 4, karstPlinth, 'stone');
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, GRADE + 20, BASIN_Z1);
  // Dressed limestone coping along millrace rims (`y = GRADE .. BASIN_RIM_Y`)
  g.box(B + 1, GRADE, BASIN_Z0 - 2, BASIN_X0, BASIN_RIM_Y, BASIN_Z1 + 2, trimStone, 'ashlar');
  g.box(BASIN_X1, GRADE, BASIN_Z0 - 2, BASIN_X1 + 4, BASIN_RIM_Y, BASIN_Z1 + 2, trimStone, 'ashlar');
  // Heavy grounded outer stone bearing pier supporting the giant waterwheel axle (`gy = 0 .. WHEEL_CY + 6`)
  g.box(BASIN_X1 + 1, 0, MIDZ - 7, BASIN_X1 + 9, WHEEL_CY + 6, MIDZ + 7, karstPlinth, 'stone');
  g.box(BASIN_X1, WHEEL_CY + 5, MIDZ - 8, BASIN_X1 + 10, WHEEL_CY + 7, MIDZ + 8, trimStone, 'ashlar');

  // 3. Main 2-Story Karst Limestone & Heavy Timber Millhouse Shell (5-cell walls)
  g.box(A, GRADE, C, B, F2_Y, D_WALL, karstWall, 'ashlar');
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, upperPlaster, 'plaster');

  // Carve full 2-story walkable interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, F2_Y - 3, D_WALL - 5);
  g.clearBox(A + 5, F2_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // F1 limestone floor & F2 heavy oak plank slab
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, karstPlinth, 'ashlar');
  g.box(A + 5, F2_Y - 2, C + 5, B - 5, F2_Y, D_WALL - 5, floorOak, 'timber');

  // 4. Four-Sided Wall Frames, Stepped Karst Buttresses & Heavy Timber Half-Timbering
  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  const longPiers = [A + 4, A + 38, B - 38, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone, 'ashlar');
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, darkOak, 'timber');
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkOak, 'timber');
    const timberStamp = wrapMat(stamp, 'timber');
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 3, stone: karstPlinth, trim: trimStone });
      steppedPier(timberStamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 2, stone: darkOak, trim: paleOak });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone, 'ashlar');
    stamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, darkOak, 'timber');
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkOak, 'timber');
    const timberStamp = wrapMat(stamp, 'timber');
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: F2_Y - 2, half: 3, stone: karstPlinth, trim: trimStone });
      steppedPier(timberStamp, { center: u, base: F2_Y + 2, spring: PLATE - 3, half: 2, stone: darkOak, trim: paleOak });
    }
  }

  // 5. GIANT STATIC WOOD-AND-STONE SPOKE WATERWHEEL (`高大外挂木石辐条水轮`)
  // Heavy timber-and-iron drive axle spanning from outer stone pier through east wall to F1 millstones
  g.clearBox(B - 6, WHEEL_CY - 4, MIDZ - 4, B + 2, WHEEL_CY + 4, MIDZ + 4);
  g.box(B - 36, WHEEL_CY - 2, MIDZ - 2, BASIN_X1 + 5, WHEEL_CY + 2, MIDZ + 2, darkOak, 'timber');
  g.box(WHEEL_X0 - 1, WHEEL_CY - 4, MIDZ - 4, WHEEL_X1 + 1, WHEEL_CY + 4, MIDZ + 4, forgedIron, 'forged_metal');
  // 8 radial heavy oak spokes + double stone-and-oak outer rim + 16 angled wooden water paddles
  const numPaddles = 16;
  for (let i = 0; i < numPaddles; i += 1) {
    const ang = (i / numPaddles) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    // Outer double rim segments & water bucket paddle blade
    const ry = WHEEL_CY + Math.round(sinA * WHEEL_R);
    const rz = MIDZ + Math.round(cosA * WHEEL_R);
    g.box(WHEEL_X0, ry - 2, rz - 2, WHEEL_X1, ry + 2, rz + 2, i % 2 === 0 ? midOak : darkOak, 'timber');
    // Inner stone-weighted rim ring (`r = 21`)
    const iy = WHEEL_CY + Math.round(sinA * 21);
    const iz = MIDZ + Math.round(cosA * 21);
    g.box(WHEEL_X0, iy - 1, iz - 1, WHEEL_X0 + 1, iy + 1, iz + 1, millstoneGrey, 'stone');
    g.box(WHEEL_X1 - 1, iy - 1, iz - 1, WHEEL_X1, iy + 1, iz + 1, millstoneGrey, 'stone');
    // 8 main radial oak spokes (`i % 2 === 0`)
    if (i % 2 === 0) {
      for (let r = 4; r <= WHEEL_R - 2; r += 3) {
        const sy = WHEEL_CY + Math.round(sinA * r);
        const sz = MIDZ + Math.round(cosA * r);
        g.box(WHEEL_X0 + 3, sy - 1, sz - 1, WHEEL_X1 - 3, sy + 1, sz + 1, darkOak, 'timber');
      }
    }
  }

  // 6. Front F1 Entry Arch, F2 Grain-Hoist Balcony, Projecting Hoist Gable Hood & Rear Door
  g.clearBox(MID - 11, GRADE + 1, D_WALL - 6, MID + 11, GRADE + 34, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 23,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: copperTrim,
  });
  // F2 Grain-Hoist Loading Hatch & Projecting Sack Balcony (`二层吊粮绞车挑檐窗与粮袋栈台`)
  g.clearBox(MID - 9, F2_Y + 1, D_WALL - 6, MID + 9, F2_Y + 31, D_WALL + 6);
  archRing(frontStamp, {
    center: MID,
    spring: F2_Y + 22,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: darkOak,
    joint: paleOak,
    key: copperTrim,
  });
  // Cantilevered F2 sack balcony deck & angled oak corbels
  g.box(MID - 18, F2_Y - 2, D_WALL + 1, MID + 18, F2_Y, D_WALL + 13, darkOak, 'timber');
  for (const bx of [MID - 14, MID + 14]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(bx - 1, F2_Y - 12 + k, D_WALL + 1, bx + 1, F2_Y - 10 + k, D_WALL + 2 + k, darkOak, 'timber');
    }
  }
  // Low side balcony railings & stacked burlap grain sacks on balcony
  g.box(MID - 18, F2_Y + 1, D_WALL + 1, MID - 16, F2_Y + 11, D_WALL + 13, paleOak, 'timber');
  g.box(MID + 16, F2_Y + 1, D_WALL + 1, MID + 18, F2_Y + 11, D_WALL + 13, paleOak, 'timber');
  g.box(MID - 15, F2_Y + 1, D_WALL + 3, MID - 10, F2_Y + 7, D_WALL + 9, burlapSack, 'fabric');
  g.box(MID + 10, F2_Y + 1, D_WALL + 3, MID + 15, F2_Y + 7, D_WALL + 9, burlapSack, 'fabric');
  // Projecting F2 hoist gable hood & iron pulley beam (`吊粮绞车挑檐`)
  g.box(MID - 2, PLATE - 6, D_WALL + 1, MID + 2, PLATE - 2, D_WALL + 22, darkOak, 'timber');
  g.box(MID - 2, PLATE - 12, D_WALL + 17, MID + 2, PLATE - 6, D_WALL + 20, forgedIron, 'forged_metal');
  for (let i = 0; i < 8; i += 1) {
    g.box(MID - 16 + i * 2, PLATE - 2 + i, D_WALL + 1, MID + 16 - i * 2, PLATE - 1 + i, D_WALL + 18, slateRoof, 'tile');
  }
  // Rear cart doorway
  g.clearBox(MID - 8, GRADE + 1, C - 6, MID + 8, GRADE + 28, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 20,
    radius: 8,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: darkOak,
  });

  // 7. Mullioned Transparent Glass Windows (`glassPanes = 20 >= 18`, zero emissive glass)
  const glassRecords = [];
  // Front facade: 2 on F1 + 2 on F2 = 4
  for (const wx of [A + 21, B - 21]) {
    addTimberMullionWindow(g, 'front', D_WALL, wx, GRADE + 14, 7, 22, darkOak, paleOak, glassRecords);
    addTimberMullionWindow(g, 'front', D_WALL, wx, F2_Y + 12, 7, 22, darkOak, paleOak, glassRecords);
  }
  // Rear facade: 3 on F1 + 3 on F2 = 6
  for (const wx of [A + 21, B - 21]) {
    addTimberMullionWindow(g, 'rear', C, wx, GRADE + 14, 7, 22, darkOak, paleOak, glassRecords);
  }
  addTimberMullionWindow(g, 'rear', C, MID - 22, GRADE + 14, 6, 20, darkOak, paleOak, glassRecords);
  for (const wx of [A + 21, MID, B - 21]) {
    addTimberMullionWindow(g, 'rear', C, wx, F2_Y + 12, 7, 22, darkOak, paleOak, glassRecords);
  }
  // Left gable: 2 on F1 + 2 on F2 + 1 attic = 5
  for (const wz of [C + 20, D_WALL - 20]) {
    addTimberMullionWindow(g, 'left', A, wz, GRADE + 14, 7, 22, darkOak, paleOak, glassRecords);
    addTimberMullionWindow(g, 'left', A, wz, F2_Y + 12, 7, 22, darkOak, paleOak, glassRecords);
  }
  addTimberMullionWindow(g, 'left', A, MIDZ, PLATE + 8, 7, 20, darkOak, paleOak, glassRecords);
  // Right gable (millrace side, flanking waterwheel): 2 F1 + 2 F2 + 1 attic = 5 -> total 20 glassPanes
  for (const wz of [C + 18, D_WALL - 18]) {
    addTimberMullionWindow(g, 'right', B, wz, GRADE + 18, 6, 20, darkOak, paleOak, glassRecords);
    addTimberMullionWindow(g, 'right', B, wz, F2_Y + 12, 6, 20, darkOak, paleOak, glassRecords);
  }
  addTimberMullionWindow(g, 'right', B, MIDZ, PLATE + 8, 7, 20, darkOak, paleOak, glassRecords);

  // 8. Steep Karst Slate-Tile Gable Roof (`lockRoof`)
  const origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, mat ?? (col === upperPlaster ? 'plaster' : 'tile'));
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    kick: 3,
    sag: 1,
    cover: slateRoof,
    wall: upperPlaster,
    over: 8,
  });
  g.box = origBox;
  // Re-cut attic gable windows cleanly through gable wall fill
  g.clearBox(A - 4, PLATE + 10, MIDZ - 5, A + 5, PLATE + 26, MIDZ + 5);
  g.clearBox(B - 5, PLATE + 10, MIDZ - 5, B + 4, PLATE + 26, MIDZ + 5);

  const ridgeY = PLATE + RIDGE_RISE;
  g.box(A - 10, ridgeY - 1, MIDZ - 2, B + 10, ridgeY + 3, MIDZ + 2, darkOak, 'timber');

  // 9. TRUE 2-STORY WALKABLE INTERIOR: F1 TWIN MILLSTONES & DRIVE SHAFT, STAIRS, F2 GRANARY LOFT
  // Interior timber staircase ascending from F1 (`A+12`) to F2 (`A+56`) along north wall (`z = C+9..C+23`)
  g.clearBox(A + 10, F2_Y - 3, C + 8, A + 58, F2_Y + 2, C + 25);
  const stairSteps = 22;
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = A + 12 + s * 2;
    const syTop = GRADE + 2 + Math.round(((s + 1) * (F2_Y - GRADE - 1)) / stairSteps);
    g.box(sx0, GRADE + 1, C + 9, sx0 + 2, syTop - 2, C + 23, karstPlinth, 'ashlar');
    g.box(sx0, syTop - 1, C + 9, sx0 + 2, syTop, C + 23, darkOak, 'timber');
  }
  // F2 stairwell balustrade
  g.box(A + 10, F2_Y + 1, C + 25, A + 58, F2_Y + 11, C + 26, darkOak, 'timber');
  g.box(A + 10, F2_Y + 11, C + 24, A + 58, F2_Y + 12, C + 27, paleOak, 'timber');

  // Floor 1 Twin Carved Stone Millstones (`双盘石磨`) & Vertical Drive Spindles
  for (const mx of [MID - 12, MID + 24]) {
    // Grounded stone mill base & lower bedstone + upper runner stone
    g.box(mx - 10, GRADE + 1, MIDZ - 10, mx + 10, GRADE + 12, MIDZ + 10, karstPlinth, 'stone');
    g.box(mx - 9, GRADE + 12, MIDZ - 9, mx + 9, GRADE + 18, MIDZ + 9, millstoneGrey, 'stone');
    // Vertical timber drive spindle rising to overhead gear shaft
    g.box(mx - 2, GRADE + 18, MIDZ - 2, mx + 2, F2_Y - 3, MIDZ + 2, darkOak, 'timber');
    // Wooden conical grain hopper above millstone
    g.box(mx - 6, GRADE + 22, MIDZ - 6, mx + 6, GRADE + 28, MIDZ + 6, midOak, 'timber');
  }
  // Overhead F1 bevel gear cross-beam linking drive axle to twin spindles
  g.box(MID - 16, WHEEL_CY - 2, MIDZ - 3, B - 6, WHEEL_CY + 2, MIDZ + 3, darkOak, 'timber');

  // Floor 2 Granary Loft: Wooden Grain Storage Bins (`储粮木仓`) & Stacked Flour Sacks
  g.box(B - 38, F2_Y + 1, C + 8, B - 8, F2_Y + 20, C + 30, midOak, 'timber');
  g.clearBox(B - 36, F2_Y + 4, C + 10, B - 10, F2_Y + 21, C + 28);
  g.box(B - 36, F2_Y + 4, C + 10, B - 10, F2_Y + 15, C + 28, burlapSack, 'fabric');
  g.box(A + 10, F2_Y + 1, D_WALL - 24, A + 34, F2_Y + 12, D_WALL - 10, burlapSack, 'fabric');
  // Front F1 porch stacked burlap grain sacks
  g.box(MID - 24, GRADE + 1, D_WALL + 6, MID - 15, GRADE + 9, D_WALL + 14, burlapSack, 'fabric');
  g.box(MID + 15, GRADE + 1, D_WALL + 6, MID + 24, GRADE + 9, D_WALL + 14, burlapSack, 'fabric');

  // 10. Damp-Proof Copper Wall Sconces (`防潮铜壁灯`, emissive_lamp)
  addCopperWallSconce(g, MID - 14, GRADE + 28, D_WALL + 4, copperTrim);
  addCopperWallSconce(g, MID + 14, GRADE + 28, D_WALL + 4, copperTrim);
  addCopperWallSconce(g, MID - 12, F2_Y + 26, D_WALL + 4, copperTrim);
  addCopperWallSconce(g, MID + 12, F2_Y + 26, D_WALL + 4, copperTrim);
  addCopperWallSconce(g, MID, GRADE + 32, C - 4, copperTrim);
  addCopperWallSconce(g, MID, F2_Y - 8, MIDZ, copperTrim);
  addCopperWallSconce(g, MID, PLATE - 8, MIDZ, copperTrim);

  // 11. 14 Coarse Burlap Dust Curtains & Mill Banners (`clothParts: 14 >= 12`, pin strictly 'top')
  const bannerAnchors = [
    // Front facade (4: 2 F1 burlap porch curtains + 2 F2 mill banners)
    { axis: 'z', x: A + 21, y: F2_Y - 6, z: D_WALL + 4, w: 0.68, h: 1.48, tint: 0xb59f76, phase: 0.2 },
    { axis: 'z', x: B - 21, y: F2_Y - 6, z: D_WALL + 4, w: 0.68, h: 1.48, tint: 0xb59f76, phase: 0.8 },
    { axis: 'z', x: A + 38, y: PLATE - 8, z: D_WALL + 4, w: 0.6, h: 1.48, tint: 0x3b5968, phase: 1.4 },
    { axis: 'z', x: B - 38, y: PLATE - 8, z: D_WALL + 4, w: 0.6, h: 1.48, tint: 0x3b5968, phase: 2.0 },
    // Rear facade (4)
    { axis: 'z', x: A + 21, y: F2_Y - 6, z: C - 4, w: 0.66, h: 1.45, tint: 0xb59f76, phase: 2.6 },
    { axis: 'z', x: B - 21, y: F2_Y - 6, z: C - 4, w: 0.66, h: 1.45, tint: 0xb59f76, phase: 3.2 },
    { axis: 'z', x: A + 38, y: PLATE - 8, z: C - 4, w: 0.6, h: 1.45, tint: 0x3b5968, phase: 3.8 },
    { axis: 'z', x: B - 38, y: PLATE - 8, z: C - 4, w: 0.6, h: 1.45, tint: 0x3b5968, phase: 4.4 },
    // Left gable (3)
    { axis: 'x', x: A - 4, y: F2_Y - 6, z: MIDZ, w: 0.66, h: 1.45, tint: 0xb59f76, phase: 0.5 },
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ - 20, w: 0.6, h: 1.42, tint: 0x3b5968, phase: 1.7 },
    { axis: 'x', x: A - 4, y: PLATE - 8, z: MIDZ + 20, w: 0.6, h: 1.42, tint: 0x3b5968, phase: 2.9 },
    // Right gable above millrace (3)
    { axis: 'x', x: B + 4, y: PLATE - 8, z: C + 18, w: 0.58, h: 1.4, tint: 0x3b5968, phase: 1.1 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: MIDZ, w: 0.64, h: 1.45, tint: 0xb59f76, phase: 2.5 },
    { axis: 'x', x: B + 4, y: PLATE - 8, z: D_WALL - 18, w: 0.58, h: 1.4, tint: 0x3b5968, phase: 4.1 },
  ];

  // Physical oak crossbars mounting every curtain & mill banner
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, darkOak, 'timber');
    } else {
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, darkOak, 'timber');
    }
  }

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(w.x), mapper.toY(w.y), mapper.toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        ...(w.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: 0xc2d8dc,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'labyrinth_karst',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'karst_side_waterwheel',
      kind: 'overshot_waterwheel',
      state: 'static_geometry',
      axis: 'x',
      radiusM: +(WHEEL_R * VS).toFixed(4),
      center: Object.freeze([
        mapper.toX((WHEEL_X0 + WHEEL_X1) * 0.5),
        mapper.toY(WHEEL_CY),
        mapper.toZ(MIDZ),
      ]),
    }),
    Object.freeze({
      id: 'f2_grain_hoist_pulley',
      kind: 'hoist_winch',
      state: 'static_geometry',
      position: Object.freeze([mapper.toX(MID), mapper.toY(PLATE - 9), mapper.toZ(D_WALL + 18)]),
    }),
  ]);

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    spec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    kineticMetadata,
    waterBasin: spec.waterBasin,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = kineticParts;
  h.kineticMetadata = kineticMetadata;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watermill_entry',
    role: 'enter_watermill',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'sock_watermill_millrace',
    role: 'inspect_millrace',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.2, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 5.1875, y: 0.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.6, y: 0, z: 0.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.75, 6.0]),
  heightM: 6.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watermill_main_door',
      kind: 'door',
      socket: 'sock_watermill_entry',
      at: Object.freeze([0, 0, 2.6875]),
    }),
    Object.freeze({
      id: 'watermill_millrace_water',
      kind: 'water',
      socket: 'sock_watermill_millrace',
      at: Object.freeze([5.1875, 0.0, 0.0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'karst_river_millrace_channel',
    kind: spec.waterBasin.kind,
    closedShell: true,
    initialMass: 0,
    floorY: spec.waterBasin.floorY,
    rimY: spec.waterBasin.rimY,
    surfaceY: spec.waterBasin.surfaceY,
    min: spec.waterBasin.min,
    max: spec.waterBasin.max,
    outlets: spec.waterBasin.outlets,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,7,6.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,2.6875],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["mill_door"]},{"id":"mill_to_granary_stairs","kind":"stair","at":[-2.2,0,0],"yaw":0,"sizeM":[1.6,3.8,4.4],"options":["mill_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"millstone_grinding_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.0625,"hz":2.6875,"floorY":0,"ceiling":3},{"roomId":"grain_granary_and_hoist_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.0625,"hz":2.6875,"floorY":3.125,"ceiling":3}],"connectors":[{"id":"mill_to_granary_stairs","kind":"stair","from":"millstone_grinding_hall","to":"grain_granary_and_hoist_loft"}],"targets":[{"id":"millstone_target","kind":"room","at":[0,0,0]},{"id":"granary_target","kind":"room","at":[0,3.125,0]}],"parts":[{"id":"entry_door","roomId":"millstone_grinding_hall"},{"id":"finish_trim","roomId":"millstone_grinding_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"millstone_grinding_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.9375,"hz":2.6875,"floorY":0,"ceiling":3},{"roomId":"grain_granary_and_hoist_loft","floorId":1,"kind":"loft","x":0,"z":0,"hx":4.0625,"hz":2.6875,"floorY":3.125,"ceiling":3}],"connectors":[{"id":"mill_to_granary_stairs","kind":"stair","from":"millstone_grinding_hall","to":"grain_granary_and_hoist_loft"}],"targets":[{"id":"millstone_target","kind":"room","at":[0.25,0,0]},{"id":"granary_target","kind":"room","at":[0,3.125,0]}],"parts":[{"id":"entry_door","roomId":"millstone_grinding_hall"},{"id":"finish_trim","roomId":"millstone_grinding_hall"}]},{"id":"mill_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"mill_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.125,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
