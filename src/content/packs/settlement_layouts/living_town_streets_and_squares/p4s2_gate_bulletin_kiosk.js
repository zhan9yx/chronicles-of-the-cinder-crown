/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_gate_bulletin_kiosk.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c8_str_gate_bulletin_kiosk` - 镇口布告亭 (Town-Gate Municipal Notice Kiosk).
 *
 * Upgraded municipal town-gate timber-and-stone civic notice pavilion featuring:
 *  1. Ground-flush cobblestone plaza skirt (`y = 0..1`, `groundOffsetY = 0`) and
 *     stepped ashlar civic podium (`0.6m`) with front (+Z) and rear (-Z) stone
 *     ceremonial steps, carved stone bollards, timber reading benches, corner
 *     planters, and an east ink-wash stone basin (`waterLayout` v2).
 *  2. Four mortised cedar columns on carved drum-stone plinths carrying stepped
 *     eaves brackets, carved lattice clerestory frieze, and a central double-sided
 *     notice cabinet with pinned parchment edicts, crimson seals, scribe lectern,
 *     and recessed glazed doors (`glassPanes`).
 *  3. Two-tiered blue-gray clay-tile flying-eave hipped roof with louvered monitor
 *     collar, four corner bronze eave lanterns (`emissive_glow`), decree crest
 *     seal (`emissive_rune`), municipal crest banners (`clothParts`), and four
 *     local-space kinetic mechanisms (`kineticParts`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_gate_bulletin_kiosk';

const VS = 0.1;
const DIM_X = 96;
const DIM_Y = 84;
const DIM_Z = 80;

const OCC_MIN_X = 4;
const OCC_MAX_X = 91;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 75;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 48.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 40.0
const CX = 48;
const CZ = 40;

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
const P_GRANITE = paint('ashlar', 0x7c8085);
const P_GRANITE_DK = paint('ashlar', 0x54585e);
const P_GRANITE_LT = paint('ashlar', 0xa2a6ab);
const P_LIMESTONE = paint('ashlar', 0xd2cab8);
const P_COBBLE = paint('ashlar', 0x89847a);
const P_SLATE_TILE = paint('tile', 0x3b4958);
const P_SLATE_TILE_LT = paint('tile', 0x526478);
const P_CEDAR_DK = paint('timber', 0x542c1d);
const P_CEDAR = paint('timber', 0x7a422b);
const P_CEDAR_LT = paint('timber', 0x9e5d3e);
const P_PARCHMENT = paint('plaster', 0xefe5c8);
const P_WAX_RED = paint('silk', 0xa82626);
const P_IRON_DK = paint('metal', 0x2d3238);
const P_BRONZE = paint('metal', 0xb68635);
const P_BRONZE_BR = paint('metal', 0xdfa94b);
const P_FOLIAGE = paint('silk', 0x3c6b3a);
const P_BLOOM = paint('silk', 0xd88842);
const P_WATER = paint('silk', 0x2f81a3);
const P_WATER_FM = paint('silk', 0x8ad2e6);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x62dcff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 802,
  name: '镇口布告亭',
  nameEn: 'Town-Gate Municipal Notice Kiosk',
  lore: '镇口青瓦重檐飞角木亭张贴新近税率与商路通告，四柱托斗拱挂风灯，中设双面玻璃布告柜与账房念榜讲台，檐角铜灯入夜长明。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'town_gate_bulletin_kiosk',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['town_street', 'plaza_focus', 'bulletin_kiosk', 'town_gate']),
  scene: Object.freeze({
    districtRole: 'town_entrance',
    peakHours: '07:00-19:00',
    ambientNpcRoles: Object.freeze(['town_scribe', 'caravan_porter', 'patrol_guard']),
    acousticMoodTag: 'paper_rustle_bell_chime',
  }),
});

export const facadePlan = Object.freeze({
  a: 12,
  b: 83,
  c: 12,
  d: 67,
  mid: CX,
  grade: 6,
  plate: 43,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.6,
    z: toLocalZ(67),
    widthMeters: 3.4,
    heightMeters: 3.4,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_civic_notice_shelter',
      name: '镇口布告亭有顶阅览廊',
      story: 1,
      floorY: 0.6,
      ceilingY: 4.3,
      bounds: Object.freeze({ minX: -3.2, maxX: 3.2, minZ: -2.4, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'kiosk_wash_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(76), toLocalZ(16)]),
        Object.freeze([toLocalX(82), toLocalZ(16)]),
        Object.freeze([toLocalX(82), toLocalZ(24)]),
        Object.freeze([toLocalX(76), toLocalZ(24)]),
      ]),
      bottomY: toLocalY(6),
      levelY: toLocalY(9.2),
      rimY: toLocalY(10.0),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'kiosk_bronze_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(76), toLocalY(13.5), toLocalZ(20)]),
      receiver: 'kiosk_wash_basin',
      landingXZ: Object.freeze([toLocalX(79), toLocalZ(20)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Glass Panes (4 protective notice-cabinet glass fronts) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(40), toLocalY(22), toLocalZ(45.2)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(22), toLocalZ(45.2)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(40), toLocalY(22), toLocalZ(34.8)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(22), toLocalZ(34.8)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdceeff, opacity: 0.36 }),
]);

// ---- Cloth Parts (4 municipal crest banners hanging from columns) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(22), toLocalY(26), toLocalZ(60.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x992626, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(26), toLocalZ(60.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x992626, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(22), toLocalY(26), toLocalZ(19.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd19f3e, pin: 'top', amplitude: 0.06, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(26), toLocalZ(19.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd19f3e, pin: 'top', amplitude: 0.06, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'notice_case_door_front',
    node: 'notice_case_door_front',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(34), toLocalY(14), toLocalZ(45)]),
    position: Object.freeze([toLocalX(34), toLocalY(14), toLocalZ(45)]),
    rangeRad: 1.45,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'scribe_bell_clapper',
    node: 'scribe_bell_clapper',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(48), toLocalY(42), toLocalZ(62)]),
    position: Object.freeze([toLocalX(48), toLocalY(42), toLocalZ(62)]),
    rangeRad: 0.3,
    speed: 2.0,
  }),
  Object.freeze({
    id: 'eave_lantern_sway',
    node: 'eave_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(48), toLocalY(40), toLocalZ(55)]),
    position: Object.freeze([toLocalX(48), toLocalY(40), toLocalZ(55)]),
    rangeRad: 0.16,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'kiosk_ridge_vane',
    node: 'kiosk_ridge_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(48), toLocalY(72), toLocalZ(40)]),
    position: Object.freeze([toLocalX(48), toLocalY(72), toLocalZ(40)]),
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
    makeSocket('sock_front_steps_entry', toLocalX(48), toLocalY(2), toLocalZ(74), toLocalX(48), toLocalY(6), toLocalZ(66), toLocalX(48), toLocalY(2), toLocalZ(75)),
    makeSocket('sock_notice_case_door', toLocalX(42), toLocalY(6), toLocalZ(52), toLocalX(42), toLocalY(6), toLocalZ(47), toLocalX(42), toLocalY(6), toLocalZ(54), 'notice_case_door_front'),
    makeSocket('sock_kiosk_wash_basin', toLocalX(72), toLocalY(6), toLocalZ(20), toLocalX(75), toLocalY(6), toLocalZ(20), toLocalX(70), toLocalY(6), toLocalZ(20)),
    makeSocket('sock_scribe_lectern', toLocalX(26), toLocalY(6), toLocalZ(49), toLocalX(26), toLocalY(6), toLocalZ(45), toLocalX(26), toLocalY(6), toLocalZ(51)),
    makeSocket('sock_east_reading_bench', toLocalX(72), toLocalY(6), toLocalZ(40), toLocalX(75), toLocalY(6), toLocalZ(40), toLocalX(70), toLocalY(6), toLocalZ(40)),
    makeSocket('sock_front_eave_lantern', toLocalX(48), toLocalY(6), toLocalZ(60), toLocalX(48), toLocalY(6), toLocalZ(57), toLocalX(48), toLocalY(6), toLocalZ(62)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_kiosk_entry',
      kind: 'door',
      socket: 'sock_front_steps_entry',
      at: Object.freeze([toLocalX(48), toLocalY(14), toLocalZ(67)]),
    }),
    Object.freeze({
      id: 'port_notice_case_ctrl',
      kind: 'control',
      socket: 'sock_notice_case_door',
      node: 'notice_case_door_front',
      at: Object.freeze([toLocalX(41), toLocalY(22), toLocalZ(45)]),
    }),
    Object.freeze({
      id: 'port_wash_basin_water',
      kind: 'water',
      socket: 'sock_kiosk_wash_basin',
      at: Object.freeze([toLocalX(79), toLocalY(9.2), toLocalZ(20)]),
    }),
    Object.freeze({
      id: 'port_scribe_counter',
      kind: 'counter',
      socket: 'sock_scribe_lectern',
      at: Object.freeze([toLocalX(26), toLocalY(15), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_reading_seat',
      kind: 'seat',
      socket: 'sock_east_reading_bench',
      at: Object.freeze([toLocalX(77), toLocalY(10), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_lantern_light',
      kind: 'light',
      socket: 'sock_front_eave_lantern',
      at: Object.freeze([toLocalX(48), toLocalY(36), toLocalZ(55)]),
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
function buildNoticeCaseDoorBuffers(lodStep) {
  // Open-frame cedar notice-cabinet sash hinged at local x = 0, width 1.4m
  const sg = new VoxelCraftGrid(16, 18, 3, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 14, 1, 1, P_CEDAR_DK, 'wood_planks');
  sg.box(1, 15, 1, 14, 16, 1, P_CEDAR_DK, 'wood_planks');
  sg.box(1, 0, 1, 2, 16, 1, P_CEDAR_DK, 'wood_planks');
  sg.box(13, 0, 1, 14, 16, 1, P_CEDAR_DK, 'wood_planks');
  sg.box(12, 7, 0, 13, 9, 2, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.7, 0, 0);
}

function buildScribeBellBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 7, 6, { voxelSizeMeters: VS });
  sg.box(2, 5, 2, 3, 6, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 2, 1, 4, 4, 4, P_BRONZE, 'forged_metal');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 0, 2, 3, 1, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.6, 0);
}

function buildEaveLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 8, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 7, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildRidgeVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(15, 9, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 7, cz, P_BRONZE, 'forged_metal');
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
      name: 'notice_case_door_front',
      isBone: true,
      position: [toLocalX(34), toLocalY(14), toLocalZ(45)],
      pivot: [toLocalX(34), toLocalY(14), toLocalZ(45)],
      rotation: [0, 0, 0],
      buffers: buildNoticeCaseDoorBuffers(lodStep),
    },
    {
      name: 'scribe_bell_clapper',
      isBone: true,
      position: [toLocalX(48), toLocalY(42), toLocalZ(62)],
      pivot: [toLocalX(48), toLocalY(42), toLocalZ(62)],
      rotation: [0, 0, 0],
      buffers: buildScribeBellBuffers(lodStep),
    },
    {
      name: 'eave_lantern_sway',
      isBone: true,
      position: [toLocalX(48), toLocalY(40), toLocalZ(55)],
      pivot: [toLocalX(48), toLocalY(40), toLocalZ(55)],
      rotation: [0, 0, 0],
      buffers: buildEaveLanternBuffers(lodStep),
    },
    {
      name: 'kiosk_ridge_vane',
      isBone: true,
      position: [toLocalX(48), toLocalY(72), toLocalZ(40)],
      pivot: [toLocalX(48), toLocalY(72), toLocalZ(40)],
      rotation: [0, 0, 0],
      buffers: buildRidgeVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptGateBulletinKiosk(g) {
  // 1. Ground-flush Cobblestone Plaza Skirt (y = 0..1, exact x=4..91, z=4..75)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      let fn = P_COBBLE;
      if (isBorder) fn = P_GRANITE_DK;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_GRANITE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // 2. Stepped Ashlar Civic Podium (x = 12..83, z = 12..67, y = 2..6)
  for (let x = 12; x <= 83; x++) {
    for (let z = 12; z <= 67; z++) {
      for (let y = 2; y <= 6; y++) {
        const isEdge = x <= 14 || x >= 81 || z <= 14 || z >= 65;
        const onAxis = Math.abs(x - CX) <= 1 || Math.abs(z - CZ) <= 1;
        const fn = y === 6 ? (isEdge ? P_LIMESTONE : (onAxis ? P_GRANITE_DK : P_GRANITE_LT)) : (y <= 3 ? P_GRANITE_DK : P_GRANITE);
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Front (+Z) & Rear (-Z) Broad Ceremonial Stone Steps (x = 30..66)
  for (let s = 0; s < 5; s++) {
    g.box(30, 2, 68 + s, 66, 6 - s, 68 + s, P_LIMESTONE, 'stone_masonry');
    g.box(30, 2, 11 - s, 66, 6 - s, 11 - s, P_LIMESTONE, 'stone_masonry');
  }
  // Carved Stone Corner Bollards & Bronze Caps flanking steps
  for (const bx of [26, 68]) {
    for (const bz of [68, 9]) {
      g.box(bx, 2, bz, bx + 2, 11, bz + 2, P_GRANITE_LT, 'stone_masonry');
      g.box(bx, 12, bz, bx + 2, 13, bz + 2, P_BRONZE, 'forged_metal');
    }
  }

  // East & West Timber Reading Benches & Corner Stone Planters
  g.box(75, 7, 30, 80, 10, 50, P_CEDAR, 'wood_planks');
  g.box(79, 10, 30, 80, 15, 50, P_CEDAR_DK, 'wood_planks');
  g.box(15, 7, 30, 20, 10, 50, P_CEDAR, 'wood_planks');
  g.box(15, 10, 30, 16, 15, 50, P_CEDAR_DK, 'wood_planks');
  for (const px of [14, 75]) {
    g.box(px, 7, 57, px + 6, 11, 64, P_LIMESTONE, 'stone_masonry');
    g.box(px + 1, 12, 58, px + 5, 15, 63, P_FOLIAGE, 'stone_masonry');
    g.box(px + 2, 15, 59, px + 4, 16, 62, P_BLOOM, 'stone_masonry');
  }

  // East Ink-Wash Stone Basin & Bronze Spout (x = 76..82, z = 16..24, y = 7..14)
  g.box(75, 7, 15, 83, 10, 25, P_LIMESTONE, 'stone_masonry');
  for (let x = 77; x <= 81; x++) {
    for (let z = 17; z <= 23; z++) {
      g.clear(x, 10, z);
      g.clear(x, 9, z);
      g.clear(x, 8, z);
      g.set(x, 9, z, (x === 79 && z === 20 ? P_WATER_FM : P_WATER)(x, 9, z), 'water_surface');
    }
  }
  g.box(75, 10, 19, 77, 14, 21, P_GRANITE_LT, 'stone_masonry');
  g.box(76, 13, 20, 78, 14, 20, P_BRONZE, 'forged_metal');
  g.box(79, 9, 20, 79, 13, 20, P_WATER_FM, 'water_surface');

  // 3. Four Mortised Cedar Columns on Carved Drum-Stone Plinths (y = 7..43)
  for (const colX of [22, 74]) {
    for (const colZ of [22, 58]) {
      g.box(colX - 2, 7, colZ - 2, colX + 2, 10, colZ + 2, P_LIMESTONE, 'stone_masonry');
      g.box(colX - 1, 11, colZ - 1, colX + 1, 43, colZ + 1, P_CEDAR_DK, 'wood_planks');
      // Multi-tiered cedar eaves brackets
      g.box(colX - 3, 39, colZ - 3, colX + 3, 40, colZ + 3, P_CEDAR, 'wood_planks');
      g.box(colX - 4, 41, colZ - 4, colX + 4, 42, colZ + 4, P_CEDAR_LT, 'wood_planks');
    }
  }
  // Upper Perimeter Ring Beam & Carved Clerestory Lattice Frieze (y = 37..43)
  g.box(21, 41, 21, 75, 43, 23, P_CEDAR_DK, 'wood_planks');
  g.box(21, 41, 57, 75, 43, 59, P_CEDAR_DK, 'wood_planks');
  g.box(21, 41, 21, 23, 43, 59, P_CEDAR_DK, 'wood_planks');
  g.box(73, 41, 21, 75, 43, 59, P_CEDAR_DK, 'wood_planks');
  g.box(22, 37, 22, 74, 38, 22, P_CEDAR, 'wood_planks');
  g.box(22, 37, 58, 74, 38, 58, P_CEDAR, 'wood_planks');
  for (let x = 26; x <= 70; x += 4) {
    g.box(x, 38, 22, x, 41, 22, P_CEDAR_LT, 'wood_planks');
    g.box(x, 38, 58, x, 41, 58, P_CEDAR_LT, 'wood_planks');
  }
  for (let z = 26; z <= 54; z += 4) {
    g.box(22, 38, z, 22, 41, z, P_CEDAR_LT, 'wood_planks');
    g.box(74, 38, z, 74, 41, z, P_CEDAR_LT, 'wood_planks');
  }

  // 4. Central Double-Sided Municipal Notice Cabinet & Scribe Lectern (x = 30..66, z = 36..44, y = 7..35)
  g.box(30, 7, 36, 66, 13, 44, P_GRANITE, 'stone_masonry');
  g.box(29, 13, 35, 67, 13, 45, P_LIMESTONE, 'stone_masonry');
  g.box(31, 14, 37, 65, 32, 43, P_CEDAR_DK, 'wood_planks');
  // Recessed pinned parchment edicts & crimson wax seals on +Z (z=43) and -Z (z=37)
  for (const nz of [43, 37]) {
    for (const px of [35, 45, 55]) {
      g.box(px, 17, nz, px + 6, 28, nz, P_PARCHMENT, 'stone_masonry');
      g.box(px + 2, 18, nz, px + 3, 19, nz, P_WAX_RED, 'stone_masonry');
    }
  }
  // Cabinet cornice hood & glowing municipal decree crest rune (2x2x2 emissive_rune)
  g.box(29, 32, 34, 67, 34, 46, P_CEDAR, 'wood_planks');
  g.box(CX - 1, 33, 45, CX, 34, 46, P_RUNE_GLOW, 'emissive_rune');
  // West Scribe's Lectern Desk
  g.box(24, 7, 37, 28, 15, 43, P_CEDAR, 'wood_planks');
  g.box(24, 16, 38, 28, 16, 42, P_PARCHMENT, 'stone_masonry');

  // 5. Two-Tiered Blue-Gray Clay-Tile Flying-Eave Hipped Roof (y = 43..76)
  for (let dy = 0; dy <= 11; dy++) {
    const x0 = 10 + dy * 1.4;
    const x1 = 86 - dy * 1.4;
    const z0 = 10 + dy * 1.25;
    const z1 = 70 - dy * 1.25;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_SLATE_TILE : P_SLATE_TILE_LT;
    g.box(Math.round(x0), 43 + dy, Math.round(z0), Math.round(x1), 43 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Upturned flying-eave corner finials + Four Corner Bronze Eave Lanterns (emissive_glow 2x3x2)
  for (const ex of [11, 84]) {
    for (const ez of [11, 68]) {
      g.box(ex, 44, ez, ex + 1, 46, ez + 1, P_BRONZE_BR, 'forged_metal');
      // Hanging eave lantern below corner eave
      const lx = ex === 11 ? 14 : 81;
      const lz = ez === 11 ? 14 : 65;
      g.box(lx, 41, lz, lx + 1, 43, lz + 1, P_IRON_DK, 'forged_metal');
      g.box(lx, 38, lz, lx + 1, 40, lz + 1, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 37, lz, lx + 1, 37, lz + 1, P_BRONZE, 'forged_metal');
    }
  }
  // Louvered Clerestory Monitor Collar (x = 26..70, z = 24..56, y = 55..60)
  g.box(26, 55, 24, 70, 60, 56, P_CEDAR_DK, 'wood_planks');
  for (let x = 30; x <= 66; x += 6) {
    g.box(x, 56, 55, x + 2, 59, 56, P_LANTERN_GLOW, 'emissive_glow');
    g.box(x, 56, 24, x + 2, 59, 25, P_LANTERN_GLOW, 'emissive_glow');
  }
  // Upper Hipped Clay-Tile Roof (y = 60..70)
  for (let dy = 0; dy <= 9; dy++) {
    const x0 = 20 + dy * 2.2;
    const x1 = 76 - dy * 2.2;
    const z0 = 18 + dy * 2.1;
    const z1 = 62 - dy * 2.1;
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_SLATE_TILE : P_SLATE_TILE_LT;
    g.box(Math.round(x0), 60 + dy, Math.round(z0), Math.round(x1), 60 + dy, Math.round(z1), fn, 'stone_masonry');
  }
  // Bronze Ridge Beam & Civic Spire Crown (y = 70..72)
  g.box(40, 70, 39, 56, 71, 41, P_BRONZE, 'forged_metal');
  g.box(46, 71, 38, 50, 72, 42, P_BRONZE_BR, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptGateBulletinKiosk(g);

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
