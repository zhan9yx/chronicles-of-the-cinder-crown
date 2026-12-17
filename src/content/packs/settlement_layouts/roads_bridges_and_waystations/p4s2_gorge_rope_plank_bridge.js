/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_gorge_rope_plank_bridge.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c10_rdw_gorge_rope_plank_bridge` - 峡谷绳吊桥 (Gorge Hemp-Rope Plank Bridge).
 *
 * Upgraded mountain-gorge suspension plank bridge featuring:
 *  1. Ground-flush rocky gorge channel (`y = 0..2`, `groundOffsetY = 0`) with
 *     ZERO baked water voxels (stream strictly defined in `waterLayout` v2) and
 *     twin battered dry-stone cliff abutments with stepped approach ramps.
 *  2. Twin stepped stone-and-timber cliff pylon towers with rusticated corner
 *     quoins, pitched cedar-shingle cable-saddle roofs, outer capstan backstay
 *     anchors, four windproof bronze portal lanterns (`emissive_glow` + `glassPanes`),
 *     and wayfarer ward runes (`emissive_rune`).
 *  3. Continuous 6-connected catenary braided hemp suspension cables, waist-high
 *     handrail ropes, vertical rope hangers, and weathered oak plank catwalk deck
 *     (`detached_cells = 0`), plus mountain-wind warning pennants (`clothParts`)
 *     and four local-space kinetic mechanisms (`kineticParts`, zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_gorge_rope_plank_bridge';

const VS = 0.1;
const DIM_X = 148;
const DIM_Y = 88;
const DIM_Z = 76;

const OCC_MIN_X = 4;
const OCC_MAX_X = 143;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 71;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 74.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 38.0
const CX = 74;
const CZ = 38;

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
const P_CLIFF_ROCK = paint('ashlar', 0x62676f);
const P_CLIFF_DK = paint('ashlar', 0x454950);
const P_CLIFF_LT = paint('ashlar', 0x828891);
const P_LIMESTONE = paint('ashlar', 0xc7bfb0);
const P_RIVERBED = paint('ashlar', 0x52575d);
const P_CEDAR_ROOF = paint('tile', 0x5c3c28);
const P_CEDAR_LT = paint('tile', 0x785036);
const P_TIMBER_DK = paint('timber', 0x4a311e);
const P_TIMBER = paint('timber', 0x6e4c2f);
const P_PLANK_OAK = paint('timber', 0x8f6944);
const P_PLANK_ALT = paint('timber', 0x7d5a38);
const P_HEMP_ROPE = paint('timber', 0xb89660);
const P_HEMP_DK = paint('timber', 0x917344);
const P_IRON_DK = paint('metal', 0x2c3138);
const P_BRONZE = paint('metal', 0xb08234);
const P_BRONZE_BR = paint('metal', 0xdca94a);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x5cd8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 103,
  name: '峡谷绳吊桥',
  nameEn: 'Gorge Hemp-Rope Plank Bridge',
  lore: '两岸山岩深埋压绳青石锚台与双层木石桥塔，四股浸油麻索悬吊厚橡木踏板飞跨峡谷溪流，桥头挂防风铜灯与风标指引夜路。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'gorge_rope_suspension_bridge',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.2,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['road_network', 'bridge', 'rope_bridge', 'gorge_crossing']),
});

export const facadePlan = Object.freeze({
  a: 12,
  b: 136,
  c: 12,
  d: 64,
  mid: CX,
  grade: 22,
  plate: 63,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.1]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 1.8,
    z: toLocalZ(50),
    widthMeters: 2.2,
    heightMeters: 3.4,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'gorge_suspension_catwalk',
      name: '峡谷悬索木板通行桥面',
      story: 1,
      floorY: 2.2,
      ceilingY: 5.8,
      bounds: Object.freeze({ minX: -5.2, maxX: 5.2, minZ: -1.2, maxZ: 1.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry rocky gorge riverbed, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'gorge_stream_channel',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(44), toLocalZ(4)]),
        Object.freeze([toLocalX(104), toLocalZ(4)]),
        Object.freeze([toLocalX(104), toLocalZ(71)]),
        Object.freeze([toLocalX(44), toLocalZ(71)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(10),
      rimY: toLocalY(18),
      waveM: 0.03,
    }),
  ]),
  flows: Object.freeze([]),
});

// ---- Glass Panes (4 windproof bronze portal storm lantern panes) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(21), toLocalY(44), toLocalZ(25)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(21), toLocalY(44), toLocalZ(51)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(127), toLocalY(44), toLocalZ(25)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(127), toLocalY(44), toLocalZ(51)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 mountain-wind warning pennants on pylon towers) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(31), toLocalY(50), toLocalZ(63.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xa62c24, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(117), toLocalY(50), toLocalZ(63.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xa62c24, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(31), toLocalY(50), toLocalZ(12.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(117), toLocalY(50), toLocalZ(12.5)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_capstan_drum',
    node: 'west_capstan_drum',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(15), toLocalY(26), toLocalZ(55)]),
    position: Object.freeze([toLocalX(15), toLocalY(26), toLocalZ(55)]),
    rangeRad: 3.14,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'west_portal_lantern_sway',
    node: 'west_portal_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(31), toLocalY(54), toLocalZ(38)]),
    position: Object.freeze([toLocalX(31), toLocalY(54), toLocalZ(38)]),
    rangeRad: 0.2,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'east_portal_lantern_sway',
    node: 'east_portal_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(117), toLocalY(54), toLocalZ(38)]),
    position: Object.freeze([toLocalX(117), toLocalY(54), toLocalZ(38)]),
    rangeRad: 0.2,
    speed: 1.75,
  }),
  Object.freeze({
    id: 'pylon_wind_vane',
    node: 'pylon_wind_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(31), toLocalY(76), toLocalZ(38)]),
    position: Object.freeze([toLocalX(31), toLocalY(76), toLocalZ(38)]),
    rangeRad: 0.9,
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
    makeSocket('sock_west_bridge_portal', toLocalX(18), toLocalY(22), toLocalZ(38), toLocalX(26), toLocalY(22), toLocalZ(38), toLocalX(16), toLocalY(22), toLocalZ(38)),
    makeSocket('sock_west_capstan', toLocalX(15), toLocalY(22), toLocalZ(61), toLocalX(15), toLocalY(22), toLocalZ(57), toLocalX(15), toLocalY(22), toLocalZ(63), 'west_capstan_drum'),
    makeSocket('sock_gorge_stream_view', toLocalX(74), toLocalY(18), toLocalZ(46), toLocalX(74), toLocalY(18), toLocalZ(49), toLocalX(74), toLocalY(18), toLocalZ(42)),
    makeSocket('sock_west_waystone_bench', toLocalX(24), toLocalY(22), toLocalZ(18), toLocalX(24), toLocalY(22), toLocalZ(15), toLocalX(24), toLocalY(22), toLocalZ(20)),
    makeSocket('sock_portal_lantern', toLocalX(28), toLocalY(22), toLocalZ(38), toLocalX(31), toLocalY(22), toLocalZ(38), toLocalX(26), toLocalY(22), toLocalZ(38)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bridge_entry',
      kind: 'door',
      socket: 'sock_west_bridge_portal',
      at: Object.freeze([toLocalX(31), toLocalY(32), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'port_capstan_control',
      kind: 'control',
      socket: 'sock_west_capstan',
      node: 'west_capstan_drum',
      at: Object.freeze([toLocalX(15), toLocalY(26), toLocalZ(55)]),
    }),
    Object.freeze({
      id: 'port_gorge_water',
      kind: 'water',
      socket: 'sock_gorge_stream_view',
      at: Object.freeze([toLocalX(74), toLocalY(10), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'port_wayfarer_seat',
      kind: 'seat',
      socket: 'sock_west_waystone_bench',
      at: Object.freeze([toLocalX(24), toLocalY(25), toLocalZ(14)]),
    }),
    Object.freeze({
      id: 'port_portal_light',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toLocalX(31), toLocalY(48), toLocalZ(38)]),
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
function buildCapstanDrumBuffers(lodStep) {
  const sg = new VoxelCraftGrid(8, 8, 10, { voxelSizeMeters: VS });
  sg.box(2, 2, 2, 5, 5, 7, P_HEMP_ROPE, 'wood_planks');
  sg.box(1, 1, 1, 6, 6, 2, P_IRON_DK, 'forged_metal');
  sg.box(1, 1, 7, 6, 6, 8, P_IRON_DK, 'forged_metal');
  sg.box(3, 3, 8, 4, 6, 9, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.35, 0);
}

function buildPortalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function buildPylonWindVaneBuffers(lodStep) {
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
      name: 'west_capstan_drum',
      isBone: true,
      position: [toLocalX(15), toLocalY(26), toLocalZ(55)],
      pivot: [toLocalX(15), toLocalY(26), toLocalZ(55)],
      rotation: [0, 0, 0],
      buffers: buildCapstanDrumBuffers(lodStep),
    },
    {
      name: 'west_portal_lantern_sway',
      isBone: true,
      position: [toLocalX(31), toLocalY(54), toLocalZ(38)],
      pivot: [toLocalX(31), toLocalY(54), toLocalZ(38)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
    },
    {
      name: 'east_portal_lantern_sway',
      isBone: true,
      position: [toLocalX(117), toLocalY(54), toLocalZ(38)],
      pivot: [toLocalX(117), toLocalY(54), toLocalZ(38)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
    },
    {
      name: 'pylon_wind_vane',
      isBone: true,
      position: [toLocalX(31), toLocalY(76), toLocalZ(38)],
      pivot: [toLocalX(31), toLocalY(76), toLocalZ(38)],
      rotation: [0, 0, 0],
      buffers: buildPylonWindVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptGorgeRopePlankBridge(g) {
  // 1. Ground-flush Dry Rocky Gorge Channel Bed (y = 0..2, exact x=4..143, z=4..71 — ZERO baked water voxels!)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const inChannel = x >= 44 && x <= 104;
      const isEdge = z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      let fn = inChannel ? P_RIVERBED : P_CLIFF_DK;
      if (isEdge) fn = P_CLIFF_DK;
      else if (inChannel && ((x * 7 + z * 11) % 13 === 0)) fn = P_CLIFF_ROCK;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      if (!inChannel || Math.abs(x - 74) > 26) {
        g.set(x, 2, z, P_CLIFF_ROCK(x, 2, z), 'stone_masonry');
      }
    }
  }
  // Natural dry river boulders resting on gorge channel bed (strictly grounded at y = 2..4)
  for (const [rx, rz] of [[56, 18], [88, 56], [64, 52], [82, 22]]) {
    g.box(rx - 2, 2, rz - 2, rx + 2, 4, rz + 2, P_CLIFF_ROCK, 'stone_masonry');
    g.box(rx - 1, 5, rz - 1, rx + 1, 5, rz + 1, P_CLIFF_LT, 'stone_masonry');
  }

  // 2. Twin Grounded Battered Dry-Stone Cliff Abutments & Approach Ramps (West x=4..44, East x=104..143, y=2..22)
  for (let y = 2; y <= 22; y++) {
    const batter = Math.floor((y - 2) * 0.25);
    // West cliff abutment (x = 16..45-batter, z = 6..69)
    const wx1 = 45 - batter;
    g.box(16, y, 6, wx1, y, 69, y === 22 ? P_LIMESTONE : (y <= 8 ? P_CLIFF_DK : P_CLIFF_ROCK), 'stone_masonry');
    // East cliff abutment (x = 102+batter..131, z = 6..69)
    const ex0 = 102 + batter;
    g.box(ex0, y, 6, 131, y, 69, y === 22 ? P_LIMESTONE : (y <= 8 ? P_CLIFF_DK : P_CLIFF_ROCK), 'stone_masonry');
  }
  // Stepped Stone Approach Ramps on outer West (x=4..16) and East (x=131..143)
  for (let s = 0; s < 12; s++) {
    const sy = Math.min(22, 4 + Math.round(s * 1.65));
    g.box(4 + s, 2, 24, 4 + s, sy, 52, P_CLIFF_LT, 'stone_masonry');
    g.box(4 + s, sy, 24, 4 + s, sy, 52, P_LIMESTONE, 'stone_masonry');
    g.box(143 - s, 2, 24, 143 - s, sy, 52, P_CLIFF_LT, 'stone_masonry');
    g.box(143 - s, sy, 24, 143 - s, sy, 52, P_LIMESTONE, 'stone_masonry');
  }
  // Wayfarer stone bench on West abutment terrace
  g.box(21, 23, 12, 27, 26, 16, P_LIMESTONE, 'stone_masonry');

  // 3. Twin Stepped Stone-and-Timber Cliff Pylon Towers (West x=24..38, East x=110..124, y=23..76)
  for (const tx of [31, 117]) {
    // North & South tower masonry piers flanking portal (z = 14..26 and z = 50..62)
    for (const tz of [20, 56]) {
      g.box(tx - 6, 23, tz - 6, tx + 6, 38, tz + 6, P_CLIFF_ROCK, 'stone_masonry');
      g.box(tx - 6, 38, tz - 6, tx + 6, 39, tz + 6, P_LIMESTONE, 'stone_masonry');
      // Corner limestone quoins
      g.box(tx - 6, 23, tz - 6, tx - 4, 38, tz - 4, P_LIMESTONE, 'stone_masonry');
      g.box(tx + 4, 23, tz + 4, tx + 6, 38, tz + 6, P_LIMESTONE, 'stone_masonry');
      // Heavy timber pylon columns rising to cable saddle (y = 39..62)
      g.box(tx - 4, 39, tz - 4, tx + 4, 62, tz + 4, P_TIMBER_DK, 'wood_planks');
      g.box(tx - 3, 58, tz - 3, tx + 3, 62, tz + 3, P_BRONZE, 'forged_metal');
    }
    // Portal crossbeam & arched lintel spanning over passage (z = 26..50, y = 52..62)
    g.box(tx - 5, 55, 16, tx + 5, 62, 60, P_TIMBER_DK, 'wood_planks');
    g.box(tx - 6, 54, 24, tx + 6, 56, 52, P_TIMBER, 'wood_planks');
    // Glowing wayfarer protection rune plaque on outer portal lintel (2x2x2 emissive_rune)
    const outerX = tx === 31 ? tx - 6 : tx + 5;
    g.box(outerX, 56, CZ - 1, outerX + 1, 57, CZ, P_RUNE_GLOW, 'emissive_rune');

    // Windproof Bronze Portal Storm Lanterns flanking outer face (2x3x2 emissive_glow)
    const lx = tx === 31 ? 21 : 126;
    for (const lz of [25, 51]) {
      g.box(lx, 42, lz - 1, lx + 1, 42, lz, P_BRONZE, 'forged_metal');
      g.box(lx, 43, lz - 1, lx + 1, 45, lz, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 46, lz - 1, lx + 1, 47, lz, P_IRON_DK, 'forged_metal');
      // Iron bracket anchored into masonry pier
      g.box(Math.min(lx, tx), 46, lz - 1, Math.max(lx + 1, tx), 47, lz, P_IRON_DK, 'forged_metal');
    }

    // Pitched Cedar-Shingle Cable-Saddle Hipped Roof (y = 63..74)
    for (let dy = 0; dy <= 10; dy++) {
      const x0 = tx - 10 + Math.round(dy * 0.8);
      const x1 = tx + 10 - Math.round(dy * 0.8);
      const z0 = 10 + Math.round(dy * 2.2);
      const z1 = 66 - Math.round(dy * 2.2);
      if (x0 > x1 || z0 > z1) break;
      g.box(x0, 63 + dy, z0, x1, 63 + dy, z1, (dy & 1) === 0 ? P_CEDAR_ROOF : P_CEDAR_LT, 'wood_planks');
    }
    g.box(tx - 2, 74, CZ - 4, tx + 2, 75, CZ + 4, P_BRONZE, 'forged_metal');
    g.box(tx - 1, 75, CZ - 1, tx + 1, 76, CZ + 1, P_BRONZE_BR, 'forged_metal');
  }

  // Outer Anchor Capstan Plinths & Taut Hemp Backstay Cables (West x=12..31, East x=117..136)
  for (const [ax, tx] of [[15, 31], [133, 117]]) {
    for (const cz of [20, 56]) {
      g.box(ax - 3, 22, cz - 3, ax + 3, 27, cz + 3, P_CLIFF_LT, 'stone_masonry');
      g.box(ax - 2, 27, cz - 2, ax + 2, 29, cz + 2, P_IRON_DK, 'forged_metal');
      // Continuous 6-connected backstay cable from anchor (ax, 28) up to pylon saddle (tx, 60)
      const steps = Math.abs(tx - ax);
      let prevY = 28;
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const cx = Math.round(ax + (tx - ax) * frac);
        const cy = Math.round(28 + frac * 32);
        const yLo = Math.min(prevY, cy);
        const yHi = Math.max(prevY, cy);
        g.box(cx, yLo, cz - 1, cx, yHi + 1, cz, P_HEMP_ROPE, 'wood_planks');
        prevY = cy;
      }
    }
  }

  // 4. Continuous 6-Connected Catenary Hemp Suspension Cables, Rope Hangers & Weathered Oak Plank Catwalk (x = 34..114)
  let prevDeckY = 22;
  let prevMainY = 60;
  let prevRailY = 32;
  for (let x = 34; x <= 114; x++) {
    const frac = (x - 34) / 80;
    const sag = Math.sin(frac * Math.PI);
    const deckY = Math.round(22 - 4 * sag);
    const mainY = Math.round(60 - 22 * sag);
    const railY = deckY + 10;

    // Continuous twin oak longitudinal stringer beams under deck (ensuring 100% 6-connected catwalk)
    const dLo = Math.min(prevDeckY, deckY);
    const dHi = Math.max(prevDeckY, deckY);
    g.box(x, dLo - 1, 27, x, dHi, 29, P_TIMBER_DK, 'wood_planks');
    g.box(x, dLo - 1, 47, x, dHi, 49, P_TIMBER_DK, 'wood_planks');

    // Transverse weathered oak deck planks (x even/odd subtle tone contrast, 100% connected to stringers)
    const plankFn = (x % 3 === 0) ? P_PLANK_ALT : P_PLANK_OAK;
    g.box(x, deckY, 26, x, deckY, 50, plankFn, 'wood_planks');

    // Main sweeping catenary hemp suspension cables (North z=24..25, South z=51..52)
    const mLo = Math.min(prevMainY, mainY);
    const mHi = Math.max(prevMainY, mainY);
    g.box(x, mLo, 24, x, mHi + 1, 25, P_HEMP_ROPE, 'wood_planks');
    g.box(x, mLo, 51, x, mHi + 1, 52, P_HEMP_ROPE, 'wood_planks');

    // Waist-high handrail rope cables (North z=25, South z=51)
    const rLo = Math.min(prevRailY, railY);
    const rHi = Math.max(prevRailY, railY);
    g.box(x, rLo, 25, x, rHi, 25, P_HEMP_DK, 'wood_planks');
    g.box(x, rLo, 51, x, rHi, 51, P_HEMP_DK, 'wood_planks');

    // Vertical braided hemp rope hangers every 6 voxels connecting main cable -> handrail -> deck edge
    if ((x - 34) % 6 === 0 && x > 36 && x < 112) {
      g.box(x, deckY, 25, x, mainY, 25, P_HEMP_DK, 'wood_planks');
      g.box(x, deckY, 51, x, mainY, 51, P_HEMP_DK, 'wood_planks');
      // Transverse under-deck cross-bearer beam & iron lashing collar
      g.box(x, deckY - 1, 25, x, deckY - 1, 51, P_TIMBER, 'wood_planks');
      g.box(x, mainY, 24, x, mainY + 1, 25, P_BRONZE, 'forged_metal');
      g.box(x, mainY, 51, x, mainY + 1, 52, P_BRONZE, 'forged_metal');
    }

    prevDeckY = deckY;
    prevMainY = mainY;
    prevRailY = railY;
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptGorgeRopePlankBridge(g);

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
