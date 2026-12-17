/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_canopy_lantern_bridge.js
 * Phase 4 (Wave P4B06 Seat neon04) Building Upgrade Module:
 * `c9_cap_wb_canopy_lantern_bridge` (Canopy Lantern Suspended Gallery Bridge / 树冠提灯桥)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_canopy_lantern_bridge';

const VS = 0.1; // 0.10m per voxel -> 8.8m x 10.7m x 14.0m Whitebirch covered lantern bridge
const DIM_X = 100;
const DIM_Y = 114;
const DIM_Z = 148;

// Exact symmetric occupied outer bounds: x = 6..93, y = 0..106, z = 4..143
const OCC_MIN_X = 6;
const OCC_MAX_X = 93;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 143;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 50.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 74.0
const CX = 50;
const CZ = 74;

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
  mossStone: 0x567448,
  emeraldTile: 0x2c7a62,
  emeraldLight: 0x3f967a,
  emeraldDark: 0x1e5c4a,
  canopyLeaf: 0x3f7d45,
  canopyLeafLt: 0x599a56,
  bronze: 0xc89a38,
  bronzeDark: 0x8a6520,
  iron: 0x363b42,
  waterDeep: 0x247888,
  waterMid: 0x3ba2b2,
  waterFoam: 0x8ae0e8,
  seaGlassGlow: 0x70f0ff,
  warmRune: 0xffd670,
  bannerTeal: 0x25786c,
  bannerGold: 0xdba83c,
});

const P_BIRCH = paint('plaster', PAL.birchLight);
const P_BIRCH_MID = paint('plaster', PAL.birchMid);
const P_BARK = paint('timber', PAL.birchBark);
const P_CEDAR = paint('timber', PAL.cedar);
const P_CEDAR_DK = paint('timber', PAL.cedarDark);
const P_CEDAR_WM = paint('timber', PAL.cedarWarm);
const P_STONE = paint('ashlar', PAL.stone);
const P_STONE_LT = paint('ashlar', PAL.stoneLight);
const P_STONE_DK = paint('ashlar', PAL.stoneDark);
const P_MOSS = paint('ashlar', PAL.mossStone);
const P_EMERALD = paint('tile', PAL.emeraldTile);
const P_EMERALD_LT = paint('tile', PAL.emeraldLight);
const P_EMERALD_DK = paint('tile', PAL.emeraldDark);
const P_LEAF = paint('thatch', PAL.canopyLeaf);
const P_LEAF_LT = paint('thatch', PAL.canopyLeafLt);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_IRON = paint('metal', PAL.iron);
const P_WATER_DP = paint('silk', PAL.waterDeep);
const P_WATER_MD = paint('silk', PAL.waterMid);
const P_WATER_FM = paint('silk', PAL.waterFoam);
const P_GLOW_SEA = paint('metal', PAL.seaGlassGlow);
const P_GLOW_WARM = paint('metal', PAL.warmRune);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 26,
  b: 74,
  c: 22,
  d: 125,
  mid: CX,
  grade: 20,
  plate: 58,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canopy_lantern_bridge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 20,
  plate: 58,
  plan: Object.freeze([26, 74, 22, 125]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.8]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 2.1,
    z: toLZ(106),
    widthMeters: 3.4,
    heightMeters: 3.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_lantern_gallery_span',
      name: '白桦树冠提灯廊桥通道',
      story: 1,
      floorY: 2.1,
      ceilingY: 5.8,
      bounds: Object.freeze({
        minX: toLX(32),
        maxX: toLX(68),
        minZ: toLZ(38),
        maxZ: toLZ(110),
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (bridge canal stream underneath along X + 2 embankment spring pours) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'canal_stream_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(8), toLZ(46)]),
        Object.freeze([toLX(91), toLZ(46)]),
        Object.freeze([toLX(91), toLZ(101)]),
        Object.freeze([toLX(8), toLZ(101)]),
      ]),
      bottomY: 0.2,
      levelY: 0.72,
      rimY: 1.0,
      waveM: 0.03,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_embankment_spring',
      kind: 'pour',
      source: Object.freeze([toLX(16), 1.08, toLZ(45)]),
      receiver: 'canal_stream_pool',
      landingXZ: Object.freeze([toLX(16), toLZ(50)]),
      widthM: 0.35,
    }),
    Object.freeze({
      id: 'east_embankment_spring',
      kind: 'pour',
      source: Object.freeze([toLX(84), 1.08, toLZ(102)]),
      receiver: 'canal_stream_pool',
      landingXZ: Object.freeze([toLX(84), toLZ(97)]),
      widthM: 0.35,
    }),
  ]),
});

// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bridge_gate_left',
    node: 'bridge_gate_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(33), toLY(21), toLZ(106)]),
    position: Object.freeze([toLX(33), toLY(21), toLZ(106)]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'bridge_gate_right',
    node: 'bridge_gate_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(67), toLY(21), toLZ(106)]),
    position: Object.freeze([toLX(67), toLY(21), toLZ(106)]),
    rangeRad: -1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'lantern_chime_west',
    node: 'lantern_chime_west',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(24), toLY(57), toLZ(74)]),
    position: Object.freeze([toLX(24), toLY(57), toLZ(74)]),
    rangeRad: 0.16,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'lantern_chime_east',
    node: 'lantern_chime_east',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(76), toLY(57), toLZ(74)]),
    position: Object.freeze([toLX(76), toLY(57), toLZ(74)]),
    rangeRad: -0.16,
    speed: 1.2,
  }),
]);

// ---- Static top-level glassPanes (8 glazed clerestory sea-glass gallery bays) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(29), toLY(46), toLZ(56)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(29), toLY(46), toLZ(68)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(29), toLY(46), toLZ(80)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(29), toLY(46), toLZ(92)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(71), toLY(46), toLZ(56)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(71), toLY(46), toLZ(68)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(71), toLY(46), toLZ(80)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(71), toLY(46), toLZ(92)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef2f8, opacity: 0.44 }),
]);

// ---- Static top-level clothParts (8 Emeraldbough silk banners hanging on bridgehead towers & eaves) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(28), toLY(48), toLZ(113.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(72), toLY(48), toLZ(113.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
  Object.freeze({ position: Object.freeze([toLX(28), toLY(48), toLZ(34.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.6 }),
  Object.freeze({ position: Object.freeze([toLX(72), toLY(48), toLZ(34.5)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.06, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([toLX(25), toLY(44), toLZ(62)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.065, phase: 3.2 }),
  Object.freeze({ position: Object.freeze([toLX(25), toLY(44), toLZ(86)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLX(75), toLY(44), toLZ(62)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.065, phase: 4.8 }),
  Object.freeze({ position: Object.freeze([toLX(75), toLY(44), toLZ(86)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerTeal, pin: 'top', amplitude: 0.065, phase: 5.6 }),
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
      at: Object.freeze([toLX(33), toLY(21), toLZ(106)]),
    }),
    Object.freeze({
      id: 'port_bridge_gate_right',
      kind: 'control',
      socket: 'sock_bridge_gate_right',
      node: 'bridge_gate_right',
      at: Object.freeze([toLX(67), toLY(21), toLZ(106)]),
    }),
    Object.freeze({
      id: 'port_canal_overlook',
      kind: 'counter',
      socket: 'sock_canal_overlook',
      at: Object.freeze([toLX(31), toLY(30), toLZ(74)]),
    }),
    Object.freeze({
      id: 'port_canal_water',
      kind: 'water',
      socket: 'sock_canal_bank_water',
      at: Object.freeze([toLX(18), 0.72, toLZ(101)]),
    }),
    Object.freeze({
      id: 'port_bridge_bench',
      kind: 'seat',
      socket: 'sock_bridge_bench',
      at: Object.freeze([toLX(68), toLY(27), toLZ(74)]),
    }),
    Object.freeze({
      id: 'port_south_lantern',
      kind: 'light',
      socket: 'sock_south_lantern',
      at: Object.freeze([toLX(26), toLY(46), toLZ(112)]),
    }),
  ]),
});

// ---- Geometry helpers ----
function deckYAtZ(z) {
  if (z <= 45) return 20;
  if (z >= 102) return 20;
  const u = (z - 74) / 28;
  return Math.round(24 - 4 * u * u);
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

// ---- Build local-space kinetic child meshes (ZERO double-offset) ----
function buildBridgeGateLeafBuffers(lodStep, side) {
  const sg = new VoxelCraftGrid(18, 28, 4, { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : 2;
  const xEnd = side < 0 ? 15 : 17;
  const hingeX = side < 0 ? 0 : 17;
  sg.box(xStart, 0, 1, xEnd, 1, 2, P_CEDAR_DK, 'timber_oak');
  sg.box(xStart, 24, 1, xEnd, 25, 2, P_CEDAR_DK, 'timber_oak');
  sg.box(xStart, 0, 1, xStart + 1, 25, 2, P_BIRCH, 'timber_oak');
  sg.box(xEnd - 1, 0, 1, xEnd, 25, 2, P_BIRCH, 'timber_oak');
  sg.box(xStart, 12, 1, xEnd, 13, 2, P_CEDAR, 'timber_oak');
  for (let x = xStart + 3; x <= xEnd - 3; x += 3) {
    sg.box(x, 2, 1, x, 24, 2, P_BIRCH_MID, 'timber_oak');
    sg.box(x, 25, 1, x, 27, 2, P_BRONZE, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - 2, 10, 1, midX + 2, 15, 2, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -hingeX * VS, 0, -1.5 * VS);
}

function buildHangingLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(8, 16, 8, { voxelSizeMeters: VS });
  const cx = 4;
  const cz = 4;
  sg.box(cx, 9, cz, cx, 15, cz, P_IRON, 'forged_metal');
  sg.box(cx - 2, 8, cz - 2, cx + 2, 9, cz + 2, P_BRONZE, 'forged_metal');
  sg.box(cx - 2, 3, cz - 2, cx + 2, 4, cz + 2, P_BRONZE_DK, 'forged_metal');
  sg.box(cx - 1, 5, cz - 1, cx + 1, 7, cz + 1, P_GLOW_SEA, 'emissive_glow');
  sg.box(cx, 1, cz, cx, 2, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, -15 * VS, -cz * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'bridge_gate_left',
      isBone: true,
      position: [toLX(33), toLY(21), toLZ(106)],
      pivot: [toLX(33), toLY(21), toLZ(106)],
      rotation: [0, 0, 0],
      buffers: buildBridgeGateLeafBuffers(lodStep, -1),
    },
    {
      name: 'bridge_gate_right',
      isBone: true,
      position: [toLX(67), toLY(21), toLZ(106)],
      pivot: [toLX(67), toLY(21), toLZ(106)],
      rotation: [0, 0, 0],
      buffers: buildBridgeGateLeafBuffers(lodStep, 1),
    },
    {
      name: 'lantern_chime_west',
      isBone: true,
      position: [toLX(24), toLY(57), toLZ(74)],
      pivot: [toLX(24), toLY(57), toLZ(74)],
      rotation: [0, 0, 0],
      buffers: buildHangingLanternBuffers(lodStep),
    },
    {
      name: 'lantern_chime_east',
      isBone: true,
      position: [toLX(76), toLY(57), toLZ(74)],
      pivot: [toLX(76), toLY(57), toLZ(74)],
      rotation: [0, 0, 0],
      buffers: buildHangingLanternBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptCanopyLanternBridge(g) {
  // 1. Base Riverbed & Stone Embankment Apron (y = 0..1 flush at y = 0, exact x = 6..93, z = 4..143)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MAX_Z, P_STONE_DK, 'stone_masonry');

  // Canal water basin between z = 46..101 (water surface at y = 7, stone bed at y = 2)
  g.box(OCC_MIN_X + 2, 2, 46, OCC_MAX_X - 2, 2, 101, P_STONE_DK, 'stone_masonry');
  for (let x = OCC_MIN_X + 2; x <= OCC_MAX_X - 2; x++) {
    for (let z = 46; z <= 101; z++) {
      const distEdge = Math.min(z - 46, 101 - z);
      const isStreak = (x + z * 2) % 11 === 0 && distEdge > 4;
      const fn = (distEdge <= 2 || isStreak) ? P_WATER_FM : (distEdge < 12 ? P_WATER_MD : P_WATER_DP);
      g.set(x, 7, z, fn(x, 7, z), 'water_surface');
    }
  }

  // North & South Mossy Stone Quay Embankments flanking the canal (z = 4..45 and z = 102..143)
  g.box(OCC_MIN_X, 2, OCC_MIN_Z, OCC_MAX_X, 10, 45, P_STONE, 'stone_masonry');
  g.box(OCC_MIN_X, 2, 102, OCC_MAX_X, 10, OCC_MAX_Z, P_STONE, 'stone_masonry');
  g.box(OCC_MIN_X, 10, 43, OCC_MAX_X, 11, 45, P_MOSS, 'stone_masonry');
  g.box(OCC_MIN_X, 10, 102, OCC_MAX_X, 11, 104, P_MOSS, 'stone_masonry');
  for (const bx of [12, 87]) {
    for (const bz of [43, 104]) {
      g.box(bx - 1, 12, bz - 1, bx + 1, 17, bz + 1, P_STONE_LT, 'stone_masonry');
      g.box(bx - 1, 18, bz - 1, bx + 1, 18, bz + 1, P_BRONZE, 'forged_metal');
    }
  }
  // Carved bronze water spouts on North-West & South-East embankments matching waterLayout.flows
  g.box(15, 9, 44, 17, 11, 46, P_BRONZE, 'forged_metal');
  g.box(83, 9, 101, 85, 11, 103, P_BRONZE, 'forged_metal');

  // 2. Twin Bridgehead Stone Abutments (North z = 22..45, South z = 102..125, x = 22..77, y = 11..20)
  for (const [z0, z1] of [[22, 45], [102, 125]]) {
    g.box(22, 11, z0, 77, 20, z1, P_STONE, 'stone_masonry');
    g.box(21, 19, z0, 78, 20, z1, P_STONE_LT, 'stone_masonry');
    for (const px of [24, 71]) {
      g.box(px, 2, z0 === 22 ? 42 : 101, px + 5, 20, z0 === 22 ? 47 : 106, P_MOSS, 'stone_masonry');
      g.box(px + 1, 8, z0 === 22 ? 45 : 100, px + 4, 21, z0 === 22 ? 48 : 103, P_CEDAR_DK, 'timber_oak');
    }
    g.box(31, 20, z0, 69, 20, z1, P_CEDAR_WM, 'timber_oak');
  }

  // 3. Smooth 1-Voxel-Rise Stone Approach Stairs (South +Z z = 126..143, North -Z z = 4..21)
  for (let s = 0; s < 10; s++) {
    const zS = 135 - s;
    const zN = 12 + s;
    const yTop = 11 + s;
    g.box(32, 11, zS, 68, yTop, zS, P_STONE_LT, 'stone_masonry');
    g.box(28, 11, zS, 31, yTop + 4, zS, P_STONE, 'stone_masonry');
    g.box(69, 11, zS, 72, yTop + 4, zS, P_STONE, 'stone_masonry');
    g.box(32, 11, zN, 68, yTop, zN, P_STONE_LT, 'stone_masonry');
    g.box(28, 11, zN, 31, yTop + 4, zN, P_STONE, 'stone_masonry');
    g.box(69, 11, zN, 72, yTop + 4, zN, P_STONE, 'stone_masonry');
  }
  for (let s = 0; s < 8; s++) {
    const yTop = 10 - s;
    g.box(32, 2, 136 + s, 68, yTop, 136 + s, P_STONE_LT, 'stone_masonry');
    g.box(32, 2, 11 - s, 68, yTop, 11 - s, P_STONE_LT, 'stone_masonry');
  }

  // 4. Central Arched Covered Span Deck & Parabolic Cedar Arch Ribs (z = 46..101)
  for (let z = 46; z <= 101; z++) {
    const dy = deckYAtZ(z);
    g.box(30, dy - 1, z, 70, dy, z, z % 3 === 0 ? P_CEDAR : P_CEDAR_WM, 'timber_oak');
    g.box(28, dy - 2, z, 30, dy + 1, z, P_CEDAR_DK, 'timber_oak');
    g.box(70, dy - 2, z, 72, dy + 1, z, P_CEDAR_DK, 'timber_oak');

    const u = (z - 74) / 28;
    const ribY = Math.round(21 - 11 * u * u);
    g.box(28, Math.max(9, ribY - 2), z, 32, Math.min(dy - 1, ribY + 1), z, P_CEDAR_DK, 'timber_oak');
    g.box(68, Math.max(9, ribY - 2), z, 72, Math.min(dy - 1, ribY + 1), z, P_CEDAR_DK, 'timber_oak');
    if ((z - 46) % 6 === 0 && dy - 2 > ribY + 1) {
      g.box(29, ribY + 1, z, 31, dy - 2, z, P_CEDAR, 'timber_oak');
      g.box(69, ribY + 1, z, 71, dy - 2, z, P_CEDAR, 'timber_oak');
    }

    g.box(29, dy + 1, z, 30, dy + 3, z, P_BIRCH_MID, 'timber_oak');
    g.box(70, dy + 1, z, 71, dy + 3, z, P_BIRCH_MID, 'timber_oak');
    g.box(28, dy + 10, z, 31, dy + 11, z, P_CEDAR, 'timber_oak');
    g.box(69, dy + 10, z, 72, dy + 11, z, P_CEDAR, 'timber_oak');
    if (z % 3 === 0) {
      g.box(29, dy + 4, z, 30, dy + 9, z, P_BIRCH, 'timber_oak');
      g.box(70, dy + 4, z, 71, dy + 9, z, P_BIRCH, 'timber_oak');
    }
  }
  g.box(65, 24, 66, 69, 28, 82, P_CEDAR, 'timber_oak');

  // 5. Gallery Columns, Glazed Clerestory Framing & Hanging Eave Lanterns (z = 48..99)
  for (const cz of [50, 62, 74, 86, 98]) {
    const dy = deckYAtZ(cz);
    for (const cx of [29, 71]) {
      g.box(cx - 1, dy + 1, cz - 1, cx + 1, 58, cz + 1, P_BIRCH, 'timber_oak');
      for (let by = dy + 6; by <= 54; by += 7) {
        g.box(cx - 1, by, cz - 1, cx + 1, by, cz + 1, P_BARK, 'timber_oak');
      }
      const outDir = cx < CX ? -1 : 1;
      g.box(cx + outDir * 2, 53, cz - 1, cx + outDir * 4, 57, cz + 1, P_CEDAR_DK, 'timber_oak');
    }
  }
  g.box(28, 55, 46, 31, 59, 101, P_CEDAR_DK, 'timber_oak');
  g.box(69, 55, 46, 72, 59, 101, P_CEDAR_DK, 'timber_oak');
  g.box(29, 38, 46, 30, 39, 101, P_CEDAR, 'timber_oak');
  g.box(70, 38, 46, 71, 39, 101, P_CEDAR, 'timber_oak');

  // 8 Fixed Glowing Turquoise Sea-Glass Eave Lanterns cleanly anchored to roof eave (y = 51..58)
  for (const lz of [56, 68, 80, 92]) {
    for (const lx of [24, 76]) {
      g.box(lx, 51, lz, lx, 58, lz, P_IRON, 'forged_metal');
      g.box(lx - 1, 50, lz - 1, lx + 1, 50, lz + 1, P_BRONZE, 'forged_metal');
      g.box(lx - 1, 47, lz - 1, lx, 49, lz, P_GLOW_SEA, 'emissive_glow');
      g.box(lx - 1, 46, lz - 1, lx + 1, 46, lz + 1, P_BRONZE_DK, 'forged_metal');
    }
  }

  // 6. Watertight Pitched Emerald-Tile Central Gallery Roof (z = 46..101, y = 57..78)
  for (let step = 0; step <= 26; step++) {
    const xL = 23 + step;
    const xR = 77 - step;
    const yR = 57 + Math.round(step * 0.78);
    if (xL > xR) break;
    const tileFn = step % 2 === 0 ? P_EMERALD : P_EMERALD_LT;
    g.box(xL, yR, 46, xL + 1, yR + 2, 101, tileFn, 'stone_masonry');
    g.box(xR - 1, yR, 46, xR, yR + 2, 101, tileFn, 'stone_masonry');
    g.box(xL + 1, yR - 1, 47, xL + 2, yR, 100, P_CEDAR_DK, 'timber_oak');
    g.box(xR - 2, yR - 1, 47, xR - 1, yR, 100, P_CEDAR_DK, 'timber_oak');
  }
  g.box(49, 77, 46, 51, 79, 101, P_BRONZE, 'forged_metal');

  // 7. Twin Living-Wood Bridgehead Gate Towers (North z = 36..48, South z = 100..112, y = 21..106)
  for (const tz of [42, 106]) {
    for (const px of [28, 72]) {
      g.box(px - 4, 21, tz - 5, px + 4, 64, tz + 5, P_BIRCH, 'timber_oak');
      for (let by = 26; by <= 60; by += 8) {
        g.box(px - 4, by, tz - 5, px + 4, by + 1, tz + 5, P_BARK, 'timber_oak');
      }
      g.box(px - 5, 21, tz - 6, px + 5, 24, tz + 6, P_STONE_LT, 'stone_masonry');
      g.box(px - 5, 62, tz - 6, px + 5, 65, tz + 6, P_CEDAR_DK, 'timber_oak');
      const outX = px < CX ? px - 5 : px + 4;
      g.box(outX, 34, tz - 4, outX + 1, 58, tz + 4, P_LEAF, 'timber_oak');
      g.box(outX, 42, tz - 3, outX + 1, 54, tz + 3, P_LEAF_LT, 'timber_oak');
    }

    g.box(24, 57, tz - 5, 76, 66, tz + 5, P_CEDAR_DK, 'timber_oak');
    g.box(32, 56, tz - 6, 68, 58, tz + 6, P_BRONZE, 'forged_metal');
    g.clearBox(33, 21, tz - 7, 67, 55, tz + 7);

    // Upper Tower Lantern Chamber (y = 66..84) with anchored bronze beacon pedestal & hanger
    g.box(32, 66, tz - 5, 68, 82, tz + 5, P_BIRCH_MID, 'timber_oak');
    g.box(31, 66, tz - 6, 69, 68, tz + 6, P_CEDAR, 'timber_oak');
    g.clearBox(45, 70, tz - 6, 55, 79, tz + 6);
    g.box(47, 69, tz - 2, 53, 71, tz + 2, P_BRONZE_DK, 'forged_metal');
    g.box(48, 72, tz - 2, 52, 76, tz + 2, P_GLOW_SEA, 'emissive_glow');
    g.box(47, 77, tz - 2, 53, 78, tz + 2, P_BRONZE, 'forged_metal');
    g.box(49, 78, tz - 1, 51, 80, tz + 1, P_IRON, 'forged_metal');

    // Flanking warm golden portal lanterns anchored to outer face of towers
    const faceSign = tz > CZ ? 1 : -1;
    const faceZ = tz + faceSign * 6;
    for (const lx of [28, 72]) {
      g.box(lx - 1, 44, faceZ, lx + 1, 48, faceZ + faceSign, P_BRONZE_DK, 'forged_metal');
      g.box(lx - 1, 45, faceZ, lx, 47, faceZ + faceSign, P_GLOW_WARM, 'emissive_rune');
    }

    // Two-Tiered Flared Emerald-Tile Pagoda Roof on each Bridgehead Tower (y = 65..106)
    for (let dy = 0; dy <= 4; dy++) {
      const pad = 8 - dy;
      g.box(24 - pad, 65 + dy, tz - 5 - pad, 76 + pad, 65 + dy, tz + 5 + pad, dy % 2 === 0 ? P_EMERALD : P_EMERALD_DK, 'stone_masonry');
    }
    for (let dy = 0; dy <= 18; dy++) {
      const xHalf = Math.max(2, 24 - Math.round(dy * 1.25));
      const zHalf = Math.max(2, 11 - Math.round(dy * 0.55));
      const tileFn = dy % 2 === 0 ? P_EMERALD : P_EMERALD_LT;
      g.box(CX - xHalf, 83 + dy, tz - zHalf, CX + xHalf, 83 + dy, tz + zHalf, tileFn, 'stone_masonry');
    }
    g.box(CX - 2, 102, tz - 1, CX + 2, 103, tz + 1, P_BRONZE, 'forged_metal');
    g.box(CX, 104, tz, CX, 106, tz, P_BRONZE, 'forged_metal');
  }

  // 8. Catenary Bronze Suspension Cables swooping between the Twin Towers (z = 48..100)
  for (let z = 48; z <= 100; z++) {
    const u = (z - 74) / 26;
    const cableY = Math.round(64 + 18 * u * u);
    g.box(26, cableY, z, 27, cableY + 1, z, P_BRONZE, 'forged_metal');
    g.box(73, cableY, z, 74, cableY + 1, z, P_BRONZE, 'forged_metal');
    if ((z - 48) % 6 === 0 && cableY > 60) {
      g.box(26, 59, z, 26, cableY - 1, z, P_BRONZE_DK, 'forged_metal');
      g.box(74, 59, z, 74, cableY - 1, z, P_BRONZE_DK, 'forged_metal');
    }
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptCanopyLanternBridge(g);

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
