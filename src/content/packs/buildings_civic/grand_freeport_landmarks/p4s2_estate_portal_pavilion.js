/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_estate_portal_pavilion.js
 * Phase 4 (Wave P4B07 Seat neon04) Building Upgrade Module:
 * `c9_fpt_estate_portal_pavilion` (Friend Estate Charter Portal Pavilion / 好友领地渡坊)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_estate_portal_pavilion';

const VS = 0.1; // 0.10m per voxel -> 12.0m x 11.9m x 12.0m Freeport portal pavilion
const DIM_X = 128;
const DIM_Y = 122;
const DIM_Z = 128;

// Exact symmetric occupied outer bounds: x = 4..123, y = 0..114, z = 4..123
const OCC_MIN_X = 4;
const OCC_MAX_X = 123;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 123;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 64.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 64.0
const CX = 64;
const CZ = 64;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Freeport harbor limestone, weathered bronze, blue-copper dome, sea-glass, estate crests) ----
const PAL = Object.freeze({
  limestone: 0xe4dfd4,
  limestoneLight: 0xf1ece2,
  limestoneShade: 0xcbc4b4,
  basalt: 0x4b515c,
  basaltDark: 0x363b44,
  copperTeal: 0x2e7b82,
  copperLight: 0x44989e,
  copperDark: 0x215c63,
  bronze: 0xc29238,
  bronzeBright: 0xdfa946,
  bronzeDark: 0x825e1e,
  iron: 0x353b44,
  oak: 0x8a613c,
  crestRed: 0xa6322c,
  crestBlue: 0x2c629c,
  crestGreen: 0x387d4a,
  crestGold: 0xd8a234,
  waterDeep: 0x24748c,
  waterBright: 0x42a4be,
  waterFoam: 0x90dce8,
  lanternWarm: 0xffd670,
  portalRune: 0x62e8ff,
  bannerAzure: 0x285f94,
  bannerGold: 0xdba638,
});

const P_LIME = paint('ashlar', PAL.limestone);
const P_LIME_LT = paint('ashlar', PAL.limestoneLight);
const P_LIME_SH = paint('ashlar', PAL.limestoneShade);
const P_BASALT = paint('ashlar', PAL.basalt);
const P_BASALT_DK = paint('ashlar', PAL.basaltDark);
const P_COPPER = paint('tile', PAL.copperTeal);
const P_COPPER_LT = paint('tile', PAL.copperLight);
const P_COPPER_DK = paint('tile', PAL.copperDark);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_IRON = paint('metal', PAL.iron);
const P_OAK = paint('timber', PAL.oak);
const P_CREST_R = paint('timber', PAL.crestRed);
const P_CREST_B = paint('timber', PAL.crestBlue);
const P_CREST_G = paint('timber', PAL.crestGreen);
const P_CREST_Y = paint('timber', PAL.crestGold);
const P_WATER_DP = paint('silk', PAL.waterDeep);
const P_WATER_BR = paint('silk', PAL.waterBright);
const P_WATER_FM = paint('silk', PAL.waterFoam);
const P_GLOW_WARM = paint('metal', PAL.lanternWarm);
const P_RUNE_CYAN = paint('metal', PAL.portalRune);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 18,
  b: 110,
  c: 18,
  d: 110,
  mid: CX,
  grade: 7,
  plate: 48,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'estate_portal_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: 7,
  plate: 48,
  plan: Object.freeze([18, 110, 18, 110]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([4.1]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.8,
    z: toLZ(108),
    widthMeters: 3.4,
    heightMeters: 3.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'estate_portal_rotunda',
      name: '好友领地渡坊八角传送星台厅',
      story: 1,
      floorY: 0.8,
      ceilingY: 4.8,
      bounds: Object.freeze({
        minX: -4.2,
        maxX: 4.2,
        minZ: -4.2,
        maxZ: 4.2,
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (4 corner harbor reflection basins + 4 bronze spout pours) ----
function rectXZ(x0, z0, x1, z1) {
  return Object.freeze([
    Object.freeze([toLX(x0), toLZ(z0)]),
    Object.freeze([toLX(x1), toLZ(z0)]),
    Object.freeze([toLX(x1), toLZ(z1)]),
    Object.freeze([toLX(x0), toLZ(z1)]),
  ]);
}

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({ id: 'nw_tide_basin', outlineXZ: rectXZ(8, 8, 30, 30), bottomY: 0.2, levelY: 0.45, rimY: 0.6, waveM: 0.02 }),
    Object.freeze({ id: 'ne_tide_basin', outlineXZ: rectXZ(97, 8, 119, 30), bottomY: 0.2, levelY: 0.45, rimY: 0.6, waveM: 0.02 }),
    Object.freeze({ id: 'sw_tide_basin', outlineXZ: rectXZ(8, 97, 30, 119), bottomY: 0.2, levelY: 0.45, rimY: 0.6, waveM: 0.02 }),
    Object.freeze({ id: 'se_tide_basin', outlineXZ: rectXZ(97, 97, 119, 119), bottomY: 0.2, levelY: 0.45, rimY: 0.6, waveM: 0.02 }),
  ]),
  flows: Object.freeze([
    Object.freeze({ id: 'nw_spout_pour', kind: 'pour', source: Object.freeze([toLX(30), 0.82, toLZ(30)]), receiver: 'nw_tide_basin', landingXZ: Object.freeze([toLX(24), toLZ(24)]), widthM: 0.22 }),
    Object.freeze({ id: 'ne_spout_pour', kind: 'pour', source: Object.freeze([toLX(97), 0.82, toLZ(30)]), receiver: 'ne_tide_basin', landingXZ: Object.freeze([toLX(103), toLZ(24)]), widthM: 0.22 }),
    Object.freeze({ id: 'sw_spout_pour', kind: 'pour', source: Object.freeze([toLX(30), 0.82, toLZ(97)]), receiver: 'sw_tide_basin', landingXZ: Object.freeze([toLX(24), toLZ(103)]), widthM: 0.22 }),
    Object.freeze({ id: 'se_spout_pour', kind: 'pour', source: Object.freeze([toLX(97), 0.82, toLZ(97)]), receiver: 'se_tide_basin', landingXZ: Object.freeze([toLX(103), toLZ(103)]), widthM: 0.22 }),
  ]),
});

// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'portal_gate_left',
    node: 'portal_gate_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(47), toLY(8), toLZ(108)]),
    position: Object.freeze([toLX(47), toLY(8), toLZ(108)]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'portal_gate_right',
    node: 'portal_gate_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(81), toLY(8), toLZ(108)]),
    position: Object.freeze([toLX(81), toLY(8), toLZ(108)]),
    rangeRad: -1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'portal_astrolabe_ring',
    node: 'portal_astrolabe_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 4.1, 0]),
    position: Object.freeze([0, 4.1, 0]),
    speed: 0.55,
  }),
  Object.freeze({
    id: 'cupola_compass_vane',
    node: 'cupola_compass_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 11.4, 0]),
    position: Object.freeze([0, 11.4, 0]),
    speed: 0.85,
  }),
]);

// ---- Static top-level glassPanes (8 glazed clerestory drum & lantern windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([0.0, 6.6, 2.9]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x9cf2ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([0.0, 6.6, -2.9]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x9cf2ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([-2.9, 6.6, 0.0]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x9cf2ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([2.9, 6.6, 0.0]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x9cf2ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([-2.05, 6.6, 2.05]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, 0.7854, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([2.05, 6.6, 2.05]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -0.7854, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([-2.05, 6.6, -2.05]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, -0.7854, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([2.05, 6.6, -2.05]), size: Object.freeze([1.2, 1.4]), rotation: Object.freeze([0, 0.7854, 0]), tint: 0xffe49e, opacity: 0.46 }),
]);

// ---- Static top-level clothParts (8 Freeport maritime azure-gold charter banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([-2.3, 3.4, 4.75]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerAzure, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([2.3, 3.4, 4.75]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.8 }),
  Object.freeze({ position: Object.freeze([-2.3, 3.4, -4.75]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 1.6 }),
  Object.freeze({ position: Object.freeze([2.3, 3.4, -4.75]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerAzure, pin: 'top', amplitude: 0.06, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([-4.75, 3.4, -2.3]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerAzure, pin: 'top', amplitude: 0.06, phase: 3.2 }),
  Object.freeze({ position: Object.freeze([-4.75, 3.4, 2.3]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([4.75, 3.4, -2.3]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 4.8 }),
  Object.freeze({ position: Object.freeze([4.75, 3.4, 2.3]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerAzure, pin: 'top', amplitude: 0.06, phase: 5.6 }),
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
    makeSocket('sock_portal_gate_left', -0.9, 0.8, 5.2, -1.2, 0.8, 4.5, -0.9, 0.8, 5.5, 'portal_gate_left'),
    makeSocket('sock_portal_gate_right', 0.9, 0.8, 5.2, 1.2, 0.8, 4.5, 0.9, 0.8, 5.5, 'portal_gate_right'),
    makeSocket('sock_estate_portal_star', 0.0, 0.8, 1.6, 0.0, 0.8, 0.0, 0.0, 0.8, 2.0),
    makeSocket('sock_charter_crest_board', -2.6, 0.8, -2.6, -3.1, 0.8, -3.1, -2.2, 0.8, -2.2),
    makeSocket('sock_sw_tide_basin', -3.6, 0.2, 5.4, -3.6, 0.2, 4.8, -3.6, 0.2, 5.7),
    makeSocket('sock_south_harbor_lantern', -2.3, 0.8, 5.1, -2.3, 0.8, 4.6, -2.3, 0.8, 5.3),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_portal_gate_left',
      kind: 'door',
      socket: 'sock_portal_gate_left',
      node: 'portal_gate_left',
      at: Object.freeze([toLX(47), toLY(8), toLZ(108)]),
    }),
    Object.freeze({
      id: 'port_portal_gate_right',
      kind: 'control',
      socket: 'sock_portal_gate_right',
      node: 'portal_gate_right',
      at: Object.freeze([toLX(81), toLY(8), toLZ(108)]),
    }),
    Object.freeze({
      id: 'port_estate_portal_star',
      kind: 'counter',
      socket: 'sock_estate_portal_star',
      at: Object.freeze([0.0, 0.8, 0.0]),
    }),
    Object.freeze({
      id: 'port_charter_crest_board',
      kind: 'seat',
      socket: 'sock_charter_crest_board',
      at: Object.freeze([-3.1, 1.4, -3.1]),
    }),
    Object.freeze({
      id: 'port_sw_tide_basin',
      kind: 'water',
      socket: 'sock_sw_tide_basin',
      at: Object.freeze([-4.2, 0.45, 4.2]),
    }),
    Object.freeze({
      id: 'port_south_harbor_lantern',
      kind: 'light',
      socket: 'sock_south_harbor_lantern',
      at: Object.freeze([-2.3, 2.8, 4.7]),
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
function buildCharterGateLeafBuffers(lodStep, side) {
  const sg = new VoxelCraftGrid(18, 28, 4, { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : 2;
  const xEnd = side < 0 ? 15 : 17;
  const hingeX = side < 0 ? 0 : 17;
  sg.box(xStart, 0, 1, xEnd, 1, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 24, 1, xEnd, 25, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 0, 1, xStart + 1, 25, 2, P_IRON, 'forged_metal');
  sg.box(xEnd - 1, 0, 1, xEnd, 25, 2, P_IRON, 'forged_metal');
  sg.box(xStart, 12, 1, xEnd, 13, 2, P_BRONZE_DK, 'forged_metal');
  for (let x = xStart + 3; x <= xEnd - 3; x += 3) {
    sg.box(x, 2, 1, x, 24, 2, P_IRON, 'forged_metal');
    sg.box(x, 25, 1, x, 27, 2, P_BRONZE_BR, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - 2, 10, 1, midX + 2, 15, 2, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -hingeX * VS, 0, -1.5 * VS);
}

function buildAstrolabeRingBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 8, 24, { voxelSizeMeters: VS });
  const cx = 12;
  const cz = 12;
  for (let x = 2; x <= 22; x++) {
    for (let z = 2; z <= 22; z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 8.4 && d <= 9.8) {
        sg.set(x, 3, z, P_BRONZE_BR(x, 3, z), 'forged_metal');
        sg.set(x, 4, z, P_BRONZE(x, 4, z), 'forged_metal');
      }
    }
  }
  // 4 cardinal compass pointers on the astrolabe ring
  sg.box(cx - 1, 2, 1, cx + 1, 5, 3, P_BRONZE_BR, 'forged_metal');
  sg.box(cx - 1, 2, 21, cx + 1, 5, 23, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 2, cz - 1, 3, 5, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(21, 2, cz - 1, 23, 5, cz + 1, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, -3.5 * VS, -cz * VS);
}

function buildCompassVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 8, 6, { voxelSizeMeters: VS });
  const cx = 8;
  const cz = 3;
  sg.box(cx, 0, cz, cx, 5, cz, P_BRONZE, 'forged_metal');
  sg.box(2, 3, cz, 14, 3, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(12, 2, cz, 15, 4, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 2, cz, 3, 5, cz, P_COPPER_LT, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, 0, -cz * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'portal_gate_left',
      isBone: true,
      position: [toLX(47), toLY(8), toLZ(108)],
      pivot: [toLX(47), toLY(8), toLZ(108)],
      rotation: [0, 0, 0],
      buffers: buildCharterGateLeafBuffers(lodStep, -1),
    },
    {
      name: 'portal_gate_right',
      isBone: true,
      position: [toLX(81), toLY(8), toLZ(108)],
      pivot: [toLX(81), toLY(8), toLZ(108)],
      rotation: [0, 0, 0],
      buffers: buildCharterGateLeafBuffers(lodStep, 1),
    },
    {
      name: 'portal_astrolabe_ring',
      isBone: true,
      position: [0, 4.1, 0],
      pivot: [0, 4.1, 0],
      rotation: [0, 0, 0],
      buffers: buildAstrolabeRingBuffers(lodStep),
    },
    {
      name: 'cupola_compass_vane',
      isBone: true,
      position: [0, 11.4, 0],
      pivot: [0, 11.4, 0],
      rotation: [0, 0, 0],
      buffers: buildCompassVaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptEstatePortalPavilion(g) {
  // 1. Waterfront Harbor Basalt Apron (y = 0..1 flush at y = 0, exact x/z = 4..123)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MAX_Z, P_BASALT, 'stone_masonry');
  // Outer white limestone quay border curb
  g.box(OCC_MIN_X, 1, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MIN_Z + 2, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MIN_X, 1, OCC_MAX_Z - 2, OCC_MAX_X, 1, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MIN_X, 1, OCC_MIN_Z, OCC_MIN_X + 2, 1, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MAX_X - 2, 1, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');

  // 2. Four Corner Harbor Tide Reflection Basins (NW, NE, SW, SE) with Bronze Water Spouts
  const cornerBasins = [
    [6, 6, 32, 32, 30, 30],
    [95, 6, 121, 32, 97, 30],
    [6, 95, 32, 121, 30, 97],
    [95, 95, 121, 121, 97, 97],
  ];
  for (const [x0, z0, x1, z1, sx, sz] of cornerBasins) {
    g.box(x0, 2, z0, x1, 5, z1, P_LIME_SH, 'stone_masonry');
    g.clearBox(x0 + 2, 2, z0 + 2, x1 - 2, 6, z1 - 2);
    g.box(x0 + 2, 2, z0 + 2, x1 - 2, 2, z1 - 2, P_BASALT_DK, 'stone_masonry');
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let z = z0 + 2; z <= z1 - 2; z++) {
        const edge = Math.min(x - x0 - 2, x1 - 2 - x, z - z0 - 2, z1 - 2 - z);
        const fn = edge <= 1 ? P_WATER_FM : (edge <= 4 ? P_WATER_BR : P_WATER_DP);
        g.set(x, 4, z, fn(x, 4, z), 'water_surface');
      }
    }
    // Bronze lion-spout projecting from octagonal plinth corner toward basin
    g.box(sx - 1, 6, sz - 1, sx + 1, 8, sz + 1, P_BRONZE_BR, 'forged_metal');
  }

  // 3. Raised Octagonal Limestone Pavilion Platform (radius 48, y = 2..7) with Inlaid Compass Star & Portal Runes
  for (let dx = -48; dx <= 48; dx++) {
    for (let dz = -48; dz <= 48; dz++) {
      if (!inOctagon(dx, dz, 48)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 2; y <= 6; y++) {
        const isTrim = y === 6;
        g.set(x, y, z, (isTrim ? P_LIME_LT : P_LIME_SH)(x, y, z), 'stone_masonry');
      }
      // Top floor deck (y = 7) with bronze 8-pointed compass star & glowing portal rune ring
      const d = Math.hypot(dx, dz);
      const onAxis = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d <= 26;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && d <= 22;
      const onRing = (d >= 13 && d <= 15) || (d >= 26 && d <= 27.5);
      const onRune = d >= 10 && d <= 12 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
      if (onRune) {
        g.set(x, 7, z, P_RUNE_CYAN(x, 7, z), 'emissive_rune');
      } else if (onRing || onAxis || onDiag) {
        g.set(x, 7, z, P_BRONZE_BR(x, 7, z), 'forged_metal');
      } else {
        const checker = ((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0;
        g.set(x, 7, z, (checker ? P_LIME_LT : P_LIME)(x, 7, z), 'stone_masonry');
      }
    }
  }

  // 4-Way Cardinal Stepped Stone Approach Stairs (South +Z, North -Z, West -X, East +X, 6 steps y = 2..7)
  for (let s = 0; s < 6; s++) {
    const yTop = 7 - s;
    const off = 49 + s;
    // South (+Z) & North (-Z)
    g.box(CX - 18, 2, CZ + off, CX + 18, yTop, CZ + off, P_LIME_LT, 'stone_masonry');
    g.box(CX - 18, 2, CZ - off, CX + 18, yTop, CZ - off, P_LIME_LT, 'stone_masonry');
    // West (-X) & East (+X)
    g.box(CX - off, 2, CZ - 18, CX - off, yTop, CZ + 18, P_LIME_LT, 'stone_masonry');
    g.box(CX + off, 2, CZ - 18, CX + off, yTop, CZ + 18, P_LIME_LT, 'stone_masonry');
  }

  // 4. Eight Massive Stepped Harbor Stone Piers & 4-Way Arched Porticoes (y = 8..48)
  const pierCoords = [
    [-20, 44], [20, 44],
    [-20, -44], [20, -44],
    [-44, -20], [-44, 20],
    [44, -20], [44, 20],
  ];
  for (const [ox, oz] of pierCoords) {
    const px = CX + ox;
    const pz = CZ + oz;
    g.box(px - 4, 8, pz - 4, px + 4, 46, pz + 4, P_LIME, 'stone_masonry');
    g.box(px - 5, 8, pz - 5, px + 5, 11, pz + 5, P_LIME_LT, 'stone_masonry');
    g.box(px - 5, 44, pz - 5, px + 5, 47, pz + 5, P_LIME_LT, 'stone_masonry');
    g.box(px - 4, 42, pz - 4, px + 4, 43, pz + 4, P_BRONZE, 'forged_metal');
    // Nautical bronze bracket lantern mounted cleanly on outer face of each pier (y = 26..30)
    const sx = Math.abs(ox) > Math.abs(oz) ? Math.sign(ox) : 0;
    const sz = Math.abs(oz) >= Math.abs(ox) ? Math.sign(oz) : 0;
    const lx = px + sx * 5;
    const lz = pz + sz * 5;
    g.box(lx - 1, 25, lz - 1, lx + 1, 25, lz + 1, P_BRONZE_DK, 'forged_metal');
    g.box(lx - 1, 26, lz - 1, lx, 28, lz, P_GLOW_WARM, 'emissive_glow');
    g.box(lx - 1, 29, lz - 1, lx + 1, 29, lz + 1, P_BRONZE_BR, 'forged_metal');
  }

  // Octagonal Upper Ring Entablature & Semicircular Arches on all 4 Cardinal Faces (y = 36..49)
  for (let dx = -47; dx <= 47; dx++) {
    for (let dz = -47; dz <= 47; dz++) {
      if (!inOctagon(dx, dz, 47) || inOctagon(dx, dz, 39)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 38; y <= 47; y++) {
        const fn = (y === 46 || y === 47) ? P_LIME_LT : (y === 43 ? P_BRONZE : P_LIME);
        g.set(x, y, z, fn(x, y, z), y === 43 ? 'forged_metal' : 'stone_masonry');
      }
      // Low carved stone balustrades on the 4 diagonal bays (NW, NE, SW, SE) at y = 8..17
      const isDiagBay = Math.abs(dx) > 19 && Math.abs(dz) > 19;
      if (isDiagBay) {
        for (let y = 8; y <= 16; y++) {
          const fn = y === 16 ? P_LIME_LT : P_LIME_SH;
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
    }
  }

  // Painted Wooden Estate Charter Crest Plaques suspended along the 4 diagonal bays (y = 26..37)
  const crestConfigs = [
    [-31, -31, P_CREST_R],
    [31, -31, P_CREST_B],
    [-31, 31, P_CREST_G],
    [31, 31, P_CREST_Y],
  ];
  for (const [cxOff, czOff, crestFn] of crestConfigs) {
    const px = CX + cxOff;
    const pz = CZ + czOff;
    // Anchor plaque cleanly up to y = 38 entablature ring via bronze hangers
    g.box(px - 3, 27, pz - 3, px + 3, 35, pz + 3, crestFn, 'timber_oak');
    g.box(px - 2, 36, pz - 2, px + 2, 38, pz + 2, P_BRONZE, 'forged_metal');
    g.box(px - 1, 30, pz - 1, px + 1, 32, pz + 1, P_BRONZE_BR, 'forged_metal');
  }

  // Carve clean 4-way cardinal arched openings (width 3.4m x height 3.6m, ensuring unobstructed +Z front entry)
  g.clearBox(CX - 17, 8, CZ + 36, CX + 17, 41, CZ + 50);
  g.clearBox(CX - 17, 8, CZ - 50, CX + 17, 41, CZ - 36);
  g.clearBox(CX - 50, 8, CZ - 17, CX - 36, 41, CZ + 17);
  g.clearBox(CX + 36, 8, CZ - 17, CX + 50, 41, CZ + 17);
  // Gilded bronze archway keystones on all 4 cardinal faces
  g.box(CX - 3, 42, CZ + 46, CX + 3, 46, CZ + 48, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 3, 42, CZ - 48, CX + 3, 46, CZ - 46, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 48, 42, CZ - 3, CX - 46, 46, CZ + 3, P_BRONZE_BR, 'forged_metal');
  g.box(CX + 46, 42, CZ - 3, CX + 48, 46, CZ + 3, P_BRONZE_BR, 'forged_metal');

  // 5. Lower Flared Blue-Copper Octagonal Skirt Roof (y = 48..57, thick solid watertight shell)
  for (let dy = 0; dy <= 9; dy++) {
    const outerR = Math.round(52 - dy * 2.1);
    const innerR = Math.max(26, outerR - 6);
    const tileFn = dy % 2 === 0 ? P_COPPER : P_COPPER_LT;
    for (let dx = -outerR; dx <= outerR; dx++) {
      for (let dz = -outerR; dz <= outerR; dz++) {
        if (!inOctagon(dx, dz, outerR) || inOctagon(dx, dz, innerR)) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(CX + dx, 48 + dy, CZ + dz, (onRib ? P_BRONZE : tileFn)(CX + dx, 48 + dy, CZ + dz), onRib ? 'forged_metal' : 'stone_masonry');
      }
    }
  }
  // Solid octagonal rotunda ceiling ring at y = 56..57 tying skirt roof to clerestory drum
  for (let dx = -34; dx <= 34; dx++) {
    for (let dz = -34; dz <= 34; dz++) {
      if (!inOctagon(dx, dz, 34) || inOctagon(dx, dz, 24)) continue;
      g.set(CX + dx, 56, CZ + dz, P_OAK(CX + dx, 56, CZ + dz), 'timber_oak');
      g.set(CX + dx, 57, CZ + dz, P_LIME(CX + dx, 57, CZ + dz), 'stone_masonry');
    }
  }

  // 6. Octagonal Limestone Clerestory Drum (radius 30, y = 58..74) with 8 Glazed Windows
  for (let dx = -30; dx <= 30; dx++) {
    for (let dz = -30; dz <= 30; dz++) {
      if (!inOctagon(dx, dz, 30) || inOctagon(dx, dz, 25)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 58; y <= 74; y++) {
        const fn = (y === 58 || y === 73 || y === 74) ? P_LIME_LT : P_LIME;
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Carve 4 cardinal & 4 diagonal clerestory window openings aligned with glassPanes (y = 60..72)
  g.clearBox(CX - 8, 60, CZ + 23, CX + 8, 72, CZ + 32);
  g.clearBox(CX - 8, 60, CZ - 32, CX + 8, 72, CZ - 23);
  g.clearBox(CX - 32, 60, CZ - 8, CX - 23, 72, CZ + 8);
  g.clearBox(CX + 23, 60, CZ - 8, CX + 32, 72, CZ + 8);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.clearBox(CX + sx * 20 - 4, 60, CZ + sz * 20 - 4, CX + sx * 20 + 4, 72, CZ + sz * 20 + 4);
  }

  // 7. Upper Ribbed Blue-Copper Pointed Cupola Dome (y = 75..102, 100% solid watertight dome)
  for (let dy = 0; dy <= 27; dy++) {
    const t = dy / 27;
    // Graceful pointed cupola profile
    const outerR = Math.max(8, Math.round(32 * Math.pow(1 - t * 0.78, 0.78)));
    const innerR = Math.max(0, outerR - 5);
    const tileFn = dy % 2 === 0 ? P_COPPER : (dy % 4 === 1 ? P_COPPER_LT : P_COPPER_DK);
    for (let dx = -outerR; dx <= outerR; dx++) {
      for (let dz = -outerR; dz <= outerR; dz++) {
        if (!inOctagon(dx, dz, outerR)) continue;
        if (innerR > 0 && inOctagon(dx, dz, innerR) && dy < 24) continue;
        const onRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(CX + dx, 75 + dy, CZ + dz, (onRib ? P_BRONZE_BR : tileFn)(CX + dx, 75 + dy, CZ + dz), onRib ? 'forged_metal' : 'stone_masonry');
      }
    }
  }

  // Central suspended portal crystal keystone hanging down from cupola apex to y = 41 (inside astrolabe ring)
  g.box(CX, 44, CZ, CX, 100, CZ, P_BRONZE_DK, 'forged_metal');
  g.box(CX - 2, 43, CZ - 2, CX + 2, 44, CZ + 2, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 1, 39, CZ - 1, CX + 1, 42, CZ + 1, P_RUNE_CYAN, 'emissive_rune');
  g.box(CX - 1, 38, CZ - 1, CX + 1, 38, CZ + 1, P_BRONZE, 'forged_metal');

  // 8. Rooftop Starlight Beacon Lantern & Finial Crown (y = 103..114)
  g.box(CX - 6, 103, CZ - 6, CX + 6, 104, CZ + 6, P_BRONZE, 'forged_metal');
  // 4 corner bronze lantern mullions
  for (const mx of [-4, 4]) {
    for (const mz of [-4, 4]) {
      g.box(CX + mx, 105, CZ + mz, CX + mx, 110, CZ + mz, P_BRONZE_BR, 'forged_metal');
    }
  }
  // 3x3x3 glowing starlight beacon core anchored cleanly to base & cap
  g.box(CX - 2, 105, CZ - 2, CX + 2, 109, CZ + 2, P_GLOW_WARM, 'emissive_glow');
  g.box(CX - 5, 110, CZ - 5, CX + 5, 111, CZ + 5, P_COPPER_LT, 'stone_masonry');
  g.box(CX - 3, 112, CZ - 3, CX + 3, 112, CZ + 3, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 1, 113, CZ - 1, CX + 1, 114, CZ + 1, P_BRONZE_BR, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptEstatePortalPavilion(g);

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
