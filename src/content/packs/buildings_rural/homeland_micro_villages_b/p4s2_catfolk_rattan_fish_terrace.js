/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_catfolk_rattan_fish_terrace.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c7_homeland_micro_villages_b`:
 * `c7_homeb_catfolk_rattan_fish_terrace` (藤编晒鱼台 / Catfolk Rattan Fish-Drying Terrace).
 *
 * Catfolk riverside timber cottage and sun-drenched fish-drying stilt terrace:
 * - Solid grounded river-cobble bed and stone-footed stilt piers from y = 0 (`groundOffsetY = 0`)
 *   framing two dry-carved water cavities driven by strict v2 `waterLayout` (2 pools + 1 bamboo
 *   chute pour flow, zero static baked water voxels): a forecourt live-fish holding pool and the
 *   shallow creek cove flowing beneath the east stilt terrace.
 * - West breathable white-rattan and warm-timber cottage (`catfolk_rattan_cottage_hall`) with
 *   wide arched south entrance, 6 turquoise-tinted conservatory windows (`glassPanes`), woven
 *   fish-curing shelves, terracotta mint planters, and a warm fish-oil table lamp (`emissive_glow`).
 * - East cantilevered sun-drenched timber stilt terrace (`catfolk_sun_fish_terrace`) lined with
 *   woven rattan drying trays of silver and golden creek fish and a slatted bamboo sunshade.
 * - Hipped heavy-thatch cottage roof with teal cat-ear ridge finials, four physically anchored
 *   rattan fish-oil eave lanterns (`emissive_glow` 3x4x3), 4 teal-and-ochre linen breeze banners
 *   (`clothParts`), and 3 separable kinetic sub-meshes (`localMinY === 0`, zero double-offset):
 *   hanging dried creek-fish garland, carved wooden leaping-fish signboard, and hemp bell tassel.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_catfolk_rattan_fish_terrace';

const VS = 0.08; // 12.5 voxels/m
const W = 144; // 11.52m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 72;
const CZ = 52;
const FLOOR_Y = 8;
const PLATE_Y = 50;
const SPLIT_X = 84;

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
  a: 12,
  b: 134,
  c: 14,
  d: 78,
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
      boundsVoxels: Object.freeze({ x0: 16, x1: SPLIT_X - 2, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 18, z1: 74 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'catfolk_sun_fish_terrace',
      name: '朝阳藤编晒鱼挑空露台',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 2, x1: 132, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 16, z1: 76 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_cottage_timber_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 34, x1: 64, y0: 0, y1: FLOOR_Y, z0: 78, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cottage_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 38, x1: 61, y0: FLOOR_Y + 1, y1: 39, z0: 74, z1: 80 }),
    }),
    Object.freeze({
      id: 'east_terrace_doorway',
      face: 'interior',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X - 2, x1: SPLIT_X + 2, y0: FLOOR_Y + 1, y1: 37, z0: 36, z1: 56 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_live_fish_pool',
      kind: 'live_fish_holding_pool',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(13 * VS),
      surfaceYMeters: r4(11.8 * VS),
      boundsVoxels: Object.freeze({ x0: 19, y0: 7, z0: 85, x1: 39, y1: 13, z1: 91 }),
    }),
    Object.freeze({
      id: 'terrace_shallow_creek_cove',
      kind: 'shallow_creek_cove',
      bedYMeters: r4(2 * VS),
      rimYMeters: r4(6 * VS),
      surfaceYMeters: r4(4.8 * VS),
      boundsVoxels: Object.freeze({ x0: 88, y0: 2, z0: 16, x1: 132, y1: 6, z1: 92 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_fish_sign_control',
    role: 'control',
    label: '轻触木雕跃鱼店招',
    approachLocal: Object.freeze({ position: staticPos(10, 2, 84) }),
    contactLocal: Object.freeze({ position: staticPos(10, 29, 79) }),
    exitLocal: Object.freeze({ position: staticPos(10, 2, 88) }),
  }),
  Object.freeze({
    id: 'sock_dried_fish_baskets',
    role: 'storage',
    label: '开启藤编鱼干贮藏格架',
    approachLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(42, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(42, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_catch_tally_board',
    role: 'text',
    label: '查阅今日渔获晒制木牌',
    approachLocal: Object.freeze({ position: staticPos(70, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(70, FLOOR_Y + 14, 79) }),
    exitLocal: Object.freeze({ position: staticPos(70, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_live_fish_pool',
    role: 'water',
    label: '查看活鱼蓄水石池',
    approachLocal: Object.freeze({ position: staticPos(29, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(29, 11, 91) }),
    exitLocal: Object.freeze({ position: staticPos(29, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_fish_oil_lantern_switch',
    role: 'light',
    label: '拨亮檐下鱼油藤灯',
    approachLocal: Object.freeze({ position: staticPos(16, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(12, FLOOR_Y + 16, 81) }),
    exitLocal: Object.freeze({ position: staticPos(16, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_rattan_tray_clue',
    role: 'clue',
    label: '翻检朝阳晒鱼藤匾',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 64) }),
    contactLocal: Object.freeze({ position: staticPos(108, FLOOR_Y + 9, 54) }),
    exitLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 68) }),
  }),
  Object.freeze({
    id: 'sock_fish_garland_control',
    role: 'control',
    label: '拨动梁下溪鱼干挂串',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(108, 34, 34) }),
    exitLocal: Object.freeze({ position: staticPos(108, FLOOR_Y, 42) }),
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
    pivot: staticVec3(108, 34, 34),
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
    pivot: staticVec3(9.5, 29, 79),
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
    pivot: staticVec3(72, 34, 80),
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
      at: staticVec3(9.5, 29, 79),
    }),
    Object.freeze({
      id: 'port_dried_fish_baskets',
      kind: 'storage',
      socket: 'sock_dried_fish_baskets',
      at: staticVec3(42, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['dried_fish', 'river_shrimp', 'catnip_mint', 'rattan_trays']),
    }),
    Object.freeze({
      id: 'port_catch_tally_board',
      kind: 'text',
      socket: 'sock_catch_tally_board',
      at: staticVec3(70, FLOOR_Y + 14, 79),
    }),
    Object.freeze({
      id: 'port_live_fish_pool',
      kind: 'water',
      socket: 'sock_live_fish_pool',
      at: staticVec3(29, 11, 88),
    }),
    Object.freeze({
      id: 'port_fish_oil_lantern_switch',
      kind: 'light',
      socket: 'sock_fish_oil_lantern_switch',
      at: staticVec3(12, FLOOR_Y + 16, 81),
    }),
    Object.freeze({
      id: 'port_rattan_tray_clue',
      kind: 'clue',
      socket: 'sock_rattan_tray_clue',
      at: staticVec3(108, FLOOR_Y + 9, 54),
    }),
    Object.freeze({
      id: 'port_fish_garland_control',
      kind: 'control',
      socket: 'sock_fish_garland_control',
      node: GARLAND_NODE,
      at: staticVec3(108, 34, 34),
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
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(24 * VS),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural Catfolk riverside rattan palette (16 distinct surfaces)
  const riverCobble = paint('ashlar', 0x626966);
  const stoneBank = paint('ashlar', 0x82877e);
  const mossPlinth = paint('plaster', 0x4f7848);
  const creamPlaster = paint('plaster', 0xe6dbc4);
  const timberDark = paint('timber', 0x5c3c24);
  const timberWarm = paint('timber', 0x8f623c);
  const rattanPale = paint('timber', 0xd8ba82);
  const bambooGreen = paint('timber', 0x6f874e);
  const thatchGold = paint('thatch', 0xc49c58);
  const thatchDeep = paint('thatch', 0x916e38);
  const tealGlaze = paint('tile', 0x357874);
  const terracottaPot = paint('glaze', 0xb85e3c);
  const fishSilver = paint('scale', 0xaec6d4);
  const fishAmber = paint('scale', 0xdca248);
  const warmBronze = paint('metal', 0xb88f44);
  const mintLeaf = paint('silk', 0x4c945c);

  // 1. Grounded River-Cobble Bed, West Stone Plinth & Dry-Carved East Creek Cove (`y = 0..8`)
  g.box(4, 0, 4, W - 5, 1, D - 5, riverCobble);
  // West cottage solid mossy river-stone foundation (`x = 4..86, z = 4..99`)
  g.box(4, 2, 4, 86, 5, D - 5, stoneBank);
  g.box(8, 2, 10, 86, 5, 82, mossPlinth);
  g.box(10, 6, 12, 85, FLOOR_Y, 80, timberWarm);
  // East shallow creek cove outer retaining sills (`x = 86..138, z = 4..99`, dry hollow inside `x = 88..132, z = 16..92`)
  g.box(86, 2, 4, W - 5, 6, 15, stoneBank);
  g.box(86, 2, 93, W - 5, 6, D - 5, stoneBank);
  g.box(133, 2, 4, W - 5, 6, D - 5, stoneBank);
  // Solid river-stone stilt footings & timber pilings standing in the shallow cove (`y = 2..8`)
  for (const sx of [92, 112, 130]) {
    for (const sz of [16, 46, 74]) {
      g.box(sx - 2, 2, sz - 2, sx + 2, 5, sz + 2, stoneBank);
      g.box(sx - 1, 5, sz - 1, sx + 1, FLOOR_Y, sz + 1, timberDark);
    }
  }
  // Stepped timber front entry stairs to West Cottage (`x = 34..64, z = 80..90`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(34 - s, 2, 81 + s * 3, 64 + s, sy, 83 + s * 3, s === 0 ? rattanPale : timberWarm);
  }

  // 2. Forecourt Dry-Carved Stone Live-Fish Holding Pool (`x = 16..42, z = 82..94, y = 2..13`)
  g.box(16, 2, 82, 42, 13, 94, stoneBank);
  g.box(15, 12, 81, 43, 13, 95, mossPlinth);
  // Genuine hollow dry-stone cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(19, 7, 85, 39, 13, 91);
  // Bamboo gravity water chute feeding the live-fish pool
  g.box(27, 2, 79, 31, 18, 82, timberDark);
  g.box(28, 14, 81, 30, 16, 86, bambooGreen);

  // 3. West Breathable White-Rattan & Warm-Timber Creek Cottage (`x = 12..84, z = 14..78, y = 9..50`)
  // North Rear Wall (`z = 14..17`)
  g.box(12, FLOOR_Y + 1, 14, SPLIT_X, 19, 17, timberWarm);
  g.box(12, 20, 14, SPLIT_X, PLATE_Y - 2, 17, creamPlaster);
  // West Wall (`x = 12..15`)
  g.box(12, FLOOR_Y + 1, 14, 15, 19, 78, timberWarm);
  g.box(12, 20, 14, 15, PLATE_Y - 2, 78, creamPlaster);
  // South Front Wall (`z = 75..78`)
  g.box(12, FLOOR_Y + 1, 75, SPLIT_X, 19, 78, timberWarm);
  g.box(12, 20, 75, SPLIT_X, PLATE_Y - 2, 78, rattanPale);
  // East Terrace Wall (`x = 81..84`)
  g.box(SPLIT_X - 3, FLOOR_Y + 1, 14, SPLIT_X, 19, 78, timberWarm);
  g.box(SPLIT_X - 3, 20, 14, SPLIT_X, PLATE_Y - 2, 78, rattanPale);

  // Heavy Timber Corner Columns & Perimeter Wall Plate
  for (const px of [12, 35, 62, SPLIT_X - 3]) {
    g.box(px, FLOOR_Y + 1, 75, px + 3, PLATE_Y, 78, timberDark);
    g.box(px, FLOOR_Y + 1, 14, px + 3, PLATE_Y, 17, timberDark);
  }
  for (const pz of [14, 44, 75]) {
    g.box(12, FLOOR_Y + 1, pz, 15, PLATE_Y, pz + 3, timberDark);
    g.box(SPLIT_X - 3, FLOOR_Y + 1, pz, SPLIT_X, PLATE_Y, pz + 3, timberDark);
  }
  g.box(12, PLATE_Y - 2, 14, SPLIT_X, PLATE_Y, 17, timberDark);
  g.box(12, PLATE_Y - 2, 75, SPLIT_X, PLATE_Y, 78, timberDark);
  g.box(12, PLATE_Y - 2, 14, 15, PLATE_Y, 78, timberDark);
  g.box(SPLIT_X - 3, PLATE_Y - 2, 14, SPLIT_X, PLATE_Y, 78, timberDark);

  // Carve South Cottage Arched Portal (`x = 39..61, y = 9..38`) + projecting rattan/timber archRing
  g.clearBox(39, FLOOR_Y + 1, 74, 61, 38, 79);
  const frontStamp = wallFrame(g, 'front', 78);
  archRing(frontStamp, {
    center: 50,
    spring: 27,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: rattanPale,
    joint: timberDark,
    key: tealGlaze,
  });
  // Carve East Doorway opening onto the Sun-Drenched Fish-Drying Terrace (`z = 36..56, y = 9..36`)
  g.clearBox(SPLIT_X - 4, FLOOR_Y + 1, 36, SPLIT_X + 1, 36, 56);
  g.box(SPLIT_X - 3, 37, 35, SPLIT_X, 39, 57, timberDark);

  // Six Turquoise-Tinted Rattan Conservatory Windows (`glassPanes`) on West, North & South Walls
  const glassRecords = [];
  for (const [wx0, wx1] of [[18, 30], [67, 78]]) {
    g.clearBox(wx0, 23, 74, wx1, 36, 79);
    g.box(wx0 - 1, 21, 75, wx1 + 1, 22, 79, rattanPale);
    g.box(wx0 - 1, 37, 75, wx1 + 1, 38, 79, timberDark);
    g.box(Math.floor((wx0 + wx1) / 2), 23, 76, Math.floor((wx0 + wx1) / 2), 36, 77, bambooGreen);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 30, z: 77, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(11, 23, wz0, 16, 36, wz1);
    g.box(12, 21, wz0 - 1, 16, 22, wz1 + 1, rattanPale);
    g.box(12, 37, wz0 - 1, 16, 38, wz1 + 1, timberDark);
    g.box(13, 23, Math.floor((wz0 + wz1) / 2), 14, 36, Math.floor((wz0 + wz1) / 2), bambooGreen);
    glassRecords.push({ axis: 'x', x: 13.5, y: 30, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 14 * VS });
  }
  for (const [wx0, wx1] of [[22, 34], [54, 66]]) {
    g.clearBox(wx0, 23, 13, wx1, 36, 18);
    g.box(wx0 - 1, 21, 13, wx1 + 1, 22, 17, rattanPale);
    g.box(wx0 - 1, 37, 13, wx1 + 1, 38, 17, timberDark);
    g.box(Math.floor((wx0 + wx1) / 2), 23, 15, Math.floor((wx0 + wx1) / 2), 36, 16, bambooGreen);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 30, z: 15.5, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }

  // Cottage Interior Furnishings: Woven Rattan Fish-Curing Shelves, Table Lamp (`emissive_glow`), & Tally Board
  g.box(24, FLOOR_Y + 1, 18, 60, FLOOR_Y + 24, 24, timberDark);
  for (let rx = 26; rx <= 54; rx += 7) {
    for (let ry = FLOOR_Y + 4; ry <= FLOOR_Y + 18; ry += 7) {
      g.clearBox(rx, ry, 20, rx + 5, ry + 4, 24);
      g.box(rx + 1, ry, 21, rx + 4, ry + 2, 23, (rx + ry) % 2 === 0 ? fishSilver : fishAmber);
    }
  }
  // West rattan shop counter & warm glowing fish-oil table lamp (`emissive_glow` 3x3x3)
  g.box(18, FLOOR_Y + 1, 46, 30, FLOOR_Y + 10, 66, timberWarm);
  g.box(17, FLOOR_Y + 11, 45, 31, FLOOR_Y + 12, 67, rattanPale);
  g.box(22, FLOOR_Y + 13, 54, 26, FLOOR_Y + 14, 58, warmBronze);
  g.box(23, FLOOR_Y + 15, 55, 25, FLOOR_Y + 17, 57, 0xffd27a, 'emissive_glow');
  // Exterior Catch Tally Board on South front wall (`x = 66..76, y = 12..21, z = 78..79`)
  g.box(66, FLOOR_Y + 4, 78, 76, FLOOR_Y + 13, 79, timberDark);
  g.box(67, FLOOR_Y + 5, 79, 75, FLOOR_Y + 12, 79, rattanPale);

  // 4. East Sun-Drenched Cantilevered Fish-Drying Stilt Terrace (`x = 84..134, z = 14..78, y = 7..46`)
  // Planked timber deck spanning across the stilt pilings
  g.box(SPLIT_X, FLOOR_Y - 1, 14, 134, FLOOR_Y, 78, timberWarm);
  // Woven rattan terrace perimeter railings (`y = 9..17`)
  for (let rx = 86; rx <= 132; rx += 4) {
    g.box(rx, FLOOR_Y + 1, 14, rx + 1, FLOOR_Y + 8, 15, rattanPale);
    g.box(rx, FLOOR_Y + 1, 77, rx + 1, FLOOR_Y + 8, 78, rattanPale);
  }
  for (let rz = 16; rz <= 76; rz += 4) {
    g.box(133, FLOOR_Y + 1, rz, 134, FLOOR_Y + 8, rz + 1, rattanPale);
  }
  g.box(SPLIT_X, FLOOR_Y + 8, 14, 134, FLOOR_Y + 9, 15, timberDark);
  g.box(SPLIT_X, FLOOR_Y + 8, 77, 134, FLOOR_Y + 9, 78, timberDark);
  g.box(133, FLOOR_Y + 8, 14, 134, FLOOR_Y + 9, 78, timberDark);

  // Four Terrace Timber Pergola Corner Posts & Overhead Bamboo Drying Trellis (`z = 14..48`)
  for (const px of [108, 131]) {
    for (const pz of [14, 46, 75]) {
      g.box(px, FLOOR_Y + 1, pz, px + 2, PLATE_Y - 4, pz + 2, timberDark);
    }
  }
  g.box(SPLIT_X, PLATE_Y - 6, 14, 133, PLATE_Y - 4, 16, timberDark);
  g.box(SPLIT_X, PLATE_Y - 6, 46, 133, PLATE_Y - 4, 48, timberDark);
  g.box(SPLIT_X, PLATE_Y - 6, 75, 133, PLATE_Y - 4, 77, timberDark);
  g.box(131, PLATE_Y - 6, 14, 133, PLATE_Y - 4, 77, timberDark);
  // Overhead bamboo shade slats over north half of terrace + center beam for hanging dried fish garland
  for (let bx = 88; bx <= 130; bx += 6) {
    g.box(bx, PLATE_Y - 4, 14, bx + 1, PLATE_Y - 3, 48, bambooGreen);
  }
  g.box(107, PLATE_Y - 7, 33, 109, PLATE_Y - 4, 35, timberDark);

  // Three Woven Rattan Fish-Drying Trestles & Trays (`晒鱼匾`) laid with silver & golden creek fish
  for (const [tx0, tz0] of [[92, 52], [114, 52], [114, 24]]) {
    // Timber trestle legs
    g.box(tx0 + 1, FLOOR_Y + 1, tz0 + 1, tx0 + 2, FLOOR_Y + 6, tz0 + 2, timberDark);
    g.box(tx0 + 11, FLOOR_Y + 1, tz0 + 1, tx0 + 12, FLOOR_Y + 6, tz0 + 2, timberDark);
    g.box(tx0 + 1, FLOOR_Y + 1, tz0 + 11, tx0 + 2, FLOOR_Y + 6, tz0 + 12, timberDark);
    g.box(tx0 + 11, FLOOR_Y + 1, tz0 + 11, tx0 + 12, FLOOR_Y + 6, tz0 + 12, timberDark);
    // Woven rattan circular-chamfered drying tray
    g.box(tx0, FLOOR_Y + 7, tz0, tx0 + 13, FLOOR_Y + 8, tz0 + 13, rattanPale);
    // Silver & golden dried creek fish arranged on the tray
    g.box(tx0 + 2, FLOOR_Y + 9, tz0 + 2, tx0 + 11, FLOOR_Y + 9, tz0 + 4, fishSilver);
    g.box(tx0 + 2, FLOOR_Y + 9, tz0 + 6, tx0 + 11, FLOOR_Y + 9, tz0 + 8, fishAmber);
    g.box(tx0 + 2, FLOOR_Y + 9, tz0 + 10, tx0 + 11, FLOOR_Y + 9, tz0 + 11, fishSilver);
  }
  // Terracotta catnip & mint planters on terrace corners
  for (const [mx, mz] of [[92, 22], [92, 68]]) {
    g.box(mx, FLOOR_Y + 1, mz, mx + 5, FLOOR_Y + 5, mz + 5, terracottaPot);
    g.box(mx + 1, FLOOR_Y + 6, mz + 1, mx + 4, FLOOR_Y + 9, mz + 4, mintLeaf);
  }

  // 5. Hipped Heavy-Thatch Cottage Roof with Teal Cat-Ear Ridge Finials (`y = 50..82`)
  g.box(12, PLATE_Y, 14, SPLIT_X, PLATE_Y + 1, 78, timberDark);
  for (let bx = 14; bx <= 82; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, timberWarm);
  }
  for (let t = 0; t < 13; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(26, t * 2);
    const insetX = Math.min(18, Math.floor(t * 1.4));
    const x0 = 6 + insetX;
    const x1 = 90 - insetX;
    const z0 = 8 + insetZ;
    const z1 = 84 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? thatchGold : thatchDeep);
    }
  }
  // Main cottage roof ridge & stylized teal-glazed cat-ear ridge finials (`y = 77..83`)
  g.box(22, 77, 44, 74, 79, 48, timberDark);
  g.box(21, 79, 44, 25, 83, 48, tealGlaze);
  g.box(71, 79, 44, 75, 83, 48, tealGlaze);

  // 6. Four Physically Anchored Rattan Fish-Oil Eave Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [12, 81, 52],
    [84, 81, 52],
    [12, 11, 52],
    [131, 75, 46],
  ];
  for (const [lx, lz, topY] of lanternCoords) {
    g.box(lx, topY - 3, lz, lx + 1, topY, lz + 1, warmBronze);
    g.box(lx - 1, topY - 5, lz - 1, lx + 2, topY - 4, lz + 2, rattanPale);
    g.box(lx - 1, topY - 9, lz - 1, lx + 1, topY - 6, lz + 1, 0xffd27a, 'emissive_glow');
    g.box(lx - 1, topY - 11, lz - 1, lx + 2, topY - 10, lz + 2, warmBronze);
  }

  // 7. Fixed Support Brackets for Kinetic Nodes & Linen Breeze Banners (`clothParts`)
  g.box(7, 41, 78, 14, 43, 80, timberDark);
  g.box(71, 46, 78, 73, 50, 81, timberDark);
  for (const bx of [22, 66, 98, 122]) {
    const by = bx < 84 ? 47 : 44;
    g.box(bx, by, 76, bx + 1, by + 3, 82, bambooGreen);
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
    { id: 'catfolk_banner_west', x: 22.5, y: 47, z: 82.2, w: 0.46, h: 0.96, tint: 0x357874, phase: 0.0 },
    { id: 'catfolk_banner_door', x: 66.5, y: 47, z: 82.2, w: 0.46, h: 0.96, tint: 0xdca248, phase: 0.7 },
    { id: 'catfolk_banner_terrace_w', x: 98.5, y: 44, z: 82.2, w: 0.46, h: 0.96, tint: 0x357874, phase: 1.4 },
    { id: 'catfolk_banner_terrace_e', x: 122.5, y: 44, z: 82.2, w: 0.46, h: 0.96, tint: 0xdca248, phase: 2.1 },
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

  // Strict v2 waterLayout: 2 pools (live-fish holding pool + shallow creek cove) + 1 bamboo spout pour
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_live_fish_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(19.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(85.5)]),
          Object.freeze([toX(39.5), toZ(91.5)]),
          Object.freeze([toX(19.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(11.8),
        rimY: toY(13),
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'terrace_shallow_creek_cove',
        outlineXZ: Object.freeze([
          Object.freeze([toX(88.5), toZ(16.5)]),
          Object.freeze([toX(132.5), toZ(16.5)]),
          Object.freeze([toX(132.5), toZ(92.5)]),
          Object.freeze([toX(88.5), toZ(92.5)]),
        ]),
        bottomY: toY(2),
        levelY: toY(4.8),
        rimY: toY(6),
        waveM: 0.035,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'bamboo_chute_pour',
        kind: 'pour',
        source: Object.freeze([toX(29.5), toY(15), toZ(86)]),
        receiver: 'forecourt_live_fish_pool',
        landingXZ: Object.freeze([toX(29.5), toZ(87.5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Dried Creek-Fish Garland under East Terrace Trellis
  const garlandGrid = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  garlandGrid.box(1, 8, 1, 12, 9, 2, bambooGreen);
  garlandGrid.box(2, 2, 1, 4, 7, 2, fishSilver);
  garlandGrid.box(6, 1, 1, 8, 7, 2, fishAmber);
  garlandGrid.box(10, 2, 1, 12, 7, 2, fishSilver);
  garlandGrid.box(6, 0, 1, 7, 1, 2, fishAmber);
  const garlandPivot = Object.freeze([toX(108), toY(34), toZ(34)]);

  // Sub-mesh B: Carved Wooden Leaping-Fish Shop Signboard on SW Corner
  const signGrid = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 9, 1, 5, 10, 2, warmBronze);
  signGrid.box(1, 1, 1, 8, 8, 2, timberDark);
  signGrid.box(2, 2, 0, 7, 7, 3, tealGlaze);
  signGrid.box(3, 4, 0, 6, 5, 3, fishSilver);
  const signPivot = Object.freeze([toX(9.5), toY(30), toZ(79)]);

  // Sub-mesh C: Hanging Hemp-Rope & Bronze Bell Play-Tassel under Front Porch Eave
  const tasselGrid = new VoxelCraftGrid(6, 12, 6, { voxelSizeMeters: VS });
  tasselGrid.box(2, 4, 2, 3, 11, 3, rattanPale);
  tasselGrid.box(1, 2, 1, 4, 4, 4, warmBronze);
  tasselGrid.box(2, 0, 2, 3, 1, 3, terracottaPot);
  const tasselPivot = Object.freeze([toX(72), toY(34), toZ(80)]);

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
    waterLayout,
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
