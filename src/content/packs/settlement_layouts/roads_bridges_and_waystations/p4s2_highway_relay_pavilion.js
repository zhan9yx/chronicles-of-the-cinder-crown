/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_highway_relay_pavilion.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c10_roads_bridges_and_waystations`:
 * `c10_rdw_highway_relay_pavilion` (换马小驿亭 / Highway Courier Relay Pavilion).
 *
 * Architectural highlights:
 * - Solid grounded cobble forecourt and stepped bluestone plinth from y = 0 (`groundOffsetY = 0`).
 * - West stone-plinth courier dispatch kiosk with walkable interior, south arched portal,
 *   crimson-draped oak dispatch counter, mail-pouch cubbies, louvered watch windows (`glassPanes`),
 *   and hanging cast-bronze relay bell (`kineticParts`).
 * - East timber-framed covered horse-hitching shelter with walkable stall aisle, south horse
 *   archway, slatted oak hay feed racks, forged-iron hitching rails, and ventilated louvers.
 * - Forecourt dry-carved bluestone horse watering trough with bronze filler spout driven by
 *   strict v2 `waterLayout` (1 pool + 1 pour flow, zero static baked water voxels).
 * - Upturned blue-grey clay-tile hip-and-gable roof with carved dougong eave brackets, four
 *   physically anchored nighttime `emissive_glow` eave lanterns, fluttering dispatch pennants
 *   (`clothParts`), projecting iron post-horn signboard, and ridge wind-vane.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_highway_relay_pavilion';

const VS = 0.08; // 12.5 voxels/m
const W = 144; // 11.52m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 72;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 50;
const SPLIT_X = 82;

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
  a: 12,
  b: 132,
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
      id: 'dispatch_kiosk_hall',
      name: '驿亭急递签收厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 16, x1: 79, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 18, z1: 74 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'covered_hitching_shelter',
      name: '备马拴栏与草料棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 85, x1: 128, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 18, z1: 74 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_kiosk_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 32, x1: 62, y0: 0, y1: FLOOR_Y, z0: 78, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_dispatch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 34, x1: 59, y0: FLOOR_Y + 1, y1: 37, z0: 74, z1: 80 }),
    }),
    Object.freeze({
      id: 'south_hitching_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({ x0: 93, x1: 120, y0: FLOOR_Y + 1, y1: 39, z0: 74, z1: 80 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_horse_watering_trough',
      kind: 'horse_watering_trough',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(14 * VS),
      surfaceYMeters: r4(12.6 * VS),
      boundsVoxels: Object.freeze({ x0: 103, y0: 7, z0: 85, x1: 125, y1: 14, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_relay_bell_pull',
    role: 'control',
    label: '敲响急递铜驿钟',
    approachLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 88) }),
    contactLocal: Object.freeze({ position: staticPos(74, FLOOR_Y + 16, 80) }),
    exitLocal: Object.freeze({ position: staticPos(74, FLOOR_Y, 91) }),
  }),
  Object.freeze({
    id: 'sock_mail_pouch_cubby',
    role: 'storage',
    label: '开启邮袋签收格柜',
    approachLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(48, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_route_schedule_board',
    role: 'text',
    label: '查阅官道换马里程牌',
    approachLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 88) }),
    contactLocal: Object.freeze({ position: staticPos(26, FLOOR_Y + 14, 80) }),
    exitLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 91) }),
  }),
  Object.freeze({
    id: 'sock_horse_watering_trough',
    role: 'water',
    label: '饮马石槽取水喂马',
    approachLocal: Object.freeze({ position: staticPos(114, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(114, 12, 91) }),
    exitLocal: Object.freeze({ position: staticPos(114, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_eave_lantern_switch',
    role: 'light',
    label: '拨亮驿亭檐下夜灯',
    approachLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(14, FLOOR_Y + 14, 80) }),
    exitLocal: Object.freeze({ position: staticPos(18, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_courier_wax_seal_clue',
    role: 'clue',
    label: '查验加急火漆印鉴',
    approachLocal: Object.freeze({ position: staticPos(36, FLOOR_Y, 54) }),
    contactLocal: Object.freeze({ position: staticPos(28, FLOOR_Y + 11, 50) }),
    exitLocal: Object.freeze({ position: staticPos(40, FLOOR_Y, 56) }),
  }),
  Object.freeze({
    id: 'sock_posthorn_sign_check',
    role: 'control',
    label: '拨动铁艺号角驿牌',
    approachLocal: Object.freeze({ position: staticPos(10, 2, 86) }),
    contactLocal: Object.freeze({ position: staticPos(10, 26, 80) }),
    exitLocal: Object.freeze({ position: staticPos(10, 2, 90) }),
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
    pivot: staticVec3(74, 37, 80),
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
    pivot: staticVec3(9, 29, 79.5),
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
    pivot: staticVec3(119.5, 84, 46),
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
      at: staticVec3(74, 44, 80),
    }),
    Object.freeze({
      id: 'port_mail_pouch_cubby',
      kind: 'storage',
      socket: 'sock_mail_pouch_cubby',
      at: staticVec3(48, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['mail_pouches', 'wax_seals', 'dispatch_ledgers', 'horse_tack']),
    }),
    Object.freeze({
      id: 'port_route_schedule_board',
      kind: 'text',
      socket: 'sock_route_schedule_board',
      at: staticVec3(26, FLOOR_Y + 14, 80),
    }),
    Object.freeze({
      id: 'port_horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: staticVec3(114, 12, 88),
    }),
    Object.freeze({
      id: 'port_eave_lantern_switch',
      kind: 'light',
      socket: 'sock_eave_lantern_switch',
      at: staticVec3(14, FLOOR_Y + 14, 80),
    }),
    Object.freeze({
      id: 'port_courier_wax_seal_clue',
      kind: 'clue',
      socket: 'sock_courier_wax_seal_clue',
      at: staticVec3(28, FLOOR_Y + 11, 50),
    }),
    Object.freeze({
      id: 'port_posthorn_sign_check',
      kind: 'control',
      socket: 'sock_posthorn_sign_check',
      node: SIGN_NODE,
      at: staticVec3(9, 34, 80),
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
  doorClearWidthM: r3(26 * VS),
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // VoxelV3SurfaceCraft procedural material palette (16 distinct surfaces)
  const cobbleBase = paint('ashlar', 0x4d565e);
  const bluestoneDark = paint('ashlar', 0x52606c);
  const bluestoneMid = paint('ashlar', 0x6f7f8c);
  const bluestoneTrim = paint('ashlar', 0x9aa6b0);
  const limePlaster = paint('plaster', 0xdcd3c2);
  const plasterShadow = paint('plaster', 0xbab09e);
  const oakDark = paint('timber', 0x462d1b);
  const oakMid = paint('timber', 0x6c482c);
  const oakWarm = paint('timber', 0x8d623c);
  const hayGold = paint('thatch', 0xb89648);
  const tileSlate = paint('tile', 0x35485a);
  const tileRidge = paint('tile', 0x4b6073);
  const ironDark = paint('metal', 0x2a2f36);
  const bronzeGold = paint('metal', 0xbf913e);
  const crimsonSilk = paint('silk', 0x9e2d29);
  const cobaltSilk = paint('silk', 0x2a4f78);

  // 1. Grounded Cobble Forecourt & Stepped Bluestone Plinth (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, cobbleBase);
  g.box(8, 2, 10, W - 9, 3, 82, bluestoneDark);
  g.box(10, 4, 12, W - 11, FLOOR_Y, 80, bluestoneMid);
  g.box(10, FLOOR_Y, 12, W - 11, FLOOR_Y, 13, bluestoneTrim);
  g.box(10, FLOOR_Y, 79, W - 11, FLOOR_Y, 80, bluestoneTrim);
  g.box(10, FLOOR_Y, 12, 11, FLOOR_Y, 80, bluestoneTrim);
  g.box(W - 12, FLOOR_Y, 12, W - 11, FLOOR_Y, 80, bluestoneTrim);

  // South approach stone steps for West Dispatch Kiosk (`x = 32..62, z = 80..90`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(32 - s, 2, 81 + s * 3, 62 + s, sy, 83 + s * 3, s === 0 ? bluestoneTrim : bluestoneMid);
  }
  // Gently sloped cobblestone horse mount ramp leading to East Hitching Shelter (`x = 92..122, z = 80..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(92, 2, 81 + s * 2, 122, sy, 82 + s * 2, cobbleBase);
  }

  // 2. Forecourt Dry-Carved Bluestone Horse Watering Trough (`x = 100..128, z = 83..94, y = 2..14`)
  g.box(100, 2, 83, 128, 14, 94, bluestoneMid);
  g.box(99, 13, 82, 129, 14, 95, bluestoneTrim);
  // Genuine hollow dry-stone water cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(103, 7, 85, 125, 14, 91);
  // Carved stone back pier and bronze filler spout feeding trough water pool
  g.box(111, 2, 80, 117, 20, 83, bluestoneDark);
  g.box(110, 20, 79, 118, 21, 84, bluestoneTrim);
  g.box(113, 14, 83, 115, 16, 86, bronzeGold);

  // 3. West Stone-Plinth Courier Dispatch Kiosk (`x = 12..82, z = 14..78, y = 7..50`)
  g.box(12, FLOOR_Y + 1, 14, SPLIT_X, 18, 17, bluestoneDark);
  g.box(12, 19, 14, SPLIT_X, PLATE_Y - 2, 17, limePlaster);
  g.box(12, FLOOR_Y + 1, 14, 15, 18, 78, bluestoneDark);
  g.box(12, 19, 14, 15, PLATE_Y - 2, 78, limePlaster);
  g.box(12, FLOOR_Y + 1, 75, SPLIT_X, 18, 78, bluestoneDark);
  g.box(12, 19, 75, SPLIT_X, PLATE_Y - 2, 78, limePlaster);
  g.box(80, FLOOR_Y + 1, 14, 83, 18, 78, bluestoneDark);
  g.box(80, 19, 14, 83, PLATE_Y - 2, 78, plasterShadow);

  // Timber frame corner columns, belt rails & wall plates on Kiosk
  for (const px of [12, 33, 60, 80]) {
    g.box(px, FLOOR_Y + 1, 75, px + 3, PLATE_Y, 78, oakDark);
    g.box(px, FLOOR_Y + 1, 14, px + 3, PLATE_Y, 17, oakDark);
  }
  for (const pz of [14, 36, 56, 75]) {
    g.box(12, FLOOR_Y + 1, pz, 15, PLATE_Y, pz + 3, oakDark);
  }
  g.box(12, PLATE_Y - 2, 14, SPLIT_X, PLATE_Y, 17, oakDark);
  g.box(12, PLATE_Y - 2, 75, SPLIT_X, PLATE_Y, 78, oakDark);
  g.box(12, PLATE_Y - 2, 14, 15, PLATE_Y, 78, oakDark);
  g.box(80, PLATE_Y - 2, 14, 83, PLATE_Y, 78, oakDark);

  // Carve South Dispatch Portal (`x = 36..57, y = 7..36`) + projecting stone archRing
  g.clearBox(36, FLOOR_Y + 1, 74, 57, 36, 79);
  const frontStamp = wallFrame(g, 'front', 78);
  archRing(frontStamp, {
    center: 47,
    spring: 26,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: bluestoneTrim,
    joint: bluestoneDark,
    key: bronzeGold,
  });
  g.box(34, 39, 77, 60, 44, 79, oakDark);
  g.box(36, 40, 78, 58, 43, 79, crimsonSilk);
  g.box(44, 41, 79, 50, 42, 79, bronzeGold);

  // Carve internal passage doorway between Dispatch Kiosk and Hitching Shelter
  g.clearBox(79, FLOOR_Y + 1, 38, 84, 34, 54);
  g.box(80, 35, 37, 83, 37, 55, oakDark);

  // Carve Recessed Louvered Watch Windows (`glassPanes`) on South, West, and North kiosk walls
  const glassRecords = [];
  for (const [wx0, wx1] of [[18, 29], [64, 75]]) {
    g.clearBox(wx0, 22, 74, wx1, 35, 79);
    g.box(wx0 - 1, 20, 75, wx1 + 1, 21, 79, bluestoneTrim);
    g.box(wx0 - 1, 36, 75, wx1 + 1, 37, 79, oakDark);
    g.box(Math.floor((wx0 + wx1) / 2), 22, 76, Math.floor((wx0 + wx1) / 2), 35, 77, oakMid);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 29, z: 77, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }
  for (const [wz0, wz1] of [[22, 33], [60, 71]]) {
    g.clearBox(11, 22, wz0, 16, 35, wz1);
    g.box(12, 20, wz0 - 1, 16, 21, wz1 + 1, bluestoneTrim);
    g.box(12, 36, wz0 - 1, 16, 37, wz1 + 1, oakDark);
    g.box(13, 22, Math.floor((wz0 + wz1) / 2), 14, 35, Math.floor((wz0 + wz1) / 2), oakMid);
    glassRecords.push({ axis: 'x', x: 13.5, y: 29, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 14 * VS });
  }
  for (const [wx0, wx1] of [[22, 33], [56, 67]]) {
    g.clearBox(wx0, 22, 13, wx1, 35, 18);
    g.box(wx0 - 1, 20, 13, wx1 + 1, 21, 17, bluestoneTrim);
    g.box(wx0 - 1, 36, 13, wx1 + 1, 37, 17, oakDark);
    g.box(Math.floor((wx0 + wx1) / 2), 22, 15, Math.floor((wx0 + wx1) / 2), 35, 16, oakMid);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 29, z: 15.5, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }

  // Kiosk Interior Furnishing
  g.box(20, FLOOR_Y + 1, 42, 30, FLOOR_Y + 10, 62, oakMid);
  g.box(19, FLOOR_Y + 11, 41, 31, FLOOR_Y + 12, 63, oakWarm);
  g.box(22, FLOOR_Y + 12, 46, 29, FLOOR_Y + 13, 58, crimsonSilk);
  g.box(25, FLOOR_Y + 13, 49, 28, FLOOR_Y + 15, 52, bronzeGold);
  g.box(34, FLOOR_Y + 1, 18, 64, FLOOR_Y + 24, 24, oakDark);
  for (let px = 36; px <= 58; px += 6) {
    for (let py = FLOOR_Y + 4; py <= FLOOR_Y + 18; py += 7) {
      g.clearBox(px, py, 20, px + 4, py + 4, 24);
      if ((px + py) % 2 === 0) {
        g.box(px + 1, py, 21, px + 3, py + 2, 23, cobaltSilk);
      }
    }
  }
  g.box(21, FLOOR_Y + 4, 78, 31, FLOOR_Y + 13, 79, oakDark);
  g.box(22, FLOOR_Y + 5, 79, 30, FLOOR_Y + 12, 79, oakWarm);

  // 4. East Timber-Framed Covered Horse-Hitching Shelter (`x = 82..132, z = 14..78, y = 7..50`)
  g.box(82, FLOOR_Y + 1, 14, 132, 24, 17, bluestoneMid);
  g.box(82, 25, 14, 132, PLATE_Y - 2, 17, oakMid);
  g.box(129, FLOOR_Y + 1, 14, 132, PLATE_Y, 34, oakMid);
  g.box(129, FLOOR_Y + 1, 58, 132, PLATE_Y, 78, oakMid);
  g.box(129, 38, 34, 132, PLATE_Y, 58, oakDark);
  for (const px of [84, 106, 128]) {
    g.box(px, FLOOR_Y + 1, 75, px + 3, PLATE_Y, 78, oakDark);
    g.box(px, FLOOR_Y + 1, 14, px + 3, PLATE_Y, 17, oakDark);
  }
  g.box(82, PLATE_Y - 3, 75, 132, PLATE_Y, 78, oakDark);
  g.box(82, PLATE_Y - 3, 14, 132, PLATE_Y, 17, oakDark);
  g.box(129, PLATE_Y - 3, 14, 132, PLATE_Y, 78, oakDark);
  for (let b = 0; b < 6; b += 1) {
    g.box(88 + b, PLATE_Y - 9 + b, 75, 89 + b, PLATE_Y - 8 + b, 78, oakWarm);
    g.box(127 - b, PLATE_Y - 9 + b, 75, 128 - b, PLATE_Y - 8 + b, 78, oakWarm);
  }
  // Slatted oak hay feed racks along North stall wall
  g.box(88, FLOOR_Y + 1, 18, 124, FLOOR_Y + 8, 25, oakMid);
  g.box(90, FLOOR_Y + 7, 19, 122, FLOOR_Y + 11, 24, hayGold);
  for (let hx = 90; hx <= 122; hx += 4) {
    g.box(hx, FLOOR_Y + 8, 25, hx + 1, FLOOR_Y + 16, 25, oakDark);
  }
  g.box(88, FLOOR_Y + 16, 24, 124, FLOOR_Y + 17, 25, oakDark);
  // Forged-iron hitching rail along South apron
  g.box(87, FLOOR_Y + 1, 79, 88, FLOOR_Y + 11, 80, oakDark);
  g.box(101, FLOOR_Y + 1, 79, 102, FLOOR_Y + 11, 80, oakDark);
  g.box(86, FLOOR_Y + 10, 79, 103, FLOOR_Y + 11, 80, ironDark);

  // 5. Upturned Blue-Grey Clay-Tile Hip-and-Gable Roof & Dougong Eave Brackets (`y = 48..84`)
  for (let bx = 14; bx <= 130; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 16, oakWarm);
    g.box(bx, PLATE_Y - 2, 76, bx + 2, PLATE_Y + 1, 82, oakWarm);
  }
  g.box(12, PLATE_Y, 14, 132, PLATE_Y + 1, 78, oakDark);
  const roofTiers = 14;
  for (let t = 0; t < roofTiers; t += 1) {
    const ry = PLATE_Y + 1 + t * 2;
    const insetZ = Math.min(28, t * 2);
    const insetX = Math.min(20, Math.floor(t * 1.4));
    const x0 = 6 + insetX;
    const x1 = 138 - insetX;
    const z0 = 8 + insetZ;
    const z1 = 84 - insetZ;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? tileSlate : tileRidge);
    }
  }
  // Main roof ridge beam & ornamental bronze dragon-tail ridge finials
  g.box(24, 78, 44, 120, 81, 48, tileRidge);
  g.box(22, 79, 44, 27, 84, 48, bronzeGold);
  g.box(117, 79, 44, 122, 84, 48, bronzeGold);
  // Upturned wing-tip corner eaves at all 4 roof corners
  for (const [cx0, cx1] of [[4, 8], [136, 140]]) {
    for (const [cz0, cz1] of [[6, 10], [82, 86]]) {
      g.box(cx0, PLATE_Y + 2, cz0, cx1, PLATE_Y + 4, cz1, tileRidge);
    }
  }

  // 6. Four Physically Anchored Nighttime Eave Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [12, 81],
    [132, 81],
    [12, 11],
    [132, 11],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, 48, lz, lx + 1, 51, lz + 1, ironDark);
    g.box(lx - 1, 46, lz - 1, lx + 2, 47, lz + 2, bronzeGold);
    g.box(lx - 1, 42, lz - 1, lx + 1, 45, lz + 1, 0xffcc66, 'emissive_glow');
    g.box(lx - 1, 40, lz - 1, lx + 2, 41, lz + 2, bronzeGold);
  }

  // 7. Fixed Support Brackets for Kinetic Nodes & Eave Pennant Poles
  g.box(73, 48, 78, 75, 51, 81, ironDark);
  g.box(7, 39, 79, 12, 41, 80, ironDark);
  for (const [bx, bz] of [[24, 83], [68, 83], [96, 83], [124, 83]]) {
    g.box(bx, 47, bz - 2, bx + 1, 51, bz, ironDark);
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
    { id: 'relay_pennant_west_1', x: 24.5, y: 47, z: 83.2, w: 0.42, h: 0.96, tint: 0x9e2d29, phase: 0.0 },
    { id: 'relay_pennant_west_2', x: 68.5, y: 47, z: 83.2, w: 0.42, h: 0.96, tint: 0x2a4f78, phase: 0.7 },
    { id: 'relay_pennant_east_1', x: 96.5, y: 47, z: 83.2, w: 0.42, h: 0.96, tint: 0x9e2d29, phase: 1.4 },
    { id: 'relay_pennant_east_2', x: 124.5, y: 47, z: 83.2, w: 0.42, h: 0.96, tint: 0x2a4f78, phase: 2.1 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forecourt_horse_watering_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(103.5), toZ(85.5)]),
          Object.freeze([toX(125.5), toZ(85.5)]),
          Object.freeze([toX(125.5), toZ(91.5)]),
          Object.freeze([toX(103.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.6),
        rimY: toY(14),
        waveM: 0.025,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'trough_bronze_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(114.5), toY(15), toZ(86)]),
        receiver: 'forecourt_horse_watering_pool',
        landingXZ: Object.freeze([toX(114.5), toZ(87.5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 8. Build 3 Real Separable Kinetic Sub-Meshes (localMinY === 0, zero double-offset)
  const bellGrid = new VoxelCraftGrid(8, 11, 8, { voxelSizeMeters: VS });
  bellGrid.box(1, 0, 1, 6, 1, 6, bronzeGold);
  bellGrid.box(2, 2, 2, 5, 7, 5, bronzeGold);
  bellGrid.box(3, 8, 3, 4, 10, 4, ironDark);
  bellGrid.box(3, 0, 3, 4, 1, 4, ironDark);
  const bellPivot = Object.freeze([toX(74.5), toY(37), toZ(80)]);

  const signGrid = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  signGrid.box(1, 0, 1, 8, 7, 2, oakDark);
  signGrid.box(2, 1, 1, 7, 6, 2, crimsonSilk);
  signGrid.box(3, 2, 0, 6, 5, 3, bronzeGold);
  signGrid.box(4, 8, 1, 5, 9, 2, ironDark);
  const signPivot = Object.freeze([toX(9), toY(29), toZ(79.5)]);

  const vaneGrid = new VoxelCraftGrid(12, 11, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, ironDark);
  vaneGrid.box(1, 6, 1, 10, 7, 2, bronzeGold);
  vaneGrid.box(1, 5, 1, 3, 8, 2, bronzeGold);
  vaneGrid.box(9, 6, 1, 11, 7, 2, bronzeGold);
  const vanePivot = Object.freeze([toX(119.5), toY(84), toZ(46)]);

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
    waterLayout,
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
