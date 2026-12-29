/**
 * LA12 Seat 2 - Civic Plaza Stepped Fountain and Sun-Dial Obelisk
 * (c1_settle_landmark_stepped_plaza_fountain_obelisk / 市政广场阶梯涌泉方尖碑)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Solid Grounded Foundation & Three-Tier Octagonal Ceremonial Plinth:
 *     1.0m solid dressed-granite subterranean cistern foundation skirt (minY = -1.0m),
 *     three-tier stepped octagonal granite plaza podium with four wide cardinal
 *     ceremonial staircases, carved cheek-walls, bronze-capped newel bollards, and
 *     an all-around walkable granite promenade deck.
 *  2. Zero-Water-Voxel Dry-Masonry Dual-Tier Fountain Basins:
 *     - Lower deep octagonal civic fountain basin with radial compass mosaic floor,
 *       molded coping rim, sculpted relief panels, and eight corner balustrade piers.
 *     - Four upper cardinal projecting cascade stone troughs with notched spillway
 *       lips and four sculpted forged-bronze beast-head spouts plus diagonal nozzles.
 *     All basin floor/rim/waterLevelY bounds and spout/nozzle 3D world coordinates
 *     are exported in `interiorMeta.waterBasins` for Turn 14 procedural 3D water.
 *  3. Towering Tapered Inscribed Granite Obelisk:
 *     Stepped civic pedestal with four recessed bronze crest medallions, tapered
 *     granite shaft with vertical inscription grooves and sundial meridian accents,
 *     three riveted gilded-bronze collar bands, gilded pyramidion, luminous crystal
 *     beacon cage, and bronze lightning crown spire.
 *  4. Four Corner Bronze Lantern Standards & Eight Ceremonial Banner Poles:
 *     Four corner fluted bronze lamp standards with glass lantern cages (`glassPanes`),
 *     four diagonal carved plaza benches, and eight royal highway banner poles with
 *     hanging ceremonial pennants (`clothParts`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_stepped_plaza_fountain_obelisk';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean granite foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 176;
const DIM_Y = 184;
const DIM_Z = 176;

const CX = 88;
const CZ = 88;

const PLAN_A = 20;
const PLAN_B = 156;
const PLAN_C = 20;
const PLAN_D = 156;

const WALK_Y = 24; // +0.50m walkable ceremonial promenade around fountain
const PEDESTAL_TOP_Y = 64; // +3.00m obelisk pedestal cornice
const PLATE = 96; // +5.00m primary facade relief envelope ceiling

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '市政广场阶梯涌泉方尖碑',
  nameEn: 'Civic Plaza Stepped Fountain and Sun-Dial Obelisk',
  districtId: 'kingdom_morningstar_civic_plaza',
  paletteKey: 'morningstar_granite_bronze',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 48 / 16,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const WALK_M = toY(WALK_Y);
const PEDESTAL_M = toY(PEDESTAL_TOP_Y);
const OBELISK_APEX_M = toY(176);

const STORY1_H = +((PEDESTAL_TOP_Y - WALK_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - PEDESTAL_TOP_Y) * VS).toFixed(4);

/**
 * Exact 3D dry-masonry water basin cavity & spout/nozzle coordinates (world meters)
 * for Turn 14 procedural 3D water hookup. Strictly zero water voxels are baked.
 */
const WATER_BASINS = Object.freeze([
  Object.freeze({
    id: 'main_octagonal_plaza_basin',
    kind: 'octagonal_fountain_basin',
    shape: 'octagon',
    center: Object.freeze({ x: toX(CX), z: toZ(CZ) }),
    innerRadiusM: +(33 * VS).toFixed(4),
    floorY: toY(20),
    rimY: toY(36),
    waterLevelY: toY(33.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CX - 33), y: toY(20), z: toZ(CZ - 33) }),
      max: Object.freeze({ x: toX(CX + 33), y: toY(36), z: toZ(CZ + 33) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'diag_trickle_nw', x: toX(CX - 17), y: toY(38), z: toZ(CZ - 17), dir: Object.freeze([-0.707, -0.35, -0.707]) }),
      Object.freeze({ id: 'diag_trickle_ne', x: toX(CX + 17), y: toY(38), z: toZ(CZ - 17), dir: Object.freeze([0.707, -0.35, -0.707]) }),
      Object.freeze({ id: 'diag_trickle_sw', x: toX(CX - 17), y: toY(38), z: toZ(CZ + 17), dir: Object.freeze([-0.707, -0.35, 0.707]) }),
      Object.freeze({ id: 'diag_trickle_se', x: toX(CX + 17), y: toY(38), z: toZ(CZ + 17), dir: Object.freeze([0.707, -0.35, 0.707]) }),
    ]),
    nozzles: Object.freeze([
      Object.freeze({ id: 'basin_ring_jet_nw', x: toX(CX - 25), y: toY(22), z: toZ(CZ - 25), dir: Object.freeze([0.3, 1, 0.3]) }),
      Object.freeze({ id: 'basin_ring_jet_ne', x: toX(CX + 25), y: toY(22), z: toZ(CZ - 25), dir: Object.freeze([-0.3, 1, 0.3]) }),
      Object.freeze({ id: 'basin_ring_jet_sw', x: toX(CX - 25), y: toY(22), z: toZ(CZ + 25), dir: Object.freeze([0.3, 1, -0.3]) }),
      Object.freeze({ id: 'basin_ring_jet_se', x: toX(CX + 25), y: toY(22), z: toZ(CZ + 25), dir: Object.freeze([-0.3, 1, -0.3]) }),
    ]),
  }),
  Object.freeze({
    id: 'upper_cascade_trough_north',
    kind: 'cardinal_cascade_trough',
    shape: 'box',
    center: Object.freeze({ x: toX(CX), z: toZ(CZ - 21) }),
    floorY: toY(43),
    rimY: toY(48),
    waterLevelY: toY(46.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CX - 6), y: toY(43), z: toZ(CZ - 26) }),
      max: Object.freeze({ x: toX(CX + 6), y: toY(48), z: toZ(CZ - 16) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'beast_head_spout_n', x: toX(CX), y: toY(54), z: toZ(CZ - 18), dir: Object.freeze([0, -0.3, -1]) }),
      Object.freeze({ id: 'cascade_spillway_n', x: toX(CX), y: toY(46), z: toZ(CZ - 27), dir: Object.freeze([0, -0.7, -0.8]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
  Object.freeze({
    id: 'upper_cascade_trough_south',
    kind: 'cardinal_cascade_trough',
    shape: 'box',
    center: Object.freeze({ x: toX(CX), z: toZ(CZ + 21) }),
    floorY: toY(43),
    rimY: toY(48),
    waterLevelY: toY(46.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CX - 6), y: toY(43), z: toZ(CZ + 16) }),
      max: Object.freeze({ x: toX(CX + 6), y: toY(48), z: toZ(CZ + 26) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'beast_head_spout_s', x: toX(CX), y: toY(54), z: toZ(CZ + 18), dir: Object.freeze([0, -0.3, 1]) }),
      Object.freeze({ id: 'cascade_spillway_s', x: toX(CX), y: toY(46), z: toZ(CZ + 27), dir: Object.freeze([0, -0.7, 0.8]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
  Object.freeze({
    id: 'upper_cascade_trough_west',
    kind: 'cardinal_cascade_trough',
    shape: 'box',
    center: Object.freeze({ x: toX(CX - 21), z: toZ(CZ) }),
    floorY: toY(43),
    rimY: toY(48),
    waterLevelY: toY(46.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CX - 26), y: toY(43), z: toZ(CZ - 6) }),
      max: Object.freeze({ x: toX(CX - 16), y: toY(48), z: toZ(CZ + 6) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'beast_head_spout_w', x: toX(CX - 18), y: toY(54), z: toZ(CZ), dir: Object.freeze([-1, -0.3, 0]) }),
      Object.freeze({ id: 'cascade_spillway_w', x: toX(CX - 27), y: toY(46), z: toZ(CZ), dir: Object.freeze([-0.8, -0.7, 0]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
  Object.freeze({
    id: 'upper_cascade_trough_east',
    kind: 'cardinal_cascade_trough',
    shape: 'box',
    center: Object.freeze({ x: toX(CX + 21), z: toZ(CZ) }),
    floorY: toY(43),
    rimY: toY(48),
    waterLevelY: toY(46.5),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CX + 16), y: toY(43), z: toZ(CZ - 6) }),
      max: Object.freeze({ x: toX(CX + 26), y: toY(48), z: toZ(CZ + 6) }),
    }),
    spouts: Object.freeze([
      Object.freeze({ id: 'beast_head_spout_e', x: toX(CX + 18), y: toY(54), z: toZ(CZ), dir: Object.freeze([1, -0.3, 0]) }),
      Object.freeze({ id: 'cascade_spillway_e', x: toX(CX + 27), y: toY(46), z: toZ(CZ), dir: Object.freeze([0.8, -0.7, 0]) }),
    ]),
    nozzles: Object.freeze([]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'plaza_south_steps', side: 'front', x: toX(CX), y: WALK_M, z: toZ(PLAN_D), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
    Object.freeze({ id: 'plaza_north_steps', side: 'rear', x: toX(CX), y: WALK_M, z: toZ(PLAN_C), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
    Object.freeze({ id: 'plaza_west_steps', side: 'left', x: toX(PLAN_A), y: WALK_M, z: toZ(CZ), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
    Object.freeze({ id: 'plaza_east_steps', side: 'right', x: toX(PLAN_B), y: WALK_M, z: toZ(CZ), clearWidthM: +(36 * VS).toFixed(4), clearHeightM: +(48 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'plaza_fountain_promenade',
      name: '环池阶梯礼仪步道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: OBELISK_APEX_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: WALK_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(146), y: OBELISK_APEX_M, z: toZ(146) }),
      }),
    }),
    Object.freeze({
      id: 'south_ceremonial_landing',
      name: '南向礼仪石阶台',
      floor: 0,
      floorY: WALK_M,
      ceilingY: PEDESTAL_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(68), y: WALK_M, z: toZ(134) }),
        max: Object.freeze({ x: toX(108), y: PEDESTAL_M, z: toZ(156) }),
      }),
    }),
    Object.freeze({
      id: 'north_ceremonial_landing',
      name: '北向礼仪石阶台',
      floor: 0,
      floorY: WALK_M,
      ceilingY: PEDESTAL_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(68), y: WALK_M, z: toZ(20) }),
        max: Object.freeze({ x: toX(108), y: PEDESTAL_M, z: toZ(42) }),
      }),
    }),
    Object.freeze({
      id: 'west_ceremonial_landing',
      name: '西向礼仪石阶台',
      floor: 0,
      floorY: WALK_M,
      ceilingY: PEDESTAL_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALK_M, z: toZ(68) }),
        max: Object.freeze({ x: toX(42), y: PEDESTAL_M, z: toZ(108) }),
      }),
    }),
    Object.freeze({
      id: 'east_ceremonial_landing',
      name: '东向礼仪石阶台',
      floor: 0,
      floorY: WALK_M,
      ceilingY: PEDESTAL_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(134), y: WALK_M, z: toZ(68) }),
        max: Object.freeze({ x: toX(156), y: PEDESTAL_M, z: toZ(108) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'nw_plaza_bench', role: 'bench', x: toX(CX - 34), y: WALK_M, z: toZ(CZ - 34) }),
    Object.freeze({ id: 'ne_plaza_bench', role: 'bench', x: toX(CX + 34), y: WALK_M, z: toZ(CZ - 34) }),
    Object.freeze({ id: 'sw_plaza_bench', role: 'bench', x: toX(CX - 34), y: WALK_M, z: toZ(CZ + 34) }),
    Object.freeze({ id: 'se_plaza_bench', role: 'bench', x: toX(CX + 34), y: WALK_M, z: toZ(CZ + 34) }),
  ]),
  waterBasins: WATER_BASINS,
});

// Kingdom of Morningstar civic granite, warm sandstone trim, forged bronze & royal blue palette
const PAL = Object.freeze({
  foundDark: 0x4c5258,
  foundMid: 0x626a72,
  foundLight: 0x7a838c,
  graniteA: 0x9fa5aa,
  graniteB: 0x8e959c,
  graniteC: 0xb4b9be,
  graniteShadow: 0x6c737a,
  limestoneTrim: 0xd6d2c7,
  limestoneBright: 0xe6e2d8,
  basinSlate: 0x5c6670,
  basinMosaicLight: 0xc2c6c9,
  basinMosaicGold: 0xb69553,
  obeliskLight: 0xc6c3b9,
  obeliskMid: 0xb0ada2,
  obeliskGroove: 0x5e6268,
  bronzeDark: 0x564228,
  bronzeMid: 0x866737,
  bronzeGold: 0xc9a14a,
  bronzeBright: 0xe2be66,
  verdigris: 0x4a7b6f,
  ironDark: 0x2c3138,
  ironMid: 0x454c56,
  lampWarm: 0xffd77a,
  crystalGlow: 0x9be5ff,
  bannerBlue: 0x23467a,
  bannerTrim: 0xd8b154,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function stoneTone(base, x, y, z, amp = 0.08) {
  const bx = Math.floor(x / 4);
  const by = Math.floor(y / 3);
  const bz = Math.floor(z / 4);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  const f = 1 + (q * 2 - 1) * amp;
  return shadeColorHex(base, f);
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.floor(r * 1.4142 + 0.5);
}

function setVox(g, x, y, z, color, mat = 'ashlar') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = 'ashlar') {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

/**
 * 1. Solid subterranean granite foundation & 3-tier octagonal stepped ceremonial plinth
 */
function buildFoundationAndSteppedPlinth(g) {
  // Solid subterranean cistern plinth y = 0..15 (minY = -1.0m)
  for (let y = 0; y < GRADE; y++) {
    const r = y < 4 ? 71 : 69;
    const isJoint = y % 4 === 0;
    for (let z = CZ - r; z <= CZ + r; z++) {
      for (let x = CX - r; x <= CX + r; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        if (!inOctagon(dx, dz, r)) continue;
        const isOuter = !inOctagon(dx, dz, r - 2);
        if (isOuter) {
          const base = isJoint ? PAL.foundDark : ((Math.floor((x + z) / 5) + y) % 2 === 0 ? PAL.foundMid : PAL.foundLight);
          setVox(g, x, y, z, stoneTone(base, x, y, z, 0.06), 'stone');
        } else {
          setVox(g, x, y, z, PAL.foundDark, 'stone');
        }
      }
    }
  }

  // Three-tier stepped octagonal ceremonial podium y = 16..24
  const tiers = [
    { y0: 16, y1: 18, r: 68 },
    { y0: 19, y1: 21, r: 63 },
    { y0: 22, y1: 24, r: 58 },
  ];
  for (const t of tiers) {
    for (let y = t.y0; y <= t.y1; y++) {
      const isTopLip = y === t.y1;
      for (let z = CZ - t.r; z <= CZ + t.r; z++) {
        for (let x = CX - t.r; x <= CX + t.r; x++) {
          const dx = x - CX;
          const dz = z - CZ;
          if (!inOctagon(dx, dz, t.r)) continue;
          const isEdge = !inOctagon(dx, dz, t.r - 2);
          let col;
          if (isTopLip && isEdge) {
            col = stoneTone(PAL.limestoneBright, x, y, z, 0.04);
          } else if (isTopLip) {
            const radial = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
            const ringBand = (Math.max(Math.abs(dx), Math.abs(dz)) % 8 === 0);
            col = radial
              ? stoneTone(PAL.limestoneTrim, x, y, z, 0.04)
              : ringBand
                ? stoneTone(PAL.graniteShadow, x, y, z, 0.05)
                : stoneTone(PAL.graniteC, x, y, z, 0.06);
          } else {
            col = stoneTone(PAL.graniteB, x, y, z, 0.07);
          }
          setVox(g, x, y, z, col);
        }
      }
    }
  }

  // Four wide cardinal ceremonial approach staircases with stepped cheek-walls & bronze bollards
  const dirs = [
    { sx: 0, sz: 1 },  // South
    { sx: 0, sz: -1 }, // North
    { sx: -1, sz: 0 }, // West
    { sx: 1, sz: 0 },  // East
  ];
  for (const d of dirs) {
    const px = -d.sz;
    const pz = d.sx;
    for (let step = 0; step < 8; step++) {
      const rOut = 70 - Math.floor(step * 1.5);
      const stepY = 16 + step;
      for (let w = -17; w <= 17; w++) {
        const isCheek = Math.abs(w) >= 15;
        const maxY = isCheek ? Math.min(27, stepY + 4) : stepY;
        for (let r = rOut - 2; r <= rOut; r++) {
          const x = CX + d.sx * r + px * w;
          const z = CZ + d.sz * r + pz * w;
          for (let y = 16; y <= maxY; y++) {
            const isCap = isCheek && y === maxY;
            const c = isCap
              ? stoneTone(PAL.limestoneBright, x, y, z, 0.03)
              : isCheek
                ? stoneTone(PAL.graniteA, x, y, z, 0.06)
                : y === stepY
                  ? stoneTone(PAL.limestoneTrim, x, y, z, 0.04)
                  : stoneTone(PAL.graniteB, x, y, z, 0.05);
            setVox(g, x, y, z, c);
          }
        }
      }
    }
    for (const side of [-16, 16]) {
      const bx = CX + d.sx * 70 + px * side;
      const bz = CZ + d.sz * 70 + pz * side;
      fillBox(g, bx - 2, 16, bz - 2, bx + 2, 26, bz + 2, (x, y, z) =>
        stoneTone(y === 26 ? PAL.limestoneBright : PAL.graniteA, x, y, z, 0.05));
      fillBox(g, bx - 1, 27, bz - 1, bx + 1, 29, bz + 1, PAL.bronzeGold, MAT_METAL);
      setVox(g, bx, 30, bz, PAL.bronzeBright, MAT_METAL);
    }
  }
}

/**
 * 2. Lower octagonal dry-masonry fountain basin (zero water voxels!) & carved balustrade ring
 */
function buildLowerFountainBasin(g) {
  const rOuter = 40;
  const rInner = 33;
  const rimY = 36;
  const floorY = 20;

  // Carve deep empty basin cavity down to floorY = 20 (below WALK_Y = 24)
  for (let y = floorY + 1; y <= rimY + 2; y++) {
    for (let z = CZ - rInner; z <= CZ + rInner; z++) {
      for (let x = CX - rInner; x <= CX + rInner; x++) {
        if (inOctagon(x - CX, z - CZ, rInner)) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Patterned dry-stone mosaic basin floor at y = 19..20
  for (let y = floorY - 1; y <= floorY; y++) {
    for (let z = CZ - rInner; z <= CZ + rInner; z++) {
      for (let x = CX - rInner; x <= CX + rInner; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        if (!inOctagon(dx, dz, rInner)) continue;
        const dist = Math.hypot(dx, dz);
        const isStar = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        const isRing = Math.abs(dist - 24) < 1.3 || Math.abs(dist - 31) < 1.1;
        const col = isStar
          ? stoneTone(PAL.basinMosaicGold, x, y, z, 0.05)
          : isRing
            ? stoneTone(PAL.basinMosaicLight, x, y, z, 0.05)
            : stoneTone(PAL.basinSlate, x, y, z, 0.07);
        setVox(g, x, y, z, col);
      }
    }
  }

  // Sculpted octagonal basin wall y = 21..36 with recessed panels & overhanging molded coping rim
  for (let y = floorY + 1; y <= rimY; y++) {
    const isBase = y <= 26;
    const isRim = y >= 34;
    const rOutCur = isRim ? rOuter + 1 : isBase ? rOuter + 1 : rOuter;
    const rInCur = isRim ? rInner - 1 : rInner;
    for (let z = CZ - rOutCur; z <= CZ + rOutCur; z++) {
      for (let x = CX - rOutCur; x <= CX + rOutCur; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        if (!inOctagon(dx, dz, rOutCur)) continue;
        if (inOctagon(dx, dz, rInCur)) continue;
        const isOuterSkin = !inOctagon(dx, dz, rOutCur - 1);
        const modCoord = (Math.abs(dx) > Math.abs(dz) ? dz : dx) + 100;
        if (isOuterSkin && y >= 28 && y <= 32 && (modCoord % 6 === 2 || modCoord % 6 === 3)) {
          continue;
        }
        const col = isRim
          ? stoneTone(y === rimY ? PAL.limestoneBright : PAL.limestoneTrim, x, y, z, 0.04)
          : isBase
            ? stoneTone(PAL.graniteShadow, x, y, z, 0.05)
            : stoneTone(PAL.graniteA, x, y, z, 0.06);
        setVox(g, x, y, z, col);
      }
    }
  }

  // Eight octagonal corner balustrade piers (y = 24..43) with bronze finial urns
  const pierOffsets = [
    [-40, -17], [-40, 17], [40, -17], [40, 17],
    [-17, -40], [17, -40], [-17, 40], [17, 40],
  ];
  for (const [ox, oz] of pierOffsets) {
    const px = CX + ox;
    const pz = CZ + oz;
    fillBox(g, px - 2, 24, pz - 2, px + 2, 39, pz + 2, (x, y, z) =>
      stoneTone(y >= 38 ? PAL.limestoneBright : PAL.graniteC, x, y, z, 0.05));
    fillBox(g, px - 3, 38, pz - 3, px + 3, 39, pz + 3, (x, y, z) =>
      stoneTone(PAL.limestoneBright, x, y, z, 0.03));
    fillBox(g, px - 1, 40, pz - 1, px + 1, 42, pz + 1, PAL.bronzeMid, MAT_METAL);
    setVox(g, px, 43, pz, PAL.bronzeBright, MAT_METAL);
  }

  // Four diagonal dry bronze nozzle rings on basin floor
  const diagNozzles = [
    [-25, -25], [25, -25], [-25, 25], [25, 25],
  ];
  for (const [nx, nz] of diagNozzles) {
    fillBox(g, CX + nx - 1, 21, CZ + nz - 1, CX + nx + 1, 22, CZ + nz + 1, PAL.bronzeDark, MAT_METAL);
    setVox(g, CX + nx, 23, CZ + nz, PAL.bronzeGold, MAT_METAL);
  }
}

/**
 * 3. Central stepped pedestal, 4 upper cascade stone troughs & 4 sculpted bronze beast-head spouts
 */
function buildUpperCascadeAndSpouts(g) {
  for (let y = 20; y <= 48; y++) {
    const r = y <= 28 ? 19 : y <= 38 ? 17 : 15;
    for (let z = CZ - r; z <= CZ + r; z++) {
      for (let x = CX - r; x <= CX + r; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        if (!inOctagon(dx, dz, r)) continue;
        const isTrim = y === 28 || y === 38 || y === 48;
        const col = isTrim
          ? stoneTone(PAL.limestoneBright, x, y, z, 0.04)
          : stoneTone(PAL.graniteA, x, y, z, 0.06);
        setVox(g, x, y, z, col);
      }
    }
  }

  // Four diagonal bronze trickle spouts at y = 38
  const diagSpouts = [
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [sx, sz] of diagSpouts) {
    for (let k = 12; k <= 17; k++) {
      const x = CX + sx * k;
      const z = CZ + sz * k;
      setVox(g, x, 38, z, PAL.bronzeGold, MAT_METAL);
      setVox(g, x, 39, z, PAL.bronzeDark, MAT_METAL);
    }
  }

  // Four projecting cardinal upper cascade stone troughs (empty cavities, zero water voxels!)
  const cardinals = [
    { dx: 0, dz: -1 }, // North
    { dx: 0, dz: 1 },  // South
    { dx: -1, dz: 0 }, // West
    { dx: 1, dz: 0 },  // East
  ];
  for (const dir of cardinals) {
    const perpX = -dir.dz;
    const perpZ = dir.dx;

    // Stepped corbel support bracket under trough (y = 33..41)
    for (let y = 33; y <= 41; y++) {
      const reach = 15 + Math.floor((y - 32) * 1.25);
      for (let r = 14; r <= reach; r++) {
        for (let w = -6; w <= 6; w++) {
          const x = CX + dir.dx * r + perpX * w;
          const z = CZ + dir.dz * r + perpZ * w;
          if (Math.abs(w) <= 2 || Math.abs(w) >= 5 || y >= 39) {
            setVox(g, x, y, z, stoneTone(PAL.graniteShadow, x, y, z, 0.05));
          }
        }
      }
    }

    // Outer stone trough shell (r = 15..27, w = -7..7, y = 42..48)
    for (let y = 42; y <= 48; y++) {
      for (let r = 15; r <= 27; r++) {
        for (let w = -7; w <= 7; w++) {
          const x = CX + dir.dx * r + perpX * w;
          const z = CZ + dir.dz * r + perpZ * w;
          const col = y === 48
            ? stoneTone(PAL.limestoneBright, x, y, z, 0.04)
            : stoneTone(PAL.graniteC, x, y, z, 0.05);
          setVox(g, x, y, z, col);
        }
      }
    }

    // Carve clean empty trough cavity (r = 16..25, w = -5..5, y = 44..48)
    for (let y = 44; y <= 48; y++) {
      for (let r = 16; r <= 25; r++) {
        for (let w = -5; w <= 5; w++) {
          const x = CX + dir.dx * r + perpX * w;
          const z = CZ + dir.dz * r + perpZ * w;
          g.clear(x, y, z);
        }
      }
    }

    // Notched spillway lip at outer rim (r = 26..27, w = -2..2, y = 46..48)
    for (let y = 46; y <= 48; y++) {
      for (let r = 26; r <= 27; r++) {
        for (let w = -2; w <= 2; w++) {
          const x = CX + dir.dx * r + perpX * w;
          const z = CZ + dir.dz * r + perpZ * w;
          g.clear(x, y, z);
        }
      }
    }
    // Bronze spillway chute plate at y = 45, r = 26..28
    for (let r = 26; r <= 28; r++) {
      for (let w = -2; w <= 2; w++) {
        const x = CX + dir.dx * r + perpX * w;
        const z = CZ + dir.dz * r + perpZ * w;
        setVox(g, x, 45, z, PAL.bronzeGold, MAT_METAL);
      }
    }

    // Sculpted forged-bronze lion/beast-head spout on obelisk pedestal face (y = 52..60)
    for (let y = 52; y <= 60; y++) {
      for (let w = -4; w <= 4; w++) {
        const distW = Math.abs(w);
        const distY = Math.abs(y - 56);
        if (distW + distY > 6) continue;
        for (let r = 14; r <= 15; r++) {
          const x = CX + dir.dx * r + perpX * w;
          const z = CZ + dir.dz * r + perpZ * w;
          setVox(g, x, y, z, (distW >= 3 || distY >= 3) ? PAL.bronzeDark : PAL.bronzeMid, MAT_METAL);
        }
        if (distW <= 2 && y >= 54 && y <= 58) {
          for (let r = 16; r <= 17; r++) {
            const x = CX + dir.dx * r + perpX * w;
            const z = CZ + dir.dz * r + perpZ * w;
            setVox(g, x, y, z, y === 57 ? PAL.bronzeBright : PAL.bronzeGold, MAT_METAL);
          }
        }
      }
    }
    // Open spout nozzle pipe protruding at r = 18, y = 54
    for (let w = -1; w <= 1; w++) {
      const x = CX + dir.dx * 18 + perpX * w;
      const z = CZ + dir.dz * 18 + perpZ * w;
      setVox(g, x, 54, z, PAL.bronzeBright, MAT_METAL);
    }
    g.clear(CX + dir.dx * 18, 54, CZ + dir.dz * 18);
  }
}

/**
 * 4. Towering tapered inscribed granite obelisk with bronze crests, collar bands & lightning crown
 */
function buildCentralObelisk(g) {
  for (let y = 49; y <= 64; y++) {
    const hw = y <= 51 ? 14 : y <= 61 ? 13 : 14;
    const isCornice = y >= 62;
    for (let z = CZ - hw; z <= CZ + hw; z++) {
      for (let x = CX - hw; x <= CX + hw; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const onOuter = dx === hw || dz === hw;
        if (dx === hw && dz === hw && !isCornice) continue;
        if (!isCornice && onOuter && y >= 53 && y <= 60 && ((dx === hw && dz <= 5) || (dz === hw && dx <= 5))) {
          continue;
        }
        const col = isCornice
          ? stoneTone(PAL.limestoneBright, x, y, z, 0.03)
          : stoneTone(PAL.graniteC, x, y, z, 0.05);
        setVox(g, x, y, z, col);
      }
    }
  }

  // ArchitecturalRelief stepped corner piers & cardinal niche arch rings on the obelisk pedestal
  const pGranite = paint('ashlar', PAL.graniteC);
  const pLimestone = paint('ashlar', PAL.limestoneBright);
  const pTrim = paint('ashlar', PAL.limestoneTrim);
  const pJoint = paint('ashlar', PAL.graniteShadow);
  const pBronzeKey = paint('metal', PAL.bronzeGold);
  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const wfFront = wrapMat(wallFrame(g, 'front', CZ + 12));
  const wfRear = wrapMat(wallFrame(g, 'rear', CZ - 12));
  const wfLeft = wrapMat(wallFrame(g, 'left', CX - 12));
  const wfRight = wrapMat(wallFrame(g, 'right', CX + 12));
  for (const wf of [wfFront, wfRear]) {
    steppedPier(wf, { center: CX - 10, base: 49, spring: 64, half: 2, stone: pGranite, trim: pLimestone });
    steppedPier(wf, { center: CX + 10, base: 49, spring: 64, half: 2, stone: pGranite, trim: pLimestone });
    archRing(wf, { center: CX, spring: 52, radius: 5, thickness: 2, depth: 2, stone: pTrim, joint: pJoint, key: pBronzeKey });
  }
  for (const wf of [wfLeft, wfRight]) {
    archRing(wf, { center: CZ, spring: 52, radius: 5, thickness: 2, depth: 2, stone: pTrim, joint: pJoint, key: pBronzeKey });
  }

  for (let d = -14; d <= 14; d++) {
    setVox(g, CX + d, 63, CZ - 14, PAL.bronzeGold, MAT_METAL);
    setVox(g, CX + d, 63, CZ + 14, PAL.bronzeGold, MAT_METAL);
    setVox(g, CX - 14, 63, CZ + d, PAL.bronzeGold, MAT_METAL);
    setVox(g, CX + 14, 63, CZ + d, PAL.bronzeGold, MAT_METAL);
  }

  // Tapered inscribed granite obelisk shaft y = 65..151 (half-width tapers from 10 to 5)
  const collarYs = [82, 108, 134];
  for (let y = 65; y <= 151; y++) {
    const t = (y - 65) / (151 - 65);
    const hw = Math.round(10 - t * 5);
    const isCollar = collarYs.some((cy) => Math.abs(y - cy) <= 1);
    const rCur = isCollar ? hw + 1 : hw;

    for (let z = CZ - rCur; z <= CZ + rCur; z++) {
      for (let x = CX - rCur; x <= CX + rCur; x++) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        if (isCollar) {
          const onEdge = dx === rCur || dz === rCur;
          const isCornerBoss = dx >= rCur - 1 && dz >= rCur - 1;
          const mat = onEdge ? MAT_METAL : 'ashlar';
          const col = onEdge
            ? (isCornerBoss ? PAL.bronzeBright : (y % 2 === 0 ? PAL.bronzeGold : PAL.bronzeDark))
            : PAL.obeliskMid;
          setVox(g, x, y, z, col, mat);
          continue;
        }

        const onSkin = dx === hw || dz === hw;
        const faceCoord = dx === hw ? dz : dx;
        const isGlyphGroove = onSkin && faceCoord <= hw - 2 && (
          (faceCoord === 0 && (y % 6 !== 0)) ||
          (faceCoord === 2 && (y % 4 === 1 || y % 4 === 2))
        );
        if (isGlyphGroove) continue;
        const isCornerRib = dx === hw && dz === hw;
        const col = isCornerRib
          ? stoneTone(PAL.limestoneBright, x, y, z, 0.03)
          : onSkin
            ? stoneTone((y % 8 === 0 ? PAL.obeliskMid : PAL.obeliskLight), x, y, z, 0.05)
            : PAL.obeliskGroove;
        setVox(g, x, y, z, col);
      }
    }

    if (!isCollar && hw >= 3) {
      for (let d = -(hw - 2); d <= hw - 2; d++) {
        setVox(g, CX + d, y, CZ - (hw - 1), PAL.obeliskGroove);
        setVox(g, CX + d, y, CZ + (hw - 1), PAL.obeliskGroove);
        setVox(g, CX - (hw - 1), y, CZ + d, PAL.obeliskGroove);
        setVox(g, CX + (hw - 1), y, CZ + d, PAL.obeliskGroove);
      }
    }
  }

  // Four cardinal sundial bronze meridian rings & crest plates on lower shaft (y = 67..77)
  const cardDirs = [
    [0, -1], [0, 1], [-1, 0], [1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    const px = -dz;
    const pz = dx;
    for (let y = 68; y <= 76; y++) {
      for (let w = -3; w <= 3; w++) {
        const dist = Math.hypot(w, y - 72);
        if (dist >= 2.2 && dist <= 3.6) {
          const x = CX + dx * 11 + px * w;
          const z = CZ + dz * 11 + pz * w;
          setVox(g, x, y, z, PAL.bronzeGold, MAT_METAL);
        }
      }
    }
    for (let k = 11; k <= 14; k++) {
      const y = 72 + (k - 11);
      setVox(g, CX + dx * k, y, CZ + dz * k, PAL.bronzeBright, MAT_METAL);
    }
  }

  // Gilded-bronze pyramidion cap (y = 152..163)
  for (let y = 152; y <= 163; y++) {
    const hw = Math.max(1, 5 - Math.floor((y - 152) / 2.2));
    for (let z = CZ - hw; z <= CZ + hw; z++) {
      for (let x = CX - hw; x <= CX + hw; x++) {
        const isEdge = Math.abs(x - CX) === hw || Math.abs(z - CZ) === hw;
        setVox(g, x, y, z, isEdge ? PAL.bronzeBright : PAL.bronzeGold, MAT_METAL);
      }
    }
  }

  // Luminous boundary crystal beacon cage (y = 164..169) & bronze lightning crown spire (y = 170..176)
  for (let y = 164; y <= 169; y++) {
    setVox(g, CX, y, CZ, PAL.crystalGlow, MAT_LAMP);
    if (y >= 165 && y <= 168) {
      setVox(g, CX - 1, y, CZ, PAL.crystalGlow, MAT_LAMP);
      setVox(g, CX + 1, y, CZ, PAL.crystalGlow, MAT_LAMP);
      setVox(g, CX, y, CZ - 1, PAL.crystalGlow, MAT_LAMP);
      setVox(g, CX, y, CZ + 1, PAL.crystalGlow, MAT_LAMP);
      setVox(g, CX - 2, y, CZ - 2, PAL.bronzeGold, MAT_METAL);
      setVox(g, CX + 2, y, CZ - 2, PAL.bronzeGold, MAT_METAL);
      setVox(g, CX - 2, y, CZ + 2, PAL.bronzeGold, MAT_METAL);
      setVox(g, CX + 2, y, CZ + 2, PAL.bronzeGold, MAT_METAL);
    }
  }
  fillBox(g, CX - 2, 169, CZ - 2, CX + 2, 169, CZ + 2, PAL.bronzeBright, MAT_METAL);
  for (let y = 170; y <= 176; y++) {
    setVox(g, CX, y, CZ, PAL.bronzeBright, MAT_METAL);
  }
  setVox(g, CX - 1, 172, CZ, PAL.bronzeGold, MAT_METAL);
  setVox(g, CX + 1, 172, CZ, PAL.bronzeGold, MAT_METAL);
  setVox(g, CX, 172, CZ - 1, PAL.bronzeGold, MAT_METAL);
  setVox(g, CX, 172, CZ + 1, PAL.bronzeGold, MAT_METAL);
}

/**
 * 5. Four corner bronze lantern standards (glassPanes), 4 diagonal plaza benches & 8 ceremonial banner poles (clothParts)
 */
function buildLanternsBenchesAndBanners(g, glassPanes, clothParts) {
  const lampSpots = [
    { x: CX - 42, z: CZ - 42 },
    { x: CX + 42, z: CZ - 42 },
    { x: CX - 42, z: CZ + 42 },
    { x: CX + 42, z: CZ + 42 },
  ];
  for (const lp of lampSpots) {
    fillBox(g, lp.x - 3, 25, lp.z - 3, lp.x + 3, 28, lp.z + 3, (x, y, z) =>
      stoneTone(PAL.graniteA, x, y, z, 0.05));
    fillBox(g, lp.x - 2, 29, lp.z - 2, lp.x + 2, 34, lp.z + 2, (x, y, z) =>
      stoneTone(y === 34 ? PAL.limestoneBright : PAL.graniteC, x, y, z, 0.05));

    fillBox(g, lp.x - 1, 35, lp.z - 1, lp.x + 1, 60, lp.z + 1, (x, y, z) =>
      (y % 8 === 0 ? PAL.bronzeBright : (x === lp.x && z === lp.z ? PAL.bronzeDark : PAL.bronzeMid)), MAT_METAL);

    fillBox(g, lp.x - 3, 60, lp.z - 3, lp.x + 3, 61, lp.z + 3, PAL.bronzeGold, MAT_METAL);

    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      fillBox(g, lp.x + ox, 62, lp.z + oz, lp.x + ox, 70, lp.z + oz, PAL.ironDark, MAT_METAL);
    }
    fillBox(g, lp.x - 1, 64, lp.z - 1, lp.x + 1, 68, lp.z + 1, PAL.lampWarm, MAT_LAMP);

    glassPanes.push(
      Object.freeze({ position: Object.freeze([toX(lp.x), toY(66), toZ(lp.z + 2.4)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(8 * VS).toFixed(4)]), tint: 0xffefc2 }),
      Object.freeze({ position: Object.freeze([toX(lp.x), toY(66), toZ(lp.z - 2.4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(8 * VS).toFixed(4)]), tint: 0xffefc2 }),
      Object.freeze({ position: Object.freeze([toX(lp.x + 2.4), toY(66), toZ(lp.z)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(8 * VS).toFixed(4)]), tint: 0xffefc2 }),
      Object.freeze({ position: Object.freeze([toX(lp.x - 2.4), toY(66), toZ(lp.z)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(8 * VS).toFixed(4)]), tint: 0xffefc2 })
    );

    fillBox(g, lp.x - 3, 71, lp.z - 3, lp.x + 3, 72, lp.z + 3, PAL.bronzeMid, MAT_METAL);
    fillBox(g, lp.x - 2, 73, lp.z - 2, lp.x + 2, 74, lp.z + 2, PAL.bronzeGold, MAT_METAL);
    fillBox(g, lp.x - 1, 75, lp.z - 1, lp.x + 1, 75, lp.z + 1, PAL.bronzeBright, MAT_METAL);
    setVox(g, lp.x, 76, lp.z, PAL.bronzeBright, MAT_METAL);
  }

  // Four carved granite plaza benches on the diagonal promenade landings
  const benchSpots = [
    { x: CX - 34, z: CZ - 34, sx: -1, sz: -1 },
    { x: CX + 34, z: CZ - 34, sx: 1, sz: -1 },
    { x: CX - 34, z: CZ + 34, sx: -1, sz: 1 },
    { x: CX + 34, z: CZ + 34, sx: 1, sz: 1 },
  ];
  for (const b of benchSpots) {
    for (let k = -4; k <= 4; k++) {
      const bx = b.x + k;
      const bz = b.z - b.sx * b.sz * k;
      if (Math.abs(k) === 3 || Math.abs(k) === 4) {
        fillBox(g, bx - 1, 25, bz - 1, bx + 1, 28, bz + 1, (x, y, z) =>
          stoneTone(PAL.graniteShadow, x, y, z, 0.05));
      }
      fillBox(g, bx - 1, 29, bz - 1, bx + 1, 30, bz + 1, (x, y, z) =>
        stoneTone(PAL.limestoneBright, x, y, z, 0.04));
    }
  }

  // Eight royal civic banner standards flanking the 4 cardinal approaches (2 per facade)
  const bannerPoles = [
    { x: CX - 20, z: CZ + 54, facing: 'z', dir: 1 },
    { x: CX + 20, z: CZ + 54, facing: 'z', dir: 1 },
    { x: CX - 20, z: CZ - 54, facing: 'z', dir: -1 },
    { x: CX + 20, z: CZ - 54, facing: 'z', dir: -1 },
    { x: CX - 54, z: CZ - 20, facing: 'x', dir: -1 },
    { x: CX - 54, z: CZ + 20, facing: 'x', dir: -1 },
    { x: CX + 54, z: CZ - 20, facing: 'x', dir: 1 },
    { x: CX + 54, z: CZ + 20, facing: 'x', dir: 1 },
  ];
  bannerPoles.forEach((bp, idx) => {
    fillBox(g, bp.x - 2, 25, bp.z - 2, bp.x + 2, 31, bp.z + 2, (x, y, z) =>
      stoneTone(y === 31 ? PAL.limestoneBright : PAL.graniteA, x, y, z, 0.05));
    fillBox(g, bp.x, 32, bp.z, bp.x, 86, bp.z, (x, y) =>
      (y % 12 === 0 || y >= 84 ? PAL.bronzeBright : PAL.ironMid), MAT_METAL);
    setVox(g, bp.x, 87, bp.z, PAL.bronzeBright, MAT_METAL);
    setVox(g, bp.x, 88, bp.z, PAL.bronzeGold, MAT_METAL);

    if (bp.facing === 'z') {
      fillBox(g, bp.x - 4, 82, bp.z + bp.dir * 2, bp.x + 4, 82, bp.z + bp.dir * 2, PAL.bronzeGold, MAT_METAL);
      fillBox(g, bp.x, 82, bp.z, bp.x, 82, bp.z + bp.dir * 2, PAL.bronzeDark, MAT_METAL);
      clothParts.push(Object.freeze({
        position: Object.freeze([toX(bp.x), toY(68), toZ(bp.z + bp.dir * 2.4)]),
        rotation: Object.freeze([0, bp.dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(8 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
        tint: PAL.bannerBlue,
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.57).toFixed(2),
      }));
    } else {
      fillBox(g, bp.x + bp.dir * 2, 82, bp.z - 4, bp.x + bp.dir * 2, 82, bp.z + 4, PAL.bronzeGold, MAT_METAL);
      fillBox(g, bp.x, 82, bp.z, bp.x + bp.dir * 2, 82, bp.z, PAL.bronzeDark, MAT_METAL);
      clothParts.push(Object.freeze({
        position: Object.freeze([toX(bp.x + bp.dir * 2.4), toY(68), toZ(bp.z)]),
        rotation: Object.freeze([0, bp.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(8 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
        tint: PAL.bannerBlue,
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.57).toFixed(2),
      }));
    }
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndSteppedPlinth(g);
  buildLowerFountainBasin(g);
  buildUpperCascadeAndSpouts(g);
  buildCentralObelisk(g);
  buildLanternsBenchesAndBanners(g, glassPanes, clothParts);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = [];

export const fluidContainers = Object.freeze(
  WATER_BASINS.map((basin) => Object.freeze({
    id: basin.id,
    kind: basin.kind,
    closedShell: true,
    initialMass: 0,
    floorY: basin.floorY,
    rimY: basin.rimY,
    maxFillY: basin.waterLevelY,
    bounds: basin.bounds,
  }))
);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'fountain_south_landing',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'plaza_fountain_obelisk',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fountain_station',
      kind: 'station',
      domain: 'landmark',
      socket: 'fountain_south_landing',
      at: Object.freeze([0, 0, 3.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.07,10.07,9.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"plaza_fountain_promenade","floorId":0,"floorY":0,"ceiling":4,"kind":"plaza","x":0,"z":0,"hx":3.2,"hz":3.2}],"connectors":[],"targets":[{"id":"target_fountain_obelisk","kind":"landmark","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"plaza_fountain_promenade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"plaza_fountain_promenade","floorId":0,"floorY":0,"ceiling":4,"kind":"plaza","x":-1.4705,"z":0,"hx":1.7295,"hz":3.2},{"roomId":"plaza_fountain_promenade_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":3.2}],"connectors":[{"id":"door_alt_plaza_fountain_promenade_alcove","kind":"doorway","from":"plaza_fountain_promenade","to":"plaza_fountain_promenade_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_fountain_obelisk","kind":"landmark","at":[-1.4705,0,0]},{"id":"plaza_fountain_promenade_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"plaza_fountain_promenade"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
