/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_gate_bulletin_kiosk.js
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.6):
 * `c8_str_gate_bulletin_kiosk` - 镇口布告亭 (Town-Gate Municipal Notice Kiosk).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_gate_bulletin_kiosk';

const VS = 0.0625;
const DIM_X = 154;
const DIM_Y = 134;
const DIM_Z = 128;

const OCC_MIN_X = 6;
const OCC_MAX_X = 146;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 120;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 76.5
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 63.5
const CX = 77;
const CZ = 64;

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
const P_LIMESTONE_WARM = paint('ashlar', 0xc2b8a3);
const P_COBBLE = paint('ashlar', 0x89847a);
const P_SLATE_TILE_DK = paint('tile', 0x2d3845);
const P_SLATE_TILE = paint('tile', 0x3b4958);
const P_SLATE_TILE_LT = paint('tile', 0x526478);
const P_CEDAR_DK = paint('timber', 0x542c1d);
const P_CEDAR_AGED = paint('timber', 0x673724);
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
  compactStructure: true,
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
  a: 19,
  b: 133,
  c: 19,
  d: 107,
  mid: CX,
  grade: 10,
  plate: 69,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.625,
    z: toLocalZ(107),
    widthMeters: 3.4,
    heightMeters: 3.4,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_civic_notice_shelter',
      name: '镇口布告亭有顶阅览廊',
      story: 1,
      floorY: 0.625,
      ceilingY: 4.3125,
      bounds: Object.freeze({ minX: -3.2, maxX: 3.2, minZ: -2.4, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----


// ---- Glass Panes (4 protective notice-cabinet glass fronts) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(64), toLocalY(35), toLocalZ(72.3)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(35), toLocalZ(72.3)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(64), toLocalY(35), toLocalZ(55.7)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdceeff, opacity: 0.36 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(35), toLocalZ(55.7)]), size: Object.freeze([1.2, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdceeff, opacity: 0.36 }),
]);

// ---- Cloth Parts (4 municipal crest banners hanging from columns) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(42), toLocalZ(96.8)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x992626, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(118), toLocalY(42), toLocalZ(96.8)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x992626, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(42), toLocalZ(31.2)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd19f3e, pin: 'top', amplitude: 0.06, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(118), toLocalY(42), toLocalZ(31.2)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd19f3e, pin: 'top', amplitude: 0.06, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'notice_case_door_front',
    node: 'notice_case_door_front',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(22), toLocalZ(72)]),
    position: Object.freeze([toLocalX(54), toLocalY(22), toLocalZ(72)]),
    rangeRad: 1.45,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'scribe_bell_clapper',
    node: 'scribe_bell_clapper',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(67), toLocalZ(99)]),
    position: Object.freeze([toLocalX(CX), toLocalY(67), toLocalZ(99)]),
    rangeRad: 0.3,
    speed: 2.0,
  }),
  Object.freeze({
    id: 'eave_lantern_sway',
    node: 'eave_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(64), toLocalZ(88)]),
    position: Object.freeze([toLocalX(CX), toLocalY(64), toLocalZ(88)]),
    rangeRad: 0.16,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'kiosk_ridge_vane',
    node: 'kiosk_ridge_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(115), toLocalZ(CZ)]),
    position: Object.freeze([toLocalX(CX), toLocalY(115), toLocalZ(CZ)]),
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
    makeSocket('sock_front_steps_entry', toLocalX(CX), toLocalY(3), toLocalZ(118), toLocalX(CX), toLocalY(10), toLocalZ(106), toLocalX(CX), toLocalY(3), toLocalZ(120)),
    makeSocket('sock_notice_case_door', toLocalX(67), toLocalY(10), toLocalZ(83), toLocalX(67), toLocalY(10), toLocalZ(75), toLocalX(67), toLocalY(10), toLocalZ(86), 'notice_case_door_front'),
    makeSocket('sock_kiosk_wash_basin', toLocalX(115), toLocalY(10), toLocalZ(32), toLocalX(120), toLocalY(10), toLocalZ(32), toLocalX(112), toLocalY(10), toLocalZ(32)),
    makeSocket('sock_scribe_lectern', toLocalX(42), toLocalY(10), toLocalZ(78), toLocalX(42), toLocalY(10), toLocalZ(72), toLocalX(42), toLocalY(10), toLocalZ(82)),
    makeSocket('sock_east_reading_bench', toLocalX(115), toLocalY(10), toLocalZ(CZ), toLocalX(120), toLocalY(10), toLocalZ(CZ), toLocalX(112), toLocalY(10), toLocalZ(CZ)),
    makeSocket('sock_front_eave_lantern', toLocalX(CX), toLocalY(10), toLocalZ(96), toLocalX(CX), toLocalY(10), toLocalZ(91), toLocalX(CX), toLocalY(10), toLocalZ(99)),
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
      at: Object.freeze([toLocalX(CX), toLocalY(22), toLocalZ(107)]),
    }),
    Object.freeze({
      id: 'port_notice_case_ctrl',
      kind: 'control',
      socket: 'sock_notice_case_door',
      node: 'notice_case_door_front',
      at: Object.freeze([toLocalX(66), toLocalY(35), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_wash_basin_water',
      kind: 'water',
      socket: 'sock_kiosk_wash_basin',
      at: Object.freeze([toLocalX(126), toLocalY(14.7), toLocalZ(32)]),
    }),
    Object.freeze({
      id: 'port_scribe_counter',
      kind: 'counter',
      socket: 'sock_scribe_lectern',
      at: Object.freeze([toLocalX(42), toLocalY(24), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_reading_seat',
      kind: 'seat',
      socket: 'sock_east_reading_bench',
      at: Object.freeze([toLocalX(123), toLocalY(16), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_lantern_light',
      kind: 'light',
      socket: 'sock_front_eave_lantern',
      at: Object.freeze([toLocalX(CX), toLocalY(58), toLocalZ(88)]),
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
function buildNoticeCaseDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(26, 29, 5, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 22, 2, 2, P_CEDAR_DK, 'wood_planks');
  sg.box(2, 24, 2, 22, 26, 2, P_CEDAR_DK, 'wood_planks');
  sg.box(2, 0, 2, 4, 26, 2, P_CEDAR_DK, 'wood_planks');
  sg.box(20, 0, 2, 22, 26, 2, P_CEDAR_DK, 'wood_planks');
  sg.box(19, 11, 1, 21, 14, 3, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.7, 0, 0);
}

function buildScribeBellBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 11, 10, { voxelSizeMeters: VS });
  sg.box(3, 8, 3, 5, 10, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 3, 2, 6, 7, 6, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 6, 2, 6, P_BRONZE_BR, 'forged_metal');
  sg.box(3, 0, 3, 5, 2, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.6, 0);
}

function buildEaveLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 13, 10, { voxelSizeMeters: VS });
  sg.box(3, 10, 3, 5, 12, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 6, 9, 6, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 5, 7, 5, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 6, 2, 6, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildRidgeVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 14, 6, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 3;
  sg.box(cx, 0, cz, cx + 1, 12, cz, P_BRONZE, 'forged_metal');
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
      name: 'notice_case_door_front',
      isBone: true,
      position: [toLocalX(54), toLocalY(22), toLocalZ(72)],
      pivot: [toLocalX(54), toLocalY(22), toLocalZ(72)],
      rotation: [0, 0, 0],
      buffers: buildNoticeCaseDoorBuffers(lodStep),
    },
    {
      name: 'scribe_bell_clapper',
      isBone: true,
      position: [toLocalX(CX), toLocalY(67), toLocalZ(99)],
      pivot: [toLocalX(CX), toLocalY(67), toLocalZ(99)],
      rotation: [0, 0, 0],
      buffers: buildScribeBellBuffers(lodStep),
    },
    {
      name: 'eave_lantern_sway',
      isBone: true,
      position: [toLocalX(CX), toLocalY(64), toLocalZ(88)],
      pivot: [toLocalX(CX), toLocalY(64), toLocalZ(88)],
      rotation: [0, 0, 0],
      buffers: buildEaveLanternBuffers(lodStep),
    },
    {
      name: 'kiosk_ridge_vane',
      isBone: true,
      position: [toLocalX(CX), toLocalY(115), toLocalZ(CZ)],
      pivot: [toLocalX(CX), toLocalY(115), toLocalZ(CZ)],
      rotation: [0, 0, 0],
      buffers: buildRidgeVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (scaled 1.6x to 0.0625m with ArchitecturalRelief) ----
function sculptGateBulletinKiosk(g, isLod1) {
  // 1. Ground-flush Cobblestone Plaza Skirt (y = 0..2, exact x=6..146, z=6..120)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_COBBLE, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MIN_Z + 4, P_GRANITE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MAX_Z - 4, OCC_MAX_X, 2, OCC_MAX_Z, P_GRANITE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MIN_X + 4, 2, OCC_MAX_Z, P_GRANITE_DK, 'stone_masonry');
  g.box(OCC_MAX_X - 4, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_GRANITE_DK, 'stone_masonry');
  if (!isLod1) {
    for (let x = OCC_MIN_X + 8; x <= OCC_MAX_X - 12; x += 12) {
      for (let z = OCC_MIN_Z + 8; z <= OCC_MAX_Z - 12; z += 12) {
        g.box(x, 2, z, x + 5, 2, z + 5, P_GRANITE_LT, 'stone_masonry');
      }
    }
  }

  // 2. Stepped Ashlar Civic Podium (x = 19..133, z = 19..107, y = 3..10)
  g.box(19, 3, 19, 133, 5, 107, P_GRANITE_DK, 'stone_masonry');
  g.box(19, 6, 19, 133, 9, 107, P_GRANITE, 'stone_masonry');
  g.box(19, 10, 19, 133, 10, 107, P_GRANITE_LT, 'stone_masonry');
  // Limestone perimeter coping & axial stone inlay
  g.box(19, 10, 19, 133, 10, 23, P_LIMESTONE, 'stone_masonry');
  g.box(19, 10, 103, 133, 10, 107, P_LIMESTONE, 'stone_masonry');
  g.box(19, 10, 19, 23, 10, 107, P_LIMESTONE, 'stone_masonry');
  g.box(129, 10, 19, 133, 10, 107, P_LIMESTONE, 'stone_masonry');
  g.box(CX - 2, 10, 24, CX + 2, 10, 102, P_GRANITE_DK, 'stone_masonry');
  g.box(24, 10, CZ - 2, 128, 10, CZ + 2, P_GRANITE_DK, 'stone_masonry');

  // Front (+Z) & Rear (-Z) Broad Ceremonial Stone Steps (x = 48..106)
  for (let s = 0; s < 8; s++) {
    const col = s % 2 === 0 ? P_LIMESTONE : P_LIMESTONE_WARM;
    g.box(48, 3, 108 + s, 106, Math.max(3, 10 - s), 108 + s, col, 'stone_masonry');
    g.box(48, 3, 18 - s, 106, Math.max(3, 10 - s), 18 - s, col, 'stone_masonry');
  }
  // Carved Stone Corner Bollards & Bronze Caps flanking steps
  for (const bx of [42, 109]) {
    for (const bz of [109, 14]) {
      g.box(bx, 3, bz, bx + 4, 18, bz + 4, P_GRANITE_LT, 'stone_masonry');
      g.box(bx, 19, bz, bx + 4, 21, bz + 4, P_BRONZE, 'forged_metal');
    }
  }

  // East & West Timber Reading Benches & Corner Stone Planters
  g.box(120, 11, 48, 128, 16, 80, P_CEDAR, 'wood_planks');
  g.box(126, 16, 48, 128, 24, 80, P_CEDAR_DK, 'wood_planks');
  g.box(24, 11, 48, 32, 16, 80, P_CEDAR, 'wood_planks');
  g.box(24, 16, 48, 26, 24, 80, P_CEDAR_DK, 'wood_planks');
  for (const px of [22, 120]) {
    g.box(px, 11, 91, px + 10, 18, 102, P_LIMESTONE, 'stone_masonry');
    g.box(px + 2, 19, 93, px + 8, 24, 100, P_FOLIAGE, 'stone_masonry');
    g.box(px + 3, 24, 94, px + 7, 26, 99, P_BLOOM, 'stone_masonry');
  }

  // East Ink-Wash Stone Basin & Bronze Spout (x = 122..131, z = 26..38, y = 11..22)
  g.box(120, 11, 24, 133, 16, 40, P_LIMESTONE, 'stone_masonry');
  g.clearBox(123, 13, 27, 130, 16, 37);
  // [dry-container] static water_surface voxel removed
  // [dry-container] static water_surface voxel removed
  g.box(120, 16, 30, 123, 22, 34, P_GRANITE_LT, 'stone_masonry');
  g.box(122, 21, 32, 125, 22, 32, P_BRONZE, 'forged_metal');
  // [dry-container] static water_surface voxel removed

  // 3. Four Mortised Cedar Columns on Carved Drum-Stone Plinths (y = 11..69)
  for (const colX of [35, 118]) {
    for (const colZ of [35, 93]) {
      g.box(colX - 3, 11, colZ - 3, colX + 3, 16, colZ + 3, P_LIMESTONE, 'stone_masonry');
      g.box(colX - 2, 17, colZ - 2, colX + 2, 69, colZ + 2, P_CEDAR_DK, 'wood_planks');
      // Multi-tiered cedar eaves brackets (dougong-style stepped brackets)
      g.box(colX - 5, 62, colZ - 5, colX + 5, 64, colZ + 5, P_CEDAR, 'wood_planks');
      g.box(colX - 7, 65, colZ - 7, colX + 7, 67, colZ + 7, P_CEDAR_LT, 'wood_planks');
    }
  }
  // Upper Perimeter Ring Beam & Carved Clerestory Lattice Frieze (y = 59..69)
  g.box(34, 65, 34, 120, 69, 37, P_CEDAR_DK, 'wood_planks');
  g.box(34, 65, 91, 120, 69, 94, P_CEDAR_DK, 'wood_planks');
  g.box(34, 65, 34, 37, 69, 94, P_CEDAR_DK, 'wood_planks');
  g.box(117, 65, 34, 120, 69, 94, P_CEDAR_DK, 'wood_planks');
  g.box(35, 59, 35, 118, 61, 36, P_CEDAR, 'wood_planks');
  g.box(35, 59, 92, 118, 61, 93, P_CEDAR, 'wood_planks');
  for (let x = 42; x <= 112; x += 6) {
    g.box(x, 61, 35, x + 1, 65, 36, P_CEDAR_LT, 'wood_planks');
    g.box(x, 61, 92, x + 1, 65, 93, P_CEDAR_LT, 'wood_planks');
  }
  for (let z = 42; z <= 86; z += 6) {
    g.box(35, 61, z, 36, 65, z + 1, P_CEDAR_LT, 'wood_planks');
    g.box(118, 61, z, 119, 65, z + 1, P_CEDAR_LT, 'wood_planks');
  }

  // 4. Central Double-Sided Municipal Notice Cabinet & Scribe Lectern (x = 48..106, z = 58..70, y = 11..56)
  g.box(48, 11, 58, 106, 21, 70, P_GRANITE, 'stone_masonry');
  g.box(46, 21, 56, 108, 22, 72, P_LIMESTONE, 'stone_masonry');
  g.box(50, 22, 59, 104, 51, 69, P_CEDAR_DK, 'wood_planks');
  // Recessed pinned parchment edicts & crimson wax seals on +Z (z=69) and -Z (z=59)
  for (const nz of [69, 59]) {
    for (const px of [56, 72, 88]) {
      g.box(px, 27, nz, px + 10, 45, nz, P_PARCHMENT, 'stone_masonry');
      g.box(px + 3, 29, nz, px + 5, 31, nz, P_WAX_RED, 'stone_masonry');
    }
  }
  // Cabinet cornice hood & glowing municipal decree crest rune
  g.box(46, 51, 54, 108, 54, 74, P_CEDAR, 'wood_planks');
  g.box(CX - 2, 53, 72, CX + 1, 55, 74, P_RUNE_GLOW, 'emissive_rune');
  // West Scribe's Lectern Desk
  g.box(38, 11, 59, 45, 24, 69, P_CEDAR, 'wood_planks');
  g.box(38, 25, 61, 45, 26, 67, P_PARCHMENT, 'stone_masonry');

  // ArchitecturalRelief on Notice Cabinet & Column Framing (LOD0 sculptural detail)
  if (!isLod1) {
    const cabFront = wallFrame(g, 'front', 69);
    const cabRear = wallFrame(g, 'rear', 59);
    steppedPier(cabFront, { center: 52, base: 22, spring: 46, half: 2, stone: P_CEDAR_AGED, trim: P_BRONZE });
    steppedPier(cabFront, { center: 102, base: 22, spring: 46, half: 2, stone: P_CEDAR_AGED, trim: P_BRONZE });
    steppedPier(cabRear, { center: 52, base: 22, spring: 46, half: 2, stone: P_CEDAR_AGED, trim: P_BRONZE });
    steppedPier(cabRear, { center: 102, base: 22, spring: 46, half: 2, stone: P_CEDAR_AGED, trim: P_BRONZE });
    archRing(cabFront, {
      center: CX, spring: 36, radius: 10, thickness: 2, depth: 2,
      stone: P_CEDAR_LT, joint: P_CEDAR_DK, key: P_BRONZE_BR,
    });
    archRing(cabRear, {
      center: CX, spring: 36, radius: 10, thickness: 2, depth: 2,
      stone: P_CEDAR_LT, joint: P_CEDAR_DK, key: P_BRONZE_BR,
    });
    // Stepped stone corner buttresses on podium corners
    const podFront = wallFrame(g, 'front', 107);
    const podRear = wallFrame(g, 'rear', 19);
    podFront(20, 4, 0, 40, 6, 1, P_LIMESTONE_WARM);
    podFront(114, 4, 0, 132, 6, 1, P_LIMESTONE_WARM);
    podRear(20, 4, 0, 40, 6, 1, P_LIMESTONE_WARM);
    podRear(114, 4, 0, 132, 6, 1, P_LIMESTONE_WARM);
  }

  // 5. Two-Tiered Blue-Gray Clay-Tile Flying-Eave Hipped Roof (y = 69..115)
  for (let dy = 0; dy <= 18; dy++) {
    const x0 = Math.round(16 + dy * 1.4);
    const x1 = Math.round(138 - dy * 1.4);
    const z0 = Math.round(16 + dy * 1.25);
    const z1 = Math.round(112 - dy * 1.25);
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_SLATE_TILE_DK : ((dy % 3 === 1) ? P_SLATE_TILE : P_SLATE_TILE_LT);
    g.box(x0, 69 + dy, z0, x1, 69 + dy, z1, fn, 'stone_masonry');
  }
  if (!isLod1) {
    // Exposed timber eaves rafters under lower flying-eave roof
    for (let rx = 20; rx <= 134; rx += 7) {
      g.box(rx, 67, 17, rx + 2, 68, 24, P_CEDAR_AGED, 'wood_planks');
      g.box(rx, 67, 104, rx + 2, 68, 111, P_CEDAR_AGED, 'wood_planks');
    }
    for (let rz = 20; rz <= 108; rz += 7) {
      g.box(17, 67, rz, 24, 68, rz + 2, P_CEDAR_AGED, 'wood_planks');
      g.box(130, 67, rz, 137, 68, rz + 2, P_CEDAR_AGED, 'wood_planks');
    }
  }
  // Upturned flying-eave corner finials + Four Corner Bronze Eave Lanterns
  for (const ex of [18, 134]) {
    for (const ez of [18, 109]) {
      g.box(ex, 70, ez, ex + 2, 74, ez + 2, P_BRONZE_BR, 'forged_metal');
      const lx = ex === 18 ? 22 : 130;
      const lz = ez === 18 ? 22 : 104;
      g.box(lx, 65, lz, lx + 2, 69, lz + 2, P_IRON_DK, 'forged_metal');
      g.box(lx, 60, lz, lx + 2, 64, lz + 2, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 59, lz, lx + 2, 59, lz + 2, P_BRONZE, 'forged_metal');
    }
  }
  // Louvered Clerestory Monitor Collar (x = 42..112, z = 38..90, y = 88..96)
  g.box(42, 88, 38, 112, 96, 90, P_CEDAR_DK, 'wood_planks');
  for (let x = 48; x <= 106; x += 10) {
    g.box(x, 90, 88, x + 3, 94, 90, P_LANTERN_GLOW, 'emissive_glow');
    g.box(x, 90, 38, x + 3, 94, 40, P_LANTERN_GLOW, 'emissive_glow');
  }
  // Upper Hipped Clay-Tile Roof (y = 96..112)
  for (let dy = 0; dy <= 15; dy++) {
    const x0 = Math.round(32 + dy * 2.2);
    const x1 = Math.round(122 - dy * 2.2);
    const z0 = Math.round(29 + dy * 2.1);
    const z1 = Math.round(99 - dy * 2.1);
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_SLATE_TILE_DK : ((dy % 3 === 1) ? P_SLATE_TILE : P_SLATE_TILE_LT);
    g.box(x0, 96 + dy, z0, x1, 96 + dy, z1, fn, 'stone_masonry');
  }
  // Bronze Ridge Beam & Civic Spire Crown (y = 112..115)
  g.box(64, 112, 62, 90, 114, 66, P_BRONZE, 'forged_metal');
  g.box(74, 114, 61, 80, 115, 67, P_BRONZE_BR, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "kiosk_wash_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 158,
    spillRimY: 1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "kiosk_wash_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.125,
          y: 1,
          z: -1.969,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2248,
      }),
      Object.freeze({
        id: "kiosk_wash_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.125,
          y: 1.15,
          z: -2.194,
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
    id: "kiosk_wash_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.125,
      y: 1.25,
      z: -1.969,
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
  sculptGateBulletinKiosk(g, isLod1);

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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.875,7.25,7.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.55,"hz":2.9,"floorY":0,"ceiling":6.1625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
