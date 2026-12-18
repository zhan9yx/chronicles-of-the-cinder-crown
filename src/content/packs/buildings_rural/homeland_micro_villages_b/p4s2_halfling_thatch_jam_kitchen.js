/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_halfling_thatch_jam_kitchen.js
 * Phase 4 S2 + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c7_homeb_halfling_thatch_jam_kitchen` (草顶果酱坊 / Halfling Thatch Berry-Jam Kitchen).
 *
 * Pastoral Halfling berry-jam kitchen and press porch architecture:
 * - Solid grounded warm-stone plinth and garden flagstone apron from y = 0 (`VS = 0.0625m`,
 *   `groundOffsetY = 0`) with stepped stone entry stairs facing +Z and wicker berry baskets.
 * - East forecourt dry-carved stone berry-washing trough fed by a stone garden spring-head
 *   and copper spout driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Cream half-timber cottage (`jam_simmering_kitchen`) with `steppedPier` corner piers, rounded
 *   green-framed halfling front arched portal and window voussoirs (`archRing`), pot-bellied
 *   redbrick jam-simmering hearth housing a glowing firebox (`emissive_glow`) beneath a hammered
 *   copper jam cauldron, and a stout corbelled redbrick chimney.
 * - East open timber berry-press and jar-cooling porch (`berry_press_porch`) with diagonal knee
 *   braces, oak juice press barrel, wax-sealed jam-jar racks, and 6 warm-lit latticed cottage
 *   windows (`glassPanes`).
 * - Thick golden wheat-thatch pitched roof with central front loft dormer, four physically
 *   anchored porch copper lanterns (`emissive_glow`), 4 berry-crimson and cream cottage banners
 *   (`clothParts`), and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset):
 *   hanging copper kettle signboard, berry-press turn wheel, and copper chimney wind cowl.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_halfling_thatch_jam_kitchen';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 1/16m (6.25cm) per voxel
const W = 174;     // 10.875m
const H = 123;     // 7.6875m
const D = 133;     // 8.3125m

const CX = 87;
const CZ = 67;
const FLOOR_Y = 8;
const PLATE_Y = 59;
const SPLIT_X = 113;

const SIGN_NODE = 'jam_copper_kettle_sign';
const PRESS_NODE = 'jam_press_turn_wheel';
const COWL_NODE = 'jam_chimney_wind_cowl';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: 18,
  b: 156,
  c: 20,
  d: 97,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'jam_simmering_kitchen',
      name: '半身人熬酱灶房',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 23, x1: SPLIT_X - 3, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 26, z1: 92 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'berry_press_porch',
      name: '东侧榨汁凉罐廊棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 3, x1: 154, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 26, z1: 92 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_kitchen_stone_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 51, x1: 84, y0: 0, y1: FLOOR_Y, z0: 97, z1: 113 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_round_halfling_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 81, y0: FLOOR_Y + 1, y1: 45, z0: 92, z1: 100 }),
    }),
    Object.freeze({
      id: 'east_press_porch_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(23 * VS),
      clearHeightMeters: r3(33 * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X - 3, x1: SPLIT_X + 3, y0: FLOOR_Y + 1, y1: 42, z0: 49, z1: 72 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_berry_wash_trough',
      kind: 'berry_washing_basin',
      bedYMeters: r4(9 * VS),
      rimYMeters: r4(17 * VS),
      surfaceYMeters: r4(15.1 * VS),
      boundsVoxels: Object.freeze({ x0: 124, y0: 9, z0: 109, x1: 147, y1: 17, z1: 116 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_kettle_sign_control',
    role: 'control',
    label: '轻触铜锅浆果店招',
    approachLocal: Object.freeze({ position: staticPos(sc(10), 3, sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(10), sc(27), sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(10), 3, sc(86)) }),
  }),
  Object.freeze({
    id: 'sock_jam_jar_pantry',
    role: 'storage',
    label: '开启封蜡果酱贮藏架',
    approachLocal: Object.freeze({ position: staticPos(sc(52), FLOOR_Y, sc(34)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(52), FLOOR_Y + 15, sc(24)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(52), FLOOR_Y, sc(40)) }),
  }),
  Object.freeze({
    id: 'sock_jam_flavor_chalkboard',
    role: 'text',
    label: '查阅今日果酱风味木牌',
    approachLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y, sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y + 18, sc(77)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_berry_wash_basin',
    role: 'water',
    label: '在泉水洗果石盆漂洗浆果',
    approachLocal: Object.freeze({ position: staticPos(sc(106), 3, sc(97)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(106), sc(11), sc(91)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(106), 3, sc(99)) }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_switch',
    role: 'light',
    label: '拨亮门廊铜灯与灶火',
    approachLocal: Object.freeze({ position: staticPos(sc(18), FLOOR_Y, sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(14), FLOOR_Y + 20, sc(79)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(18), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_simmering_cauldron_clue',
    role: 'clue',
    label: '品鉴红砖灶上铜锅覆盆子酱',
    approachLocal: Object.freeze({ position: staticPos(sc(32), FLOOR_Y, sc(46)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(24), FLOOR_Y + 14, sc(46)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y, sc(48)) }),
  }),
  Object.freeze({
    id: 'sock_press_wheel_control',
    role: 'control',
    label: '转动榨汁木桶螺旋压轮',
    approachLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y, sc(58)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y + 19, sc(48)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(106), FLOOR_Y, sc(64)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'halfling_jam_barrels',
  variantId: 'p4s2_halfling_thatch_jam_kitchen',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铜锅浆果店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.0,
    pivot: staticVec3(sc(10), sc(27), sc(77)),
  }),
  Object.freeze({
    id: PRESS_NODE,
    node: PRESS_NODE,
    label: '榨汁桶螺旋压轮',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.85,
    phase: 0.3,
    pivot: staticVec3(sc(106), sc(20), sc(48)),
  }),
  Object.freeze({
    id: COWL_NODE,
    node: COWL_NODE,
    label: '红砖烟囱铜风帽',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.38,
    speed: 1.15,
    phase: 0.8,
    pivot: staticVec3(sc(16), sc(86), sc(46)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_kettle_sign_control',
      kind: 'control',
      socket: 'sock_kettle_sign_control',
      node: SIGN_NODE,
      at: staticVec3(sc(10), sc(27), sc(77)),
    }),
    Object.freeze({
      id: 'port_jam_jar_pantry',
      kind: 'storage',
      socket: 'sock_jam_jar_pantry',
      at: staticVec3(sc(52), FLOOR_Y + 15, sc(24)),
      slots: 24,
      accepts: Object.freeze(['berry_jam', 'honey_jars', 'wild_berries', 'sugar_spice']),
    }),
    Object.freeze({
      id: 'port_jam_flavor_chalkboard',
      kind: 'text',
      socket: 'sock_jam_flavor_chalkboard',
      at: staticVec3(sc(74), FLOOR_Y + 18, sc(77)),
    }),
    Object.freeze({
      id: 'port_berry_wash_basin',
      kind: 'water',
      socket: 'sock_berry_wash_basin',
      at: staticVec3(sc(106), sc(11), sc(88)),
    }),
    Object.freeze({
      id: 'port_hearth_lantern_switch',
      kind: 'light',
      socket: 'sock_hearth_lantern_switch',
      at: staticVec3(sc(14), FLOOR_Y + 20, sc(79)),
    }),
    Object.freeze({
      id: 'port_simmering_cauldron_clue',
      kind: 'clue',
      socket: 'sock_simmering_cauldron_clue',
      at: staticVec3(sc(24), FLOOR_Y + 14, sc(46)),
    }),
    Object.freeze({
      id: 'port_press_wheel_control',
      kind: 'control',
      socket: 'sock_press_wheel_control',
      node: PRESS_NODE,
      at: staticVec3(sc(106), sc(20), sc(48)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草顶果酱坊',
  nameEn: 'Halfling Thatch Berry-Jam Kitchen',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  familyId: 'halfling_jam_barrels',
  variantId: 'p4s2_halfling_thatch_jam_kitchen',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(28 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.76,
    metalness: 0.24,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forecourt_berry_wash_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 314,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_berry_wash_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0625,
          y: 1.0625,
          z: 2.9063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
      Object.freeze({
        id: "forecourt_berry_wash_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0625,
          y: 1.2125,
          z: 2.8375,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "forecourt_berry_wash_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0625,
      y: 1.3125,
      z: 2.9063,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const qPaint = (surface, hex) => {
    const fn = paint(surface, hex);
    return (x, y, z) => fn(x >> 1, y >> 1, z >> 1);
  };

  // VoxelV3SurfaceCraft procedural Halfling pastoral jam-kitchen palette
  const gardenFlagstone = paint('ashlar', 0x695a52);
  const warmQuoin = paint('ashlar', 0x9c7360);
  const mossPlinth = paint('plaster', 0x597347);
  const creamPlaster = paint('plaster', 0xf0e6d2);
  const redBrick = paint('ashlar', 0x9e4232);
  const oakDark = paint('timber', 0x5c3a22);
  const oakWarm = paint('timber', 0x946842);
  const halflingGreen = paint('timber', 0x3b724a);
  const thatchGold = paint('thatch', 0xd6ad58);
  const thatchDeep = paint('thatch', 0xa67d38);
  const shutterCrimson = paint('timber', 0x8f3838);
  const berryJam = paint('glaze', 0xa82442);
  const honeyJar = paint('glaze', 0xd99b3c);
  const copperPot = paint('metal', 0xc8743c);
  const ironDark = paint('metal', 0x2c2f36);
  const awningRed = paint('silk', 0xad3b3b);

  const WALL_X0 = 18;
  const WALL_Z0 = 20;
  const WALL_Z1 = 97;
  const PORCH_X1 = 156;
  const DADO_Y = 20;

  // 1. Grounded Warm-Stone Plinth & Garden Flagstone Apron (`y = 0..FLOOR_Y`, solid to y = 0)
  g.box(5, 0, 5, W - 6, 2, D - 6, gardenFlagstone);
  g.box(13, 3, 15, W - 14, 4, 102, mossPlinth);
  g.box(15, 5, 18, W - 16, FLOOR_Y, 100, warmQuoin);
  // Stepped Stone Front Entry Stairs
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(sc(40) - s, 3, 101 + s * 4, sc(66) + s, sy, 104 + s * 4, s === 0 ? warmQuoin : gardenFlagstone);
  }
  // Flanking wicker berry baskets on garden apron
  for (const bx of [sc(33), sc(69)]) {
    g.box(bx, 3, 104, bx + 5, 8, 109, oakWarm);
    g.box(bx + 1, 9, 105, bx + 4, 10, 108, berryJam);
  }

  // 2. East Forecourt Dry-Carved Stone Berry-Washing Trough
  g.box(sc(94), 3, sc(82), sc(118), 17, sc(94), warmQuoin);
  g.box(sc(93), 15, sc(81), sc(119), 17, sc(95), mossPlinth);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(124, 9, 109, 147, 17, 116);
  // Garden stone spring-head & copper filler spout on back rim
  g.box(sc(103), 3, sc(79), sc(109), 23, sc(82), gardenFlagstone);
  g.box(sc(102), 23, sc(78), sc(110), 24, sc(83), mossPlinth);
  g.box(sc(105), 18, sc(82), sc(107), 20, sc(86), copperPot);

  // 3. Cream Half-Timber Jam Kitchen (`x = 18..SPLIT_X, z = 20..97, y = 9..59`)
  g.box(WALL_X0, FLOOR_Y + 1, WALL_Z0, SPLIT_X, DADO_Y, WALL_Z0 + 4, warmQuoin);
  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, SPLIT_X, PLATE_Y - 3, WALL_Z0 + 4, creamPlaster);
  g.box(WALL_X0, FLOOR_Y + 1, WALL_Z0, WALL_X0 + 4, DADO_Y, WALL_Z1, warmQuoin);
  g.box(WALL_X0, DADO_Y + 1, WALL_Z0, WALL_X0 + 4, PLATE_Y - 3, WALL_Z1, creamPlaster);
  g.box(WALL_X0, FLOOR_Y + 1, WALL_Z1 - 4, SPLIT_X, DADO_Y, WALL_Z1, warmQuoin);
  g.box(WALL_X0, DADO_Y + 1, WALL_Z1 - 4, SPLIT_X, PLATE_Y - 3, WALL_Z1, creamPlaster);
  g.box(SPLIT_X - 4, FLOOR_Y + 1, WALL_Z0, SPLIT_X, DADO_Y, WALL_Z1, warmQuoin);
  g.box(SPLIT_X - 4, DADO_Y + 1, WALL_Z0, SPLIT_X, PLATE_Y - 3, WALL_Z1, creamPlaster);

  // Molded warm-stone belt course at DADO_Y+1
  g.box(WALL_X0 - 1, DADO_Y, WALL_Z0 - 1, SPLIT_X + 1, DADO_Y + 1, WALL_Z0 + 4, warmQuoin);
  g.box(WALL_X0 - 1, DADO_Y, WALL_Z1 - 4, SPLIT_X + 1, DADO_Y + 1, WALL_Z1 + 1, warmQuoin);
  g.box(WALL_X0 - 1, DADO_Y, WALL_Z0 - 1, WALL_X0 + 4, DADO_Y + 1, WALL_Z1 + 1, warmQuoin);

  // ArchitecturalRelief: stepped corner & mid-bay stone piers
  const frontStamp = wallFrame(g, 'front', WALL_Z1);
  const rearStamp = wallFrame(g, 'rear', WALL_Z0);
  const westStamp = wallFrame(g, 'left', WALL_X0);
  steppedPier(frontStamp, { center: WALL_X0 + 2, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });
  steppedPier(frontStamp, { center: SPLIT_X - 2, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });
  steppedPier(rearStamp, { center: WALL_X0 + 2, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });
  steppedPier(rearStamp, { center: SPLIT_X - 2, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });
  steppedPier(westStamp, { center: WALL_Z0 + 4, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });
  steppedPier(westStamp, { center: WALL_Z1 - 4, base: FLOOR_Y + 1, spring: DADO_Y + 4, half: 2, stone: warmQuoin, trim: oakDark });

  // Dark-Oak Half-Timber Framing & Corner Posts
  for (const px of [WALL_X0, sc(39), sc(64), SPLIT_X - 4]) {
    g.box(px, FLOOR_Y + 1, WALL_Z1 - 4, px + 4, PLATE_Y, WALL_Z1, oakDark);
    g.box(px, FLOOR_Y + 1, WALL_Z0, px + 4, PLATE_Y, WALL_Z0 + 4, oakDark);
  }
  for (const pz of [WALL_Z0, sc(44), WALL_Z1 - 4]) {
    g.box(WALL_X0, FLOOR_Y + 1, pz, WALL_X0 + 4, PLATE_Y, pz + 4, oakDark);
    g.box(SPLIT_X - 4, FLOOR_Y + 1, pz, SPLIT_X, PLATE_Y, pz + 4, oakDark);
  }
  g.box(WALL_X0, PLATE_Y - 3, WALL_Z0, SPLIT_X, PLATE_Y, WALL_Z0 + 4, oakDark);
  g.box(WALL_X0, PLATE_Y - 3, WALL_Z1 - 4, SPLIT_X, PLATE_Y, WALL_Z1, oakDark);
  g.box(WALL_X0, PLATE_Y - 3, WALL_Z0, WALL_X0 + 4, PLATE_Y, WALL_Z1, oakDark);
  g.box(SPLIT_X - 4, PLATE_Y - 3, WALL_Z0, SPLIT_X, PLATE_Y, WALL_Z1, oakDark);

  // Carve Rounded Green-Framed Halfling Front Arched Door
  g.clearBox(55, FLOOR_Y + 1, WALL_Z1 - 5, 81, 44, WALL_Z1 + 2);
  archRing(frontStamp, {
    center: 68,
    spring: 31,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: halflingGreen,
    joint: oakDark,
    key: copperPot,
  });
  g.clearBox(55, FLOOR_Y + 1, WALL_Z1 - 5, 81, 44, WALL_Z1 + 2);

  // Carve Interior Doorway to East Berry-Press Porch
  g.clearBox(SPLIT_X - 5, FLOOR_Y + 1, 49, SPLIT_X + 2, 42, 72);
  g.box(SPLIT_X - 4, 43, 47, SPLIT_X, 46, 73, oakDark);

  // 4. Pot-Bellied Redbrick Jam-Simmering Hearth, Glowing Firebox & Corbelled Chimney
  g.box(13, 3, sc(36), 33, 31, sc(56), redBrick);
  g.clearBox(23, 10, sc(41), 33, 21, sc(51));
  g.box(24, 10, sc(44), 28, 14, sc(47), 0xff7b29, 'emissive_glow');
  g.box(24, 15, sc(42), 32, 17, sc(50), ironDark);
  g.box(26, 18, sc(43), 32, 23, sc(49), copperPot);
  g.box(27, 22, sc(44), 31, 23, sc(48), berryJam);
  // Stout stepped redbrick chimney stack rising cleanly through the thatch roof
  g.box(14, 31, sc(39), 28, 69, sc(53), redBrick);
  g.box(15, 69, sc(41), 26, 107, sc(51), redBrick);
  // Corbelled chimney cap courses
  g.box(14, 105, sc(40), 27, 107, sc(52), warmQuoin);
  g.box(13, 107, sc(39), 28, 109, sc(53), warmQuoin);
  g.box(18, 109, sc(44), 23, 110, sc(48), ironDark);

  // 5. Six Warm-Lit Latticed Cottage Windows (`glassPanes`) with Crimson Shutters & Arch Hoods
  const glassRecords = [];
  for (const [wx0, wx1] of [[sc(22), sc(34)], [sc(69), sc(80)]]) {
    g.clearBox(wx0, 27, WALL_Z1 - 5, wx1, 42, WALL_Z1 + 2);
    g.box(wx0 - 2, 24, WALL_Z1 - 4, wx1 + 2, 26, WALL_Z1 + 2, warmQuoin);
    g.box(wx0 - 2, 43, WALL_Z1 - 4, wx1 + 2, 45, WALL_Z1 + 2, oakDark);
    g.box(wx0 - 4, 27, WALL_Z1, wx0 - 1, 42, WALL_Z1 + 2, shutterCrimson);
    g.box(wx1 + 1, 27, WALL_Z1, wx1 + 4, 42, WALL_Z1 + 2, shutterCrimson);
    const wmx = Math.floor((wx0 + wx1) * 0.5);
    g.box(wmx, 27, WALL_Z1 - 1, wmx, 42, WALL_Z1 - 1, oakDark);
    g.box(wx0, 34, WALL_Z1 - 1, wx1, 34, WALL_Z1 - 1, oakDark);
    archRing(frontStamp, {
      center: wmx,
      spring: 41,
      radius: Math.max(5, Math.floor((wx1 - wx0) * 0.5) + 1),
      thickness: 2,
      depth: 2,
      stone: warmQuoin,
      joint: oakDark,
      key: copperPot,
    });
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 35, z: WALL_Z1 - 1, w: (wx1 - wx0 + 1) * VS, h: 16 * VS });
  }
  for (const [wx0, wx1] of [[sc(24), sc(36)], [sc(58), sc(70)]]) {
    g.clearBox(wx0, 27, WALL_Z0 - 2, wx1, 42, WALL_Z0 + 5);
    g.box(wx0 - 2, 24, WALL_Z0 - 2, wx1 + 2, 26, WALL_Z0 + 4, warmQuoin);
    g.box(wx0 - 2, 43, WALL_Z0 - 2, wx1 + 2, 45, WALL_Z0 + 4, oakDark);
    const wmx = Math.floor((wx0 + wx1) * 0.5);
    g.box(wmx, 27, WALL_Z0 + 1, wmx, 42, WALL_Z0 + 1, oakDark);
    g.box(wx0, 34, WALL_Z0 + 1, wx1, 34, WALL_Z0 + 1, oakDark);
    archRing(rearStamp, {
      center: wmx,
      spring: 41,
      radius: Math.max(5, Math.floor((wx1 - wx0) * 0.5) + 1),
      thickness: 2,
      depth: 2,
      stone: warmQuoin,
      joint: oakDark,
      key: copperPot,
    });
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 35, z: WALL_Z0 + 1.5, w: (wx1 - wx0 + 1) * VS, h: 16 * VS });
  }
  // West window
  g.clearBox(WALL_X0 - 2, 27, sc(22), WALL_X0 + 5, 42, sc(32));
  g.box(WALL_X0 - 2, 24, sc(21), WALL_X0 + 4, 26, sc(33), warmQuoin);
  g.box(WALL_X0 - 2, 43, sc(21), WALL_X0 + 4, 45, sc(33), oakDark);
  g.box(WALL_X0 + 1, 27, sc(27), WALL_X0 + 1, 42, sc(27), oakDark);
  glassRecords.push({ axis: 'x', x: WALL_X0 + 1.5, y: 35, z: sc(27.5), w: 14 * VS, h: 16 * VS });

  // Kitchen Interior Pantry Shelves stocked with wax-sealed terracotta jam jars & honey pots
  g.box(sc(34), FLOOR_Y + 1, WALL_Z0 + 5, sc(72), FLOOR_Y + 31, WALL_Z0 + 13, oakDark);
  for (let jx = sc(36); jx <= sc(66); jx += 8) {
    for (let jy = FLOOR_Y + 5; jy <= FLOOR_Y + 23; jy += 9) {
      g.clearBox(jx, jy, WALL_Z0 + 8, jx + 5, jy + 5, WALL_Z0 + 13);
      g.box(jx + 1, jy, WALL_Z0 + 9, jx + 4, jy + 4, WALL_Z0 + 12, (jx + jy) % 2 === 0 ? berryJam : honeyJar);
    }
  }
  // Exterior Jam Flavor Chalkboard beside front portal
  g.box(sc(70), FLOOR_Y + 5, WALL_Z1, sc(78), FLOOR_Y + 17, WALL_Z1 + 3, oakDark);
  g.box(sc(71), FLOOR_Y + 6, WALL_Z1 + 3, sc(77), FLOOR_Y + 15, WALL_Z1 + 3, halflingGreen);

  // 6. East Open Timber Berry-Press & Jar-Cooling Porch
  for (const px of [sc(104), sc(119)]) {
    for (const pz of [WALL_Z0, sc(44), WALL_Z1 - 4]) {
      g.box(px, FLOOR_Y + 1, pz, px + 4, PLATE_Y, pz + 4, oakDark);
      // Diagonal knee braces under porch roof plate
      g.box(px - 3, PLATE_Y - 7, pz + 1, px, PLATE_Y - 4, pz + 3, oakWarm);
      g.box(px + 4, PLATE_Y - 7, pz + 1, px + 7, PLATE_Y - 4, pz + 3, oakWarm);
    }
  }
  g.box(SPLIT_X, PLATE_Y - 3, WALL_Z0, PORCH_X1, PLATE_Y, WALL_Z0 + 4, oakDark);
  g.box(SPLIT_X, PLATE_Y - 3, WALL_Z1 - 4, PORCH_X1, PLATE_Y, WALL_Z1, oakDark);
  g.box(PORCH_X1 - 4, PLATE_Y - 3, WALL_Z0, PORCH_X1, PLATE_Y, WALL_Z1, oakDark);
  // Porch rear low wall & jam-jar cooling shelf
  g.box(SPLIT_X, FLOOR_Y + 1, WALL_Z0, PORCH_X1, 23, WALL_Z0 + 4, warmQuoin);
  g.box(sc(92), FLOOR_Y + 1, WALL_Z0 + 5, sc(116), FLOOR_Y + 13, WALL_Z0 + 13, oakWarm);
  for (let kx = sc(94); kx <= sc(112); kx += 5) {
    g.box(kx, FLOOR_Y + 14, WALL_Z0 + 8, kx + 3, FLOOR_Y + 18, WALL_Z0 + 11, kx % 2 === 0 ? berryJam : honeyJar);
  }
  // Oak Berry-Pressing Juice Barrel supporting kinetic press wheel
  g.box(sc(101), FLOOR_Y + 1, sc(43), sc(111), FLOOR_Y + 17, sc(53), oakWarm);
  g.box(sc(101), FLOOR_Y + 5, sc(43), sc(111), FLOOR_Y + 6, sc(53), ironDark);
  g.box(sc(101), FLOOR_Y + 13, sc(43), sc(111), FLOOR_Y + 14, sc(53), ironDark);
  g.box(sc(103), FLOOR_Y + 15, sc(45), sc(109), FLOOR_Y + 18, sc(51), berryJam);

  // 7. Thick Golden Wheat-Thatch Pitched Roof & Central Front Loft Dormer
  g.box(WALL_X0, PLATE_Y, WALL_Z0, PORCH_X1, PLATE_Y + 2, WALL_Z1, oakDark);
  for (let bx = 20; bx <= 154; bx += 15) {
    g.box(bx, PLATE_Y - 3, 13, bx + 3, PLATE_Y + 1, 105, oakWarm);
  }
  for (let t = 0; t < 18; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(36, Math.round(t * 2.0));
    const insetX = Math.min(18, Math.floor(t * 1.1));
    const x0 = 10 + insetX;
    const x1 = 164 - insetX;
    const z0 = 13 + insetZ;
    const z1 = 105 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? thatchGold : thatchDeep);
    }
  }
  // Cozy rounded thatch ridge cap
  g.box(28, 96, 56, 146, 100, 62, thatchDeep);
  // Central Front Thatched Loft Dormer above Entrance
  g.box(59, PLATE_Y + 2, 87, 77, 79, 101, creamPlaster);
  g.clearBox(63, 65, 98, 73, 76, 102);
  g.box(61, 64, 98, 75, 64, 102, oakDark);
  glassRecords.push({ axis: 'z', x: 68.5, y: 71, z: 100, w: 11 * VS, h: 11 * VS });
  for (let dt = 0; dt < 5; dt += 1) {
    g.box(56 + dt * 2, 79 + dt * 2, 84, 80 - dt * 2, 80 + dt * 2, 105, dt % 2 === 0 ? thatchGold : thatchDeep);
  }

  // 8. Four Physically Anchored Porch Copper Lanterns (`emissive_glow`, zero detached cells)
  const lanternCoords = [
    [18, 101],
    [154, 101],
    [18, 17],
    [154, 17],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, 56, lz, lx + 2, 62, lz + 2, copperPot);
    g.box(lx - 1, 54, lz - 1, lx + 3, 55, lz + 3, copperPot);
    g.box(lx - 1, 49, lz - 1, lx + 2, 53, lz + 2, 0xffd06e, 'emissive_glow');
    g.box(lx - 1, 46, lz - 1, lx + 3, 48, lz + 3, ironDark);
  }

  // 9. Fixed Support Brackets for Hanging Kettle Sign & Cottage Banners
  g.box(9, 50, WALL_Z1, WALL_X0, 52, WALL_Z1 + 3, ironDark);
  for (const bx of [sc(24), sc(72), sc(94), sc(114)]) {
    g.box(bx, 55, WALL_Z1, bx + 2, 60, WALL_Z1 + 6, oakDark);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `jam_kitchen_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf5d68a,
        opacity: 0.44,
      })
    )
  );

  // 4 Berry-Crimson & Cream Striped Cottage Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'jam_banner_west', x: sc(24.5), y: 55, z: WALL_Z1 + 6.5, w: 0.48, h: 0.96, tint: 0xad3b3b, phase: 0.0 },
    { id: 'jam_banner_mid', x: sc(72.5), y: 55, z: WALL_Z1 + 6.5, w: 0.48, h: 0.96, tint: 0xf5ebd6, phase: 0.7 },
    { id: 'jam_banner_porch_w', x: sc(94.5), y: 55, z: WALL_Z1 + 6.5, w: 0.48, h: 0.96, tint: 0xad3b3b, phase: 1.4 },
    { id: 'jam_banner_porch_e', x: sc(114.5), y: 55, z: WALL_Z1 + 6.5, w: 0.48, h: 0.96, tint: 0xf5ebd6, phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), r4(toY(b.y) - b.h * 0.5), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout inside the dry-carved berry-washing stone trough
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (scaled to 0.0625m, `localMinY === 0`)
  const signGrid = new VoxelCraftGrid(13, 15, 5, { voxelSizeMeters: VS });
  signGrid.box(5, 13, 1, 7, 14, 3, ironDark);
  signGrid.box(1, 3, 1, 11, 12, 3, oakDark);
  signGrid.box(3, 4, 0, 9, 10, 4, copperPot);
  signGrid.box(4, 6, 0, 8, 9, 4, berryJam);
  signGrid.box(4, 0, 1, 8, 2, 3, halflingGreen);
  const signPivot = Object.freeze([toX(sc(10)), toY(sc(27)), toZ(WALL_Z1 + 1)]);

  const pressGrid = new VoxelCraftGrid(15, 10, 15, { voxelSizeMeters: VS });
  pressGrid.box(6, 0, 6, 8, 8, 8, ironDark);
  pressGrid.box(1, 6, 6, 13, 8, 8, oakDark);
  pressGrid.box(6, 6, 1, 8, 8, 13, oakDark);
  pressGrid.box(0, 6, 6, 2, 9, 8, copperPot);
  pressGrid.box(12, 6, 6, 14, 9, 8, copperPot);
  const pressPivot = Object.freeze([toX(sc(106)), toY(sc(20)), toZ(sc(48))]);

  const cowlGrid = new VoxelCraftGrid(13, 10, 8, { voxelSizeMeters: VS });
  cowlGrid.box(5, 0, 3, 7, 7, 4, ironDark);
  cowlGrid.box(3, 4, 1, 9, 8, 6, copperPot);
  cowlGrid.box(0, 5, 3, 12, 7, 4, awningRed);
  const cowlPivot = Object.freeze([toX(sc(16)), toY(110), toZ(sc(46))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: pressPivot }),
    Object.freeze({ ...kineticParts[2], pivot: cowlPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.2,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const pressNode = buildKineticSubNode(PRESS_NODE, pressGrid, pressPivot, lodLevel);
  const cowlNode = buildKineticSubNode(COWL_NODE, cowlGrid, cowlPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    signNode,
    pressNode,
    cowlNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,7,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":3.1,"floorY":0,"ceiling":5.95}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
