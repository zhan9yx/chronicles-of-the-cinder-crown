/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_vine_herb_stall.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c6_homeland_elf_vine_herb_stall` (花藤药摊 / Vine-Woven Herbalist Stall Pavilion).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_elf_vine_herb_stall';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.28 from 0.08m)
const s = (v) => Math.round(v * 1.28);

const W = s(128); // 164
const H = s(96);  // 123
const D = s(104); // 133

const CX = s(64); // 82
const CZ = s(52); // 67
const FLOOR_Y = s(6);   // 8
const PLATE_Y = s(48);  // 61
const SPLIT_Z = s(44);  // 56

const SIGN_NODE = 'herb_mortar_sign';
const RACK_NODE = 'herb_drying_bundle_rack';
const CHIME_NODE = 'herb_canopy_wind_chime';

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
  a: s(14),
  b: s(114),
  c: s(16),
  d: s(76),
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elf_herb_stall_arcade',
      name: '花藤药摊敞开柜台前廊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: s(18), x1: s(110), y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: SPLIT_Z + 4, z1: s(72) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'elf_apothecary_storage_room',
      name: '后侧配药贮藏小屋',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: s(18), x1: s(110), y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: s(20), z1: SPLIT_Z - 1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_limestone_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: s(46), x1: s(82), y0: 0, y1: FLOOR_Y, z0: s(76), z1: s(88) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_herb_arcade_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(s(28) * VS),
      clearHeightMeters: r3(s(30) * VS),
      boundsVoxels: Object.freeze({ x0: s(50), x1: s(78), y0: FLOOR_Y + 1, y1: s(37), z0: s(72), z1: s(78) }),
    }),
    Object.freeze({
      id: 'rear_apothecary_archway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(s(20) * VS),
      clearHeightMeters: r3(s(28) * VS),
      boundsVoxels: Object.freeze({ x0: s(54), x1: s(74), y0: FLOOR_Y + 1, y1: s(35), z0: SPLIT_Z - 1, z1: SPLIT_Z + 4 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_herb_dew_basin',
      kind: 'herb_rinse_basin',
      bedYMeters: r4(s(7) * VS),
      rimYMeters: r4(s(13) * VS),
      surfaceYMeters: r4(11.8 * 1.28 * VS),
      boundsVoxels: Object.freeze({ x0: s(95), y0: s(7), z0: s(85), x1: s(113), y1: s(13), z1: s(91) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_herb_sign_control',
    role: 'control',
    label: '轻触白桦药叶店招',
    approachLocal: Object.freeze({ position: staticPos(s(10), s(2), s(84)) }),
    contactLocal: Object.freeze({ position: staticPos(s(10), s(28), s(77)) }),
    exitLocal: Object.freeze({ position: staticPos(s(10), s(2), s(88)) }),
  }),
  Object.freeze({
    id: 'sock_herb_drying_cabinet',
    role: 'storage',
    label: '开启通风药草格柜',
    approachLocal: Object.freeze({ position: staticPos(s(34), FLOOR_Y, s(34)) }),
    contactLocal: Object.freeze({ position: staticPos(s(34), FLOOR_Y + s(12), s(24)) }),
    exitLocal: Object.freeze({ position: staticPos(s(34), FLOOR_Y, s(38)) }),
  }),
  Object.freeze({
    id: 'sock_botanical_recipe_board',
    role: 'text',
    label: '查阅林间草药配伍木牌',
    approachLocal: Object.freeze({ position: staticPos(s(42), FLOOR_Y, s(84)) }),
    contactLocal: Object.freeze({ position: staticPos(s(42), FLOOR_Y + s(14), s(77)) }),
    exitLocal: Object.freeze({ position: staticPos(s(42), FLOOR_Y, s(88)) }),
  }),
  Object.freeze({
    id: 'sock_dew_rinse_basin',
    role: 'water',
    label: '在润药滴露石盆漂洗鲜草',
    approachLocal: Object.freeze({ position: staticPos(s(104), s(2), s(97)) }),
    contactLocal: Object.freeze({ position: staticPos(s(104), s(11), s(91)) }),
    exitLocal: Object.freeze({ position: staticPos(s(104), s(2), s(99)) }),
  }),
  Object.freeze({
    id: 'sock_blossom_lantern_switch',
    role: 'light',
    label: '点亮檐角花蕊荧光挂灯',
    approachLocal: Object.freeze({ position: staticPos(s(18), FLOOR_Y, s(82)) }),
    contactLocal: Object.freeze({ position: staticPos(s(14), FLOOR_Y + s(16), s(78)) }),
    exitLocal: Object.freeze({ position: staticPos(s(18), FLOOR_Y, s(86)) }),
  }),
  Object.freeze({
    id: 'sock_glowing_elixir_clue',
    role: 'clue',
    label: '查验微光草药精华瓶',
    approachLocal: Object.freeze({ position: staticPos(s(34), FLOOR_Y, s(60)) }),
    contactLocal: Object.freeze({ position: staticPos(s(26), FLOOR_Y + s(14), s(66)) }),
    exitLocal: Object.freeze({ position: staticPos(s(38), FLOOR_Y, s(58)) }),
  }),
  Object.freeze({
    id: 'sock_wind_chime_control',
    role: 'control',
    label: '拨响檐下银叶风铃',
    approachLocal: Object.freeze({ position: staticPos(s(108), FLOOR_Y, s(84)) }),
    contactLocal: Object.freeze({ position: staticPos(s(108), s(34), s(79)) }),
    exitLocal: Object.freeze({ position: staticPos(s(108), FLOOR_Y, s(88)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_elf_vine_herb_stall',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '白桦药叶悬招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    pivot: staticVec3(9.5 * 1.28, s(27), s(77)),
  }),
  Object.freeze({
    id: RACK_NODE,
    node: RACK_NODE,
    label: '悬吊晒干薄荷草束环',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.28,
    speed: 1.05,
    phase: 0.6,
    pivot: staticVec3(s(32), s(27), s(66)),
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    label: '银铜叶纹檐下风铃',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.9,
    phase: 1.1,
    pivot: staticVec3(s(108), s(33), s(79)),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_herb_sign_control',
      kind: 'control',
      socket: 'sock_herb_sign_control',
      node: SIGN_NODE,
      at: staticVec3(9.5 * 1.28, s(27), s(77)),
    }),
    Object.freeze({
      id: 'port_herb_drying_cabinet',
      kind: 'storage',
      socket: 'sock_herb_drying_cabinet',
      at: staticVec3(s(34), FLOOR_Y + s(12), s(24)),
      slots: 24,
      accepts: Object.freeze(['dried_herbs', 'honey_jars', 'moss_powder', 'elixirs']),
    }),
    Object.freeze({
      id: 'port_botanical_recipe_board',
      kind: 'text',
      socket: 'sock_botanical_recipe_board',
      at: staticVec3(s(42), FLOOR_Y + s(14), s(77)),
    }),
    Object.freeze({
      id: 'port_dew_rinse_basin',
      kind: 'water',
      socket: 'sock_dew_rinse_basin',
      at: staticVec3(s(104), s(11), s(88)),
    }),
    Object.freeze({
      id: 'port_blossom_lantern_switch',
      kind: 'light',
      socket: 'sock_blossom_lantern_switch',
      at: staticVec3(s(14), FLOOR_Y + s(16), s(78)),
    }),
    Object.freeze({
      id: 'port_glowing_elixir_clue',
      kind: 'clue',
      socket: 'sock_glowing_elixir_clue',
      at: staticVec3(s(26), FLOOR_Y + s(14), s(66)),
    }),
    Object.freeze({
      id: 'port_wind_chime_control',
      kind: 'control',
      socket: 'sock_wind_chime_control',
      node: CHIME_NODE,
      at: staticVec3(s(108), s(33), s(79)),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花藤药摊',
  nameEn: 'Vine-Woven Herbalist Stall Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'homeland_market_stall',
  variantId: 'p4s2_elf_vine_herb_stall',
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
    roughness: 0.74,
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
    id: "forecourt_herb_dew_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 314,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_herb_dew_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.25,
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
        id: "forecourt_herb_dew_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.25,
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
    id: "forecourt_herb_dew_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.25,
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

  // VoxelV3SurfaceCraft procedural Sylvan Elven palette (20 distinct surfaces)
  const flagstoneBase = paint('ashlar', 0x7b8378);
  const limestoneLight = paint('ashlar', 0xc9c6b6);
  const limestoneTrim = paint('ashlar', 0xe2dfd2);
  const limestoneWarm = paint('ashlar', 0xd6d0bd);
  const mossStone = paint('plaster', 0x52784c);
  const creamPlaster = paint('plaster', 0xe8e2d0);
  const sagePlaster = paint('plaster', 0xbcc8b2);
  const birchBark = paint('timber', 0xbda886);
  const birchLight = paint('timber', 0xd6c3a1);
  const heartwood = paint('timber', 0x785b3c);
  const ivyDeep = paint('thatch', 0x2f683a);
  const ivyBright = paint('thatch', 0x4c8c4a);
  const fernMoss = paint('thatch', 0x67a354);
  const whiteBlossom = paint('silk', 0xf4f0e4);
  const petalRose = paint('silk', 0xe8c6c2);
  const emeraldTile = paint('tile', 0x2a6652);
  const leafTile = paint('tile', 0x3f8468);
  const jadeRidge = paint('tile', 0x225244);
  const honeyGlaze = paint('glaze', 0xd19438);
  const paleBronze = paint('metal', 0xc7a85c);

  // 1. Grounded Mossy Limestone Plinth & Flagstone Apron (y = 0..FLOOR_Y)
  g.box(s(4), 0, s(4), W - s(5), 2, D - s(5), flagstoneBase);
  g.box(s(10), 3, s(12), W - s(11), 4, s(80), mossStone);
  g.box(s(12), 5, s(14), W - s(13), FLOOR_Y, s(78), limestoneLight);
  g.box(s(12), FLOOR_Y, s(14), W - s(13), FLOOR_Y, s(15), limestoneTrim);
  g.box(s(12), FLOOR_Y, s(77), W - s(13), FLOOR_Y, s(78), limestoneTrim);
  g.box(s(12), FLOOR_Y, s(14), s(13), FLOOR_Y, s(78), limestoneTrim);
  g.box(W - s(14), FLOOR_Y, s(14), W - s(13), FLOOR_Y, s(78), limestoneTrim);

  // Stepped Limestone Front Approach Stairs (4 fine steps)
  for (let st = 0; st < 4; st += 1) {
    const sy = Math.max(2, FLOOR_Y - st * 2);
    g.box(s(46) - st * 2, 2, s(79) + st * 3, s(82) + st * 2, sy, s(79) + st * 3 + 2, st === 0 ? limestoneTrim : limestoneWarm);
  }
  // Flanking mossy white-blossom planter plinths beside steps
  for (const bx of [s(41), s(84)]) {
    g.box(bx, 2, s(82), bx + 5, s(8), s(86), limestoneLight);
    g.box(bx + 1, s(8) + 1, s(83), bx + 4, s(11), s(85), ivyDeep);
    g.box(bx + 2, s(11), s(84), bx + 3, s(12), s(84), whiteBlossom);
    g.set(bx + 2, s(12), s(83), petalRose);
  }

  // 2. Forecourt Dry-Carved Limestone Herb-Rinsing & Dew Basin
  g.box(s(92), 2, s(82), s(116), s(13), s(94), limestoneLight);
  g.box(s(91), s(12), s(81), s(117), s(13), s(95), limestoneTrim);
  g.clearBox(s(95), s(7), s(85), s(113), s(13), s(91));
  g.box(s(101), 2, s(79), s(107), s(19), s(82), limestoneWarm);
  g.box(s(100), s(19), s(78), s(108), s(20), s(83), mossStone);
  g.box(s(103), s(14), s(82), s(105), s(16), s(86), paleBronze);

  // 3. Birch-Wood & Vine-Woven Pavilion Shell
  const A = facadePlan.a;
  const B = facadePlan.b;
  const C = facadePlan.c;
  const D_W = facadePlan.d;
  // Rear North Wall
  g.box(A, FLOOR_Y + 1, C, B, s(17), s(19), limestoneLight);
  g.box(A, s(17) + 1, C, B, PLATE_Y - 2, s(19), creamPlaster);
  // West Wall
  g.box(A, FLOOR_Y + 1, C, s(17), s(17), D_W, limestoneLight);
  g.box(A, s(17) + 1, C, s(17), PLATE_Y - 2, D_W, creamPlaster);
  // East Wall
  g.box(s(111), FLOOR_Y + 1, C, B, s(17), D_W, limestoneLight);
  g.box(s(111), s(17) + 1, C, B, PLATE_Y - 2, D_W, creamPlaster);
  // Interior Partition Wall
  g.box(A, FLOOR_Y + 1, SPLIT_Z, B, s(17), SPLIT_Z + 3, limestoneLight);
  g.box(A, s(17) + 1, SPLIT_Z, B, PLATE_Y - 2, SPLIT_Z + 3, sagePlaster);
  // South Front Arcade Wall
  g.box(A, FLOOR_Y + 1, s(73), B, s(17), D_W, limestoneLight);
  g.box(A, s(17) + 1, s(73), B, PLATE_Y - 2, D_W, creamPlaster);

  // ArchitecturalRelief: Four-facade stepped piers, stone dado cornice & timber frieze
  const frontStamp = wallFrame(g, 'front', D_W);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, s(17) - 1, 0, B, s(17) + 1, 2, limestoneTrim);
    stamp(A, PLATE_Y - 4, 0, B, PLATE_Y - 2, 2, heartwood);
    for (const u of [A + 3, s(48), s(81), B - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: PLATE_Y - 5, half: 2,
        stone: birchBark, trim: limestoneTrim,
      });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, s(17) - 1, 0, D_W, s(17) + 1, 2, limestoneTrim);
    stamp(C, PLATE_Y - 4, 0, D_W, PLATE_Y - 2, 2, heartwood);
    for (const u of [C + 3, SPLIT_Z, D_W - 3]) {
      steppedPier(stamp, {
        center: u, base: FLOOR_Y + 1, spring: PLATE_Y - 5, half: 2,
        stone: birchLight, trim: limestoneTrim,
      });
    }
  }

  // Climbing Flowering Ivy Vines on front columns
  for (const px of [A, s(46), s(79), s(110)]) {
    g.box(px, FLOOR_Y + 5, D_W + 1, px + 2, PLATE_Y - 3, D_W + 2, ivyDeep);
    g.box(px + 1, s(22), D_W + 2, px + 3, s(34), D_W + 2, ivyBright);
    g.box(px + 1, s(28), D_W + 2, px + 3, s(30), D_W + 2, whiteBlossom);
    g.box(px + 1, s(36), D_W + 2, px + 2, s(38), D_W + 2, petalRose);
  }
  // Top birch pergola plate & flowering vine garland frieze
  g.box(A, PLATE_Y - 3, C, B, PLATE_Y, s(19), heartwood);
  g.box(A, PLATE_Y - 3, s(73), B, PLATE_Y, D_W, heartwood);
  g.box(A, PLATE_Y - 3, C, s(17), PLATE_Y, D_W, heartwood);
  g.box(s(111), PLATE_Y - 3, C, B, PLATE_Y, D_W, heartwood);
  g.box(s(16), s(43), D_W, s(112), s(46), D_W + 2, ivyDeep);
  for (let vx = s(20); vx <= s(108); vx += s(8)) {
    g.box(vx, s(44), D_W + 2, vx + 3, s(45), D_W + 2, whiteBlossom);
    g.box(vx + 4, s(43), D_W + 2, vx + 6, s(44), D_W + 2, fernMoss);
  }

  // Carve Central Front Arched Portal + limestone/bronze archRing
  g.clearBox(s(51), FLOOR_Y + 1, s(72), s(78), s(36), D_W + 3);
  archRing(frontStamp, {
    center: CX,
    spring: s(25),
    radius: s(13),
    thickness: 3,
    depth: 3,
    stone: limestoneTrim,
    joint: sagePlaster,
    key: paleBronze,
  });
  // Carve Wide Open Front Display Bays with arched timber valance relief
  g.clearBox(s(20), s(18), s(72), s(44), s(38), D_W + 3);
  g.clearBox(s(85), s(18), s(72), s(108), s(38), D_W + 3);
  g.box(s(19), s(17), s(72), s(45), s(18), D_W + 2, birchLight);
  g.box(s(84), s(17), s(72), s(109), s(18), D_W + 2, birchLight);
  archRing(frontStamp, {
    center: s(32),
    spring: s(30),
    radius: s(12),
    thickness: 2,
    depth: 2,
    stone: birchLight,
    joint: ivyBright,
    key: paleBronze,
  });
  archRing(frontStamp, {
    center: s(96),
    spring: s(30),
    radius: s(12),
    thickness: 2,
    depth: 2,
    stone: birchLight,
    joint: ivyBright,
    key: paleBronze,
  });

  // Carve Interior Archway between Front Herb Arcade & Rear Apothecary Storage Room
  g.clearBox(s(54), FLOOR_Y + 1, SPLIT_Z - 1, s(74), s(35), SPLIT_Z + 4);
  g.box(s(53), s(36), SPLIT_Z - 1, s(75), s(38), SPLIT_Z + 4, heartwood);

  // 4. Six Leaded Botanical Conservatory Windows (`glassPanes`) on West, East, and North Walls
  const glassRecords = [];
  for (const [wz0, wz1] of [[s(24), s(36)], [s(54), s(66)]]) {
    g.clearBox(A - 2, s(21), wz0, s(18), s(35), wz1);
    g.box(A - 1, s(19), wz0 - 2, s(17), s(20), wz1 + 2, limestoneTrim);
    g.box(A - 1, s(36), wz0 - 2, s(17), s(37), wz1 + 2, birchBark);
    g.box(A + 1, s(21), Math.floor((wz0 + wz1) / 2), A + 2, s(35), Math.floor((wz0 + wz1) / 2), paleBronze);
    glassRecords.push({ axis: 'x', x: A + 1.5, y: s(28.5), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: s(15) * VS });
  }
  for (const [wz0, wz1] of [[s(24), s(36)], [s(54), s(66)]]) {
    g.clearBox(s(110), s(21), wz0, B + 2, s(35), wz1);
    g.box(s(111), s(19), wz0 - 2, B + 1, s(20), wz1 + 2, limestoneTrim);
    g.box(s(111), s(36), wz0 - 2, B + 1, s(37), wz1 + 2, birchBark);
    g.box(B - 2, s(21), Math.floor((wz0 + wz1) / 2), B - 1, s(35), Math.floor((wz0 + wz1) / 2), paleBronze);
    glassRecords.push({ axis: 'x', x: B - 1.5, y: s(28.5), z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: s(15) * VS });
  }
  for (const [wx0, wx1] of [[s(26), s(38)], [s(90), s(102)]]) {
    g.clearBox(wx0, s(21), C - 2, wx1, s(35), s(20));
    g.box(wx0 - 2, s(19), C - 1, wx1 + 2, s(20), s(19), limestoneTrim);
    g.box(wx0 - 2, s(36), C - 1, wx1 + 2, s(37), s(19), birchBark);
    g.box(Math.floor((wx0 + wx1) / 2), s(21), C + 1, Math.floor((wx0 + wx1) / 2), s(35), C + 2, paleBronze);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: s(28.5), z: C + 1.5, w: (wx1 - wx0 + 1) * VS, h: s(15) * VS });
  }

  // 5. Birch Display Counters, Honey Jars, Dried Herbs & Bioluminescent Elixir Vials
  g.box(s(20), FLOOR_Y + 1, s(62), s(44), FLOOR_Y + s(10), s(72), birchBark);
  g.box(s(19), FLOOR_Y + s(11), s(61), s(45), FLOOR_Y + s(12), s(72), birchLight);
  g.box(s(24), FLOOR_Y + s(13), s(64), s(28), FLOOR_Y + s(14), s(68), paleBronze);
  g.box(s(25), FLOOR_Y + s(15), s(65), s(27), FLOOR_Y + s(17), s(67), 0x62f2b4, 'emissive_rune');
  g.box(s(31), FLOOR_Y + s(13), s(65), s(35), FLOOR_Y + s(17), s(69), honeyGlaze);
  g.box(s(38), FLOOR_Y + s(13), s(65), s(42), FLOOR_Y + s(15), s(69), ivyBright);
  g.box(s(31), s(38), s(65), s(33), PLATE_Y, s(67), heartwood);

  g.box(s(84), FLOOR_Y + 1, s(62), s(108), FLOOR_Y + s(10), s(72), birchBark);
  g.box(s(83), FLOOR_Y + s(11), s(61), s(109), FLOOR_Y + s(12), s(72), birchLight);
  g.box(s(99), FLOOR_Y + s(13), s(64), s(103), FLOOR_Y + s(14), s(68), paleBronze);
  g.box(s(100), FLOOR_Y + s(15), s(65), s(102), FLOOR_Y + s(17), s(67), 0x62f2b4, 'emissive_rune');
  g.box(s(87), FLOOR_Y + s(13), s(65), s(92), FLOOR_Y + s(16), s(70), limestoneTrim);
  g.box(s(89), FLOOR_Y + s(16), s(67), s(90), FLOOR_Y + s(18), s(68), heartwood);

  // Rear Apothecary Storage Room
  g.box(s(22), FLOOR_Y + 1, s(20), s(46), FLOOR_Y + s(24), s(26), heartwood);
  for (let hx = s(24); hx <= s(40); hx += s(6)) {
    for (let hy = FLOOR_Y + s(4); hy <= FLOOR_Y + s(18); hy += s(7)) {
      g.clearBox(hx, hy, s(22), hx + 5, hy + 5, s(26));
      g.box(hx + 1, hy, s(23), hx + 4, hy + 3, s(25), (hx + hy) % 2 === 0 ? honeyGlaze : ivyBright);
    }
  }
  g.box(s(82), FLOOR_Y + 1, s(20), s(106), FLOOR_Y + s(11), s(28), birchBark);
  g.box(s(81), FLOOR_Y + s(11), s(20), s(107), FLOOR_Y + s(12), s(28), birchLight);
  // Exterior Botanical Recipe Board
  g.box(s(40), FLOOR_Y + s(4), D_W, s(45), FLOOR_Y + s(14), D_W + 2, heartwood);
  g.box(s(41), FLOOR_Y + s(5), D_W + 2, s(44), FLOOR_Y + s(13), D_W + 2, birchLight);

  // 6. Swept Emerald-Tile & Moss-Shingled Canopy Roof (1-voxel fine steps for rich micro-voxel relief)
  g.box(A, PLATE_Y, C, B, PLATE_Y + 2, D_W, birchBark);
  for (let bx = s(16); bx <= s(112); bx += s(10)) {
    g.box(bx, PLATE_Y - 3, s(10), bx + 2, PLATE_Y + 1, s(82), heartwood);
  }
  const roofSteps = s(26); // 33 fine 1-voxel tiers
  for (let t = 0; t < roofSteps; t += 1) {
    const ry = PLATE_Y + 2 + t;
    const insetZ = Math.min(s(26), Math.round((t * s(26)) / roofSteps));
    const insetX = Math.min(s(14), Math.round((t * s(14)) / roofSteps));
    const x0 = s(8) + insetX;
    const x1 = s(120) - insetX;
    const z0 = s(10) + insetZ;
    const z1 = s(82) - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      const tileFn = t % 3 === 0 ? emeraldTile : (t % 3 === 1 ? leafTile : jadeRidge);
      g.box(x0, ry, z0, x1, ry, z1, tileFn);
    }
  }
  // Curved ridge beam & pale-bronze leaf finials
  g.box(s(22), s(76), s(44), s(106), s(78), s(48), jadeRidge);
  g.box(s(20), s(77), s(44), s(24), s(81), s(48), paleBronze);
  g.box(s(104), s(77), s(44), s(108), s(81), s(48), paleBronze);
  // Living ivy & fern garlands draped across roof slopes & sculpted eave dentils
  g.box(s(36), s(56), s(72), s(46), s(58), s(76), ivyBright);
  g.box(s(82), s(56), s(72), s(92), s(58), s(76), fernMoss);
  // Carved birch eave dentil brackets & hanging botanical vine festoons around all 4 eaves
  for (let ex = s(12); ex <= s(116); ex += 4) {
    g.box(ex, PLATE_Y - 1, s(10), ex + 1, PLATE_Y + 1, s(12), birchLight);
    g.box(ex, PLATE_Y - 1, s(80), ex + 1, PLATE_Y + 1, s(82), birchLight);
    if (ex % 8 === 0) {
      g.box(ex, PLATE_Y - 5, s(81), ex + 1, PLATE_Y - 2, s(82), ivyBright);
      g.set(ex, PLATE_Y - 6, s(82), whiteBlossom);
      g.box(ex, PLATE_Y - 4, s(10), ex + 1, PLATE_Y - 2, s(11), ivyDeep);
    }
  }
  for (let ez = s(14); ez <= s(78); ez += 4) {
    g.box(s(8), PLATE_Y - 1, ez, s(10), PLATE_Y + 1, ez + 1, birchLight);
    g.box(s(118), PLATE_Y - 1, ez, s(120), PLATE_Y + 1, ez + 1, birchLight);
    if (ez % 8 === 0) {
      g.box(s(9), PLATE_Y - 4, ez, s(10), PLATE_Y - 2, ez + 1, fernMoss);
      g.box(s(118), PLATE_Y - 4, ez, s(119), PLATE_Y - 2, ez + 1, fernMoss);
    }
  }
  // Carved rear-wall & side-wall climbing rose-blossom trellises
  for (let tx = s(22); tx <= s(106); tx += 8) {
    g.box(tx, s(18), C - 1, tx + 1, PLATE_Y - 4, C - 1, birchBark);
    if (tx % 16 === 6) {
      g.box(tx - 1, s(24), C - 2, tx + 2, s(30), C - 1, ivyDeep);
      g.box(tx, s(26), C - 2, tx + 1, s(28), C - 2, petalRose);
    }
  }

  // 7. Four Physically Anchored Blossom-Stamen Night Lanterns
  const lanternCoords = [
    [s(12), s(80)],
    [s(116), s(80)],
    [s(12), s(12)],
    [s(116), s(12)],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, s(47), lz, lx + 2, s(50), lz + 2, paleBronze);
    g.box(lx - 1, s(45), lz - 1, lx + 3, s(46), lz + 3, whiteBlossom);
    g.box(lx - 1, s(41), lz - 1, lx + 2, s(44), lz + 2, 0xffe484, 'emissive_glow');
    g.box(lx - 1, s(39), lz - 1, lx + 3, s(40), lz + 3, paleBronze);
  }

  // 8. Fixed Support Brackets for Kinetic Nodes & Linen Banners
  g.box(s(7), s(39), D_W, A, s(41), D_W + 2, heartwood);
  g.box(s(107), s(44), D_W, s(109), s(50), s(80), paleBronze);
  for (const bx of [s(22), s(42), s(86), s(102)]) {
    g.box(bx, s(45), D_W, bx + 2, s(48), s(82), birchBark);
  }

  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `herb_stall_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xdff2e4,
        opacity: 0.4,
      })
    )
  );

  // 4 Emerald & Ivory Botanical Linen Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'herb_banner_west_outer', x: 22.5 * 1.28, y: s(45), z: 82.2 * 1.28, w: 0.48, h: 1.02, tint: 0x2f683a, phase: 0.0 },
    { id: 'herb_banner_west_inner', x: 42.5 * 1.28, y: s(45), z: 82.2 * 1.28, w: 0.48, h: 1.02, tint: 0xe8e2d0, phase: 0.7 },
    { id: 'herb_banner_east_inner', x: 86.5 * 1.28, y: s(45), z: 82.2 * 1.28, w: 0.48, h: 1.02, tint: 0xe8e2d0, phase: 1.4 },
    { id: 'herb_banner_east_outer', x: 102.5 * 1.28, y: s(45), z: 82.2 * 1.28, w: 0.48, h: 1.02, tint: 0x2f683a, phase: 2.1 },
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

  // Strict v2 waterLayout inside the dry-carved herb-rinsing dew basin
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (scaled 1.28x for VS = 0.0625)
  const signGrid = new VoxelCraftGrid(13, 15, 5, { voxelSizeMeters: VS });
  signGrid.box(5, 13, 1, 7, 14, 3, paleBronze);
  signGrid.box(1, 3, 1, 11, 12, 3, birchLight);
  signGrid.box(3, 4, 0, 9, 11, 4, ivyBright);
  signGrid.box(5, 6, 0, 7, 8, 4, whiteBlossom);
  signGrid.box(4, 0, 1, 8, 2, 3, paleBronze);
  const signPivot = Object.freeze([toX(9.5 * 1.28), toY(s(27)), toZ(s(77))]);

  const rackGrid = new VoxelCraftGrid(15, 14, 15, { voxelSizeMeters: VS });
  rackGrid.box(6, 9, 6, 8, 13, 8, heartwood);
  rackGrid.box(1, 8, 1, 13, 9, 13, birchBark);
  rackGrid.clearBox(4, 8, 4, 10, 9, 10);
  for (const [hx, hz] of [[2, 2], [10, 2], [2, 10], [10, 10]]) {
    rackGrid.box(hx, 2, hz, hx + 2, 7, hz + 2, ivyBright);
    rackGrid.box(hx, 0, hz, hx + 2, 1, hz + 2, whiteBlossom);
  }
  const rackPivot = Object.freeze([toX(s(32)), toY(s(27)), toZ(s(66))]);

  const chimeGrid = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  chimeGrid.box(4, 11, 4, 5, 13, 5, paleBronze);
  chimeGrid.box(1, 9, 1, 8, 10, 8, birchLight);
  for (const [cx0, cz0, cy0] of [[1, 1, 0], [7, 1, 1], [1, 7, 2], [7, 7, 0]]) {
    chimeGrid.box(cx0, cy0, cz0, cx0 + 1, 8, cz0 + 1, paleBronze);
  }
  const chimePivot = Object.freeze([toX(s(108)), toY(s(33)), toZ(s(79))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: rackPivot }),
    Object.freeze({ ...kineticParts[2], pivot: chimePivot }),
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
  const rackNode = buildKineticSubNode(RACK_NODE, rackGrid, rackPivot, lodLevel);
  const chimeNode = buildKineticSubNode(CHIME_NODE, chimeGrid, chimePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    signNode,
    rackNode,
    chimeNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,6.625,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.9,"hz":3.1,"floorY":0,"ceiling":5.6312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
