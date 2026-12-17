/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_postroad_stable.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c6_homeland_spawns_villages`:
 * `c6_homeland_human_postroad_stable` (驿道马棚 / Post-Road Timber Relay Stable).
 *
 * Human post-road timber relay stable architecture:
 * - Solid grounded cobblestone forecourt and stepped stone plinth from y = 0 (`groundOffsetY = 0`)
 *   with sloped horse entry ramp, farrier porch steps, wooden bench, and shoeing anvil.
 * - Forecourt dry-carved bluestone horse watering trough fed by a cast-iron pump column and
 *   bronze spout driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static water voxels).
 * - Heavy-timber and stone dwarf-wall 3-bay horse stable (`stable_three_bay_corridor`) with
 *   straw-bedded stalls, oak hay mangers, forged-iron hitching rail, and wide south archway,
 *   connected internally to the east tack and feed room (`stable_tack_and_feed_room`).
 * - Wood-shingle pitched roof with projecting central hay-loft dormer gable, iron pulley boom,
 *   four physically anchored windproof iron horse lanterns (`emissive_glow` 3x4x3), 6 multi-pane
 *   glass windows (`glassPanes`), 4 postroad heraldic banners (`clothParts`), and 3 separable
 *   kinetic sub-meshes (`localMinY === 0`, zero double-offset): hay-hoist pulley tackle,
 *   hanging iron horseshoe signboard, and bronze ridge weathervane.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_human_postroad_stable';

const VS = 0.08; // 12.5 voxels/m
const W = 144; // 11.52m
const H = 96;  // 7.68m
const D = 104; // 8.32m

const CX = 72;
const CZ = 52;
const FLOOR_Y = 6;
const PLATE_Y = 48;
const SPLIT_X = 94;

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
      id: 'stable_three_bay_corridor',
      name: '三间驿马厩廊与草料槽',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 16, x1: SPLIT_X - 2, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 18, z1: 74 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'stable_tack_and_feed_room',
      name: '东侧鞍具与钉掌料室',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: SPLIT_X + 3, x1: 128, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 18, z1: 74 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_stable_entry_ramp',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 36, x1: 72, y0: 0, y1: FLOOR_Y, z0: 78, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_stable_horse_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: 40, x1: 68, y0: FLOOR_Y + 1, y1: 37, z0: 74, z1: 80 }),
    }),
    Object.freeze({
      id: 'south_tack_room_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(16 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 106, x1: 122, y0: FLOOR_Y + 1, y1: 35, z0: 74, z1: 80 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_stable_watering_trough',
      kind: 'horse_watering_trough',
      bedYMeters: r4(7 * VS),
      rimYMeters: r4(14 * VS),
      surfaceYMeters: r4(12.6 * VS),
      boundsVoxels: Object.freeze({ x0: 19, y0: 7, z0: 85, x1: 41, y1: 14, z1: 91 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hay_hoist_control',
    role: 'control',
    label: '拉动草楼铁滑轮吊钩',
    approachLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(54, 48, 84) }),
    exitLocal: Object.freeze({ position: staticPos(54, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_tack_feed_chest',
    role: 'storage',
    label: '开启鞍具与燕麦料柜',
    approachLocal: Object.freeze({ position: staticPos(114, FLOOR_Y, 34) }),
    contactLocal: Object.freeze({ position: staticPos(114, FLOOR_Y + 12, 24) }),
    exitLocal: Object.freeze({ position: staticPos(114, FLOOR_Y, 40) }),
  }),
  Object.freeze({
    id: 'sock_postroad_fare_board',
    role: 'text',
    label: '查阅驿道换马价目木牌',
    approachLocal: Object.freeze({ position: staticPos(80, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(80, FLOOR_Y + 14, 79) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_horse_watering_trough',
    role: 'water',
    label: '饮马石槽打水喂马',
    approachLocal: Object.freeze({ position: staticPos(30, 2, 97) }),
    contactLocal: Object.freeze({ position: staticPos(30, 12, 91) }),
    exitLocal: Object.freeze({ position: staticPos(30, 2, 99) }),
  }),
  Object.freeze({
    id: 'sock_stable_lantern_switch',
    role: 'light',
    label: '拨亮檐下防风铁马灯',
    approachLocal: Object.freeze({ position: staticPos(16, FLOOR_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(12, FLOOR_Y + 16, 81) }),
    exitLocal: Object.freeze({ position: staticPos(16, FLOOR_Y, 90) }),
  }),
  Object.freeze({
    id: 'sock_farrier_anvil_clue',
    role: 'clue',
    label: '查验门廊马掌钉铁砧',
    approachLocal: Object.freeze({ position: staticPos(98, 2, 92) }),
    contactLocal: Object.freeze({ position: staticPos(98, 10, 86) }),
    exitLocal: Object.freeze({ position: staticPos(98, 2, 96) }),
  }),
  Object.freeze({
    id: 'sock_horseshoe_sign_control',
    role: 'control',
    label: '拨动铁艺马蹄铁驿牌',
    approachLocal: Object.freeze({ position: staticPos(134, 2, 86) }),
    contactLocal: Object.freeze({ position: staticPos(134, 28, 79) }),
    exitLocal: Object.freeze({ position: staticPos(134, 2, 90) }),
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
    pivot: staticVec3(54, 56, 85),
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
    pivot: staticVec3(135, 28, 79),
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
    pivot: staticVec3(114, 80, 46),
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
      at: staticVec3(54, 56, 85),
    }),
    Object.freeze({
      id: 'port_tack_feed_chest',
      kind: 'storage',
      socket: 'sock_tack_feed_chest',
      at: staticVec3(114, FLOOR_Y + 12, 24),
      slots: 24,
      accepts: Object.freeze(['saddles', 'horseshoes', 'oats', 'bridles']),
    }),
    Object.freeze({
      id: 'port_postroad_fare_board',
      kind: 'text',
      socket: 'sock_postroad_fare_board',
      at: staticVec3(80, FLOOR_Y + 14, 79),
    }),
    Object.freeze({
      id: 'port_horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: staticVec3(30, 12, 88),
    }),
    Object.freeze({
      id: 'port_stable_lantern_switch',
      kind: 'light',
      socket: 'sock_stable_lantern_switch',
      at: staticVec3(12, FLOOR_Y + 16, 81),
    }),
    Object.freeze({
      id: 'port_farrier_anvil_clue',
      kind: 'clue',
      socket: 'sock_farrier_anvil_clue',
      at: staticVec3(98, 10, 86),
    }),
    Object.freeze({
      id: 'port_horseshoe_sign_control',
      kind: 'control',
      socket: 'sock_horseshoe_sign_control',
      node: SIGN_NODE,
      at: staticVec3(135, 28, 79),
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

  // VoxelV3SurfaceCraft procedural human postroad stable palette (16 distinct surfaces)
  const cobbleYard = paint('ashlar', 0x5c5b58);
  const stonePlinth = paint('ashlar', 0x6f7378);
  const stoneTrim = paint('ashlar', 0x9aa0a6);
  const wattlePlaster = paint('plaster', 0xd9cbb4);
  const shadowPlaster = paint('plaster', 0xb8a890);
  const oakHeavy = paint('timber', 0x4a2f1d);
  const oakMid = paint('timber', 0x704a2d);
  const oakPlank = paint('timber', 0x8f6640);
  const strawGold = paint('thatch', 0xc9a34c);
  const hayDeep = paint('thatch', 0xa68136);
  const shingleWarm = paint('tile', 0x6b3e2e);
  const shingleDark = paint('tile', 0x4f2e22);
  const forgedIron = paint('metal', 0x292d33);
  const brassTrim = paint('metal', 0xc29540);
  const bannerCrimson = paint('silk', 0x9c2c28);
  const bannerOchre = paint('silk', 0xc49438);

  // 1. Grounded Cobblestone Forecourt & Stepped Stone Plinth (`y = 0..6`, solid to y = 0)
  g.box(4, 0, 4, W - 5, 1, D - 5, cobbleYard);
  g.box(8, 2, 10, W - 9, 3, 82, stonePlinth);
  g.box(10, 4, 12, W - 11, FLOOR_Y, 80, stonePlinth);
  g.box(10, FLOOR_Y, 12, W - 11, FLOOR_Y, 13, stoneTrim);
  g.box(10, FLOOR_Y, 79, W - 11, FLOOR_Y, 80, stoneTrim);
  g.box(10, FLOOR_Y, 12, 11, FLOOR_Y, 80, stoneTrim);
  g.box(W - 12, FLOOR_Y, 12, W - 11, FLOOR_Y, 80, stoneTrim);

  // Gently sloped cobblestone horse entry ramp (`x = 38..70, z = 80..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(38, 2, 81 + s * 2, 70, sy, 82 + s * 2, cobbleYard);
  }
  // East tack room porch steps (`x = 104..124, z = 80..88`)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(104 - s, 2, 81 + s * 3, 124 + s, sy, 83 + s * 3, s === 0 ? stoneTrim : stonePlinth);
  }
  // Farrier's oak stump & forged-iron shoeing anvil on front-east apron (`x = 95..101, z = 84..89`)
  g.box(96, 2, 84, 100, 7, 88, oakHeavy);
  g.box(95, 8, 85, 101, 10, 87, forgedIron);
  // Porch waiting bench beside tack door (`x = 76..90, z = 82..86`)
  g.box(77, 2, 82, 78, 6, 85, oakHeavy);
  g.box(88, 2, 82, 89, 6, 85, oakHeavy);
  g.box(76, 6, 82, 90, 7, 86, oakPlank);

  // 2. Forecourt Dry-Carved Bluestone Horse Watering Trough (`x = 16..44, z = 83..94, y = 2..14`)
  g.box(16, 2, 83, 44, 14, 94, stonePlinth);
  g.box(15, 13, 82, 45, 14, 95, stoneTrim);
  // Genuine hollow dry-stone water cavity (zero static water voxels; waterLayout v2 fills this)
  g.clearBox(19, 7, 85, 41, 14, 91);
  // Cast-iron hand-pump stand & bronze filler spout on back rim
  g.box(27, 2, 80, 33, 19, 83, stonePlinth);
  g.box(28, 19, 80, 32, 22, 83, forgedIron);
  g.box(29, 14, 83, 31, 16, 86, brassTrim);

  // 3. Heavy-Timber & Stone Dwarf-Wall Envelope (`x = 12..132, z = 14..78, y = 7..48`)
  // North Rear Wall (`z = 14..17`)
  g.box(12, FLOOR_Y + 1, 14, 132, 18, 17, stonePlinth);
  g.box(12, 19, 14, 132, PLATE_Y - 2, 17, oakMid);
  // West Side Wall (`x = 12..15`)
  g.box(12, FLOOR_Y + 1, 14, 15, 18, 78, stonePlinth);
  g.box(12, 19, 14, 15, PLATE_Y - 2, 78, oakMid);
  // East Side Wall (`x = 129..132`)
  g.box(129, FLOOR_Y + 1, 14, 132, 18, 78, stonePlinth);
  g.box(129, 19, 14, 132, PLATE_Y - 2, 78, wattlePlaster);
  // South Front Wall (`z = 75..78`)
  g.box(12, FLOOR_Y + 1, 75, 132, 18, 78, stonePlinth);
  g.box(12, 19, 75, SPLIT_X, PLATE_Y - 2, 78, oakMid);
  g.box(SPLIT_X, 19, 75, 132, PLATE_Y - 2, 78, wattlePlaster);
  // Interior Partition Wall between 3-Bay Stable & East Tack Room (`x = 93..96`)
  g.box(SPLIT_X - 1, FLOOR_Y + 1, 14, SPLIT_X + 2, 18, 78, stonePlinth);
  g.box(SPLIT_X - 1, 19, 14, SPLIT_X + 2, PLATE_Y - 2, 78, shadowPlaster);

  // Heavy Oak Structural Posts & Timber Frame Bracing
  for (const px of [12, 37, 68, SPLIT_X - 1, 129]) {
    g.box(px, FLOOR_Y + 1, 75, px + 3, PLATE_Y, 78, oakHeavy);
    g.box(px, FLOOR_Y + 1, 14, px + 3, PLATE_Y, 17, oakHeavy);
  }
  for (const pz of [14, 44, 75]) {
    g.box(12, FLOOR_Y + 1, pz, 15, PLATE_Y, pz + 3, oakHeavy);
    g.box(129, FLOOR_Y + 1, pz, 132, PLATE_Y, pz + 3, oakHeavy);
  }
  g.box(12, PLATE_Y - 2, 14, 132, PLATE_Y, 17, oakHeavy);
  g.box(12, PLATE_Y - 2, 75, 132, PLATE_Y, 78, oakHeavy);
  g.box(12, PLATE_Y - 2, 14, 15, PLATE_Y, 78, oakHeavy);
  g.box(129, PLATE_Y - 2, 14, 132, PLATE_Y, 78, oakHeavy);

  // Carve Main South Stable Horse Archway (`x = 41..67, y = 7..36`) + projecting stone archRing
  g.clearBox(41, FLOOR_Y + 1, 74, 67, 36, 79);
  const frontStamp = wallFrame(g, 'front', 78);
  archRing(frontStamp, {
    center: 54,
    spring: 25,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: stoneTrim,
    joint: stonePlinth,
    key: brassTrim,
  });
  // Carve East Tack Room Front Door (`x = 107..121, y = 7..34`)
  g.clearBox(107, FLOOR_Y + 1, 74, 121, 34, 79);
  g.box(106, 35, 75, 122, 37, 79, oakHeavy);
  // Carve Internal Passage Doorway between Stable Corridor & Tack Room (`z = 48..64, y = 7..34`)
  g.clearBox(SPLIT_X - 2, FLOOR_Y + 1, 48, SPLIT_X + 3, 34, 64);
  g.box(SPLIT_X - 1, 35, 47, SPLIT_X + 2, 37, 65, oakHeavy);

  // 4. Six Multi-Pane Glass Windows (`glassPanes`) on West, East, North & Front Tack Bay
  const glassRecords = [];
  // West wall ventilation windows (`z = 24..36`, `z = 54..66`)
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(11, 22, wz0, 16, 35, wz1);
    g.box(12, 20, wz0 - 1, 16, 21, wz1 + 1, stoneTrim);
    g.box(12, 36, wz0 - 1, 16, 37, wz1 + 1, oakHeavy);
    g.box(13, 22, Math.floor((wz0 + wz1) / 2), 14, 35, Math.floor((wz0 + wz1) / 2), oakPlank);
    glassRecords.push({ axis: 'x', x: 13.5, y: 29, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 14 * VS });
  }
  // East tack room windows (`z = 24..36`, `z = 54..66`)
  for (const [wz0, wz1] of [[24, 36], [54, 66]]) {
    g.clearBox(128, 22, wz0, 133, 35, wz1);
    g.box(128, 20, wz0 - 1, 132, 21, wz1 + 1, stoneTrim);
    g.box(128, 36, wz0 - 1, 132, 37, wz1 + 1, oakHeavy);
    g.box(130, 22, Math.floor((wz0 + wz1) / 2), 131, 35, Math.floor((wz0 + wz1) / 2), oakPlank);
    glassRecords.push({ axis: 'x', x: 130.5, y: 29, z: (wz0 + wz1 + 1) * 0.5, w: (wz1 - wz0 + 1) * VS, h: 14 * VS });
  }
  // North rear windows (`x = 24..36`, `x = 104..116`)
  for (const [wx0, wx1] of [[24, 36], [104, 116]]) {
    g.clearBox(wx0, 22, 13, wx1, 35, 18);
    g.box(wx0 - 1, 20, 13, wx1 + 1, 21, 17, stoneTrim);
    g.box(wx0 - 1, 36, 13, wx1 + 1, 37, 17, oakHeavy);
    g.box(Math.floor((wx0 + wx1) / 2), 22, 15, Math.floor((wx0 + wx1) / 2), 35, 16, oakPlank);
    glassRecords.push({ axis: 'z', x: (wx0 + wx1 + 1) * 0.5, y: 29, z: 15.5, w: (wx1 - wx0 + 1) * VS, h: 14 * VS });
  }

  // 5. Interior 3-Bay Horse Stalls, Straw Bedding, Hay Mangers & East Tack Storage Room
  // Straw bedding pads in all 3 stalls (`z = 18..40`)
  g.box(18, FLOOR_Y + 1, 18, 90, FLOOR_Y + 2, 40, strawGold);
  // Oak half-height stall partition dividers (`x = 41..42`, `x = 67..68`)
  for (const dx of [41, 67]) {
    g.box(dx, FLOOR_Y + 1, 18, dx + 1, FLOOR_Y + 16, 44, oakMid);
    g.box(dx, FLOOR_Y + 16, 18, dx + 1, FLOOR_Y + 17, 45, oakHeavy);
    g.box(dx, FLOOR_Y + 1, 43, dx + 1, FLOOR_Y + 20, 45, oakHeavy);
  }
  // Slatted oak hay mangers along North stall wall (`z = 18..25`)
  g.box(18, FLOOR_Y + 1, 18, 90, FLOOR_Y + 8, 25, oakMid);
  g.box(20, FLOOR_Y + 7, 19, 88, FLOOR_Y + 12, 24, hayDeep);
  for (let hx = 20; hx <= 88; hx += 6) {
    g.box(hx, FLOOR_Y + 8, 25, hx + 1, FLOOR_Y + 16, 25, oakHeavy);
  }
  // East Tack & Feed Room: Oak Saddle/Harness Cabinet (`x = 102..126, z = 18..26`) & Oat Barrel
  g.box(102, FLOOR_Y + 1, 18, 126, FLOOR_Y + 24, 26, oakHeavy);
  for (let tx = 104; tx <= 120; tx += 8) {
    g.clearBox(tx, FLOOR_Y + 6, 21, tx + 5, FLOOR_Y + 14, 26);
    g.box(tx + 1, FLOOR_Y + 6, 22, tx + 4, FLOOR_Y + 9, 25, bannerOchre);
  }
  // Exterior Postroad Fare Notice Board on South wall (`x = 76..86, y = 10..20, z = 78..79`)
  g.box(76, FLOOR_Y + 4, 78, 86, FLOOR_Y + 14, 79, oakHeavy);
  g.box(77, FLOOR_Y + 5, 79, 85, FLOOR_Y + 13, 79, oakPlank);

  // 6. Wood-Shingle Pitched Roof, Projecting Hay-Loft Dormer Gable & Iron Pulley Boom (`y = 48..82`)
  g.box(12, PLATE_Y, 14, 132, PLATE_Y + 1, 78, oakHeavy);
  for (let bx = 14; bx <= 130; bx += 12) {
    g.box(bx, PLATE_Y - 2, 10, bx + 2, PLATE_Y + 1, 82, oakPlank);
  }
  for (let t = 0; t < 14; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const insetZ = Math.min(28, t * 2);
    const x0 = 6;
    const x1 = 138;
    const z0 = 8 + insetZ;
    const z1 = 84 - insetZ;
    if (z0 <= z1) {
      g.box(x0, ry, z0, x1, ry + 1, z1, t % 2 === 0 ? shingleWarm : shingleDark);
    }
  }
  // West & East Gable End Walls
  for (let t = 0; t < 13; t += 1) {
    const ry = PLATE_Y + 2 + t * 2;
    const z0 = 14 + t * 2;
    const z1 = 78 - t * 2;
    if (z0 <= z1) {
      g.box(12, ry, z0, 15, ry + 1, z1, wattlePlaster);
      g.box(129, ry, z0, 132, ry + 1, z1, wattlePlaster);
    }
  }
  // Main Roof Ridge Beam & Bronze Weathervane Pedestal
  g.box(6, 77, 44, 138, 79, 48, shingleDark);
  g.box(112, 78, 44, 116, 80, 48, forgedIron);

  // Projecting Central South Hay-Loft Dormer Gable (`x = 46..62, y = 50..74, z = 68..81`)
  g.box(46, PLATE_Y + 2, 68, 62, 68, 80, wattlePlaster);
  g.box(46, PLATE_Y + 2, 78, 48, 68, 80, oakHeavy);
  g.box(60, PLATE_Y + 2, 78, 62, 68, 80, oakHeavy);
  // Hay-loft double wooden loading shutter recessed dark bay
  g.box(49, 52, 79, 59, 64, 80, oakMid);
  g.box(53, 52, 80, 55, 64, 80, oakHeavy);
  // Dormer pitched shingle cap (`y = 68..76`)
  for (let dt = 0; dt < 4; dt += 1) {
    g.box(44 + dt * 2, 68 + dt * 2, 66, 64 - dt * 2, 69 + dt * 2, 83, dt % 2 === 0 ? shingleWarm : shingleDark);
  }
  // Overhanging Oak & Iron Hay-Hoist Pulley Boom (`x = 53..55, y = 66..68, z = 78..86`)
  g.box(53, 66, 78, 55, 68, 86, oakHeavy);
  g.box(53, 65, 84, 55, 68, 86, forgedIron);

  // 7. Four Physically Anchored Windproof Iron Horse Lanterns (`emissive_glow` 3x4x3, zero detached cells)
  const lanternCoords = [
    [12, 81],
    [132, 81],
    [12, 11],
    [132, 11],
  ];
  for (const [lx, lz] of lanternCoords) {
    g.box(lx, 47, lz, lx + 1, 50, lz + 1, forgedIron);
    g.box(lx - 1, 45, lz - 1, lx + 2, 46, lz + 2, brassTrim);
    g.box(lx - 1, 41, lz - 1, lx + 1, 44, lz + 1, 0xffcc66, 'emissive_glow');
    g.box(lx - 1, 39, lz - 1, lx + 2, 40, lz + 2, forgedIron);
  }

  // 8. Fixed Support Brackets for Hanging Horseshoe Sign & Postroad Banners (`clothParts`)
  g.box(130, 39, 78, 137, 41, 80, forgedIron);
  for (const bx of [24, 76, 98, 124]) {
    g.box(bx, 45, 78, bx + 1, 49, 83, oakHeavy);
  }

  // Align all overlays, waterLayout v2, and kinetic pivots to exact occupied bounds midpoint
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

  // 4 Postroad Heraldic Crimson & Ochre Canvas Banners (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'stable_banner_west', x: 24.5, y: 45, z: 83.2, w: 0.46, h: 0.98, tint: 0x9c2c28, phase: 0.0 },
    { id: 'stable_banner_mid_west', x: 76.5, y: 45, z: 83.2, w: 0.46, h: 0.98, tint: 0xc49438, phase: 0.7 },
    { id: 'stable_banner_mid_east', x: 98.5, y: 45, z: 83.2, w: 0.46, h: 0.98, tint: 0xc49438, phase: 1.4 },
    { id: 'stable_banner_east', x: 124.5, y: 45, z: 83.2, w: 0.46, h: 0.98, tint: 0x9c2c28, phase: 2.1 },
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
        id: 'forecourt_stable_watering_pool',
        outlineXZ: Object.freeze([
          Object.freeze([toX(19.5), toZ(85.5)]),
          Object.freeze([toX(41.5), toZ(85.5)]),
          Object.freeze([toX(41.5), toZ(91.5)]),
          Object.freeze([toX(19.5), toZ(91.5)]),
        ]),
        bottomY: toY(7),
        levelY: toY(12.6),
        rimY: toY(14),
        waveM: 0.025,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'pump_bronze_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(30.5), toY(15), toZ(86)]),
        receiver: 'forecourt_stable_watering_pool',
        landingXZ: Object.freeze([toX(30.5), toZ(87.5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (`localMinY === 0`, zero double-offset)
  // Sub-mesh A: Hanging Iron Hay-Hoist Pulley Wheel & Twin-Hook Tackle
  const hoistGrid = new VoxelCraftGrid(6, 12, 6, { voxelSizeMeters: VS });
  hoistGrid.box(2, 6, 2, 3, 11, 3, forgedIron);
  hoistGrid.box(1, 7, 1, 4, 10, 4, brassTrim);
  hoistGrid.box(2, 2, 2, 3, 6, 3, oakPlank);
  hoistGrid.box(1, 0, 2, 4, 2, 3, forgedIron);
  const hoistPivot = Object.freeze([toX(54.5), toY(53), toZ(85)]);

  // Sub-mesh B: Projecting Wrought-Iron Horseshoe Signboard on SE Corner
  const signGrid = new VoxelCraftGrid(10, 11, 4, { voxelSizeMeters: VS });
  signGrid.box(4, 9, 1, 5, 10, 2, forgedIron);
  signGrid.box(1, 1, 1, 8, 8, 2, oakHeavy);
  signGrid.box(2, 2, 0, 7, 7, 3, brassTrim);
  signGrid.clearBox(4, 2, 0, 5, 5, 3);
  const signPivot = Object.freeze([toX(135), toY(28), toZ(79)]);

  // Sub-mesh C: Bronze Postroad Ridge Weathervane
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 8, 2, forgedIron);
  vaneGrid.box(1, 5, 1, 10, 6, 2, brassTrim);
  vaneGrid.box(1, 4, 1, 3, 7, 2, bannerCrimson);
  vaneGrid.box(9, 5, 1, 11, 6, 2, brassTrim);
  const vanePivot = Object.freeze([toX(114), toY(80), toZ(46)]);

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
    waterLayout,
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
