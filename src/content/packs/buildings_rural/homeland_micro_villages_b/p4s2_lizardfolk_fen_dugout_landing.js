/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_lizardfolk_fen_dugout_landing.js
 * Phase 4 P4S2 Standalone Architectural Module (Unified Variant B Micro-Voxel Upgrade, VS = 0.0625m):
 * `c7_homeb_lizardfolk_fen_dugout_landing` - 泥泽独木埠 (Lizardfolk Fen Dugout Boathouse).
 *
 * Architectural craft:
 *  1. Ground-flush dark fen riverbed (`y = 0`, `groundOffsetY = 0`) with a recessed
 *     dry-cavity dugout mooring slip on the East side (ZERO baked water_surface voxels;
 *     marsh water surface is declared strictly via static top-level `waterLayout` v2).
 *  2. West moss-stone quay plinth & stilt timber pierhead jetty (`detached_cells = 0`),
 *     with marsh reed clumps, bone-tipped fish spears, oar racks, and a carved cypress
 *     dugout canoe moored inside the slip (`moored_dugout_canoe` kinetic child).
 *  3. Front `+Z` lashed-bamboo & mud-plaster boathouse cabin with 4 complete facades
 *     dressed with ArchitecturalRelief stepped piers and carved arch rings,
 *     teal-tinted marsh windows (`glassPanes`), overhanging reed-thatch hipped roof with
 *     carved serpent-head ridge finials, reed-cloth curtains (`clothParts`), pierhead
 *     totem brazier & anti-fog oil lanterns (`emissive_glow` + `emissive_rune`), and
 *     4 local-space `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_lizardfolk_fen_dugout_landing';

const VS = 0.0625;
const S = 1.6;
const s = (v) => Math.round(v * S);

const DIM_X = 208;
const DIM_Y = 124;
const DIM_Z = 168;

// Exact occupied bounds: x = 6..197 (12.00m), z = 6..158 (9.5625m)
const OCC_X0 = s(4);   // 6
const OCC_X1 = s(123); // 197
const OCC_Z0 = s(4);   // 6
const OCC_Z1 = s(99);  // 158

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 102.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 82.5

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
const P_FEN_MUD = paint('ashlar', 0x333e3b);
const P_QUAY_DK = paint('ashlar', 0x3d4a47);
const P_QUAY_MOSS = paint('ashlar', 0x456954);
const P_QUAY_LT = paint('ashlar', 0x5c6e65);
const P_QUAY_TRIM = paint('ashlar', 0x6f8278);
const P_CYPRESS_DK = paint('timber', 0x473a2b);
const P_CYPRESS_MID = paint('timber', 0x6b573e);
const P_DECK_PLANK = paint('timber', 0x826f52);
const P_BAMBOO_LT = paint('timber', 0x9c8861);
const P_CANOE_WOOD = paint('timber', 0x7d5334);
const P_MUD_PLASTER = paint('plaster', 0x948466);
const P_MUD_SHADE = paint('plaster', 0x7a6c52);
const P_MUD_TRIM = paint('plaster', 0xa89878);
const P_THATCH_MAIN = paint('thatch', 0x6b6043);
const P_THATCH_DK = paint('thatch', 0x544b34);
const P_THATCH_MOSS = paint('thatch', 0x516645);
const P_REED_GREEN = paint('silk', 0x428059);
const P_REED_DK = paint('silk', 0x2b573c);
const P_TEAL_TRIM = paint('silk', 0x3c7369);
const P_BONE_LIGHT = paint('ashlar', 0xd6ccb4);
const P_IRON_DK = paint('metal', 0x2d3633);
const P_BRONZE = paint('metal', 0xb38a42);
const P_OIL_GLOW = paint('metal', 0xd8f274);
const P_SPIRIT_RUNE = paint('metal', 0x4ef0d4);

export const spec = Object.freeze({
  id: entryId,
  name: '泥泽独木埠',
  nameEn: 'Lizardfolk Fen Dugout Boathouse',
  lore: '探入芦苇水道的桩基木栈船埠屋，东侧干腔泊船水道系着整棵沼杉掏空的尖头独木舟，栈头立着防雾油灯与图腾火盆。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'lizardfolk_dugout_landing',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['homeland', 'lizardfolk', 'marsh', 'boathouse', 'dugout_dock']),
});

export const facadePlan = Object.freeze({
  a: s(14),
  b: s(68),
  c: s(14),
  d: s(64),
  mid: s(41),
  grade: s(14),
  plate: s(42),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([2.8]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(s(41)),
    y: toLocalY(s(14)),
    z: toLocalZ(s(64)),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fen_boathouse_keeper_cabin',
      name: '泥泽船埠值守木屋',
      story: 1,
      floorY: toLocalY(s(14)),
      ceilingY: toLocalY(s(42)),
      bounds: Object.freeze({ minX: -4.7, maxX: 0.2, minZ: -3.5, maxZ: 1.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: recessed dry fen mooring slip, ZERO baked water voxels) ----


// ---- Glass Panes (4 teal-tinted marsh boathouse windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(s(23)), toLocalY(s(27)), toLocalZ(s(64.5))]), size: Object.freeze([1.1, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(58)), toLocalY(s(27)), toLocalZ(s(64.5))]), size: Object.freeze([1.1, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(14.5)), toLocalY(s(27)), toLocalZ(s(39))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(67.5)), toLocalY(s(27)), toLocalZ(s(39))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x88d4c4, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 reed-cloth rain curtains & marsh-teal pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(s(26)), toLocalY(s(39)), toLocalZ(s(72.5))]), size: Object.freeze([0.75, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b695e, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(56)), toLocalY(s(39)), toLocalZ(s(72.5))]), size: Object.freeze([0.75, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xd1c9ad, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(74)), toLocalY(s(39)), toLocalZ(s(75.5))]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b695e, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(s(114)), toLocalY(s(39)), toLocalZ(s(75.5))]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xd1c9ad, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'moored_dugout_canoe',
    node: 'moored_dugout_canoe',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(s(94)), toLocalY(s(10)), toLocalZ(s(58))]),
    position: Object.freeze([toLocalX(s(94)), toLocalY(s(10)), toLocalZ(s(58))]),
    rangeRad: 0.07,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'jetty_fog_lantern',
    node: 'jetty_fog_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(s(94)), toLocalY(s(41)), toLocalZ(s(74))]),
    position: Object.freeze([toLocalX(s(94)), toLocalY(s(41)), toLocalZ(s(74))]),
    rangeRad: 0.16,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'boathouse_door_leaf',
    node: 'boathouse_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(s(32)), toLocalY(s(15)), toLocalZ(s(63))]),
    position: Object.freeze([toLocalX(s(32)), toLocalY(s(15)), toLocalZ(s(63))]),
    rangeRad: 1.45,
    speed: 1.25,
  }),
  Object.freeze({
    id: 'marsh_bone_chime',
    node: 'marsh_bone_chime',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(s(56)), toLocalY(s(41)), toLocalZ(s(73))]),
    position: Object.freeze([toLocalX(s(56)), toLocalY(s(41)), toLocalZ(s(73))]),
    rangeRad: 0.65,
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
    makeSocket('sock_boathouse_door', toLocalX(s(41)), toLocalY(s(14)), toLocalZ(s(71)), toLocalX(s(41)), toLocalY(s(14)), toLocalZ(s(64)), toLocalX(s(41)), toLocalY(s(14)), toLocalZ(s(56)), 'boathouse_door_leaf'),
    makeSocket('sock_dugout_mooring', toLocalX(s(72)), toLocalY(s(14)), toLocalZ(s(58)), toLocalX(s(75)), toLocalY(s(14)), toLocalZ(s(58)), toLocalX(s(69)), toLocalY(s(14)), toLocalZ(s(64)), 'moored_dugout_canoe'),
    makeSocket('sock_jetty_bench', toLocalX(s(58)), toLocalY(s(14)), toLocalZ(s(76)), toLocalX(s(58)), toLocalY(s(14)), toLocalZ(s(73)), toLocalX(s(58)), toLocalY(s(14)), toLocalZ(s(80))),
    makeSocket('sock_fen_channel', toLocalX(s(72)), toLocalY(s(14)), toLocalZ(s(82)), toLocalX(s(75)), toLocalY(s(14)), toLocalZ(s(82)), toLocalX(s(68)), toLocalY(s(14)), toLocalZ(s(86))),
    makeSocket('sock_pierhead_brazier', toLocalX(s(70)), toLocalY(s(14)), toLocalZ(s(86)), toLocalX(s(73)), toLocalY(s(14)), toLocalZ(s(89)), toLocalX(s(66)), toLocalY(s(14)), toLocalZ(s(84))),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_boathouse_door',
      kind: 'door',
      socket: 'sock_boathouse_door',
      node: 'boathouse_door_leaf',
      at: Object.freeze([toLocalX(s(41)), toLocalY(s(24)), toLocalZ(s(63))]),
    }),
    Object.freeze({
      id: 'port_dugout_canoe_moor',
      kind: 'control',
      socket: 'sock_dugout_mooring',
      node: 'moored_dugout_canoe',
      at: Object.freeze([toLocalX(s(94)), toLocalY(s(12)), toLocalZ(s(58))]),
    }),
    Object.freeze({
      id: 'port_jetty_angler_seat',
      kind: 'seat',
      socket: 'sock_jetty_bench',
      at: Object.freeze([toLocalX(s(58)), toLocalY(s(18)), toLocalZ(s(72))]),
    }),
    Object.freeze({
      id: 'port_fen_mooring_water',
      kind: 'water',
      socket: 'sock_fen_channel',
      at: Object.freeze([toLocalX(s(94)), toLocalY(s(10)), toLocalZ(s(82))]),
    }),
    Object.freeze({
      id: 'port_pierhead_beacon',
      kind: 'light',
      socket: 'sock_pierhead_brazier',
      at: Object.freeze([toLocalX(s(73)), toLocalY(s(24)), toLocalZ(s(90))]),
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

function buildDugoutCanoeBuffers(lodStep) {
  // Carved pointed-prow marsh-cypress dugout canoe (1.375m wide x 4.375m long at VS = 0.0625)
  const sg = new VoxelCraftGrid(22, 12, 70, { voxelSizeMeters: VS });
  for (let z = 0; z < 70; z += 1) {
    const t = Math.abs(z - 34.5) / 35.0;
    const halfW = Math.max(1, Math.round(9.5 * Math.pow(1 - t * t, 0.7)));
    const x0 = 11 - halfW;
    const x1 = 10 + halfW;
    sg.box(x0, 0, z, x1, 5, z, P_CANOE_WOOD, 'wood_planks');
    if (z > 8 && z < 61 && halfW >= 4) {
      sg.clearBox(x0 + 3, 3, z, x1 - 3, 5, z);
    }
    if (z <= 7 || z >= 62) {
      sg.box(9, 6, z, 12, 8, z, P_CYPRESS_DK, 'wood_planks');
    }
  }
  // Cross-thwart seats & resting wooden paddle
  sg.box(5, 5, 22, 16, 5, 25, P_DECK_PLANK, 'wood_planks');
  sg.box(5, 5, 43, 16, 5, 46, P_DECK_PLANK, 'wood_planks');
  sg.box(13, 6, 24, 14, 6, 49, P_BONE_LIGHT, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildFogLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(3, 10, 3, 6, 13, 6, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_OIL_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 0, 3, 6, 0, 6, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildBoathouseDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 34, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 17, 33, 2, P_CYPRESS_DK, 'wood_planks');
  sg.box(2, 3, 0, 15, 30, 2, P_CYPRESS_MID, 'wood_planks');
  sg.box(0, 8, 0, 17, 10, 2, P_TEAL_TRIM, 'wood_planks');
  sg.box(0, 22, 0, 17, 24, 2, P_TEAL_TRIM, 'wood_planks');
  sg.box(13, 14, 2, 15, 18, 2, P_BONE_LIGHT, 'stone_masonry');
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBoneChimeBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  sg.box(4, 13, 4, 5, 15, 5, P_CYPRESS_DK, 'wood_planks');
  sg.box(2, 11, 2, 7, 12, 7, P_TEAL_TRIM, 'wood_planks');
  sg.box(2, 3, 2, 2, 10, 2, P_BONE_LIGHT, 'stone_masonry');
  sg.box(7, 4, 2, 7, 10, 2, P_BONE_LIGHT, 'stone_masonry');
  sg.box(2, 4, 7, 2, 10, 7, P_BONE_LIGHT, 'stone_masonry');
  sg.box(7, 3, 7, 7, 10, 7, P_BONE_LIGHT, 'stone_masonry');
  sg.box(3, 0, 3, 6, 3, 6, P_SPIRIT_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pCanoe = [toLocalX(s(94)), toLocalY(s(10)), toLocalZ(s(58))];
  const pLantern = [toLocalX(s(94)), toLocalY(s(41)), toLocalZ(s(74))];
  const pDoor = [toLocalX(s(32)), toLocalY(s(15)), toLocalZ(s(63))];
  const pChime = [toLocalX(s(56)), toLocalY(s(41)), toLocalZ(s(73))];

  handle.object3D.children.push(
    {
      name: 'moored_dugout_canoe',
      isBone: true,
      position: pCanoe,
      pivot: pCanoe,
      rotation: [0, 0, 0],
      buffers: buildDugoutCanoeBuffers(lodStep),
      children: [],
    },
    {
      name: 'jetty_fog_lantern',
      isBone: true,
      position: pLantern,
      pivot: pLantern,
      rotation: [0, 0, 0],
      buffers: buildFogLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'boathouse_door_leaf',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildBoathouseDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'marsh_bone_chime',
      isBone: true,
      position: pChime,
      pivot: pChime,
      rotation: [0, 0, 0],
      buffers: buildBoneChimeBuffers(lodStep),
      children: [],
    },
  );
}

function drawLine6Connected(g, x0, y0, z0, x1, y1, z1, colorFn, mat, thickness = 1) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const dz = Math.abs(z1 - z0);
  const steps = Math.max(dx, dy, dz, 1) * 2;
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  const stamp = (cx, cy, cz) => {
    if (thickness <= 1) {
      g.box(cx, cy, cz, cx, cy, cz, colorFn, mat);
    } else {
      g.box(cx, cy, cz, cx + thickness - 1, cy + thickness - 1, cz + thickness - 1, colorFn, mat);
    }
  };
  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    while (px !== nx) { px += Math.sign(nx - px); stamp(px, py, pz); }
    while (py !== ny) { py += Math.sign(ny - py); stamp(px, py, pz); }
    while (pz !== nz) { pz += Math.sign(nz - pz); stamp(px, py, pz); }
  }
}

function sculptLizardfolkFenDugoutLanding(g) {
  const DECK_Y = s(14);   // 22
  const PLATE_Y = s(42);  // 67
  const CAB_X0 = s(14);   // 22
  const CAB_X1 = s(68);   // 109
  const CAB_Z0 = s(14);   // 22
  const CAB_Z1 = s(64);   // 102

  // 1. Ground-flush Dark Fen Riverbed (y = 0..2, ZERO baked water_surface voxels!)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_FEN_MUD, 'stone_masonry');

  // 2. West Moss-Stone Quay Embankment & North/East Slip Retaining Walls (y = 3..DECK_Y-1)
  g.box(OCC_X0, 3, OCC_Z0, s(74), s(12), s(76), P_QUAY_DK, 'stone_masonry');
  g.box(OCC_X0, s(10), OCC_Z0, s(74), DECK_Y - 1, s(76), P_QUAY_MOSS, 'stone_masonry');
  // North bank retaining wall behind East mooring slip
  g.box(s(75), 3, OCC_Z0, OCC_X1, DECK_Y - 1, s(21), P_QUAY_DK, 'stone_masonry');
  g.box(s(75), s(11), OCC_Z0, OCC_X1, DECK_Y - 1, s(21), P_QUAY_MOSS, 'stone_masonry');
  // East narrow bank edge beside mooring slip
  g.box(s(116), 3, s(22), OCC_X1, DECK_Y - 1, OCC_Z1, P_QUAY_DK, 'stone_masonry');
  g.box(s(116), s(11), s(22), OCC_X1, DECK_Y - 1, OCC_Z1, P_QUAY_MOSS, 'stone_masonry');

  // West-front stepped stone landing stairs descending to shore
  for (let st = 0; st < 8; st += 1) {
    const sy = Math.max(3, DECK_Y - Math.round(st * 2.4));
    const sz0 = s(77) + st * 3;
    g.box(s(18), 3, sz0, s(48), sy, sz0 + 2, (st % 2 === 0) ? P_QUAY_LT : P_QUAY_DK, 'stone_masonry');
  }

  // 3. Stilt Timber Jetty Decking & Deep Cypress Pilings around East Mooring Slip (y = DECK_Y-1..DECK_Y)
  for (let z = s(8); z <= s(76); z += 1) {
    g.box(s(8), DECK_Y - 1, z, s(76), DECK_Y, z, (z % 4 === 0) ? P_CYPRESS_MID : P_DECK_PLANK, 'wood_planks');
  }
  // West-side mooring pier extending along +Z
  for (let z = s(77); z <= s(94); z += 1) {
    g.box(s(66), DECK_Y - 1, z, s(76), DECK_Y, z, (z % 4 === 0) ? P_CYPRESS_MID : P_DECK_PLANK, 'wood_planks');
  }
  // East finger-pier & North slip walkway
  g.box(s(75), DECK_Y - 1, s(14), s(119), DECK_Y, s(22), P_DECK_PLANK, 'wood_planks');
  g.box(s(112), DECK_Y - 1, s(22), s(119), DECK_Y, s(94), P_DECK_PLANK, 'wood_planks');
  // Trim curb along mooring slip edge
  g.box(s(75), DECK_Y, s(22), s(76), DECK_Y + 1, s(94), P_BAMBOO_LT, 'wood_planks');
  g.box(s(112), DECK_Y, s(22), s(113), DECK_Y + 1, s(94), P_BAMBOO_LT, 'wood_planks');

  // Heavy Cypress Stilt Pilings grounded to y = 0 along both sides of the mooring slip
  for (const oldPz of [22, 40, 58, 76, 92]) {
    const pz = s(oldPz);
    g.box(s(73), 0, pz - 2, s(75) + 1, s(19), pz + 2, P_CYPRESS_DK, 'wood_planks');
    g.box(s(113), 0, pz - 2, s(115) + 1, s(19), pz + 2, P_CYPRESS_DK, 'wood_planks');
  }
  // Extra support pilings under West pierhead
  g.box(s(66), 0, s(82), s(68) + 1, DECK_Y, s(84) + 1, P_CYPRESS_DK, 'wood_planks');
  g.box(s(66), 0, s(91), s(68) + 1, DECK_Y, s(93) + 1, P_CYPRESS_DK, 'wood_planks');

  // Pierhead Totem Brazier Pillar at West jetty tip
  g.box(s(70), DECK_Y + 1, s(88), s(75), s(22), s(93), P_QUAY_LT, 'stone_masonry');
  g.box(s(72), s(17), s(92), s(73) + 1, s(18) + 1, s(93) + 1, P_SPIRIT_RUNE, 'emissive_rune');
  g.box(s(70), s(23), s(88), s(75), s(24) + 1, s(93), P_IRON_DK, 'forged_metal');
  g.box(s(72), s(24), s(90), s(73) + 1, s(26) + 1, s(91) + 1, P_OIL_GLOW, 'emissive_glow');

  // East Pierhead Navigation Oil-Lamp Post
  g.box(s(114), DECK_Y + 1, s(90), s(116), s(33), s(92), P_CYPRESS_DK, 'wood_planks');
  g.box(s(113), s(30), s(89), s(117), s(30) + 1, s(93), P_BRONZE, 'forged_metal');
  g.box(s(114), s(28), s(90), s(115) + 1, s(29) + 1, s(91) + 1, P_OIL_GLOW, 'emissive_glow');
  g.box(s(113), s(27), s(89), s(117), s(27) + 1, s(93), P_BRONZE, 'forged_metal');

  // Marsh Reed & Cattail Clumps growing along wet quay edges
  for (const [rx, rz, rh] of [[8, 80, 12], [11, 88, 10], [54, 86, 11], [119, 32, 13], [120, 52, 11], [119, 72, 14], [120, 88, 10]]) {
    g.box(s(rx), 3, s(rz), s(rx) + 2, 3 + s(rh), s(rz) + 2, P_REED_GREEN, 'wood_planks');
    g.box(s(rx) + 2, 3, s(rz) + 2, s(rx) + 3, 3 + s(rh - 3), s(rz) + 3, P_REED_DK, 'wood_planks');
  }

  // 4. Keeper Gear Cabin (x = 22..109, z = 22..102, y = 23..67)
  g.box(CAB_X0, DECK_Y + 1, CAB_Z0, CAB_X1, PLATE_Y, CAB_Z1, P_MUD_PLASTER, 'plaster_wall');
  g.clearBox(CAB_X0 + 4, DECK_Y + 1, CAB_Z0 + 4, CAB_X1 - 4, PLATE_Y - 2, CAB_Z1 - 4);
  // Lower weathered cypress plank dado & bamboo vertical corner/rib posts
  const dadoTop = s(21);
  g.box(CAB_X0, DECK_Y + 1, CAB_Z0, CAB_X1, dadoTop, CAB_Z0 + 3, P_CYPRESS_MID, 'wood_planks');
  g.box(CAB_X0, DECK_Y + 1, CAB_Z1 - 3, CAB_X1, dadoTop, CAB_Z1, P_CYPRESS_MID, 'wood_planks');
  g.box(CAB_X0, DECK_Y + 1, CAB_Z0, CAB_X0 + 3, dadoTop, CAB_Z1, P_CYPRESS_MID, 'wood_planks');
  g.box(CAB_X1 - 3, DECK_Y + 1, CAB_Z0, CAB_X1, dadoTop, CAB_Z1, P_CYPRESS_MID, 'wood_planks');
  for (const oldTx of [14, 30, 50, 66]) {
    const tx = s(oldTx);
    g.box(tx, DECK_Y + 1, CAB_Z1 - 3, tx + 3, PLATE_Y, CAB_Z1, P_CYPRESS_DK, 'wood_planks');
    g.box(tx, DECK_Y + 1, CAB_Z0, tx + 3, PLATE_Y, CAB_Z0 + 3, P_CYPRESS_DK, 'wood_planks');
  }
  for (const oldTz of [14, 38, 62]) {
    const tz = s(oldTz);
    g.box(CAB_X0, DECK_Y + 1, tz, CAB_X0 + 3, PLATE_Y, tz + 3, P_CYPRESS_DK, 'wood_planks');
    g.box(CAB_X1 - 3, DECK_Y + 1, tz, CAB_X1, PLATE_Y, tz + 3, P_CYPRESS_DK, 'wood_planks');
  }

  // ArchitecturalRelief: stepped piers & carved arch rings across all 4 cabin facades
  const frontFrame = wallFrame(g, 'front', CAB_Z1);
  for (const pu of [CAB_X0 + 3, s(30) + 1, s(50) + 1, CAB_X1 - 3]) {
    steppedPier(frontFrame, { center: pu, base: DECK_Y + 1, spring: PLATE_Y - 2, half: 2, stone: P_CYPRESS_DK, trim: P_BAMBOO_LT });
  }
  archRing(frontFrame, { center: s(41), spring: s(33), radius: 13, thickness: 3, depth: 2, stone: P_MUD_TRIM, joint: P_CYPRESS_DK, key: P_BONE_LIGHT });

  const rearFrame = wallFrame(g, 'rear', CAB_Z0);
  for (const pu of [CAB_X0 + 3, s(30) + 1, s(50) + 1, CAB_X1 - 3]) {
    steppedPier(rearFrame, { center: pu, base: DECK_Y + 1, spring: PLATE_Y - 2, half: 2, stone: P_CYPRESS_DK, trim: P_BAMBOO_LT });
  }
  archRing(rearFrame, { center: s(41), spring: s(28), radius: 12, thickness: 2, depth: 2, stone: P_MUD_TRIM, joint: P_CYPRESS_DK, key: P_BONE_LIGHT });

  const leftFrame = wallFrame(g, 'left', CAB_X0);
  for (const pu of [CAB_Z0 + 3, s(30), s(48), CAB_Z1 - 3]) {
    steppedPier(leftFrame, { center: pu, base: DECK_Y + 1, spring: PLATE_Y - 2, half: 2, stone: P_CYPRESS_DK, trim: P_BAMBOO_LT });
  }
  archRing(leftFrame, { center: s(39), spring: s(28), radius: 10, thickness: 2, depth: 2, stone: P_MUD_TRIM, joint: P_CYPRESS_DK, key: P_BONE_LIGHT });

  const rightFrame = wallFrame(g, 'right', CAB_X1);
  for (const pu of [CAB_Z0 + 3, s(30), s(48), CAB_Z1 - 3]) {
    steppedPier(rightFrame, { center: pu, base: DECK_Y + 1, spring: PLATE_Y - 2, half: 2, stone: P_CYPRESS_DK, trim: P_BAMBOO_LT });
  }
  archRing(rightFrame, { center: s(39), spring: s(28), radius: 10, thickness: 2, depth: 2, stone: P_MUD_TRIM, joint: P_CYPRESS_DK, key: P_BONE_LIGHT });

  // Front +Z Cabin Doorway (clear opening x = 51..78, y = 23..58, z = 99..104)
  g.clearBox(s(32), DECK_Y + 1, CAB_Z1 - 3, s(49), s(36), CAB_Z1 + 3);
  g.box(s(31), s(37), CAB_Z1 - 3, s(50), s(39), CAB_Z1 + 2, P_CYPRESS_DK, 'wood_planks');
  // Carved turquoise marsh-spirit rune plaque over front door (emissive_rune)
  g.box(s(39), s(38), CAB_Z1, s(42) + 1, s(41), CAB_Z1 + 2, P_TEAL_TRIM, 'wood_planks');
  g.box(s(40), s(39), CAB_Z1, s(41) + 1, s(40) + 1, CAB_Z1 + 2, P_SPIRIT_RUNE, 'emissive_rune');

  // Four Facade Slit/Latticed Marsh Windows
  for (const [wx0, wx1] of [[19, 27], [54, 62]]) {
    g.clearBox(s(wx0), s(23), CAB_Z1 - 3, s(wx1), s(31), CAB_Z1 + 2);
    const wmx = Math.floor((s(wx0) + s(wx1)) / 2);
    g.box(wmx, s(23), CAB_Z1 - 1, wmx + 1, s(31), CAB_Z1 - 1, P_CYPRESS_DK, 'wood_planks');
    g.box(s(wx0) - 1, s(22), CAB_Z1 - 1, s(wx1) + 1, s(22), CAB_Z1 + 2, P_BAMBOO_LT, 'wood_planks');
  }
  g.clearBox(CAB_X0 - 2, s(23), s(33), CAB_X0 + 3, s(31), s(45));
  g.box(CAB_X0 + 1, s(23), s(39), CAB_X0 + 1, s(31), s(39) + 1, P_CYPRESS_DK, 'wood_planks');
  g.clearBox(CAB_X1 - 3, s(23), s(33), CAB_X1 + 2, s(31), s(45));
  g.box(CAB_X1 - 1, s(23), s(39), CAB_X1 - 1, s(31), s(39) + 1, P_CYPRESS_DK, 'wood_planks');
  g.clearBox(s(33), s(23), CAB_Z0 - 2, s(49), s(31), CAB_Z0 + 3);
  g.box(s(41), s(23), CAB_Z0 + 1, s(41) + 1, s(31), CAB_Z0 + 1, P_CYPRESS_DK, 'wood_planks');

  // Interior Stone Warming Hearth, Flue & Rattan Gear Baskets
  g.box(s(19), DECK_Y + 1, s(19), s(28), s(25), s(27), P_QUAY_DK, 'stone_masonry');
  g.clearBox(s(22), s(17), s(24), s(25), s(22), s(27));
  g.box(s(23), s(17), s(24), s(24) + 1, s(18) + 1, s(25) + 1, P_OIL_GLOW, 'emissive_glow');
  g.box(s(21), s(25), s(20), s(26), s(65), s(25), P_MUD_SHADE, 'stone_masonry');
  g.box(s(20), s(64), s(19), s(27), s(65), s(26), P_QUAY_TRIM, 'stone_masonry');
  // Interior wooden oar rack & baskets on East wall
  g.box(s(58), DECK_Y + 1, s(20), s(63), s(22), s(25), P_THATCH_MAIN, 'wood_planks');
  g.box(s(58), DECK_Y + 1, s(48), s(63), s(21), s(53), P_THATCH_DK, 'wood_planks');

  // Front Deck Angler Bench & Lean-To Bone Fish Spears
  g.box(s(52), s(17), s(71), s(64), s(18), s(74), P_DECK_PLANK, 'wood_planks');
  g.box(s(53), DECK_Y + 1, s(72), s(54) + 1, s(16), s(73) + 1, P_CYPRESS_DK, 'wood_planks');
  g.box(s(62), DECK_Y + 1, s(72), s(63) + 1, s(16), s(73) + 1, P_CYPRESS_DK, 'wood_planks');
  drawLine6Connected(g, s(69), DECK_Y + 1, s(67), s(73), s(32), s(64), P_CYPRESS_MID, 'wood_planks', 2);
  g.box(s(73), s(32), s(64), s(74) + 1, s(34), s(64) + 1, P_BONE_LIGHT, 'stone_masonry');

  // 5. East Open Boathouse Canopy Posts & Beams over Mooring Slip
  for (const oldPz of [20, 46, 73]) {
    const pz = s(oldPz);
    g.box(s(73), DECK_Y + 1, pz - 2, s(75) + 1, PLATE_Y, pz + 2, P_CYPRESS_DK, 'wood_planks');
    g.box(s(113), DECK_Y + 1, pz - 2, s(115) + 1, PLATE_Y, pz + 2, P_CYPRESS_DK, 'wood_planks');
    // Overhead tie beam spanning across the mooring slip
    g.box(s(73), PLATE_Y - 3, pz - 2, s(115) + 1, PLATE_Y, pz + 2, P_CYPRESS_DK, 'wood_planks');
    // Diagonal knee braces
    drawLine6Connected(g, s(75), s(33), pz, s(82), PLATE_Y - 3, pz, P_CYPRESS_MID, 'wood_planks', 2);
    drawLine6Connected(g, s(113), s(33), pz, s(106), PLATE_Y - 3, pz, P_CYPRESS_MID, 'wood_planks', 2);
  }
  // Front cabin porch posts at z = s(73)
  for (const oldPx of [16, 32, 50]) {
    const px = s(oldPx);
    g.box(px - 2, DECK_Y + 1, s(72), px + 2, PLATE_Y, s(74), P_CYPRESS_DK, 'wood_planks');
  }
  g.box(s(14), PLATE_Y - 3, s(72), s(117), PLATE_Y, s(74), P_CYPRESS_DK, 'wood_planks');

  // 6. Heavy Layered Reed-Thatch Hipped Roof (y = PLATE_Y..PLATE_Y+36)
  const layers = s(22); // 35
  for (let i = 0; i <= layers; i += 1) {
    const ry = PLATE_Y + i;
    const x0 = s(10) + i;
    const x1 = s(121) - i;
    const z0 = s(10) + Math.round(i * 1.45);
    const z1 = s(78) - Math.round(i * 1.45);
    if (x0 <= x1 && z0 <= z1) {
      const col = (i % 5 === 0) ? P_THATCH_MOSS : ((i % 2 === 0) ? P_THATCH_MAIN : P_THATCH_DK);
      g.box(x0, ry, z0, x1, ry, z1, col, 'roof_tile');
      if (i >= 3 && i <= layers - 4 && x0 + 5 < x1 - 5 && z0 + 5 < z1 - 5) {
        g.clearBox(x0 + 5, ry, z0 + 5, x1 - 5, ry, z1 - 5);
      }
    }
  }
  // Keep chimney intact through roof
  g.box(s(21), s(40), s(20), s(26), s(65), s(25), P_MUD_SHADE, 'stone_masonry');
  g.box(s(20), s(64), s(19), s(27), s(65), s(26), P_QUAY_TRIM, 'stone_masonry');

  // Heavy Timber Ridge Pole & Carved Serpent-Head Ridge Finials
  const ridgeY = PLATE_Y + layers;
  g.box(s(30), ridgeY, s(43), s(101), ridgeY + 3, s(45), P_CYPRESS_DK, 'wood_planks');
  for (const [oldFx, dir] of [[30, -1], [101, 1]]) {
    const fx = s(oldFx);
    drawLine6Connected(g, fx, ridgeY + 1, s(44), fx + dir * s(7), ridgeY + s(7), s(44), P_TEAL_TRIM, 'wood_planks', 3);
    g.box(fx + dir * s(7), ridgeY + s(6), s(43), fx + dir * s(8), ridgeY + s(7) + 1, s(45), P_BONE_LIGHT, 'stone_masonry');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "fen_dugout_mooring_slip",
    closedShell: true,
    initialMass: 0,
    capacityL: 33380,
    spillRimY: 1.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "fen_dugout_mooring_slip_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.094,
          y: 1.375,
          z: 0.8435,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.4752,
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
  sculptLizardfolkFenDugoutLanding(g);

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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,7.25,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.8,"hz":3.85,"floorY":0,"ceiling":6.1625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
