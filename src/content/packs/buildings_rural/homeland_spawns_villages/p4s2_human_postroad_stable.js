/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_postroad_stable.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c6_homeland_human_postroad_stable` (驿道马棚 / Post-Road Timber Relay Stable).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_human_postroad_stable';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.28 from 0.08m)
const s = (v) => Math.round(v * 1.28);

const W = s(144); // 184
const H = s(96);  // 123
const D = s(104); // 133

const CX = s(72); // 92
const CZ = s(52); // 67
const FLOOR_Y = s(6);   // 8
const PLATE_Y = s(48);  // 61
const SPLIT_X = s(94);  // 120

const HOIST_NODE = 'stable_hay_hoist_hook';
const SIGN_NODE = 'stable_horseshoe_sign';
const VANE_NODE = 'stable_ridge_weathercock';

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
  a: s(12),
  b: s(132),
  c: s(14),
  d: s(78),
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stable_three_bay_corridor',
      name: '三间驿马厩廊与草料槽',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: s(16), x1: SPLIT_X - 3, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: s(18), z1: s(74) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'stable_tack_and_feed_room',
      name: '东侧鞍具与钉掌料室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 4, x1: s(128), y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: s(18), z1: s(74) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_stable_entry_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: s(36), x1: s(72), y0: 0, y1: FLOOR_Y, z0: s(78), z1: s(88) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_stable_horse_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(s(28) * VS),
      clearHeightMeters: r3(s(30) * VS),
      boundsVoxels: Object.freeze({ x0: s(40), x1: s(68), y0: FLOOR_Y + 1, y1: s(37), z0: s(74), z1: s(80) }),
    }),
    Object.freeze({
      id: 'south_tack_room_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(s(16) * VS),
      clearHeightMeters: r3(s(28) * VS),
      boundsVoxels: Object.freeze({ x0: s(106), x1: s(122), y0: FLOOR_Y + 1, y1: s(35), z0: s(74), z1: s(80) }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_stable_watering_trough',
      kind: 'horse_watering_trough',
      bedYMeters: r4(s(7) * VS),
      rimYMeters: r4(s(14) * VS),
      surfaceYMeters: r4(12.6 * 1.28 * VS),
      boundsVoxels: Object.freeze({ x0: s(19), y0: s(7), z0: s(85), x1: s(41), y1: s(14), z1: s(91) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hay_hoist_control',
    role: 'control',
    label: '拉动草楼铁滑轮吊钩',
    approachLocal: Object.freeze({ position: staticPos(s(54), FLOOR_Y, s(86)) }),
    contactLocal: Object.freeze({ position: staticPos(s(54), s(48), s(84)) }),
    exitLocal: Object.freeze({ position: staticPos(s(54), FLOOR_Y, s(90)) }),
  }),
  Object.freeze({
    id: 'sock_tack_feed_chest',
    role: 'storage',
    label: '开启鞍具与燕麦料柜',
    approachLocal: Object.freeze({ position: staticPos(s(114), FLOOR_Y, s(34)) }),
    contactLocal: Object.freeze({ position: staticPos(s(114), FLOOR_Y + s(12), s(24)) }),
    exitLocal: Object.freeze({ position: staticPos(s(114), FLOOR_Y, s(40)) }),
  }),
  Object.freeze({
    id: 'sock_postroad_fare_board',
    role: 'text',
    label: '查阅驿道换马价目木牌',
    approachLocal: Object.freeze({ position: staticPos(s(80), FLOOR_Y, s(86)) }),
    contactLocal: Object.freeze({ position: staticPos(s(80), FLOOR_Y + s(14), s(79)) }),
    exitLocal: Object.freeze({ position: staticPos(s(80), FLOOR_Y, s(90)) }),
  }),
  Object.freeze({
    id: 'sock_horse_watering_trough',
    role: 'water',
    label: '饮马石槽打水喂马',
    approachLocal: Object.freeze({ position: staticPos(s(30), s(2), s(97)) }),
    contactLocal: Object.freeze({ position: staticPos(s(30), s(12), s(91)) }),
    exitLocal: Object.freeze({ position: staticPos(s(30), s(2), s(99)) }),
  }),
  Object.freeze({
    id: 'sock_stable_lantern_switch',
    role: 'light',
    label: '拨亮檐下防风铁马灯',
    approachLocal: Object.freeze({ position: staticPos(s(16), FLOOR_Y, s(86)) }),
    contactLocal: Object.freeze({ position: staticPos(s(12), FLOOR_Y + s(16), s(81)) }),
    exitLocal: Object.freeze({ position: staticPos(s(16), FLOOR_Y, s(90)) }),
  }),
  Object.freeze({
    id: 'sock_farrier_anvil_clue',
    role: 'clue',
    label: '查验门廊马掌钉铁砧',
    approachLocal: Object.freeze({ position: staticPos(s(98), s(2), s(92)) }),
    contactLocal: Object.freeze({ position: staticPos(s(98), s(10), s(86)) }),
    exitLocal: Object.freeze({ position: staticPos(s(98), s(2), s(96)) }),
  }),
  Object.freeze({
    id: 'sock_horseshoe_sign_control',
    role: 'control',
    label: '拨动铁艺马蹄铁驿牌',
    approachLocal: Object.freeze({ position: staticPos(s(134), s(2), s(86)) }),
    contactLocal: Object.freeze({ position: staticPos(s(134), s(28), s(79)) }),
    exitLocal: Object.freeze({ position: staticPos(s(134), s(2), s(90)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'homeland_waystation_stable',
  variantId: 'p4s2_human_postroad_stable',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    label: '草楼铁滑轮吊钩',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.2,
    speed: 1.3,
    phase: 0.0,
    pivot: staticVec3(s(54), s(56), s(85)),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁艺马蹄铁驿牌',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.55,
    phase: 0.5,
    pivot: staticVec3(s(135), s(28), s(79)),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜风向标',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.4,
    speed: 1.05,
    phase: 0.9,
    pivot: staticVec3(s(114), s(80), s(46)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_hay_hoist_control',
      kind: 'control',
      socket: 'sock_hay_hoist_control',
      node: HOIST_NODE,
      at: staticVec3(s(54), s(56), s(85)),
    }),
    Object.freeze({
      id: 'port_tack_feed_chest',
      kind: 'storage',
      socket: 'sock_tack_feed_chest',
      at: staticVec3(s(114), FLOOR_Y + s(12), s(24)),
      slots: 24,
      accepts: Object.freeze(['saddles', 'horseshoes', 'oats', 'bridles']),
    }),
    Object.freeze({
      id: 'port_postroad_fare_board',
      kind: 'text',
      socket: 'sock_postroad_fare_board',
      at: staticVec3(s(80), FLOOR_Y + s(14), s(79)),
    }),
    Object.freeze({
      id: 'port_horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: staticVec3(s(30), s(12), s(88)),
    }),
    Object.freeze({
      id: 'port_stable_lantern_switch',
      kind: 'light',
      socket: 'sock_stable_lantern_switch',
      at: staticVec3(s(12), FLOOR_Y + s(16), s(81)),
    }),
    Object.freeze({
      id: 'port_farrier_anvil_clue',
      kind: 'clue',
      socket: 'sock_farrier_anvil_clue',
      at: staticVec3(s(98), s(10), s(86)),
    }),
    Object.freeze({
      id: 'port_horseshoe_sign_control',
      kind: 'control',
      socket: 'sock_horseshoe_sign_control',
      node: SIGN_NODE,
      at: staticVec3(s(135), s(28), s(79)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '驿道马棚',
  nameEn: 'Post-Road Timber Relay Stable',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'homeland_waystation_stable',
  variantId: 'p4s2_human_postroad_stable',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(s(28) * VS),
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
    metalness: 0.28,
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
    id: "forecourt_stable_watering_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 431,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_stable_watering_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.3438,
          y: 1.125,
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
        id: "forecourt_stable_watering_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.3438,
          y: 1.275,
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
    id: "forecourt_stable_watering_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.3438,
      y: 1.375,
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

  // VoxelV3SurfaceCraft procedural human postroad stable palette (19 distinct surfaces)
  const cobbleYard = paint('ashlar', 0x5c5b58);
  const stonePlinth = paint('ashlar', 0x6f7378);
  const stoneTrim = paint('ashlar', 0x9aa0a6);
  const flagstoneWarm = paint('ashlar', 0x827d74);
  const wattlePlaster = paint('plaster', 0xd9cbb4);
  const shadowPlaster = paint('plaster', 0xb8a890);
  const oakHeavy = paint('timber', 0x4a2f1d);
  const oakMid = paint('timber', 0x704a2d);
  const oakPlank = paint('timber', 0x8f6640);
  const strawGold = paint('thatch', 0xc9a34c);
  const hayDeep = paint('thatch', 0xa68136);
  const shingleWarm = paint('tile', 0x6b3e2e);
  const shingleDark = paint('tile', 0x4f2e22);
  const shingleMoss = paint('tile', 0x5c4632);
  const forgedIron = paint('metal', 0x292d33);
  const brassTrim = paint('metal', 0xc29540);
  const saddleLeather = paint('plaster', 0x7a4224);
  const bannerCrimson = paint('silk', 0x9c2c28);
  const bannerOchre = paint('silk', 0xc49438);

  const A = facadePlan.a;
  const B = facadePlan.b;
  const C = facadePlan.c;
  const D_W = facadePlan.d;

  // 1. Grounded Cobblestone Forecourt & Stepped Stone Plinth (y = 0..FLOOR_Y)
  g.box(s(4), 0, s(4), W - s(5), 2, D - s(5), cobbleYard);
  g.box(s(8), 3, s(10), W - s(9), 4, s(82), stonePlinth);
  g.box(s(10), 5, s(12), W - s(11), FLOOR_Y, s(80), stonePlinth);
  g.box(s(10), FLOOR_Y, s(12), W - s(11), FLOOR_Y, s(13), stoneTrim);
  g.box(s(10), FLOOR_Y, s(79), W - s(11), FLOOR_Y, s(80), stoneTrim);
  g.box(s(10), FLOOR_Y, s(12), s(11), FLOOR_Y, s(80), stoneTrim);
  g.box(W - s(12), FLOOR_Y, s(12), W - s(11), FLOOR_Y, s(80), stoneTrim);

  // Gently sloped cobblestone horse entry ramp
  for (let st = 0; st < 4; st += 1) {
    const sy = Math.max(2, FLOOR_Y - st * 2);
    g.box(s(38), 2, s(81) + st * 2, s(70), sy, s(81) + st * 2 + 1, flagstoneWarm);
  }
  // East tack room porch steps
  for (let st = 0; st < 4; st += 1) {
    const sy = Math.max(2, FLOOR_Y - st * 2);
    g.box(s(104) - st, 2, s(81) + st * 3, s(124) + st, sy, s(81) + st * 3 + 2, st === 0 ? stoneTrim : stonePlinth);
  }
  // Farrier's oak stump & forged-iron shoeing anvil on front-east apron
  g.box(s(96), 2, s(84), s(100), s(7), s(88), oakHeavy);
  g.box(s(95), s(8), s(85), s(101), s(10), s(87), forgedIron);
  // Porch waiting bench beside tack door
  g.box(s(77), 2, s(82), s(78), s(6), s(85), oakHeavy);
  g.box(s(88), 2, s(82), s(89), s(6), s(85), oakHeavy);
  g.box(s(76), s(6), s(82), s(90), s(7), s(86), oakPlank);

  // 2. Forecourt Dry-Carved Bluestone Horse Watering Trough
  g.box(s(16), 2, s(83), s(44), s(14), s(94), stonePlinth);
  g.box(s(15), s(13), s(82), s(45), s(14), s(95), stoneTrim);
  g.clearBox(s(19), s(7), s(85), s(41), s(14), s(91));
  g.box(s(27), 2, s(80), s(33), s(19), s(83), stonePlinth);
  g.box(s(28), s(19), s(80), s(32), s(22), s(83), forgedIron);
  g.box(s(29), s(14), s(83), s(31), s(16), s(86), brassTrim);

  // 3. Heavy-Timber & Stone Dwarf-Wall Envelope
  g.box(A, FLOOR_Y + 1, C, B, s(18), s(17), stonePlinth);
  g.box(A, s(18) + 1, C, B, PLATE_Y - 2, s(17), oakMid);
  g.box(A, FLOOR_Y + 1, C, s(15), s(18), D_W, stonePlinth);
  g.box(A, s(18) + 1, C, s(15), PLATE_Y - 2, D_W, oakMid);
  g.box(s(129), FLOOR_Y + 1, C, B, s(18), D_W, stonePlinth);
  g.box(s(129), s(18) + 1, C, B, PLATE_Y - 2, D_W, wattlePlaster);
  g.box(A, FLOOR_Y + 1, s(75), B, s(18), D_W, stonePlinth);
  g.box(A, s(18) + 1, s(75), SPLIT_X, PLATE_Y - 2, D_W, oakMid);
  g.box(SPLIT_X, s(18) + 1, s(75), B, PLATE_Y - 2, D_W, wattlePlaster);
  g.box(SPLIT_X - 2, FLOOR_Y + 1, C, SPLIT_X + 2, s(18), D_W, stonePlinth);
  g.box(SPLIT_X - 2, s(18) + 1, C, SPLIT_X + 2, PLATE_Y - 2, D_W, shadowPlaster);

  // ArchitecturalRelief: Four-facade stepped stone/oak piers, stringcourses & arched portals
  const frontStamp = wallFrame(g, 'front', D_W);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, s(18) - 1, 0, B, s(18) + 1, 2, stoneTrim);
    stamp(A, PLATE_Y - 3, 0, B, PLATE_Y, 2, oakHeavy);
    for (const u of [A + 3, s(38), s(70), SPLIT_X, B - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 2,
        stone: oakHeavy, trim: stoneTrim,
      });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, s(18) - 1, 0, D_W, s(18) + 1, 2, stoneTrim);
    stamp(C, PLATE_Y - 3, 0, D_W, PLATE_Y, 2, oakHeavy);
    for (const u of [C + 3, s(45), D_W - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 2,
        stone: oakHeavy, trim: stoneTrim,
      });
    }
  }

  // Heavy Oak Structural Plates
  g.box(A, PLATE_Y - 3, C, B, PLATE_Y, s(17), oakHeavy);
  g.box(A, PLATE_Y - 3, s(75), B, PLATE_Y, D_W, oakHeavy);
  g.box(A, PLATE_Y - 3, C, s(15), PLATE_Y, D_W, oakHeavy);
  g.box(s(129), PLATE_Y - 3, C, B, PLATE_Y, D_W, oakHeavy);

  // Carve Main South Stable Horse Archway + projecting stone archRing
  g.clearBox(s(41), FLOOR_Y + 1, s(74), s(67), s(36), D_W + 3);
  archRing(frontStamp, {
    center: s(54),
    spring: s(25),
    radius: s(13),
    thickness: 3,
    depth: 3,
    stone: stoneTrim,
    joint: stonePlinth,
    key: brassTrim,
  });
  // Carve East Tack Room Front Door + arched oak-and-stone lintel
  g.clearBox(s(107), FLOOR_Y + 1, s(74), s(121), s(34), D_W + 3);
  archRing(frontStamp, {
    center: s(114),
    spring: s(27),
    radius: s(8),
    thickness: 2,
    depth: 2,
    stone: oakHeavy,
    joint: stoneTrim,
    key: forgedIron,
  });
  // Carve Internal Passage Doorway between Stable Corridor & Tack Room
  g.clearBox(SPLIT_X - 3, FLOOR_Y + 1, s(48), SPLIT_X + 3, s(34), s(64));
  g.box(SPLIT_X - 2, s(35), s(47), SPLIT_X + 2, s(37), s(65), oakHeavy);

  // 4. Six Multi-Pane Glass Windows (`glassPanes`) on West, East, and North Walls
  const glassRecords = [];
  for (const [wz0, wz1] of [[s(24), s(36)], [s(54), s(66)]]) {
    g.clearBox(A - 2, s(22), wz0, s(16), s(35), wz1);
    g.box(A - 1, s(20), wz0 - 2, s(16), s(21), wz1 + 2, stoneTrim);
    g.box(A - 1, s(36), wz0 - 2, s(16), s(37), wz1 + 2, oakHeavy);
    g.box(A + 1, s(22), Math.floor((wz0 + wz1) / 2), A + 2, s(35), Math.floor((wz0 + wz1) / 2), oakPlank);
    glassRecords.push({ axis: 'x', x: A + 1.5, y: s(29), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: s(14) * VS });
  }
  for (const [wz0, wz1] of [[s(24), s(36)], [s(54), s(66)]]) {
    g.clearBox(s(128), s(22), wz0, B + 2, s(35), wz1);
    g.box(s(128), s(20), wz0 - 2, B + 1, s(21), wz1 + 2, stoneTrim);
    g.box(s(128), s(36), wz0 - 2, B + 1, s(37), wz1 + 2, oakHeavy);
    g.box(B - 2, s(22), Math.floor((wz0 + wz1) / 2), B - 1, s(35), Math.floor((wz0 + wz1) / 2), oakPlank);
    glassRecords.push({ axis: 'x', x: B - 1.5, y: s(29), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: s(14) * VS });
  }
  for (const [wx0, wx1] of [[s(24), s(36)], [s(104), s(116)]]) {
    g.clearBox(wx0, s(22), C - 2, wx1, s(35), s(18));
    g.box(wx0 - 2, s(20), C - 1, wx1 + 2, s(21), s(17), stoneTrim);
    g.box(wx0 - 2, s(36), C - 1, wx1 + 2, s(37), s(17), oakHeavy);
    g.box(Math.floor((wx0 + wx1) / 2), s(22), C + 1, Math.floor((wx0 + wx1) / 2), s(35), C + 2, oakPlank);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: s(29), z: C + 1.5, w: (wx1 - wx0 + 1) * VS, h: s(14) * VS });
  }

  // 5. Interior 3-Bay Horse Stalls, Straw Bedding, Hay Mangers & East Tack Storage Room
  g.box(s(18), FLOOR_Y + 1, s(18), s(90), FLOOR_Y + 3, s(40), strawGold);
  for (const dx of [s(41), s(67)]) {
    g.box(dx, FLOOR_Y + 1, s(18), dx + 2, FLOOR_Y + s(16), s(44), oakMid);
    g.box(dx, FLOOR_Y + s(16), s(18), dx + 2, FLOOR_Y + s(17), s(45), oakHeavy);
    g.box(dx, FLOOR_Y + 1, s(43), dx + 2, FLOOR_Y + s(20), s(45), oakHeavy);
  }
  g.box(s(18), FLOOR_Y + 1, s(18), s(90), FLOOR_Y + s(8), s(25), oakMid);
  g.box(s(20), FLOOR_Y + s(7), s(19), s(88), FLOOR_Y + s(12), s(24), hayDeep);
  for (let hx = s(20); hx <= s(88); hx += s(6)) {
    g.box(hx, FLOOR_Y + s(8), s(25), hx + 1, FLOOR_Y + s(16), s(25), oakHeavy);
  }
  // East Tack & Feed Room: Oak Saddle/Harness Cabinet
  g.box(s(102), FLOOR_Y + 1, s(18), s(126), FLOOR_Y + s(24), s(26), oakHeavy);
  for (let tx = s(104); tx <= s(120); tx += s(8)) {
    g.clearBox(tx, FLOOR_Y + s(6), s(21), tx + 6, FLOOR_Y + s(14), s(26));
    g.box(tx + 1, FLOOR_Y + s(6), s(22), tx + 5, FLOOR_Y + s(9), s(25), saddleLeather);
  }
  // Exterior Postroad Fare Notice Board on South wall
  g.box(s(76), FLOOR_Y + s(4), D_W, s(86), FLOOR_Y + s(14), D_W + 2, oakHeavy);
  g.box(s(77), FLOOR_Y + s(5), D_W + 2, s(85), FLOOR_Y + s(13), D_W + 2, oakPlank);

  // 6. Wood-Shingle Pitched Roof (1-voxel fine courses), Hay-Loft Dormer Gable & Iron Pulley Boom
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, D_W, oakHeavy);
  for (let bx = s(14); bx <= s(130); bx += s(10)) {
    g.box(bx, PLATE_Y - 3, s(10), bx + 2, PLATE_Y + 1, s(82), oakPlank);
  }
  const roofSteps = s(28); // 36 fine 1-voxel tiers
  for (let t = 0; t < roofSteps; t += 1) {
    const ry = PLATE_Y + 2 + t;
    const insetZ = Math.min(s(28), Math.round((t * s(28)) / roofSteps));
    const z0 = s(8) + insetZ;
    const z1 = s(84) - insetZ;
    if (z0 <= z1) {
      const shFn = t % 3 === 0 ? shingleWarm : (t % 3 === 1 ? shingleDark : shingleMoss);
      g.box(s(6), ry, z0, s(138), ry, z1, shFn);
    }
  }
  // West & East Gable End Walls
  const gableSteps = s(26);
  for (let t = 0; t < gableSteps; t += 1) {
    const ry = PLATE_Y + 2 + t;
    const insetZ = Math.round((t * s(26)) / gableSteps);
    const z0 = C + insetZ;
    const z1 = D_W - insetZ;
    if (z0 <= z1) {
      g.box(A, ry, z0, s(15), ry, z1, wattlePlaster);
      g.box(s(129), ry, z0, B, ry, z1, wattlePlaster);
    }
  }
  // Main Roof Ridge Beam & Bronze Weathervane Pedestal
  g.box(s(6), s(77), s(44), s(138), s(79), s(48), shingleDark);
  g.box(s(112), s(78), s(44), s(116), s(80), s(48), forgedIron);

  // Projecting Central South Hay-Loft Dormer Gable
  g.box(s(46), PLATE_Y + 2, s(68), s(62), s(68), s(80), wattlePlaster);
  g.box(s(46), PLATE_Y + 2, s(78), s(48), s(68), s(80), oakHeavy);
  g.box(s(60), PLATE_Y + 2, s(78), s(62), s(68), s(80), oakHeavy);
  g.box(s(49), s(52), s(79), s(59), s(64), s(80), oakMid);
  g.box(s(53), s(52), s(80), s(55), s(64), s(80), oakHeavy);
  for (let dt = 0; dt < 8; dt += 1) {
    g.box(s(44) + dt * 2, s(68) + dt, s(66), s(64) - dt * 2, s(68) + dt, s(83), dt % 2 === 0 ? shingleWarm : shingleDark);
  }
  // Overhanging Oak & Iron Hay-Hoist Pulley Boom
  g.box(s(53), s(66), s(78), s(55), s(68), s(86), oakHeavy);
  g.box(s(53), s(65), s(84), s(55), s(68), s(86), forgedIron);

  // 7. Four Physically Anchored Windproof Iron Horse Lanterns
  const lanternCoords = [
    [s(12), s(81)],
    [s(132), s(81)],
    [s(12), s(11)],
    [s(132), s(11)],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, s(47), lz, lx + 2, s(50), lz + 2, forgedIron);
    g.box(lx - 1, s(45), lz - 1, lx + 3, s(46), lz + 3, brassTrim);
    g.box(lx - 1, s(41), lz - 1, lx + 2, s(44), lz + 2, 0xffcc66, 'emissive_glow');
    g.box(lx - 1, s(39), lz - 1, lx + 3, s(40), lz + 3, forgedIron);
  }

  // 8. Fixed Support Brackets for Hanging Horseshoe Sign & Postroad Banners
  g.box(s(130), s(39), D_W, s(137), s(41), D_W + 2, forgedIron);
  for (const bx of [s(24), s(76), s(98), s(124)]) {
    g.box(bx, s(45), D_W, bx + 2, s(49), s(83), oakHeavy);
  }

  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `stable_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf4ead6,
        opacity: 0.42,
      })
    )
  );

  const clothSpecs = [
    { id: 'stable_banner_west', x: 24.5 * 1.28, y: s(45), z: 83.2 * 1.28, w: 0.46, h: 0.98, tint: 0x9c2c28, phase: 0.0 },
    { id: 'stable_banner_mid_west', x: 76.5 * 1.28, y: s(45), z: 83.2 * 1.28, w: 0.46, h: 0.98, tint: 0xc49438, phase: 0.7 },
    { id: 'stable_banner_mid_east', x: 98.5 * 1.28, y: s(45), z: 83.2 * 1.28, w: 0.46, h: 0.98, tint: 0xc49438, phase: 1.4 },
    { id: 'stable_banner_east', x: 124.5 * 1.28, y: s(45), z: 83.2 * 1.28, w: 0.46, h: 0.98, tint: 0x9c2c28, phase: 2.1 },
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

  // Strict v2 waterLayout inside the dry-carved horse watering trough cavity
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (scaled 1.28x for VS = 0.0625)
  const hoistGrid = new VoxelCraftGrid(8, 15, 8, { voxelSizeMeters: VS });
  hoistGrid.box(3, 8, 3, 4, 14, 4, forgedIron);
  hoistGrid.box(1, 9, 1, 6, 13, 6, brassTrim);
  hoistGrid.box(3, 3, 3, 4, 8, 4, oakPlank);
  hoistGrid.box(1, 0, 3, 6, 3, 4, forgedIron);
  const hoistPivot = Object.freeze([toX(54.5 * 1.28), toY(s(53)), toZ(s(85))]);

  const signGrid = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  signGrid.box(5, 11, 1, 7, 13, 3, forgedIron);
  signGrid.box(1, 1, 1, 11, 10, 3, oakHeavy);
  signGrid.box(3, 3, 0, 9, 9, 4, brassTrim);
  signGrid.clearBox(5, 3, 0, 7, 6, 4);
  const signPivot = Object.freeze([toX(s(135)), toY(s(28)), toZ(s(79))]);

  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 1, 8, 10, 3, forgedIron);
  vaneGrid.box(1, 6, 1, 13, 8, 3, brassTrim);
  vaneGrid.box(1, 5, 1, 4, 9, 3, bannerCrimson);
  vaneGrid.box(11, 6, 1, 14, 8, 3, brassTrim);
  const vanePivot = Object.freeze([toX(s(114)), toY(s(80)), toZ(s(46))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: hoistPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.22,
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

  const hoistNode = buildKineticSubNode(HOIST_NODE, hoistGrid, hoistPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    hoistNode,
    signNode,
    vaneNode,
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,6.5,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.1,"floorY":0,"ceiling":5.525}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
