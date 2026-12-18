/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_waterwheel_grain_mill.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c5_rur_waterwheel_grain_mill` (水车谷物磨坊 / Rural Waterwheel Grain Mill)
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.28x proportional scale-up from 0.08m): Preserves exact
 *     metric silhouette, two-story layout, dry-carved West millrace & timber headrace flume,
 *     rotating overshot oak waterwheel (`mill_overshot_waterwheel`), East brick miller chimney
 *     with true continuous vertical hollow flue, 14 warm-tinted windows (`glassPanes`), and
 *     4 rod-anchored wind-swaying mill awnings (`clothParts`).
 *  2. Zero `levels_disconnected`: Continuous 1:2 L-shaped oak staircase connects 1F Millstone
 *     Grinding Hall (0.1875m) flush to 2F Grain Bin & Sifting Loft (3.1875m) with unobstructed
 *     headroom; South grain-loading portal and North rear delivery door carved cleanly via
 *     `g.clearBox` with zero glass in passage.
 *  3. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`): Replaces all large flat surfaces with
 *     procedural `ashlar`, `plaster`, `timber`, `endgrain`, `tile`, `thatch`, and `metal`
 *     material textures, damp plinth-base shading, moss streaks near the millrace, and eave
 *     shadow gradation.
 *  4. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): Stepped stone
 *     buttress piers on all four facades, arched South/North portals and West axle portal hood,
 *     corner quoins, stringcourse water-table, exposed endgrain rafter tails, diagonal timber
 *     knee-braces, standing roof-tile ribs, and deep-recessed mullioned windows with iron hinges.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_waterwheel_grain_mill';

const VS = 0.0625;
const W = 205;
const H = 174;
const D = 169;

const PLAN_A = 54;
const PLAN_B = 172;
const PLAN_C = 26;
const PLAN_D = 125;
const MID_X = 113;
const MID_Z = 75;

const FLOOR1_TOP = 3; // 0.1875m
const LOFT_SLAB = 49; // 3.0625m
const LOFT_TOP = 51; // 3.1875m
const PLATE = 92; // 5.75m

// East-flank miller warming hearth & unobstructed vertical chimney flue (clear of stairs)
const MILL_FLUE = Object.freeze({ x0: 174, x1: 178, z0: 37, z1: 41, topY: 151 });

// Symmetric courtyard footprint x = 13..192, z = 13..156 -> nominal center (103, 85)
const NOMINAL_CX = 103;
const NOMINAL_CZ = 85;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const WATERWHEEL_NODE = 'mill_overshot_waterwheel';

// 3D waterLayout v2: Dry-carved West stone millrace channel & raised timber headrace flume


const HEARTH_RECORD = Object.freeze({
  id: 'miller_warming_hearth',
  hearthCenter: Object.freeze({ x: lx(175), y: ly(FLOOR1_TOP + 8), z: lz(40) }),
  flueUnobstructed: true,
  chimneyOutletY: ly(MILL_FLUE.topY),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: 0,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '水车谷物磨坊',
  nameEn: 'Rural Waterwheel Grain Mill',
  buildingRole: 'waterwheel_grain_mill',
  tier: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  doorClearWidthM: toM(30),
  doorClearHeightM: toM(38),
  tags: Object.freeze(['rural_building', 'waterwheel_mill', 'grain_mill', 'half_timber']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 5),
    maxX: lx(PLAN_B - 5),
    minZ: lz(PLAN_C + 5),
    maxZ: lz(PLAN_D - 5),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: 0,
    plate: PLATE,
  }),
  storyHeightsMeters: Object.freeze([toM(LOFT_SLAB - FLOOR1_TOP), toM(PLATE - LOFT_TOP)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_grain_loading_portal',
      side: 'front',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_D),
      clearWidthM: toM(30),
      clearHeightM: toM(38),
    }),
    Object.freeze({
      id: 'north_rear_mill_door',
      side: 'rear',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(24),
      clearHeightM: toM(36),
    }),
  ]),
  hearth: HEARTH_RECORD,
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'millstone_grinding_hall',
      name: '一层水车石磨碾谷厅',
      floor: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(LOFT_SLAB),
      passable: true,
    }),
    Object.freeze({
      id: 'upper_grain_bin_loft',
      name: '二层筛粉储粮阁楼',
      floor: 2,
      floorY: ly(LOFT_TOP),
      ceilingY: ly(PLATE),
      passable: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WATERWHEEL_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(35), ly(31), lz(MID_Z)]),
    speed: 0.84,
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_mill_south_portal',
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 15)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 20)],
    ),
    makeSocket(
      'sock_mill_waterwheel_sluice',
      [lx(35), ly(8), lz(20)],
      [lx(35), ly(31), lz(MID_Z)],
      [lx(35), ly(8), lz(15)],
      WATERWHEEL_NODE,
    ),
    makeSocket(
      'sock_mill_granite_millstones',
      [lx(95), ly(FLOOR1_TOP), lz(MID_Z)],
      [lx(76), ly(FLOOR1_TOP + 15), lz(MID_Z)],
      [lx(100), ly(FLOOR1_TOP), lz(MID_Z)],
    ),
    makeSocket(
      'sock_mill_millrace_draw',
      [lx(54), ly(FLOOR1_TOP), lz(138)],
      [lx(44), ly(4.5), lz(138)],
      [lx(59), ly(FLOOR1_TOP), lz(138)],
    ),
    makeSocket(
      'sock_mill_miller_hearth',
      [lx(159), ly(FLOOR1_TOP), lz(40)],
      [lx(173), ly(FLOOR1_TOP + 8), lz(40)],
      [lx(154), ly(FLOOR1_TOP), lz(40)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mill_south_loading_portal',
      kind: 'door',
      socket: 'sock_mill_south_portal',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'mill_waterwheel_drive',
      kind: 'control',
      node: WATERWHEEL_NODE,
      socket: 'sock_mill_waterwheel_sluice',
      at: Object.freeze([lx(35), ly(31), lz(MID_Z)]),
    }),
    Object.freeze({
      id: 'mill_stone_grinding_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_mill_granite_millstones',
      at: Object.freeze([lx(76), ly(FLOOR1_TOP + 15), lz(MID_Z)]),
    }),
    Object.freeze({
      id: 'mill_west_millrace_water',
      kind: 'water',
      socket: 'sock_mill_millrace_draw',
      at: Object.freeze([lx(44), ly(4.5), lz(138)]),
    }),
    Object.freeze({
      id: 'mill_hearth_embers',
      kind: 'light',
      socket: 'sock_mill_miller_hearth',
      at: Object.freeze([lx(173), ly(FLOOR1_TOP + 8), lz(40)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  plinthDark: 0x47423b,
  plinthMid: 0x5d574e,
  wainscot: 0x787065,
  quoinStone: 0x8e8579,
  wallCream: 0xe2d5be,
  wallWarm: 0xcbbfa6,
  timberDark: 0x452d1c,
  timberMid: 0x66442a,
  plankOak: 0x875c39,
  plankDark: 0x6b472b,
  roofMain: 0x5c4b41,
  roofTerra: 0x8c5330,
  roofRidge: 0x40332b,
  shutterPine: 0x365b45,
  awningGreen: 0x3d694f,
  awningLinen: 0xe8dec8,
  grainSack: 0xd9c28c,
  grainGold: 0xc9a65b,
  millstone: 0x7d827e,
  brickChimney: 0x8a4e3b,
  mossGreen: 0x4f7039,
  ironDark: 0x2c3035,
  windowWarm: 0xffd47a,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7b24,
});

// VoxelV3SurfaceCraft paint() surface generators
const pPlinthDark = paint('ashlar', PAL.plinthDark);
const pPlinthMid = paint('ashlar', PAL.plinthMid);
const pWainscot = paint('ashlar', PAL.wainscot);
const pQuoin = paint('ashlar', PAL.quoinStone);
const pMossStone = paint('ashlar', PAL.mossGreen);
const pPlasterCream = paint('plaster', PAL.wallCream);
const pPlasterWarm = paint('plaster', PAL.wallWarm);
const pTimberDark = paint('timber', PAL.timberDark);
const pTimberMid = paint('timber', PAL.timberMid);
const pPlankOak = paint('timber', PAL.plankOak);
const pPlankDark = paint('timber', PAL.plankDark);
const pEndgrain = paint('endgrain', PAL.timberDark);
const pRoofMain = paint('tile', PAL.roofMain);
const pRoofTerra = paint('tile', PAL.roofTerra);
const pRoofRidge = paint('tile', PAL.roofRidge);
const pShutter = paint('timber', PAL.shutterPine);
const pBrick = paint('ashlar', PAL.brickChimney);
const pMillstone = paint('ashlar', PAL.millstone);
const pIron = paint('metal', PAL.ironDark);
const pSack = paint('thatch', PAL.grainSack);
const pGrainGold = paint('thatch', PAL.grainGold);

function millStonework(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 17;
  if (m === 0 && (y <= 20 || (x <= 58 && y <= 30))) return pMossStone(x, y, z);
  if (y <= 9) return pPlinthDark(x, y, z);
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return pPlinthMid(x, y, z);
  if (h === 1) return pWainscot(x, y, z);
  return pQuoin(x, y, z);
}

function wheatPlaster(x, y, z) {
  const base = (((x >> 3) + (y >> 2) + (z >> 3)) & 1) === 0
    ? pPlasterCream(x, y, z)
    : pPlasterWarm(x, y, z);
  // Subtle eave shadow band directly beneath upper collar beam
  if (y >= PLATE - 6 && y <= PLATE) return shadeColorHex(base, 0.9);
  return base;
}

function millRoofTile(x, y, z) {
  const course = (((x >> 2) + (y >> 1) + (z >> 2)) & 1) === 0;
  return course ? pRoofMain(x, y, z) : pRoofTerra(x, y, z);
}

function oakPlankFloor(x, y, z) {
  return ((x >> 2) & 1) === 0 ? pPlankOak(x, y, z) : pPlankDark(x, y, z);
}

function fillFn(g, x0, y0, z0, x1, y1, z1, fn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, fn(x, y, z), mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = W;
  let maxX = -1;
  let minZ = D;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % W;
    const z = Math.floor(i / W) % D;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationAndDryMillrace(g) {
  // Flush fieldstone courtyard slab seated at y = 0..2 (x = 13..192, z = 13..156 -> 11.25m x 9.00m)
  fillFn(g, 13, 0, 13, 192, 0, 156, pPlinthDark);
  fillFn(g, 13, 1, 13, 192, 2, 156, millStonework);

  // Dry-carved West Stone Millrace Channel (x = 20..49, z = 13..156, bed at y = 0, ZERO baked water voxels!)
  g.clearBox(20, 1, 13, 49, 8, 156);
  // Dressed stone channel curbing along West & East millrace banks with stepped coping lip
  fillFn(g, 15, 1, 13, 19, 5, 156, pQuoin);
  fillFn(g, 14, 5, 13, 20, 5, 156, pPlinthMid);
  fillFn(g, 50, 1, 13, 53, 5, 156, pQuoin);
  fillFn(g, 49, 5, 13, 53, 5, 156, pPlinthMid);

  // Dry stone footbridge / sluice weir across North end of millrace (z = 13..23)
  fillFn(g, 15, 5, 13, 53, 7, 23, millStonework);
  fillFn(g, 17, 8, 13, 51, 10, 14, pTimberMid);
  fillFn(g, 17, 8, 22, 51, 10, 23, pTimberMid);
  // Bridge balustrade posts
  for (const bx of [18, 29, 40, 50]) {
    fillFn(g, bx, 8, 13, bx + 1, 12, 14, pTimberDark);
    fillFn(g, bx, 8, 22, bx + 1, 12, 23, pTimberDark);
  }

  // Warm oak plank interior floor & South grain-loading dock (y = 1..2 -> walkable top = FLOOR1_TOP = 3 = 0.1875m)
  fillFn(g, PLAN_A, 1, PLAN_C, PLAN_B, 2, PLAN_D + 15, oakPlankFloor);
  // Dressed granite entry apron step at South dock front edge
  fillFn(g, 83, 1, PLAN_D + 16, 143, 1, PLAN_D + 18, pQuoin);
}

function buildWaterwheelAndDryFlume(g, isLod1) {
  // Outer stone-and-timber axle bearing pier grounded cleanly on millrace bed (y = 0..35)
  fillFn(g, 20, 0, MID_Z - 5, 27, 27, MID_Z + 5, millStonework);
  fillFn(g, 19, 0, MID_Z - 6, 28, 5, MID_Z + 6, pPlinthDark);
  fillFn(g, 21, 28, MID_Z - 4, 26, 35, MID_Z + 4, pTimberDark);
  fillFn(g, 20, 29, MID_Z - 3, 27, 33, MID_Z + 3, pIron, MAT_METAL);

  // Heavy horizontal iron-banded oak drive axle piercing West wall into millstone hall (y = 29..32, z = 74..76)
  fillFn(g, 24, 29, MID_Z - 1, 77, 32, MID_Z + 1, pTimberMid);
  fillFn(g, 26, 28, MID_Z - 2, 28, 33, MID_Z + 2, pIron, MAT_METAL);
  fillFn(g, 46, 28, MID_Z - 2, 48, 33, MID_Z + 2, pIron, MAT_METAL);

  // Real Named Movable Overshot Oak Waterwheel (`WATERWHEEL_NODE`, x = 29..41, center cy=31, cz=75, R=24)
  const cy = 31;
  const cz = MID_Z;
  const rInner = 18;
  const rOuter = 24;
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 >= rInner * rInner && d2 <= rOuter * rOuter) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 5 && y < H - 5 && z >= 15 && z < D - 15) {
          fillFn(g, 29, y, z, 31, y, z, pTimberMid, WATERWHEEL_NODE);
          fillFn(g, 39, y, z, 41, y, z, pTimberMid, WATERWHEEL_NODE);
        }
      }
    }
  }
  // 8 radial spokes connecting hub directly to axle & rims (100% 6-connected)
  const spokeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707],
  ];
  for (const [sy, sz] of spokeDirs) {
    for (let t = 0; t <= rOuter; t += 1) {
      const y = Math.round(cy + sy * t);
      const z = Math.round(cz + sz * t);
      fillFn(g, 29, y - 1, z - 1, 32, y + 1, z + 1, pTimberDark, WATERWHEEL_NODE);
      fillFn(g, 38, y - 1, z - 1, 41, y + 1, z + 1, pTimberDark, WATERWHEEL_NODE);
    }
  }
  // Stepped oak overshot paddles spanning between rims (x = 29..41)
  const paddleCount = isLod1 ? 10 : 16;
  for (let i = 0; i < paddleCount; i += 1) {
    const ang = (i / paddleCount) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * 21);
    const pz = Math.round(cz + Math.cos(ang) * 21);
    fillFn(g, 29, py - 1, pz - 1, 41, py + 1, pz + 1, pPlankOak, WATERWHEEL_NODE);
  }

  // Raised Dry-Carved Timber Headrace Flume (x = 31..38, z = 15..61, y = 52..59)
  for (const tz of [20, 38, 56]) {
    fillFn(g, 29, 0, tz - 1, 31, 52, tz + 1, pTimberDark);
    fillFn(g, 38, 0, tz - 1, 40, 52, tz + 1, pTimberDark);
    fillFn(g, 29, 28, tz - 1, 40, 31, tz + 1, pTimberMid);
    fillFn(g, 29, 50, tz - 1, 40, 52, tz + 1, pTimberMid);
    // Stone trestle footings & diagonal timber braces
    fillFn(g, 28, 0, tz - 2, 32, 4, tz + 2, pPlinthDark);
    fillFn(g, 37, 0, tz - 2, 41, 4, tz + 2, pPlinthDark);
    if (!isLod1) {
      for (let b = 0; b < 5; b += 1) {
        g.set(32 + b, 45 + b, tz, pTimberDark(32 + b, 45 + b, tz));
        g.set(37 - b, 45 + b, tz, pTimberDark(37 - b, 45 + b, tz));
      }
    }
  }
  fillFn(g, 31, 52, 15, 38, 59, 61, pTimberMid);
  g.clearBox(32, 54, 15, 37, 60, 62);
  // Iron tie-bands wrapping flume trough
  for (const bz of [26, 44, 58]) {
    fillFn(g, 30, 52, bz, 39, 53, bz + 1, pIron, MAT_METAL);
    fillFn(g, 30, 53, bz, 31, 59, bz + 1, pIron, MAT_METAL);
    fillFn(g, 38, 53, bz, 39, 59, bz + 1, pIron, MAT_METAL);
  }
  // Sluice control gate frame at North end (z = 23)
  fillFn(g, 29, 52, 22, 31, 69, 24, pTimberDark);
  fillFn(g, 38, 52, 22, 40, 69, 24, pTimberDark);
  fillFn(g, 29, 66, 22, 40, 69, 24, pIron, MAT_METAL);
}

function buildMillBodyStairsAndWindows(g, frames, isLod1, rawPanes, rawCloths) {
  // 1. Lower fieldstone walls (y = 3..41) & upper wheat-cream half-timber plaster (y = 42..PLATE)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 4],
    [PLAN_A, PLAN_D - 4, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 4, PLAN_D],
    [PLAN_B - 4, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    fillFn(g, x0, FLOOR1_TOP, z0, x1, 41, z1, millStonework);
    fillFn(g, x0, 42, z0, x1, PLATE, z1, wheatPlaster);
  }

  // Projecting bevelled stone plinth skirt & stone water-table stringcourse
  fillFn(g, PLAN_A - 1, FLOOR1_TOP, PLAN_C - 1, PLAN_B + 1, FLOOR1_TOP + 5, PLAN_D + 1, pPlinthDark);
  fillFn(g, PLAN_A - 2, 40, PLAN_C - 2, PLAN_B + 2, 43, PLAN_D + 2, pTimberDark);
  fillFn(g, PLAN_A - 2, PLATE - 4, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, pTimberDark);

  // Hollow out walkable interior
  g.clearBox(PLAN_A + 5, FLOOR1_TOP, PLAN_C + 5, PLAN_B - 5, PLATE - 1, PLAN_D - 5);

  // Alternating dressed corner quoins on lower fieldstone story
  if (!isLod1) {
    for (let qy = FLOOR1_TOP + 6; qy <= 38; qy += 6) {
      const longX = ((qy >> 2) & 1) === 0;
      const dx = longX ? 5 : 3;
      const dz = longX ? 3 : 5;
      fillFn(g, PLAN_A - 1, qy, PLAN_C - 1, PLAN_A + dx, qy + 3, PLAN_C + dz, pQuoin);
      fillFn(g, PLAN_B - dx, qy, PLAN_C - 1, PLAN_B + 1, qy + 3, PLAN_C + dz, pQuoin);
      fillFn(g, PLAN_A - 1, qy, PLAN_D - dz, PLAN_A + dx, qy + 3, PLAN_D + 1, pQuoin);
      fillFn(g, PLAN_B - dx, qy, PLAN_D - dz, PLAN_B + 1, qy + 3, PLAN_D + 1, pQuoin);
    }
  }

  // Four-sided steppedPier stone buttresses (6.25cm ArchitecturalRelief)
  for (const cx of [59, 87, 138, 166]) {
    steppedPier(frames.front, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.quoinStone, trim: PAL.timberDark });
  }
  for (const cz of [31, 59, 92, 120]) {
    steppedPier(frames.left, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.quoinStone, trim: PAL.timberDark });
  }

  // West Wall Waterwheel Axle Stone Arch Portal (ArchitecturalRelief archRing on left facade)
  archRing(frames.left, {
    center: MID_Z,
    spring: 28,
    radius: 8,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });

  // Half-timbered vertical oak framing, diagonal knee-braces & exposed endgrain eaves corbels
  for (const cx of [72, 100, 125, 154]) {
    fillFn(g, cx - 1, 43, PLAN_D - 1, cx + 1, PLATE - 4, PLAN_D + 1, pTimberMid);
    fillFn(g, cx - 1, 43, PLAN_C - 1, cx + 1, PLATE - 4, PLAN_C + 1, pTimberMid);
    if (!isLod1) {
      for (let b = 0; b < 5; b += 1) {
        g.set(cx + 2 + b, PLATE - 9 + b, PLAN_D + 1, pTimberDark(cx + 2 + b, PLATE - 9 + b, PLAN_D + 1));
        g.set(cx - 2 - b, PLATE - 9 + b, PLAN_D + 1, pTimberDark(cx - 2 - b, PLATE - 9 + b, PLAN_D + 1));
        g.set(cx + 2 + b, PLATE - 9 + b, PLAN_C - 1, pTimberDark(cx + 2 + b, PLATE - 9 + b, PLAN_C - 1));
        g.set(cx - 2 - b, PLATE - 9 + b, PLAN_C - 1, pTimberDark(cx - 2 - b, PLATE - 9 + b, PLAN_C - 1));
      }
    }
  }
  // Exposed endgrain jetty beam ends & eave rafter tails along front & rear
  for (let rx = PLAN_A + 4; rx <= PLAN_B - 4; rx += 8) {
    fillFn(g, rx, 40, PLAN_D + 2, rx + 2, 42, PLAN_D + 3, pEndgrain);
    fillFn(g, rx, 40, PLAN_C - 3, rx + 2, 42, PLAN_C - 2, pEndgrain);
    fillFn(g, rx, PLATE - 3, PLAN_D + 2, rx + 2, PLATE - 1, PLAN_D + 4, pEndgrain);
    fillFn(g, rx, PLATE - 3, PLAN_C - 4, rx + 2, PLATE - 1, PLAN_C - 2, pEndgrain);
  }
  // Half-timber vertical posts along West & East upper walls
  for (const cz of [44, 75, 106]) {
    fillFn(g, PLAN_A - 1, 43, cz - 1, PLAN_A + 1, PLATE - 4, cz + 1, pTimberMid);
    fillFn(g, PLAN_B - 1, 43, cz - 1, PLAN_B + 1, PLATE - 4, cz + 1, pTimberMid);
  }

  // 2. South Front Grain Loading Portal (1.875m wide x 2.375m tall, ZERO glass!) + Veranda + Sack Hoist
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_D - 6, MID_X + 15, FLOOR1_TOP + 38, PLAN_D + 5);
  archRing(frames.front, {
    center: MID_X,
    spring: 28,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const vx of [87, 97, 128, 138]) {
    fillFn(g, vx - 2, FLOOR1_TOP, PLAN_D + 11, vx + 2, FLOOR1_TOP + 4, PLAN_D + 15, pQuoin);
    fillFn(g, vx - 1, FLOOR1_TOP + 5, PLAN_D + 12, vx + 1, 56, PLAN_D + 14, pTimberDark);
    // Iron post collar straps
    fillFn(g, vx - 1, 51, PLAN_D + 11, vx + 1, 52, PLAN_D + 15, pIron, MAT_METAL);
  }
  fillFn(g, 83, 55, PLAN_D, 142, 59, PLAN_D + 16, pTimberMid);
  fillFn(g, 85, 59, PLAN_D, 140, 63, PLAN_D + 12, millRoofTile);
  // Stacked wheat & flour sacks on loading dock
  fillFn(g, 86, FLOOR1_TOP, PLAN_D + 3, 95, FLOOR1_TOP + 9, PLAN_D + 9, pSack);
  fillFn(g, 87, FLOOR1_TOP + 10, PLAN_D + 4, 94, FLOOR1_TOP + 14, PLAN_D + 8, pGrainGold);
  fillFn(g, 131, FLOOR1_TOP, PLAN_D + 3, 140, FLOOR1_TOP + 9, PLAN_D + 9, pPlankOak);
  // Cantilevered upper front sack-hoist beam with endgrain tip, iron chain & hanging grain sack
  fillFn(g, MID_X - 2, PLATE + 3, PLAN_D - 3, MID_X + 2, PLATE + 6, PLAN_D + 15, pTimberDark);
  fillFn(g, MID_X - 2, PLATE + 3, PLAN_D + 15, MID_X + 2, PLATE + 6, PLAN_D + 16, pEndgrain);
  fillFn(g, MID_X - 1, PLATE - 15, PLAN_D + 12, MID_X + 1, PLATE + 3, PLAN_D + 13, pIron, MAT_METAL);
  fillFn(g, MID_X - 4, PLATE - 23, PLAN_D + 10, MID_X + 4, PLATE - 14, PLAN_D + 14, pSack);

  // North Rear Grain Delivery Door (1.50m wide x 2.25m tall, ZERO glass!) & Porch
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_C - 5, MID_X + 12, FLOOR1_TOP + 36, PLAN_C + 6);
  archRing(frames.rear, {
    center: MID_X,
    spring: 26,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const rx of [96, 129]) {
    fillFn(g, rx - 2, FLOOR1_TOP, PLAN_C - 11, rx + 2, FLOOR1_TOP + 4, PLAN_C - 7, pQuoin);
    fillFn(g, rx - 1, FLOOR1_TOP + 5, PLAN_C - 10, rx + 1, 51, PLAN_C - 8, pTimberDark);
  }
  fillFn(g, 92, 50, PLAN_C - 12, 133, 54, PLAN_C, pTimberMid);
  fillFn(g, 95, 54, PLAN_C - 9, 130, 58, PLAN_C, millRoofTile);

  // Warm Nighttime Porch Lanterns anchored cleanly under eaves
  for (const [lxPos, lyPos, lzPos] of [
    [97, 50, PLAN_D + 14],
    [128, 50, PLAN_D + 14],
    [96, 45, PLAN_C - 10],
    [129, 45, PLAN_C - 10],
  ]) {
    fillFn(g, lxPos - 1, lyPos + 2, lzPos - 1, lxPos + 1, lyPos + 5, lzPos + 1, pIron, MAT_METAL);
    g.box(lxPos - 1, lyPos, lzPos - 1, lxPos + 1, lyPos + 1, lzPos + 1, PAL.lanternWarm, MAT_LAMP);
    fillFn(g, lxPos - 1, lyPos - 1, lzPos - 1, lxPos + 1, lyPos - 1, lzPos + 1, pIron, MAT_METAL);
  }

  // 3. East-Flank Projecting Miller's Hearth Chimney (North-East, clear of stairs) & True Flue
  fillFn(g, 169, FLOOR1_TOP, 33, 182, 61, 46, millStonework);
  fillFn(g, 171, 62, 34, 181, 113, 45, pBrick);
  fillFn(g, 173, 114, 36, 180, MILL_FLUE.topY, 43, pBrick);
  fillFn(g, 172, MILL_FLUE.topY - 3, 35, 181, MILL_FLUE.topY, 44, pIron, MAT_METAL);
  g.clearBox(166, FLOOR1_TOP, 36, 178, FLOOR1_TOP + 15, 42);
  g.box(173, FLOOR1_TOP, 37, 178, FLOOR1_TOP + 2, 41, PAL.hearthEmber, MAT_LAMP);

  // 4. Walkable Interior: Paired Granite Millstones, 2F Grain Loft & Continuous 1:2 L-Staircase
  fillFn(g, 64, FLOOR1_TOP, MID_Z - 9, 87, FLOOR1_TOP + 10, MID_Z + 9, pTimberMid);
  fillFn(g, 67, FLOOR1_TOP + 11, MID_Z - 8, 84, FLOOR1_TOP + 18, MID_Z + 8, pMillstone);
  fillFn(g, 72, FLOOR1_TOP + 19, MID_Z - 4, 79, FLOOR1_TOP + 27, MID_Z + 4, pPlankOak);
  // Iron hoop around runner millstone
  fillFn(g, 66, FLOOR1_TOP + 14, MID_Z - 8, 85, FLOOR1_TOP + 15, MID_Z + 8, pIron, MAT_METAL);

  // Warm 1F Interior Hanging Lamp over millstones
  fillFn(g, 95, LOFT_SLAB - 10, MID_Z, 96, LOFT_SLAB - 1, MID_Z + 1, pIron, MAT_METAL);
  g.box(93, LOFT_SLAB - 14, MID_Z - 1, 97, LOFT_SLAB - 10, MID_Z + 2, PAL.lanternWarm, MAT_LAMP);

  // 2F Grain Bin & Sifting Loft Deck (y = 49..50, walkable top = LOFT_TOP = 51 = 3.1875m)
  // North Loft Deck (flush with Flight 2 arrival at z = 48!)
  fillFn(g, PLAN_A + 5, LOFT_SLAB, PLAN_C + 5, PLAN_B - 5, LOFT_TOP - 1, 48, oakPlankFloor);
  // West & Center Loft Deck (leaving East-South stairwell x=147..167, z=49..119 completely open!)
  fillFn(g, PLAN_A + 5, LOFT_SLAB, 49, 146, LOFT_TOP - 1, 87, oakPlankFloor);
  // Protective loft balustrade along South edge (z=85..87) & East stairwell edge (x=145..146)
  fillFn(g, PLAN_A + 5, LOFT_TOP, 86, 146, LOFT_TOP + 10, 87, pTimberMid);
  fillFn(g, 145, LOFT_TOP, 49, 146, LOFT_TOP + 10, 87, pTimberMid);
  // Sifting bin & grain sacks on 2F loft
  fillFn(g, 69, LOFT_TOP, 35, 87, LOFT_TOP + 9, 46, pSack);
  fillFn(g, 92, LOFT_TOP, 35, 108, LOFT_TOP + 8, 45, pPlankOak);

  // Continuous 1:2 L-Shaped Oak Staircase (1F 0.1875m -> 2F 3.1875m)
  // Flight 1 (ascending East +X along z = 101..119, width 1.1875m): 22 steps (x = 107..150, y_top = 3..24)
  for (let i = 0; i < 22; i += 1) {
    const sx0 = 107 + i * 2;
    const syTop = FLOOR1_TOP + i;
    fillFn(g, sx0, 0, 101, sx0 + 1, syTop - 1, 119, pTimberDark);
    fillFn(g, sx0, syTop, 101, sx0 + 1, syTop, 119, pPlankOak);
  }
  // SE Mid-Landing (x = 151..166, z = 101..119, y_top = 24, walkable top = 25)
  fillFn(g, 151, 0, 101, 166, 23, 119, pTimberDark);
  fillFn(g, 151, 24, 101, 166, 24, 119, pPlankOak);

  // Flight 2 (ascending North -Z along East wall x = 151..166, width 1.00m): 26 steps (z = 100..49, y_top = 25..50)
  for (let i = 0; i < 26; i += 1) {
    const sz1 = 100 - i * 2;
    const syTop = 25 + i;
    fillFn(g, 151, 0, sz1 - 1, 166, syTop - 1, sz1, pTimberDark);
    fillFn(g, 151, syTop, sz1 - 1, 166, syTop, sz1, pPlankOak);
  }

  // 5. Recessed Pine-Shuttered Mill Windows (14 glassPanes, warm nighttime glow, solidly anchored!)
  const addMillWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    const um = (u0 + u1) >> 1;
    const ym = (y0 + y1) >> 1;
    if (face === 'front' || face === 'rear') {
      const zIn = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zOut = outwardSign > 0 ? wallPos : wallPos + 4;
      const zMid = outwardSign > 0 ? wallPos - 2 : wallPos + 2;
      const s0 = Math.min(zIn, wallPos + outwardSign * 3);
      const s1 = Math.max(zOut, wallPos + outwardSign * 3);
      g.clearBox(u0, y0, zIn, u1, y1, zOut);
      // Projecting bevelled stone sill & heavy oak lintel
      fillFn(g, u0 - 3, y0 - 2, s0, u1 + 3, y0 - 1, s1, pQuoin);
      fillFn(g, u0 - 3, y1 + 1, s0, u1 + 3, y1 + 3, s1, pTimberDark);
      // Central mullion & transom cross-bars
      fillFn(g, um, y0 - 1, zMid, um, y1 + 1, zMid, pPlankOak);
      fillFn(g, u0, ym, zMid, u1, ym, zMid, pPlankOak);
      // Pine shutters with forged iron strap hinges
      const zShut = wallPos + outwardSign * 2;
      fillFn(g, u0 - 5, y0, Math.min(wallPos, zShut), u0 - 2, y1, Math.max(wallPos, zShut), pShutter);
      fillFn(g, u1 + 2, y0, Math.min(wallPos, zShut), u1 + 5, y1, Math.max(wallPos, zShut), pShutter);
      if (!isLod1) {
        g.set(u0 - 2, y0 + 2, zShut, pIron(u0 - 2, y0 + 2, zShut), MAT_METAL);
        g.set(u0 - 2, y1 - 2, zShut, pIron(u0 - 2, y1 - 2, zShut), MAT_METAL);
        g.set(u1 + 2, y0 + 2, zShut, pIron(u1 + 2, y0 + 2, zShut), MAT_METAL);
        g.set(u1 + 2, y1 - 2, zShut, pIron(u1 + 2, y1 - 2, zShut), MAT_METAL);
      }
      rawPanes.push({
        gx: (u0 + u1) * 0.5 + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: zMid + 0.5,
        rot: [0, outwardSign > 0 ? 0 : Math.PI, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    } else {
      const xIn = outwardSign > 0 ? wallPos - 4 : wallPos;
      const xOut = outwardSign > 0 ? wallPos : wallPos + 4;
      const xMid = outwardSign > 0 ? wallPos - 2 : wallPos + 2;
      const s0 = Math.min(xIn, wallPos + outwardSign * 3);
      const s1 = Math.max(xOut, wallPos + outwardSign * 3);
      g.clearBox(xIn, y0, u0, xOut, y1, u1);
      fillFn(g, s0, y0 - 2, u0 - 3, s1, y0 - 1, u1 + 3, pQuoin);
      fillFn(g, s0, y1 + 1, u0 - 3, s1, y1 + 3, u1 + 3, pTimberDark);
      fillFn(g, xMid, y0 - 1, um, xMid, y1 + 1, um, pPlankOak);
      fillFn(g, xMid, ym, u0, xMid, ym, u1, pPlankOak);
      const xShut = wallPos + outwardSign * 2;
      fillFn(g, Math.min(wallPos, xShut), y0, u0 - 5, Math.max(wallPos, xShut), y1, u0 - 2, pShutter);
      fillFn(g, Math.min(wallPos, xShut), y0, u1 + 2, Math.max(wallPos, xShut), y1, u1 + 5, pShutter);
      if (!isLod1) {
        g.set(xShut, y0 + 2, u0 - 2, pIron(xShut, y0 + 2, u0 - 2), MAT_METAL);
        g.set(xShut, y1 - 2, u0 - 2, pIron(xShut, y1 - 2, u0 - 2), MAT_METAL);
        g.set(xShut, y0 + 2, u1 + 2, pIron(xShut, y0 + 2, u1 + 2), MAT_METAL);
        g.set(xShut, y1 - 2, u1 + 2, pIron(xShut, y1 - 2, u1 + 2), MAT_METAL);
      }
      rawPanes.push({
        gx: xMid + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: (u0 + u1) * 0.5 + 0.5,
        rot: [0, outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    }
  };

  // Front windows (4)
  addMillWindow('front', 64, 77, 15, 31, PLAN_D, 1);
  addMillWindow('front', 148, 161, 15, 31, PLAN_D, 1);
  addMillWindow('front', 64, 77, 61, 77, PLAN_D, 1);
  addMillWindow('front', 148, 161, 61, 77, PLAN_D, 1);
  // Rear windows (4)
  addMillWindow('rear', 64, 77, 15, 31, PLAN_C, -1);
  addMillWindow('rear', 148, 161, 15, 31, PLAN_C, -1);
  addMillWindow('rear', 64, 77, 61, 77, PLAN_C, -1);
  addMillWindow('rear', 148, 161, 61, 77, PLAN_C, -1);
  // West upper loft windows above waterwheel (3)
  addMillWindow('left', 38, 51, 61, 77, PLAN_A, -1);
  addMillWindow('left', 69, 82, 61, 77, PLAN_A, -1);
  addMillWindow('left', 100, 113, 61, 77, PLAN_A, -1);
  // East windows south of chimney (3)
  addMillWindow('right', 66, 79, 15, 31, PLAN_B, 1);
  addMillWindow('right', 66, 79, 61, 77, PLAN_B, 1);
  addMillWindow('right', 97, 110, 61, 77, PLAN_B, 1);

  // 6. 4 Rod-Anchored Striped Mill Awnings & Guild Banners (`clothParts`, `pin: 'top'`, active wind sway)
  const awnings = [
    { gx: 70, gy: 36, gz: PLAN_D + 4, w: 18, h: 8, rot: [0, 0, 0], tint: PAL.awningGreen, amp: 0.085, freq: 1.85, phase: 0.2 },
    { gx: 155, gy: 36, gz: PLAN_D + 4, w: 18, h: 8, rot: [0, 0, 0], tint: PAL.awningLinen, amp: 0.092, freq: 2.04, phase: 1.5 },
    { gx: 70, gy: 36, gz: PLAN_C - 4, w: 18, h: 8, rot: [0, Math.PI, 0], tint: PAL.awningLinen, amp: 0.088, freq: 1.92, phase: 2.8 },
    { gx: 155, gy: 36, gz: PLAN_C - 4, w: 18, h: 8, rot: [0, Math.PI, 0], tint: PAL.awningGreen, amp: 0.094, freq: 2.12, phase: 4.1 },
  ];
  for (const aw of awnings) {
    const wallZ = aw.gz > MID_Z ? PLAN_D : PLAN_C;
    const zMin = Math.min(wallZ, aw.gz);
    const zMax = Math.max(wallZ, aw.gz);
    fillFn(g, aw.gx - 8, aw.gy + 4, aw.gz, aw.gx + 8, aw.gy + 4, aw.gz, pTimberDark);
    fillFn(g, aw.gx - 6, aw.gy + 4, zMin, aw.gx - 6, aw.gy + 4, zMax, pTimberDark);
    fillFn(g, aw.gx + 6, aw.gy + 4, zMin, aw.gx + 6, aw.gy + 4, zMax, pTimberDark);
    rawCloths.push({
      gx: aw.gx + 0.5,
      gy: aw.gy,
      gz: aw.gz + (aw.gz > MID_Z ? 0.35 : -0.35),
      rot: aw.rot,
      size: [toM(aw.w), toM(aw.h)],
      tint: aw.tint,
      pin: 'top',
      amplitude: aw.amp,
      frequency: aw.freq,
      phase: aw.phase,
    });
  }

  if (!isLod1) {
    for (const [mx, mz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_B + 1, PLAN_C - 1]]) {
      fillFn(g, mx - 1, FLOOR1_TOP, mz - 1, mx + 1, 18, mz + 1, pMossStone);
    }
  }
}

function buildMillRoofAndCarveFlue(g, isLod1) {
  for (let s = 0; s <= 24; s += 1) {
    const y0 = PLATE - 1 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    // East & West plastered gable infill
    fillFn(g, PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 4, y0 + 1, Math.min(PLAN_D, z1 - 4), wheatPlaster);
    fillFn(g, PLAN_B - 4, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), wheatPlaster);
    // Sloped roof courses
    fillFn(g, PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, millRoofTile);
    fillFn(g, PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, millRoofTile);
    // Projecting timber bargeboards at East/West gable verges
    fillFn(g, PLAN_A - 6, y0, z0, PLAN_A - 5, y0 + 1, z0 + 2, pTimberDark);
    fillFn(g, PLAN_A - 6, y0, z1 - 2, PLAN_A - 5, y0 + 1, z1, pTimberDark);
    fillFn(g, PLAN_B + 5, y0, z0, PLAN_B + 6, y0 + 1, z0 + 2, pTimberDark);
    fillFn(g, PLAN_B + 5, y0, z1 - 2, PLAN_B + 6, y0 + 1, z1, pTimberDark);
    // Standing roof tile ribs at 6.25cm scale (LOD0)
    if (!isLod1) {
      for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 8) {
        g.set(rx, y0 + 2, z0 + 1, pRoofRidge(rx, y0 + 2, z0 + 1));
        g.set(rx, y0 + 2, z1 - 1, pRoofRidge(rx, y0 + 2, z1 - 1));
      }
    }
    if (z1 - z0 <= 9) {
      fillFn(g, PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 3, z1, pRoofRidge);
      break;
    }
  }
  fillFn(g, PLAN_A - 6, 138, MID_Z - 2, PLAN_B + 6, 141, MID_Z + 2, pRoofRidge);

  // Twin Pitched Dormers on South & North roof slopes
  for (const [z0, z1] of [[PLAN_D - 14, PLAN_D + 1], [PLAN_C - 1, PLAN_C + 14]]) {
    fillFn(g, 100, 97, z0, 126, 113, z1, wheatPlaster);
    fillFn(g, 99, 97, z0, 101, 113, z1, pTimberDark);
    fillFn(g, 125, 97, z0, 127, 113, z1, pTimberDark);
    for (let ds = 0; ds <= 8; ds += 1) {
      fillFn(g, 97 + ds * 2, 113 + ds, z0 - 1, 129 - ds * 2, 114 + ds, z1 + 1, millRoofTile);
    }
  }

  // Re-assert East brick chimney cleanly above roof overhang & carve continuous hollow vertical flue
  fillFn(g, 173, 90, 36, 180, MILL_FLUE.topY, 43, pBrick);
  fillFn(g, 172, MILL_FLUE.topY - 3, 35, 181, MILL_FLUE.topY, 44, pIron, MAT_METAL);
  g.clearBox(MILL_FLUE.x0, FLOOR1_TOP + 3, MILL_FLUE.z0, MILL_FLUE.x1, MILL_FLUE.topY + 4, MILL_FLUE.z1);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_stone_millrace_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: +((lx(49) - lx(20)) * (lz(154) - lz(15)) * (ly(6) - ly(1)) * 1000).toFixed(2),
    spillRimY: ly(6),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_stone_millrace_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((lx(20) + lx(49)) * 0.5).toFixed(4),
          y: ly(6),
          z: +((lz(15) + lz(154)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(lx(49) - lx(20), lz(154) - lz(15)) * 0.5).toFixed(4),
      }),
      Object.freeze({
        id: 'west_stone_millrace_channel_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: lx(35), y: ly(4.5), z: lz(15) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'west_stone_millrace_channel_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: lx(35), y: ly(4.5), z: lz(154) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'west_timber_headrace_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: +((lx(37) - lx(32)) * (lz(61) - lz(15)) * (ly(59) - ly(54)) * 1000).toFixed(2),
    spillRimY: ly(59),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_timber_headrace_flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((lx(32) + lx(37)) * 0.5).toFixed(4),
          y: ly(59),
          z: +((lz(15) + lz(61)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(lx(37) - lx(32), lz(61) - lz(15)) * 0.5).toFixed(4),
      }),
      Object.freeze({
        id: 'west_timber_headrace_flume_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: lx(35), y: ly(57), z: lz(15) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'west_timber_headrace_flume_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: lx(35), y: ly(57), z: lz(61) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "p3b_c5_rur_waterwheel_grain_mill_hydro_rotor",
    pivot: Object.freeze({
      x: -4.25,
      y: 1.9375,
      z: -0.625,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel === 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const rawPanes = [];
  const rawCloths = [];

  buildFoundationAndDryMillrace(g);
  buildWaterwheelAndDryFlume(g, isLod1);
  buildMillBodyStairsAndWindows(g, frames, isLod1, rawPanes, rawCloths);
  buildMillRoofAndCarveFlue(g, isLod1);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), ly(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? PAL.windowWarm,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), ly(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude,
        frequency: cp.frequency,
        phase: cp.phase,
      })
    )
  );

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.roofTerra, 1.0);

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,9.5,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.55,"hz":3.65,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;
