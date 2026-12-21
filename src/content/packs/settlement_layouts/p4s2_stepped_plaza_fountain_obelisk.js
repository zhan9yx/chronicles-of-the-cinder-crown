/**
 * @file src/content/packs/settlement_layouts/p4s2_stepped_plaza_fountain_obelisk.js
 * Session 5 Unified Variant B In-Place 6.25cm Refinement Module:
 * `c1_settle_landmark_stepped_plaza_fountain_obelisk` (Civic Plaza Stepped Fountain and Sun-Dial Obelisk / 市政广场阶梯涌泉方尖碑)
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_landmark_stepped_plaza_fountain_obelisk';

const VS = 0.0625; // 0.0625m per voxel (S = 1.6 from 0.10m) -> ~11.25m x 11.375m x 11.25m stepped civic granite plaza monument
const DIM_X = 192;
const DIM_Y = 196;
const DIM_Z = 192;

// Exact symmetric occupied outer bounds: x = 6..185 (180 vox = 11.25m), y = 0..181 (182 vox = 11.375m), z = 6..185 (180 vox = 11.25m)
const OCC_MIN_X = 6;
const OCC_MAX_X = 185;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 185;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 96.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 96.0
const CX = 96;
const CZ = 96;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Morningstar civic granite, warm travertine, dark slate, aged & gilded bronze, crystal glow) ----
const PAL = Object.freeze({
  granite: 0xbcb8b0,
  graniteLight: 0xd4d0c8,
  graniteDark: 0x8f8c85,
  mossTint: 0x5c6b54,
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

const P_GRANITE = paint('ashlar', PAL.granite, { courseH: 5, blockW: 11, variance: 0.08 });
const P_GRANITE_LT = paint('ashlar', PAL.graniteLight, { courseH: 5, blockW: 10, variance: 0.07 });
const P_GRANITE_DK = paint('ashlar', PAL.graniteDark, { courseH: 4, blockW: 9, variance: 0.08 });
const P_TRAV = paint('ashlar', PAL.travertine, { courseH: 5, blockW: 10, variance: 0.07 });
const P_TRAV_LT = paint('ashlar', PAL.travertineLight, { courseH: 4, blockW: 9, variance: 0.06 });
const P_SLATE = paint('tile', PAL.slate, { variance: 0.08 });
const P_SLATE_DK = paint('tile', PAL.slateDark, { variance: 0.07 });
const P_BRONZE = paint('metal', PAL.bronze, { variance: 0.08 });
const P_BRONZE_BR = paint('metal', PAL.bronzeBright, { variance: 0.08 });
const P_BRONZE_DK = paint('metal', PAL.bronzeDark, { variance: 0.08 });
const P_IRON = paint('metal', PAL.iron, { variance: 0.07 });
const P_WATER_DP = paint('silk', PAL.waterDeep, { variance: 0.06 });
const P_WATER_BR = paint('silk', PAL.waterBright, { variance: 0.06 });
const P_WATER_FM = paint('silk', PAL.waterFoam, { variance: 0.06 });
const P_CRYSTAL = paint('metal', PAL.crystalGlow, { variance: 0.05 });
const P_LANTERN = paint('metal', PAL.lanternWarm, { variance: 0.05 });
const P_RUNE = paint('metal', PAL.runeGold, { variance: 0.05 });

function wetBasinGranite(x, y, z) {
  const base = P_GRANITE_LT(x, y, z);
  if (y <= 15) {
    return shadeColorHex(base, 0.86);
  }
  if (y <= 21) {
    return shadeColorHex(base, 0.92);
  }
  return base;
}

function dampPodiumGranite(x, y, z) {
  const base = P_GRANITE_DK(x, y, z);
  if (y <= 4 && (((x * 11 + z * 7 + y * 5) & 15) < 2)) {
    return shadeColorHex(PAL.mossTint, 0.9 + ((x + z) & 3) * 0.04);
  }
  return base;
}

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 16,
  b: 176,
  c: 16,
  d: 176,
  mid: CX,
  grade: 11,
  plate: 74,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'stepped_plaza_fountain_obelisk',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 11,
  plate: 74,
  plan: Object.freeze([16, 176, 16, 176]),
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
    z: toLZ(170),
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



// ---- Static top-level kineticParts (4 local-space mechanisms, ZERO double-offset!) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'obelisk_sundial_hand',
    node: 'obelisk_sundial_hand',
    mode: 'clock', periodHours: 12,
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
  Object.freeze({ position: Object.freeze([toLX(22), toLY(62), toLZ(22)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(22), toLY(62), toLZ(22)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(170), toLY(62), toLZ(22)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(170), toLY(62), toLZ(22)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(22), toLY(62), toLZ(170)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(22), toLY(62), toLZ(170)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(170), toLY(62), toLZ(170)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLX(170), toLY(62), toLZ(170)]), size: Object.freeze([0.5, 0.7]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49c, opacity: 0.48 }),
]);

// ---- Static top-level clothParts (8 Morningstar royal highway pennants on cardinal staircase banner poles) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(64), toLY(58), toLZ(173)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(128), toLY(58), toLZ(173)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
  Object.freeze({ position: Object.freeze([toLX(64), toLY(58), toLZ(19)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.6 }),
  Object.freeze({ position: Object.freeze([toLX(128), toLY(58), toLZ(19)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([toLX(19), toLY(58), toLZ(64)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 3.2 }),
  Object.freeze({ position: Object.freeze([toLX(19), toLY(58), toLZ(128)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLX(173), toLY(58), toLZ(64)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.8 }),
  Object.freeze({ position: Object.freeze([toLX(173), toLY(58), toLZ(128)]), size: Object.freeze([0.55, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 5.6 }),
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

// ---- Build local-space kinetic child meshes (scaled S = 1.6 at 0.0625m, ZERO double-offset!) ----
function buildSundialHandBuffers(lodStep) {
  const sg = new VoxelCraftGrid(36, 20, 36, { voxelSizeMeters: VS });
  const cx = 18;
  const cz = 18;
  sg.box(cx - 3, 0, cz - 3, cx + 3, 3, cz + 3, P_BRONZE_DK, 'forged_metal');
  for (let z = 0; z <= 11; z++) {
    const h = Math.max(2, Math.round(13 - z * 0.85));
    sg.box(cx, 1, cz + z, cx + 1, h, cz + z, P_BRONZE_BR, 'forged_metal');
  }
  sg.box(cx, 3, cz - 8, cx + 1, 5, cz - 3, P_BRONZE, 'forged_metal');
  sg.box(cx - 2, 2, cz - 11, cx + 2, 6, cz - 8, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function buildCrystalHaloBuffers(lodStep) {
  const sg = new VoxelCraftGrid(28, 10, 28, { voxelSizeMeters: VS });
  const cx = 14;
  const cz = 14;
  for (let x = 1; x <= 26; x++) {
    for (let z = 1; z <= 26; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 9.8 && d <= 12.0) {
        sg.set(x, 3, z, P_BRONZE_BR(x, 3, z), 'forged_metal');
        sg.set(x, 4, z, P_BRONZE(x, 4, z), 'forged_metal');
        sg.set(x, 5, z, P_BRONZE_BR(x, 5, z), 'forged_metal');
      }
    }
  }
  sg.box(cx - 1, 2, 1, cx + 1, 6, 3, P_BRONZE_BR, 'forged_metal');
  sg.box(cx - 1, 2, 24, cx + 1, 6, 26, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 2, cz - 1, 3, 6, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(24, 2, cz - 1, 26, 6, cz + 1, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.22, 0);
}

function buildValveWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 16, 6, { voxelSizeMeters: VS });
  const cx = 8;
  const cy = 8;
  for (let x = 1; x <= 15; x++) {
    for (let y = 1; y <= 15; y++) {
      const d = Math.hypot(x - cx, y - cy);
      if ((d >= 5.0 && d <= 6.8) || Math.abs(x - cx) <= 0.8 || Math.abs(y - cy) <= 0.8) {
        if (d <= 6.8) {
          sg.set(x, y, 3, P_BRONZE_BR(x, y, 3), 'forged_metal');
          sg.set(x, y, 4, P_BRONZE(x, y, 4), 'forged_metal');
        }
      }
    }
  }
  sg.box(cx - 2, cy - 2, 0, cx + 2, cy + 2, 3, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.45, 0);
}

function buildWindFinialBuffers(lodStep) {
  const sg = new VoxelCraftGrid(22, 12, 6, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 3;
  sg.box(cx, 0, cz, cx + 1, 8, cz, P_BRONZE, 'forged_metal');
  sg.box(3, 5, cz, 19, 6, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 3, cz, 21, 7, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 3, cz, 5, 8, cz, P_BRONZE, 'forged_metal');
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
  // 1. Square Civic Granite Plaza Apron (y = 0..2 flush at y = 0, exact x/z = 6..185)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const onBorder = x <= OCC_MIN_X + 3 || x >= OCC_MAX_X - 3 || z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      const onAxis = Math.abs(dx) <= 2 || Math.abs(dz) <= 2;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
      let fn = P_GRANITE;
      if (onBorder) fn = P_GRANITE_DK;
      else if (onAxis) fn = P_TRAV;
      else if (onDiag) fn = P_SLATE;
      else if (((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0) fn = P_GRANITE_LT;
      const c = fn(x, 2, z);
      g.set(x, 0, z, c, 'stone_masonry');
      g.set(x, 1, z, c, 'stone_masonry');
      g.set(x, 2, z, c, 'stone_masonry');
    }
  }

  // 2. Three-Tier Stepped Octagonal Civic Granite Podium (y = 3..11, grade = 11 -> 0.6875m)
  const tiers = [
    { r: 83, y0: 3, y1: 5, fn: dampPodiumGranite },
    { r: 77, y0: 6, y1: 8, fn: P_GRANITE },
    { r: 70, y0: 9, y1: 11, fn: P_TRAV_LT },
  ];
  for (const tier of tiers) {
    for (let dx = -tier.r; dx <= tier.r; dx++) {
      for (let dz = -tier.r; dz <= tier.r; dz++) {
        if (!inOctagon(dx, dz, tier.r)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        for (let y = tier.y0; y <= tier.y1; y++) {
          let fn = tier.fn;
          if (y === 11) {
            const onBand = Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
            fn = onBand ? P_SLATE : (((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0 ? P_TRAV_LT : P_GRANITE_LT);
          }
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
    }
  }

  // 4-Way Cardinal Ceremonial Staircases (South +Z primary stair + N/W/E stairs)
  for (let s = 0; s < 9; s++) {
    const yTop = 11 - s;
    const off = 72 + s;
    g.box(CX - 24, 3, CZ + off, CX + 24, yTop, CZ + off, P_TRAV_LT, 'stone_masonry');
    g.box(CX - 24, 3, CZ - off, CX + 24, yTop, CZ - off, P_TRAV_LT, 'stone_masonry');
    g.box(CX - off, 3, CZ - 24, CX - off, yTop, CZ + 24, P_TRAV_LT, 'stone_masonry');
    g.box(CX + off, 3, CZ - 24, CX + off, yTop, CZ + 24, P_TRAV_LT, 'stone_masonry');
  }

  // Carved granite cheek-walls, stepped bollards & royal highway banner poles flanking all 4 staircases
  for (const side of [-1, 1]) {
    for (const dir of [-1, 1]) {
      const bx = CX + side * 27;
      const bz = CZ + dir * 77;
      g.box(bx - 3, 3, bz - 6, bx + 3, 17, bz + 6, P_GRANITE_LT, 'stone_masonry');
      g.box(bx - 4, 3, bz - 7, bx + 4, 6, bz + 7, P_GRANITE_DK, 'stone_masonry');
      g.box(bx - 3, 18, bz - 3, bx + 3, 21, bz + 3, P_BRONZE, 'forged_metal');
      // ArchitecturalRelief stepped pilaster relief on outer cheek-wall face
      const snStamp = wallFrame(g, dir > 0 ? 'front' : 'rear', bz + dir * 6);
      steppedPier(snStamp, { center: bx, base: 3, spring: 17, half: 2, stone: P_TRAV, trim: P_TRAV_LT });
      // Tall royal highway banner pole flanking staircase
      g.box(bx + side * 5, 3, bz, bx + side * 5 + 1, 72, bz + 1, P_BRONZE_DK, 'forged_metal');
      g.box(bx + side * 5, 73, bz, bx + side * 5 + 1, 75, bz + 1, P_BRONZE_BR, 'forged_metal');

      // West & East cheek walls + banner poles
      const wx = CX + dir * 77;
      const wz = CZ + side * 27;
      g.box(wx - 6, 3, wz - 3, wx + 6, 17, wz + 3, P_GRANITE_LT, 'stone_masonry');
      g.box(wx - 7, 3, wz - 4, wx + 7, 6, wz + 4, P_GRANITE_DK, 'stone_masonry');
      g.box(wx - 3, 18, wz - 3, wx + 3, 21, wz + 3, P_BRONZE, 'forged_metal');
      const ewStamp = wallFrame(g, dir > 0 ? 'right' : 'left', wx + dir * 6);
      steppedPier(ewStamp, { center: wz, base: 3, spring: 17, half: 2, stone: P_TRAV, trim: P_TRAV_LT });
      g.box(wx, 3, wz + side * 5, wx + 1, 72, wz + side * 5 + 1, P_BRONZE_DK, 'forged_metal');
      g.box(wx, 73, wz + side * 5, wx + 1, 75, wz + side * 5 + 1, P_BRONZE_BR, 'forged_metal');
    }
  }

  // 4 Diagonal Carved Granite Plaza Benches on the promenade deck (NW, NE, SW, SE)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const bx = CX + sx * 46;
    const bz = CZ + sz * 46;
    g.box(bx - 6, 12, bz - 6, bx + 6, 17, bz + 6, P_TRAV_LT, 'stone_masonry');
    g.box(bx - 5, 12, bz - 5, bx + 5, 14, bz + 5, P_GRANITE_DK, 'stone_masonry');
    g.box(bx - 7, 17, bz - 7, bx + 7, 18, bz + 7, P_TRAV, 'stone_masonry');
  }

  // 3. Four Corner Fluted Bronze Lamp Standards with Nighttime Lantern Cores (x/z = 22 or 170)
  for (const lx of [22, 170]) {
    for (const lz of [22, 170]) {
      g.box(lx - 5, 3, lz - 5, lx + 5, 13, lz + 5, P_GRANITE, 'stone_masonry');
      g.box(lx - 3, 14, lz - 3, lx + 3, 21, lz + 3, P_TRAV_LT, 'stone_masonry');
      const lpStamp = wallFrame(g, lz > CZ ? 'front' : 'rear', lz + (lz > CZ ? 5 : -5));
      steppedPier(lpStamp, { center: lx, base: 3, spring: 19, half: 2, stone: P_GRANITE_LT, trim: P_TRAV_LT });
      g.box(lx - 2, 22, lz - 2, lx + 2, 56, lz + 2, P_BRONZE_DK, 'forged_metal');
      g.box(lx - 3, 56, lz - 3, lx + 3, 58, lz + 3, P_BRONZE, 'forged_metal');
      // Glowing warm lantern core inside bronze finial cage (`y = 59..65`, center 62 = 3.875m)
      g.box(lx - 2, 59, lz - 2, lx + 1, 65, lz + 1, P_LANTERN, 'emissive_glow');
      g.box(lx - 3, 66, lz - 3, lx + 3, 68, lz + 3, P_BRONZE_BR, 'forged_metal');
      g.box(lx - 1, 69, lz - 1, lx + 1, 72, lz + 1, P_BRONZE_BR, 'forged_metal');
    }
  }

  // 4. Lower Octagonal Civic Fountain Basin (outer r = 48, inner r = 40, y = 12..24 -> bottom 0.8m, water 1.3125m, rim 1.50m)
  for (let dx = -48; dx <= 48; dx++) {
    for (let dz = -48; dz <= 48; dz++) {
      if (!inOctagon(dx, dz, 48)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const inside = inOctagon(dx, dz, 40);
      if (!inside) {
        for (let y = 12; y <= 23; y++) {
          const fn = y >= 22 ? P_TRAV_LT : (y === 17 || y === 18 ? P_BRONZE : wetBasinGranite);
          g.set(x, y, z, fn(x, y, z), (y === 17 || y === 18) ? 'forged_metal' : 'stone_masonry');
        }
        if (!inOctagon(dx, dz, 45)) {
          g.set(x, 24, z, P_TRAV_LT(x, 24, z), 'stone_masonry');
        }
      } else {
        const mosaic = ((Math.abs(dx) + Math.abs(dz)) % 8 === 0) ? P_SLATE : P_GRANITE_DK;
        g.set(x, 12, z, mosaic(x, 12, z), 'stone_masonry');
        g.set(x, 13, z, mosaic(x, 13, z), 'stone_masonry');
        const r = Math.hypot(dx, dz);
        const wFn = (r > 34 || (r > 26 && r < 30)) ? P_WATER_FM : (r < 22 ? P_WATER_DP : P_WATER_BR);
        // [dry-container] static water_surface voxel removed
      }
    }
  }

  // 5. Upper Octagonal Cascade Basin (outer r = 27, inner r = 21, y = 14..40 -> bottom 2.0m, water 2.3125m, rim 2.50m)
  for (let dx = -27; dx <= 27; dx++) {
    for (let dz = -27; dz <= 27; dz++) {
      if (!inOctagon(dx, dz, 27)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (inOctagon(dx, dz, 22)) {
        for (let y = 14; y <= 31; y++) {
          g.set(x, y, z, (y >= 29 ? P_TRAV : P_GRANITE)(x, y, z), 'stone_masonry');
        }
      }
      const inside = inOctagon(dx, dz, 21);
      if (!inside) {
        for (let y = 31; y <= 40; y++) {
          const fn = y >= 39 ? P_TRAV_LT : (y === 35 || y === 36 ? P_BRONZE : wetBasinGranite);
          g.set(x, y, z, fn(x, y, z), (y === 35 || y === 36) ? 'forged_metal' : 'stone_masonry');
        }
      } else {
        g.set(x, 32, z, P_GRANITE_DK(x, 32, z), 'stone_masonry');
        // [dry-container] static water_surface voxel removed
      }
    }
  }

  // ArchitecturalRelief blind stone arches on 4 cardinal faces of the upper basin drum
  for (const [face, plane, center] of [
    ['front', CZ + 22, CX],
    ['rear', CZ - 22, CX],
    ['right', CX + 22, CZ],
    ['left', CX - 22, CZ],
  ]) {
    const st = wallFrame(g, face, plane);
    archRing(st, { center, spring: 24, radius: 6, thickness: 2, depth: 2, stone: P_TRAV_LT, joint: P_GRANITE_DK, key: P_BRONZE });
  }

  // 4 Cardinal Forged-Bronze Beast-Head Spouts & Continuous Water Arcs pouring into Lower Basin
  for (const [sx, sz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = 24; r <= 30; r++) {
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      g.box(px - (sz !== 0 ? 2 : 0), 37, pz - (sx !== 0 ? 2 : 0), px + (sz !== 0 ? 2 : 0), 40, pz + (sx !== 0 ? 2 : 0), P_BRONZE_BR, 'forged_metal');
    }
    for (let t = 0; t <= 18; t++) {
      const frac = t / 18;
      const r = Math.round(30 + frac * 7.2);
      const y = Math.round(37 - frac * frac * 16);
      const px = CX + sx * r;
      const pz = CZ + sz * r;
      // [dry-container] static water_surface voxel removed
    }
  }

  // 6. Central Civic Sundial Pedestal & Bronze Hour Dial Plate (y = 32..58)
  for (let y = 32; y <= 57; y++) {
    const rad = y <= 40 ? 16 : (y <= 52 ? 13 : 16);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (!inOctagon(dx, dz, rad)) continue;
        const fn = (y === 40 || y === 53 || y === 56 || y === 57) ? P_TRAV_LT : P_GRANITE;
        g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
      }
    }
  }
  // ArchitecturalRelief blind niche arches on all 4 cardinal faces of the sundial pedestal
  for (const [face, plane, center] of [
    ['front', CZ + 13, CX],
    ['rear', CZ - 13, CX],
    ['right', CX + 13, CZ],
    ['left', CX - 13, CZ],
  ]) {
    const st = wallFrame(g, face, plane);
    archRing(st, { center, spring: 46, radius: 5, thickness: 2, depth: 2, stone: P_TRAV_LT, joint: P_GRANITE_DK, key: P_BRONZE_BR });
  }

  // Bronze Sundial Hour Ring Plate at y = 58 (3.625m)
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 15.0) continue;
      const isRing = d >= 12.2 || (d >= 7.6 && d <= 9.0);
      g.set(CX + dx, 58, CZ + dz, (isRing ? P_BRONZE_BR : P_SLATE_DK)(CX + dx, 58, CZ + dz), isRing ? 'forged_metal' : 'stone_masonry');
    }
  }

  // 7. Towering Tapered Inscribed Civic Granite Obelisk Shaft (y = 59..157)
  for (let y = 59; y <= 157; y++) {
    const t = (y - 59) / (157 - 59);
    const half = Math.max(5, Math.round(10.0 - t * 4.5));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === half && az === half && half >= 7) continue;
        const isBand = (y >= 76 && y <= 78) || (y >= 108 && y <= 110) || (y >= 140 && y <= 142) || y >= 155;
        const onGroove = (ax <= 1 && az === half) || (az <= 1 && ax === half);
        if (isBand) {
          g.set(CX + dx, y, CZ + dz, P_BRONZE_BR(CX + dx, y, CZ + dz), 'forged_metal');
        } else if (onGroove && y >= 67 && y <= 152) {
          g.set(CX + dx, y, CZ + dz, P_SLATE_DK(CX + dx, y, CZ + dz), 'stone_masonry');
        } else {
          const fn = (ax === half || az === half) ? P_GRANITE_LT : P_GRANITE;
          g.set(CX + dx, y, CZ + dz, fn(CX + dx, y, CZ + dz), 'stone_masonry');
        }
      }
    }
  }
  // 4 Glowing Solar Boundary Rune Inlays on all 4 Obelisk Faces (y = 90..96, emissive_rune)
  for (const [rx, rz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const baseR = 7;
    const x0 = CX + rx * baseR - (rz !== 0 ? 2 : 0);
    const x1 = CX + rx * (baseR + 1) + (rz !== 0 ? 2 : 0);
    const z0 = CZ + rz * baseR - (rx !== 0 ? 2 : 0);
    const z1 = CZ + rz * (baseR + 1) + (rx !== 0 ? 2 : 0);
    g.box(Math.min(x0, x1), 90, Math.min(z0, z1), Math.max(x0, x1), 96, Math.max(z0, z1), P_RUNE, 'emissive_rune');
  }

  // 8. Gilded Pyramidion & Luminous Boundary Crystal Beacon Cage (y = 158..181 -> 11.375m)
  for (let dy = 0; dy <= 10; dy++) {
    const half = Math.max(3, Math.round(6.5 - dy * 0.35));
    g.box(CX - half, 158 + dy, CZ - half, CX + half, 158 + dy, CZ + half, P_BRONZE_BR, 'forged_metal');
  }
  // 4 corner bronze cage mullions + glowing cyan boundary crystal
  for (const mx of [-3, 3]) {
    for (const mz of [-3, 3]) {
      g.box(CX + mx, 169, CZ + mz, CX + mx, 177, CZ + mz, P_BRONZE_DK, 'forged_metal');
    }
  }
  g.box(CX - 2, 171, CZ - 2, CX + 2, 176, CZ + 2, P_CRYSTAL, 'emissive_glow');
  g.box(CX - 3, 178, CZ - 3, CX + 3, 179, CZ + 3, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 2, 180, CZ - 2, CX + 2, 181, CZ + 2, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "lower_civic_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 17500,
    spillRimY: 1.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "lower_civic_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.5,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 2,
      }),
      Object.freeze({
        id: "lower_civic_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.65,
          z: -2.35,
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
  Object.freeze({
    id: "upper_cascade_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 3380,
    spillRimY: 2.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upper_cascade_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 2.5,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.04,
      }),
      Object.freeze({
        id: "upper_cascade_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 2.65,
          z: -1.15,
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
    id: "lower_civic_basin_source",
    kind: "fountain_jet",
    flowRateLs: 4.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.75,
      z: 0,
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
  sculptSteppedPlazaFountainObelisk(g);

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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,11.375,11.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":4.5,"floorY":0,"ceiling":9.6687}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
