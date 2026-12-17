/**
 * @file src/content/packs/settlement_layouts/p4s2_stepped_plaza_fountain_obelisk.js
 * Phase 4 (Wave P4B09 Seat neon04) Building Upgrade Module:
 * `c1_settle_landmark_stepped_plaza_fountain_obelisk` (Civic Plaza Stepped Fountain and Sun-Dial Obelisk / 市政广场阶梯涌泉方尖碑)
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_landmark_stepped_plaza_fountain_obelisk';

const VS = 0.1; // 0.10m per voxel -> 11.2m x 11.9m x 11.2m stepped civic granite plaza monument
const DIM_X = 120;
const DIM_Y = 122;
const DIM_Z = 120;

// Exact symmetric occupied outer bounds: x = 4..115, y = 0..113, z = 4..115
const OCC_MIN_X = 4;
const OCC_MAX_X = 115;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 115;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 60.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 60.0
const CX = 60;
const CZ = 60;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Morningstar civic granite, warm travertine, dark slate, aged & gilded bronze, crystal glow) ----
const PAL = Object.freeze({
  granite: 0xbcb8b0,
  graniteLight: 0xd4d0c8,
  graniteDark: 0x8f8c85,
  travertine: 0xded5c2,
  travertineLight: 0xeee6d6,
  slate: 0x454a54,
  slateDark: 0x2e323a,
  bronze: 0xba8a2e,
  bronzeBright: 0xdea940,
  bronzeDark: 0x7c591a,
  iron: 0x353a42,
  waterDeep: 0x227894,
  waterBright: 0x42aac4,
  waterFoam: 0x94e2ee,
  crystalGlow: 0x80f2ff,
  lanternWarm: 0xffd670,
  runeGold: 0xffbc48,
  bannerRed: 0x9e242a,
  bannerGold: 0xdca838,
});

const P_GRANITE = paint('ashlar', PAL.granite);
const P_GRANITE_LT = paint('ashlar', PAL.graniteLight);
const P_GRANITE_DK = paint('ashlar', PAL.graniteDark);
const P_TRAV = paint('ashlar', PAL.travertine);
const P_TRAV_LT = paint('ashlar', PAL.travertineLight);
const P_SLATE = paint('tile', PAL.slate);
const P_SLATE_DK = paint('tile', PAL.slateDark);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_IRON = paint('metal', PAL.iron);
const P_WATER_DP = paint('silk', PAL.waterDeep);
const P_WATER_BR = paint('silk', PAL.waterBright);
const P_WATER_FM = paint('silk', PAL.waterFoam);
const P_CRYSTAL = paint('metal', PAL.crystalGlow);
const P_LANTERN = paint('metal', PAL.lanternWarm);
const P_RUNE = paint('metal', PAL.runeGold);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 10,
  b: 110,
  c: 10,
  d: 110,
  mid: CX,
  grade: 7,
  plate: 46,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'stepped_plaza_fountain_obelisk',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 7,
  plate: 46,
  plan: Object.freeze([10, 110, 10, 110]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.0]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.7,
    z: toLZ(106),
    widthMeters: 3.4,
    heightMeters: 3.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'civic_fountain_promenade',
      name: '市政广场阶梯涌泉环廊',
      story: 1,
      floorY: 0.7,
      ceilingY: 4.7,
      bounds: Object.freeze({
        minX: -4.4,
        maxX: 4.4,
        minZ: -4.4,
        maxZ: 4.4,
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (dual-tier octagonal civic fountain + 4 beast-head spout cascades) ----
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
      id: 'lower_civic_basin',
      outlineXZ: octOutlineXZ(2.5),
      bottomY: 0.8,
      levelY: 1.32,
      rimY: 1.5,
      waveM: 0.025,
    }),
    Object.freeze({
      id: 'upper_cascade_basin',
      outlineXZ: octOutlineXZ(1.3),
      bottomY: 2.0,
      levelY: 2.32,
      rimY: 2.5,
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({ id: 'north_spout_pour', kind: 'pour', source: Object.freeze([0.0, 2.38, -1.65]), receiver: 'lower_civic_basin', landingXZ: Object.freeze([0.0, -2.15]), widthM: 0.24 }),
    Object.freeze({ id: 'south_spout_pour', kind: 'pour', source: Object.freeze([0.0, 2.38, 1.65]), receiver: 'lower_civic_basin', landingXZ: Object.freeze([0.0, 2.15]), widthM: 0.24 }),
    Object.freeze({ id: 'west_spout_pour', kind: 'pour', source: Object.freeze([-1.65, 2.38, 0.0]), receiver: 'lower_civic_basin', landingXZ: Object.freeze([-2.15, 0.0]), widthM: 0.24 }),
    Object.freeze({ id: 'east_spout_pour', kind: 'pour', source: Object.freeze([1.65, 2.38, 0.0]), receiver: 'lower_civic_basin', landingXZ: Object.freeze([2.15, 0.0]), widthM: 0.24 }),
  ]),
});

// ---- Static top-level kineticParts (4 local-space mechanisms, ZERO double-offset!) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'obelisk_sundial_hand',
    node: 'obelisk_sundial_hand',
    mode: 'clock',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 3.7, 0]),
    position: Object.freeze([0, 3.7, 0]),
    speed: 0.22,
  }),
  Object.freeze({
    id: 'beacon_crystal_halo',
    node: 'beacon_crystal_halo',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 10.9, 0]),
    position: Object.freeze([0, 10.9, 0]),
    speed: 0.45,
  }),
  Object.freeze({
    id: 'cistern_valve_wheel',
    node: 'cistern_valve_wheel',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 1.1, 3.1]),
    position: Object.freeze([0, 1.1, 3.1]),
    rangeRad: 1.57,
    speed: 1.0,
  }),
  Object.freeze({
    id: 'plaza_banner_finial',
    node: 'plaza_banner_finial',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 11.4, 0]),
    position: Object.freeze([0, 11.4, 0]),
    speed: 0.85,
  }),
]);

// ---- Static top-level glassPanes (8 glass lantern panes across the 4 corner lamp standards) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(14), toLY(39), toLZ(14)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(14), toLY(39), toLZ(14)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(106), toLY(39), toLZ(14)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(106), toLY(39), toLZ(14)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(14), toLY(39), toLZ(106)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(14), toLY(39), toLZ(106)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(106), toLY(39), toLZ(106)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(106), toLY(39), toLZ(106)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
]);

// ---- Static top-level clothParts (8 Morningstar royal highway pennants on cardinal staircase banner poles) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(40), toLY(36), toLZ(108)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(80), toLY(36), toLZ(108)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
  Object.freeze({ position: Object.freeze([toLX(40), toLY(36), toLZ(12)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.6 }),
  Object.freeze({ position: Object.freeze([toLX(80), toLY(36), toLZ(12)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([toLX(12), toLY(36), toLZ(40)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 3.2 }),
  Object.freeze({ position: Object.freeze([toLX(12), toLY(36), toLZ(80)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLX(108), toLY(36), toLZ(40)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.8 }),
  Object.freeze({ position: Object.freeze([toLX(108), toLY(36), toLZ(80)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 5.6 }),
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
    makeSocket('sock_south_stair_approach', 0.0, 0.2, 5.8, 0.0, 0.7, 4.6, 0.0, 0.2, 6.0),
    makeSocket('sock_cistern_valve', 0.0, 0.7, 3.8, 0.0, 0.7, 3.3, 0.0, 0.7, 4.0, 'cistern_valve_wheel'),
    makeSocket('sock_fountain_rim', 0.0, 0.7, -3.8, 0.0, 0.7, -3.2, 0.0, 0.7, -4.0),
    makeSocket('sock_sundial_inscriptions', -3.6, 0.7, 0.0, -3.1, 0.7, 0.0, -3.8, 0.7, 0.0),
    makeSocket('sock_se_plaza_bench', 3.4, 0.7, 3.4, 2.9, 0.7, 2.9, 3.7, 0.7, 3.7),
    makeSocket('sock_sw_lamp_standard', -4.2, 0.2, 5.2, -4.6, 0.2, 4.6, -4.0, 0.2, 5.4),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_south_stair_approach',
      kind: 'door',
      socket: 'sock_south_stair_approach',
      at: Object.freeze([0.0, 0.7, 4.6]),
    }),
    Object.freeze({
      id: 'port_cistern_valve',
      kind: 'control',
      socket: 'sock_cistern_valve',
      node: 'cistern_valve_wheel',
      at: Object.freeze([0.0, 1.1, 3.1]),
    }),
    Object.freeze({
      id: 'port_fountain_water',
      kind: 'water',
      socket: 'sock_fountain_rim',
      at: Object.freeze([0.0, 1.32, -2.6]),
    }),
    Object.freeze({
      id: 'port_sundial_inscriptions',
      kind: 'counter',
      socket: 'sock_sundial_inscriptions',
      at: Object.freeze([-2.8, 1.4, 0.0]),
    }),
    Object.freeze({
      id: 'port_se_plaza_bench',
      kind: 'seat',
      socket: 'sock_se_plaza_bench',
      at: Object.freeze([2.9, 1.1, 2.9]),
    }),
    Object.freeze({
      id: 'port_sw_lamp_standard',
      kind: 'light',
      socket: 'sock_sw_lamp_standard',
      at: Object.freeze([-4.6, 3.9, 4.6]),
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

// ---- Build local-space kinetic child meshes (ZERO double-offset!) ----
function buildSundialHandBuffers(lodStep) {
  const sg = new VoxelCraftGrid(22, 12, 22, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 11;
  sg.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, P_BRONZE_DK, 'forged_metal');
  for (let z = 0; z <= 7; z++) {
    const h = Math.max(1, Math.round(8 - z * 0.8));
    sg.box(cx, 1, cz + z, cx, h, cz + z, P_BRONZE_BR, 'forged_metal');
  }
  sg.box(cx, 2, cz - 5, cx, 3, cz - 2, P_BRONZE, 'forged_metal');
  sg.box(cx - 1, 1, cz - 7, cx + 1, 4, cz - 5, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function buildCrystalHaloBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 6, 18, { voxelSizeMeters: VS });
  const cx = 9;
  const cz = 9;
  for (let x = 1; x <= 17; x++) {
    for (let z = 1; z <= 17; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 6.2 && d <= 7.5) {
        sg.set(x, 2, z, P_BRONZE_BR(x, 2, z), 'forged_metal');
        sg.set(x, 3, z, P_BRONZE(x, 3, z), 'forged_metal');
      }
    }
  }
  sg.box(cx - 1, 1, 1, cx + 1, 4, 2, P_BRONZE_BR, 'forged_metal');
  sg.box(cx - 1, 1, 16, cx + 1, 4, 17, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 1, cz - 1, 2, 4, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 1, cz - 1, 17, 4, cz + 1, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildValveWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  const cx = 5;
  const cy = 5;
  for (let x = 1; x <= 9; x++) {
    for (let y = 1; y <= 9; y++) {
      const d = Math.hypot(x - cx, y - cy);
      if ((d >= 3.2 && d <= 4.3) || Math.abs(x - cx) <= 0.5 || Math.abs(y - cy) <= 0.5) {
        if (d <= 4.3) sg.set(x, y, 2, P_BRONZE_BR(x, y, 2), 'forged_metal');
      }
    }
  }
  sg.box(cx - 1, cy - 1, 0, cx + 1, cy + 1, 2, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.45, 0);
}

function buildWindFinialBuffers(lodStep) {
  const sg = new VoxelCraftGrid(14, 7, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 5, cz, P_BRONZE, 'forged_metal');
  sg.box(2, 3, cz, 12, 3, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(10, 2, cz, 13, 4, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 2, cz, 3, 5, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'obelisk_sundial_hand',
      isBone: true,
      position: [0, 3.7, 0],
      pivot: [0, 3.7, 0],
      rotation: [0, 0, 0],
      buffers: buildSundialHandBuffers(lodStep),
    },
    {
      name: 'beacon_crystal_halo',
      isBone: true,
      position: [0, 10.9, 0],
      pivot: [0, 10.9, 0],
      rotation: [0, 0, 0],
      buffers: buildCrystalHaloBuffers(lodStep),
    },
    {
      name: 'cistern_valve_wheel',
      isBone: true,
      position: [0, 1.1, 3.1],
      pivot: [0, 1.1, 3.1],
      rotation: [0, 0, 0],
      buffers: buildValveWheelBuffers(lodStep),
    },
    {
      name: 'plaza_banner_finial',
      isBone: true,
      position: [0, 11.4, 0],
      pivot: [0, 11.4, 0],
      rotation: [0, 0, 0],
      buffers: buildWindFinialBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptSteppedPlazaFountainObelisk(g) {
  // 1. Square Civic Granite Plaza Apron (y = 0..1 flush at y = 0, exact x/z = 4..115)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const onBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      const onAxis = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
      let fn = P_GRANITE;
      if (onBorder) fn = P_GRANITE_DK;
      else if (onAxis) fn = P_TRAV;
      else if (onDiag) fn = P_SLATE;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_GRANITE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // 2. Three-Tier Stepped Octagonal Civic Granite Podium (y = 2..7)
  const tiers = [
    { r: 52, y0: 2, y1: 3, fn: P_GRANITE_DK },
    { r: 48, y0: 4, y1: 5, fn: P_GRANITE },
    { r: 44, y0: 6, y1: 7, fn: P_TRAV_LT },
  ];
  for (const tier of tiers) {
    for (let dx = -tier.r; dx <= tier.r; dx++) {
      for (let dz = -tier.r; dz <= tier.r; dz++) {
        if (!inOctagon(dx, dz, tier.r)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        for (let y = tier.y0; y <= tier.y1; y++) {
          let fn = tier.fn;
          if (y === 7) {
            const onBand = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
            fn = onBand ? P_SLATE : (((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? P_TRAV_LT : P_GRANITE_LT);
          }
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
    }
  }

  // 4-Way Cardinal Ceremonial Staircases (South +Z primary stair + N/W/E stairs) with Carved Cheek Walls & Bollards
  for (let s = 0; s < 6; s++) {
    const yTop = 7 - s;
    const off = 45 + s;
    g.box(CX - 15, 2, CZ + off, CX + 15, yTop, CZ + off, P_TRAV_LT, 'stone_masonry');
    g.box(CX - 15, 2, CZ - off, CX + 15, yTop, CZ - off, P_TRAV_LT, 'stone_masonry');
    g.box(CX - off, 2, CZ - 15, CX - off, yTop, CZ + 15, P_TRAV_LT, 'stone_masonry');
    g.box(CX + off, 2, CZ - 15, CX + off, yTop, CZ + 15, P_TRAV_LT, 'stone_masonry');
  }
  // Carved granite cheek-walls & bronze-capped newel bollards flanking all 4 staircases
  for (const side of [-1, 1]) {
    // South & North cheek walls + bronze banner poles
    for (const dir of [-1, 1]) {
      const bx = CX + side * 17;
      const bz = CZ + dir * 48;
      g.box(bx - 2, 2, bz - 4, bx + 2, 11, bz + 4, P_GRANITE_LT, 'stone_masonry');
      g.box(bx - 2, 12, bz - 2, bx + 2, 13, bz + 2, P_BRONZE, 'forged_metal');
      // Tall royal highway banner pole flanking staircase
      g.box(bx + side * 3, 2, bz, bx + side * 3, 45, bz, P_BRONZE_DK, 'forged_metal');
      g.box(bx + side * 3, 46, bz, bx + side * 3, 47, bz, P_BRONZE_BR, 'forged_metal');
      // West & East cheek walls + banner poles
      const wx = CX + dir * 48;
      const wz = CZ + side * 17;
      g.box(wx - 4, 2, wz - 2, wx + 4, 11, wz + 2, P_GRANITE_LT, 'stone_masonry');
      g.box(wx - 2, 12, wz - 2, wx + 2, 13, wz + 2, P_BRONZE, 'forged_metal');
      g.box(wx, 2, wz + side * 3, wx, 45, wz + side * 3, P_BRONZE_DK, 'forged_metal');
      g.box(wx, 46, wz + side * 3, wx, 47, wz + side * 3, P_BRONZE_BR, 'forged_metal');
    }
  }

  // 4 Diagonal Carved Granite Plaza Benches on the promenade deck (NW, NE, SW, SE)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const bx = CX + sx * 29;
    const bz = CZ + sz * 29;
    g.box(bx - 4, 8, bz - 4, bx + 4, 11, bz + 4, P_TRAV_LT, 'stone_masonry');
    g.box(bx - 3, 8, bz - 3, bx + 3, 9, bz + 3, P_GRANITE_DK, 'stone_masonry');
  }

  // 3. Four Corner Fluted Bronze Lamp Standards with Nighttime Lantern Cores (x/z = 14 or 106)
  for (const lx of [14, 106]) {
    for (const lz of [14, 106]) {
      g.box(lx - 3, 2, lz - 3, lx + 3, 8, lz + 3, P_GRANITE, 'stone_masonry');
      g.box(lx - 2, 9, lz - 2, lx + 2, 13, lz + 2, P_TRAV_LT, 'stone_masonry');
      g.box(lx - 1, 14, lz - 1, lx + 1, 35, lz + 1, P_BRONZE_DK, 'forged_metal');
      g.box(lx - 2, 35, lz - 2, lx + 2, 36, lz + 2, P_BRONZE, 'forged_metal');
      // 2x4x2 glowing warm lantern core inside bronze finial cage
      g.box(lx - 1, 37, lz - 1, lx, 40, lz, P_LANTERN, 'emissive_glow');
      g.box(lx - 2, 41, lz - 2, lx + 2, 42, lz + 2, P_BRONZE_BR, 'forged_metal');
      g.box(lx, 43, lz, lx, 45, lz, P_BRONZE_BR, 'forged_metal');
    }
  }

  // 4. Lower Octagonal Civic Fountain Basin (outer r = 30, inner r = 25, y = 8..15)
  for (let dx = -30; dx <= 30; dx++) {
    for (let dz = -30; dz <= 30; dz++) {
      if (!inOctagon(dx, dz, 30)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const inside = inOctagon(dx, dz, 25);
      if (!inside) {
        for (let y = 8; y <= 14; y++) {
          const fn = y === 14 ? P_TRAV_LT : (y === 11 ? P_BRONZE : P_GRANITE_LT);
          g.set(x, y, z, fn(x, y, z), y === 11 ? 'forged_metal' : 'stone_masonry');
        }
        if (!inOctagon(dx, dz, 28)) {
          g.set(x, 15, z, P_TRAV_LT(x, 15, z), 'stone_masonry');
        }
      } else {
        const mosaic = ((Math.abs(dx) + Math.abs(dz)) % 5 === 0) ? P_SLATE : P_GRANITE_DK;
        g.set(x, 8, z, mosaic(x, 8, z), 'stone_masonry');
        const r = Math.hypot(dx, dz);
        const wFn = (r > 21 || (r > 16 && r < 19)) ? P_WATER_FM : (r < 14 ? P_WATER_DP : P_WATER_BR);
        g.set(x, 13, z, wFn(x, 13, z), 'water_surface');
      }
    }
  }

  // 5. Upper Octagonal Cascade Basin (outer r = 17, inner r = 13, y = 9..25)
  for (let dx = -17; dx <= 17; dx++) {
    for (let dz = -17; dz <= 17; dz++) {
      if (!inOctagon(dx, dz, 17)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, 14)) {
        for (let y = 9; y <= 19; y++) {
          g.set(x, y, z, (y >= 18 ? P_TRAV : P_GRANITE)(x, y, z), 'stone_masonry');
        }
      }
      const inside = inOctagon(dx, dz, 13);
      if (!inside) {
        for (let y = 19; y <= 25; y++) {
          const fn = y === 25 ? P_TRAV_LT : (y === 22 ? P_BRONZE : P_GRANITE_LT);
          g.set(x, y, z, fn(x, y, z), y === 22 ? 'forged_metal' : 'stone_masonry');
        }
      } else {
        g.set(x, 20, z, P_GRANITE_DK(x, 20, z), 'stone_masonry');
        g.set(x, 23, z, P_WATER_BR(x, 23, z), 'water_surface');
      }
    }
  }

  // 4 Cardinal Forged-Bronze Beast-Head Spouts & Continuous Water Arcs pouring into Lower Basin
  for (const [sx, sz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = 15; r <= 19; r++) {
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.box(px - (sz !== 0 ? 1 : 0), 23, pz - (sx !== 0 ? 1 : 0), px + (sz !== 0 ? 1 : 0), 25, pz + (sx !== 0 ? 1 : 0), P_BRONZE_BR, 'forged_metal');
    }
    for (let t = 0; t <= 12; t++) {
      const frac = t / 12;
      const r = Math.round(19 + frac * 4.5);
      const y = Math.round(23 - frac * frac * 10);
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.box(px, Math.max(13, y - 2), pz, px, y, pz, P_WATER_FM, 'water_surface');
    }
  }

  // 6. Central Civic Sundial Pedestal & Bronze Hour Dial Plate (y = 20..36)
  for (let y = 20; y <= 35; y++) {
    const rad = y <= 25 ? 10 : (y <= 32 ? 8 : 10);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (!inOctagon(dx, dz, rad)) continue;
        const fn = (y === 25 || y === 33 || y === 35) ? P_TRAV_LT : P_GRANITE;
        g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
      }
    }
  }
  // Bronze Sundial Hour Ring Plate at y = 36
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 9.4) continue;
      const isRing = d >= 7.6 || (d >= 4.8 && d <= 5.6);
      g.set(CX + dx, 36, CZ + dz, (isRing ? P_BRONZE_BR : P_SLATE_DK)(CX + dx, 36, CZ + dz), isRing ? 'forged_metal' : 'stone_masonry');
    }
  }

  // 7. Towering Tapered Inscribed Civic Granite Obelisk Shaft (y = 37..98)
  for (let y = 37; y <= 98; y++) {
    const t = (y - 37) / (98 - 37);
    const half = Math.max(3, Math.round(6.2 - t * 2.8));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === half && az === half && half >= 5) continue;
        const isBand = y === 48 || y === 68 || y === 88 || y === 97 || y === 98;
        const onGroove = (ax === 0 && az === half) || (az === 0 && ax === half);
        if (isBand) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE_BR(CX + dx, y, CZ + dz), 'forged_metal');
        } else if (onGroove && y >= 42 && y <= 95) {
          g.set(CX + dx, y, CZ + dz, P_SLATE_DK(CX + dx, y, CZ + dz), 'stone_masonry');
        } else {
          const fn = (ax === half || az === half) ? P_GRANITE_LT : P_GRANITE;
          g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
        }
      }
    }
  }
  // 4 Glowing Solar Boundary Rune Inlays on all 4 Obelisk Faces (y = 56..59, 2x4x2 emissive_rune)
  for (const [rx, rz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const baseR = 4;
    const x0 = CX + rx * baseR - (rz !== 0 ? 1 : 0);
    const x1 = CX + rx * (baseR + 1);
    const z0 = CZ + rz * baseR - (rx !== 0 ? 1 : 0);
    const z1 = CZ + rz * (baseR + 1);
    g.box(Math.min(x0, x1), 56, Math.min(z0, z1), Math.max(x0, x1), 59, Math.max(z0, z1), P_RUNE, 'emissive_rune');
  }

  // 8. Gilded Pyramidion & Luminous Boundary Crystal Beacon Cage (y = 99..113)
  for (let dy = 0; dy <= 6; dy++) {
    const half = Math.max(2, Math.round(4 - dy * 0.35));
    g.box(CX - half, 99 + dy, CZ - half, CX + half, 99 + dy, CZ + half, P_BRONZE_BR, 'forged_metal');
  }
  // 4 corner bronze cage mullions + 3x3x3 glowing cyan boundary crystal
  for (const mx of [-2, 2]) {
    for (const mz of [-2, 2]) {
      g.box(CX + mx, 106, CZ + mz, CX + mx, 111, CZ + mz, P_BRONZE_DK, 'forged_metal');
    }
  }
  g.box(CX - 1, 107, CZ - 1, CX + 1, 110, CZ + 1, P_CRYSTAL, 'emissive_glow');
  g.box(CX - 2, 111, CZ - 2, CX + 2, 112, CZ + 2, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 1, 113, CZ - 1, CX + 1, 113, CZ + 1, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptSteppedPlazaFountainObelisk(g);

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
