/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_open_timber_stage.js
 * Phase 4 P4S2 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Architectural Module:
 * `c8_str_open_timber_stage` - 露天木戏台 (Open-Air Camphor Timber Stage).
 *
 * Upgraded 6.25cm (0.0625m) carved stone-and-camphor open-air town performance stage featuring:
 *  1. Ground-flush cobblestone festival plaza skirt (`y = 0..2`, `groundOffsetY = 0`),
 *     dressed-stone raised stage podium (`1.375m`) with `ArchitecturalRelief` blind relieving
 *     arches (`wallFrame` + `archRing`), under-stage prop locker, continuous 19-step west/east
 *     side access stairs, front spectator benches, and warm front footlight lantern boxes.
 *  2. Four crimson-lacquered camphor stage pillars on drum-stone plinths with gilded bracket
 *     capitals, carved camphor backdrop screen with `ArchitecturalRelief` (`steppedPier` +
 *     `archRing`) twin arched actor portals, gilded opera frieze crest (`emissive_rune`), and
 *     enclosed walkable backstage dressing hall with arched glazed lattice windows (`glassPanes`).
 *  3. Sweeping two-tiered glazed-tile flying-eave hipped canopy roof, hanging octagonal eave
 *     lanterns (`emissive_glow`), crimson stage curtains and festival banners (`clothParts`),
 *     and four local-space kinetic mechanisms (`kineticParts`, zero double-offset).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_open_timber_stage';

const VS = 0.0625; // 16 voxels/m (6.25cm Unified Variant B)
const DIM_X = 205;
const DIM_Y = 154;
const DIM_Z = 154;

const OCC_MIN_X = 6;
const OCC_MAX_X = 197;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 146;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 102.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 76.5
const CX = 102;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions (VoxelV3SurfaceCraft) ----
const P_GRANITE_DAMP = paint('ashlar', 0x45494e);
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
const P_PLASTER_EAVE = paint('plaster', 0xd4cbb5);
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
  a: 29,
  b: 176,
  c: 22,
  d: 125,
  mid: CX,
  grade: 22,
  plate: 85,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.9375]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 1.375,
    z: toLocalZ(125),
    widthMeters: 8.0,
    heightMeters: 3.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_camphor_performance_stage',
      name: '前部樟木露天主戏台',
      story: 1,
      floorY: 1.375,
      ceilingY: 5.3125,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -0.2, maxZ: 2.8 }),
    }),
    Object.freeze({
      id: 'backstage_dressing_hall',
      name: '后台检场与化妆通廊',
      story: 1,
      floorY: 1.375,
      ceilingY: 5.3125,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -3.0, maxZ: -0.5 }),
    }),
  ]),
});

// ---- Glass Panes (4 backstage lattice dressing-hall windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(70), toLocalY(50), toLocalZ(25)]), size: Object.freeze([1.1, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(134), toLocalY(50), toLocalZ(25)]), size: Object.freeze([1.1, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(31.5), toLocalY(50), toLocalZ(45)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b0, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(173.5), toLocalY(50), toLocalZ(45)]), size: Object.freeze([1.0, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b0, opacity: 0.44 }),
]);

// ---- Cloth Parts (6 crimson stage curtains, portal drapes & festival banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(43), toLocalY(54), toLocalZ(119)]), size: Object.freeze([1.2, 3.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c1f22, pin: 'top', amplitude: 0.07, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(162), toLocalY(54), toLocalZ(119)]), size: Object.freeze([1.2, 3.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c1f22, pin: 'top', amplitude: 0.07, phase: 1.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(61), toLocalY(42), toLocalZ(73)]), size: Object.freeze([1.1, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd19c36, pin: 'top', amplitude: 0.05, phase: 2.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(144), toLocalY(42), toLocalZ(73)]), size: Object.freeze([1.1, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd19c36, pin: 'top', amplitude: 0.05, phase: 3.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(61), toLocalZ(126)]), size: Object.freeze([0.6, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8292b, pin: 'top', amplitude: 0.08, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(179), toLocalY(61), toLocalZ(126)]), size: Object.freeze([0.6, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8292b, pin: 'top', amplitude: 0.08, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'understage_prop_door',
    node: 'understage_prop_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(93), toLocalY(3), toLocalZ(123)]),
    position: Object.freeze([toLocalX(93), toLocalY(3), toLocalZ(123)]),
    rangeRad: 1.4,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'stage_gong_frame',
    node: 'stage_gong_frame',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(157), toLocalY(51), toLocalZ(90)]),
    position: Object.freeze([toLocalX(157), toLocalY(51), toLocalZ(90)]),
    rangeRad: 0.25,
    speed: 1.9,
  }),
  Object.freeze({
    id: 'proscenium_lantern_center',
    node: 'proscenium_lantern_center',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(83), toLocalZ(125)]),
    position: Object.freeze([toLocalX(CX), toLocalY(83), toLocalZ(125)]),
    rangeRad: 0.16,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'stage_ridge_finial_vane',
    node: 'stage_ridge_finial_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(135), toLocalZ(72)]),
    position: Object.freeze([toLocalX(CX), toLocalY(135), toLocalZ(72)]),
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
    makeSocket('sock_stage_west_stairs', toLocalX(10), toLocalY(3), toLocalZ(77), toLocalX(29), toLocalY(22), toLocalZ(77), toLocalX(6), toLocalY(3), toLocalZ(77)),
    makeSocket('sock_understage_prop_door', toLocalX(CX), toLocalY(3), toLocalZ(133), toLocalX(CX), toLocalY(3), toLocalZ(125), toLocalX(CX), toLocalY(3), toLocalZ(134), 'understage_prop_door'),
    makeSocket('sock_stage_center_mark', toLocalX(CX), toLocalY(22), toLocalZ(102), toLocalX(CX), toLocalY(22), toLocalZ(96), toLocalX(CX), toLocalY(22), toLocalZ(106)),
    makeSocket('sock_spectator_bench', toLocalX(64), toLocalY(3), toLocalZ(144), toLocalX(64), toLocalY(3), toLocalZ(138), toLocalX(64), toLocalY(3), toLocalZ(146)),
    makeSocket('sock_footlight_box', toLocalX(83), toLocalY(22), toLocalZ(117), toLocalX(83), toLocalY(22), toLocalZ(122), toLocalX(83), toLocalY(22), toLocalZ(114)),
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
      at: Object.freeze([toLocalX(29), toLocalY(35), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'port_prop_locker_ctrl',
      kind: 'control',
      socket: 'sock_understage_prop_door',
      node: 'understage_prop_door',
      at: Object.freeze([toLocalX(CX), toLocalY(13), toLocalZ(123)]),
    }),
    Object.freeze({
      id: 'port_stage_counter',
      kind: 'counter',
      socket: 'sock_stage_center_mark',
      at: Object.freeze([toLocalX(CX), toLocalY(29), toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'port_spectator_seat',
      kind: 'seat',
      socket: 'sock_spectator_bench',
      at: Object.freeze([toLocalX(64), toLocalY(10), toLocalZ(138)]),
    }),
    Object.freeze({
      id: 'port_footlight_light',
      kind: 'light',
      socket: 'sock_footlight_box',
      at: Object.freeze([toLocalX(83), toLocalY(26), toLocalZ(126)]),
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
  const sg = new VoxelCraftGrid(22, 18, 5, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 19, 15, 2, P_CAMPHOR_DK, 'wood_planks');
  sg.box(2, 3, 1, 19, 5, 3, P_IRON_DK, 'forged_metal');
  sg.box(2, 11, 1, 19, 13, 3, P_IRON_DK, 'forged_metal');
  sg.box(16, 6, 1, 18, 8, 3, P_GOLD, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, 0, 0);
}

function buildStageGongBuffers(lodStep) {
  const sg = new VoxelCraftGrid(14, 16, 5, { voxelSizeMeters: VS });
  sg.box(6, 11, 2, 7, 15, 2, P_IRON_DK, 'forged_metal');
  for (let x = 2; x <= 11; x++) {
    for (let y = 2; y <= 11; y++) {
      const d = Math.hypot(x - 6.5, y - 6.5);
      if (d <= 5.2) {
        sg.set(x, y, 2, (d <= 2.1 ? P_GOLD : P_BRONZE)(x, y, 2), 'forged_metal');
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function buildProsceniumLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(13, 16, 13, { voxelSizeMeters: VS });
  sg.box(5, 11, 5, 7, 15, 7, P_IRON_DK, 'forged_metal');
  sg.box(3, 10, 3, 9, 10, 9, P_LACQUER_RED, 'wood_planks');
  sg.box(3, 3, 3, 9, 9, 9, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(3, 1, 3, 9, 2, 9, P_GOLD, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function buildStageFinialVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 14, 6, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 3;
  sg.box(cx, 0, cz, cx + 1, 11, cz, P_BRONZE, 'forged_metal');
  sg.box(3, 8, cz, 20, 9, cz, P_GOLD, 'forged_metal');
  sg.box(16, 6, cz, 21, 10, cz, P_GOLD, 'forged_metal');
  sg.box(2, 6, cz, 5, 11, cz, P_BRONZE, 'forged_metal');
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
      position: [toLocalX(93), toLocalY(3), toLocalZ(123)],
      pivot: [toLocalX(93), toLocalY(3), toLocalZ(123)],
      rotation: [0, 0, 0],
      buffers: buildPropDoorBuffers(lodStep),
    },
    {
      name: 'stage_gong_frame',
      isBone: true,
      position: [toLocalX(157), toLocalY(51), toLocalZ(90)],
      pivot: [toLocalX(157), toLocalY(51), toLocalZ(90)],
      rotation: [0, 0, 0],
      buffers: buildStageGongBuffers(lodStep),
    },
    {
      name: 'proscenium_lantern_center',
      isBone: true,
      position: [toLocalX(CX), toLocalY(83), toLocalZ(125)],
      pivot: [toLocalX(CX), toLocalY(83), toLocalZ(125)],
      rotation: [0, 0, 0],
      buffers: buildProsceniumLanternBuffers(lodStep),
    },
    {
      name: 'stage_ridge_finial_vane',
      isBone: true,
      position: [toLocalX(CX), toLocalY(135), toLocalZ(72)],
      pivot: [toLocalX(CX), toLocalY(135), toLocalZ(72)],
      rotation: [0, 0, 0],
      buffers: buildStageFinialVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (0.0625m / 16 voxels/m) ----
function sculptOpenTimberStage(g) {
  // 1. Ground-flush Cobblestone Festival Plaza Skirt (y = 0..2, exact x=6..197 = 12.0m, z=6..146 = 8.8125m)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 3 || x >= OCC_MAX_X - 3 || z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      let fn = P_COBBLE;
      if (isBorder) fn = P_GRANITE_DK;
      else if (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0) fn = P_GRANITE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      g.set(x, 2, z, fn(x, 2, z), 'stone_masonry');
    }
  }

  // Front Spectator Timber Benches (z = 134..141)
  for (const [bx0, bx1] of [[38, 86], [118, 166]]) {
    g.box(bx0, 3, 136, bx0 + 3, 8, 139, P_CAMPHOR_DK, 'wood_planks');
    g.box(bx1 - 3, 3, 136, bx1, 8, 139, P_CAMPHOR_DK, 'wood_planks');
    g.box(Math.floor((bx0 + bx1) / 2) - 1, 3, 136, Math.floor((bx0 + bx1) / 2) + 1, 8, 139, P_CAMPHOR_DK, 'wood_planks');
    g.box(bx0, 8, 134, bx1, 10, 141, P_CAMPHOR_LT, 'wood_planks');
  }

  // 2. Dressed-Stone Raised Stage Podium (x = 29..176, z = 22..125, y = 3..22)
  for (let x = 29; x <= 176; x++) {
    for (let z = 22; z <= 125; z++) {
      for (let y = 3; y <= 21; y++) {
        const isCap = y >= 20;
        const isBase = y <= 6;
        const fn = isCap ? P_LIMESTONE : (isBase ? P_GRANITE_DAMP : P_GRANITE);
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
      // Polished camphor plank deck at y = 22
      const plank = (x % 6 === 0) ? P_CAMPHOR : P_CAMPHOR_LT;
      g.set(x, 22, z, plank(x, 22, z), 'wood_planks');
    }
  }
  // Corner ashlar quoins & 3 ArchitecturalRelief blind relieving arches on +Z front plinth
  for (const qx of [29, 171]) {
    g.box(qx, 3, 122, qx + 5, 22, 126, P_LIMESTONE, 'stone_masonry');
  }
  const frontPodium = wallFrame(g, 'front', 125);
  for (const ax of [54, CX, 150]) {
    for (let dx = -9; dx <= 9; dx++) {
      for (let y = 3; y <= 18; y++) {
        if (y > 11 && dx * dx + (y - 11) * (y - 11) > 64) continue;
        g.clear(ax + dx, y, 123);
        g.clear(ax + dx, y, 124);
        g.clear(ax + dx, y, 125);
      }
    }
    archRing(frontPodium, {
      center: ax,
      spring: 11,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: P_LIMESTONE,
      joint: P_GRANITE_DK,
      key: P_GOLD,
    });
    // Recessed dark wood prop locker back in center arch
    if (ax === CX) {
      g.box(93, 3, 120, 111, 18, 122, P_CAMPHOR_DK, 'wood_planks');
    }
  }
  // 4 Warm Front Footlight Lantern Boxes along stage front edge (z = 125..128, y = 22..26)
  for (const fx of [48, 83, 122, 157]) {
    g.box(fx - 3, 22, 123, fx + 3, 23, 128, P_BRONZE, 'forged_metal');
    g.box(fx - 2, 24, 125, fx + 1, 26, 126, P_FOOTLIGHT_GLOW, 'emissive_glow');
    g.box(fx - 3, 24, 128, fx + 3, 26, 128, P_IRON_DK, 'forged_metal');
  }

  // Continuous 19-Step West & East Stone-and-Timber Side Access Stairs (y = 3..22)
  for (let s = 0; s < 19; s++) {
    const sy = 3 + s;
    // West stair ascending East from x = 10 to x = 28
    g.box(10 + s, 3, 61, 10 + s, sy, 86, P_GRANITE_LT, 'stone_masonry');
    g.box(10 + s, sy, 61, 10 + s, sy, 86, P_LIMESTONE, 'stone_masonry');
    g.box(10 + s, sy + 1, 61, 10 + s, sy + 8, 62, P_CAMPHOR_DK, 'wood_planks');
    g.box(10 + s, sy + 1, 85, 10 + s, sy + 8, 86, P_CAMPHOR_DK, 'wood_planks');
    // East stair ascending West from x = 195 to x = 177
    g.box(195 - s, 3, 61, 195 - s, sy, 86, P_GRANITE_LT, 'stone_masonry');
    g.box(195 - s, sy, 61, 195 - s, sy, 86, P_LIMESTONE, 'stone_masonry');
    g.box(195 - s, sy + 1, 61, 195 - s, sy + 8, 62, P_CAMPHOR_DK, 'wood_planks');
    g.box(195 - s, sy + 1, 85, 195 - s, sy + 8, 86, P_CAMPHOR_DK, 'wood_planks');
  }

  // 3. Four Crimson-Lacquered Stage Pillars, Carved Backdrop Screen & Backstage Hall (y = 23..85)
  for (const px of [35, 170]) {
    for (const pz of [118, 74]) {
      g.box(px - 3, 23, pz - 3, px + 3, 29, pz + 3, P_LIMESTONE, 'stone_masonry');
      g.box(px - 2, 30, pz - 2, px + 2, 85, pz + 2, P_LACQUER_RED, 'wood_planks');
      g.box(px - 4, 78, pz - 4, px + 4, 80, pz + 4, P_GOLD, 'forged_metal');
      g.box(px - 6, 81, pz - 6, px + 6, 84, pz + 6, P_LACQUER_DK, 'wood_planks');
    }
  }
  // Open carved side balustrades with vertical balusters on front stage wings (z = 90..118)
  for (const sx of [33, 172]) {
    g.box(sx, 23, 90, sx + 1, 25, 118, P_LACQUER_DK, 'wood_planks');
    g.box(sx, 34, 90, sx + 1, 36, 118, P_GOLD, 'forged_metal');
    for (let bz = 92; bz <= 116; bz += 4) {
      g.box(sx, 26, bz, sx + 1, 33, bz + 1, P_LACQUER_RED, 'wood_planks');
    }
  }
  // East stage wooden gong stand frame supporting stage_gong_frame at (157, 51, 90)
  g.box(150, 23, 88, 152, 53, 91, P_CAMPHOR_DK, 'wood_planks');
  g.box(162, 23, 88, 164, 53, 91, P_CAMPHOR_DK, 'wood_planks');
  g.box(149, 53, 88, 165, 55, 91, P_LACQUER_RED, 'wood_planks');

  // Carved Camphor Backdrop Screen (x = 32..173, z = 69..72, y = 23..83)
  g.box(32, 23, 69, 173, 83, 72, P_CAMPHOR_DK, 'wood_planks');
  g.box(74, 29, 72, 131, 74, 72, P_LACQUER_RED, 'wood_planks');
  g.box(77, 32, 72, 128, 70, 72, P_CAMPHOR, 'wood_planks');
  // Gilded opera frieze plaque & glowing stage rune crest (emissive_rune)
  g.box(80, 62, 72, 125, 69, 74, P_GOLD, 'forged_metal');
  g.box(CX - 2, 64, 72, CX + 1, 67, 74, P_RUNE_GLOW, 'emissive_rune');

  // ArchitecturalRelief stepped piers & twin arched actor portals ("出将" West 61, "入相" East 144)
  const backdropFront = wallFrame(g, 'front', 72);
  for (const spx of [47, 75, 129, 157]) {
    steppedPier(backdropFront, {
      center: spx,
      base: 23,
      spring: 78,
      half: 2,
      stone: P_LACQUER_DK,
      trim: P_GOLD,
    });
  }
  for (const px of [61, 144]) {
    for (let dx = -8; dx <= 8; dx++) {
      for (let y = 23; y <= 55; y++) {
        if (y > 46 && dx * dx + (y - 46) * (y - 46) > 64) continue;
        g.clear(px + dx, y, 69);
        g.clear(px + dx, y, 70);
        g.clear(px + dx, y, 71);
        g.clear(px + dx, y, 72);
      }
    }
    archRing(backdropFront, {
      center: px,
      spring: 46,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: P_GOLD,
      joint: P_LACQUER_DK,
      key: P_LACQUER_RED,
    });
  }

  // Enclosed Backstage Dressing Hall Walls (x = 32..173, z = 26..69, y = 23..85)
  for (let y = 23; y <= 85; y++) {
    const isDado = y <= 38;
    const isBeam = y === 39 || y === 40 || y >= 83;
    const isEave = y >= 78 && y <= 82;
    for (let x = 32; x <= 173; x++) {
      const isPost = (x - 32) % 35 === 0 || x === 32 || x === 173;
      const fn = isDado ? P_CAMPHOR_DK : (isBeam || isPost ? P_LACQUER_DK : (isEave ? P_PLASTER_EAVE : P_PLASTER));
      const mat = isDado || isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(x, y, 26, x, y, 28, fn, mat);
    }
    for (let z = 26; z <= 69; z++) {
      const isPost = z === 26 || z === 48 || z === 69;
      const fn = isDado ? P_CAMPHOR_DK : (isBeam || isPost ? P_LACQUER_DK : (isEave ? P_PLASTER_EAVE : P_PLASTER));
      const mat = isDado || isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(32, y, z, 34, y, z, fn, mat);
      g.box(171, y, z, 173, y, z, fn, mat);
    }
  }
  // ArchitecturalRelief stepped piers & arched window hoods on backstage dressing hall facades
  const rearWall = wallFrame(g, 'rear', 26);
  const westWall = wallFrame(g, 'left', 32);
  const eastWall = wallFrame(g, 'right', 173);
  for (const rpx of [38, CX, 167]) {
    steppedPier(rearWall, { center: rpx, base: 23, spring: 82, half: 2, stone: P_LACQUER_DK, trim: P_GOLD });
  }
  steppedPier(westWall, { center: 31, base: 23, spring: 82, half: 2, stone: P_LACQUER_DK, trim: P_GOLD });
  steppedPier(westWall, { center: 64, base: 23, spring: 82, half: 2, stone: P_LACQUER_DK, trim: P_GOLD });
  steppedPier(eastWall, { center: 31, base: 23, spring: 82, half: 2, stone: P_LACQUER_DK, trim: P_GOLD });
  steppedPier(eastWall, { center: 64, base: 23, spring: 82, half: 2, stone: P_LACQUER_DK, trim: P_GOLD });

  // Carve 4 backstage lattice windows + archRing hoods
  for (const wx of [70, 134]) {
    g.clearBox(wx - 8, 42, 25, wx + 8, 56, 29);
    g.box(wx - 9, 40, 24, wx + 9, 41, 29, P_CAMPHOR_DK, 'wood_planks');
    g.box(wx - 9, 57, 24, wx + 9, 58, 29, P_CAMPHOR_DK, 'wood_planks');
    archRing(rearWall, { center: wx, spring: 54, radius: 8, thickness: 2, depth: 2, stone: P_CAMPHOR_LT, joint: P_LACQUER_DK, key: P_GOLD });
  }
  for (const [sx, wFrame] of [[32, westWall], [171, eastWall]]) {
    g.clearBox(sx - 1, 42, 38, sx + 3, 56, 52);
    g.box(sx - 1, 40, 37, sx + 3, 41, 53, P_CAMPHOR_DK, 'wood_planks');
    g.box(sx - 1, 57, 37, sx + 3, 58, 53, P_CAMPHOR_DK, 'wood_planks');
    archRing(wFrame, { center: 45, spring: 54, radius: 7, thickness: 2, depth: 2, stone: P_CAMPHOR_LT, joint: P_LACQUER_DK, key: P_GOLD });
  }
  // Backstage costume chests & makeup table
  g.box(80, 23, 32, 125, 35, 42, P_CAMPHOR, 'wood_planks');
  g.box(42, 23, 32, 61, 34, 43, P_LACQUER_DK, 'wood_planks');

  // Front Proscenium Crossbeam & Carved Clerestory Frieze (z = 117..122, y = 77..85)
  g.box(32, 82, 117, 173, 85, 122, P_LACQUER_RED, 'wood_planks');
  g.box(35, 77, 118, 170, 79, 120, P_GOLD, 'forged_metal');
  for (let x = 42; x <= 163; x += 9) {
    g.box(x, 79, 118, x + 2, 82, 120, P_LACQUER_DK, 'wood_planks');
  }

  // 4. Sweeping Two-Tiered Glazed-Tile Upturned Canopy Roof (y = 85..135 -> 8.50m)
  for (let dy = 0; dy <= 21; dy++) {
    const x0 = 16 + dy * 1.6;
    const x1 = 189 - dy * 1.6;
    const z0 = 13 + dy * 1.2;
    const z1 = 134 - dy * 1.2;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_TILE_DK : ((dy % 3 === 1) ? P_TILE : P_TILE_LT);
    g.box(Math.round(x0), 85 + dy, Math.round(z0), Math.round(x1), 85 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Upturned gilded flying-eave corner tips + 4 Corner Hanging Stage Lanterns (emissive_glow)
  for (const ex of [18, 185]) {
    for (const ez of [14, 131]) {
      g.box(ex, 86, ez, ex + 2, 91, ez + 2, P_GOLD, 'forged_metal');
      const lx = ex === 18 ? 26 : 177;
      const lz = ez === 14 ? 22 : 123;
      g.box(lx, 82, lz, lx + 2, 85, lz + 2, P_IRON_DK, 'forged_metal');
      g.box(lx, 77, lz, lx + 2, 81, lz + 2, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 75, lz, lx + 2, 76, lz + 2, P_GOLD, 'forged_metal');
    }
  }
  // Clerestory Opera Monitor Collar (x = 48..157, z = 35..109, y = 106..114)
  g.box(48, 106, 35, 157, 114, 109, P_LACQUER_DK, 'wood_planks');
  for (let x = 58; x <= 144; x += 12) {
    g.box(x, 107, 107, x + 4, 112, 109, P_LANTERN_GLOW, 'emissive_glow');
    g.box(x, 107, 35, x + 4, 112, 37, P_LANTERN_GLOW, 'emissive_glow');
  }
  // Upper Hipped Glazed-Tile Roof (y = 114..131)
  for (let dy = 0; dy <= 16; dy++) {
    const x0 = 38 + dy * 2.5;
    const x1 = 166 - dy * 2.5;
    const z0 = 29 + dy * 2.4;
    const z1 = 115 - dy * 2.4;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_TILE_DK : P_TILE;
    g.box(Math.round(x0), 114 + dy, Math.round(z0), Math.round(x1), 114 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Bronze & Gold Ridge Beam + Center Finial Pedestal (y = 131..135 -> 8.50m)
  g.box(74, 131, 70, 131, 133, 74, P_BRONZE, 'forged_metal');
  g.box(99, 133, 69, 105, 135, 75, P_GOLD, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8.5,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.8,"hz":3.55,"floorY":0,"ceiling":7.225}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
