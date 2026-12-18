/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_lord_manor_t1.js
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.6):
 * `c7_town_lord_manor_t1` - 初阶领主宅 (Pioneer Timber Lord Manor T1).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lord_manor_t1';

const VS = 0.0625;
const DIM_X = 192;
const DIM_Y = 166;
const DIM_Z = 166;

const OCC_MIN_X = 6;
const OCC_MAX_X = 184;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 158;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 95.5
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 82.5
const CX = 96;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions ----
const P_FIELDSTONE = paint('ashlar', 0x7b7870);
const P_FIELDSTONE_DK = paint('ashlar', 0x595750);
const P_FIELDSTONE_LT = paint('ashlar', 0x9b978d);
const P_LIMESTONE = paint('ashlar', 0xc9c0ad);
const P_LIMESTONE_WARM = paint('ashlar', 0xbab09b);
const P_COBBLE = paint('ashlar', 0x857f74);
const P_PLASTER = paint('plaster', 0xe5dcc8);
const P_PLASTER_DK = paint('plaster', 0xd1c6ae);
const P_PLASTER_WARM = paint('plaster', 0xc8bca3);
const P_OAK_DK = paint('timber', 0x4b3320);
const P_OAK_AGED = paint('timber', 0x5e4028);
const P_OAK = paint('timber', 0x6f4d30);
const P_OAK_LT = paint('timber', 0x946b44);
const P_THATCH = paint('thatch', 0xb38a46);
const P_THATCH_DK = paint('thatch', 0x8f6b32);
const P_THATCH_LT = paint('thatch', 0xcca158);
const P_IRON_DK = paint('metal', 0x2f343b);
const P_BRONZE = paint('metal', 0xb28436);
const P_BRONZE_BR = paint('metal', 0xdba948);
const P_WATER = paint('silk', 0x2f7fa0);
const P_WATER_FM = paint('silk', 0x8ad0e4);
const P_FIRE_GLOW = paint('metal', 0xff8d2e);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x64dcff);
const P_BED_CLOTH = paint('silk', 0x8b3333);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 701,
  name: '初阶领主宅',
  nameEn: 'Pioneer Timber Lord Manor',
  lore: '夯土条石台基托起的双层半木领主初创宅院，正门设石阶门廊与纹章铁灯，西山墙砌贯通烟囱大壁炉，内部实心木梯贯通一楼议事厅与二楼悬挑书房及随从宿位。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_lord_manor_t1',
  stories: 2,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['territory_kit', 'lord_manor', 'tier_1', 'timber_thatch', 'governance']),
  kit: Object.freeze({
    upgradeLineId: 'lord_manor',
    tier: 1,
    maxTier: 3,
    prerequisiteId: null,
    buildCostGp: 180,
    timberUnits: 40,
    stoneUnits: 15,
    ironUnits: 6,
    residentBeds: 4,
    jobSlots: 2,
    jobRoleTag: 'steward',
    defenseRating: 12,
  }),
});

export const facadePlan = Object.freeze({
  a: 29,
  b: 163,
  c: 22,
  d: 125,
  mid: CX,
  grade: 10,
  plate: 104,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.2, 2.8]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.625,
    z: toLocalZ(122),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'manor_council_hall_1f',
      name: '领主宅一楼议事与壁炉大厅',
      story: 1,
      floorY: 0.625,
      ceilingY: 3.7,
      bounds: Object.freeze({ minX: -3.8, maxX: 3.8, minZ: -3.4, maxZ: 2.2 }),
    }),
    Object.freeze({
      id: 'manor_lord_study_2f',
      name: '二楼悬挑领主书房与随从宿厅',
      story: 2,
      floorY: 3.8125,
      ceilingY: 6.5,
      bounds: Object.freeze({ minX: -4.0, maxX: 4.0, minZ: -3.6, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----


// ---- Glass Panes (8 recessed glazed windows across all 4 facades) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(32), toLocalZ(122.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(134), toLocalY(32), toLocalZ(122.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(82), toLocalZ(125.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(134), toLocalY(82), toLocalZ(125.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(82), toLocalZ(21.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(134), toLocalY(82), toLocalZ(21.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(164), toLocalY(82), toLocalZ(74)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(CX), toLocalY(115), toLocalZ(130.5)]), size: Object.freeze([0.8, 0.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 pioneer lord heraldic banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(77), toLocalY(38), toLocalZ(148)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2424, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(115), toLocalY(38), toLocalZ(148)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2424, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(42), toLocalY(80), toLocalZ(127)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xd4a23b, pin: 'top', amplitude: 0.06, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(150), toLocalY(80), toLocalZ(127)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xd4a23b, pin: 'top', amplitude: 0.06, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'manor_front_door_leaf',
    node: 'manor_front_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(86), toLocalY(11), toLocalZ(122)]),
    position: Object.freeze([toLocalX(86), toLocalY(11), toLocalZ(122)]),
    rangeRad: 1.4,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'study_window_shutter',
    node: 'study_window_shutter',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(50), toLocalY(74), toLocalZ(126)]),
    position: Object.freeze([toLocalX(50), toLocalY(74), toLocalZ(126)]),
    rangeRad: 1.5,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'porch_lantern_swing',
    node: 'porch_lantern_swing',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(54), toLocalZ(146)]),
    position: Object.freeze([toLocalX(CX), toLocalY(54), toLocalZ(146)]),
    rangeRad: 0.18,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'ridge_weathervane',
    node: 'ridge_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(138), toLocalZ(74)]),
    position: Object.freeze([toLocalX(CX), toLocalY(138), toLocalZ(74)]),
    rangeRad: 0.8,
    speed: 0.85,
  }),
]);

// ---- Furnishing Meta & Interaction Sockets (paired with atomicSpec v1) ----
function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket('sock_manor_front_door', toLocalX(CX), toLocalY(10), toLocalZ(134), toLocalX(CX), toLocalY(10), toLocalZ(123), toLocalX(CX), toLocalY(10), toLocalZ(138), 'manor_front_door_leaf'),
    makeSocket('sock_study_shutter', toLocalX(58), toLocalY(61), toLocalZ(115), toLocalX(58), toLocalY(61), toLocalZ(122), toLocalX(58), toLocalY(61), toLocalZ(112), 'study_window_shutter'),
    makeSocket('sock_courtyard_cistern', toLocalX(173), toLocalY(3), toLocalZ(128), toLocalX(173), toLocalY(3), toLocalZ(120), toLocalX(173), toLocalY(3), toLocalZ(131)),
    makeSocket('sock_charter_table', toLocalX(CX), toLocalY(10), toLocalZ(93), toLocalX(CX), toLocalY(10), toLocalZ(85), toLocalX(CX), toLocalY(10), toLocalZ(96)),
    makeSocket('sock_lord_seat', toLocalX(CX), toLocalY(10), toLocalZ(61), toLocalX(CX), toLocalY(10), toLocalZ(66), toLocalX(CX), toLocalY(10), toLocalZ(58)),
    makeSocket('sock_hearth_fire', toLocalX(45), toLocalY(10), toLocalZ(74), toLocalX(38), toLocalY(10), toLocalZ(74), toLocalX(48), toLocalY(10), toLocalZ(74)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_manor_door',
      kind: 'door',
      socket: 'sock_manor_front_door',
      node: 'manor_front_door_leaf',
      at: Object.freeze([toLocalX(CX), toLocalY(26), toLocalZ(122)]),
    }),
    Object.freeze({
      id: 'port_study_shutter_ctrl',
      kind: 'control',
      socket: 'sock_study_shutter',
      node: 'study_window_shutter',
      at: Object.freeze([toLocalX(56), toLocalY(80), toLocalZ(125)]),
    }),
    Object.freeze({
      id: 'port_cistern_water',
      kind: 'water',
      socket: 'sock_courtyard_cistern',
      at: Object.freeze([toLocalX(173), toLocalY(9), toLocalZ(110)]),
    }),
    Object.freeze({
      id: 'port_charter_counter',
      kind: 'counter',
      socket: 'sock_charter_table',
      at: Object.freeze([toLocalX(CX), toLocalY(22), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'port_lord_chair',
      kind: 'seat',
      socket: 'sock_lord_seat',
      at: Object.freeze([toLocalX(CX), toLocalY(18), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'port_hearth_light',
      kind: 'light',
      socket: 'sock_hearth_fire',
      at: Object.freeze([toLocalX(32), toLocalY(19), toLocalZ(74)]),
    }),
  ]),
});

// ---- Per-triangle outward winding normalization ----
function fixInvertedWinding(node) {
  if (!node) return;
  const bufs = Array.isArray(node.buffers) ? node.buffers : (node.geometry?.positions ? [node.geometry] : []);
  for (const b of bufs) {
    const pos = b?.positions;
    const nrm = b?.normals;
    const idx = b?.indices;
    if (!pos || !nrm || !idx || idx.length < 3) continue;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ax = pos[i1] - pos[i0];
      const ay = pos[i1 + 1] - pos[i0 + 1];
      const az = pos[i1 + 2] - pos[i0 + 2];
      const bx = pos[i2] - pos[i0];
      const by = pos[i2 + 1] - pos[i0 + 1];
      const bz = pos[i2 + 2] - pos[i0 + 2];
      const cx = ay * bz - az * by;
      const cy = az * bx - ax * bz;
      const cz = ax * by - ay * bx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      if (dot < 0) {
        const tmp = idx[t + 1];
        idx[t + 1] = idx[t + 2];
        idx[t + 2] = tmp;
      }
    }
  }
  const kids = Array.isArray(node.children) ? node.children : [];
  for (const ch of kids) fixInvertedWinding(ch);
}

function meshLocalGrid(subGrid, lodStep, offsetX, offsetY, offsetZ) {
  const res = subGrid.meshWithBakedAO({ lodStep });
  const bufs = Array.isArray(res) ? res : (res?.buffers || []);
  for (const b of bufs) {
    if (b && b.materialKey) b.name = b.materialKey;
    const pos = b?.positions;
    if (!pos) continue;
    if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += offsetX;
        pos[i + 1] += offsetY;
        pos[i + 2] += offsetZ;
      }
    }
  }
  return bufs;
}

// ---- Local-space kinetic child meshes (scaled 1.6x to 0.0625m) ----
function buildFrontDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(22, 35, 6, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 19, 31, 3, P_OAK_DK, 'wood_planks');
  sg.box(2, 6, 1, 19, 8, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 22, 1, 19, 24, 4, P_IRON_DK, 'forged_metal');
  sg.box(16, 14, 1, 18, 16, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, 0, 0);
}

function buildStudyShutterBuffers(lodStep) {
  const sg = new VoxelCraftGrid(13, 19, 5, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 10, 16, 2, P_OAK, 'wood_planks');
  sg.box(2, 3, 1, 10, 5, 3, P_IRON_DK, 'forged_metal');
  sg.box(2, 13, 1, 10, 15, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.3, 0, 0);
}

function buildPorchLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 13, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 12, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildRidgeWeathervaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 14, 6, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 3;
  sg.box(cx, 0, cz, cx + 1, 12, cz, P_IRON_DK, 'forged_metal');
  sg.box(3, 8, cz, 19, 9, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 6, cz, 21, 10, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 6, cz, 5, 11, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'manor_front_door_leaf',
      isBone: true,
      position: [toLocalX(86), toLocalY(11), toLocalZ(122)],
      pivot: [toLocalX(86), toLocalY(11), toLocalZ(122)],
      rotation: [0, 0, 0],
      buffers: buildFrontDoorLeafBuffers(lodStep),
    },
    {
      name: 'study_window_shutter',
      isBone: true,
      position: [toLocalX(50), toLocalY(74), toLocalZ(126)],
      pivot: [toLocalX(50), toLocalY(74), toLocalZ(126)],
      rotation: [0, 0, 0],
      buffers: buildStudyShutterBuffers(lodStep),
    },
    {
      name: 'porch_lantern_swing',
      isBone: true,
      position: [toLocalX(CX), toLocalY(54), toLocalZ(146)],
      pivot: [toLocalX(CX), toLocalY(54), toLocalZ(146)],
      rotation: [0, 0, 0],
      buffers: buildPorchLanternBuffers(lodStep),
    },
    {
      name: 'ridge_weathervane',
      isBone: true,
      position: [toLocalX(CX), toLocalY(138), toLocalZ(74)],
      pivot: [toLocalX(CX), toLocalY(138), toLocalZ(74)],
      rotation: [0, 0, 0],
      buffers: buildRidgeWeathervaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (scaled 1.6x to 0.0625m with ArchitecturalRelief) ----
function sculptLordManorT1(g, isLod1) {
  // 1. Ground-flush Cobblestone Courtyard Apron (y = 0..2, exact x=6..184, z=6..158)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_COBBLE, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MIN_Z + 4, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MAX_Z - 4, OCC_MAX_X, 2, OCC_MAX_Z, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MIN_X + 4, 2, OCC_MAX_Z, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(OCC_MAX_X - 4, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_FIELDSTONE_DK, 'stone_masonry');
  // Flagstone approach path
  g.box(80, 1, 131, 112, 2, OCC_MAX_Z - 5, P_LIMESTONE, 'stone_masonry');
  if (!isLod1) {
    for (let x = OCC_MIN_X + 8; x <= OCC_MAX_X - 12; x += 12) {
      for (let z = OCC_MIN_Z + 8; z <= OCC_MAX_Z - 12; z += 12) {
        if (x >= 78 && x <= 114 && z >= 128) continue;
        g.box(x, 2, z, x + 5, 2, z + 5, P_FIELDSTONE_LT, 'stone_masonry');
      }
    }
  }

  // 2. Raised Fieldstone Foundation Plinth (x = 29..163, z = 22..125, y = 3..10)
  g.box(29, 3, 22, 163, 10, 125, P_FIELDSTONE, 'stone_masonry');
  g.box(29, 3, 22, 163, 10, 26, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(29, 3, 121, 163, 10, 125, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(29, 3, 22, 33, 10, 125, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(159, 3, 22, 163, 10, 125, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(34, 10, 27, 158, 10, 120, P_OAK, 'wood_planks');
  // Stepped corner ashlar quoins
  for (const qx of [29, 158]) {
    for (const qz of [22, 120]) {
      g.box(qx, 3, qz, qx + 5, 29, qz + 5, P_LIMESTONE, 'stone_masonry');
    }
  }

  // 3. Front (+Z) Stone-Stepped Pediment Portico Porch (x = 74..118, z = 125..150, y = 3..72)
  g.box(74, 3, 125, 118, 10, 147, P_FIELDSTONE, 'stone_masonry');
  g.box(75, 10, 125, 117, 10, 146, P_LIMESTONE, 'stone_masonry');
  // 8-step ceremonial front stone staircase (z = 147..155)
  for (let s = 0; s < 8; s++) {
    g.box(80, 3, 147 + s, 112, Math.max(3, 10 - s), 147 + s, s % 2 === 0 ? P_LIMESTONE : P_LIMESTONE_WARM, 'stone_masonry');
  }
  // Cheek walls & bronze-capped newel posts
  for (const sx of [75, 113]) {
    g.box(sx, 3, 147, sx + 4, 16, 155, P_FIELDSTONE_LT, 'stone_masonry');
    g.box(sx, 17, 152, sx + 4, 19, 155, P_BRONZE, 'forged_metal');
  }
  // Twin stone-and-oak portico columns (x = 77, 115, z = 145)
  for (const cx of [77, 115]) {
    g.box(cx - 2, 11, 142, cx + 2, 21, 147, P_LIMESTONE, 'stone_masonry');
    g.box(cx - 2, 22, 144, cx + 2, 53, 147, P_OAK_DK, 'wood_planks');
    // Glowing porch storm lantern bracket
    g.box(cx - 2, 38, 148, cx + 1, 42, 150, P_LANTERN_GLOW, 'emissive_glow');
    g.box(cx - 2, 43, 147, cx + 1, 44, 150, P_IRON_DK, 'forged_metal');
  }
  // Portico crossbeam & pitched gable porch roof (y = 53..72)
  g.box(74, 53, 125, 118, 56, 149, P_OAK_DK, 'wood_planks');
  g.box(93, 58, 149, 99, 64, 150, P_BRONZE_BR, 'forged_metal');
  for (let dy = 0; dy <= 16; dy++) {
    const x0 = Math.round(72 + dy * 1.4);
    const x1 = Math.round(120 - dy * 1.4);
    if (x0 > x1) break;
    g.box(x0, 56 + dy, 123, x1, 56 + dy, 150, (dy & 1) === 0 ? P_THATCH : P_THATCH_DK, 'wood_planks');
  }

  // 4. East Courtyard Rainwater Cistern & Continuous Roof-Eaves Spout (x = 165..182, z = 101..120)
  g.box(165, 3, 101, 182, 10, 120, P_FIELDSTONE_LT, 'stone_masonry');
  g.clearBox(168, 5, 104, 179, 10, 117);
  // [dry-container] static water_surface voxel removed
  // [dry-container] static water_surface voxel removed
  // Eaves spout & continuous falling rainwater arc from roof eave (y=102, x=166) into cistern
  g.box(162, 101, 109, 168, 104, 112, P_BRONZE, 'forged_metal');
  for (let t = 0; t <= 48; t++) {
    const frac = t / 48;
    const x = Math.round(168 + frac * 5);
    const y = Math.round(102 - frac * frac * 94);
    // [dry-container] static water_surface voxel removed
  }

  // 5. 1F Ground-Floor Council Hall Walls (x = 32..160, z = 26..122, y = 11..59, 3v thick)
  // Dado stone base (y = 11..26) + plaster upper (y = 27..59)
  g.box(32, 11, 26, 160, 26, 122, P_FIELDSTONE, 'stone_masonry');
  g.box(32, 27, 26, 160, 59, 122, P_PLASTER, 'stone_masonry');
  g.clearBox(35, 11, 29, 157, 59, 119);
  // Horizontal timber girdle & top beams
  g.box(32, 27, 26, 160, 28, 28, P_OAK_DK, 'wood_planks');
  g.box(32, 27, 120, 160, 28, 122, P_OAK_DK, 'wood_planks');
  g.box(32, 27, 26, 34, 28, 122, P_OAK_DK, 'wood_planks');
  g.box(158, 27, 26, 160, 28, 122, P_OAK_DK, 'wood_planks');
  g.box(32, 57, 26, 160, 59, 28, P_OAK_DK, 'wood_planks');
  g.box(32, 57, 120, 160, 59, 122, P_OAK_DK, 'wood_planks');
  g.box(32, 57, 26, 34, 59, 122, P_OAK_DK, 'wood_planks');
  g.box(158, 57, 26, 160, 59, 122, P_OAK_DK, 'wood_planks');
  // Vertical 1F timber posts
  for (let px = 32; px <= 160; px += 25) {
    g.box(px, 27, 26, Math.min(160, px + 2), 59, 28, P_OAK_DK, 'wood_planks');
    g.box(px, 27, 120, Math.min(160, px + 2), 59, 122, P_OAK_DK, 'wood_planks');
  }
  for (let pz = 26; pz <= 122; pz += 24) {
    g.box(32, 27, pz, 34, 59, Math.min(122, pz + 2), P_OAK_DK, 'wood_planks');
    g.box(158, 27, pz, 160, 59, Math.min(122, pz + 2), P_OAK_DK, 'wood_planks');
  }

  // Carve +Z Main Arched Doorway (x = 86..106, y = 11..45, z = 120..122)
  for (let x = 86; x <= 106; x++) {
    for (let y = 11; y <= 45; y++) {
      const dx = x - CX;
      if (y > 35 && dx * dx + (y - 35) * (y - 35) > 100) continue;
      g.clearBox(x, y, 119, x, y, 123);
    }
  }
  // ArchitecturalRelief: stepped piers & voussoir archRing around +Z doorway + 1F facade trim
  const front1F = wallFrame(g, 'front', 122);
  steppedPier(front1F, { center: 83, base: 11, spring: 36, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE });
  steppedPier(front1F, { center: 109, base: 11, spring: 36, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE });
  archRing(front1F, {
    center: CX, spring: 35, radius: 10, thickness: 3, depth: 3,
    stone: P_LIMESTONE, joint: P_FIELDSTONE_DK, key: P_BRONZE,
  });

  if (!isLod1) {
    const rear1F = wallFrame(g, 'rear', 26);
    const east1F = wallFrame(g, 'right', 160);
    const west1F = wallFrame(g, 'left', 32);
    steppedPier(front1F, { center: 36, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE_WARM });
    steppedPier(front1F, { center: 156, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE_WARM });
    steppedPier(rear1F, { center: 36, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE_WARM });
    steppedPier(rear1F, { center: 156, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE_LT, trim: P_LIMESTONE_WARM });
    steppedPier(rear1F, { center: CX, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE, trim: P_LIMESTONE });
    steppedPier(east1F, { center: 74, base: 11, spring: 30, half: 3, stone: P_FIELDSTONE, trim: P_LIMESTONE });
    rear1F(40, 26, 0, 152, 27, 2, P_LIMESTONE_WARM);
    east1F(32, 26, 0, 116, 27, 2, P_LIMESTONE_WARM);
    west1F(32, 26, 0, 58, 27, 2, P_LIMESTONE_WARM);
    west1F(90, 26, 0, 116, 27, 2, P_LIMESTONE_WARM);
  }

  // Carve 1F Front (+Z) windows (x = 58, 134, y = 26..40)
  for (const wx of [58, 134]) {
    g.clearBox(wx - 6, 26, 119, wx + 6, 40, 123);
    g.box(wx - 8, 24, 120, wx + 8, 25, 124, P_LIMESTONE, 'stone_masonry');
    g.box(wx - 8, 41, 120, wx + 8, 42, 124, P_OAK_DK, 'wood_planks');
    if (!isLod1) {
      g.box(wx, 26, 121, wx, 40, 121, P_OAK_AGED, 'wood_planks');
      g.box(wx - 6, 33, 121, wx + 6, 33, 121, P_OAK_AGED, 'wood_planks');
    }
  }

  // 6. Massive West Gable Stone Great Fireplace & Chimney Stack (x = 19..35, z = 61..86, y = 3..150)
  g.box(19, 3, 61, 35, 58, 86, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(21, 59, 64, 34, 106, 83, P_FIELDSTONE, 'stone_masonry');
  g.box(22, 107, 67, 32, 146, 80, P_FIELDSTONE_LT, 'stone_masonry');
  g.box(21, 147, 66, 34, 150, 82, P_LIMESTONE, 'stone_masonry');
  if (!isLod1) {
    g.box(20, 141, 65, 34, 143, 82, P_LIMESTONE_WARM, 'stone_masonry');
    g.box(20, 104, 63, 34, 106, 84, P_LIMESTONE, 'stone_masonry');
  }
  // Open 1F council hall hearth (x = 27..35, z = 67..80, y = 11..32)
  g.clearBox(27, 11, 67, 35, 32, 80);
  g.box(29, 11, 70, 32, 16, 77, P_FIRE_GLOW, 'emissive_glow');
  g.box(34, 34, 62, 38, 37, 85, P_OAK_DK, 'wood_planks');
  // Twin glowing charter-seal runes on hearth piers
  g.box(35, 40, 64, 37, 42, 66, P_RUNE_GLOW, 'emissive_rune');
  g.box(35, 40, 82, 37, 42, 84, P_RUNE_GLOW, 'emissive_rune');

  // 1F Council Hall Oak Charter Table & Lord's High-Backed Chair
  g.box(74, 11, 69, 118, 19, 85, P_OAK, 'wood_planks');
  g.box(75, 20, 70, 117, 21, 84, P_OAK_LT, 'wood_planks');
  g.box(91, 11, 61, 101, 26, 66, P_OAK_DK, 'wood_planks');

  // 7. Continuous Interior Oak Staircase along East Wall (x = 141..157, z = 48..99, y = 10..61)
  for (let z = 48; z <= 99; z++) {
    const stepY = Math.min(61, 10 + (99 - z));
    g.box(141, 10, z, 157, stepY, z, P_OAK, 'wood_planks');
    g.box(141, stepY, z, 157, stepY, z, P_OAK_LT, 'wood_planks');
    g.box(141, stepY + 1, z, 142, Math.min(69, stepY + 8), z, P_OAK_DK, 'wood_planks');
  }

  // 8. Four-Way Jettied Half-Timbered 2F Lord's Study & Retainer Quarters (x = 29..163, z = 22..125, y = 61..104)
  for (let x = 32; x <= 160; x += 12) {
    g.box(x, 56, 123, x + 2, 60, 125, P_OAK_DK, 'wood_planks');
    g.box(x, 56, 22, x + 2, 60, 24, P_OAK_DK, 'wood_planks');
  }
  for (let z = 26; z <= 122; z += 12) {
    g.box(29, 56, z, 31, 60, z + 2, P_OAK_DK, 'wood_planks');
    g.box(161, 56, z, 163, 60, z + 2, P_OAK_DK, 'wood_planks');
  }
  // 2F Planked Oak Floor (y = 60..61) with open stairwell hatch
  g.box(29, 60, 22, 163, 61, 125, P_OAK, 'wood_planks');
  g.clearBox(141, 60, 50, 157, 61, 101);

  // 2F Half-timbered walls (y = 62..104, 3v thick)
  g.box(29, 62, 22, 163, 104, 125, P_PLASTER, 'stone_masonry');
  g.clearBox(32, 62, 25, 160, 104, 122);
  g.box(29, 62, 22, 31, 104, 125, P_PLASTER_DK, 'stone_masonry');
  g.box(161, 62, 22, 163, 104, 125, P_PLASTER_DK, 'stone_masonry');
  for (const by of [62, 83, 102, 104]) {
    g.box(29, by, 22, 163, by + 1, 24, P_OAK_DK, 'wood_planks');
    g.box(29, by, 123, 163, by + 1, 125, P_OAK_DK, 'wood_planks');
    g.box(29, by, 22, 31, by + 1, 125, P_OAK_DK, 'wood_planks');
    g.box(161, by, 22, 163, by + 1, 125, P_OAK_DK, 'wood_planks');
  }
  for (let px = 29; px <= 163; px += 22) {
    g.box(px, 62, 22, Math.min(163, px + 2), 104, 24, P_OAK_DK, 'wood_planks');
    g.box(px, 62, 123, Math.min(163, px + 2), 104, 125, P_OAK_DK, 'wood_planks');
  }
  for (let pz = 22; pz <= 125; pz += 25) {
    g.box(29, 62, pz, 31, 104, Math.min(125, pz + 2), P_OAK_DK, 'wood_planks');
    g.box(161, 62, pz, 163, 104, Math.min(125, pz + 2), P_OAK_DK, 'wood_planks');
  }
  if (!isLod1) {
    const front2F = wallFrame(g, 'front', 125);
    const rear2F = wallFrame(g, 'rear', 22);
    front2F(32, 62, 0, 160, 63, 2, P_OAK_AGED);
    rear2F(32, 62, 0, 160, 63, 2, P_OAK_AGED);
    front2F(32, 101, 0, 160, 103, 2, P_OAK_AGED);
    rear2F(32, 101, 0, 160, 103, 2, P_OAK_AGED);
    for (let u = 38; u <= 152; u += 22) {
      front2F(u, 85, 0, u + 4, 100, 1, P_PLASTER_WARM);
      rear2F(u, 85, 0, u + 4, 100, 1, P_PLASTER_WARM);
    }
  }

  // Carve 2F glazed windows on Front (+Z), Rear (-Z), and East (+X)
  for (const wx of [58, 134]) {
    for (const wz of [123, 22]) {
      g.clearBox(wx - 6, 74, wz - 1, wx + 6, 88, wz + 3);
      g.box(wx - 8, 72, wz - 1, wx + 8, 73, wz + 3, P_OAK_DK, 'wood_planks');
      g.box(wx - 8, 89, wz - 1, wx + 8, 90, wz + 3, P_OAK_DK, 'wood_planks');
      if (!isLod1) {
        g.box(wx, 74, wz + 1, wx, 88, wz + 1, P_OAK_AGED, 'wood_planks');
        g.box(wx - 6, 81, wz + 1, wx + 6, 81, wz + 1, P_OAK_AGED, 'wood_planks');
      }
    }
  }
  g.clearBox(160, 74, 67, 164, 88, 80);
  g.box(160, 72, 66, 164, 73, 82, P_OAK_DK, 'wood_planks');
  g.box(160, 89, 66, 164, 90, 82, P_OAK_DK, 'wood_planks');
  if (!isLod1) {
    g.box(162, 74, 74, 162, 88, 74, P_OAK_AGED, 'wood_planks');
  }

  // 2F Retainer Beds & Lord's Study Desk
  for (const bx of [42, 70, 99]) {
    g.box(bx, 62, 29, bx + 14, 69, 43, P_OAK_DK, 'wood_planks');
    g.box(bx + 2, 70, 30, bx + 12, 72, 42, P_BED_CLOTH, 'stone_masonry');
  }

  // 9. Steep Pitched Thatch-and-Timber Gable Roof (y = 104..138, ridge along z = 74)
  for (let dy = 0; dy <= 32; dy++) {
    const z0 = 18 + Math.round(dy * 1.75);
    const z1 = 130 - Math.round(dy * 1.75);
    if (z0 > z1) break;
    g.box(29, 104 + dy, z0 + 3, 31, 104 + dy, z1 - 3, P_PLASTER, 'stone_masonry');
    g.box(161, 104 + dy, z0 + 3, 163, 104 + dy, z1 - 3, P_PLASTER, 'stone_masonry');
    const fn = (dy % 3 === 0) ? P_THATCH_DK : ((dy % 3 === 1) ? P_THATCH : P_THATCH_LT);
    g.box(24, 104 + dy, z0, 168, 104 + dy, z0 + 3, fn, 'wood_planks');
    g.box(24, 104 + dy, z1 - 3, 168, 104 + dy, z1, fn, 'wood_planks');
    // Dark-oak bargeboards at West & East gable ends
    g.box(24, 104 + dy, z0, 26, 104 + dy, z0 + 3, P_OAK_DK, 'wood_planks');
    g.box(24, 104 + dy, z1 - 3, 26, 104 + dy, z1, P_OAK_DK, 'wood_planks');
    g.box(166, 104 + dy, z0, 168, 104 + dy, z0 + 3, P_OAK_DK, 'wood_planks');
    g.box(166, 104 + dy, z1 - 3, 168, 104 + dy, z1, P_OAK_DK, 'wood_planks');
  }
  if (!isLod1) {
    // Exposed eaves rafters under main roof overhang
    for (let rx = 28; rx <= 164; rx += 8) {
      g.box(rx, 102, 18, rx + 2, 103, 23, P_OAK_AGED, 'wood_planks');
      g.box(rx, 102, 125, rx + 2, 103, 130, P_OAK_AGED, 'wood_planks');
    }
  }
  // Carved oak & bronze ridge cap (y = 136..138, z = 72..76)
  g.box(22, 136, 72, 170, 138, 76, P_OAK_DK, 'wood_planks');
  g.box(93, 138, 72, 99, 138, 76, P_BRONZE, 'forged_metal');

  // Front (+Z) Pitched Roof Dormer Window (x = 86..106, z = 109..130, y = 106..125)
  g.box(86, 106, 109, 106, 120, 130, P_PLASTER, 'stone_masonry');
  g.clearBox(91, 109, 127, 101, 118, 131);
  for (let dy = 0; dy <= 8; dy++) {
    g.box(85 + dy, 120 + dy, 106, 107 - dy, 120 + dy, 133, dy % 2 === 0 ? P_THATCH_DK : P_THATCH, 'wood_planks');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "manor_courtyard_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 433,
    spillRimY: 0.65,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "manor_courtyard_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.875,
          y: 0.65,
          z: 1.719,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3752,
      }),
      Object.freeze({
        id: "manor_courtyard_cistern_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.875,
          y: 0.8,
          z: 1.369,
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
    id: "manor_courtyard_cistern_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.875,
      y: 0.9,
      z: 1.719,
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
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptLordManorT1(g, isLod1);

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,9.5,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.85,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
