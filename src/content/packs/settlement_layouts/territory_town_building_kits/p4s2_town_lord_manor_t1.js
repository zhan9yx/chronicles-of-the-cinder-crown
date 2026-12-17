/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_lord_manor_t1.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_town_lord_manor_t1` - 初阶领主宅 (Pioneer Timber Lord Manor T1).
 *
 * Upgraded two-story pioneer timber-and-stone lord manor featuring:
 *  1. Ground-flush cobblestone courtyard apron (`y = 0..1`, `groundOffsetY = 0`)
 *     with raised fieldstone foundation plinth, ceremonial +Z stone porch steps,
 *     and an east rainwater cistern fed by a carved eaves spout (`waterLayout` v2).
 *  2. 1F council hall with arched +Z timber-and-stone portico, twin glowing porch
 *     lanterns (`emissive_glow`), massive West gable stone great fireplace with
 *     glowing hearth embers (`emissive_glow`) and stepped chimney stack, oak
 *     charter table, charter-seal runes (`emissive_rune`), and a continuous
 *     interior oak staircase connecting 1F (`0.6m`) to 2F (`3.8m`).
 *  3. Four-way jettied half-timbered 2F lord's study and retainer quarters over
 *     carved oak knee-corbels, with shuttered glazed windows across all four
 *     facades (`glassPanes`), steep pitched thatch-and-timber gable roof with
 *     front dormer, hanging heraldic banners (`clothParts`), and four local-space
 *     kinetic mechanisms (`kineticParts`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lord_manor_t1';

const VS = 0.1;
const DIM_X = 120;
const DIM_Y = 104;
const DIM_Z = 104;

const OCC_MIN_X = 4;
const OCC_MAX_X = 115;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 99;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 60.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 52.0
const CX = 60;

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
const P_COBBLE = paint('ashlar', 0x857f74);
const P_PLASTER = paint('plaster', 0xe5dcc8);
const P_PLASTER_DK = paint('plaster', 0xd1c6ae);
const P_OAK_DK = paint('timber', 0x4b3320);
const P_OAK = paint('timber', 0x6f4d30);
const P_OAK_LT = paint('timber', 0x946b44);
const P_THATCH = paint('timber', 0xb38a46);
const P_THATCH_DK = paint('timber', 0x8f6b32);
const P_THATCH_LT = paint('timber', 0xcca158);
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
  a: 18,
  b: 102,
  c: 14,
  d: 78,
  mid: CX,
  grade: 6,
  plate: 65,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.2, 2.8]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.6,
    z: toLocalZ(76),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'manor_council_hall_1f',
      name: '领主宅一楼议事与壁炉大厅',
      story: 1,
      floorY: 0.6,
      ceilingY: 3.7,
      bounds: Object.freeze({ minX: -3.8, maxX: 3.8, minZ: -3.4, maxZ: 2.2 }),
    }),
    Object.freeze({
      id: 'manor_lord_study_2f',
      name: '二楼悬挑领主书房与随从宿厅',
      story: 2,
      floorY: 3.8,
      ceilingY: 6.5,
      bounds: Object.freeze({ minX: -4.0, maxX: 4.0, minZ: -3.6, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'manor_courtyard_cistern',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(104), toLocalZ(64)]),
        Object.freeze([toLocalX(113), toLocalZ(64)]),
        Object.freeze([toLocalX(113), toLocalZ(74)]),
        Object.freeze([toLocalX(104), toLocalZ(74)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(5.6),
      rimY: toLocalY(6.5),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'eaves_rain_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(104), toLocalY(64), toLocalZ(69)]),
      receiver: 'manor_courtyard_cistern',
      landingXZ: Object.freeze([toLocalX(108), toLocalZ(69)]),
      widthM: 0.22,
    }),
  ]),
});

// ---- Glass Panes (8 recessed glazed windows across all 4 facades) ----
export const glassPanes = Object.freeze([
  // 1F Front (+Z) windows
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(20), toLocalZ(76.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(20), toLocalZ(76.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  // 2F Front (+Z) windows
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(51), toLocalZ(78.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(51), toLocalZ(78.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  // 2F Rear (-Z) windows
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(51), toLocalZ(13.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(51), toLocalZ(13.5)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  // 2F East (+X) & Front Dormer windows
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(51), toLocalZ(46)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd8ecff, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(60), toLocalY(72), toLocalZ(81.5)]), size: Object.freeze([0.8, 0.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 pioneer lord heraldic banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(48), toLocalY(24), toLocalZ(92.5)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2424, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(72), toLocalY(24), toLocalZ(92.5)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2424, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(50), toLocalZ(79.5)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xd4a23b, pin: 'top', amplitude: 0.06, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(94), toLocalY(50), toLocalZ(79.5)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xd4a23b, pin: 'top', amplitude: 0.06, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'manor_front_door_leaf',
    node: 'manor_front_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(7), toLocalZ(76)]),
    position: Object.freeze([toLocalX(54), toLocalY(7), toLocalZ(76)]),
    rangeRad: 1.4,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'study_window_shutter',
    node: 'study_window_shutter',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(31), toLocalY(46), toLocalZ(79)]),
    position: Object.freeze([toLocalX(31), toLocalY(46), toLocalZ(79)]),
    rangeRad: 1.5,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'porch_lantern_swing',
    node: 'porch_lantern_swing',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(60), toLocalY(34), toLocalZ(91)]),
    position: Object.freeze([toLocalX(60), toLocalY(34), toLocalZ(91)]),
    rangeRad: 0.18,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'ridge_weathervane',
    node: 'ridge_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(60), toLocalY(86), toLocalZ(46)]),
    position: Object.freeze([toLocalX(60), toLocalY(86), toLocalZ(46)]),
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
    makeSocket('sock_manor_front_door', toLocalX(60), toLocalY(6), toLocalZ(84), toLocalX(60), toLocalY(6), toLocalZ(77), toLocalX(60), toLocalY(6), toLocalZ(86), 'manor_front_door_leaf'),
    makeSocket('sock_study_shutter', toLocalX(36), toLocalY(38), toLocalZ(72), toLocalX(36), toLocalY(38), toLocalZ(76), toLocalX(36), toLocalY(38), toLocalZ(70), 'study_window_shutter'),
    makeSocket('sock_courtyard_cistern', toLocalX(108), toLocalY(2), toLocalZ(80), toLocalX(108), toLocalY(2), toLocalZ(75), toLocalX(108), toLocalY(2), toLocalZ(82)),
    makeSocket('sock_charter_table', toLocalX(60), toLocalY(6), toLocalZ(58), toLocalX(60), toLocalY(6), toLocalZ(53), toLocalX(60), toLocalY(6), toLocalZ(60)),
    makeSocket('sock_lord_seat', toLocalX(60), toLocalY(6), toLocalZ(38), toLocalX(60), toLocalY(6), toLocalZ(41), toLocalX(60), toLocalY(6), toLocalZ(36)),
    makeSocket('sock_hearth_fire', toLocalX(28), toLocalY(6), toLocalZ(46), toLocalX(24), toLocalY(6), toLocalZ(46), toLocalX(30), toLocalY(6), toLocalZ(46)),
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
      at: Object.freeze([toLocalX(60), toLocalY(16), toLocalZ(76)]),
    }),
    Object.freeze({
      id: 'port_study_shutter_ctrl',
      kind: 'control',
      socket: 'sock_study_shutter',
      node: 'study_window_shutter',
      at: Object.freeze([toLocalX(35), toLocalY(50), toLocalZ(78)]),
    }),
    Object.freeze({
      id: 'port_cistern_water',
      kind: 'water',
      socket: 'sock_courtyard_cistern',
      at: Object.freeze([toLocalX(108), toLocalY(5.6), toLocalZ(69)]),
    }),
    Object.freeze({
      id: 'port_charter_counter',
      kind: 'counter',
      socket: 'sock_charter_table',
      at: Object.freeze([toLocalX(60), toLocalY(14), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_lord_chair',
      kind: 'seat',
      socket: 'sock_lord_seat',
      at: Object.freeze([toLocalX(60), toLocalY(11), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_hearth_light',
      kind: 'light',
      socket: 'sock_hearth_fire',
      at: Object.freeze([toLocalX(20), toLocalY(12), toLocalZ(46)]),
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

// Note: VoxelCraftGrid.meshWithBakedAO centers occupied X/Z around 0 and sets minY = 0.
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

// ---- Local-space kinetic child meshes (ZERO double-offset!) ----
function buildFrontDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(14, 22, 4, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 12, 19, 2, P_OAK_DK, 'wood_planks');
  sg.box(1, 4, 0, 12, 5, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 14, 0, 12, 15, 3, P_IRON_DK, 'forged_metal');
  sg.box(10, 9, 0, 11, 10, 3, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, 0, 0);
}

function buildStudyShutterBuffers(lodStep) {
  const sg = new VoxelCraftGrid(8, 12, 3, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 6, 10, 1, P_OAK, 'wood_planks');
  sg.box(1, 2, 0, 6, 3, 2, P_IRON_DK, 'forged_metal');
  sg.box(1, 8, 0, 6, 9, 2, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.3, 0, 0);
}

function buildPorchLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 8, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 7, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildRidgeWeathervaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(15, 9, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 7, cz, P_IRON_DK, 'forged_metal');
  sg.box(2, 5, cz, 12, 5, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(10, 4, cz, 13, 6, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 4, cz, 3, 7, cz, P_BRONZE, 'forged_metal');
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
      position: [toLocalX(54), toLocalY(7), toLocalZ(76)],
      pivot: [toLocalX(54), toLocalY(7), toLocalZ(76)],
      rotation: [0, 0, 0],
      buffers: buildFrontDoorLeafBuffers(lodStep),
    },
    {
      name: 'study_window_shutter',
      isBone: true,
      position: [toLocalX(31), toLocalY(46), toLocalZ(79)],
      pivot: [toLocalX(31), toLocalY(46), toLocalZ(79)],
      rotation: [0, 0, 0],
      buffers: buildStudyShutterBuffers(lodStep),
    },
    {
      name: 'porch_lantern_swing',
      isBone: true,
      position: [toLocalX(60), toLocalY(34), toLocalZ(91)],
      pivot: [toLocalX(60), toLocalY(34), toLocalZ(91)],
      rotation: [0, 0, 0],
      buffers: buildPorchLanternBuffers(lodStep),
    },
    {
      name: 'ridge_weathervane',
      isBone: true,
      position: [toLocalX(60), toLocalY(86), toLocalZ(46)],
      pivot: [toLocalX(60), toLocalY(86), toLocalZ(46)],
      rotation: [0, 0, 0],
      buffers: buildRidgeWeathervaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptLordManorT1(g) {
  // 1. Ground-flush Cobblestone Courtyard Apron (y = 0..1, exact x=4..115, z=4..99)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      const isPath = x >= 50 && x <= 70 && z >= 82;
      let fn = P_COBBLE;
      if (isBorder) fn = P_FIELDSTONE_DK;
      else if (isPath) fn = P_LIMESTONE;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_FIELDSTONE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // 2. Raised Fieldstone Foundation Plinth (x = 18..102, z = 14..78, y = 2..6)
  for (let x = 18; x <= 102; x++) {
    for (let z = 14; z <= 78; z++) {
      for (let y = 2; y <= 6; y++) {
        const isEdge = x <= 20 || x >= 100 || z <= 16 || z >= 76;
        const fn = y === 6 && !isEdge ? P_OAK : (isEdge ? P_FIELDSTONE_DK : P_FIELDSTONE);
        g.set(x, y, z, fn(x, y, z), y === 6 && !isEdge ? 'wood_planks' : 'stone_masonry');
      }
    }
  }
  // Stepped corner ashlar quoins
  for (const qx of [18, 99]) {
    for (const qz of [14, 75]) {
      g.box(qx, 2, qz, qx + 3, 18, qz + 3, P_LIMESTONE, 'stone_masonry');
    }
  }

  // 3. Front (+Z) Stone-Stepped Pediment Portico Porch (x = 46..74, z = 78..94, y = 2..46)
  g.box(46, 2, 78, 74, 6, 92, P_FIELDSTONE, 'stone_masonry');
  g.box(47, 6, 78, 73, 6, 91, P_LIMESTONE, 'stone_masonry');
  // 5-step ceremonial front stone staircase (z = 92..97)
  for (let s = 0; s < 5; s++) {
    g.box(50, 2, 92 + s, 70, 6 - s, 92 + s, P_LIMESTONE, 'stone_masonry');
  }
  // Cheek walls & bronze-capped newel posts
  for (const sx of [47, 71]) {
    g.box(sx, 2, 92, sx + 2, 10, 97, P_FIELDSTONE_LT, 'stone_masonry');
    g.box(sx, 11, 95, sx + 2, 12, 97, P_BRONZE, 'forged_metal');
  }
  // Twin stone-and-oak portico columns (x = 48, 72, z = 91)
  for (const cx of [48, 72]) {
    g.box(cx - 1, 7, 89, cx + 1, 13, 92, P_LIMESTONE, 'stone_masonry');
    g.box(cx - 1, 14, 90, cx + 1, 33, 92, P_OAK_DK, 'wood_planks');
    // Glowing porch storm lantern bracket (2x3x2 emissive_glow)
    g.box(cx - 1, 24, 93, cx, 26, 94, P_LANTERN_GLOW, 'emissive_glow');
    g.box(cx - 1, 27, 92, cx, 27, 94, P_IRON_DK, 'forged_metal');
  }
  // Portico crossbeam & pitched gable porch roof (y = 33..45)
  g.box(46, 33, 78, 74, 35, 93, P_OAK_DK, 'wood_planks');
  // Bronze heraldic shield crest on porch pediment
  g.box(58, 36, 93, 62, 40, 94, P_BRONZE_BR, 'forged_metal');
  for (let dy = 0; dy <= 10; dy++) {
    const x0 = 45 + dy * 1.4;
    const x1 = 75 - dy * 1.4;
    if (x0 > x1) break;
    g.box(Math.round(x0), 35 + dy, 77, Math.round(x1), 35 + dy, 94, (dy & 1) === 0 ? P_THATCH : P_THATCH_DK, 'wood_planks');
  }

  // 4. East Courtyard Rainwater Cistern & Continuous Roof-Eaves Spout (x = 104..113, z = 64..74)
  g.box(103, 2, 63, 114, 6, 75, P_FIELDSTONE_LT, 'stone_masonry');
  for (let x = 105; x <= 112; x++) {
    for (let z = 65; z <= 73; z++) {
      g.clear(x, 6, z);
      g.clear(x, 5, z);
      g.clear(x, 4, z);
      g.clear(x, 3, z);
      const foam = Math.abs(x - 108) <= 1 && Math.abs(z - 69) <= 1;
      g.set(x, 5, z, (foam ? P_WATER_FM : P_WATER)(x, 5, z), 'water_surface');
    }
  }
  // Eaves spout & continuous falling rainwater arc from roof eave (y=64, x=104) into cistern (x=108, y=5)
  g.box(101, 63, 68, 105, 65, 70, P_BRONZE, 'forged_metal');
  for (let t = 0; t <= 32; t++) {
    const frac = t / 32;
    const x = Math.round(105 + frac * 3);
    const y = Math.round(64 - frac * frac * 59);
    g.box(x, Math.max(5, y - 5), 69, x, y, 69, P_WATER_FM, 'water_surface');
  }

  // 5. 1F Ground-Floor Council Hall Walls (x = 20..100, z = 16..76, y = 7..37)
  for (let y = 7; y <= 37; y++) {
    const isDado = y <= 16;
    const isBeam = y === 17 || y === 36 || y === 37;
    for (let x = 20; x <= 100; x++) {
      const isPost = (x - 20) % 16 === 0 || x === 20 || x === 100;
      const fn = isDado ? P_FIELDSTONE : (isBeam || isPost ? P_OAK_DK : P_PLASTER);
      const mat = isDado ? 'stone_masonry' : (isBeam || isPost ? 'wood_planks' : 'stone_masonry');
      // Front (+Z) & Rear (-Z) walls (2 voxels thick)
      g.box(x, y, 75, x, y, 76, fn, mat);
      g.box(x, y, 16, x, y, 17, fn, mat);
    }
    for (let z = 16; z <= 76; z++) {
      const isPost = (z - 16) % 15 === 0 || z === 16 || z === 76;
      const fn = isDado ? P_FIELDSTONE : (isBeam || isPost ? P_OAK_DK : P_PLASTER);
      const mat = isDado ? 'stone_masonry' : (isBeam || isPost ? 'wood_planks' : 'stone_masonry');
      g.box(20, y, z, 21, y, z, fn, mat);
      g.box(99, y, z, 100, y, z, fn, mat);
    }
  }
  // Carve +Z Main Arched Doorway (x = 54..66, y = 7..28, z = 75..76)
  for (let x = 54; x <= 66; x++) {
    for (let y = 7; y <= 28; y++) {
      const dx = x - CX;
      if (y > 22 && dx * dx + (y - 22) * (y - 22) > 36) continue;
      g.clear(x, y, 75);
      g.clear(x, y, 76);
    }
  }
  // Limestone voussoir surround around +Z doorway
  for (let x = 52; x <= 68; x++) {
    for (let y = 7; y <= 30; y++) {
      const dx = x - CX;
      const d = Math.hypot(dx, Math.max(0, y - 22));
      if (d >= 6.0 && d <= 8.0 && (y >= 22 || Math.abs(dx) >= 6)) {
        g.box(x, y, 75, x, y, 77, P_LIMESTONE, 'stone_masonry');
      }
    }
  }
  // Carve 1F Front (+Z) windows (x = 36, 84, y = 16..25)
  for (const wx of [36, 84]) {
    for (let x = wx - 4; x <= wx + 4; x++) {
      for (let y = 16; y <= 25; y++) {
        g.clear(x, y, 75);
        g.clear(x, y, 76);
      }
    }
    g.box(wx - 5, 15, 75, wx + 5, 15, 77, P_LIMESTONE, 'stone_masonry');
    g.box(wx - 5, 26, 75, wx + 5, 26, 77, P_OAK_DK, 'wood_planks');
  }

  // 6. Massive West Gable Stone Great Fireplace & Chimney Stack (x = 12..22, z = 38..54, y = 2..94)
  g.box(12, 2, 38, 22, 36, 54, P_FIELDSTONE_DK, 'stone_masonry');
  g.box(13, 37, 40, 21, 66, 52, P_FIELDSTONE, 'stone_masonry');
  g.box(14, 67, 42, 20, 91, 50, P_FIELDSTONE_LT, 'stone_masonry');
  g.box(13, 92, 41, 21, 94, 51, P_LIMESTONE, 'stone_masonry');
  // Hollow chimney flue at top & open 1F council hall hearth (x = 17..22, z = 41..51, y = 7..20)
  for (let y = 7; y <= 20; y++) {
    for (let z = 42; z <= 50; z++) {
      for (let x = 17; x <= 22; x++) {
        g.clear(x, y, z);
      }
    }
  }
  // Glowing hearth embers & fire core (3x4x5 emissive_glow) + carved timber mantelpiece
  g.box(18, 7, 44, 20, 10, 48, P_FIRE_GLOW, 'emissive_glow');
  g.box(21, 21, 39, 24, 23, 53, P_OAK_DK, 'wood_planks');
  // Twin glowing charter-seal runes on the council hall hearth piers (2x2x2 emissive_rune)
  g.box(22, 25, 40, 23, 26, 41, P_RUNE_GLOW, 'emissive_rune');
  g.box(22, 25, 51, 23, 26, 52, P_RUNE_GLOW, 'emissive_rune');

  // 1F Council Hall Oak Charter Table & Lord's High-Backed Chair
  g.box(46, 7, 43, 74, 12, 53, P_OAK, 'wood_planks');
  g.box(47, 13, 44, 73, 13, 52, P_OAK_LT, 'wood_planks');
  g.box(57, 7, 38, 63, 16, 41, P_OAK_DK, 'wood_planks');

  // 7. Continuous Interior Oak Staircase along East Wall (x = 88..98, z = 30..62, y = 6..38)
  for (let z = 30; z <= 62; z++) {
    const stepY = Math.min(38, 6 + (62 - z));
    g.box(88, 6, z, 98, stepY, z, P_OAK, 'wood_planks');
    g.box(88, stepY, z, 98, stepY, z, P_OAK_LT, 'wood_planks');
    // Stair rail along x = 88
    g.box(88, stepY + 1, z, 88, Math.min(43, stepY + 5), z, P_OAK_DK, 'wood_planks');
  }

  // 8. Four-Way Jettied Half-Timbered 2F Lord's Study & Retainer Quarters (x = 18..102, z = 14..78, y = 38..65)
  // Rhythmic carved oak knee-corbels supporting the overhang (y = 35..37)
  for (let x = 20; x <= 100; x += 8) {
    g.box(x, 35, 77, x + 1, 37, 78, P_OAK_DK, 'wood_planks');
    g.box(x, 35, 14, x + 1, 37, 15, P_OAK_DK, 'wood_planks');
  }
  for (let z = 16; z <= 76; z += 8) {
    g.box(18, 35, z, 19, 37, z + 1, P_OAK_DK, 'wood_planks');
    g.box(101, 35, z, 102, 37, z + 1, P_OAK_DK, 'wood_planks');
  }
  // 2F Planked Oak Floor (y = 38) with open stairwell hatch at x = 88..98, z = 30..62
  for (let x = 18; x <= 102; x++) {
    for (let z = 14; z <= 78; z++) {
      if (x >= 88 && x <= 98 && z >= 31 && z <= 63) continue;
      g.set(x, 38, z, P_OAK(x, 38, z), 'wood_planks');
    }
  }
  // 2F Half-timbered walls (y = 39..65)
  for (let y = 39; y <= 65; y++) {
    const isBeam = y === 39 || y === 52 || y === 64 || y === 65;
    for (let x = 18; x <= 102; x++) {
      const isPost = (x - 18) % 14 === 0 || x === 18 || x === 102;
      const fn = isBeam || isPost ? P_OAK_DK : P_PLASTER;
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(x, y, 77, x, y, 78, fn, mat);
      g.box(x, y, 14, x, y, 15, fn, mat);
    }
    for (let z = 14; z <= 78; z++) {
      const isPost = (z - 14) % 16 === 0 || z === 14 || z === 78;
      const fn = isBeam || isPost ? P_OAK_DK : P_PLASTER_DK;
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(18, y, z, 19, y, z, fn, mat);
      g.box(101, y, z, 102, y, z, fn, mat);
    }
  }
  // Carve 2F glazed windows on Front (+Z), Rear (-Z), and East (+X)
  for (const wx of [36, 84]) {
    for (const wz of [77, 14]) {
      for (let x = wx - 4; x <= wx + 4; x++) {
        for (let y = 46; y <= 55; y++) {
          g.clear(x, y, wz);
          g.clear(x, y, wz + 1);
        }
      }
      g.box(wx - 5, 45, wz - 1, wx + 5, 45, wz + 2, P_OAK_DK, 'wood_planks');
      g.box(wx - 5, 56, wz - 1, wx + 5, 56, wz + 2, P_OAK_DK, 'wood_planks');
    }
  }
  for (let z = 42; z <= 50; z++) {
    for (let y = 46; y <= 55; y++) {
      g.clear(101, y, z);
      g.clear(102, y, z);
    }
  }
  g.box(100, 45, 41, 103, 45, 51, P_OAK_DK, 'wood_planks');
  g.box(100, 56, 41, 103, 56, 51, P_OAK_DK, 'wood_planks');

  // 2F Retainer Beds & Lord's Study Desk
  for (const bx of [26, 44, 62]) {
    g.box(bx, 39, 18, bx + 9, 43, 27, P_OAK_DK, 'wood_planks');
    g.box(bx + 1, 44, 19, bx + 8, 45, 26, P_BED_CLOTH, 'stone_masonry');
  }

  // 9. Steep Pitched Thatch-and-Timber Gable Roof (y = 65..86, ridge along z = 46)
  for (let dy = 0; dy <= 20; dy++) {
    const z0 = 11 + Math.round(dy * 1.75);
    const z1 = 81 - Math.round(dy * 1.75);
    if (z0 > z1) break;
    // Gable end plaster infill triangles at x = 18..19 and x = 101..102
    g.box(18, 65 + dy, z0 + 2, 19, 65 + dy, z1 - 2, P_PLASTER, 'stone_masonry');
    g.box(101, 65 + dy, z0 + 2, 102, 65 + dy, z1 - 2, P_PLASTER, 'stone_masonry');
    // Overhanging thatched roof slopes (x = 15..105)
    const fn = (dy % 3 === 0) ? P_THATCH_DK : ((dy % 3 === 1) ? P_THATCH : P_THATCH_LT);
    g.box(15, 65 + dy, z0, 105, 65 + dy, z0 + 2, fn, 'wood_planks');
    g.box(15, 65 + dy, z1 - 2, 105, 65 + dy, z1, fn, 'wood_planks');
    // Dark-oak bargeboards at West & East gable ends
    g.box(15, 65 + dy, z0, 16, 65 + dy, z0 + 2, P_OAK_DK, 'wood_planks');
    g.box(15, 65 + dy, z1 - 2, 16, 65 + dy, z1, P_OAK_DK, 'wood_planks');
    g.box(104, 65 + dy, z0, 105, 65 + dy, z0 + 2, P_OAK_DK, 'wood_planks');
    g.box(104, 65 + dy, z1 - 2, 105, 65 + dy, z1, P_OAK_DK, 'wood_planks');
  }
  // Carved oak & bronze ridge cap (y = 85..86, z = 45..47)
  g.box(14, 85, 45, 106, 86, 47, P_OAK_DK, 'wood_planks');
  g.box(58, 86, 45, 62, 86, 47, P_BRONZE, 'forged_metal');

  // Front (+Z) Pitched Roof Dormer Window (x = 54..66, z = 68..81, y = 66..78)
  g.box(54, 66, 68, 66, 75, 81, P_PLASTER, 'stone_masonry');
  for (let x = 57; x <= 63; x++) {
    for (let y = 68; y <= 74; y++) {
      g.clear(x, y, 80);
      g.clear(x, y, 81);
    }
  }
  for (let dy = 0; dy <= 5; dy++) {
    g.box(53 + dy, 75 + dy, 66, 67 - dy, 75 + dy, 83, P_THATCH_DK, 'wood_planks');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptLordManorT1(g);

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    waterLayout,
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
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
});
