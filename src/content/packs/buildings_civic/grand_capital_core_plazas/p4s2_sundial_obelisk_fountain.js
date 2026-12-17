/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_sundial_obelisk_fountain.js
 * Phase 4 (Wave P4B05 Seat neon04) Building Upgrade Module:
 * `c9_cap_dc_sundial_obelisk_fountain` (Sundial Obelisk Proclamation Fountain / 日晷方尖泉)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_sundial_obelisk_fountain';

const VS = 0.1; // 0.10m per voxel -> 13.2m x 13.0m x 13.2m Dawncrest plaza monument
const DIM_X = 140;
const DIM_Y = 136;
const DIM_Z = 140;

// Exact symmetric occupied outer bounds: x = 4..135, y = 0..129, z = 4..135
const OCC_MIN_X = 4;
const OCC_MAX_X = 135;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 135;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 70.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 70.0
const CX = 70;
const CZ = 70;

const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Dawncrest royal white limestone, honey sandstone, gilded bronze, slate, crimson) ----
const PAL = Object.freeze({
  whiteStone: 0xe8e1d2,
  whiteStoneLight: 0xf3ede0,
  whiteStoneShade: 0xd2c7b2,
  whiteStoneDark: 0xb8ab94,
  sandstone: 0xd6b278,
  sandstoneLight: 0xe6c894,
  sandstoneDark: 0xb58d52,
  slate: 0x454a54,
  slateDark: 0x2e323a,
  slateLight: 0x5c6370,
  bronze: 0xb88628,
  bronzeBright: 0xdca83c,
  bronzeDark: 0x7e5816,
  iron: 0x353942,
  ironLight: 0x545a66,
  crimson: 0x9b2228,
  crimsonGold: 0xd9a734,
  waterDeep: 0x2a88a8,
  waterBright: 0x4db8d4,
  waterFoam: 0x9de2ee,
  glowWarm: 0xffd46e,
  runeSolar: 0xffb840,
});

const P_WHITE = paint('ashlar', PAL.whiteStone);
const P_WHITE_LT = paint('ashlar', PAL.whiteStoneLight);
const P_WHITE_SH = paint('ashlar', PAL.whiteStoneShade);
const P_WHITE_DK = paint('ashlar', PAL.whiteStoneDark);
const P_SAND = paint('ashlar', PAL.sandstone);
const P_SAND_LT = paint('ashlar', PAL.sandstoneLight);
const P_SAND_DK = paint('ashlar', PAL.sandstoneDark);
const P_SLATE = paint('tile', PAL.slate);
const P_SLATE_DK = paint('tile', PAL.slateDark);
const P_SLATE_LT = paint('tile', PAL.slateLight);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_IRON = paint('metal', PAL.iron);
const P_IRON_LT = paint('metal', PAL.ironLight);
const P_WATER_DP = paint('silk', PAL.waterDeep);
const P_WATER_BR = paint('silk', PAL.waterBright);
const P_WATER_FM = paint('silk', PAL.waterFoam);
const P_GLOW = paint('metal', PAL.glowWarm);
const P_RUNE = paint('metal', PAL.runeSolar);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 15,
  b: 125,
  c: 15,
  d: 125,
  mid: CX,
  grade: 2,
  plate: 46,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sundial_obelisk_fountain',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 2,
  plate: 46,
  plan: Object.freeze([15, 125, 15, 125]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.6]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.2,
    z: toLZ(CZ + 55),
    widthMeters: 3.4,
    heightMeters: 3.8,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sundial_fountain_colonnade_plaza',
      name: '日晷方尖泉柱廊广场',
      story: 1,
      floorY: 0.2,
      ceilingY: 4.6,
      bounds: Object.freeze({
        minX: -5.2,
        maxX: 5.2,
        minZ: -5.2,
        maxZ: 5.2,
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (strictly version: 2, pools, flows — zero extra fields) ----
function octOutlineXZ(radiusM) {
  const r = +radiusM.toFixed(3);
  const k = +(radiusM * 0.4142).toFixed(3);
  return Object.freeze([
    Object.freeze([-k, -r]),
    Object.freeze([k, -r]),
    Object.freeze([r, -k]),
    Object.freeze([r, k]),
    Object.freeze([k, r]),
    Object.freeze([-k, r]),
    Object.freeze([-r, k]),
    Object.freeze([-r, -k]),
  ]);
}

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'lower_octagonal_basin',
      outlineXZ: octOutlineXZ(2.8),
      bottomY: 0.3,
      levelY: 0.82,
      rimY: 1.0,
      waveM: 0.025,
    }),
    Object.freeze({
      id: 'upper_octagonal_trough',
      outlineXZ: octOutlineXZ(1.4),
      bottomY: 1.35,
      levelY: 1.72,
      rimY: 1.9,
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'spout_north_cascade',
      kind: 'pour',
      source: Object.freeze([0.0, 1.78, -1.55]),
      receiver: 'lower_octagonal_basin',
      landingXZ: Object.freeze([0.0, -2.35]),
      widthM: 0.24,
    }),
    Object.freeze({
      id: 'spout_south_cascade',
      kind: 'pour',
      source: Object.freeze([0.0, 1.78, 1.55]),
      receiver: 'lower_octagonal_basin',
      landingXZ: Object.freeze([0.0, 2.35]),
      widthM: 0.24,
    }),
    Object.freeze({
      id: 'spout_west_cascade',
      kind: 'pour',
      source: Object.freeze([-1.55, 1.78, 0.0]),
      receiver: 'lower_octagonal_basin',
      landingXZ: Object.freeze([-2.35, 0.0]),
      widthM: 0.24,
    }),
    Object.freeze({
      id: 'spout_east_cascade',
      kind: 'pour',
      source: Object.freeze([1.55, 1.78, 0.0]),
      receiver: 'lower_octagonal_basin',
      landingXZ: Object.freeze([2.35, 0.0]),
      widthM: 0.24,
    }),
  ]),
});

// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'sundial_gnomon_hand',
    node: 'sundial_gnomon_hand',
    mode: 'clock',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 3.3, 0]),
    position: Object.freeze([0, 3.3, 0]),
    speed: 0.22,
  }),
  Object.freeze({
    id: 'obelisk_solar_armillary',
    node: 'obelisk_solar_armillary',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 11.2, 0]),
    position: Object.freeze([0, 11.2, 0]),
    speed: 0.35,
  }),
  Object.freeze({
    id: 'proclamation_gate_left',
    node: 'proclamation_gate_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-1.7, 0.2, 5.5]),
    position: Object.freeze([-1.7, 0.2, 5.5]),
    rangeRad: 1.48,
    speed: 1.0,
  }),
  Object.freeze({
    id: 'proclamation_gate_right',
    node: 'proclamation_gate_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([1.7, 0.2, 5.5]),
    position: Object.freeze([1.7, 0.2, 5.5]),
    rangeRad: -1.48,
    speed: 1.0,
  }),
]);

// ---- Static top-level glassPanes (8 leaded-glass lunette & pavilion panes, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([0.0, 2.7, -5.5]), size: Object.freeze([1.8, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4dca0, opacity: 0.45 }),
  Object.freeze({ position: Object.freeze([-2.8, 2.6, -5.5]), size: Object.freeze([1.2, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4dca0, opacity: 0.45 }),
  Object.freeze({ position: Object.freeze([2.8, 2.6, -5.5]), size: Object.freeze([1.2, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xf4dca0, opacity: 0.45 }),
  Object.freeze({ position: Object.freeze([0.0, 4.4, 5.5]), size: Object.freeze([2.4, 0.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xf6e2aa, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([-5.5, 2.6, -5.5]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0.7854, 0]), tint: 0xffe094, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([5.5, 2.6, -5.5]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, -0.7854, 0]), tint: 0xffe094, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([-5.5, 2.6, 5.5]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, -0.7854, 0]), tint: 0xffe094, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([5.5, 2.6, 5.5]), size: Object.freeze([0.8, 1.2]), rotation: Object.freeze([0, 0.7854, 0]), tint: 0xffe094, opacity: 0.48 }),
]);

// ---- Static top-level clothParts (8 Morningstar royal crimson-gold banners, 2-element positive size) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([-5.1, 3.0, -2.4]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.crimson, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([-5.1, 3.0, 0.0]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.crimsonGold, pin: 'top', amplitude: 0.06, phase: 0.7 }),
  Object.freeze({ position: Object.freeze([-5.1, 3.0, 2.4]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.crimson, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([5.1, 3.0, -2.4]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.crimson, pin: 'top', amplitude: 0.06, phase: 2.1 }),
  Object.freeze({ position: Object.freeze([5.1, 3.0, 0.0]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.crimsonGold, pin: 'top', amplitude: 0.06, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([5.1, 3.0, 2.4]), size: Object.freeze([0.7, 1.8]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.crimson, pin: 'top', amplitude: 0.06, phase: 3.5 }),
  Object.freeze({ position: Object.freeze([-2.9, 3.3, 6.05]), size: Object.freeze([0.8, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PAL.crimson, pin: 'top', amplitude: 0.065, phase: 4.2 }),
  Object.freeze({ position: Object.freeze([2.9, 3.3, 6.05]), size: Object.freeze([0.8, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: PAL.crimsonGold, pin: 'top', amplitude: 0.065, phase: 4.9 }),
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
    makeSocket('sock_south_gate_left', -0.9, 0.2, 6.4, -1.2, 0.2, 5.7, -0.9, 0.2, 6.6, 'proclamation_gate_left'),
    makeSocket('sock_south_gate_right', 0.9, 0.2, 6.4, 1.2, 0.2, 5.7, 0.9, 0.2, 6.6, 'proclamation_gate_right'),
    makeSocket('sock_fountain_basin', 0.0, 0.2, 4.1, 0.0, 0.2, 3.5, 0.0, 0.2, 4.3),
    makeSocket('sock_proclamation_lectern', 0.0, 0.5, -3.7, 0.0, 0.5, -4.3, 0.0, 0.5, -3.5),
    makeSocket('sock_west_colonnade_bench', -4.1, 0.2, 0.0, -4.6, 0.5, 0.0, -3.9, 0.2, 0.0),
    makeSocket('sock_south_brazier_light', -2.4, 0.2, 6.6, -2.4, 0.2, 6.1, -2.4, 0.2, 6.8),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_south_gate_left',
      kind: 'door',
      socket: 'sock_south_gate_left',
      node: 'proclamation_gate_left',
      at: Object.freeze([-1.7, 0.2, 5.5]),
    }),
    Object.freeze({
      id: 'port_south_gate_right',
      kind: 'control',
      socket: 'sock_south_gate_right',
      node: 'proclamation_gate_right',
      at: Object.freeze([1.7, 0.2, 5.5]),
    }),
    Object.freeze({
      id: 'port_fountain_basin',
      kind: 'water',
      socket: 'sock_fountain_basin',
      at: Object.freeze([0.0, 0.82, 3.0]),
    }),
    Object.freeze({
      id: 'port_proclamation_lectern',
      kind: 'counter',
      socket: 'sock_proclamation_lectern',
      at: Object.freeze([0.0, 1.4, -4.5]),
    }),
    Object.freeze({
      id: 'port_west_colonnade_bench',
      kind: 'seat',
      socket: 'sock_west_colonnade_bench',
      at: Object.freeze([-4.6, 0.6, 0.0]),
    }),
    Object.freeze({
      id: 'port_south_brazier_light',
      kind: 'light',
      socket: 'sock_south_brazier_light',
      at: Object.freeze([-2.4, 2.4, 6.0]),
    }),
  ]),
});

// ---- Geometry helpers ----
function inOctagon(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= radius && az <= radius && (ax + az) <= Math.round(radius * 1.414);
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
function buildSundialGnomonBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 14, 24, { voxelSizeMeters: VS });
  const cx = 12;
  const cz = 12;
  sg.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, P_BRONZE_DK, 'forged_metal');
  for (let z = 0; z <= 9; z++) {
    const h = Math.max(1, Math.round(9 - z * 0.85));
    sg.box(cx, 1, cz + z, cx, h, cz + z, P_BRONZE_BR, 'forged_metal');
  }
  sg.box(cx, 2, cz - 6, cx, 3, cz - 2, P_BRONZE, 'forged_metal');
  sg.box(cx - 1, 1, cz - 8, cx + 1, 4, cz - 6, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, 0, -cz * VS);
}

function buildArmillaryBuffers(lodStep) {
  const sg = new VoxelCraftGrid(20, 12, 20, { voxelSizeMeters: VS });
  const cx = 10;
  const cz = 10;
  for (let x = 2; x <= 18; x++) {
    for (let z = 2; z <= 18; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 6.8 && d <= 8.2) {
        sg.set(x, 4, z, P_BRONZE_BR(x, 4, z), 'forged_metal');
        sg.set(x, 5, z, P_BRONZE(x, 5, z), 'forged_metal');
      }
    }
  }
  sg.box(cx - 1, 3, 1, cx + 1, 6, 2, P_BRONZE_BR, 'forged_metal');
  sg.box(cx - 1, 3, 18, cx + 1, 6, 19, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 3, cz - 1, 2, 6, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(18, 3, cz - 1, 19, 6, cz + 1, P_BRONZE_BR, 'forged_metal');
  for (let i = -7; i <= 7; i++) {
    const y = Math.min(11, Math.max(0, Math.round(5 + Math.sqrt(Math.max(0, 49 - i * i)) * 0.72)));
    sg.set(cx + i, y, cz, P_BRONZE_BR(cx + i, y, cz), 'forged_metal');
    sg.set(cx, y, cz + i, P_BRONZE_BR(cx, y, cz + i), 'forged_metal');
  }
  return meshLocalGrid(sg, lodStep, -cx * VS, -5 * VS, -cz * VS);
}

function buildGateLeafBuffers(lodStep, side) {
  const sg = new VoxelCraftGrid(18, 30, 4, { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : 2;
  const xEnd = side < 0 ? 15 : 17;
  const hingeX = side < 0 ? 0 : 17;
  sg.box(xStart, 0, 1, xEnd, 1, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 26, 1, xEnd, 27, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 0, 1, xStart + 1, 27, 2, P_IRON, 'forged_metal');
  sg.box(xEnd - 1, 0, 1, xEnd, 27, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 13, 1, xEnd, 14, 2, P_IRON_LT, 'forged_metal');
  for (let x = xStart + 3; x <= xEnd - 3; x += 3) {
    sg.box(x, 2, 1, x, 26, 2, P_IRON, 'forged_metal');
    sg.box(x, 27, 1, x, 29, 2, P_BRONZE_BR, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - 2, 11, 1, midX + 2, 16, 2, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -hingeX * VS, 0, -1.5 * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'sundial_gnomon_hand',
      isBone: true,
      position: [0, 3.3, 0],
      pivot: [0, 3.3, 0],
      rotation: [0, 0, 0],
      buffers: buildSundialGnomonBuffers(lodStep),
    },
    {
      name: 'obelisk_solar_armillary',
      isBone: true,
      position: [0, 11.2, 0],
      pivot: [0, 11.2, 0],
      rotation: [0, 0, 0],
      buffers: buildArmillaryBuffers(lodStep),
    },
    {
      name: 'proclamation_gate_left',
      isBone: true,
      position: [-1.7, 0.2, 5.5],
      pivot: [-1.7, 0.2, 5.5],
      rotation: [0, 0, 0],
      buffers: buildGateLeafBuffers(lodStep, -1),
    },
    {
      name: 'proclamation_gate_right',
      isBone: true,
      position: [1.7, 0.2, 5.5],
      pivot: [1.7, 0.2, 5.5],
      rotation: [0, 0, 0],
      buffers: buildGateLeafBuffers(lodStep, 1),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptSundialObeliskFountain(g) {
  // 1. Plaza Foundation & Compass-Rose Stone Paving (y = 0..1, flush at y = 0, exact x/z = 4..135)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const onBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      const onAxis = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && Math.abs(dx) <= 46;
      const dist = Math.hypot(dx, dz);
      const onRing = (dist >= 37 && dist <= 39) || (dist >= 46 && dist <= 47.5);
      let fn = P_WHITE;
      if (onBorder) fn = P_SAND_DK;
      else if (onRing || onAxis) fn = P_SAND;
      else if (onDiag) fn = P_SLATE;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_WHITE_LT;
      else fn = P_WHITE_SH;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // 2. Stepped Octagonal Fountain Plinth & Lower Basin (y = 2..10)
  for (let dx = -36; dx <= 36; dx++) {
    for (let dz = -36; dz <= 36; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, 36)) {
        g.set(x, 2, z, P_WHITE_SH(x, 2, z), 'stone_masonry');
        g.set(x, 3, z, P_WHITE(x, 3, z), 'stone_masonry');
      }
      if (inOctagon(dx, dz, 33)) {
        const inside = inOctagon(dx, dz, 28);
        if (!inside) {
          for (let y = 4; y <= 9; y++) {
            const fn = y === 9 ? P_WHITE_LT : ((y === 5 || y === 7) ? P_SAND : P_WHITE);
            g.set(x, y, z, fn(x, y, z), 'stone_masonry');
          }
          if (!inOctagon(dx, dz, 31)) {
            g.set(x, 10, z, P_WHITE_LT(x, 10, z), 'stone_masonry');
          }
        } else {
          const bedFn = ((Math.abs(dx) + Math.abs(dz)) % 6 === 0) ? P_SLATE : P_WHITE_DK;
          g.set(x, 3, z, bedFn(x, 3, z), 'stone_masonry');
          const r = Math.hypot(dx, dz);
          const wFn = (r > 24 || (r > 19 && r < 22)) ? P_WATER_FM : (r < 17 ? P_WATER_DP : P_WATER_BR);
          g.set(x, 8, z, wFn(x, 8, z), 'water_surface');
        }
      }
    }
  }

  // 8 decorative bronze corner bollards on lower basin octagonal corners (y = 10..12)
  const octPts = [
    [31, 13], [31, -13], [-31, 13], [-31, -13],
    [13, 31], [-13, 31], [13, -31], [-13, -31],
  ];
  for (const [ox, oz] of octPts) {
    g.box(CX + ox - 1, 10, CZ + oz - 1, CX + ox + 1, 11, CZ + oz + 1, P_WHITE_LT, 'stone_masonry');
    g.set(CX + ox, 12, CZ + oz, P_BRONZE_BR(CX + ox, 12, CZ + oz), 'forged_metal');
  }

  // 3. Upper Octagonal Tiered Trough (y = 4..19)
  for (let dx = -19; dx <= 19; dx++) {
    for (let dz = -19; dz <= 19; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, 15)) {
        for (let y = 4; y <= 13; y++) {
          const fn = (y === 12 || y === 13) ? P_SAND : P_WHITE;
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
      if (inOctagon(dx, dz, 18)) {
        const inside = inOctagon(dx, dz, 14);
        if (!inside) {
          for (let y = 13; y <= 19; y++) {
            const fn = y === 19 ? P_WHITE_LT : (y === 16 ? P_SAND : P_WHITE);
            g.set(x, y, z, fn(x, y, z), 'stone_masonry');
          }
        } else {
          g.set(x, 13, z, P_WHITE_DK(x, 13, z), 'stone_masonry');
          g.set(x, 14, z, P_WHITE_DK(x, 14, z), 'stone_masonry');
          g.set(x, 17, z, P_WATER_BR(x, 17, z), 'water_surface');
        }
      }
    }
  }

  // 4 Cardinal Bronze Lion/Sun Spouts & Water Cascade Streams (N, S, E, W)
  for (const [sx, sz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = 15; r <= 19; r++) {
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.box(px - (sz !== 0 ? 1 : 0), 17, pz - (sx !== 0 ? 1 : 0), px + (sz !== 0 ? 1 : 0), 19, pz + (sx !== 0 ? 1 : 0), P_BRONZE_BR, 'forged_metal');
    }
    for (let t = 0; t <= 10; t++) {
      const frac = t / 10;
      const r = Math.round(19 + frac * 5.5);
      const y = Math.round(17 - frac * frac * 9);
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.set(px, y, pz, P_WATER_FM(px, y, pz), 'water_surface');
      if (y > 8) g.set(px, y - 1, pz, P_WATER_BR(px, y - 1, pz), 'water_surface');
    }
  }

  // 4. Central Sundial Pedestal & Bronze Hour Dial Plate (y = 14..32)
  for (let y = 14; y <= 31; y++) {
    const rad = y <= 20 ? 10 : (y <= 28 ? 8 : 11);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (!inOctagon(dx, dz, rad)) continue;
        const fn = (y === 20 || y === 29 || y === 31) ? P_SAND : P_WHITE;
        g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
      }
    }
  }
  for (let dx = -10; dx <= 10; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 10.2) continue;
      const isRing = d >= 8.5 || (d >= 5.2 && d <= 6.0);
      const fn = isRing ? P_BRONZE_BR : P_SLATE_DK;
      g.set(CX + dx, 32, CZ + dz, fn(CX + dx, 32, CZ + dz), isRing ? 'forged_metal' : 'stone_masonry');
    }
  }

  // 5. Tall Tapering Fluted Obelisk Shaft (y = 33..114)
  for (let y = 33; y <= 114; y++) {
    const t = (y - 33) / (114 - 33);
    const half = Math.max(3, Math.round(6.5 - t * 3.2));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === half && az === half && half >= 5) continue;
        const onFace = ax === half || az === half;
        const onMeridian = (ax === 0 && az === half) || (az === 0 && ax === half);
        const isBand = y === 44 || y === 64 || y === 84 || y === 104 || y === 112 || y === 113;
        if (isBand) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE_BR(CX + dx, y, CZ + dz), 'forged_metal');
        } else if (onMeridian && y >= 38 && y <= 110) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE(CX + dx, y, CZ + dz), 'forged_metal');
        } else {
          const fn = onFace ? P_WHITE_LT : P_WHITE;
          g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
        }
      }
    }
  }

  // 4 Glowing Solar Rune Niches on the Obelisk Shaft (y = 66..69, 2x4x2 emissive_rune cores on all 4 faces)
  for (const [rx, rz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const baseR = 4;
    const x0 = CX + rx * baseR - (rz !== 0 ? 1 : 0);
    const x1 = CX + rx * (baseR + 1);
    const z0 = CZ + rz * baseR - (rx !== 0 ? 1 : 0);
    const z1 = CZ + rz * (baseR + 1);
    g.box(Math.min(x0, x1), 66, Math.min(z0, z1), Math.max(x0, x1), 69, Math.max(z0, z1), P_RUNE, 'emissive_rune');
  }

  // 6. Gilded Pyramidion & Glowing Solar Crystal Finial (y = 115..129)
  for (let dy = 0; dy <= 11; dy++) {
    const half = Math.max(1, Math.round(3.5 - dy * 0.3));
    g.box(CX - half, 115 + dy, CZ - half, CX + half, 115 + dy, CZ + half, P_BRONZE_BR, 'forged_metal');
  }
  g.box(CX - 1, 126, CZ - 1, CX + 1, 128, CZ + 1, P_GLOW, 'emissive_glow');
  g.set(CX, 129, CZ, P_BRONZE_BR(CX, 129, CZ), 'forged_metal');

  // 7. Four Corner Sandstone Pavilions with Nighttime Lanterns (x = ±55, z = ±55)
  for (const [ox, oz] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) {
    const px = CX + ox;
    const pz = CZ + oz;
    g.box(px - 7, 2, pz - 7, px + 7, 5, pz + 7, P_WHITE_SH, 'stone_masonry');
    g.box(px - 6, 6, pz - 6, px + 6, 10, pz + 6, P_SAND, 'stone_masonry');
    for (const cxOff of [-5, 5]) {
      for (const czOff of [-5, 5]) {
        g.box(px + cxOff - 1, 11, pz + czOff - 1, px + cxOff + 1, 42, pz + czOff + 1, P_SAND_LT, 'stone_masonry');
        g.box(px + cxOff - 2, 11, pz + czOff - 2, px + cxOff + 2, 12, pz + czOff + 2, P_WHITE_LT, 'stone_masonry');
        g.box(px + cxOff - 2, 41, pz + czOff - 2, px + cxOff + 2, 42, pz + czOff + 2, P_WHITE_LT, 'stone_masonry');
      }
    }
    g.box(px - 7, 43, pz - 7, px + 7, 46, pz + 7, P_SAND, 'stone_masonry');
    g.box(px - 8, 46, pz - 8, px + 8, 47, pz + 8, P_WHITE_LT, 'stone_masonry');
    for (let dy = 0; dy <= 7; dy++) {
      const r = Math.max(1, 7 - dy);
      g.box(px - r, 48 + dy, pz - r, px + r, 48 + dy, pz + r, dy % 2 === 0 ? P_SLATE : P_SLATE_LT, 'stone_masonry');
    }
    g.box(px, 56, pz, px, 59, pz, P_BRONZE_BR, 'forged_metal');
    // Glowing Corner Lantern Core suspended inside pavilion (2x3x2 emissive_glow at y = 26..28)
    g.box(px - 1, 25, pz - 1, px + 1, 25, pz + 1, P_BRONZE_DK, 'forged_metal');
    g.box(px - 1, 26, pz - 1, px, 28, pz, P_GLOW, 'emissive_glow');
    g.box(px - 1, 29, pz - 1, px + 1, 29, pz + 1, P_BRONZE_BR, 'forged_metal');
    g.box(px, 30, pz, px, 42, pz, P_IRON, 'forged_metal');
  }

  // 8. East & West Honey-Sandstone Colonnade Arcades (x = ±55, z = -48..+48, 3 grand arches each)
  for (const side of [-1, 1]) {
    const wx = CX + side * 55;
    g.box(wx - 4, 2, CZ - 48, wx + 4, 5, CZ + 48, P_WHITE, 'stone_masonry');
    const benchX = wx - side * 7;
    g.box(Math.min(benchX, wx - side * 4), 2, CZ - 16, Math.max(benchX, wx - side * 4), 6, CZ + 16, P_WHITE_LT, 'stone_masonry');
    const outerX = wx + side * 3;
    g.box(outerX - 1, 6, CZ - 48, outerX + 1, 13, CZ + 48, P_SAND_DK, 'stone_masonry');
    g.box(outerX - 2, 13, CZ - 48, outerX + 2, 14, CZ + 48, P_WHITE_LT, 'stone_masonry');
    for (const pzOff of [-36, -12, 12, 36]) {
      const pz = CZ + pzOff;
      g.box(wx - 3, 6, pz - 3, wx + 3, 38, pz + 3, P_SAND, 'stone_masonry');
      g.box(wx - 4, 6, pz - 4, wx + 4, 8, pz + 4, P_WHITE_LT, 'stone_masonry');
      g.box(wx - 4, 36, pz - 4, wx + 4, 38, pz + 4, P_WHITE_LT, 'stone_masonry');
      g.box(wx - side * 4, 24, pz - 1, wx - side * 4, 28, pz + 1, P_BRONZE_BR, 'forged_metal');
    }
    for (const azOff of [-24, 0, 24]) {
      const az = CZ + azOff;
      g.box(wx - 3, 28, az - 9, wx + 3, 42, az + 9, P_SAND, 'stone_masonry');
      for (let dz = -8; dz <= 8; dz++) {
        const archH = Math.round(Math.sqrt(Math.max(0, 64 - dz * dz)));
        g.clearBox(wx - 4, 15, az + dz, wx + 4, 28 + archH, az + dz);
        const ky = 29 + archH;
        if (ky <= 41) {
          g.box(wx - 4, ky, az + dz, wx + 4, ky + 1, az + dz, P_WHITE_LT, 'stone_masonry');
        }
      }
      g.box(wx - side * 4, 39, az - 4, wx - side * 4, 39, az + 4, P_BRONZE_BR, 'forged_metal');
    }
    g.box(wx - 4, 42, CZ - 48, wx + 4, 45, CZ + 48, P_SAND_LT, 'stone_masonry');
    g.box(wx - 5, 46, CZ - 48, wx + 5, 47, CZ + 48, P_WHITE_LT, 'stone_masonry');
    for (let z = CZ - 46; z <= CZ + 46; z += 6) {
      g.box(wx - 3, 48, z - 1, wx + 3, 50, z + 1, P_WHITE, 'stone_masonry');
    }
  }

  // 9. North Exedra Proclamation Dais (-Z Facade, z = CZ - 55)
  const nz = CZ - 55;
  g.box(CX - 22, 2, CZ - 51, CX + 22, 4, CZ - 39, P_WHITE, 'stone_masonry');
  g.box(CX - 16, 5, CZ - 51, CX + 16, 6, CZ - 42, P_WHITE_LT, 'stone_masonry');
  g.box(CX - 48, 2, nz - 4, CX + 48, 45, nz + 4, P_SAND, 'stone_masonry');
  for (const pxOff of [-40, -16, 16, 40]) {
    g.box(CX + pxOff - 3, 2, nz - 5, CX + pxOff + 3, 46, nz + 5, P_WHITE, 'stone_masonry');
    g.box(CX + pxOff - 2, 47, nz - 2, CX + pxOff + 2, 52, nz + 2, P_WHITE_LT, 'stone_masonry');
  }
  const northBays = [
    { cx: 0, hw: 9, y0: 18, y1: 36 },
    { cx: -28, hw: 6, y0: 18, y1: 34 },
    { cx: 28, hw: 6, y0: 18, y1: 34 },
  ];
  for (const bay of northBays) {
    g.clearBox(CX + bay.cx - bay.hw, bay.y0, nz - 5, CX + bay.cx + bay.hw, bay.y1, nz + 5);
    g.box(CX + bay.cx - bay.hw - 1, bay.y0 - 2, nz - 5, CX + bay.cx + bay.hw + 1, bay.y0 - 1, nz + 5, P_WHITE_LT, 'stone_masonry');
    g.box(CX + bay.cx - bay.hw - 1, bay.y1 + 1, nz - 5, CX + bay.cx + bay.hw + 1, bay.y1 + 2, nz + 5, P_WHITE_LT, 'stone_masonry');
  }
  g.box(CX - 48, 45, nz - 5, CX + 48, 47, nz + 5, P_WHITE_LT, 'stone_masonry');
  for (let dy = 0; dy <= 10; dy++) {
    const hw = Math.max(2, 18 - dy * 2);
    g.box(CX - hw, 48 + dy, nz - 4, CX + hw, 48 + dy, nz + 4, P_SAND_LT, 'stone_masonry');
  }
  // Royal Proclamation Lectern & Inscribed Bronze Tablet on North Dais
  g.box(CX - 5, 7, CZ - 46, CX + 5, 13, CZ - 43, P_WHITE_LT, 'stone_masonry');
  g.box(CX - 4, 14, CZ - 46, CX + 4, 15, CZ - 44, P_BRONZE_BR, 'forged_metal');

  // 10. South Triumphal Proclamation Archway (+Z Front Facade, z = CZ + 55)
  const sz = CZ + 55;
  for (const side of [-1, 1]) {
    const xA = side < 0 ? CX - 48 : CX + 22;
    const xB = side < 0 ? CX - 22 : CX + 48;
    g.box(xA, 2, sz - 3, xB, 13, sz + 3, P_SAND, 'stone_masonry');
    g.box(xA, 13, sz - 4, xB, 14, sz + 4, P_WHITE_LT, 'stone_masonry');
    const midCol = Math.round((xA + xB) / 2);
    g.box(midCol - 2, 15, sz - 2, midCol + 2, 41, sz + 2, P_SAND_LT, 'stone_masonry');
    g.box(xA, 42, sz - 4, xB, 46, sz + 4, P_SAND_LT, 'stone_masonry');
    g.box(xA, 46, sz - 5, xB, 47, sz + 5, P_WHITE_LT, 'stone_masonry');
  }

  for (const side of [-1, 1]) {
    const px = CX + side * 22;
    g.box(px - 5, 2, sz - 5, px + 5, 52, sz + 5, P_SAND, 'stone_masonry');
    g.box(px - 6, 2, sz - 6, px + 6, 7, sz + 6, P_WHITE, 'stone_masonry');
    g.box(px - 6, 38, sz - 6, px + 6, 40, sz + 6, P_WHITE_LT, 'stone_masonry');
    g.box(px - 3, 8, sz + 5, px + 3, 48, sz + 6, P_WHITE_LT, 'stone_masonry');
    // Flanking South Brazier Lantern Pedestals (x = CX ± 24, z = sz + 4..7)
    const lx = CX + side * 24;
    g.box(lx - 2, 2, sz + 4, lx + 2, 20, sz + 7, P_WHITE, 'stone_masonry');
    g.box(lx - 2, 21, sz + 4, lx + 2, 22, sz + 7, P_BRONZE_DK, 'forged_metal');
    g.box(lx - 1, 23, sz + 5, lx, 25, sz + 6, P_GLOW, 'emissive_glow');
    g.box(lx - 2, 26, sz + 4, lx + 2, 27, sz + 7, P_BRONZE_BR, 'forged_metal');
  }

  g.box(CX - 26, 39, sz - 5, CX + 26, 54, sz + 5, P_SAND_LT, 'stone_masonry');
  g.box(CX - 28, 53, sz - 6, CX + 28, 55, sz + 6, P_WHITE_LT, 'stone_masonry');
  // Clean 3.4m wide x 3.8m tall open doorway (+Z)
  g.clearBox(CX - 17, 2, sz - 7, CX + 17, 38, sz + 7);
  // Clerestory transom window above doorway
  g.clearBox(CX - 12, 41, sz - 6, CX + 12, 47, sz + 6);
  // South Pediment Crown & Gilded Sun Crest
  for (let dy = 0; dy <= 6; dy++) {
    const hw = Math.max(4, 22 - dy * 3);
    g.box(CX - hw, 56 + dy, sz - 4, CX + hw, 56 + dy, sz + 4, P_SAND, 'stone_masonry');
  }
  g.box(CX - 4, 56, sz + 5, CX + 4, 61, sz + 5, P_BRONZE_BR, 'forged_metal');

  // South Ceremonial Entry Steps within exact plaza bounds (z = sz + 5 .. 135)
  g.box(CX - 18, 0, sz + 5, CX + 18, 1, OCC_MAX_Z, P_WHITE_LT, 'stone_masonry');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptSundialObeliskFountain(g);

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
