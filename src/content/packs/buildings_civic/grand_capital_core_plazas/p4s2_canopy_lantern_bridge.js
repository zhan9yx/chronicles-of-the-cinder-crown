/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_canopy_lantern_bridge.js
 * Phase 4 (Wave P4B06 Seat neon04) / U1F19 Seat 1 Mastercraft Upgrade (0.0625m):
 * `c9_cap_wb_canopy_lantern_bridge` (Canopy Lantern Suspended Gallery Bridge / 树冠提灯桥)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_canopy_lantern_bridge';

const VS = 0.0625; // 1 / 16 m per voxel (upgraded from 0.10m, S = 1.6) -> 8.75m x 10.69m x 14.0m
const DIM_X = 160;
const DIM_Y = 182;
const DIM_Z = 236;

// Exact symmetric occupied outer bounds: x = 10..149 (140v = 8.75m), y = 0..170 (171v = 10.6875m), z = 6..229 (224v = 14.0m)
const OCC_MIN_X = 10;
const OCC_MAX_X = 149;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 229;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 80.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 118.0
const CX = 80;
const CZ = 118;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Whitebirch silver birch, living heartwood, emerald tile, mossy stone, sea-glass glow) ----
const PAL = Object.freeze({
  birchLight: 0xeae4d8,
  birchMid: 0xd6cec0,
  birchBark: 0x4b4640,
  cedar: 0x8f6542,
  cedarDark: 0x6b482c,
  cedarWarm: 0xb08458,
  stone: 0x8d8b80,
  stoneLight: 0xa8a599,
  stoneDark: 0x69685f,
  mortarJoint: 0x55544d,
  mossStone: 0x567448,
  emeraldTile: 0x2c7a62,
  emeraldLight: 0x3f967a,
  emeraldDark: 0x1e5c4a,
  canopyLeaf: 0x3f7d45,
  canopyLeafLt: 0x599a56,
  bronze: 0xc89a38,
  bronzeDark: 0x8a6520,
  iron: 0x363b42,
  seaGlassGlow: 0x70f0ff,
  warmRune: 0xffd670,
  bannerTeal: 0x25786c,
  bannerGold: 0xdba83c,
});

function coarsePaint(kind, baseHex, step = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

const P_BIRCH = coarsePaint('plaster', PAL.birchLight, 2);
const P_BIRCH_MID = coarsePaint('plaster', PAL.birchMid, 2);
const P_BARK = coarsePaint('timber', PAL.birchBark, 2);
const P_CEDAR = coarsePaint('timber', PAL.cedar, 2);
const P_CEDAR_DK = coarsePaint('timber', PAL.cedarDark, 2);
const P_CEDAR_WM = coarsePaint('timber', PAL.cedarWarm, 2);
const P_STONE = coarsePaint('ashlar', PAL.stone, 2);
const P_STONE_LT = coarsePaint('ashlar', PAL.stoneLight, 2);
const P_STONE_DK = coarsePaint('ashlar', PAL.stoneDark, 3);
const P_MOSS = coarsePaint('ashlar', PAL.mossStone, 2);
const P_EMERALD = coarsePaint('tile', PAL.emeraldTile, 2);
const P_EMERALD_LT = coarsePaint('tile', PAL.emeraldLight, 2);
const P_EMERALD_DK = coarsePaint('tile', PAL.emeraldDark, 2);
const P_LEAF = coarsePaint('thatch', PAL.canopyLeaf, 2);
const P_LEAF_LT = coarsePaint('thatch', PAL.canopyLeafLt, 2);
const P_BRONZE = coarsePaint('metal', PAL.bronze, 2);
const P_BRONZE_DK = coarsePaint('metal', PAL.bronzeDark, 2);
const P_IRON = coarsePaint('metal', PAL.iron, 2);
const P_GLOW_SEA = paint('glaze', PAL.seaGlassGlow);
const P_GLOW_WARM = paint('glaze', PAL.warmRune);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 42,
  b: 118,
  c: 35,
  d: 200,
  mid: CX,
  grade: 32,
  plate: 93,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'canal_stream_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 34939,
    spillRimY: toLY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'canal_stream_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLX(CX), y: toLY(16), z: toLZ(CZ) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.75,
      }),
      Object.freeze({
        id: 'west_embankment_spring_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLX(26), y: 1.08, z: toLZ(74) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.175,
      }),
      Object.freeze({
        id: 'east_embankment_spring_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLX(134), y: 1.08, z: toLZ(162) }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.175,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_embankment_spring',
    kind: 'water',
    containerId: 'canal_stream_pool',
    localPos: Object.freeze({ x: toLX(26), y: 1.08, z: toLZ(72) }),
    direction: Object.freeze({ x: 0, y: -0.7, z: 0.7141 }),
    flowRateLs: 2.5,
    radiusM: 0.175,
  }),
  Object.freeze({
    id: 'east_embankment_spring',
    kind: 'water',
    containerId: 'canal_stream_pool',
    localPos: Object.freeze({ x: toLX(134), y: 1.08, z: toLZ(164) }),
    direction: Object.freeze({ x: 0, y: -0.7, z: -0.7141 }),
    flowRateLs: 2.5,
    radiusM: 0.175,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canopy_lantern_bridge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 32,
  plate: 93,
  plan: Object.freeze([42, 118, 35, 200]),
  minY: 0,
  groundOffsetY: 0,
  fluidContainers,
  fluidSources,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.8125]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 2.0625,
    z: toLZ(169),
    widthMeters: 3.4375,
    heightMeters: 3.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_lantern_gallery_span',
      name: '白桦树冠提灯廊桥通道',
      story: 1,
      floorY: 2.0625,
      ceilingY: 5.8125,
      bounds: Object.freeze({
        minX: toLX(51),
        maxX: toLX(109),
        minZ: toLZ(61),
        maxZ: toLZ(175),
      }),
    }),
  ]),
  fluidContainers,
  fluidSources,
});

// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bridge_gate_left',
    node: 'bridge_gate_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(53), toLY(33), toLZ(169)]),
    position: Object.freeze([toLX(53), toLY(33), toLZ(169)]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'bridge_gate_right',
    node: 'bridge_gate_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(107), toLY(33), toLZ(169)]),
    position: Object.freeze([toLX(107), toLY(33), toLZ(169)]),
    rangeRad: -1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'lantern_chime_west',
    node: 'lantern_chime_west',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(38), toLY(91), toLZ(118)]),
    position: Object.freeze([toLX(38), toLY(91), toLZ(118)]),
    rangeRad: 0.16,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'lantern_chime_east',
    node: 'lantern_chime_east',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(122), toLY(91), toLZ(118)]),
    position: Object.freeze([toLX(122), toLY(91), toLZ(118)]),
    rangeRad: -0.16,
    speed: 1.2,
  }),
]);

// ---- Static top-level glassPanes (8 glazed clerestory sea-glass gallery bays) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(46), toLY(74), toLZ(89)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(46), toLY(74), toLZ(108)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(46), toLY(74), toLZ(128)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(46), toLY(74), toLZ(147)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(114), toLY(74), toLZ(89)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(114), toLY(74), toLZ(108)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(114), toLY(74), toLZ(128)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(114), toLY(74), toLZ(147)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
]);

// ---- Static top-level clothParts (8 Emeraldbough silk banners hanging on bridgehead towers & eaves) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(45), toLY(77), toLZ(181.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(115), toLY(77), toLZ(181.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
  Object.freeze({ position: Object.freeze([toLX(45), toLY(77), toLZ(54.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.6 }),
  Object.freeze({ position: Object.freeze([toLX(115), toLY(77), toLZ(54.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([toLX(40), toLY(70), toLZ(99)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.065, phase: 3.2 }),
  Object.freeze({ position: Object.freeze([toLX(40), toLY(70), toLZ(137)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLX(120), toLY(70), toLZ(99)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 4.8 }),
  Object.freeze({ position: Object.freeze([toLX(120), toLY(70), toLZ(137)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.065, phase: 5.6 }),
]);

// ---- Static top-level furnishingMeta & atomicSpec v1 ----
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
    makeSocket('sock_bridge_gate_left', -0.9, 2.1, 4.2, -1.2, 2.1, 3.4, -0.9, 2.1, 4.5, 'bridge_gate_left'),
    makeSocket('sock_bridge_gate_right', 0.9, 2.1, 4.2, 1.2, 2.1, 3.4, 0.9, 2.1, 4.5, 'bridge_gate_right'),
    makeSocket('sock_canal_overlook', -1.2, 2.4, 0.0, -1.7, 2.4, 0.0, -1.0, 2.4, 0.0),
    makeSocket('sock_canal_bank_water', -3.2, 0.2, 3.2, -3.2, 0.2, 2.7, -3.2, 0.2, 3.5),
    makeSocket('sock_bridge_bench', 1.1, 2.4, 0.0, 1.6, 2.4, 0.0, 0.9, 2.4, 0.0),
    makeSocket('sock_south_lantern', -2.4, 2.1, 3.9, -2.4, 2.1, 3.5, -2.4, 2.1, 4.1),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bridge_gate_left',
      kind: 'door',
      socket: 'sock_bridge_gate_left',
      node: 'bridge_gate_left',
      at: Object.freeze([toLX(53), toLY(33), toLZ(169)]),
    }),
    Object.freeze({
      id: 'port_bridge_gate_right',
      kind: 'control',
      socket: 'sock_bridge_gate_right',
      node: 'bridge_gate_right',
      at: Object.freeze([toLX(107), toLY(33), toLZ(169)]),
    }),
    Object.freeze({
      id: 'port_canal_overlook',
      kind: 'counter',
      socket: 'sock_canal_overlook',
      at: Object.freeze([toLX(50), toLY(48), toLZ(118)]),
    }),
    Object.freeze({
      id: 'port_canal_water',
      kind: 'water',
      socket: 'sock_canal_bank_water',
      at: Object.freeze([toLX(29), 0.72, toLZ(162)]),
    }),
    Object.freeze({
      id: 'port_bridge_bench',
      kind: 'seat',
      socket: 'sock_bridge_bench',
      at: Object.freeze([toLX(109), toLY(43), toLZ(118)]),
    }),
    Object.freeze({
      id: 'port_south_lantern',
      kind: 'light',
      socket: 'sock_south_lantern',
      at: Object.freeze([toLX(42), toLY(74), toLZ(179)]),
    }),
  ]),
});

// ---- Geometry helpers ----
function deckYAtZ(z) {
  if (z <= 73) return 32;
  if (z >= 163) return 32;
  const u = (z - CZ) / 45;
  return Math.round(38 - 6 * u * u);
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

function meshLocalGrid(subGrid, lodStep, originX, originY, originZ) {
  const res = subGrid.meshWithBakedAO({ lodStep });
  const bufs = Array.isArray(res) ? res : (res?.buffers || []);
  for (const b of bufs) {
    if (b && b.materialKey) b.name = b.materialKey;
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += originX;
      pos[i + 1] += originY;
      pos[i + 2] += originZ;
    }
  }
  return bufs;
}

// ---- Build local-space kinetic child meshes (0.0625m high-detail, ZERO double-offset) ----
function buildBridgeGateLeafBuffers(lodStep, side) {
  const sg = new VoxelCraftGrid(28, 44, 6, { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : 2;
  const xEnd = side < 0 ? 25 : 27;
  const hingeX = side < 0 ? 0 : 27;
  sg.box(xStart, 0, 1, xEnd, 2, 4, P_CEDAR_DK, 'timber_oak');
  sg.box(xStart, 38, 1, xEnd, 40, 4, P_CEDAR_DK, 'timber_oak');
  sg.box(xStart, 0, 1, xStart + 2, 40, 4, P_BIRCH, 'timber_oak');
  sg.box(xEnd - 2, 0, 1, xEnd, 40, 4, P_BIRCH, 'timber_oak');
  sg.box(xStart, 19, 1, xEnd, 21, 4, P_CEDAR, 'timber_oak');
  for (let x = xStart + 5; x <= xEnd - 5; x += 4) {
    sg.box(x, 3, 2, x + 1, 37, 3, P_BIRCH_MID, 'timber_oak');
    sg.box(x, 40, 2, x + 1, 43, 3, P_BRONZE, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - 3, 16, 1, midX + 3, 24, 4, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -hingeX * VS, 0, -2.5 * VS);
}

function buildHangingLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(12, 24, 12, { voxelSizeMeters: VS });
  const cx = 6;
  const cz = 6;
  sg.box(cx, 14, cz, cx, 23, cz, P_IRON, 'forged_metal');
  sg.box(cx - 3, 12, cz - 3, cx + 3, 14, cz + 3, P_BRONZE, 'forged_metal');
  sg.box(cx - 3, 5, cz - 3, cx + 3, 6, cz + 3, P_BRONZE_DK, 'forged_metal');
  sg.box(cx - 2, 7, cz - 2, cx + 2, 11, cz + 2, P_GLOW_SEA, 'emissive_glow');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      sg.box(cx + dx, 7, cz + dz, cx + dx, 11, cz + dz, P_IRON, 'forged_metal');
    }
  }
  sg.box(cx - 1, 2, cz - 1, cx + 1, 4, cz + 1, P_BRONZE, 'forged_metal');
  sg.box(cx, 0, cz, cx, 1, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, -23 * VS, -cz * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'bridge_gate_left',
      isBone: true,
      position: [toLX(53), toLY(33), toLZ(169)],
      pivot: [toLX(53), toLY(33), toLZ(169)],
      rotation: [0, 0, 0],
      buffers: buildBridgeGateLeafBuffers(lodStep, -1),
    },
    {
      name: 'bridge_gate_right',
      isBone: true,
      position: [toLX(107), toLY(33), toLZ(169)],
      pivot: [toLX(107), toLY(33), toLZ(169)],
      rotation: [0, 0, 0],
      buffers: buildBridgeGateLeafBuffers(lodStep, 1),
    },
    {
      name: 'lantern_chime_west',
      isBone: true,
      position: [toLX(38), toLY(91), toLZ(118)],
      pivot: [toLX(38), toLY(91), toLZ(118)],
      rotation: [0, 0, 0],
      buffers: buildHangingLanternBuffers(lodStep),
    },
    {
      name: 'lantern_chime_east',
      isBone: true,
      position: [toLX(122), toLY(91), toLZ(118)],
      pivot: [toLX(122), toLY(91), toLZ(118)],
      rotation: [0, 0, 0],
      buffers: buildHangingLanternBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (0.0625m high-resolution with ArchitecturalRelief) ----
function sculptCanopyLanternBridge(g, isLod1) {
  // 1. Base Riverbed & Stone Embankment Apron (y = 0..2 flush at y = 0, exact x = 10..149, z = 6..229)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_STONE_DK, 'stone_masonry');

  // Dry closed-shell stone canal basin between z = 74..162 (solid stone bed at y = 3, zero static water voxels)
  g.box(OCC_MIN_X + 3, 3, 74, OCC_MAX_X - 3, 3, 162, P_STONE_DK, 'stone_masonry');

  // North & South Mossy Stone Quay Embankments + West & East Closed Retaining Weir Walls sealing the canal
  g.box(OCC_MIN_X, 3, OCC_MIN_Z, OCC_MAX_X, 16, 73, P_STONE, 'stone_masonry');
  g.box(OCC_MIN_X, 3, 163, OCC_MAX_X, 16, OCC_MAX_Z, P_STONE, 'stone_masonry');
  g.box(OCC_MIN_X, 3, 74, OCC_MIN_X + 2, 16, 162, P_STONE, 'stone_masonry');
  g.box(OCC_MAX_X - 2, 3, 74, OCC_MAX_X, 16, 162, P_STONE, 'stone_masonry');
  g.box(OCC_MIN_X, 15, 69, OCC_MAX_X, 17, 73, P_MOSS, 'stone_masonry');
  g.box(OCC_MIN_X, 15, 163, OCC_MAX_X, 17, 167, P_MOSS, 'stone_masonry');
  g.box(OCC_MIN_X, 15, 74, OCC_MIN_X + 2, 16, 162, P_MOSS, 'stone_masonry');
  g.box(OCC_MAX_X - 2, 15, 74, OCC_MAX_X, 16, 162, P_MOSS, 'stone_masonry');

  // Embankment mooring bollards with bronze caps
  for (const bx of [19, 140]) {
    for (const bz of [69, 167]) {
      g.box(bx - 2, 18, bz - 2, bx + 2, 27, bz + 2, P_STONE_LT, 'stone_masonry');
      g.box(bx - 2, 28, bz - 2, bx + 2, 29, bz + 2, P_BRONZE, 'forged_metal');
    }
  }
  // Carved bronze water spouts on North-West & South-East embankments matching fluidSources
  g.box(24, 14, 71, 28, 17, 75, P_BRONZE, 'forged_metal');
  g.box(132, 14, 161, 136, 17, 165, P_BRONZE, 'forged_metal');

  // 2. Twin Bridgehead Stone Abutments (North z = 35..73, South z = 163..200, x = 35..124, y = 17..32)
  const fAbutLeft = wallFrame(g, 'left', 35);
  const fAbutRight = wallFrame(g, 'right', 124);
  for (const [z0, z1] of [[35, 73], [163, 200]]) {
    g.box(35, 17, z0, 124, 32, z1, P_STONE, 'stone_masonry');
    g.box(34, 30, z0, 125, 32, z1, P_STONE_LT, 'stone_masonry');
    // Mossy stone & timber cutwater piers projecting into the canal
    for (const px of [38, 114]) {
      g.box(px, 3, z0 === 35 ? 67 : 162, px + 8, 32, z0 === 35 ? 75 : 170, P_MOSS, 'stone_masonry');
      g.box(px + 1, 12, z0 === 35 ? 72 : 160, px + 7, 33, z0 === 35 ? 77 : 165, P_CEDAR_DK, 'timber_oak');
    }
    // Cedar deck inlay across bridgehead terrace
    g.box(50, 32, z0, 110, 32, z1, P_CEDAR_WM, 'timber_oak');

    // ArchitecturalRelief: blind relieving arches & stepped piers on abutment flanks
    if (!isLod1) {
      const midZ = Math.round((z0 + z1) * 0.5);
      for (const stamp of [fAbutLeft, fAbutRight]) {
        steppedPier(stamp, { center: z0 + 4, base: 17, spring: 31, half: 2, stone: P_STONE_LT, trim: P_MOSS });
        steppedPier(stamp, { center: z1 - 4, base: 17, spring: 31, half: 2, stone: P_STONE_LT, trim: P_MOSS });
        archRing(stamp, {
          center: midZ,
          spring: 21,
          radius: 7,
          thickness: 2,
          depth: 3,
          stone: P_STONE_LT,
          joint: PAL.mortarJoint,
          key: PAL.bronze,
        });
      }
    }
  }

  // 3. Smooth Stone Approach Stairs (South +Z z = 201..229, North -Z z = 6..34)
  for (let s = 0; s < 16; s++) {
    const zS = 216 - s;
    const zN = 19 + s;
    const yTop = 17 + s;
    g.box(51, 17, zS, 109, yTop, zS, P_STONE_LT, 'stone_masonry');
    g.box(45, 17, zS, 50, yTop + 6, zS, P_STONE, 'stone_masonry');
    g.box(110, 17, zS, 115, yTop + 6, zS, P_STONE, 'stone_masonry');
    g.box(51, 17, zN, 109, yTop, zN, P_STONE_LT, 'stone_masonry');
    g.box(45, 17, zN, 50, yTop + 6, zN, P_STONE, 'stone_masonry');
    g.box(110, 17, zN, 115, yTop + 6, zN, P_STONE, 'stone_masonry');
  }
  for (let s = 0; s < 13; s++) {
    const yTop = 16 - s;
    g.box(51, 3, 217 + s, 109, yTop, 217 + s, P_STONE_LT, 'stone_masonry');
    g.box(51, 3, 18 - s, 109, yTop, 18 - s, P_STONE_LT, 'stone_masonry');
  }

  // 4. Central Arched Covered Span Deck & Parabolic Cedar Arch Ribs (z = 74..162)
  for (let z = 74; z <= 162; z++) {
    const dy = deckYAtZ(z);
    g.box(48, dy - 2, z, 112, dy, z, z % 4 === 0 ? P_CEDAR : P_CEDAR_WM, 'timber_oak');
    g.box(45, dy - 3, z, 48, dy + 1, z, P_CEDAR_DK, 'timber_oak');
    g.box(112, dy - 3, z, 115, dy + 1, z, P_CEDAR_DK, 'timber_oak');

    // Deep parabolic cedar arch ribs beneath the deck
    const u = (z - CZ) / 45;
    const ribY = Math.round(33 - 17 * u * u);
    g.box(45, Math.max(14, ribY - 3), z, 51, Math.min(dy - 2, ribY + 1), z, P_CEDAR_DK, 'timber_oak');
    g.box(109, Math.max(14, ribY - 3), z, 115, Math.min(dy - 2, ribY + 1), z, P_CEDAR_DK, 'timber_oak');
    if ((z - 74) % 9 === 0 && dy - 3 > ribY + 1) {
      g.box(46, ribY + 1, z, 50, dy - 3, z, P_CEDAR, 'timber_oak');
      g.box(110, ribY + 1, z, 114, dy - 3, z, P_CEDAR, 'timber_oak');
    }

    // Carved birch gallery balustrade (y = dy+1..dy+17)
    g.box(46, dy + 1, z, 48, dy + 4, z, P_BIRCH_MID, 'timber_oak');
    g.box(112, dy + 1, z, 114, dy + 4, z, P_BIRCH_MID, 'timber_oak');
    g.box(45, dy + 15, z, 49, dy + 17, z, P_CEDAR, 'timber_oak');
    g.box(111, dy + 15, z, 115, dy + 17, z, P_CEDAR, 'timber_oak');
    if (z % 4 === 0) {
      g.box(46, dy + 5, z, 48, dy + 14, z, P_BIRCH, 'timber_oak');
      g.box(112, dy + 5, z, 114, dy + 14, z, P_BIRCH, 'timber_oak');
    }
  }
  // Built-in East overlook cedar bench (clear of center walkway x = 53..103)
  g.box(104, 38, 106, 110, 44, 130, P_CEDAR, 'timber_oak');

  // 5. Gallery Columns, Glazed Clerestory Arches & Hanging Eave Lanterns (z = 76..160)
  const fSpanLeft = wallFrame(g, 'left', 46);
  const fSpanRight = wallFrame(g, 'right', 114);
  for (const cz of [80, 99, 118, 137, 156]) {
    const dy = deckYAtZ(cz);
    for (const cx of [46, 114]) {
      g.box(cx - 2, dy + 1, cz - 2, cx + 2, 93, cz + 2, P_BIRCH, 'timber_oak');
      for (let by = dy + 9; by <= 86; by += 11) {
        g.box(cx - 2, by, cz - 2, cx + 2, by + 1, cz + 2, P_BARK, 'timber_oak');
      }
      const outDir = cx < CX ? -1 : 1;
      g.box(cx + outDir * 3, 85, cz - 2, cx + outDir * 6, 91, cz + 2, P_CEDAR_DK, 'timber_oak');
    }
  }
  // Upper eave girders & clerestory sill beams
  g.box(45, 88, 74, 49, 94, 162, P_CEDAR_DK, 'timber_oak');
  g.box(111, 88, 74, 115, 94, 162, P_CEDAR_DK, 'timber_oak');
  g.box(46, 61, 74, 48, 63, 162, P_CEDAR, 'timber_oak');
  g.box(112, 61, 74, 114, 63, 162, P_CEDAR, 'timber_oak');

  // ArchitecturalRelief: carved clerestory gallery arch eyebrows between columns
  if (!isLod1) {
    for (const bz of [89, 108, 128, 147]) {
      archRing(fSpanLeft, {
        center: bz,
        spring: 78,
        radius: 6,
        thickness: 2,
        depth: 3,
        stone: P_BIRCH_MID,
        joint: PAL.birchBark,
        key: PAL.bronze,
      });
      archRing(fSpanRight, {
        center: bz,
        spring: 78,
        radius: 6,
        thickness: 2,
        depth: 3,
        stone: P_BIRCH_MID,
        joint: PAL.birchBark,
        key: PAL.bronze,
      });
    }
  }

  // 8 Fixed Glowing Turquoise Sea-Glass Eave Lanterns cleanly anchored to roof eave (y = 74..92)
  for (const lz of [89, 108, 128, 147]) {
    for (const lx of [38, 122]) {
      g.box(lx, 81, lz, lx, 92, lz, P_IRON, 'forged_metal');
      g.box(lx - 2, 79, lz - 2, lx + 2, 80, lz + 2, P_BRONZE, 'forged_metal');
      g.box(lx - 1, 75, lz - 1, lx + 1, 78, lz + 1, P_GLOW_SEA, 'emissive_glow');
      g.box(lx - 2, 73, lz - 2, lx + 2, 74, lz + 2, P_BRONZE_DK, 'forged_metal');
    }
  }

  // 6. Watertight Pitched Emerald-Tile Central Gallery Roof (z = 74..162, y = 91..125)
  for (let step = 0; step <= 42; step++) {
    const xL = 37 + step;
    const xR = 123 - step;
    const yR = 91 + Math.round(step * 0.79);
    if (xL > xR) break;
    const tileFn = step % 3 === 0 ? P_EMERALD_LT : P_EMERALD;
    g.box(xL, yR, 74, xL + 1, yR + 3, 162, tileFn, 'stone_masonry');
    g.box(xR - 1, yR, 74, xR, yR + 3, 162, tileFn, 'stone_masonry');
    g.box(xL + 2, yR - 2, 75, xL + 3, yR, 161, P_CEDAR_DK, 'timber_oak');
    g.box(xR - 3, yR - 2, 75, xR - 2, yR, 161, P_CEDAR_DK, 'timber_oak');
  }
  g.box(78, 123, 74, 82, 127, 162, P_BRONZE, 'forged_metal');

  // 7. Twin Living-Wood Bridgehead Gate Towers (North tz = 67, South tz = 169, y = 33..170)
  for (const tz of [67, 169]) {
    for (const px of [45, 115]) {
      g.box(px - 6, 33, tz - 8, px + 6, 102, tz + 8, P_BIRCH, 'timber_oak');
      for (let by = 41; by <= 96; by += 12) {
        g.box(px - 6, by, tz - 8, px + 6, by + 2, tz + 8, P_BARK, 'timber_oak');
      }
      g.box(px - 8, 33, tz - 9, px + 8, 38, tz + 9, P_STONE_LT, 'stone_masonry');
      g.box(px - 8, 99, tz - 9, px + 8, 104, tz + 9, P_CEDAR_DK, 'timber_oak');
      // Living canopy leaf clusters draping the outer flanks of the gate towers
      const outX = px < CX ? px - 8 : px + 6;
      g.box(outX, 54, tz - 6, outX + 2, 93, tz + 6, P_LEAF, 'timber_oak');
      g.box(outX, 66, tz - 4, outX + 2, 86, tz + 4, P_LEAF_LT, 'timber_oak');
    }

    // Tower lintel beam & bronze portal fascia
    g.box(39, 91, tz - 8, 121, 105, tz + 8, P_CEDAR_DK, 'timber_oak');
    g.box(51, 89, tz - 9, 109, 92, tz + 9, P_BRONZE, 'forged_metal');

    // ArchitecturalRelief: stepped piers and grand carved portal archRing on outer tower face
    const faceSign = tz > CZ ? 1 : -1;
    const towerFace = tz > CZ ? 'front' : 'rear';
    const fTower = wallFrame(g, towerFace, tz + faceSign * 8);
    steppedPier(fTower, { center: 45, base: 34, spring: 96, half: 3, stone: P_BIRCH_MID, trim: P_CEDAR_DK });
    steppedPier(fTower, { center: 115, base: 34, spring: 96, half: 3, stone: P_BIRCH_MID, trim: P_CEDAR_DK });
    archRing(fTower, {
      center: CX,
      spring: 64,
      radius: 25,
      thickness: 4,
      depth: 4,
      stone: P_BIRCH_MID,
      joint: PAL.birchBark,
      key: PAL.bronze,
    });

    // Ensure main walkable bridge gate portal is 100% clear (`x = 53..107, y = 33..88`)
    g.clearBox(53, 33, tz - 11, 107, 88, tz + 11);

    // Upper Tower Lantern Chamber (y = 105..134) with anchored bronze beacon pedestal & hanger
    g.box(51, 105, tz - 8, 109, 131, tz + 8, P_BIRCH_MID, 'timber_oak');
    g.box(49, 105, tz - 9, 111, 108, tz + 9, P_CEDAR, 'timber_oak');
    g.clearBox(72, 112, tz - 9, 88, 126, tz + 9);
    g.box(75, 110, tz - 3, 85, 113, tz + 3, P_BRONZE_DK, 'forged_metal');
    g.box(76, 114, tz - 3, 84, 122, tz + 3, P_GLOW_SEA, 'emissive_glow');
    g.box(75, 123, tz - 3, 85, 125, tz + 3, P_BRONZE, 'forged_metal');
    g.box(78, 125, tz - 2, 82, 128, tz + 2, P_IRON, 'forged_metal');

    // Flanking warm golden portal lanterns anchored to outer face of towers
    const faceZ = tz + faceSign * 9;
    for (const lx of [45, 115]) {
      g.box(lx - 2, 70, faceZ, lx + 2, 77, faceZ + faceSign * 2, P_BRONZE_DK, 'forged_metal');
      g.box(lx - 1, 72, faceZ, lx + 1, 75, faceZ + faceSign * 2, P_GLOW_WARM, 'emissive_rune');
    }

    // Two-Tiered Flared Emerald-Tile Pagoda Roof on each Bridgehead Tower (y = 104..170)
    for (let dy = 0; dy <= 7; dy++) {
      const pad = 12 - Math.round(dy * 1.4);
      g.box(39 - pad, 104 + dy, tz - 8 - pad, 121 + pad, 104 + dy, tz + 8 + pad, dy % 2 === 0 ? P_EMERALD : P_EMERALD_DK, 'stone_masonry');
    }
    for (let dy = 0; dy <= 30; dy++) {
      const xHalf = Math.max(3, 38 - Math.round(dy * 1.2));
      const zHalf = Math.max(3, 17 - Math.round(dy * 0.5));
      const tileFn = dy % 2 === 0 ? P_EMERALD : P_EMERALD_LT;
      g.box(CX - xHalf, 132 + dy, tz - zHalf, CX + xHalf, 132 + dy, tz + zHalf, tileFn, 'stone_masonry');
    }
    // Gilded bronze pagoda spire finial reaching y = 170
    g.box(CX - 3, 163, tz - 2, CX + 3, 165, tz + 2, P_BRONZE, 'forged_metal');
    g.box(CX - 1, 166, tz - 1, CX + 1, 170, tz + 1, P_BRONZE, 'forged_metal');
  }

  // 8. Catenary Bronze Suspension Cables swooping between the Twin Towers (z = 76..160)
  for (let z = 76; z <= 160; z++) {
    const u = (z - CZ) / 42;
    const cableY = Math.round(102 + 29 * u * u);
    g.box(42, cableY, z, 44, cableY + 2, z, P_BRONZE, 'forged_metal');
    g.box(116, cableY, z, 118, cableY + 2, z, P_BRONZE, 'forged_metal');
    if ((z - 76) % 9 === 0 && cableY > 95) {
      g.box(43, 94, z, 43, cableY - 1, z, P_BRONZE_DK, 'forged_metal');
      g.box(117, 94, z, 117, cableY - 1, z, P_BRONZE_DK, 'forged_metal');
    }
  }
}

// ---- Main build / buildVisual entrypoints ----
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptCanopyLanternBridge(g, isLod1);

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    fluidContainers,
    fluidSources,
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
  fluidContainers,
  fluidSources,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.75,10.75,14],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-3.314],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[0,0,-2.842],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.314],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.842,"hx":3.275,"hz":3.058,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-1.5165,"z":3.078,"hx":1.7585,"hz":2.822,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.7785,"z":3.078,"hx":1.4965,"hz":2.822,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.842,"hx":3.275,"hz":3.058,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":3.078,"hx":3.275,"hz":2.822,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.5165,0,-1.0072],[-1.5165,0,1.3848]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.4614,0,3.078],[0.8806,0,3.078]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.0072],[0,4.2,1.3848]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.842]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-1.5165,0,3.078]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.7785,0,3.078]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.842]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,3.078]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.314,"hx":3.275,"hz":2.586,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-1.7785,"z":2.606,"hx":1.4965,"hz":3.294,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.5165,"z":2.606,"hx":1.7585,"hz":3.294,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.314,"hx":3.275,"hz":2.586,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.606,"hx":3.275,"hz":3.294,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.7785,0,-1.7624],[-1.7785,0,0.6296]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.8806,0,2.606],[0.4614,0,2.606]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.7624],[0,4.2,0.6296]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.314]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-1.7785,0,2.606]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.5165,0,2.606]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-3.314]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.606]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
