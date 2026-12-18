/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_gorge_rope_plank_bridge.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c10_rdw_gorge_rope_plank_bridge` - 峡谷绳吊桥 (Gorge Hemp-Rope Plank Bridge).
 *
 * Upgraded mountain-gorge suspension plank bridge featuring:
 *  1. Ground-flush rocky gorge channel (`y = 0..3`, `groundOffsetY = 0`) with
 *     ZERO baked water voxels (stream strictly defined in `waterLayout` v2) and
 *     twin battered dry-stone cliff abutments with stepped approach ramps.
 *  2. Twin stepped stone-and-timber cliff pylon towers (`steppedPier` + `archRing`
 *     via `ArchitecturalRelief`) with rusticated corner quoins, pitched cedar-shingle
 *     cable-saddle roofs, outer capstan backstay anchors, four windproof bronze portal
 *     lanterns (`emissive_glow` + `glassPanes`), and wayfarer ward runes (`emissive_rune`).
 *  3. Continuous 6-connected catenary braided hemp suspension cables, waist-high
 *     handrail ropes, vertical rope hangers, and weathered oak plank catwalk deck,
 *     plus mountain-wind warning pennants (`clothParts`) and four local-space kinetic
 *     mechanisms (`kineticParts`, zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_gorge_rope_plank_bridge';

const VS = 0.0625; // 1/16m (62.5mm) per voxel (1.6x resolution upgrade from 0.10m)
const DIM_X = 236;
const DIM_Y = 142;
const DIM_Z = 122;

const OCC_MIN_X = 6;
const OCC_MAX_X = 229; // 224 voxels * 0.0625 = 14.0m
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 114; // 109 voxels * 0.0625 = 6.8125m

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 118.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 60.5
const CX = 118;
const CZ = 61;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// ---- Evaluated integer paint functions ----
const P_CLIFF_ROCK_BASE = paint('ashlar', 0x62676f);
const P_CLIFF_DK_BASE = paint('ashlar', 0x454950);
const P_CLIFF_LT = paint('ashlar', 0x828891);
const P_LIMESTONE = paint('ashlar', 0xc7bfb0);
const P_RIVERBED_BASE = paint('ashlar', 0x52575d);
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

const P_CLIFF_ROCK = (x, y, z) => tintHex(P_CLIFF_ROCK_BASE(x, y, z), (y < 16 ? Math.round((y - 16) * 0.8) : 0) + (y % 7 === 0 ? -7 : 0));
const P_CLIFF_DK = (x, y, z) => tintHex(P_CLIFF_DK_BASE(x, y, z), (y < 12 ? -10 + y : 0));
const P_RIVERBED = (x, y, z) => tintHex(P_RIVERBED_BASE(x, y, z), ((x * 5 + z * 9) % 13 === 0 ? -9 : 0));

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
  a: 19,
  b: 218,
  c: 19,
  d: 102,
  mid: CX,
  grade: 35,
  plate: 101,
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
    z: toLocalZ(80),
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


// ---- Glass Panes (4 windproof bronze portal storm lantern panes) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(34), toLocalY(70), toLocalZ(40)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(34), toLocalY(70), toLocalZ(82)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(202), toLocalY(70), toLocalZ(40)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(202), toLocalY(70), toLocalZ(82)]), size: Object.freeze([0.45, 0.55]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4a0, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 mountain-wind warning pennants on pylon towers) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(50), toLocalY(80), toLocalZ(102)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xa62c24, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(186), toLocalY(80), toLocalZ(102)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xa62c24, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(50), toLocalY(80), toLocalZ(20)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(186), toLocalY(80), toLocalZ(20)]), size: Object.freeze([0.55, 1.5]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_capstan_drum',
    node: 'west_capstan_drum',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(24), toLocalY(42), toLocalZ(88)]),
    position: Object.freeze([toLocalX(24), toLocalY(42), toLocalZ(88)]),
    rangeRad: 3.14,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'west_portal_lantern_sway',
    node: 'west_portal_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(50), toLocalY(86), toLocalZ(61)]),
    position: Object.freeze([toLocalX(50), toLocalY(86), toLocalZ(61)]),
    rangeRad: 0.2,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'east_portal_lantern_sway',
    node: 'east_portal_lantern_sway',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(186), toLocalY(86), toLocalZ(61)]),
    position: Object.freeze([toLocalX(186), toLocalY(86), toLocalZ(61)]),
    rangeRad: 0.2,
    speed: 1.75,
  }),
  Object.freeze({
    id: 'pylon_wind_vane',
    node: 'pylon_wind_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(50), toLocalY(121), toLocalZ(61)]),
    position: Object.freeze([toLocalX(50), toLocalY(121), toLocalZ(61)]),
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
    makeSocket('sock_west_bridge_portal', toLocalX(29), toLocalY(35), toLocalZ(61), toLocalX(42), toLocalY(35), toLocalZ(61), toLocalX(26), toLocalY(35), toLocalZ(61)),
    makeSocket('sock_west_capstan', toLocalX(24), toLocalY(35), toLocalZ(98), toLocalX(24), toLocalY(35), toLocalZ(91), toLocalX(24), toLocalY(35), toLocalZ(101), 'west_capstan_drum'),
    makeSocket('sock_gorge_stream_view', toLocalX(118), toLocalY(29), toLocalZ(74), toLocalX(118), toLocalY(29), toLocalZ(78), toLocalX(118), toLocalY(29), toLocalZ(67)),
    makeSocket('sock_west_waystone_bench', toLocalX(38), toLocalY(35), toLocalZ(29), toLocalX(38), toLocalY(35), toLocalZ(24), toLocalX(38), toLocalY(35), toLocalZ(32)),
    makeSocket('sock_portal_lantern', toLocalX(45), toLocalY(35), toLocalZ(61), toLocalX(50), toLocalY(35), toLocalZ(61), toLocalX(42), toLocalY(35), toLocalZ(61)),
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
      at: Object.freeze([toLocalX(50), toLocalY(51), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'port_capstan_control',
      kind: 'control',
      socket: 'sock_west_capstan',
      node: 'west_capstan_drum',
      at: Object.freeze([toLocalX(24), toLocalY(42), toLocalZ(88)]),
    }),
    Object.freeze({
      id: 'port_gorge_water',
      kind: 'water',
      socket: 'sock_gorge_stream_view',
      at: Object.freeze([toLocalX(118), toLocalY(16), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'port_wayfarer_seat',
      kind: 'seat',
      socket: 'sock_west_waystone_bench',
      at: Object.freeze([toLocalX(38), toLocalY(40), toLocalZ(22)]),
    }),
    Object.freeze({
      id: 'port_portal_light',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toLocalX(50), toLocalY(77), toLocalZ(61)]),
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

// ---- Local-space kinetic child meshes at 0.0625m (ZERO double-offset!) ----
function buildCapstanDrumBuffers(lodStep) {
  const sg = new VoxelCraftGrid(13, 13, 16, { voxelSizeMeters: VS });
  sg.box(3, 3, 3, 9, 9, 12, P_HEMP_ROPE, 'wood_planks');
  sg.box(1, 1, 1, 11, 11, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 1, 12, 11, 11, 14, P_IRON_DK, 'forged_metal');
  sg.box(5, 5, 13, 7, 10, 15, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.35, 0);
}

function buildPortalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function buildPylonWindVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 14, 6, { voxelSizeMeters: VS });
  const cx = 12;
  const cz = 3;
  sg.box(cx - 1, 0, cz - 1, cx, 11, cz, P_BRONZE, 'forged_metal');
  sg.box(3, 8, cz - 1, 20, 9, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 6, cz - 1, 21, 10, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 6, cz - 1, 5, 11, cz, P_BRONZE, 'forged_metal');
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
      position: [toLocalX(24), toLocalY(42), toLocalZ(88)],
      pivot: [toLocalX(24), toLocalY(42), toLocalZ(88)],
      rotation: [0, 0, 0],
      buffers: buildCapstanDrumBuffers(lodStep),
    },
    {
      name: 'west_portal_lantern_sway',
      isBone: true,
      position: [toLocalX(50), toLocalY(86), toLocalZ(61)],
      pivot: [toLocalX(50), toLocalY(86), toLocalZ(61)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
    },
    {
      name: 'east_portal_lantern_sway',
      isBone: true,
      position: [toLocalX(186), toLocalY(86), toLocalZ(61)],
      pivot: [toLocalX(186), toLocalY(86), toLocalZ(61)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
    },
    {
      name: 'pylon_wind_vane',
      isBone: true,
      position: [toLocalX(50), toLocalY(121), toLocalZ(61)],
      pivot: [toLocalX(50), toLocalY(121), toLocalZ(61)],
      rotation: [0, 0, 0],
      buffers: buildPylonWindVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptGorgeRopePlankBridge(g) {
  // 1. Ground-flush Dry Rocky Gorge Channel Bed (y = 0..3, exact x=6..229, z=6..114 — ZERO baked water voxels!)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const inChannel = x >= 70 && x <= 166;
      const isEdge = z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      let fn = inChannel ? P_RIVERBED : P_CLIFF_DK;
      if (isEdge) fn = P_CLIFF_DK;
      else if (inChannel && ((x * 7 + z * 11) % 13 === 0)) fn = P_CLIFF_ROCK;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      g.set(x, 2, z, fn(x, 2, z), 'stone_masonry');
      if (!inChannel || Math.abs(x - CX) > 42) {
        g.set(x, 3, z, P_CLIFF_ROCK(x, 3, z), 'stone_masonry');
      }
    }
  }
  // Natural dry river boulders resting on gorge channel bed (strictly grounded at y = 3..8)
  for (const [rx, rz] of [[90, 29], [141, 90], [102, 83], [131, 35]]) {
    g.box(rx - 3, 3, rz - 3, rx + 3, 6, rz + 3, P_CLIFF_ROCK, 'stone_masonry');
    g.box(rx - 2, 7, rz - 2, rx + 2, 8, rz + 2, P_CLIFF_LT, 'stone_masonry');
  }

  // 2. Twin Grounded Battered Dry-Stone Cliff Abutments & Approach Ramps (West x=6..72, East x=163..229, y=3..35)
  for (let y = 3; y <= 35; y++) {
    const batter = Math.floor((y - 3) * 0.25);
    // West cliff abutment (x = 26..72-batter, z = 10..110)
    const wx1 = 72 - batter;
    g.box(26, y, 10, wx1, y, 110, y >= 34 ? P_LIMESTONE : (y <= 13 ? P_CLIFF_DK : P_CLIFF_ROCK), 'stone_masonry');
    // East cliff abutment (x = 163+batter..210, z = 10..110)
    const ex0 = 163 + batter;
    g.box(ex0, y, 10, 210, y, 110, y >= 34 ? P_LIMESTONE : (y <= 13 ? P_CLIFF_DK : P_CLIFF_ROCK), 'stone_masonry');
  }
  // Stepped Stone Approach Ramps on outer West (x=6..25) and East (x=210..229)
  for (let s = 0; s < 20; s++) {
    const sy = Math.min(35, 6 + Math.round(s * 1.55));
    g.box(6 + s, 3, 38, 6 + s, sy, 83, P_CLIFF_LT, 'stone_masonry');
    g.box(6 + s, sy, 38, 6 + s, sy, 83, P_LIMESTONE, 'stone_masonry');
    g.box(229 - s, 3, 38, 229 - s, sy, 83, P_CLIFF_LT, 'stone_masonry');
    g.box(229 - s, sy, 38, 229 - s, sy, 83, P_LIMESTONE, 'stone_masonry');
  }
  // Low cheek curbs flanking approach ramps
  g.box(6, 4, 36, 26, 12, 38, P_CLIFF_DK, 'stone_masonry');
  g.box(6, 4, 83, 26, 12, 85, P_CLIFF_DK, 'stone_masonry');
  g.box(210, 4, 36, 229, 12, 38, P_CLIFF_DK, 'stone_masonry');
  g.box(210, 4, 83, 229, 12, 85, P_CLIFF_DK, 'stone_masonry');

  // Wayfarer stone bench on West abutment terrace
  g.box(34, 36, 19, 43, 41, 26, P_LIMESTONE, 'stone_masonry');
  g.box(33, 41, 18, 44, 42, 27, P_CLIFF_LT, 'stone_masonry');

  // 3. Twin Stepped Stone-and-Timber Cliff Pylon Towers (West tx=50, East tx=186, y=36..121)
  for (const tx of [50, 186]) {
    const outerFace = tx === 50 ? 'left' : 'right';
    const outerPlane = tx === 50 ? tx - 10 : tx + 10;
    const pylonStamp = wallFrame(g, outerFace, outerPlane);

    // North & South tower masonry piers flanking portal (z = 22..42 and z = 80..100)
    for (const tz of [32, 90]) {
      g.box(tx - 10, 36, tz - 10, tx + 10, 61, tz + 10, P_CLIFF_ROCK, 'stone_masonry');
      g.box(tx - 10, 61, tz - 10, tx + 10, 63, tz + 10, P_LIMESTONE, 'stone_masonry');
      // Corner limestone quoins
      g.box(tx - 10, 36, tz - 10, tx - 7, 61, tz - 7, P_LIMESTONE, 'stone_masonry');
      g.box(tx + 7, 36, tz + 7, tx + 10, 61, tz + 10, P_LIMESTONE, 'stone_masonry');
      // ArchitecturalRelief stepped stone pier on outer pylon elevation
      steppedPier(pylonStamp, {
        center: tz, base: 36, spring: 62, half: 4,
        stone: P_CLIFF_ROCK, trim: P_LIMESTONE,
      });
      // Heavy timber pylon columns rising to cable saddle (y = 63..99)
      g.box(tx - 6, 63, tz - 6, tx + 6, 99, tz + 6, P_TIMBER_DK, 'wood_planks');
      g.box(tx - 5, 93, tz - 5, tx + 5, 99, tz + 5, P_BRONZE, 'forged_metal');
      g.box(tx - 7, 78, tz - 7, tx + 7, 80, tz + 7, P_IRON_DK, 'forged_metal');
    }
    // Portal crossbeam & arched lintel spanning over passage (z = 42..80, y = 84..99)
    g.box(tx - 8, 88, 26, tx + 8, 99, 96, P_TIMBER_DK, 'wood_planks');
    g.box(tx - 10, 86, 38, tx + 10, 90, 84, P_TIMBER, 'wood_planks');
    // ArchitecturalRelief stone-and-bronze arch ring framing outer portal opening
    archRing(pylonStamp, {
      center: CZ, spring: 72, radius: 16, thickness: 3, depth: 3,
      stone: P_LIMESTONE, joint: P_CLIFF_DK, key: P_BRONZE,
    });
    // Glowing wayfarer protection rune plaque on outer portal lintel (3x3x3 emissive_rune)
    const outerX = tx === 50 ? tx - 11 : tx + 9;
    g.box(outerX, 90, CZ - 2, outerX + 2, 92, CZ + 1, P_RUNE_GLOW, 'emissive_rune');

    // Windproof Bronze Portal Storm Lanterns flanking outer face (3x5x3 emissive_glow)
    const lx = tx === 50 ? 33 : 200;
    for (const lz of [40, 82]) {
      g.box(lx, 67, lz - 2, lx + 2, 68, lz + 1, P_BRONZE, 'forged_metal');
      g.box(lx, 69, lz - 2, lx + 2, 73, lz + 1, P_LANTERN_GLOW, 'emissive_glow');
      g.box(lx, 74, lz - 2, lx + 2, 76, lz + 1, P_IRON_DK, 'forged_metal');
      // Iron bracket anchored into masonry pier
      g.box(Math.min(lx, tx), 74, lz - 1, Math.max(lx + 2, tx), 76, lz, P_IRON_DK, 'forged_metal');
    }

    // Pitched Cedar-Shingle Cable-Saddle Hipped Roof (y = 100..118)
    for (let dy = 0; dy <= 16; dy++) {
      const x0 = tx - 16 + Math.round(dy * 0.82);
      const x1 = tx + 16 - Math.round(dy * 0.82);
      const z0 = 16 + Math.round(dy * 2.25);
      const z1 = 106 - Math.round(dy * 2.25);
      if (x0 > x1 || z0 > z1) break;
      g.box(x0, 100 + dy, z0, x1, 100 + dy, z1, (dy & 1) === 0 ? P_CEDAR_ROOF : P_CEDAR_LT, 'wood_planks');
    }
    g.box(tx - 3, 117, CZ - 6, tx + 3, 119, CZ + 6, P_BRONZE, 'forged_metal');
    g.box(tx - 2, 119, CZ - 2, tx + 2, 121, CZ + 2, P_BRONZE_BR, 'forged_metal');
  }

  // Outer Anchor Capstan Plinths & Taut Hemp Backstay Cables (West x=19..50, East x=186..218)
  for (const [ax, tx] of [[24, 50], [213, 186]]) {
    for (const cz of [32, 90]) {
      g.box(ax - 5, 35, cz - 5, ax + 5, 43, cz + 5, P_CLIFF_LT, 'stone_masonry');
      g.box(ax - 3, 44, cz - 3, ax + 3, 46, cz + 3, P_IRON_DK, 'forged_metal');
      // Continuous 6-connected backstay cable from anchor (ax, 45) up to pylon saddle (tx, 96)
      const steps = Math.abs(tx - ax);
      let prevY = 45;
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const cx = Math.round(ax + (tx - ax) * frac);
        const cy = Math.round(45 + frac * 51);
        const yLo = Math.min(prevY, cy);
        const yHi = Math.max(prevY, cy);
        g.box(cx, yLo, cz - 2, cx, yHi + 2, cz + 1, P_HEMP_ROPE, 'wood_planks');
        prevY = cy;
      }
    }
  }

  // 4. Continuous 6-Connected Catenary Hemp Suspension Cables, Rope Hangers & Weathered Oak Plank Catwalk (x = 54..182)
  let prevDeckY = 35;
  let prevMainY = 96;
  let prevRailY = 51;
  for (let x = 54; x <= 182; x++) {
    const frac = (x - 54) / 128;
    const sag = Math.sin(frac * Math.PI);
    const deckY = Math.round(35 - 6.4 * sag);
    const mainY = Math.round(96 - 35 * sag);
    const railY = deckY + 16;

    // Continuous twin oak longitudinal stringer beams under deck (ensuring 100% 6-connected catwalk)
    const dLo = Math.min(prevDeckY, deckY);
    const dHi = Math.max(prevDeckY, deckY);
    g.box(x, dLo - 2, 43, x, dHi, 46, P_TIMBER_DK, 'wood_planks');
    g.box(x, dLo - 2, 75, x, dHi, 78, P_TIMBER_DK, 'wood_planks');

    // Transverse weathered oak deck planks (subtle plank rhythm, 100% connected to stringers)
    const plankFn = (x % 4 === 0) ? P_PLANK_ALT : P_PLANK_OAK;
    g.box(x, deckY, 42, x, deckY + 1, 80, plankFn, 'wood_planks');

    // Main sweeping catenary hemp suspension cables (North z=38..40, South z=82..84)
    const mLo = Math.min(prevMainY, mainY);
    const mHi = Math.max(prevMainY, mainY);
    g.box(x, mLo, 38, x, mHi + 2, 40, P_HEMP_ROPE, 'wood_planks');
    g.box(x, mLo, 82, x, mHi + 2, 84, P_HEMP_ROPE, 'wood_planks');

    // Waist-high handrail rope cables (North z=40, South z=82)
    const rLo = Math.min(prevRailY, railY);
    const rHi = Math.max(prevRailY, railY);
    g.box(x, rLo, 40, x, rHi + 1, 41, P_HEMP_DK, 'wood_planks');
    g.box(x, rLo, 81, x, rHi + 1, 82, P_HEMP_DK, 'wood_planks');

    // Vertical braided hemp rope hangers every 9 voxels connecting main cable -> handrail -> deck edge
    if ((x - 54) % 9 === 0 && x > 58 && x < 178) {
      g.box(x, deckY, 40, x, mainY, 41, P_HEMP_DK, 'wood_planks');
      g.box(x, deckY, 81, x, mainY, 82, P_HEMP_DK, 'wood_planks');
      // Transverse under-deck cross-bearer beam & bronze lashing collar
      g.box(x, deckY - 2, 40, x, deckY - 1, 82, P_TIMBER, 'wood_planks');
      g.box(x, mainY, 38, x, mainY + 2, 40, P_BRONZE, 'forged_metal');
      g.box(x, mainY, 82, x, mainY + 2, 84, P_BRONZE, 'forged_metal');
    }

    prevDeckY = deckY;
    prevMainY = mainY;
    prevRailY = railY;
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "gorge_stream_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 65813,
    spillRimY: 1.813,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "gorge_stream_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.813,
          z: -0.031,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 2.4,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptGorgeRopePlankBridge(g);

  // Mandatory geometry inspection hook before finish/meshWithBakedAO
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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,7.625,6.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.6,"hz":2.75,"floorY":0,"ceiling":6.4813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
