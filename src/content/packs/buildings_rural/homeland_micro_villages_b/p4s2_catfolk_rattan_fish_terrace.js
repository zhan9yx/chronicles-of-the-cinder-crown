/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_catfolk_rattan_fish_terrace.js
 * Phase 4 S2 / Unified Variant B 0.0625m Architectural Upgrade for `pack_c7_homeland_micro_villages_b`:
 * `c7_homeb_catfolk_rattan_fish_terrace` (藤编晒鱼台 / Catfolk Rattan Fish-Drying Terrace).
 *
 * Catfolk riverside timber cottage and sun-drenched fish-drying stilt terrace (VS = 0.0625m, S = 1.28):
 * - Solid grounded river-cobble bed and stone-footed stilt piers from y = 0 (`groundOffsetY = 0`)
 *   framing two dry-carved water cavities driven by strict v2 `waterLayout` (2 pools + 1 bamboo
 *   chute pour flow, zero static baked water voxels): forecourt live-fish holding pool and
 *   shallow creek cove flowing beneath the east stilt terrace.
 * - West breathable white-rattan and warm-timber cottage (`catfolk_rattan_cottage_hall`) enhanced
 *   with ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) stepped corner piers, arched
 *   south portal, molded rattan wall bands, 6 turquoise-tinted conservatory windows (`glassPanes`),
 *   woven fish-curing shelves, terracotta mint planters, and warm fish-oil table lamp (`emissive_glow`).
 * - East cantilevered sun-drenched timber stilt terrace (`catfolk_sun_fish_terrace`) lined with
 *   woven rattan drying trays of silver and golden creek fish and a slatted bamboo sunshade.
 * - Hipped heavy-thatch cottage roof with teal cat-ear ridge finials, four physically anchored
 *   rattan fish-oil eave lanterns, 4 teal-and-ochre linen breeze banners (`clothParts`), and 3
 *   separable kinetic sub-meshes (`catfolk_dried_fish_garland`, `catfolk_fish_wood_sign`,
 *   `catfolk_hemp_scratch_tassel`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_catfolk_rattan_fish_terrace';

const VS = 0.0625; // 16 voxels/m (scaled x1.28 from 0.08m)
const W = 184; // 11.50m
const H = 124; // 7.75m
const D = 134; // 8.375m

const CX = 92;
const CZ = 67;
const FLOOR_Y = 10;
const PLATE_Y = 64;
const SPLIT_X = 108;

const GARLAND_NODE = 'catfolk_dried_fish_garland';
const SIGN_NODE = 'catfolk_fish_wood_sign';
const TASSEL_NODE = 'catfolk_hemp_scratch_tassel';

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
  a: 15,
  b: 172,
  c: 18,
  d: 100,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'catfolk_rattan_cottage_hall',
      name: '白藤格扇林溪木舍',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: SPLIT_X - 3, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 23, z1: 95 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'catfolk_sun_fish_terrace',
      name: '朝阳藤编晒鱼挑空露台',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 3, x1: 169, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 20, z1: 97 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_cottage_timber_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 44, x1: 82, y0: 0, y1: FLOOR_Y, z0: 100, z1: 115 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cottage_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(31 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 49, x1: 79, y0: FLOOR_Y + 1, y1: 50, z0: 95, z1: 102 }),
    }),
    Object.freeze({
      id: 'east_terrace_doorway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X - 3, x1: SPLIT_X + 3, y0: FLOOR_Y + 1, y1: 47, z0: 46, z1: 72 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_live_fish_pool',
      kind: 'live_fish_holding_pool',
      bedYMeters: r4(9 * VS),
      rimYMeters: r4(17 * VS),
      surfaceYMeters: r4(15 * VS),
      boundsVoxels: Object.freeze({ x0: 24, y0: 9, z0: 109, x1: 50, y1: 17, z1: 116 }),
    }),
    Object.freeze({
      id: 'terrace_shallow_creek_cove',
      kind: 'shallow_creek_cove',
      bedYMeters: r4(3 * VS),
      rimYMeters: r4(8 * VS),
      surfaceYMeters: r4(6 * VS),
      boundsVoxels: Object.freeze({ x0: 113, y0: 3, z0: 20, x1: 169, y1: 8, z1: 118 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_fish_sign_control',
    role: 'control',
    label: '轻触木雕跃鱼店招',
    approachLocal: Object.freeze({ position: staticPos(13, 3, 108) }),
    contactLocal: Object.freeze({ position: staticPos(13, 37, 101) }),
    exitLocal: Object.freeze({ position: staticPos(13, 3, 113) }),
  }),
  Object.freeze({
    id: 'sock_dried_fish_baskets',
    role: 'storage',
    label: '开启藤编鱼干贮藏格架',
    approachLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(54, FLOOR_Y + 15, 31) }),
    exitLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, 51) }),
  }),
  Object.freeze({
    id: 'sock_catch_tally_board',
    role: 'text',
    label: '查阅今日渔获晒制木牌',
    approachLocal: Object.freeze({ position: staticPos(90, FLOOR_Y, 110) }),
    contactLocal: Object.freeze({ position: staticPos(90, FLOOR_Y + 18, 101) }),
    exitLocal: Object.freeze({ position: staticPos(90, FLOOR_Y, 115) }),
  }),
  Object.freeze({
    id: 'sock_live_fish_pool',
    role: 'water',
    label: '查看活鱼蓄水石池',
    approachLocal: Object.freeze({ position: staticPos(37, 3, 124) }),
    contactLocal: Object.freeze({ position: staticPos(37, 14, 116) }),
    exitLocal: Object.freeze({ position: staticPos(37, 3, 127) }),
  }),
  Object.freeze({
    id: 'sock_fish_oil_lantern_switch',
    role: 'light',
    label: '拨亮檐下鱼油藤灯',
    approachLocal: Object.freeze({ position: staticPos(20, FLOOR_Y, 110) }),
    contactLocal: Object.freeze({ position: staticPos(15, FLOOR_Y + 20, 104) }),
    exitLocal: Object.freeze({ position: staticPos(20, FLOOR_Y, 115) }),
  }),
  Object.freeze({
    id: 'sock_rattan_tray_clue',
    role: 'clue',
    label: '翻检朝阳晒鱼藤匾',
    approachLocal: Object.freeze({ position: staticPos(138, FLOOR_Y, 82) }),
    contactLocal: Object.freeze({ position: staticPos(138, FLOOR_Y + 12, 69) }),
    exitLocal: Object.freeze({ position: staticPos(138, FLOOR_Y, 87) }),
  }),
  Object.freeze({
    id: 'sock_fish_garland_control',
    role: 'control',
    label: '拨动梁下溪鱼干挂串',
    approachLocal: Object.freeze({ position: staticPos(138, FLOOR_Y, 46) }),
    contactLocal: Object.freeze({ position: staticPos(138, 44, 44) }),
    exitLocal: Object.freeze({ position: staticPos(138, FLOOR_Y, 54) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'catfolk_sun_fish_terrace',
  variantId: 'p4s2_catfolk_rattan_fish_terrace',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GARLAND_NODE,
    node: GARLAND_NODE,
    label: '梁下溪鱼干挂串',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.45,
    phase: 0.0,
    pivot: staticVec3(138, 44, 44),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '木雕跃鱼店招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.6,
    pivot: staticVec3(12, 37, 101),
  }),
  Object.freeze({
    id: TASSEL_NODE,
    node: TASSEL_NODE,
    label: '麻绳铜铃猫抓吊穗',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.25,
    speed: 1.85,
    phase: 1.1,
    pivot: staticVec3(92, 44, 102),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_fish_sign_control',
      kind: 'control',
      socket: 'sock_fish_sign_control',
      node: SIGN_NODE,
      at: staticVec3(12, 37, 101),
    }),
    Object.freeze({
      id: 'port_dried_fish_baskets',
      kind: 'storage',
      socket: 'sock_dried_fish_baskets',
      at: staticVec3(54, FLOOR_Y + 15, 31),
      slots: 24,
      accepts: Object.freeze(['dried_fish', 'river_shrimp', 'catnip_mint', 'rattan_trays']),
    }),
    Object.freeze({
      id: 'port_catch_tally_board',
      kind: 'text',
      socket: 'sock_catch_tally_board',
      at: staticVec3(90, FLOOR_Y + 18, 101),
    }),
    Object.freeze({
      id: 'port_live_fish_pool',
      kind: 'water',
      socket: 'sock_live_fish_pool',
      at: staticVec3(37, 14, 113),
    }),
    Object.freeze({
      id: 'port_fish_oil_lantern_switch',
      kind: 'light',
      socket: 'sock_fish_oil_lantern_switch',
      at: staticVec3(15, FLOOR_Y + 20, 104),
    }),
    Object.freeze({
      id: 'port_rattan_tray_clue',
      kind: 'clue',
      socket: 'sock_rattan_tray_clue',
      at: staticVec3(138, FLOOR_Y + 12, 69),
    }),
    Object.freeze({
      id: 'port_fish_garland_control',
      kind: 'control',
      socket: 'sock_fish_garland_control',
      node: GARLAND_NODE,
      at: staticVec3(138, 44, 44),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '藤编晒鱼台',
  nameEn: 'Catfolk Rattan Fish-Drying Terrace',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  familyId: 'catfolk_sun_fish_terrace',
  variantId: 'p4s2_catfolk_rattan_fish_terrace',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(31 * VS),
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
    metalness: 0.2,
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
    id: "forecourt_live_fish_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 355,
    spillRimY: 1.0625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_live_fish_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.4063,
          y: 1.0625,
          z: 2.875,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
      Object.freeze({
        id: "forecourt_live_fish_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.4063,
          y: 1.2125,
          z: 2.8063,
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
  Object.freeze({
    id: "terrace_shallow_creek_cove",
    closedShell: true,
    initialMass: 0,
    capacityL: 6699,
    spillRimY: 0.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "terrace_shallow_creek_cove_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0938,
          y: 0.5,
          z: 0.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.4,
      }),
      Object.freeze({
        id: "terrace_shallow_creek_cove_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0938,
          y: 0.65,
          z: -2.7563,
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
    id: "forecourt_live_fish_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.4063,
      y: 1.3125,
      z: 2.875,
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
  const isLod1 = lodLevel >= 1;

  // VoxelV3SurfaceCraft procedural Catfolk riverside rattan palette (19 distinct surfaces)
  const riverCobble = paint('ashlar', 0x626966);
  const stoneBank = paint('ashlar', 0x82877e);
  const stoneTrim = paint('ashlar', 0x9aa096);
  const mossPlinth = paint('plaster', 0x4f7848);
  const creamPlaster = paint('plaster', 0xe6dbc4);
  const timberDark = paint('timber', 0x5c3c24);
  const timberWarm = paint('timber', 0x8f623c);
  const rattanPale = paint('timber', 0xd8ba82);
  const rattanHoney = paint('timber', 0xc6a168);
  const bambooGreen = paint('timber', 0x6f874e);
  const thatchGold = paint('thatch', 0xc49c58);
  const thatchMid = paint('thatch', 0xaa8346);
  const thatchDeep = paint('thatch', 0x916e38);
  const tealGlaze = paint('tile', 0x357874);
  const terracottaPot = paint('glaze', 0xb85e3c);
  const fishSilver = paint('scale', 0xaec6d4);
  const fishAmber = paint('scale', 0xdca248);
  const warmBronze = paint('metal', 0xb88f44);
  const mintLeaf = paint('silk', 0x4c945c);

  // 1. Grounded River-Cobble Bed, West Stone Plinth & Dry-Carved East Creek Cove (`y = 0..10`)
  g.box(5, 0, 5, W - 6, 2, D - 6, riverCobble);
  g.box(5, 3, 5, 110, 6, D - 6, stoneBank);
  g.box(10, 3, 13, 110, 6, 105, mossPlinth);
  g.box(13, 7, 15, 109, FLOOR_Y, 102, timberWarm);
  // East shallow creek cove outer retaining sills (dry hollow inside x = 113..169, z = 20..118)
  g.box(110, 3, 5, W - 6, 8, 19, stoneBank);
  g.box(110, 3, 119, W - 6, 8, D - 6, stoneBank);
  g.box(170, 3, 5, W - 6, 8, D - 6, stoneBank);
  // Solid river-stone stilt footings & timber pilings standing in the shallow cove
  for (const sx of [118, 143, 166]) {
    for (const sz of [20, 59, 95]) {
      g.box(sx - 3, 3, sz - 3, sx + 3, 6, sz + 3, stoneBank);
      g.box(sx - 1, 6, sz - 1, sx + 1, FLOOR_Y, sz + 1, timberDark);
    }
  }
  // Stepped timber front entry stairs to West Cottage (`x = 44..82, z = 102..115`)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(44 - s, 3, 103 + s * 3, 82 + s, sy, 106 + s * 3, s === 0 ? rattanPale : timberWarm);
  }

  // 2. Forecourt Dry-Carved Stone Live-Fish Holding Pool (`x = 20..54, z = 105..120, y = 3..17`)
  g.box(20, 3, 105, 54, 17, 120, stoneBank);
  g.box(19, 15, 104, 55, 17, 121, mossPlinth);
  g.clearBox(24, 9, 109, 50, 17, 116);
  g.box(35, 3, 101, 40, 23, 105, timberDark);
  g.box(36, 18, 104, 38, 20, 110, bambooGreen);

  // 3. West Breathable White-Rattan & Warm-Timber Creek Cottage (`x = 15..108, z = 18..100, y = 11..64`)
  g.box(15, FLOOR_Y + 1, 18, SPLIT_X, 24, 22, timberWarm);
  g.box(15, 25, 18, SPLIT_X, PLATE_Y - 3, 22, creamPlaster);
  g.box(15, FLOOR_Y + 1, 18, 19, 24, 100, timberWarm);
  g.box(15, 25, 18, 19, PLATE_Y - 3, 100, creamPlaster);
  g.box(15, FLOOR_Y + 1, 96, SPLIT_X, 24, 100, timberWarm);
  g.box(15, 25, 96, SPLIT_X, PLATE_Y - 3, 100, rattanPale);
  g.box(SPLIT_X - 4, FLOOR_Y + 1, 18, SPLIT_X, 24, 100, timberWarm);
  g.box(SPLIT_X - 4, 25, 18, SPLIT_X, PLATE_Y - 3, 100, rattanPale);

  // Heavy Timber Corner Columns & Perimeter Wall Plate
  for (const px of [15, 45, 79, SPLIT_X - 4]) {
    g.box(px, FLOOR_Y + 1, 96, px + 4, PLATE_Y, 100, timberDark);
    g.box(px, FLOOR_Y + 1, 18, px + 4, PLATE_Y, 22, timberDark);
  }
  for (const pz of [18, 56, 96]) {
    g.box(15, FLOOR_Y + 1, pz, 19, PLATE_Y, pz + 4, timberDark);
    g.box(SPLIT_X - 4, FLOOR_Y + 1, pz, SPLIT_X, PLATE_Y, pz + 4, timberDark);
  }
  g.box(15, PLATE_Y - 3, 18, SPLIT_X, PLATE_Y, 22, timberDark);
  g.box(15, PLATE_Y - 3, 96, SPLIT_X, PLATE_Y, 100, timberDark);
  g.box(15, PLATE_Y - 3, 18, 19, PLATE_Y, 100, timberDark);
  g.box(SPLIT_X - 4, PLATE_Y - 3, 18, SPLIT_X, PLATE_Y, 100, timberDark);

  // Carve South Cottage Arched Portal (`x = 50..78, y = 11..49`) + ArchitecturalRelief archRing & steppedPier
  g.clearBox(50, FLOOR_Y + 1, 95, 78, 49, 101);
  const frontStamp = wallFrame(g, 'front', 100);
  archRing(frontStamp, {
    center: 64,
    spring: 35,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: rattanPale,
    joint: timberDark,
    key: tealGlaze,
  });
  if (!isLod1) {
    const rearStamp = wallFrame(g, 'rear', 18);
    const westStamp = wallFrame(g, 'left', 15);
    steppedPier(frontStamp, { center: 19, base: FLOOR_Y + 1, spring: 26, half: 2, stone: stoneBank, trim: stoneTrim });
    steppedPier(frontStamp, { center: SPLIT_X - 4, base: FLOOR_Y + 1, spring: 26, half: 2, stone: stoneBank, trim: stoneTrim });
    steppedPier(rearStamp, { center: 19, base: FLOOR_Y + 1, spring: 26, half: 2, stone: stoneBank, trim: stoneTrim });
    steppedPier(rearStamp, { center: SPLIT_X - 4, base: FLOOR_Y + 1, spring: 26, half: 2, stone: stoneBank, trim: stoneTrim });
    frontStamp(20, 24, 0, SPLIT_X - 4, 25, 2, rattanHoney);
    rearStamp(20, 24, 0, SPLIT_X - 4, 25, 2, rattanHoney);
    westStamp(22, 24, 0, 96, 25, 2, rattanHoney);
    frontStamp(20, PLATE_Y - 5, 0, SPLIT_X - 4, PLATE_Y - 4, 2, rattanHoney);
    rearStamp(20, PLATE_Y - 5, 0, SPLIT_X - 4, PLATE_Y - 4, 2, rattanHoney);
    westStamp(22, PLATE_Y - 5, 0, 96, PLATE_Y - 4, 2, rattanHoney);
    for (let u = 22; u <= SPLIT_X - 6; u += 8) {
      if (u < 48 || u > 80) {
        frontStamp(u, FLOOR_Y + 2, 0, u + 1, 23, 1, rattanHoney);
        frontStamp(u, 50, 0, u + 1, PLATE_Y - 6, 1, rattanHoney);
      }
      rearStamp(u, FLOOR_Y + 2, 0, u + 1, 23, 1, rattanHoney);
      rearStamp(u, 50, 0, u + 1, PLATE_Y - 6, 1, rattanHoney);
    }
    for (let v = 26; v <= 92; v += 8) {
      westStamp(v, FLOOR_Y + 2, 0, v + 1, 23, 1, rattanHoney);
      westStamp(v, 50, 0, v + 1, PLATE_Y - 6, 1, rattanHoney);
    }
  }
  // Carve East Doorway opening onto the Sun-Drenched Fish-Drying Terrace (`z = 46..72, y = 11..46`)
  g.clearBox(SPLIT_X - 5, FLOOR_Y + 1, 46, SPLIT_X + 1, 46, 72);
  g.box(SPLIT_X - 4, 47, 45, SPLIT_X, 50, 73, timberDark);

  // Six Turquoise-Tinted Rattan Conservatory Windows (`glassPanes`) on West, North & South Walls
  const glassRecords = [];
  for (const [wx0, wx1] of [[23, 38], [86, 100]]) {
    g.clearBox(wx0, 29, 95, wx1, 46, 101);
    g.box(wx0 - 1, 27, 96, wx1 + 1, 28, 101, rattanPale);
    g.box(wx0 - 1, 47, 96, wx1 + 1, 49, 101, timberDark);
    if (!isLod1) {
      g.box(Math.floor((wx0 + wx1) / 2), 29, 97, Math.floor((wx0 + wx1) / 2), 46, 98, bambooGreen);
    }
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 38, z: 98.5, w: (wx1 - wx0 + 1) * VS, h: 18 * VS });
  }
  for (const [wz0, wz1] of [[31, 46], [69, 84]]) {
    g.clearBox(14, 29, wz0, 20, 46, wz1);
    g.box(15, 27, wz0 - 1, 20, 28, wz1 + 1, rattanPale);
    g.box(15, 47, wz0 - 1, 20, 49, wz1 + 1, timberDark);
    if (!isLod1) {
      g.box(16, 29, Math.floor((wz0 + wz1) / 2), 18, 46, Math.floor((wz0 + wz1) / 2), bambooGreen);
    }
    glassRecords.push({ axis: 'x', x: 17.5, y: 38, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 18 * VS });
  }
  for (const [wx0, wx1] of [[28, 44], [69, 84]]) {
    g.clearBox(wx0, 29, 17, wx1, 46, 23);
    g.box(wx0 - 1, 27, 17, wx1 + 1, 28, 22, rattanPale);
    g.box(wx0 - 1, 47, 17, wx1 + 1, 49, 22, timberDark);
    if (!isLod1) {
      g.box(Math.floor((wx0 + wx1) / 2), 29, 19, Math.floor((wx0 + wx1) / 2), 46, 20, bambooGreen);
    }
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 38, z: 20, w: (wx1 - wx0 + 1) * VS, h: 18 * VS });
  }

  // Cottage Interior Furnishings: Woven Rattan Fish-Curing Shelves, Table Lamp & Tally Board
  g.box(31, FLOOR_Y + 1, 23, 77, FLOOR_Y + 31, 31, timberDark);
  for (let rx = 33; rx <= 69; rx += 9) {
    for (let ry = FLOOR_Y + 5; ry <= FLOOR_Y + 23; ry += 9) {
      g.clearBox(rx, ry, 26, rx + 6, ry + 5, 31);
      g.box(rx + 1, ry, 27, rx + 5, ry + 3, 29, (rx + ry) % 2 === 0 ? fishSilver : fishAmber);
    }
  }
  g.box(23, FLOOR_Y + 1, 59, 38, FLOOR_Y + 13, 84, timberWarm);
  g.box(22, FLOOR_Y + 14, 58, 40, FLOOR_Y + 15, 86, rattanPale);
  g.box(28, FLOOR_Y + 16, 69, 33, FLOOR_Y + 18, 74, warmBronze);
  g.box(29, FLOOR_Y + 19, 70, 32, FLOOR_Y + 22, 73, 0xffd27a, 'emissive_glow');
  g.box(84, FLOOR_Y + 5, 100, 97, FLOOR_Y + 17, 101, timberDark);
  g.box(86, FLOOR_Y + 6, 101, 96, FLOOR_Y + 15, 101, rattanPale);

  // 4. East Sun-Drenched Cantilevered Fish-Drying Stilt Terrace (`x = 108..172, z = 18..100`)
  g.box(SPLIT_X, FLOOR_Y - 1, 18, 172, FLOOR_Y, 100, timberWarm);
  for (let rx = 110; rx <= 169; rx += 5) {
    g.box(rx, FLOOR_Y + 1, 18, rx + 1, FLOOR_Y + 10, 19, rattanPale);
    g.box(rx, FLOOR_Y + 1, 99, rx + 1, FLOOR_Y + 10, 100, rattanPale);
  }
  for (let rz = 20; rz <= 97; rz += 5) {
    g.box(170, FLOOR_Y + 1, rz, 172, FLOOR_Y + 10, rz + 1, rattanPale);
  }
  g.box(SPLIT_X, FLOOR_Y + 10, 18, 172, FLOOR_Y + 12, 19, timberDark);
  g.box(SPLIT_X, FLOOR_Y + 10, 99, 172, FLOOR_Y + 12, 100, timberDark);
  g.box(170, FLOOR_Y + 10, 18, 172, FLOOR_Y + 12, 100, timberDark);

  // Four Terrace Timber Pergola Corner Posts & Overhead Bamboo Drying Trellis
  for (const px of [138, 168]) {
    for (const pz of [18, 59, 96]) {
      g.box(px, FLOOR_Y + 1, pz, px + 3, PLATE_Y - 5, pz + 3, timberDark);
    }
  }
  g.box(SPLIT_X, PLATE_Y - 8, 18, 170, PLATE_Y - 5, 20, timberDark);
  g.box(SPLIT_X, PLATE_Y - 8, 59, 170, PLATE_Y - 5, 61, timberDark);
  g.box(SPLIT_X, PLATE_Y - 8, 96, 170, PLATE_Y - 5, 99, timberDark);
  g.box(168, PLATE_Y - 8, 18, 170, PLATE_Y - 5, 99, timberDark);
  for (let bx = 113; bx <= 166; bx += 7) {
    g.box(bx, PLATE_Y - 5, 18, bx + 1, PLATE_Y - 4, 61, bambooGreen);
  }
  if (!isLod1) {
    for (let bz = 24; bz <= 56; bz += 8) {
      g.box(SPLIT_X + 2, PLATE_Y - 4, bz, 168, PLATE_Y - 4, bz + 1, rattanHoney);
    }
  }
  g.box(137, PLATE_Y - 9, 42, 140, PLATE_Y - 5, 45, timberDark);

  // Three Woven Rattan Fish-Drying Trestles & Trays (`晒鱼匾`)
  for (const [tx0, tz0] of [[118, 67], [146, 67], [146, 31]]) {
    g.box(tx0 + 1, FLOOR_Y + 1, tz0 + 1, tx0 + 3, FLOOR_Y + 8, tz0 + 3, timberDark);
    g.box(tx0 + 14, FLOOR_Y + 1, tz0 + 1, tx0 + 15, FLOOR_Y + 8, tz0 + 3, timberDark);
    g.box(tx0 + 1, FLOOR_Y + 1, tz0 + 14, tx0 + 3, FLOOR_Y + 8, tz0 + 15, timberDark);
    g.box(tx0 + 14, FLOOR_Y + 1, tz0 + 14, tx0 + 15, FLOOR_Y + 8, tz0 + 15, timberDark);
    g.box(tx0, FLOOR_Y + 9, tz0, tx0 + 17, FLOOR_Y + 10, tz0 + 17, rattanPale);
    g.box(tx0 + 3, FLOOR_Y + 11, tz0 + 3, tx0 + 14, FLOOR_Y + 11, tz0 + 5, fishSilver);
    g.box(tx0 + 3, FLOOR_Y + 11, tz0 + 8, tx0 + 14, FLOOR_Y + 11, tz0 + 10, fishAmber);
    g.box(tx0 + 3, FLOOR_Y + 11, tz0 + 13, tx0 + 14, FLOOR_Y + 11, tz0 + 14, fishSilver);
  }
  for (const [mx, mz] of [[118, 28], [118, 87]]) {
    g.box(mx, FLOOR_Y + 1, mz, mx + 6, FLOOR_Y + 6, mz + 6, terracottaPot);
    g.box(mx + 1, FLOOR_Y + 7, mz + 1, mx + 5, FLOOR_Y + 12, mz + 5, mintLeaf);
  }

  // 5. Hipped Heavy-Thatch Cottage Roof with Teal Cat-Ear Ridge Finials (`y = 64..106`)
  g.box(15, PLATE_Y, 18, SPLIT_X, PLATE_Y + 2, 100, timberDark);
  for (let bx = 18; bx <= 105; bx += 14) {
    g.box(bx, PLATE_Y - 3, 13, bx + 2, PLATE_Y + 1, 105, timberWarm);
  }
  if (!isLod1) {
    for (let bx = 14; bx <= 108; bx += 6) {
      g.box(bx, PLATE_Y + 1, 11, bx + 1, PLATE_Y + 2, 16, timberDark);
      g.box(bx, PLATE_Y + 1, 102, bx + 1, PLATE_Y + 2, 107, timberDark);
    }
    for (let bz = 16; bz <= 102; bz += 6) {
      g.box(9, PLATE_Y + 1, bz, 14, PLATE_Y + 2, bz + 1, timberDark);
      g.box(109, PLATE_Y + 1, bz, 114, PLATE_Y + 2, bz + 1, timberDark);
    }
    for (let rx = 34; rx <= 88; rx += 6) {
      g.box(rx, 101, 57, rx + 2, 102, 60, rattanHoney);
    }
  }
  for (let t = 0; t < 17; t += 1) {
    const ry = PLATE_Y + 3 + t * 2;
    const insetZ = Math.min(34, t * 2);
    const insetX = Math.min(24, Math.floor(t * 1.4));
    const x0 = 8 + insetX;
    const x1 = 115 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 108 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      const thCol = t % 3 === 0 ? thatchGold : (t % 3 === 1 ? thatchMid : thatchDeep);
      g.box(x0, ry, z0, x1, ry + 1, z1, thCol);
    }
  }
  g.box(28, 99, 56, 95, 101, 61, timberDark);
  g.box(27, 101, 56, 32, 106, 61, tealGlaze);
  g.box(91, 101, 56, 96, 106, 61, tealGlaze);

  // 6. Four Physically Anchored Rattan Fish-Oil Eave Lanterns
  const lanternCoords = [
    [15, 104, 67],
    [108, 104, 67],
    [15, 14, 67],
    [168, 96, 59],
  ];
  for (const [lx, lz, topY] of lanternCoords) {
    g.box(lx, topY - 4, lz, lx + 1, topY, lz + 1, warmBronze);
    g.box(lx - 1, topY - 6, lz - 1, lx + 2, topY - 5, lz + 2, rattanPale);
    g.box(lx - 1, topY - 11, lz - 1, lx + 1, topY - 7, lz + 1, 0xffd27a, 'emissive_glow');
    g.box(lx - 1, topY - 14, lz - 1, lx + 2, topY - 12, lz + 2, warmBronze);
  }

  // 7. Fixed Support Brackets for Kinetic Nodes & Linen Breeze Banners (`clothParts`)
  g.box(9, 52, 100, 18, 55, 102, timberDark);
  g.box(91, 59, 100, 93, 64, 104, timberDark);
  for (const bx of [28, 84, 125, 156]) {
    const by = bx < 108 ? 60 : 56;
    g.box(bx, by, 97, bx + 1, by + 4, 105, bambooGreen);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `catfolk_cottage_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0x9fd6cf,
        opacity: 0.4,
      })
    )
  );

  // 4 Teal & Sun-Ochre Woven Linen Breeze Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'catfolk_banner_west', x: 28.5, y: 60, z: 105.2, w: 0.46, h: 0.96, tint: 0x357874, phase: 0.0 },
    { id: 'catfolk_banner_door', x: 84.5, y: 60, z: 105.2, w: 0.46, h: 0.96, tint: 0xdca248, phase: 0.7 },
    { id: 'catfolk_banner_terrace_w', x: 125.5, y: 56, z: 105.2, w: 0.46, h: 0.96, tint: 0x357874, phase: 1.4 },
    { id: 'catfolk_banner_terrace_e', x: 156.5, y: 56, z: 105.2, w: 0.46, h: 0.96, tint: 0xdca248, phase: 2.1 },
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

  // Strict v2 waterLayout: 2 pools + 1 bamboo spout pour
  

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (scaled x1.28, `localMinY === 0`, zero double-offset)
  const garlandGrid = new VoxelCraftGrid(18, 13, 5, { voxelSizeMeters: VS });
  garlandGrid.box(1, 10, 1, 16, 12, 3, bambooGreen);
  garlandGrid.box(3, 3, 1, 5, 9, 3, fishSilver);
  garlandGrid.box(8, 1, 1, 10, 9, 3, fishAmber);
  garlandGrid.box(13, 3, 1, 15, 9, 3, fishSilver);
  garlandGrid.box(8, 0, 1, 9, 1, 3, fishAmber);
  const garlandPivot = Object.freeze([toX(138), toY(44), toZ(44)]);

  const signGrid = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  signGrid.box(5, 11, 1, 7, 13, 3, warmBronze);
  signGrid.box(1, 1, 1, 11, 10, 3, timberDark);
  signGrid.box(3, 3, 0, 9, 9, 4, tealGlaze);
  signGrid.box(4, 5, 0, 8, 6, 4, fishSilver);
  const signPivot = Object.freeze([toX(12), toY(38), toZ(101)]);

  const tasselGrid = new VoxelCraftGrid(8, 15, 8, { voxelSizeMeters: VS });
  tasselGrid.box(3, 5, 3, 4, 14, 4, rattanPale);
  tasselGrid.box(1, 3, 1, 6, 5, 6, warmBronze);
  tasselGrid.box(3, 0, 3, 4, 2, 4, terracottaPot);
  const tasselPivot = Object.freeze([toX(92), toY(44), toZ(102)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: garlandPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: tasselPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.18,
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

  const garlandNode = buildKineticSubNode(GARLAND_NODE, garlandGrid, garlandPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const tasselNode = buildKineticSubNode(TASSEL_NODE, tasselGrid, tasselPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    garlandNode,
    signNode,
    tasselNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,6.75,7.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.15,"floorY":0,"ceiling":5.7375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
