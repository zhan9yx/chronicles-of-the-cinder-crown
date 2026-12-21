/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_estate_portal_pavilion.js
 * Session 2 Unified Variant B (VS = 0.0625m) Building Upgrade Module:
 * `c9_fpt_estate_portal_pavilion` (Friend Estate Charter Portal Pavilion / 好友领地渡坊)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_estate_portal_pavilion';

const VS = 0.0625; // 1/16m per voxel (S = 1.6 from 0.10m -> ~12.0m x 11.5m x 12.0m)
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 206;
const DIM_Y = 196;
const DIM_Z = 206;

// Exact symmetric occupied outer bounds: x = 6..197, y = 0..183, z = 6..197 (192 cells = 12.0m)
const OCC_MIN_X = 6;
const OCC_MAX_X = 197;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 197;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 102.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 102.0
const CX = 102;
const CZ = 102;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Freeport harbor limestone, weathered bronze, blue-copper dome, sea-glass, estate crests) ----
const PAL = Object.freeze({
  limestone: 0xe4dfd4,
  limestoneLight: 0xf1ece2,
  limestoneShade: 0xcbc4b4,
  limestoneWarm: 0xd9d1c2,
  basalt: 0x4b515c,
  basaltMid: 0x5c6370,
  basaltDark: 0x363b44,
  copperTeal: 0x2e7b82,
  copperLight: 0x44989e,
  copperDark: 0x215c63,
  copperPatina: 0x55a8ad,
  bronze: 0xc29238,
  bronzeBright: 0xdfa946,
  bronzeDark: 0x825e1e,
  bronzeAged: 0x9e7428,
  iron: 0x353b44,
  oak: 0x8a613c,
  oakDark: 0x6b492b,
  crestRed: 0xa6322c,
  crestBlue: 0x2c629c,
  crestGreen: 0x387d4a,
  crestGold: 0xd8a234,
  lanternWarm: 0xffd670,
  portalRune: 0x62e8ff,
  bannerAzure: 0x285f94,
  bannerGold: 0xdba638,
});

function qPaint(kind, hex) {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
}

const P_LIME = qPaint('ashlar', PAL.limestone);
const P_LIME_LT = qPaint('ashlar', PAL.limestoneLight);
const P_LIME_SH = qPaint('ashlar', PAL.limestoneShade);
const P_LIME_WM = qPaint('ashlar', PAL.limestoneWarm);
const P_BASALT = qPaint('ashlar', PAL.basalt);
const P_BASALT_MD = qPaint('ashlar', PAL.basaltMid);
const P_BASALT_DK = qPaint('ashlar', PAL.basaltDark);
const P_COPPER = qPaint('tile', PAL.copperTeal);
const P_COPPER_LT = qPaint('tile', PAL.copperLight);
const P_COPPER_DK = qPaint('tile', PAL.copperDark);
const P_COPPER_PT = paint('tile', PAL.copperPatina);
const P_BRONZE = paint('metal', PAL.bronze);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_BRONZE_DK = paint('metal', PAL.bronzeDark);
const P_BRONZE_AG = paint('metal', PAL.bronzeAged);
const P_IRON = paint('metal', PAL.iron);
const P_OAK = qPaint('timber', PAL.oak);
const P_OAK_DK = paint('timber', PAL.oakDark);
const P_CREST_R = paint('timber', PAL.crestRed);
const P_CREST_B = paint('timber', PAL.crestBlue);
const P_CREST_G = paint('timber', PAL.crestGreen);
const P_CREST_Y = paint('timber', PAL.crestGold);
const P_GLOW_WARM = paint('metal', PAL.lanternWarm);
const P_RUNE_CYAN = paint('metal', PAL.portalRune);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: sc(18),
  b: sc(110),
  c: sc(18),
  d: sc(110),
  mid: CX,
  grade: sc(7),
  plate: sc(48),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'estate_portal_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: sc(7),
  plate: sc(48),
  plan: Object.freeze([sc(18), sc(110), sc(18), sc(110)]),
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
    z: toLZ(sc(108)),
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



// ---- Static top-level kineticParts (4 local-space mechanisms, zero double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'portal_gate_left',
    node: 'portal_gate_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(sc(47)), toLY(sc(8)), toLZ(sc(108))]),
    position: Object.freeze([toLX(sc(47)), toLY(sc(8)), toLZ(sc(108))]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'portal_gate_right',
    node: 'portal_gate_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(sc(81)), toLY(sc(8)), toLZ(sc(108))]),
    position: Object.freeze([toLX(sc(81)), toLY(sc(8)), toLZ(sc(108))]),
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
      at: Object.freeze([toLX(sc(47)), toLY(sc(8)), toLZ(sc(108))]),
    }),
    Object.freeze({
      id: 'port_portal_gate_right',
      kind: 'control',
      socket: 'sock_portal_gate_right',
      node: 'portal_gate_right',
      at: Object.freeze([toLX(sc(81)), toLY(sc(8)), toLZ(sc(108))]),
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

// ---- Build local-space kinetic child meshes (scaled S = 1.6, ZERO double-offset) ----
function buildCharterGateLeafBuffers(lodStep, side) {
  const sg = new VoxelCraftGrid(sc(18), sc(28), sc(4), { voxelSizeMeters: VS });
  const xStart = side < 0 ? 0 : sc(2);
  const xEnd = side < 0 ? sc(15) : sc(17);
  const hingeX = side < 0 ? 0 : sc(17);
  sg.box(xStart, 0, 2, xEnd, 2, 4, P_IRON, 'forged_metal');
  sg.box(xStart, sc(24), 2, xEnd, sc(25), 4, P_IRON, 'forged_metal');
  sg.box(xStart, 0, 2, xStart + 2, sc(25), 4, P_IRON, 'forged_metal');
  sg.box(xEnd - 2, 0, 2, xEnd, sc(25), 4, P_IRON, 'forged_metal');
  sg.box(xStart, sc(12), 2, xEnd, sc(13), 4, P_BRONZE_DK, 'forged_metal');
  for (let x = xStart + 5; x <= xEnd - 5; x += 5) {
    sg.box(x, 3, 2, x + 1, sc(24), 4, P_IRON, 'forged_metal');
    sg.box(x, sc(25), 2, x + 1, sc(27), 4, P_BRONZE_BR, 'forged_metal');
  }
  const midX = Math.round((xStart + xEnd) / 2);
  sg.box(midX - 3, sc(10), 2, midX + 3, sc(15), 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -hingeX * VS, 0, -2.5 * VS);
}

function buildAstrolabeRingBuffers(lodStep) {
  const sg = new VoxelCraftGrid(sc(24), sc(8), sc(24), { voxelSizeMeters: VS });
  const cx = sc(12);
  const cz = sc(12);
  for (let x = 3; x <= sc(22); x++) {
    for (let z = 3; z <= sc(22); z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 8.4 * S && d <= 9.8 * S) {
        sg.set(x, sc(3), z, P_BRONZE_BR(x, sc(3), z), 'forged_metal');
        sg.set(x, sc(4), z, P_BRONZE(x, sc(4), z), 'forged_metal');
      }
    }
  }
  sg.box(cx - 2, sc(2), 2, cx + 2, sc(5), 5, P_BRONZE_BR, 'forged_metal');
  sg.box(cx - 2, sc(2), sc(21), cx + 2, sc(5), sc(23), P_BRONZE_BR, 'forged_metal');
  sg.box(2, sc(2), cz - 2, 5, sc(5), cz + 2, P_BRONZE_BR, 'forged_metal');
  sg.box(sc(21), sc(2), cz - 2, sc(23), sc(5), cz + 2, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -cx * VS, -sc(3.5) * VS, -cz * VS);
}

function buildCompassVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(sc(16), sc(8), sc(6), { voxelSizeMeters: VS });
  const cx = sc(8);
  const cz = sc(3);
  sg.box(cx, 0, cz, cx + 1, sc(5), cz + 1, P_BRONZE, 'forged_metal');
  sg.box(3, sc(3), cz, sc(14), sc(3) + 1, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(sc(12), sc(2), cz, sc(15), sc(4), cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(2, sc(2), cz, 5, sc(5), cz + 1, P_COPPER_PT, 'forged_metal');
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
      position: [toLX(sc(47)), toLY(sc(8)), toLZ(sc(108))],
      pivot: [toLX(sc(47)), toLY(sc(8)), toLZ(sc(108))],
      rotation: [0, 0, 0],
      buffers: buildCharterGateLeafBuffers(lodStep, -1),
    },
    {
      name: 'portal_gate_right',
      isBone: true,
      position: [toLX(sc(81)), toLY(sc(8)), toLZ(sc(108))],
      pivot: [toLX(sc(81)), toLY(sc(8)), toLZ(sc(108))],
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
  // 1. Waterfront Harbor Basalt Apron (y = 0..2 flush at y = 0, exact x/z = 6..197)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_BASALT, 'stone_masonry');
  // Outer white limestone quay border curb
  g.box(OCC_MIN_X, 2, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MIN_Z + 3, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MIN_X, 2, OCC_MAX_Z - 3, OCC_MAX_X, 2, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MIN_X, 2, OCC_MIN_Z, OCC_MIN_X + 3, 2, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');
  g.box(OCC_MAX_X - 3, 2, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_LIME_SH, 'stone_masonry');

  // 2. Four Corner Harbor Tide Reflection Basins (NW, NE, SW, SE) with Bronze Water Spouts
  const cornerBasins = [
    [sc(6), sc(6), sc(32), sc(32), sc(30), sc(30)],
    [sc(95), sc(6), sc(121), sc(32), sc(97), sc(30)],
    [sc(6), sc(95), sc(32), sc(121), sc(30), sc(97)],
    [sc(95), sc(95), sc(121), sc(121), sc(97), sc(97)],
  ];
  for (const [x0, z0, x1, z1, sx, sz] of cornerBasins) {
    g.box(x0, 3, z0, x1, 8, z1, P_LIME_SH, 'stone_masonry');
    g.clearBox(x0 + 3, 3, z0 + 3, x1 - 3, 9, z1 - 3);
    g.box(x0 + 3, 3, z0 + 3, x1 - 3, 3, z1 - 3, P_BASALT_DK, 'stone_masonry');
    // Dry closed-shell basin floor (zero static water voxels)
    // Bronze lion-spout projecting from octagonal plinth corner toward basin
    g.box(sx - 2, 9, sz - 2, sx + 2, 13, sz + 2, P_BRONZE_BR, 'forged_metal');
  }

  // 3. Raised Octagonal Limestone Pavilion Platform (radius 77, y = 3..11) with Inlaid Compass Star & Portal Runes
  const platR = sc(48); // 77
  const platY = sc(7); // 11
  for (let dx = -platR; dx <= platR; dx++) {
    for (let dz = -platR; dz <= platR; dz++) {
      if (!inOctagon(dx, dz, platR)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 3; y <= platY - 1; y++) {
        const isTrim = y >= platY - 2;
        g.set(x, y, z, (isTrim ? P_LIME_LT : P_LIME_SH)(x, y, z), 'stone_masonry');
      }
      // Top floor deck (y = 11) with bronze 8-pointed compass star & glowing portal rune ring
      const d = Math.hypot(dx, dz);
      const onAxis = (Math.abs(dx) <= 2 || Math.abs(dz) <= 2) && d <= 26 * S;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2 && d <= 22 * S;
      const onRing = (d >= 13 * S && d <= 15 * S) || (d >= 26 * S && d <= 27.5 * S);
      const onRune = d >= 10 * S && d <= 12 * S && (Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2);
      if (onRune) {
        g.set(x, platY, z, P_RUNE_CYAN(x, platY, z), 'emissive_rune');
      } else if (onRing || onAxis || onDiag) {
        g.set(x, platY, z, P_BRONZE_BR(x, platY, z), 'forged_metal');
      } else {
        const checker = ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0;
        g.set(x, platY, z, (checker ? P_LIME_LT : P_LIME_WM)(x, platY, z), 'stone_masonry');
      }
    }
  }

  // 4-Way Cardinal Stepped Stone Approach Stairs (9 steps y = 3..11)
  const stairW = sc(18); // 29
  for (let s = 0; s < 9; s++) {
    const yTop = platY - s;
    const off = platR + 1 + s;
    g.box(CX - stairW, 3, CZ + off, CX + stairW, yTop, CZ + off, P_LIME_LT, 'stone_masonry');
    g.box(CX - stairW, 3, CZ - off, CX + stairW, yTop, CZ - off, P_LIME_LT, 'stone_masonry');
    g.box(CX - off, 3, CZ - stairW, CX - off, yTop, CZ + stairW, P_LIME_LT, 'stone_masonry');
    g.box(CX + off, 3, CZ - stairW, CX + off, yTop, CZ + stairW, P_LIME_LT, 'stone_masonry');
  }

  // 4. Eight Massive Stepped Harbor Stone Piers & 4-Way Arched Porticoes (y = 12..77)
  const pOffA = sc(20); // 32
  const pOffB = sc(44); // 70
  const yBase = platY + 1; // 12
  const yTopPier = sc(46); // 74
  const pierCoords = [
    [-pOffA, pOffB], [pOffA, pOffB],
    [-pOffA, -pOffB], [pOffA, -pOffB],
    [-pOffB, -pOffA], [-pOffB, pOffA],
    [pOffB, -pOffA], [pOffB, pOffA],
  ];
  for (const [ox, oz] of pierCoords) {
    const px = CX + ox;
    const pz = CZ + oz;
    g.box(px - 6, yBase, pz - 6, px + 6, yTopPier, pz + 6, P_LIME, 'stone_masonry');
    g.box(px - 8, yBase, pz - 8, px + 8, yBase + 6, pz + 8, P_LIME_LT, 'stone_masonry');
    g.box(px - 8, yTopPier - 3, pz - 8, px + 8, yTopPier + 2, pz + 8, P_LIME_LT, 'stone_masonry');
    g.box(px - 6, yTopPier - 6, pz - 6, px + 6, yTopPier - 4, pz + 6, P_BRONZE_AG, 'forged_metal');
    // Nautical bronze bracket lantern mounted cleanly on outer face of each pier
    const sx = Math.abs(ox) > Math.abs(oz) ? Math.sign(ox) : 0;
    const sz = Math.abs(oz) >= Math.abs(ox) ? Math.sign(oz) : 0;
    const lx = px + sx * 8;
    const lz = pz + sz * 8;
    g.box(lx - 2, sc(25), lz - 2, lx + 2, sc(25) + 1, lz + 2, P_BRONZE_DK, 'forged_metal');
    g.box(lx - 1, sc(26), lz - 1, lx + 1, sc(28), lz + 1, P_GLOW_WARM, 'emissive_glow');
    g.box(lx - 2, sc(29), lz - 2, lx + 2, sc(29) + 1, lz + 2, P_BRONZE_BR, 'forged_metal');
  }

  // Octagonal Upper Ring Entablature on all 4 Cardinal Faces (y = 61..76)
  const entOuterR = sc(47); // 75
  const entInnerR = sc(39); // 62
  const entY0 = sc(38); // 61
  const entY1 = sc(47); // 75
  for (let dx = -entOuterR; dx <= entOuterR; dx++) {
    for (let dz = -entOuterR; dz <= entOuterR; dz++) {
      if (!inOctagon(dx, dz, entOuterR) || inOctagon(dx, dz, entInnerR)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = entY0; y <= entY1; y++) {
        const fn = (y >= entY1 - 2) ? P_LIME_LT : (y === sc(43) || y === sc(43) + 1 ? P_BRONZE : P_LIME);
        g.set(x, y, z, fn(x, y, z), (y === sc(43) || y === sc(43) + 1) ? 'forged_metal' : 'stone_masonry');
      }
      // Low carved stone balustrades on the 4 diagonal bays
      const isDiagBay = Math.abs(dx) > sc(19) && Math.abs(dz) > sc(19);
      if (isDiagBay) {
        for (let y = yBase; y <= sc(16); y++) {
          const fn = y >= sc(16) - 1 ? P_LIME_LT : P_LIME_SH;
          g.set(x, y, z, fn(x, y, z), 'stone_masonry');
        }
      }
    }
  }

  // Painted Wooden Estate Charter Crest Plaques suspended along the 4 diagonal bays
  const crestOff = sc(31); // 50
  const crestConfigs = [
    [-crestOff, -crestOff, P_CREST_R],
    [crestOff, -crestOff, P_CREST_B],
    [-crestOff, crestOff, P_CREST_G],
    [crestOff, crestOff, P_CREST_Y],
  ];
  for (const [cxOff, czOff, crestFn] of crestConfigs) {
    const px = CX + cxOff;
    const pz = CZ + czOff;
    g.box(px - 5, sc(27), pz - 5, px + 5, sc(35), pz + 5, crestFn, 'timber_oak');
    g.box(px - 3, sc(36), pz - 3, px + 3, entY0, pz + 3, P_BRONZE, 'forged_metal');
    g.box(px - 2, sc(30), pz - 2, px + 2, sc(32), pz + 2, P_BRONZE_BR, 'forged_metal');
  }

  // Carve clean 4-way cardinal arched openings
  const openHalf = sc(17); // 27
  const openTop = sc(41); // 66
  g.clearBox(CX - openHalf, yBase, CZ + sc(36), CX + openHalf, openTop, CZ + sc(50));
  g.clearBox(CX - openHalf, yBase, CZ - sc(50), CX + openHalf, openTop, CZ - sc(36));
  g.clearBox(CX - sc(50), yBase, CZ - openHalf, CX - sc(36), openTop, CZ + openHalf);
  g.clearBox(CX + sc(36), yBase, CZ - openHalf, CX + sc(50), openTop, CZ + openHalf);

  // ArchitecturalRelief: 4-way cardinal archRings & steppedPiers flanking each grand portal
  const frontStamp = wallFrame(g, 'front', CZ + entOuterR);
  const rearStamp = wallFrame(g, 'rear', CZ - entOuterR);
  const leftStamp = wallFrame(g, 'left', CX - entOuterR);
  const rightStamp = wallFrame(g, 'right', CX + entOuterR);

  for (const stamp of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    steppedPier(stamp, {
      center: CX - pOffA, base: yBase, spring: entY0, half: 4,
      stone: P_LIME_WM, trim: P_LIME_LT,
    });
    steppedPier(stamp, {
      center: CX + pOffA, base: yBase, spring: entY0, half: 4,
      stone: P_LIME_WM, trim: P_LIME_LT,
    });
    archRing(stamp, {
      center: CX, spring: openTop - 22, radius: 24, thickness: 4, depth: 3,
      stone: P_LIME_LT, joint: P_BASALT_MD, key: P_BRONZE_BR,
    });
  }

  // Gilded bronze archway keystones on all 4 cardinal faces
  g.box(CX - 5, sc(42), CZ + entOuterR - 1, CX + 5, sc(46), CZ + entOuterR + 3, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 5, sc(42), CZ - entOuterR - 3, CX + 5, sc(46), CZ - entOuterR + 1, P_BRONZE_BR, 'forged_metal');
  g.box(CX - entOuterR - 3, sc(42), CZ - 5, CX - entOuterR + 1, sc(46), CZ + 5, P_BRONZE_BR, 'forged_metal');
  g.box(CX + entOuterR - 1, sc(42), CZ - 5, CX + entOuterR + 3, sc(46), CZ + 5, P_BRONZE_BR, 'forged_metal');

  // 5. Lower Flared Blue-Copper Octagonal Skirt Roof (y = 77..92, thick solid watertight shell)
  const skirtY0 = sc(48); // 77
  const skirtSteps = sc(9); // 14
  for (let dy = 0; dy <= skirtSteps; dy++) {
    const outerR = Math.round(sc(52) - dy * 2.1);
    const innerR = Math.max(sc(26), outerR - 8);
    const tileFn = (Math.floor(dy / 2) & 1) === 0 ? P_COPPER : P_COPPER_LT;
    for (let dx = -outerR; dx <= outerR; dx++) {
      for (let dz = -outerR; dz <= outerR; dz++) {
        if (!inOctagon(dx, dz, outerR) || inOctagon(dx, dz, innerR)) continue;
        const onRib = Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
        g.set(CX + dx, skirtY0 + dy, CZ + dz, (onRib ? P_BRONZE : tileFn)(CX + dx, skirtY0 + dy, CZ + dz), onRib ? 'forged_metal' : 'stone_masonry');
      }
    }
  }
  // Solid octagonal rotunda ceiling ring tying skirt roof to clerestory drum
  const ceilY = skirtY0 + skirtSteps - 1; // 90
  for (let dx = -sc(34); dx <= sc(34); dx++) {
    for (let dz = -sc(34); dz <= sc(34); dz++) {
      if (!inOctagon(dx, dz, sc(34)) || inOctagon(dx, dz, sc(24))) continue;
      g.set(CX + dx, ceilY, CZ + dz, P_OAK(CX + dx, ceilY, CZ + dz), 'timber_oak');
      g.set(CX + dx, ceilY + 1, CZ + dz, P_LIME(CX + dx, ceilY + 1, CZ + dz), 'stone_masonry');
    }
  }

  // 6. Octagonal Limestone Clerestory Drum (radius 48, y = 92..118) with 8 Glazed Windows
  const drumY0 = ceilY + 2; // 92
  const drumY1 = sc(74); // 118
  const drumR = sc(30); // 48
  const drumInR = sc(25); // 40
  for (let dx = -drumR; dx <= drumR; dx++) {
    for (let dz = -drumR; dz <= drumR; dz++) {
      if (!inOctagon(dx, dz, drumR) || inOctagon(dx, dz, drumInR)) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = drumY0; y <= drumY1; y++) {
        const fn = (y <= drumY0 + 1 || y >= drumY1 - 2) ? P_LIME_LT : P_LIME;
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Carve 4 cardinal & 4 diagonal clerestory window openings aligned with glassPanes
  const winY0 = sc(60); // 96
  const winY1 = sc(72); // 115
  g.clearBox(CX - sc(8), winY0, CZ + sc(23), CX + sc(8), winY1, CZ + sc(32));
  g.clearBox(CX - sc(8), winY0, CZ - sc(32), CX + sc(8), winY1, CZ - sc(23));
  g.clearBox(CX - sc(32), winY0, CZ - sc(8), CX - sc(23), winY1, CZ + sc(8));
  g.clearBox(CX + sc(23), winY0, CZ - sc(8), CX + sc(32), winY1, CZ + sc(8));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.clearBox(CX + sx * sc(20) - 6, winY0, CZ + sz * sc(20) - 6, CX + sx * sc(20) + 6, winY1, CZ + sz * sc(20) + 6);
  }

  // 7. Upper Ribbed Blue-Copper Pointed Cupola Dome (y = 119..163, 100% solid watertight dome)
  const domeY0 = drumY1 + 1; // 119
  const domeSteps = sc(27); // 43
  for (let dy = 0; dy <= domeSteps; dy++) {
    const t = dy / domeSteps;
    const outerR = Math.max(sc(8), Math.round(sc(32) * Math.pow(1 - t * 0.78, 0.78)));
    const band = Math.floor(dy / 3);
    const tileFn = band % 3 === 0 ? P_COPPER : (band % 3 === 1 ? P_COPPER_LT : P_COPPER_DK);
    for (let dx = -outerR; dx <= outerR; dx++) {
      for (let dz = -outerR; dz <= outerR; dz++) {
        if (!inOctagon(dx, dz, outerR)) continue;
        const onRib = Math.abs(dx) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2;
        g.set(CX + dx, domeY0 + dy, CZ + dz, (onRib ? P_BRONZE_BR : tileFn)(CX + dx, domeY0 + dy, CZ + dz), onRib ? 'forged_metal' : 'stone_masonry');
      }
    }
  }

  // Central suspended portal crystal keystone hanging down from cupola apex to y = 66 (inside astrolabe ring)
  g.box(CX - 1, sc(44), CZ - 1, CX + 1, domeY0 + 10, CZ + 1, P_BRONZE_DK, 'forged_metal');
  g.box(CX - 3, sc(43), CZ - 3, CX + 3, sc(44) + 1, CZ + 3, P_BRONZE_BR, 'forged_metal');
  g.box(CX - 2, sc(39), CZ - 2, CX + 2, sc(42), CZ + 2, P_RUNE_CYAN, 'emissive_rune');
  g.box(CX - 2, sc(38), CZ - 2, CX + 2, sc(38) + 1, CZ + 2, P_OAK_DK, 'timber_oak');

  // 8. Rooftop Starlight Beacon Lantern & Finial Crown (y = 164..183)
  const bY0 = domeY0 + domeSteps + 1; // 163
  g.box(CX - sc(6), bY0, CZ - sc(6), CX + sc(6), bY0 + 2, CZ + sc(6), P_BRONZE, 'forged_metal');
  for (const mx of [-sc(4), sc(4)]) {
    for (const mz of [-sc(4), sc(4)]) {
      g.box(CX + mx - 1, bY0 + 3, CZ + mz - 1, CX + mx + 1, bY0 + 12, CZ + mz + 1, P_BRONZE_BR, 'forged_metal');
    }
  }
  g.box(CX - 3, bY0 + 3, CZ - 3, CX + 3, bY0 + 11, CZ + 3, P_GLOW_WARM, 'emissive_glow');
  g.box(CX - sc(5), bY0 + 12, CZ - sc(5), CX + sc(5), bY0 + 14, CZ + sc(5), P_COPPER_PT, 'stone_masonry');
  g.box(CX - sc(3), bY0 + 15, CZ - sc(3), CX + sc(3), bY0 + 16, CZ + sc(3), P_BRONZE_BR, 'forged_metal');
  g.box(CX - 2, bY0 + 17, CZ - 2, CX + 2, bY0 + 20, CZ + 2, P_BRONZE_BR, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "nw_tide_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1914,
    spillRimY: 0.6,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "nw_tide_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.4688,
          y: 0.6,
          z: -4.4688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: "nw_tide_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.4688,
          y: 0.75,
          z: -5.4125,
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
    id: "ne_tide_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1914,
    spillRimY: 0.6,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "ne_tide_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.4063,
          y: 0.6,
          z: -4.4688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: "ne_tide_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.4063,
          y: 0.75,
          z: -5.4125,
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
    id: "sw_tide_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1914,
    spillRimY: 0.6,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sw_tide_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.4688,
          y: 0.6,
          z: 4.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: "sw_tide_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.4688,
          y: 0.75,
          z: 3.4625,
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
    id: "se_tide_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1914,
    spillRimY: 0.6,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "se_tide_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.4063,
          y: 0.6,
          z: 4.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: "se_tide_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.4063,
          y: 0.75,
          z: 3.4625,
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
    id: "nw_tide_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.4688,
      y: 0.85,
      z: -4.4688,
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
  sculptEstatePortalPavilion(g);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,11.5,12],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.362,0,-2.754],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.754],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":4.9,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.558,"z":-2.264,"hx":2.342,"hz":2.636,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.558,"z":2.656,"hx":2.342,"hz":2.244,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.362,"z":0,"hx":2.538,"hz":4.9,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.558,"z":0,"hx":2.342,"hz":4.9,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8392,0,-2.264],[1.1528,0,-2.264]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.558,0,-0.6824],[2.558,0,1.3096]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8392,4.2,0],[1.1528,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.558,0,-2.264]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.558,0,2.656]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.362,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.558,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.754,"hx":4.9,"hz":2.146,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.656,"z":2.166,"hx":2.244,"hz":2.734,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.264,"z":2.166,"hx":2.636,"hz":2.734,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.754,"hx":4.9,"hz":2.146,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.166,"hx":4.9,"hz":2.734,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.656,0,-1.4664],[-2.656,0,0.5256]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.3096,0,2.166],[0.6824,0,2.166]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.4664],[0,4.2,0.5256]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.754]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.656,0,2.166]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.264,0,2.166]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.754]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.166]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
