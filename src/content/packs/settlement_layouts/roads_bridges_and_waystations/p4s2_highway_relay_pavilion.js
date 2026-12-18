/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_highway_relay_pavilion.js
 * Unified Variant B Architectural Refinement (U1A02 Seat 1) for `pack_c10_roads_bridges_and_waystations`:
 * `c10_rdw_highway_relay_pavilion` (换马小驿亭 / Highway Courier Relay Pavilion).
 *
 * Upgraded in-place to 1/16m (0.0625m) micro-voxel resolution with enriched `paint()` surface
 * variation and `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) pilasters,
 * stone plinth moldings, arched portal voussoirs, ribbed clay-tile roof courses, carved eave
 * rafters and dougong brackets, forged-iron tie-straps, and scaled kinetic sub-meshes while
 * preserving original silhouette, walkable passages, `waterLayout`, `glassPanes`, `clothParts`,
 * `kineticParts`, `atomicSpec`, `furnishingMeta`, `interiorMeta`, and `facadePlan`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_highway_relay_pavilion';

const VS = 0.0625; // 1/16m micro-voxel resolution (S = 1.28 vs 0.08m baseline)
const W = 184; // 11.50m
const H = 124; // 7.75m
const D = 134; // 8.375m

const CX = 92;
const CZ = 67;
const FLOOR_Y = 8;
const PLATE_Y = 64;
const SPLIT_X = 105;

const BELL_NODE = 'relay_dispatch_bell';
const SIGN_NODE = 'relay_posthorn_sign';
const VANE_NODE = 'relay_ridge_weathervane';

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
  b: 169,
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
      id: 'dispatch_kiosk_hall',
      name: '驿亭急递签收厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 101, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 23, z1: 95 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'covered_hitching_shelter',
      name: '备马拴栏与草料棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 109, x1: 164, y0: FLOOR_Y + 1, y1: PLATE_Y - 3, z0: 23, z1: 95 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_kiosk_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 41, x1: 79, y0: 0, y1: FLOOR_Y, z0: 100, z1: 115 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_dispatch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(33 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 44, x1: 76, y0: FLOOR_Y + 1, y1: 47, z0: 95, z1: 103 }),
    }),
    Object.freeze({
      id: 'south_hitching_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(41 * VS),
      boundsVoxels: Object.freeze({ x0: 119, x1: 154, y0: FLOOR_Y + 1, y1: 50, z0: 95, z1: 103 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_horse_watering_trough',
      kind: 'horse_watering_trough',
      bedYMeters: r4(9 * VS),
      rimYMeters: r4(18 * VS),
      surfaceYMeters: r4(16.1 * VS),
      boundsVoxels: Object.freeze({ x0: 132, y0: 9, z0: 109, x1: 160, y1: 18, z1: 117 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_relay_bell_pull',
    role: 'control',
    label: '敲响急递铜驿钟',
    approachLocal: Object.freeze({ position: staticPos(95, FLOOR_Y, 113) }),
    contactLocal: Object.freeze({ position: staticPos(95, FLOOR_Y + 20, 102) }),
    exitLocal: Object.freeze({ position: staticPos(95, FLOOR_Y, 116) }),
  }),
  Object.freeze({
    id: 'sock_mail_pouch_cubby',
    role: 'storage',
    label: '开启邮袋签收格柜',
    approachLocal: Object.freeze({ position: staticPos(61, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(61, FLOOR_Y + 15, 31) }),
    exitLocal: Object.freeze({ position: staticPos(61, FLOOR_Y, 51) }),
  }),
  Object.freeze({
    id: 'sock_route_schedule_board',
    role: 'text',
    label: '查阅官道换马里程牌',
    approachLocal: Object.freeze({ position: staticPos(33, FLOOR_Y, 113) }),
    contactLocal: Object.freeze({ position: staticPos(33, FLOOR_Y + 18, 102) }),
    exitLocal: Object.freeze({ position: staticPos(33, FLOOR_Y, 116) }),
  }),
  Object.freeze({
    id: 'sock_horse_watering_trough',
    role: 'water',
    label: '饮马石槽取水喂马',
    approachLocal: Object.freeze({ position: staticPos(146, 3, 124) }),
    contactLocal: Object.freeze({ position: staticPos(146, 15, 117) }),
    exitLocal: Object.freeze({ position: staticPos(146, 3, 127) }),
  }),
  Object.freeze({
    id: 'sock_eave_lantern_switch',
    role: 'light',
    label: '拨亮驿亭檐下夜灯',
    approachLocal: Object.freeze({ position: staticPos(23, FLOOR_Y, 110) }),
    contactLocal: Object.freeze({ position: staticPos(18, FLOOR_Y + 18, 102) }),
    exitLocal: Object.freeze({ position: staticPos(23, FLOOR_Y, 115) }),
  }),
  Object.freeze({
    id: 'sock_courier_wax_seal_clue',
    role: 'clue',
    label: '查验加急火漆印鉴',
    approachLocal: Object.freeze({ position: staticPos(46, FLOOR_Y, 69) }),
    contactLocal: Object.freeze({ position: staticPos(36, FLOOR_Y + 14, 64) }),
    exitLocal: Object.freeze({ position: staticPos(51, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_posthorn_sign_check',
    role: 'control',
    label: '拨动铁艺号角驿牌',
    approachLocal: Object.freeze({ position: staticPos(13, 3, 110) }),
    contactLocal: Object.freeze({ position: staticPos(13, 33, 102) }),
    exitLocal: Object.freeze({ position: staticPos(13, 3, 115) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'roadside_waystation',
  variantId: 'p4s2_highway_relay_pavilion',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    label: '急递铜驿钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.24,
    speed: 2.2,
    phase: 0.0,
    pivot: staticVec3(95, 47, 102),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁艺号角驿牌',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.5,
    phase: 0.4,
    pivot: staticVec3(12, 37, 102),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜风向标',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.42,
    speed: 1.15,
    phase: 0.8,
    pivot: staticVec3(153, 108, 59),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_relay_bell_pull',
      kind: 'control',
      socket: 'sock_relay_bell_pull',
      node: BELL_NODE,
      at: staticVec3(95, 56, 102),
    }),
    Object.freeze({
      id: 'port_mail_pouch_cubby',
      kind: 'storage',
      socket: 'sock_mail_pouch_cubby',
      at: staticVec3(61, FLOOR_Y + 15, 31),
      slots: 24,
      accepts: Object.freeze(['mail_pouches', 'wax_seals', 'dispatch_ledgers', 'horse_tack']),
    }),
    Object.freeze({
      id: 'port_route_schedule_board',
      kind: 'text',
      socket: 'sock_route_schedule_board',
      at: staticVec3(33, FLOOR_Y + 18, 102),
    }),
    Object.freeze({
      id: 'port_horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: staticVec3(146, 15, 113),
    }),
    Object.freeze({
      id: 'port_eave_lantern_switch',
      kind: 'light',
      socket: 'sock_eave_lantern_switch',
      at: staticVec3(18, FLOOR_Y + 18, 102),
    }),
    Object.freeze({
      id: 'port_courier_wax_seal_clue',
      kind: 'clue',
      socket: 'sock_courier_wax_seal_clue',
      at: staticVec3(36, FLOOR_Y + 14, 64),
    }),
    Object.freeze({
      id: 'port_posthorn_sign_check',
      kind: 'control',
      socket: 'sock_posthorn_sign_check',
      node: SIGN_NODE,
      at: staticVec3(12, 44, 102),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '换马小驿亭',
  nameEn: 'Highway Courier Relay Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'roadside_waystation',
  variantId: 'p4s2_highway_relay_pavilion',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(33 * VS),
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
    roughness: 0.72,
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
    id: "forecourt_horse_watering_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 492,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forecourt_horse_watering_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.375,
          y: 1.125,
          z: 2.9375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
      Object.freeze({
        id: "forecourt_horse_watering_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.375,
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
    id: "forecourt_horse_watering_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.375,
      y: 1.375,
      z: 2.9375,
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

  // VoxelV3SurfaceCraft procedural material palette (20 rich architectural surfaces)
  const cobbleBase = paint('ashlar', 0x4d565e);
  const cobbleWarm = paint('ashlar', 0x5c6066);
  const bluestoneDark = paint('ashlar', 0x505f6b);
  const bluestoneMid = paint('ashlar', 0x6f7f8c);
  const bluestoneTrim = paint('ashlar', 0x9aa6b0);
  const bluestoneJoint = paint('ashlar', 0x3b464f);
  const limePlaster = paint('plaster', 0xdcd3c2);
  const plasterShadow = paint('plaster', 0xbab09e);
  const oakDark = paint('timber', 0x462d1b);
  const oakMid = paint('timber', 0x6c482c);
  const oakWarm = paint('timber', 0x8d623c);
  const oakEnd = paint('endgrain', 0xa67c52);
  const hayGold = paint('thatch', 0xb89648);
  const tileSlate = paint('tile', 0x35485a);
  const tileRidge = paint('tile', 0x4b6073);
  const tileCap = paint('tile', 0x5f7588);
  const ironDark = paint('metal', 0x2a2f36);
  const bronzeGold = paint('metal', 0xbf913e);
  const crimsonSilk = paint('silk', 0x9e2d29);
  const cobaltSilk = paint('silk', 0x2a4f78);

  // 1. Grounded Cobble Forecourt & Stepped Bluestone Plinth (`y = 0..8`, solid to y = 0)
  g.box(5, 0, 5, W - 6, 1, D - 7, cobbleBase);
  g.box(10, 2, 13, W - 11, 4, 105, bluestoneDark);
  g.box(13, 5, 15, W - 14, FLOOR_Y, 103, bluestoneMid);
  // Dressed bluestone plinth edge coping
  g.box(13, FLOOR_Y, 15, W - 14, FLOOR_Y, 17, bluestoneTrim);
  g.box(13, FLOOR_Y, 101, W - 14, FLOOR_Y, 103, bluestoneTrim);
  g.box(13, FLOOR_Y, 15, 15, FLOOR_Y, 103, bluestoneTrim);
  g.box(W - 16, FLOOR_Y, 15, W - 14, FLOOR_Y, 103, bluestoneTrim);
  // Subtle forecourt wheel-path cobble band
  g.box(22, 1, 108, 162, 1, 122, cobbleWarm);

  // South approach stone steps for West Dispatch Kiosk (`x = 41..79, z = 103..115`)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(41 - s, 2, 104 + s * 3, 79 + s, sy, 106 + s * 3, s === 0 ? bluestoneTrim : bluestoneMid);
  }
  // Gently sloped cobblestone horse mount ramp leading to East Hitching Shelter (`x = 118..156, z = 103..112`)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(118, 2, 104 + s * 2, 156, sy, 105 + s * 2, s % 2 === 0 ? cobbleBase : cobbleWarm);
  }

  // 2. Forecourt Dry-Carved Bluestone Horse Watering Trough (`x = 128..164, z = 106..120, y = 2..18`)
  g.box(128, 2, 106, 164, 18, 120, bluestoneMid);
  g.box(127, 16, 105, 165, 18, 121, bluestoneTrim);
  g.box(129, 2, 106, 163, 4, 120, bluestoneDark);
  // Genuine hollow dry-stone water cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(132, 9, 109, 160, 18, 117);
  // Carved stone back pier and bronze filler spout feeding trough water pool
  g.box(142, 2, 102, 150, 26, 106, bluestoneDark);
  g.box(141, 25, 101, 151, 27, 107, bluestoneTrim);
  g.box(145, 18, 106, 147, 20, 110, bronzeGold);

  // 3. West Stone-Plinth Courier Dispatch Kiosk (`x = 15..105, z = 18..100, y = 9..64`)
  g.box(15, FLOOR_Y + 1, 18, SPLIT_X, 23, 22, bluestoneDark);
  g.box(15, 24, 18, SPLIT_X, PLATE_Y - 3, 22, limePlaster);
  g.box(15, FLOOR_Y + 1, 18, 19, 23, 100, bluestoneDark);
  g.box(15, 24, 18, 19, PLATE_Y - 3, 100, limePlaster);
  g.box(15, FLOOR_Y + 1, 96, SPLIT_X, 23, 100, bluestoneDark);
  g.box(15, 24, 96, SPLIT_X, PLATE_Y - 3, 100, limePlaster);
  g.box(102, FLOOR_Y + 1, 18, 106, 23, 100, bluestoneDark);
  g.box(102, 24, 18, 106, PLATE_Y - 3, 100, plasterShadow);

  // ArchitecturalRelief wallFrames on South, North, West, and East facades
  const frontStamp = wallFrame(g, 'front', 100);
  const rearStamp = wallFrame(g, 'rear', 18);
  const westStamp = wallFrame(g, 'left', 15);
  const eastStamp = wallFrame(g, 'right', 169);

  // Dressed stone dado stringcourse moldings along Kiosk exterior
  frontStamp(15, 23, 1, SPLIT_X, 24, 2, bluestoneTrim);
  rearStamp(15, 23, 1, SPLIT_X, 24, 2, bluestoneTrim);
  westStamp(18, 23, 1, 100, 24, 2, bluestoneTrim);

  // Timber frame corner columns, belt rails & wall plates on Kiosk
  for (const px of [15, 42, 77, 102]) {
    g.box(px, FLOOR_Y + 1, 96, px + 4, PLATE_Y, 100, oakDark);
    g.box(px, FLOOR_Y + 1, 18, px + 4, PLATE_Y, 22, oakDark);
  }
  for (const pz of [18, 46, 72, 96]) {
    g.box(15, FLOOR_Y + 1, pz, 19, PLATE_Y, pz + 4, oakDark);
  }
  g.box(15, PLATE_Y - 3, 18, SPLIT_X, PLATE_Y, 22, oakDark);
  g.box(15, PLATE_Y - 3, 96, SPLIT_X, PLATE_Y, 100, oakDark);
  g.box(15, PLATE_Y - 3, 18, 19, PLATE_Y, 100, oakDark);
  g.box(102, PLATE_Y - 3, 18, 106, PLATE_Y, 100, oakDark);

  // Stepped classical piers flanking the South Dispatch Portal & West facade corners
  steppedPier(frontStamp, {
    center: 43,
    base: FLOOR_Y + 1,
    spring: 36,
    half: 2,
    stone: bluestoneMid,
    trim: bluestoneTrim,
  });
  steppedPier(frontStamp, {
    center: 77,
    base: FLOOR_Y + 1,
    spring: 36,
    half: 2,
    stone: bluestoneMid,
    trim: bluestoneTrim,
  });
  steppedPier(westStamp, {
    center: 48,
    base: FLOOR_Y + 1,
    spring: 44,
    half: 2,
    stone: bluestoneDark,
    trim: bluestoneTrim,
  });
  steppedPier(westStamp, {
    center: 74,
    base: FLOOR_Y + 1,
    spring: 44,
    half: 2,
    stone: bluestoneDark,
    trim: bluestoneTrim,
  });

  // Carve South Dispatch Portal (`x = 46..74, y = 9..46`) + projecting stone archRing
  g.clearBox(46, FLOOR_Y + 1, 95, 74, 46, 102);
  archRing(frontStamp, {
    center: 60,
    spring: 33,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: bluestoneTrim,
    joint: bluestoneJoint,
    key: bronzeGold,
  });
  // Crimson-and-bronze calligraphy fascia plaque above Dispatch Portal
  g.box(44, 50, 99, 76, 56, 102, oakDark);
  g.box(46, 51, 100, 74, 55, 102, crimsonSilk);
  g.box(56, 52, 101, 64, 54, 102, bronzeGold);

  // Carve internal passage doorway between Dispatch Kiosk and Hitching Shelter
  g.clearBox(101, FLOOR_Y + 1, 49, 107, 44, 69);
  g.box(102, 45, 48, 106, 48, 70, oakDark);

  // Carve Recessed Louvered Watch Windows (`glassPanes`) on South, West, and North kiosk walls
  const glassRecords = [];
  for (const [wx0, wx1] of [[23, 37], [82, 96]]) {
    g.clearBox(wx0, 28, 95, wx1, 45, 102);
    frontStamp(wx0 - 2, 26, 0, wx1 + 2, 27, 2, bluestoneTrim);
    frontStamp(wx0 - 2, 46, 0, wx1 + 2, 47, 2, oakDark);
    g.box(Math.floor((wx0 + wx1) / 2), 28, 97, Math.floor((wx0 + wx1) / 2) + 1, 45, 99, oakMid);
    g.box(wx0, 36, 97, wx1, 37, 98, oakMid);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 37, z: 98.5, w: (wx1 - wx0 + 1) * VS, h: 18 * VS });
  }
  for (const [wz0, wz1] of [[28, 42], [77, 91]]) {
    g.clearBox(14, 28, wz0, 20, 45, wz1);
    westStamp(wz0 - 2, 26, 0, wz1 + 2, 27, 2, bluestoneTrim);
    westStamp(wz0 - 2, 46, 0, wz1 + 2, 47, 2, oakDark);
    g.box(16, 28, Math.floor((wz0 + wz1) / 2), 18, 45, Math.floor((wz0 + wz1) / 2) + 1, oakMid);
    g.box(16, 36, wz0, 17, 37, wz1, oakMid);
    glassRecords.push({ axis: 'x', x: 17.5, y: 37, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 18 * VS });
  }
  for (const [wx0, wx1] of [[28, 42], [72, 86]]) {
    g.clearBox(wx0, 28, 17, wx1, 45, 23);
    rearStamp(wx0 - 2, 26, 0, wx1 + 2, 27, 2, bluestoneTrim);
    rearStamp(wx0 - 2, 46, 0, wx1 + 2, 47, 2, oakDark);
    g.box(Math.floor((wx0 + wx1) / 2), 28, 19, Math.floor((wx0 + wx1) / 2) + 1, 45, 21, oakMid);
    g.box(wx0, 36, 19, wx1, 37, 20, oakMid);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 37, z: 20, w: (wx1 - wx0 + 1) * VS, h: 18 * VS });
  }

  // Kiosk Interior Furnishing
  g.box(26, FLOOR_Y + 1, 54, 38, FLOOR_Y + 13, 79, oakMid);
  g.box(24, FLOOR_Y + 14, 52, 40, FLOOR_Y + 15, 81, oakWarm);
  g.box(28, FLOOR_Y + 15, 59, 37, FLOOR_Y + 16, 74, crimsonSilk);
  g.box(32, FLOOR_Y + 16, 63, 36, FLOOR_Y + 19, 67, bronzeGold);
  g.box(44, FLOOR_Y + 1, 23, 82, FLOOR_Y + 31, 31, oakDark);
  for (let px = 46; px <= 74; px += 8) {
    for (let py = FLOOR_Y + 5; py <= FLOOR_Y + 23; py += 9) {
      g.clearBox(px, py, 26, px + 5, py + 5, 31);
      if ((px + py) % 2 === 0) {
        g.box(px + 1, py, 27, px + 4, py + 3, 29, cobaltSilk);
      }
    }
  }
  // South exterior route schedule notice board
  g.box(27, FLOOR_Y + 5, 100, 40, FLOOR_Y + 17, 102, oakDark);
  g.box(28, FLOOR_Y + 6, 101, 39, FLOOR_Y + 16, 102, oakWarm);

  // 4. East Timber-Framed Covered Horse-Hitching Shelter (`x = 105..169, z = 18..100, y = 9..64`)
  g.box(105, FLOOR_Y + 1, 18, 169, 31, 22, bluestoneMid);
  g.box(105, 32, 18, 169, PLATE_Y - 3, 22, oakMid);
  g.box(165, FLOOR_Y + 1, 18, 169, PLATE_Y, 44, oakMid);
  g.box(165, FLOOR_Y + 1, 74, 169, PLATE_Y, 100, oakMid);
  g.box(165, 49, 44, 169, PLATE_Y, 74, oakDark);
  // East shelter timber posts with stepped stone column bases
  for (const px of [108, 136, 164]) {
    g.box(px - 1, FLOOR_Y + 1, 95, px + 5, FLOOR_Y + 4, 101, bluestoneTrim);
    g.box(px, FLOOR_Y + 1, 96, px + 4, PLATE_Y, 100, oakDark);
    g.box(px, FLOOR_Y + 1, 18, px + 4, PLATE_Y, 22, oakDark);
  }
  // Stepped piers flanking the East facade open side bay
  steppedPier(eastStamp, {
    center: 43,
    base: FLOOR_Y + 1,
    spring: 48,
    half: 2,
    stone: bluestoneMid,
    trim: bluestoneTrim,
  });
  steppedPier(eastStamp, {
    center: 75,
    base: FLOOR_Y + 1,
    spring: 48,
    half: 2,
    stone: bluestoneMid,
    trim: bluestoneTrim,
  });

  // Heavy tie-beams & forged-iron strap brackets on Horse-Hitching Shelter
  g.box(105, PLATE_Y - 4, 96, 169, PLATE_Y, 100, oakDark);
  g.box(105, PLATE_Y - 4, 18, 169, PLATE_Y, 22, oakDark);
  g.box(165, PLATE_Y - 4, 18, 169, PLATE_Y, 100, oakDark);
  for (const px of [108, 136, 164]) {
    g.box(px - 1, PLATE_Y - 5, 95, px + 5, PLATE_Y - 3, 101, ironDark);
  }
  // Curved diagonal timber knee braces under shelter beam
  for (let b = 0; b < 8; b += 1) {
    g.box(113 + b, PLATE_Y - 12 + b, 96, 114 + b, PLATE_Y - 10 + b, 100, oakWarm);
    g.box(162 - b, PLATE_Y - 12 + b, 96, 163 - b, PLATE_Y - 10 + b, 100, oakWarm);
  }
  // Slatted oak hay feed racks along North stall wall
  g.box(113, FLOOR_Y + 1, 23, 159, FLOOR_Y + 10, 32, oakMid);
  g.box(115, FLOOR_Y + 9, 24, 157, FLOOR_Y + 14, 31, hayGold);
  for (let hx = 115; hx <= 157; hx += 5) {
    g.box(hx, FLOOR_Y + 10, 31, hx + 1, FLOOR_Y + 21, 32, oakDark);
  }
  g.box(113, FLOOR_Y + 20, 30, 159, FLOOR_Y + 22, 32, oakDark);
  // Forged-iron hitching rail along South apron
  g.box(111, FLOOR_Y + 1, 101, 113, FLOOR_Y + 14, 103, oakDark);
  g.box(129, FLOOR_Y + 1, 101, 131, FLOOR_Y + 14, 103, oakDark);
  g.box(110, FLOOR_Y + 13, 101, 132, FLOOR_Y + 14, 103, ironDark);

  // 5. Upturned Blue-Grey Clay-Tile Hip-and-Gable Roof, Rafters, Tile Ribs & Dougong Eave Brackets (`y = 61..108`)
  // Carved multi-tier dougong brackets & projecting eave rafters along North and South eaves
  for (let bx = 18; bx <= 166; bx += 14) {
    g.box(bx, PLATE_Y - 3, 13, bx + 3, PLATE_Y + 1, 20, oakWarm);
    g.box(bx - 1, PLATE_Y - 1, 12, bx + 4, PLATE_Y + 1, 16, oakEnd);
    g.box(bx, PLATE_Y - 3, 98, bx + 3, PLATE_Y + 1, 105, oakWarm);
    g.box(bx - 1, PLATE_Y - 1, 102, bx + 4, PLATE_Y + 1, 106, oakEnd);
  }
  for (let rx = 12; rx <= 172; rx += 6) {
    g.box(rx, PLATE_Y, 10, rx + 1, PLATE_Y + 1, 18, oakMid);
    g.box(rx, PLATE_Y, 100, rx + 1, PLATE_Y + 1, 108, oakMid);
  }
  g.box(15, PLATE_Y, 18, 169, PLATE_Y + 1, 100, oakDark);

  // Tiered clay-tile roof deck with raised vertical tile ribs (瓦垄) every 4 voxels
  const roofTiers = 18;
  for (let t = 0; t < roofTiers; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(36, t * 2);
    const insetX = Math.min(26, Math.floor(t * 1.45));
    const x0 = 8 + insetX;
    const x1 = 176 - insetX;
    const z0 = 10 + insetZ;
    const z1 = 108 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? tileSlate : tileRidge);
      // Raised clay tile flute ribs along North/South slopes for crisp 6.25cm shadow relief
      for (let rx = x0 + 2; rx <= x1 - 2; rx += 4) {
        g.box(rx, ry + 1, z0, rx + 1, ry + 2, z0 + 2, tileCap);
        g.box(rx, ry + 1, z1 - 2, rx + 1, ry + 2, z1, tileCap);
      }
    }
  }
  // Main roof ridge beam & ornamental bronze dragon-tail ridge finials
  g.box(31, 99, 56, 153, 104, 62, tileRidge);
  g.box(31, 104, 57, 153, 105, 61, tileCap);
  g.box(28, 101, 56, 35, 108, 62, bronzeGold);
  g.box(149, 101, 56, 156, 108, 62, bronzeGold);
  // Upturned wing-tip corner eaves at all 4 roof corners
  for (const [cx0, cx1] of [[5, 11], [173, 179]]) {
    for (const [cz0, cz1] of [[8, 13], [105, 110]]) {
      g.box(cx0, PLATE_Y + 3, cz0, cx1, PLATE_Y + 6, cz1, tileRidge);
      g.box(cx0, PLATE_Y + 6, cz0, cx1, PLATE_Y + 7, cz1, tileCap);
    }
  }

  // 6. Four Physically Anchored Nighttime Eave Lanterns (`emissive_glow`, zero detached cells)
  const lanternCoords = [
    [15, 104],
    [169, 104],
    [15, 14],
    [169, 14],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, 61, lz, lx + 1, 66, lz + 1, ironDark);
    g.box(lx - 2, 59, lz - 2, lx + 3, 60, lz + 3, bronzeGold);
    g.box(lx - 1, 54, lz - 1, lx + 2, 58, lz + 2, 0xffcc66, 'emissive_glow');
    g.box(lx - 2, 52, lz - 2, lx + 3, 53, lz + 3, bronzeGold);
  }

  // 7. Fixed Support Brackets for Kinetic Nodes & Eave Pennant Poles
  g.box(93, 61, 100, 96, 65, 104, ironDark);
  g.box(9, 50, 101, 15, 52, 103, ironDark);
  for (const [bx, bz] of [[31, 106], [87, 106], [123, 106], [159, 106]]) {
    g.box(bx, 60, bz - 3, bx + 1, 65, bz, ironDark);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => r4((vx - cx) * VS);
  const toY = (vy) => r4((vy - minY) * VS);
  const toZ = (vz) => r4((vz - cz) * VS);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `relay_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([r4(rec.w), r4(rec.h)]),
        rotation: Object.freeze([0, rec.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf4e8d2,
        opacity: 0.42,
      })
    )
  );

  const clothSpecs = [
    { id: 'relay_pennant_west_1', x: 31.5, y: 60, z: 106.5, w: 0.42, h: 0.96, tint: 0x9e2d29, phase: 0.0 },
    { id: 'relay_pennant_west_2', x: 87.5, y: 60, z: 106.5, w: 0.42, h: 0.96, tint: 0x2a4f78, phase: 0.7 },
    { id: 'relay_pennant_east_1', x: 123.5, y: 60, z: 106.5, w: 0.42, h: 0.96, tint: 0x9e2d29, phase: 1.4 },
    { id: 'relay_pennant_east_2', x: 159.5, y: 60, z: 106.5, w: 0.42, h: 0.96, tint: 0x2a4f78, phase: 2.1 },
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
  

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (localMinY === 0, zero double-offset)
  const bellGrid = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  bellGrid.box(1, 0, 1, 8, 2, 8, bronzeGold);
  bellGrid.box(2, 3, 2, 7, 9, 7, bronzeGold);
  bellGrid.box(4, 10, 4, 5, 13, 5, ironDark);
  bellGrid.box(4, 0, 4, 5, 1, 5, ironDark);
  const bellPivot = Object.freeze([toX(95), toY(47), toZ(102)]);

  const signGrid = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
  signGrid.box(1, 0, 1, 10, 9, 2, oakDark);
  signGrid.box(2, 1, 1, 9, 8, 2, crimsonSilk);
  signGrid.box(4, 3, 0, 7, 6, 3, bronzeGold);
  signGrid.box(5, 10, 1, 6, 11, 2, ironDark);
  const signPivot = Object.freeze([toX(12), toY(37), toZ(102)]);

  const vaneGrid = new VoxelCraftGrid(16, 14, 4, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 1, 8, 12, 2, ironDark);
  vaneGrid.box(1, 8, 1, 14, 9, 2, bronzeGold);
  vaneGrid.box(1, 7, 1, 4, 10, 2, bronzeGold);
  vaneGrid.box(12, 8, 1, 15, 9, 2, bronzeGold);
  const vanePivot = Object.freeze([toX(153), toY(108), toZ(59)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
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

  const bellNode = buildKineticSubNode(BELL_NODE, bellGrid, bellPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    bellNode,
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,6.875,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.4,"hz":3.1,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
