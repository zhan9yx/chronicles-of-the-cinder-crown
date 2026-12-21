/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_sundial_obelisk_fountain.js
 * Phase 4 (Wave P4B05 Seat neon04) Building Upgrade Module (Unified Variant B 0.0625m):
 * `c9_cap_dc_sundial_obelisk_fountain` (Sundial Obelisk Proclamation Fountain / 日晷方尖泉)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_dc_sundial_obelisk_fountain';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 0.0625m per voxel -> ~13.19m x 12.94m x 13.19m Dawncrest plaza monument
const DIM_X = 224;
const DIM_Y = 218;
const DIM_Z = 224;

// Exact symmetric occupied outer bounds: x = 6..216, y = 0..206, z = 6..216
const OCC_MIN_X = sc(4);
const OCC_MAX_X = sc(135);
const OCC_MIN_Z = sc(4);
const OCC_MAX_Z = sc(135);
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5;
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5;
const CX = sc(70);
const CZ = sc(70);

const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Dawncrest royal white limestone, honey sandstone, gilded bronze, slate, crimson) ----
const PAL = Object.freeze({
  whiteStone: 0xe8e1d2,
  whiteStoneLight: 0xf3ede0,
  whiteStoneShade: 0xd2c7b2,
  whiteStoneDark: 0xb8ab94,
  marbleVein: 0xdfd6c3,
  sandstone: 0xd6b278,
  sandstoneLight: 0xe6c894,
  sandstoneDark: 0xb58d52,
  sandstoneWarm: 0xc9a062,
  slate: 0x454a54,
  slateDark: 0x2e323a,
  slateLight: 0x5c6370,
  bronze: 0xb88628,
  bronzeBright: 0xdca83c,
  bronzeDark: 0x7e5816,
  bronzePatina: 0x4b7e74,
  iron: 0x353942,
  ironLight: 0x545a66,
  crimson: 0x9b2228,
  crimsonGold: 0xd9a734,
  glowWarm: 0xffd46e,
  runeSolar: 0xffb840,
});

const P_WHITE = paint('ashlar', PAL.whiteStone);
const P_WHITE_LT = paint('ashlar', PAL.whiteStoneLight);
const P_WHITE_SH = paint('ashlar', PAL.whiteStoneShade);
const P_WHITE_DK = paint('ashlar', PAL.whiteStoneDark);
const P_MARBLE_VN = paint('ashlar', PAL.marbleVein);
const P_SAND = paint('ashlar', PAL.sandstone);
const P_SAND_LT = paint('ashlar', PAL.sandstoneLight);
const P_SAND_DK = paint('ashlar', PAL.sandstoneDark);
const P_SAND_WRM = paint('ashlar', PAL.sandstoneWarm);
const P_SLATE = paint('tile', PAL.slate);
const P_SLATE_DK = paint('tile', PAL.slateDark);
const P_SLATE_LT = paint('tile', PAL.slateLight);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_BRONZE_PAT = paint('metal', PAL.bronzePatina);
const P_IRON = paint('metal', PAL.iron);
const P_IRON_LT = paint('metal', PAL.ironLight);
const P_GLOW = paint('metal', PAL.glowWarm);
const P_RUNE = paint('metal', PAL.runeSolar);

// ---- Static top-level dry fluidContainers & fluidSources (Blueprint 402B) ----
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_lower_octagonal_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 9400,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_lower_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.9375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.8125,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_north',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: 0.9375, z: -2.35 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_south',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: 0.9375, z: 2.35 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_west',
        kind: 'inlet',
        localPos: Object.freeze({ x: -2.35, y: 0.9375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_inlet_east',
        kind: 'inlet',
        localPos: Object.freeze({ x: 2.35, y: 0.9375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'port_lower_basin_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: 0.4375, z: 2.1 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_upper_octagonal_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 1480,
    spillRimY: 1.9375,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_upper_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 1.9375, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.375,
      }),
      Object.freeze({
        id: 'port_upper_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: 1.5, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.18,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_north',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: 1.78, z: -1.55 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_south',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0, y: 1.78, z: 1.55 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_west',
        kind: 'outlet',
        localPos: Object.freeze({ x: -1.55, y: 1.78, z: 0 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'port_upper_trough_outlet_east',
        kind: 'outlet',
        localPos: Object.freeze({ x: 1.55, y: 1.78, z: 0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_upper_trough_riser',
    kind: 'riser',
    targetContainerId: 'fc_upper_octagonal_trough',
    localPos: Object.freeze({ x: 0, y: 1.5, z: 0 }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    flowRateLs: 6.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_north',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: 0.0, y: 1.78, z: -1.55 }),
    direction: Object.freeze({ x: 0, y: -0.3, z: -0.9539 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_south',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: 0.0, y: 1.78, z: 1.55 }),
    direction: Object.freeze({ x: 0, y: -0.3, z: 0.9539 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_west',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: -1.55, y: 1.78, z: 0.0 }),
    direction: Object.freeze({ x: -0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_spout_east',
    kind: 'spout',
    sourceContainerId: 'fc_upper_octagonal_trough',
    targetContainerId: 'fc_lower_octagonal_basin',
    localPos: Object.freeze({ x: 1.55, y: 1.78, z: 0.0 }),
    direction: Object.freeze({ x: 0.9539, y: -0.3, z: 0 }),
    flowRateLs: 1.5,
    allowedKinds: Object.freeze(['water']),
  }),
]);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: sc(15),
  b: sc(125),
  c: sc(15),
  d: sc(125),
  mid: CX,
  grade: sc(2),
  plate: sc(46),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sundial_obelisk_fountain',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: sc(2),
  plate: sc(46),
  plan: Object.freeze([sc(15), sc(125), sc(15), sc(125)]),
  minY: 0,
  groundOffsetY: 0,
  fluidContainers,
  fluidSources,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.6]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.2,
    z: toLZ(CZ + sc(55)),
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
  fluidContainers,
  fluidSources,
});

// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'sundial_gnomon_hand',
    node: 'sundial_gnomon_hand',
    mode: 'clock', periodHours: 12,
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

// ---- Static top-level glassPanes ----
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

// ---- Static top-level clothParts ----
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
  const sx = sc(24);
  const sy = sc(14);
  const sz = sc(24);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const cx = sc(12);
  const cz = sc(12);
  sg.box(cx - sc(2), 0, cz - sc(2), cx + sc(2), sc(2), cz + sc(2), P_BRONZE_DK, 'forged_metal');
  const zLen = sc(9);
  for (let z = 0; z <= zLen; z++) {
    const h = Math.max(1, Math.round(sc(9) - z * 0.85));
    sg.box(cx, 1, cz + z, cx + 1, h, cz + z, P_BRONZE_BR, 'forged_metal');
  }
  sg.box(cx, sc(2), cz - sc(6), cx + 1, sc(3), cz - sc(2), P_BRONZE, 'forged_metal');
  sg.box(cx - sc(1), sc(1), cz - sc(8), cx + sc(1), sc(4), cz - sc(6), P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function buildArmillaryBuffers(lodStep) {
  const sx = sc(20);
  const sy = sc(12);
  const sz = sc(20);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const cx = sc(10);
  const cz = sc(10);
  for (let x = sc(2); x <= sc(18); x++) {
    for (let z = sc(2); z <= sc(18); z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 6.8 * S && d <= 8.2 * S) {
        sg.set(x, sc(4), z, P_BRONZE_BR(x, sc(4), z), 'forged_metal');
        sg.set(x, sc(5), z, P_BRONZE(x, sc(5), z), 'forged_metal');
      }
    }
  }
  sg.box(cx - sc(1), sc(3), sc(1), cx + sc(1), sc(6), sc(2), P_BRONZE_BR, 'forged_metal');
  sg.box(cx - sc(1), sc(3), sc(18), cx + sc(1), sc(6), sc(19), P_BRONZE_BR, 'forged_metal');
  sg.box(sc(1), sc(3), cz - sc(1), sc(2), sc(6), cz + sc(1), P_BRONZE_BR, 'forged_metal');
  sg.box(sc(18), sc(3), cz - sc(1), sc(19), sc(6), cz + sc(1), P_BRONZE_BR, 'forged_metal');
  const rArc = sc(7);
  for (let i = -rArc; i <= rArc; i++) {
    const y = Math.min(sy - 1, Math.max(0, Math.round(sc(5) + Math.sqrt(Math.max(0, rArc * rArc - i * i)) * 0.72)));
    sg.set(cx + i, y, cz, P_BRONZE_BR(cx + i, y, cz), 'forged_metal');
    sg.set(cx, y, cz + i, P_BRONZE_BR(cx, y, cz + i), 'forged_metal');
  }
  return meshLocalGrid(sg, lodStep, 0, -sc(5) * VS, 0);
}

function buildGateLeafBuffers(lodStep, side) {
  const sx = sc(18);
  const sy = sc(30);
  const sz = sc(4);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : sc(2);
  const xEnd = side < 0 ? sc(15) : sx - 1;
  const hingeX = side < 0 ? 0 : sx - 1;
  sg.box(xStart, 0, 1, xEnd, sc(1), sz - 2, P_IRON, 'forged_metal');
  sg.box(xStart, sc(26), 1, xEnd, sc(27), sz - 2, P_IRON, 'forged_metal');
  sg.box(xStart, 0, 1, xStart + 2, sc(27), sz - 2, P_IRON, 'forged_metal');
  sg.box(xEnd - 2, 0, 1, xEnd, sc(27), sz - 2, P_IRON, 'forged_metal');
  sg.box(xStart, sc(13), 1, xEnd, sc(14), sz - 2, P_IRON_LT, 'forged_metal');
  for (let x = xStart + sc(3); x <= xEnd - sc(3); x += sc(3)) {
    sg.box(x, sc(2), 1, x + 1, sc(26), sz - 2, P_IRON, 'forged_metal');
    sg.box(x, sc(27), 1, x + 1, sy - 1, sz - 2, P_BRONZE_BR, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - sc(2), sc(11), 1, midX + sc(2), sc(16), sz - 2, P_BRONZE_BR, 'forged_metal');
  const halfLeafW = (xEnd - xStart + 1) * 0.5 * VS;
  return meshLocalGrid(sg, lodStep, side < 0 ? halfLeafW : -halfLeafW, 0, 0);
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
  const yFloor = sc(2); // 3
  // 1. Plaza Foundation & Compass-Rose Stone Paving (y = 0..yFloor-1, flush at y = 0)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const onBorder = x <= OCC_MIN_X + 3 || x >= OCC_MAX_X - 3 || z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      const onAxis = Math.abs(dx) <= 2 || Math.abs(dz) <= 2;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2 && Math.abs(dx) <= sc(46);
      const dist = Math.hypot(dx, dz);
      const onRing = (dist >= 37 * S && dist <= 39 * S) || (dist >= 46 * S && dist <= 47.5 * S);
      let fn = P_WHITE;
      if (onBorder) fn = P_SAND_DK;
      else if (onRing || onAxis) fn = P_SAND;
      else if (onDiag) fn = P_SLATE;
      else if (((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0) fn = P_WHITE_LT;
      else fn = P_WHITE_SH;
      const topCol = fn(x, yFloor - 1, z);
      for (let y = 0; y < yFloor; y++) {
        g.set(x, y, z, y === yFloor - 1 ? topCol : PAL.whiteStoneDark, 'stone_masonry');
      }
    }
  }

  // 2. Stepped Octagonal Fountain Plinth & Lower Basin
  const r36 = sc(36);
  const r33 = sc(33);
  const r31 = sc(31);
  const r28 = sc(28);
  for (let dx = -r36; dx <= r36; dx++) {
    for (let dz = -r36; dz <= r36; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, r36)) {
        g.box(x, yFloor, z, x, sc(3), z, P_WHITE_SH, 'stone_masonry');
        g.set(x, sc(3) + 1, z, P_WHITE(x, sc(3) + 1, z), 'stone_masonry');
      }
      if (inOctagon(dx, dz, r33)) {
        const inside = inOctagon(dx, dz, r28);
        if (!inside) {
          for (let y = sc(4); y <= sc(9); y++) {
            const fn = y === sc(9) ? P_WHITE_LT : ((y === sc(5) || y === sc(7)) ? P_SAND_WRM : P_WHITE);
            g.set(x, y, z, fn(x, y, z), 'stone_masonry');
          }
          if (!inOctagon(dx, dz, r31)) {
            for (let y = sc(9) + 1; y <= sc(10); y++) {
              g.set(x, y, z, P_WHITE_LT(x, y, z), 'stone_masonry');
            }
          }
        } else {
          const bedFn = ((Math.abs(dx) + Math.abs(dz)) % 9 === 0) ? P_SLATE : P_WHITE_DK;
          g.set(x, sc(3) + 1, z, bedFn(x, sc(3) + 1, z), 'stone_masonry');
        }
      }
    }
  }

  // 8 decorative bronze corner bollards on lower basin octagonal corners
  const octPts = [
    [31, 13], [31, -13], [-31, 13], [-31, -13],
    [13, 31], [-13, 31], [13, -31], [-13, -31],
  ];
  for (const [ox, oz] of octPts) {
    const px = CX + sc(ox);
    const pz = CZ + sc(oz);
    g.box(px - 2, sc(10), pz - 2, px + 2, sc(11), pz + 2, P_WHITE_LT, 'stone_masonry');
    g.box(px - 1, sc(12), pz - 1, px + 1, sc(12) + 1, pz + 1, P_BRONZE_BR, 'forged_metal');
  }

  // 3. Upper Octagonal Tiered Trough
  const r19 = sc(19);
  const r18 = sc(18);
  const r15 = sc(15);
  const r14 = sc(14);
  for (let dx = -r19; dx <= r19; dx++) {
    for (let dz = -r19; dz <= r19; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, r15)) {
        for (let y = sc(4); y <= sc(13); y++) {
          const fn = (y >= sc(12)) ? P_SAND : P_WHITE;
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
      if (inOctagon(dx, dz, r18)) {
        const inside = inOctagon(dx, dz, r14);
        if (!inside) {
          for (let y = sc(13); y <= sc(19); y++) {
            const fn = y === sc(19) ? P_WHITE_LT : (y === sc(16) ? P_SAND_WRM : P_WHITE);
            g.set(x, y, z, fn(x, y, z), 'stone_masonry');
          }
        } else {
          g.set(x, sc(13), z, P_WHITE_DK(x, sc(13), z), 'stone_masonry');
          g.set(x, sc(14), z, P_WHITE_DK(x, sc(14), z), 'stone_masonry');
        }
      }
    }
  }

  // 4 Cardinal Bronze Lion/Sun Spouts (dry masonry/metal spouts; runtime fluidSources emit streams)
  for (const [sx, sz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = sc(15); r <= sc(19); r++) {
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.box(px - (sz !== 0 ? 2 : 0), sc(17), pz - (sx !== 0 ? 2 : 0), px + (sz !== 0 ? 2 : 0), sc(19), pz + (sx !== 0 ? 2 : 0), P_BRONZE_BR, 'forged_metal');
    }
  }

  // 4. Central Sundial Pedestal & Bronze Hour Dial Plate
  for (let y = sc(14); y <= sc(31); y++) {
    const rad = y <= sc(20) ? sc(10) : (y <= sc(28) ? sc(8) : sc(11));
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (!inOctagon(dx, dz, rad)) continue;
        const fn = (y === sc(20) || y === sc(29) || y === sc(31)) ? P_SAND : P_MARBLE_VN;
        g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
      }
    }
  }
  const dialR = sc(10);
  for (let dx = -dialR; dx <= dialR; dx++) {
    for (let dz = -dialR; dz <= dialR; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 10.2 * S) continue;
      const isRing = d >= 8.5 * S || (d >= 5.2 * S && d <= 6.0 * S);
      const fn = isRing ? P_BRONZE_BR : P_SLATE_DK;
      g.set(CX + dx, sc(32), CZ + dz, fn(CX + dx, sc(32), CZ + dz), isRing ? 'forged_metal' : 'stone_masonry');
    }
  }

  // 5. Tall Tapering Fluted Obelisk Shaft
  const obY0 = sc(33);
  const obY1 = sc(114);
  for (let y = obY0; y <= obY1; y++) {
    const t = (y - obY0) / (obY1 - obY0);
    const half = Math.max(sc(3), Math.round((6.5 - t * 3.2) * S));
    const isBand = y === sc(44) || y === sc(64) || y === sc(84) || y === sc(104) || y === sc(112) || y === sc(113);
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === half && az === half && half >= sc(5)) continue;
        const onFace = ax === half || az === half;
        const onMeridian = (ax === 0 && az === half) || (az === 0 && ax === half);
        if (isBand) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE_BR(CX + dx, y, CZ + dz), 'forged_metal');
        } else if (onMeridian && y >= sc(38) && y <= sc(110)) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE(CX + dx, y, CZ + dz), 'forged_metal');
        } else if (!onFace) {
          g.set(CX + dx, y, CZ + dz, PAL.whiteStone, 'stone_masonry');
        } else {
          const fn = ((ax === 2 || az === 2) && y % 4 < 2) ? P_MARBLE_VN : P_WHITE_LT;
          g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
        }
      }
    }
  }

  // 4 Glowing Solar Rune Niches on the Obelisk Shaft
  for (const [rx, rz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const baseR = sc(4);
    const x0 = CX + rx * baseR - (rz !== 0 ? 2 : 0);
    const x1 = CX + rx * (baseR + 2) + (rz !== 0 ? 1 : 0);
    const z0 = CZ + rz * baseR - (rx !== 0 ? 2 : 0);
    const z1 = CZ + rz * (baseR + 2) + (rx !== 0 ? 1 : 0);
    g.box(Math.min(x0, x1), sc(66), Math.min(z0, z1), Math.max(x0, x1), sc(69), Math.max(z0, z1), P_RUNE, 'emissive_rune');
  }

  // 6. Gilded Pyramidion & Glowing Solar Crystal Finial
  const pyrSteps = sc(11);
  for (let dy = 0; dy <= pyrSteps; dy++) {
    const half = Math.max(2, Math.round((3.5 - (dy / S) * 0.3) * S));
    g.box(CX - half, sc(115) + dy, CZ - half, CX + half, sc(115) + dy, CZ + half, P_BRONZE_BR, 'forged_metal');
  }
  g.box(CX - 2, sc(126), CZ - 2, CX + 2, sc(128), CZ + 2, P_GLOW, 'emissive_glow');
  g.box(CX - 1, sc(129), CZ - 1, CX + 1, sc(129), CZ + 1, P_BRONZE_BR, 'forged_metal');

  // 7. Four Corner Sandstone Pavilions with Nighttime Lanterns
  for (const [ox, oz] of [[-55, -55], [55, -55], [-55, 55], [55, 55]]) {
    const px = CX + sc(ox);
    const pz = CZ + sc(oz);
    g.box(px - sc(7), yFloor, pz - sc(7), px + sc(7), sc(5), pz + sc(7), P_WHITE_SH, 'stone_masonry');
    g.box(px - sc(6), sc(6), pz - sc(6), px + sc(6), sc(10), pz + sc(6), P_SAND, 'stone_masonry');
    for (const cxOff of [-5, 5]) {
      for (const czOff of [-5, 5]) {
        const cxp = px + sc(cxOff);
        const czp = pz + sc(czOff);
        g.box(cxp - 2, sc(11), czp - 2, cxp + 2, sc(42), czp + 2, P_SAND_LT, 'stone_masonry');
        g.box(cxp - 3, sc(11), czp - 3, cxp + 3, sc(12), czp + 3, P_WHITE_LT, 'stone_masonry');
        g.box(cxp - 3, sc(41), czp - 3, cxp + 3, sc(42), czp + 3, P_WHITE_LT, 'stone_masonry');
      }
    }
    g.box(px - sc(7), sc(43), pz - sc(7), px + sc(7), sc(46), pz + sc(7), P_SAND, 'stone_masonry');
    g.box(px - sc(8), sc(46), pz - sc(8), px + sc(8), sc(47), pz + sc(8), P_WHITE_LT, 'stone_masonry');
    const pavRoofSteps = sc(7);
    for (let dy = 0; dy <= pavRoofSteps; dy++) {
      const r = Math.max(2, Math.round((7 - dy / S) * S));
      g.box(px - r, sc(48) + dy, pz - r, px + r, sc(48) + dy, pz + r, dy % 3 === 0 ? P_BRONZE_PAT : (dy % 2 === 0 ? P_SLATE : P_SLATE_LT), 'stone_masonry');
    }
    g.box(px - 1, sc(56), pz - 1, px + 1, sc(59), pz + 1, P_BRONZE_BR, 'forged_metal');
    g.box(px - 2, sc(25), pz - 2, px + 2, sc(25) + 1, pz + 2, P_BRONZE_DK, 'forged_metal');
    g.box(px - 1, sc(26), pz - 1, px + 1, sc(28), pz + 1, P_GLOW, 'emissive_glow');
    g.box(px - 2, sc(29), pz - 2, px + 2, sc(29) + 1, pz + 2, P_BRONZE_BR, 'forged_metal');
    g.box(px, sc(30), pz, px + 1, sc(42), pz + 1, P_IRON, 'forged_metal');
  }

  // 8. East & West Honey-Sandstone Colonnade Arcades
  for (const side of [-1, 1]) {
    const wx = CX + side * sc(55);
    g.box(wx - sc(4), yFloor, CZ - sc(48), wx + sc(4), sc(5), CZ + sc(48), P_WHITE, 'stone_masonry');
    const benchX = wx - side * sc(7);
    g.box(Math.min(benchX, wx - side * sc(4)), yFloor, CZ - sc(16), Math.max(benchX, wx - side * sc(4)), sc(6), CZ + sc(16), P_WHITE_LT, 'stone_masonry');
    const outerX = wx + side * sc(3);
    g.box(outerX - 2, sc(6), CZ - sc(48), outerX + 2, sc(13), CZ + sc(48), P_SAND_DK, 'stone_masonry');
    g.box(outerX - 3, sc(13), CZ - sc(48), outerX + 3, sc(14), CZ + sc(48), P_WHITE_LT, 'stone_masonry');
    for (const pzOff of [-36, -12, 12, 36]) {
      const pz = CZ + sc(pzOff);
      g.box(wx - sc(3), sc(6), pz - sc(3), wx + sc(3), sc(38), pz + sc(3), P_SAND, 'stone_masonry');
      g.box(wx - sc(4), sc(6), pz - sc(4), wx + sc(4), sc(8), pz + sc(4), P_WHITE_LT, 'stone_masonry');
      g.box(wx - sc(4), sc(36), pz - sc(4), wx + sc(4), sc(38), pz + sc(4), P_WHITE_LT, 'stone_masonry');
      g.box(wx - side * sc(4), sc(24), pz - 2, wx - side * sc(4), sc(28), pz + 2, P_BRONZE_BR, 'forged_metal');
    }
    const rArch = sc(8);
    for (const azOff of [-24, 0, 24]) {
      const az = CZ + sc(azOff);
      g.box(wx - sc(3), sc(28), az - sc(9), wx + sc(3), sc(42), az + sc(9), P_SAND, 'stone_masonry');
      for (let dz = -rArch; dz <= rArch; dz++) {
        const archH = Math.round(Math.sqrt(Math.max(0, rArch * rArch - dz * dz)));
        g.clearBox(wx - sc(4), sc(15), az + dz, wx + sc(4), sc(28) + archH, az + dz);
        const ky = sc(29) + archH;
        if (ky <= sc(41)) {
          g.box(wx - sc(4), ky, az + dz, wx + sc(4), ky + 1, az + dz, P_WHITE_LT, 'stone_masonry');
        }
      }
      g.box(wx - side * sc(4), sc(39), az - sc(4), wx - side * sc(4), sc(39) + 1, az + sc(4), P_BRONZE_BR, 'forged_metal');
    }
    g.box(wx - sc(4), sc(42), CZ - sc(48), wx + sc(4), sc(45), CZ + sc(48), P_SAND_LT, 'stone_masonry');
    g.box(wx - sc(5), sc(46), CZ - sc(48), wx + sc(5), sc(47), CZ + sc(48), P_WHITE_LT, 'stone_masonry');
    for (let z = CZ - sc(46); z <= CZ + sc(46); z += sc(6)) {
      g.box(wx - sc(3), sc(48), z - 2, wx + sc(3), sc(50), z + 2, P_WHITE, 'stone_masonry');
    }
  }

  // 9. North Exedra Proclamation Dais (-Z Facade)
  const nz = CZ - sc(55);
  g.box(CX - sc(22), yFloor, CZ - sc(51), CX + sc(22), sc(4), CZ - sc(39), P_WHITE, 'stone_masonry');
  g.box(CX - sc(16), sc(5), CZ - sc(51), CX + sc(16), sc(6), CZ - sc(42), P_WHITE_LT, 'stone_masonry');
  g.box(CX - sc(48), yFloor, nz - sc(4), CX + sc(48), sc(45), nz + sc(4), P_SAND, 'stone_masonry');
  for (const pxOff of [-40, -16, 16, 40]) {
    const px = CX + sc(pxOff);
    g.box(px - sc(3), yFloor, nz - sc(5), px + sc(3), sc(46), nz + sc(5), P_WHITE, 'stone_masonry');
    g.box(px - sc(2), sc(47), nz - sc(2), px + sc(2), sc(52), nz + sc(2), P_WHITE_LT, 'stone_masonry');
  }
  const northBays = [
    { cx: 0, hw: 9, y0: 18, y1: 36 },
    { cx: -28, hw: 6, y0: 18, y1: 34 },
    { cx: 28, hw: 6, y0: 18, y1: 34 },
  ];
  for (const bay of northBays) {
    const bx = CX + sc(bay.cx);
    const hw = sc(bay.hw);
    g.clearBox(bx - hw, sc(bay.y0), nz - sc(5), bx + hw, sc(bay.y1), nz + sc(5));
    g.box(bx - hw - 2, sc(bay.y0) - 2, nz - sc(5), bx + hw + 2, sc(bay.y0) - 1, nz + sc(5), P_WHITE_LT, 'stone_masonry');
    g.box(bx - hw - 2, sc(bay.y1) + 1, nz - sc(5), bx + hw + 2, sc(bay.y1) + 2, nz + sc(5), P_WHITE_LT, 'stone_masonry');
  }
  g.box(CX - sc(48), sc(45), nz - sc(5), CX + sc(48), sc(47), nz + sc(5), P_WHITE_LT, 'stone_masonry');
  const pedSteps = sc(10);
  for (let dy = 0; dy <= pedSteps; dy++) {
    const hw = Math.max(3, Math.round((18 - (dy / S) * 2) * S));
    g.box(CX - hw, sc(48) + dy, nz - sc(4), CX + hw, sc(48) + dy, nz + sc(4), P_SAND_LT, 'stone_masonry');
  }
  g.box(CX - sc(5), sc(7), CZ - sc(46), CX + sc(5), sc(13), CZ - sc(43), P_WHITE_LT, 'stone_masonry');
  g.box(CX - sc(4), sc(14), CZ - sc(46), CX + sc(4), sc(15), CZ - sc(44), P_BRONZE_BR, 'forged_metal');

  // 10. South Triumphal Proclamation Archway (+Z Front Facade)
  const sz = CZ + sc(55);
  for (const side of [-1, 1]) {
    const xA = side < 0 ? CX - sc(48) : CX + sc(22);
    const xB = side < 0 ? CX - sc(22) : CX + sc(48);
    g.box(xA, yFloor, sz - sc(3), xB, sc(13), sz + sc(3), P_SAND, 'stone_masonry');
    g.box(xA, sc(13), sz - sc(4), xB, sc(14), sz + sc(4), P_WHITE_LT, 'stone_masonry');
    const midCol = Math.round((xA + xB) / 2);
    g.box(midCol - sc(2), sc(15), sz - sc(2), midCol + sc(2), sc(41), sz + sc(2), P_SAND_LT, 'stone_masonry');
    g.box(xA, sc(42), sz - sc(4), xB, sc(46), sz + sc(4), P_SAND_LT, 'stone_masonry');
    g.box(xA, sc(46), sz - sc(5), xB, sc(47), sz + sc(5), P_WHITE_LT, 'stone_masonry');
  }

  for (const side of [-1, 1]) {
    const px = CX + side * sc(22);
    g.box(px - sc(5), yFloor, sz - sc(5), px + sc(5), sc(52), sz + sc(5), P_SAND, 'stone_masonry');
    g.box(px - sc(6), yFloor, sz - sc(6), px + sc(6), sc(7), sz + sc(6), P_WHITE, 'stone_masonry');
    g.box(px - sc(6), sc(38), sz - sc(6), px + sc(6), sc(40), sz + sc(6), P_WHITE_LT, 'stone_masonry');
    g.box(px - sc(3), sc(8), sz + sc(5), px + sc(3), sc(48), sz + sc(6), P_WHITE_LT, 'stone_masonry');
    const lx = CX + side * sc(24);
    g.box(lx - sc(2), yFloor, sz + sc(4), lx + sc(2), sc(20), sz + sc(7), P_WHITE, 'stone_masonry');
    g.box(lx - sc(2), sc(21), sz + sc(4), lx + sc(2), sc(22), sz + sc(7), P_BRONZE_DK, 'forged_metal');
    g.box(lx - 1, sc(23), sz + sc(5), lx + 1, sc(25), sz + sc(6), P_GLOW, 'emissive_glow');
    g.box(lx - sc(2), sc(26), sz + sc(4), lx + sc(2), sc(27), sz + sc(7), P_BRONZE_BR, 'forged_metal');
  }

  g.box(CX - sc(26), sc(39), sz - sc(5), CX + sc(26), sc(54), sz + sc(5), P_SAND_LT, 'stone_masonry');
  g.box(CX - sc(28), sc(53), sz - sc(6), CX + sc(28), sc(55), sz + sc(6), P_WHITE_LT, 'stone_masonry');

  // 10b. 6.25cm ArchitecturalRelief on South Triumphal Archway & North Exedra Dais
  const southArch = wallFrame(g, 'front', sz + sc(5));
  const northExedra = wallFrame(g, 'rear', nz - sc(4));
  archRing(southArch, {
    center: CX,
    spring: sc(24),
    radius: sc(15),
    thickness: 4,
    depth: 2,
    stone: P_WHITE_LT,
    joint: P_SAND_DK,
    key: P_BRONZE_BR,
  });
  steppedPier(southArch, { center: CX - sc(22), base: sc(8), spring: sc(46), half: 3, stone: P_WHITE_LT, trim: P_BRONZE_BR });
  steppedPier(southArch, { center: CX + sc(22), base: sc(8), spring: sc(46), half: 3, stone: P_WHITE_LT, trim: P_BRONZE_BR });
  steppedPier(northExedra, { center: CX - sc(16), base: sc(6), spring: sc(44), half: 3, stone: P_WHITE_LT, trim: P_SAND_DK });
  steppedPier(northExedra, { center: CX + sc(16), base: sc(6), spring: sc(44), half: 3, stone: P_WHITE_LT, trim: P_SAND_DK });
  archRing(northExedra, {
    center: CX,
    spring: sc(26),
    radius: sc(9),
    thickness: 3,
    depth: 2,
    stone: P_WHITE_LT,
    joint: P_SAND_DK,
    key: P_BRONZE_BR,
  });

  // Clean 3.4m wide x 3.8m tall open doorway (+Z)
  g.clearBox(CX - sc(17), yFloor, sz - sc(7), CX + sc(17), sc(38), sz + sc(7));
  g.clearBox(CX - sc(12), sc(41), sz - sc(6), CX + sc(12), sc(47), sz + sc(6));
  const sPedSteps = sc(6);
  for (let dy = 0; dy <= sPedSteps; dy++) {
    const hw = Math.max(sc(4), Math.round((22 - (dy / S) * 3) * S));
    g.box(CX - hw, sc(56) + dy, sz - sc(4), CX + hw, sc(56) + dy, sz + sc(4), P_SAND, 'stone_masonry');
  }
  g.box(CX - sc(4), sc(56), sz + sc(5), CX + sc(4), sc(61), sz + sc(5) + 1, P_BRONZE_BR, 'forged_metal');

  // South Ceremonial Entry Steps within exact plaza bounds
  g.box(CX - sc(18), 0, sz + sc(5), CX + sc(18), yFloor - 1, OCC_MAX_Z, P_WHITE_LT, 'stone_masonry');
}

// ---- Main build / buildVisual entrypoints ----
function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptSundialObeliskFountain(g);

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
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,13,13.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.662,0,-3.104],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.662,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.104],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.662,"z":0,"hx":2.863,"hz":5.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.883,"z":-2.5515,"hx":2.642,"hz":2.9735,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.883,"z":2.9935,"hx":2.642,"hz":2.5315,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.662,"z":0,"hx":2.863,"hz":5.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.883,"z":0,"hx":2.642,"hz":5.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9442,0,-2.5515],[1.2978,0,-2.5515]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.883,0,-0.7674],[2.883,0,1.4746]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9442,4.2,0],[1.2978,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.662,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.883,0,-2.5515]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.883,0,2.9935]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.662,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.883,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.104,"hx":5.525,"hz":2.421,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.9935,"z":2.441,"hx":2.5315,"hz":3.084,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.5515,"z":2.441,"hx":2.9735,"hz":3.084,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.104,"hx":5.525,"hz":2.421,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.441,"hx":5.525,"hz":3.084,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.9935,0,-1.6514],[-2.9935,0,0.5906]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.4746,0,2.441],[0.7674,0,2.441]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.6514],[0,4.2,0.5906]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.104]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.9935,0,2.441]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.5515,0,2.441]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-3.104]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.441]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
