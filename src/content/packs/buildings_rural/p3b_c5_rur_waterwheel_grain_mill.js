/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_waterwheel_grain_mill.js
 * Phase 3 (S2_PHASE3) Wave P3B14 Seat 3 (`neon03`) Dedicated Rework Module:
 * `c5_rur_waterwheel_grain_mill` (水车谷物磨坊 / Rural Waterwheel Grain Mill)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Continuous 1:2 L-shaped oak staircase (rise=1, run=2, width 1.04m-1.20m)
 *     connects 1F Millstone Grinding Hall (0.16m) flush to 2F Grain Bin & Sifting Loft (3.20m) with
 *     unobstructed >= 2.56m headroom; South grain-loading portal (1.92m wide x 2.40m tall) and North
 *     rear delivery door (1.44m x 2.24m) carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. Rural Grain Mill Heritage & Rotating Waterwheel: Preserves fieldstone lower walls, wheat-cream
 *     half-timbered upper walls, steep pitched shingle-and-terracotta gable roof with twin dormers,
 *     cantilevered front sack-hoist, paired interior granite millstones, and East brick miller chimney
 *     with true continuous vertical hollow flue; mounts real named movable overshot oak waterwheel
 *     (`mill_overshot_waterwheel`, `spin`) resolvable via `handle.object3D.getObjectByName` with real
 *     geometry buffers, bound to `kineticParts` and `atomicSpec` (`control` port).
 *  3. 3D `WATER_LAYOUT_V2` & Nighttime Warm Glow: Dry-carved West stone millrace channel and raised
 *     timber headrace flume registered in `WATER_LAYOUT_V2` (zero baked water voxels); warm nighttime
 *     porch lanterns, interior hearth embers, and 14 pine-shuttered warm-tinted windows (`glassPanes`).
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), 4 rod-anchored wind-swaying
 *     mill awnings/banners (`clothParts`, `pin: 'top'`), top-level static `entryId`, `spec`,
 *     `facadePlan`, `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_waterwheel_grain_mill';

const VS = 0.08;
const W = 160;
const H = 136;
const D = 132;

const PLAN_A = 42;
const PLAN_B = 134;
const PLAN_C = 20;
const PLAN_D = 98;
const MID_X = 88;
const MID_Z = 59;

const FLOOR1_TOP = 2; // 0.16m
const LOFT_SLAB = 38;
const LOFT_TOP = 40; // 3.20m
const PLATE = 72; // 5.76m

// East-flank miller warming hearth & unobstructed vertical chimney flue (clear of stairs)
const MILL_FLUE = Object.freeze({ x0: 136, x1: 139, z0: 29, z1: 32, topY: 118 });

// Symmetric courtyard footprint x = 10..150, z = 10..122 -> nominal center (80.5, 66.5)
const NOMINAL_CX = 80.5;
const NOMINAL_CZ = 66.5;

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
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'west_stone_millrace_channel',
      shape: 'rect',
      minX: lx(16),
      maxX: lx(38),
      minZ: lz(12),
      maxZ: lz(120),
      floorY: ly(1),
      rimY: ly(5),
      surfaceY: ly(3.5),
      inlet: Object.freeze({ x: lx(27), y: ly(3.5), z: lz(12) }),
      outlet: Object.freeze({ x: lx(27), y: ly(3.5), z: lz(120) }),
    }),
    Object.freeze({
      id: 'west_timber_headrace_flume',
      shape: 'rect',
      minX: lx(25),
      maxX: lx(29),
      minZ: lz(12),
      maxZ: lz(48),
      floorY: ly(42),
      rimY: ly(46),
      surfaceY: ly(44.5),
      inlet: Object.freeze({ x: lx(27), y: ly(44.5), z: lz(12) }),
      outlet: Object.freeze({ x: lx(27), y: ly(44.5), z: lz(48) }),
    }),
  ]),
});

const HEARTH_RECORD = Object.freeze({
  id: 'miller_warming_hearth',
  hearthCenter: Object.freeze({ x: lx(137), y: ly(FLOOR1_TOP + 6), z: lz(31) }),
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
  doorClearWidthM: toM(24),
  doorClearHeightM: toM(30),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze(['rural_building', 'waterwheel_mill', 'grain_mill', 'half_timber']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 4),
    maxX: lx(PLAN_B - 4),
    minZ: lz(PLAN_C + 4),
    maxZ: lz(PLAN_D - 4),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: 0,
    plate: PLATE,
  }),
  storyHeightsMeters: Object.freeze([toM(LOFT_SLAB - FLOOR1_TOP), toM(PLATE - LOFT_TOP)]),
  waterLayout: WATER_LAYOUT_V2,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_grain_loading_portal',
      side: 'front',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_D),
      clearWidthM: toM(24),
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'north_rear_mill_door',
      side: 'rear',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(18),
      clearHeightM: toM(28),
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
    pivot: Object.freeze([lx(27), ly(24), lz(MID_Z)]),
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
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 12)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 16)],
    ),
    makeSocket(
      'sock_mill_waterwheel_sluice',
      [lx(27), ly(6), lz(16)],
      [lx(27), ly(24), lz(MID_Z)],
      [lx(27), ly(6), lz(12)],
      WATERWHEEL_NODE,
    ),
    makeSocket(
      'sock_mill_granite_millstones',
      [lx(74), ly(FLOOR1_TOP), lz(MID_Z)],
      [lx(59), ly(FLOOR1_TOP + 12), lz(MID_Z)],
      [lx(78), ly(FLOOR1_TOP), lz(MID_Z)],
    ),
    makeSocket(
      'sock_mill_millrace_draw',
      [lx(42), ly(FLOOR1_TOP), lz(108)],
      [lx(34), ly(3.5), lz(108)],
      [lx(46), ly(FLOOR1_TOP), lz(108)],
    ),
    makeSocket(
      'sock_mill_miller_hearth',
      [lx(124), ly(FLOOR1_TOP), lz(31)],
      [lx(135), ly(FLOOR1_TOP + 6), lz(31)],
      [lx(120), ly(FLOOR1_TOP), lz(31)],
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
      at: Object.freeze([lx(27), ly(24), lz(MID_Z)]),
    }),
    Object.freeze({
      id: 'mill_stone_grinding_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_mill_granite_millstones',
      at: Object.freeze([lx(59), ly(FLOOR1_TOP + 12), lz(MID_Z)]),
    }),
    Object.freeze({
      id: 'mill_west_millrace_water',
      kind: 'water',
      socket: 'sock_mill_millrace_draw',
      at: Object.freeze([lx(34), ly(3.5), lz(108)]),
    }),
    Object.freeze({
      id: 'mill_hearth_embers',
      kind: 'light',
      socket: 'sock_mill_miller_hearth',
      at: Object.freeze([lx(135), ly(FLOOR1_TOP + 6), lz(31)]),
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

function millStonework(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 13;
  if (m === 0 && y <= 18) return PAL.mossGreen;
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.plinthMid;
  if (h === 1) return PAL.wainscot;
  return PAL.quoinStone;
}

function wheatPlaster(x, y, z) {
  return (((x >> 3) + (y >> 2) + (z >> 3)) & 1) === 0 ? PAL.wallCream : PAL.wallWarm;
}

function millRoofTile(x, y, z) {
  return (((x >> 2) + (y >> 1) + (z >> 2)) & 1) === 0 ? PAL.roofMain : PAL.roofTerra;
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
  // Flush fieldstone courtyard slab seated at y = 0..1 (x = 10..150, z = 10..122)
  g.box(10, 0, 10, 150, 0, 122, PAL.plinthDark);
  fillFn(g, 10, 1, 10, 150, 1, 122, millStonework);

  // Dry-carved West Stone Millrace Channel (x = 16..38, z = 10..122, bed at y = 0, ZERO baked water voxels!)
  g.clearBox(16, 1, 10, 38, 6, 122);
  // Dressed stone channel curbing along West & East millrace banks
  g.box(12, 1, 10, 15, 4, 122, PAL.quoinStone);
  g.box(39, 1, 10, 41, 4, 122, PAL.quoinStone);
  // Dry stone footbridge / sluice weir across North end of millrace (z = 10..18)
  fillFn(g, 12, 4, 10, 41, 5, 18, millStonework);
  g.box(14, 6, 10, 40, 8, 11, PAL.timberMid);
  g.box(14, 6, 17, 40, 8, 18, PAL.timberMid);

  // Warm oak plank interior floor & South grain-loading dock (y = 1 -> walkable top = FLOOR1_TOP = 2 = 0.16m)
  fillFn(g, PLAN_A, 1, PLAN_C, PLAN_B, 1, PLAN_D + 12, (x) =>
    ((x >> 2) & 1) === 0 ? PAL.plankOak : PAL.plankDark
  );
}

function buildWaterwheelAndDryFlume(g, isLod1) {
  // Outer stone-and-timber axle bearing pier grounded cleanly on millrace bed (y = 0..27)
  fillFn(g, 16, 0, MID_Z - 4, 21, 21, MID_Z + 4, millStonework);
  g.box(17, 22, MID_Z - 3, 20, 27, MID_Z + 3, PAL.timberDark);
  g.box(16, 23, MID_Z - 2, 21, 26, MID_Z + 2, PAL.ironDark, MAT_METAL);

  // Heavy horizontal iron-banded oak drive axle piercing West wall into millstone hall (y = 23..25, z = 58..60)
  g.box(19, 23, MID_Z - 1, 60, 25, MID_Z + 1, PAL.timberMid);
  g.box(21, 22, MID_Z - 2, 22, 26, MID_Z + 2, PAL.ironDark, MAT_METAL);
  g.box(36, 22, MID_Z - 2, 38, 26, MID_Z + 2, PAL.ironDark, MAT_METAL);

  // Real Named Movable Overshot Oak Waterwheel (`WATERWHEEL_NODE`, x = 23..32, center cy=24, cz=59, R=19)
  const cy = 24;
  const cz = MID_Z;
  const rInner = 14;
  const rOuter = 19;
  for (let dy = -rOuter; dy <= rOuter; dy += 1) {
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 >= rInner * rInner && d2 <= rOuter * rOuter) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 4 && y < H - 4 && z >= 12 && z < D - 12) {
          g.box(23, y, z, 24, y, z, PAL.timberMid, WATERWHEEL_NODE);
          g.box(31, y, z, 32, y, z, PAL.timberMid, WATERWHEEL_NODE);
        }
      }
    }
  }
  // 8 radial spokes connecting hub directly to axle & rims (100% 6-connected!)
  const spokeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707],
  ];
  for (const [sy, sz] of spokeDirs) {
    for (let t = 0; t <= rOuter; t += 1) {
      const y = Math.round(cy + sy * t);
      const z = Math.round(cz + sz * t);
      g.box(23, y - 1, z - 1, 25, y + 1, z + 1, PAL.timberDark, WATERWHEEL_NODE);
      g.box(30, y - 1, z - 1, 32, y + 1, z + 1, PAL.timberDark, WATERWHEEL_NODE);
    }
  }
  // Stepped oak overshot paddles spanning between rims (x = 23..32)
  const paddleCount = isLod1 ? 10 : 16;
  for (let i = 0; i < paddleCount; i += 1) {
    const ang = (i / paddleCount) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * 16.5);
    const pz = Math.round(cz + Math.cos(ang) * 16.5);
    g.box(23, py - 1, pz - 1, 32, py + 1, pz + 1, PAL.plankOak, WATERWHEEL_NODE);
  }

  // Raised Dry-Carved Timber Headrace Flume (x = 24..30, z = 12..48, y = 41..46)
  for (const tz of [16, 30, 44]) {
    g.box(23, 0, tz - 1, 24, 41, tz + 1, PAL.timberDark);
    g.box(30, 0, tz - 1, 31, 41, tz + 1, PAL.timberDark);
    g.box(23, 22, tz - 1, 31, 24, tz + 1, PAL.timberMid);
    g.box(23, 39, tz - 1, 31, 41, tz + 1, PAL.timberMid);
  }
  g.box(24, 41, 12, 30, 46, 48, PAL.timberMid);
  g.clearBox(25, 42, 12, 29, 47, 49);
  // Sluice control gate frame at North end (z = 18)
  g.box(23, 41, 17, 24, 54, 19, PAL.timberDark);
  g.box(30, 41, 17, 31, 54, 19, PAL.timberDark);
  g.box(23, 52, 17, 31, 54, 19, PAL.ironDark, MAT_METAL);
}

function buildMillBodyStairsAndWindows(g, frames, isLod1, rawPanes, rawCloths) {
  // 1. Lower fieldstone walls (y = 2..32) & upper wheat-cream half-timber plaster (y = 33..PLATE)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 3],
    [PLAN_A, PLAN_D - 3, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 3, PLAN_D],
    [PLAN_B - 3, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    fillFn(g, x0, FLOOR1_TOP, z0, x1, 32, z1, millStonework);
    fillFn(g, x0, 33, z0, x1, PLATE, z1, wheatPlaster);
  }

  // Sculpted oak jetty beams & eaves collar
  g.box(PLAN_A - 2, 32, PLAN_C - 2, PLAN_B + 2, 34, PLAN_D + 2, PAL.timberDark);
  g.box(PLAN_A - 2, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, PAL.timberDark);

  // Hollow out walkable interior
  g.clearBox(PLAN_A + 4, FLOOR1_TOP, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided steppedPier stone buttresses
  for (const cx of [46, 68, 108, 130]) {
    steppedPier(frames.front, { center: cx, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }
  for (const cz of [24, 46, 72, 94]) {
    steppedPier(frames.left, { center: cz, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }

  // Half-timbered vertical oak framing & eaves corbels
  for (const cx of [56, 78, 98, 120]) {
    g.box(cx - 1, 34, PLAN_D - 1, cx + 1, PLATE - 3, PLAN_D + 1, PAL.timberMid);
    g.box(cx - 1, 34, PLAN_C - 1, cx + 1, PLATE - 3, PLAN_C + 1, PAL.timberMid);
  }

  // 2. South Front Grain Loading Portal (1.92m wide x 2.40m tall, ZERO glass!) + Veranda + Sack Hoist
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - 5, MID_X + 12, FLOOR1_TOP + 30, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 22,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const vx of [68, 76, 100, 108]) {
    g.box(vx - 1, FLOOR1_TOP, PLAN_D + 9, vx + 1, 44, PLAN_D + 11, PAL.timberDark);
  }
  g.box(65, 43, PLAN_D, 111, 46, PLAN_D + 12, PAL.timberMid);
  fillFn(g, 67, 46, PLAN_D, 109, 49, PLAN_D + 9, millRoofTile);
  // Stacked wheat & flour sacks on loading dock
  g.box(67, FLOOR1_TOP, PLAN_D + 2, 74, FLOOR1_TOP + 7, PLAN_D + 7, PAL.grainSack);
  g.box(68, FLOOR1_TOP + 8, PLAN_D + 3, 73, FLOOR1_TOP + 11, PLAN_D + 6, PAL.grainGold);
  g.box(102, FLOOR1_TOP, PLAN_D + 2, 109, FLOOR1_TOP + 7, PLAN_D + 7, PAL.plankOak);
  // Cantilevered upper front sack-hoist beam with iron chain & hanging grain sack
  g.box(MID_X - 2, PLATE + 2, PLAN_D - 2, MID_X + 2, PLATE + 5, PLAN_D + 12, PAL.timberDark);
  g.box(MID_X - 1, PLATE - 12, PLAN_D + 9, MID_X + 1, PLATE + 2, PLAN_D + 10, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 3, PLATE - 18, PLAN_D + 8, MID_X + 3, PLATE - 11, PLAN_D + 11, PAL.grainSack);

  // North Rear Grain Delivery Door (1.44m wide x 2.24m tall, ZERO glass!) & Porch
  g.clearBox(MID_X - 9, FLOOR1_TOP, PLAN_C - 4, MID_X + 9, FLOOR1_TOP + 28, PLAN_C + 5);
  archRing(frames.rear, {
    center: MID_X,
    spring: 20,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  g.box(74, FLOOR1_TOP, PLAN_C - 8, 76, 40, PLAN_C - 6, PAL.timberDark);
  g.box(100, FLOOR1_TOP, PLAN_C - 8, 102, 40, PLAN_C - 6, PAL.timberDark);
  g.box(72, 39, PLAN_C - 9, 104, 42, PLAN_C, PAL.timberMid);
  fillFn(g, 74, 42, PLAN_C - 7, 102, 45, PLAN_C, millRoofTile);

  // Warm Nighttime Porch Lanterns anchored cleanly under eaves
  for (const [lxPos, lyPos, lzPos] of [
    [76, 39, PLAN_D + 11],
    [100, 39, PLAN_D + 11],
    [76, 35, PLAN_C - 8],
    [100, 35, PLAN_C - 8],
  ]) {
    g.box(lxPos - 1, lyPos + 2, lzPos - 1, lxPos + 1, lyPos + 4, lzPos + 1, PAL.ironDark, MAT_METAL);
    g.box(lxPos - 1, lyPos, lzPos - 1, lxPos + 1, lyPos + 1, lzPos + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lxPos - 1, lyPos - 1, lzPos - 1, lxPos + 1, lyPos - 1, lzPos + 1, PAL.ironDark, MAT_METAL);
  }

  // 3. East-Flank Projecting Miller's Hearth Chimney (North-East, clear of stairs) & True Flue
  fillFn(g, 132, FLOOR1_TOP, 26, 142, 48, 36, millStonework);
  g.box(134, 49, 27, 141, 88, 35, PAL.brickChimney);
  g.box(135, 89, 28, 140, MILL_FLUE.topY, 34, PAL.brickChimney);
  g.box(134, MILL_FLUE.topY - 2, 27, 141, MILL_FLUE.topY, 35, PAL.ironDark, MAT_METAL);
  g.clearBox(130, FLOOR1_TOP, 28, 139, FLOOR1_TOP + 12, 33);
  g.box(135, FLOOR1_TOP, 29, 139, FLOOR1_TOP + 2, 32, PAL.hearthEmber, MAT_LAMP);

  // 4. Walkable Interior: Paired Granite Millstones, 2F Grain Loft & Continuous 1:2 L-Staircase
  g.box(50, FLOOR1_TOP, MID_Z - 7, 68, FLOOR1_TOP + 8, MID_Z + 7, PAL.timberMid);
  g.box(52, FLOOR1_TOP + 9, MID_Z - 6, 66, FLOOR1_TOP + 14, MID_Z + 6, PAL.millstone);
  g.box(56, FLOOR1_TOP + 15, MID_Z - 3, 62, FLOOR1_TOP + 21, MID_Z + 3, PAL.plankOak);

  // Warm 1F Interior Hanging Lamp over millstones
  g.box(74, LOFT_SLAB - 8, MID_Z, 75, LOFT_SLAB - 1, MID_Z + 1, PAL.ironDark, MAT_METAL);
  g.box(73, LOFT_SLAB - 11, MID_Z - 1, 76, LOFT_SLAB - 8, MID_Z + 2, PAL.lanternWarm, MAT_LAMP);

  // 2F Grain Bin & Sifting Loft Deck (y = 38..39, walkable top = LOFT_TOP = 40 = 3.20m)
  // North Loft Deck (flush with Flight 2 arrival at z = 36!)
  g.box(PLAN_A + 4, LOFT_SLAB, PLAN_C + 4, PLAN_B - 4, LOFT_TOP - 1, 36, PAL.plankDark);
  // West & Center Loft Deck (leaving East-South stairwell x=115..130, z=37..93 completely open!)
  g.box(PLAN_A + 4, LOFT_SLAB, 37, 114, LOFT_TOP - 1, 68, PAL.plankDark);
  // Protective loft balustrade along South edge (z=67..68) & East stairwell edge (x=113..114)
  g.box(PLAN_A + 4, LOFT_TOP, 67, 114, LOFT_TOP + 8, 68, PAL.timberMid);
  g.box(113, LOFT_TOP, 37, 114, LOFT_TOP + 8, 68, PAL.timberMid);
  // Sifting bin & grain sacks on 2F loft
  g.box(54, LOFT_TOP, 28, 68, LOFT_TOP + 7, 36, PAL.grainSack);
  g.box(72, LOFT_TOP, 28, 84, LOFT_TOP + 6, 35, PAL.plankOak);

  // Continuous 1:2 L-Shaped Oak Staircase (1F 0.16m -> 2F 3.20m)
  // Flight 1 (ascending East +X along z = 79..93, width 1.20m): 17 steps (x = 84..117, y_top = 2..18)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 84 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, 79, sx0 + 1, syTop - 1, 93, PAL.timberDark);
    g.box(sx0, syTop, 79, sx0 + 1, syTop, 93, PAL.plankOak);
  }
  // SE Mid-Landing (x = 118..130, z = 79..93, walkable top = 19)
  g.box(118, 0, 79, 130, 17, 93, PAL.timberDark);
  g.box(118, 18, 79, 130, 18, 93, PAL.plankOak);

  // Flight 2 (ascending North -Z along East wall x = 118..130, width 1.04m): 21 steps (z = 78..37, y_top = 19..39)
  for (let i = 0; i < 21; i += 1) {
    const sz1 = 78 - i * 2;
    const syTop = 19 + i;
    g.box(118, 0, sz1 - 1, 130, syTop - 1, sz1, PAL.timberDark);
    g.box(118, syTop, sz1 - 1, 130, syTop, sz1, PAL.plankOak);
  }

  // 5. Recessed Pine-Shuttered Mill Windows (14 glassPanes, warm nighttime glow, solidly anchored!)
  const addMillWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    const um = (u0 + u1) >> 1;
    if (face === 'front' || face === 'rear') {
      const zIn = outwardSign > 0 ? wallPos - 3 : wallPos;
      const zOut = outwardSign > 0 ? wallPos : wallPos + 3;
      const zMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(zIn, wallPos + outwardSign * 2);
      const s1 = Math.max(zOut, wallPos + outwardSign * 2);
      g.clearBox(u0, y0, zIn, u1, y1, zOut);
      g.box(u0 - 2, y0 - 2, s0, u1 + 2, y0 - 1, s1, PAL.quoinStone);
      g.box(u0 - 2, y1 + 1, s0, u1 + 2, y1 + 2, s1, PAL.timberDark);
      g.box(um, y0 - 1, zMid, um, y1 + 1, zMid, PAL.plankOak);
      const zShut = wallPos + outwardSign;
      g.box(u0 - 4, y0, Math.min(wallPos, zShut), u0 - 2, y1, Math.max(wallPos, zShut), PAL.shutterPine);
      g.box(u1 + 2, y0, Math.min(wallPos, zShut), u1 + 4, y1, Math.max(wallPos, zShut), PAL.shutterPine);
      rawPanes.push({
        gx: (u0 + u1) * 0.5 + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: zMid + 0.5,
        rot: [0, outwardSign > 0 ? 0 : Math.PI, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    } else {
      const xIn = outwardSign > 0 ? wallPos - 3 : wallPos;
      const xOut = outwardSign > 0 ? wallPos : wallPos + 3;
      const xMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(xIn, wallPos + outwardSign * 2);
      const s1 = Math.max(xOut, wallPos + outwardSign * 2);
      g.clearBox(xIn, y0, u0, xOut, y1, u1);
      g.box(s0, y0 - 2, u0 - 2, s1, y0 - 1, u1 + 2, PAL.quoinStone);
      g.box(s0, y1 + 1, u0 - 2, s1, y1 + 2, u1 + 2, PAL.timberDark);
      g.box(xMid, y0 - 1, um, xMid, y1 + 1, um, PAL.plankOak);
      const xShut = wallPos + outwardSign;
      g.box(Math.min(wallPos, xShut), y0, u0 - 4, Math.max(wallPos, xShut), y1, u0 - 2, PAL.shutterPine);
      g.box(Math.min(wallPos, xShut), y0, u1 + 2, Math.max(wallPos, xShut), y1, u1 + 4, PAL.shutterPine);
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
  addMillWindow('front', 50, 60, 12, 24, PLAN_D, 1);
  addMillWindow('front', 116, 126, 12, 24, PLAN_D, 1);
  addMillWindow('front', 50, 60, 48, 60, PLAN_D, 1);
  addMillWindow('front', 116, 126, 48, 60, PLAN_D, 1);
  // Rear windows (4)
  addMillWindow('rear', 50, 60, 12, 24, PLAN_C, -1);
  addMillWindow('rear', 116, 126, 12, 24, PLAN_C, -1);
  addMillWindow('rear', 50, 60, 48, 60, PLAN_C, -1);
  addMillWindow('rear', 116, 126, 48, 60, PLAN_C, -1);
  // West upper loft windows above waterwheel (3)
  addMillWindow('left', 30, 40, 48, 60, PLAN_A, -1);
  addMillWindow('left', 54, 64, 48, 60, PLAN_A, -1);
  addMillWindow('left', 78, 88, 48, 60, PLAN_A, -1);
  // East windows south of chimney (3)
  addMillWindow('right', 52, 62, 12, 24, PLAN_B, 1);
  addMillWindow('right', 52, 62, 48, 60, PLAN_B, 1);
  addMillWindow('right', 76, 86, 48, 60, PLAN_B, 1);

  // 6. 4 Rod-Anchored Striped Mill Awnings & Guild Banners (`clothParts`, `pin: 'top'`, active wind sway)
  const awnings = [
    { gx: 55, gy: 28, gz: PLAN_D + 3, w: 14, h: 6, rot: [0, 0, 0], tint: PAL.awningGreen, amp: 0.085, freq: 1.85, phase: 0.2 },
    { gx: 121, gy: 28, gz: PLAN_D + 3, w: 14, h: 6, rot: [0, 0, 0], tint: PAL.awningLinen, amp: 0.092, freq: 2.04, phase: 1.5 },
    { gx: 55, gy: 28, gz: PLAN_C - 3, w: 14, h: 6, rot: [0, Math.PI, 0], tint: PAL.awningLinen, amp: 0.088, freq: 1.92, phase: 2.8 },
    { gx: 121, gy: 28, gz: PLAN_C - 3, w: 14, h: 6, rot: [0, Math.PI, 0], tint: PAL.awningGreen, amp: 0.094, freq: 2.12, phase: 4.1 },
  ];
  for (const aw of awnings) {
    const wallZ = aw.gz > MID_Z ? PLAN_D : PLAN_C;
    const zMin = Math.min(wallZ, aw.gz);
    const zMax = Math.max(wallZ, aw.gz);
    g.box(aw.gx - 6, aw.gy + 3, aw.gz, aw.gx + 6, aw.gy + 3, aw.gz, PAL.timberDark);
    g.box(aw.gx - 5, aw.gy + 3, zMin, aw.gx - 5, aw.gy + 3, zMax, PAL.timberDark);
    g.box(aw.gx + 5, aw.gy + 3, zMin, aw.gx + 5, aw.gy + 3, zMax, PAL.timberDark);
    rawCloths.push({
      gx: aw.gx + 0.5,
      gy: aw.gy,
      gz: aw.gz + (aw.gz > MID_Z ? 0.3 : -0.3),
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
      g.box(mx - 1, FLOOR1_TOP, mz - 1, mx + 1, 14, mz + 1, PAL.mossGreen);
    }
  }
}

function buildMillRoofAndCarveFlue(g) {
  for (let s = 0; s <= 19; s += 1) {
    const y0 = PLATE - 1 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 5 + zInset;
    const z1 = PLAN_D + 5 - zInset;
    if (z0 > z1) break;
    fillFn(g, PLAN_A, y0, Math.max(PLAN_C, z0 + 3), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 3), wheatPlaster);
    fillFn(g, PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 3), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 3), wheatPlaster);
    fillFn(g, PLAN_A - 5, y0, z0, PLAN_B + 5, y0 + 1, z0 + 3, millRoofTile);
    fillFn(g, PLAN_A - 5, y0, z1 - 3, PLAN_B + 5, y0 + 1, z1, millRoofTile);
    if (z1 - z0 <= 7) {
      g.box(PLAN_A - 5, y0, z0, PLAN_B + 5, y0 + 2, z1, PAL.roofRidge);
      break;
    }
  }
  g.box(PLAN_A - 5, 108, MID_Z - 2, PLAN_B + 5, 110, MID_Z + 2, PAL.roofRidge);

  // Twin Pitched Dormers on South & North roof slopes
  for (const [z0, z1] of [[PLAN_D - 11, PLAN_D + 1], [PLAN_C - 1, PLAN_C + 11]]) {
    fillFn(g, 78, 76, z0, 98, 88, z1, wheatPlaster);
    g.box(77, 76, z0, 79, 88, z1, PAL.timberDark);
    g.box(97, 76, z0, 99, 88, z1, PAL.timberDark);
    for (let ds = 0; ds <= 6; ds += 1) {
      fillFn(g, 76 + ds * 2, 88 + ds, z0 - 1, 100 - ds * 2, 89 + ds, z1 + 1, millRoofTile);
    }
  }

  // Re-assert East brick chimney cleanly above roof overhang & carve continuous hollow vertical flue
  g.box(135, 70, 28, 140, MILL_FLUE.topY, 34, PAL.brickChimney);
  g.box(134, MILL_FLUE.topY - 2, 27, 141, MILL_FLUE.topY, 35, PAL.ironDark, MAT_METAL);
  g.clearBox(MILL_FLUE.x0, FLOOR1_TOP + 3, MILL_FLUE.z0, MILL_FLUE.x1, MILL_FLUE.topY + 4, MILL_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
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
  buildMillRoofAndCarveFlue(g);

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
    waterLayout: WATER_LAYOUT_V2,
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
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.roofTerra, 1.0);

  return handle;
}
