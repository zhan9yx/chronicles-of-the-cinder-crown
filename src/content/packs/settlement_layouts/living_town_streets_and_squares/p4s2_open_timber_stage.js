/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_open_timber_stage.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c8_str_open_timber_stage` - 露天木戏台 (Open-Air Camphor Timber Stage).
 *
 * Upgraded carved stone-and-camphor open-air town performance stage featuring:
 *  1. Ground-flush cobblestone festival plaza skirt (`y = 0..1`, `groundOffsetY = 0`),
 *     dressed-stone raised stage podium (`1.4m`) with blind relieving arches,
 *     under-stage prop locker, continuous west/east side access stairs, front
 *     spectator benches, and warm front footlight lantern boxes (`emissive_glow`).
 *  2. Four crimson-lacquered camphor stage pillars on drum-stone plinths, carved
 *     camphor backdrop screen with twin arched actor portals, gilded opera frieze
 *     crest (`emissive_rune`), and enclosed walkable backstage dressing hall with
 *     glazed lattice windows (`glassPanes`).
 *  3. Sweeping two-tiered glazed-tile flying-eave hipped canopy roof, hanging
 *     octagonal eave lanterns (`emissive_glow`), crimson stage curtains and
 *     festival banners (`clothParts`), and four local-space kinetic mechanisms
 *     (`kineticParts`, zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_open_timber_stage';

const VS = 0.1;
const DIM_X = 128;
const DIM_Y = 96;
const DIM_Z = 96;

const OCC_MIN_X = 4;
const OCC_MAX_X = 123;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 91;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 64.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 48.0
const CX = 64;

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
const P_GRANITE = paint('ashlar', 0x7b7f86);
const P_GRANITE_DK = paint('ashlar', 0x52565d);
const P_GRANITE_LT = paint('ashlar', 0xa0a4ab);
const P_LIMESTONE = paint('ashlar', 0xd6cebc);
const P_COBBLE = paint('ashlar', 0x898479);
const P_TILE_DK = paint('tile', 0x26444c);
const P_TILE = paint('tile', 0x365c66);
const P_TILE_LT = paint('tile', 0x487682);
const P_CAMPHOR_DK = paint('timber', 0x54321c);
const P_CAMPHOR = paint('timber', 0x804f2d);
const P_CAMPHOR_LT = paint('timber', 0xa66d41);
const P_LACQUER_RED = paint('timber', 0x8c2320);
const P_LACQUER_DK = paint('timber', 0x631614);
const P_PLASTER = paint('plaster', 0xe8dfc9);
const P_IRON_DK = paint('metal', 0x2d3238);
const P_BRONZE = paint('metal', 0xb88934);
const P_GOLD = paint('metal', 0xe6b44c);
const P_LANTERN_GLOW = paint('metal', 0xffd272);
const P_FOOTLIGHT_GLOW = paint('metal', 0xffa846);
const P_RUNE_GLOW = paint('metal', 0x64dcff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 803,
  name: '露天木戏台',
  nameEn: 'Open-Air Camphor Timber Stage',
  lore: '垫高雕石台基托起的樟木重檐露天戏台，四根朱漆大柱悬挂彩幔风灯，台前设暖光脚灯与暗格道具库，后台雕花屏风开出将入相双拱门通往化妆厢房。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'open_timber_stage',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['town_street', 'plaza_focus', 'open_stage', 'folk_opera']),
  scene: Object.freeze({
    districtRole: 'festival_square',
    peakHours: '15:00-22:00',
    ambientNpcRoles: Object.freeze(['troupe_actor', 'stagehand', 'street_spectator']),
    acousticMoodTag: 'wooden_clapper_drum_echo',
  }),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 110,
  c: 14,
  d: 78,
  mid: CX,
  grade: 14,
  plate: 53,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.9]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 1.4,
    z: toLocalZ(78),
    widthMeters: 8.0,
    heightMeters: 3.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_camphor_performance_stage',
      name: '前部樟木露天主戏台',
      story: 1,
      floorY: 1.4,
      ceilingY: 5.3,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -0.2, maxZ: 2.8 }),
    }),
    Object.freeze({
      id: 'backstage_dressing_hall',
      name: '后台检场与化妆通廊',
      story: 1,
      floorY: 1.4,
      ceilingY: 5.3,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -3.0, maxZ: -0.5 }),
    }),
  ]),
});

// ---- Glass Panes (4 backstage lattice dressing-hall windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(44), toLocalY(31), toLocalZ(15.5)]), size: Object.freeze([1.1, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(31), toLocalZ(15.5)]), size: Object.freeze([1.1, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(19.5), toLocalY(31), toLocalZ(28)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(108.5), toLocalY(31), toLocalZ(28)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b0, opacity: 0.44 }),
]);

// ---- Cloth Parts (6 crimson stage curtains, portal drapes & festival banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(27), toLocalY(34), toLocalZ(74.5)]), size: Object.freeze([1.2, 3.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c1f22, pin: 'top', amplitude: 0.07, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(101), toLocalY(34), toLocalZ(74.5)]), size: Object.freeze([1.2, 3.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c1f22, pin: 'top', amplitude: 0.07, phase: 1.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(26), toLocalZ(45.5)]), size: Object.freeze([1.1, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd19c36, pin: 'top', amplitude: 0.05, phase: 2.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(26), toLocalZ(45.5)]), size: Object.freeze([1.1, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd19c36, pin: 'top', amplitude: 0.05, phase: 3.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(16), toLocalY(38), toLocalZ(78.5)]), size: Object.freeze([0.6, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8292b, pin: 'top', amplitude: 0.08, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(112), toLocalY(38), toLocalZ(78.5)]), size: Object.freeze([0.6, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8292b, pin: 'top', amplitude: 0.08, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'understage_prop_door',
    node: 'understage_prop_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(58), toLocalY(2), toLocalZ(77)]),
    position: Object.freeze([toLocalX(58), toLocalY(2), toLocalZ(77)]),
    rangeRad: 1.4,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'stage_gong_frame',
    node: 'stage_gong_frame',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(98), toLocalY(32), toLocalZ(56)]),
    position: Object.freeze([toLocalX(98), toLocalY(32), toLocalZ(56)]),
    rangeRad: 0.25,
    speed: 1.9,
  }),
  Object.freeze({
    id: 'proscenium_lantern_center',
    node: 'proscenium_lantern_center',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(64), toLocalY(52), toLocalZ(78)]),
    position: Object.freeze([toLocalX(64), toLocalY(52), toLocalZ(78)]),
    rangeRad: 0.16,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'stage_ridge_finial_vane',
    node: 'stage_ridge_finial_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(64), toLocalY(84), toLocalZ(45)]),
    position: Object.freeze([toLocalX(64), toLocalY(84), toLocalZ(45)]),
    rangeRad: 0.85,
    speed: 0.8,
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
    makeSocket('sock_stage_west_stairs', toLocalX(6), toLocalY(2), toLocalZ(48), toLocalX(18), toLocalY(14), toLocalZ(48), toLocalX(4), toLocalY(2), toLocalZ(48)),
    makeSocket('sock_understage_prop_door', toLocalX(64), toLocalY(2), toLocalZ(83), toLocalX(64), toLocalY(2), toLocalZ(78), toLocalX(64), toLocalY(2), toLocalZ(84), 'understage_prop_door'),
    makeSocket('sock_stage_center_mark', toLocalX(64), toLocalY(14), toLocalZ(64), toLocalX(64), toLocalY(14), toLocalZ(60), toLocalX(64), toLocalY(14), toLocalZ(66)),
    makeSocket('sock_spectator_bench', toLocalX(40), toLocalY(2), toLocalZ(90), toLocalX(40), toLocalY(2), toLocalZ(86), toLocalX(40), toLocalY(2), toLocalZ(91)),
    makeSocket('sock_footlight_box', toLocalX(52), toLocalY(14), toLocalZ(73), toLocalX(52), toLocalY(14), toLocalZ(76), toLocalX(52), toLocalY(14), toLocalZ(71)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_stage_entry',
      kind: 'door',
      socket: 'sock_stage_west_stairs',
      at: Object.freeze([toLocalX(18), toLocalY(22), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_prop_locker_ctrl',
      kind: 'control',
      socket: 'sock_understage_prop_door',
      node: 'understage_prop_door',
      at: Object.freeze([toLocalX(64), toLocalY(8), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'port_stage_counter',
      kind: 'counter',
      socket: 'sock_stage_center_mark',
      at: Object.freeze([toLocalX(64), toLocalY(18), toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'port_spectator_seat',
      kind: 'seat',
      socket: 'sock_spectator_bench',
      at: Object.freeze([toLocalX(40), toLocalY(6), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'port_footlight_light',
      kind: 'light',
      socket: 'sock_footlight_box',
      at: Object.freeze([toLocalX(52), toLocalY(16), toLocalZ(79)]),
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
function buildPropDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(14, 11, 3, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 12, 9, 1, P_CAMPHOR_DK, 'wood_planks');
  sg.box(1, 2, 0, 12, 3, 2, P_IRON_DK, 'forged_metal');
  sg.box(1, 7, 0, 12, 8, 2, P_IRON_DK, 'forged_metal');
  sg.box(10, 4, 0, 11, 5, 2, P_GOLD, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, 0, 0);
}

function buildStageGongBuffers(lodStep) {
  const sg = new VoxelCraftGrid(9, 10, 3, { voxelSizeMeters: VS });
  sg.box(4, 7, 1, 4, 9, 1, P_IRON_DK, 'forged_metal');
  for (let x = 1; x <= 7; x++) {
    for (let y = 1; y <= 7; y++) {
      const d = Math.hypot(x - 4, y - 4);
      if (d <= 3.3) {
        sg.set(x, y, 1, (d <= 1.3 ? P_GOLD : P_BRONZE)(x, y, 1), 'forged_metal');
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function buildProsceniumLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VS });
  sg.box(3, 7, 3, 4, 9, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 6, 2, 5, 6, 5, P_LACQUER_RED, 'wood_planks');
  sg.box(2, 2, 2, 5, 5, 5, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 5, 1, 5, P_GOLD, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function buildStageFinialVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(15, 9, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 7, cz, P_BRONZE, 'forged_metal');
  sg.box(2, 5, cz, 12, 5, cz, P_GOLD, 'forged_metal');
  sg.box(10, 4, cz, 13, 6, cz, P_GOLD, 'forged_metal');
  sg.box(1, 4, cz, 3, 7, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'understage_prop_door',
      isBone: true,
      position: [toLocalX(58), toLocalY(2), toLocalZ(77)],
      pivot: [toLocalX(58), toLocalY(2), toLocalZ(77)],
      rotation: [0, 0, 0],
      buffers: buildPropDoorBuffers(lodStep),
    },
    {
      name: 'stage_gong_frame',
      isBone: true,
      position: [toLocalX(98), toLocalY(32), toLocalZ(56)],
      pivot: [toLocalX(98), toLocalY(32), toLocalZ(56)],
      rotation: [0, 0, 0],
      buffers: buildStageGongBuffers(lodStep),
    },
    {
      name: 'proscenium_lantern_center',
      isBone: true,
      position: [toLocalX(64), toLocalY(52), toLocalZ(78)],
      pivot: [toLocalX(64), toLocalY(52), toLocalZ(78)],
      rotation: [0, 0, 0],
      buffers: buildProsceniumLanternBuffers(lodStep),
    },
    {
      name: 'stage_ridge_finial_vane',
      isBone: true,
      position: [toLocalX(64), toLocalY(84), toLocalZ(45)],
      pivot: [toLocalX(64), toLocalY(84), toLocalZ(45)],
      rotation: [0, 0, 0],
      buffers: buildStageFinialVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptOpenTimberStage(g) {
  // 1. Ground-flush Cobblestone Festival Plaza Skirt (y = 0..1, exact x=4..123, z=4..91)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      let fn = P_COBBLE;
      if (isBorder) fn = P_GRANITE_DK;
      else if (((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0) fn = P_GRANITE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // Front Spectator Timber Benches (z = 84..88)
  for (const [bx0, bx1] of [[24, 54], [74, 104]]) {
    g.box(bx0, 2, 85, bx0 + 2, 5, 87, P_CAMPHOR_DK, 'wood_planks');
    g.box(bx1 - 2, 2, 85, bx1, 5, 87, P_CAMPHOR_DK, 'wood_planks');
    g.box(bx0, 5, 84, bx1, 6, 88, P_CAMPHOR_LT, 'wood_planks');
  }

  // 2. Dressed-Stone Raised Stage Podium (x = 18..110, z = 14..78, y = 2..14)
  for (let x = 18; x <= 110; x++) {
    for (let z = 14; z <= 78; z++) {
      for (let y = 2; y <= 13; y++) {
        const isCap = y === 13;
        const isBase = y <= 4;
        const fn = isCap ? P_LIMESTONE : (isBase ? P_GRANITE_DK : P_GRANITE);
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
      // Polished camphor plank deck at y = 14
      const plank = (x % 4 === 0) ? P_CAMPHOR : P_CAMPHOR_LT;
      g.set(x, 14, z, plank(x, 14, z), 'wood_planks');
    }
  }
  // Corner ashlar quoins & 3 recessed blind relieving arches on +Z front plinth
  for (const qx of [18, 107]) {
    g.box(qx, 2, 76, qx + 3, 14, 79, P_LIMESTONE, 'stone_masonry');
  }
  for (const ax of [34, 64, 94]) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let y = 2; y <= 11; y++) {
        if (y > 7 && dx * dx + (y - 7) * (y - 7) > 25) continue;
        g.clear(ax + dx, y, 77);
        g.clear(ax + dx, y, 78);
      }
    }
    // Recessed dark wood prop locker back in center arch
    if (ax === 64) {
      g.box(58, 2, 75, 70, 11, 76, P_CAMPHOR_DK, 'wood_planks');
    }
  }
  // 4 Warm Front Footlight Lantern Boxes along stage front edge (z = 78..80, y = 14..16)
  for (const fx of [30, 52, 76, 98]) {
    g.box(fx - 2, 14, 77, fx + 2, 14, 80, P_BRONZE, 'forged_metal');
    g.box(fx - 1, 15, 78, fx, 16, 79, P_FOOTLIGHT_GLOW, 'emissive_glow');
    g.box(fx - 2, 15, 80, fx + 2, 16, 80, P_IRON_DK, 'forged_metal');
  }

  // Continuous West & East Stone-and-Timber Side Access Stairs (y = 2..14)
  for (let s = 0; s < 12; s++) {
    const sy = 2 + s;
    // West stair ascending East from x = 6 to x = 17
    g.box(6 + s, 2, 38, 6 + s, sy, 54, P_GRANITE_LT, 'stone_masonry');
    g.box(6 + s, sy, 38, 6 + s, sy, 54, P_LIMESTONE, 'stone_masonry');
    g.box(6 + s, sy + 1, 38, 6 + s, sy + 5, 39, P_CAMPHOR_DK, 'wood_planks');
    g.box(6 + s, sy + 1, 53, 6 + s, sy + 5, 54, P_CAMPHOR_DK, 'wood_planks');
    // East stair ascending West from x = 122 to x = 111
    g.box(122 - s, 2, 38, 122 - s, sy, 54, P_GRANITE_LT, 'stone_masonry');
    g.box(122 - s, sy, 38, 122 - s, sy, 54, P_LIMESTONE, 'stone_masonry');
    g.box(122 - s, sy + 1, 38, 122 - s, sy + 5, 39, P_CAMPHOR_DK, 'wood_planks');
    g.box(122 - s, sy + 1, 53, 122 - s, sy + 5, 54, P_CAMPHOR_DK, 'wood_planks');
  }

  // 3. Four Crimson-Lacquered Stage Pillars, Carved Backdrop Screen & Backstage Hall (y = 15..53)
  for (const px of [22, 106]) {
    for (const pz of [74, 46]) {
      g.box(px - 2, 15, pz - 2, px + 2, 18, pz + 2, P_LIMESTONE, 'stone_masonry');
      g.box(px - 1, 19, pz - 1, px + 1, 53, pz + 1, P_LACQUER_RED, 'wood_planks');
      g.box(px - 3, 49, pz - 3, px + 3, 50, pz + 3, P_GOLD, 'forged_metal');
      g.box(px - 4, 51, pz - 4, px + 4, 52, pz + 4, P_LACQUER_DK, 'wood_planks');
    }
  }
  // Open carved side balustrades on front stage wings (z = 56..74)
  for (const sx of [21, 107]) {
    g.box(sx, 15, 56, sx, 22, 74, P_LACQUER_DK, 'wood_planks');
    g.box(sx, 22, 56, sx, 23, 74, P_GOLD, 'forged_metal');
  }
  // East stage wooden gong stand frame supporting stage_gong_frame at (98, 32, 56)
  g.box(94, 15, 55, 95, 33, 57, P_CAMPHOR_DK, 'wood_planks');
  g.box(101, 15, 55, 102, 33, 57, P_CAMPHOR_DK, 'wood_planks');
  g.box(93, 33, 55, 103, 34, 57, P_LACQUER_RED, 'wood_planks');

  // Carved Camphor Backdrop Screen (x = 20..108, z = 43..45, y = 15..52)
  g.box(20, 15, 43, 108, 52, 45, P_CAMPHOR_DK, 'wood_planks');
  g.box(46, 18, 45, 82, 46, 45, P_LACQUER_RED, 'wood_planks');
  g.box(48, 20, 45, 80, 44, 45, P_CAMPHOR, 'wood_planks');
  // Gilded opera frieze plaque & glowing stage rune crest (2x2x2 emissive_rune)
  g.box(50, 39, 45, 78, 43, 46, P_GOLD, 'forged_metal');
  g.box(CX - 1, 40, 45, CX, 41, 46, P_RUNE_GLOW, 'emissive_rune');
  // Twin Arched Actor Portals ("出将" West x=32..44, "入相" East x=84..96)
  for (const px of [38, 90]) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let y = 15; y <= 34; y++) {
        if (y > 29 && dx * dx + (y - 29) * (y - 29) > 25) continue;
        g.clear(px + dx, y, 43);
        g.clear(px + dx, y, 44);
        g.clear(px + dx, y, 45);
      }
    }
    g.box(px - 6, 35, 45, px + 6, 36, 46, P_GOLD, 'forged_metal');
  }

  // Enclosed Backstage Dressing Hall Walls (x = 20..108, z = 16..43, y = 15..53)
  for (let y = 15; y <= 53; y++) {
    const isDado = y <= 24;
    const isBeam = y === 25 || y === 52 || y === 53;
    for (let x = 20; x <= 108; x++) {
      const isPost = (x - 20) % 22 === 0 || x === 20 || x === 108;
      const fn = isDado ? P_CAMPHOR_DK : (isBeam || isPost ? P_LACQUER_DK : P_PLASTER);
      const mat = isDado || isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(x, y, 16, x, y, 17, fn, mat);
    }
    for (let z = 16; z <= 43; z++) {
      const isPost = z === 16 || z === 30 || z === 43;
      const fn = isDado ? P_CAMPHOR_DK : (isBeam || isPost ? P_LACQUER_DK : P_PLASTER);
      const mat = isDado || isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(20, y, z, 21, y, z, fn, mat);
      g.box(107, y, z, 108, y, z, fn, mat);
    }
  }
  // Carve 4 backstage lattice windows
  for (const wx of [44, 84]) {
    for (let x = wx - 5; x <= wx + 5; x++) {
      for (let y = 26; y <= 35; y++) {
        g.clear(x, y, 16);
        g.clear(x, y, 17);
      }
    }
    g.box(wx - 6, 25, 15, wx + 6, 25, 18, P_CAMPHOR_DK, 'wood_planks');
    g.box(wx - 6, 36, 15, wx + 6, 36, 18, P_CAMPHOR_DK, 'wood_planks');
  }
  for (const sx of [20, 107]) {
    for (let z = 24; z <= 32; z++) {
      for (let y = 26; y <= 35; y++) {
        g.clear(sx, y, z);
        g.clear(sx + 1, y, z);
      }
    }
  }
  // Backstage costume chests & makeup table
  g.box(50, 15, 20, 78, 22, 26, P_CAMPHOR, 'wood_planks');
  g.box(26, 15, 20, 38, 21, 27, P_LACQUER_DK, 'wood_planks');

  // Front Proscenium Crossbeam & Carved Clerestory Frieze (z = 73..76, y = 48..53)
  g.box(20, 51, 73, 108, 53, 76, P_LACQUER_RED, 'wood_planks');
  g.box(22, 48, 74, 106, 49, 75, P_GOLD, 'forged_metal');
  for (let x = 26; x <= 102; x += 6) {
    g.box(x, 49, 74, x + 1, 51, 75, P_LACQUER_DK, 'wood_planks');
  }

  // 4. Sweeping Two-Tiered Glazed-Tile Upturned Canopy Roof (y = 53..84)
  for (let dy = 0; dy <= 13; dy++) {
    const x0 = 10 + dy * 1.6;
    const x1 = 118 - dy * 1.6;
    const z0 = 8 + dy * 1.2;
    const z1 = 84 - dy * 1.2;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_TILE_DK : ((dy % 3 === 1) ? P_TILE : P_TILE_LT);
    g.box(Math.round(x0), 53 + dy, Math.round(z0), Math.round(x1), 53 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Upturned gilded flying-eave corner tips + 4 Corner Hanging Stage Lanterns (emissive_glow 2x3x2)
  for (const ex of [11, 116]) {
    for (const ez of [9, 82]) {
      g.box(ex, 54, ez, ex + 1, 57, ez + 1, P_GOLD, 'forged_metal');
      const lx = ex === 11 ? 16 : 111;
      const lz = ez === 9 ? 14 : 77;
      g.box(lx, 51, lz, lx + 1, 53, lz + 1, P_IRON_DK, 'forged_metal');
      g.box(lx, 48, lz, lx + 1, 50, lz + 1, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 47, lz, lx + 1, 47, lz + 1, P_GOLD, 'forged_metal');
    }
  }
  // Clerestory Opera Monitor Collar (x = 30..98, z = 22..68, y = 66..71)
  g.box(30, 66, 22, 98, 71, 68, P_LACQUER_DK, 'wood_planks');
  for (let x = 36; x <= 90; x += 8) {
    g.box(x, 67, 67, x + 2, 70, 68, P_LANTERN_GLOW, 'emissive_glow');
    g.box(x, 67, 22, x + 2, 70, 23, P_LANTERN_GLOW, 'emissive_glow');
  }
  // Upper Hipped Glazed-Tile Roof (y = 71..82)
  for (let dy = 0; dy <= 10; dy++) {
    const x0 = 24 + dy * 2.5;
    const x1 = 104 - dy * 2.5;
    const z0 = 18 + dy * 2.4;
    const z1 = 72 - dy * 2.4;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_TILE_DK : P_TILE;
    g.box(Math.round(x0), 71 + dy, Math.round(z0), Math.round(x1), 71 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Bronze & Gold Ridge Beam + Center Finial Pedestal (y = 82..84)
  g.box(46, 82, 44, 82, 83, 46, P_BRONZE, 'forged_metal');
  g.box(62, 83, 43, 66, 84, 47, P_GOLD, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptOpenTimberStage(g);

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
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
