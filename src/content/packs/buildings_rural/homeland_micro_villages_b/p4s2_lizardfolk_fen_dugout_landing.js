/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_lizardfolk_fen_dugout_landing.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_homeb_lizardfolk_fen_dugout_landing` - 泥泽独木埠 (Lizardfolk Fen Dugout Boathouse).
 *
 * Architectural craft:
 *  1. Ground-flush dark fen riverbed (`y = 0`, `groundOffsetY = 0`) with a recessed
 *     dry-cavity dugout mooring slip on the East side (ZERO baked water_surface voxels;
 *     marsh water surface is declared strictly via static top-level `waterLayout` v2).
 *  2. West moss-stone quay plinth & stilt timber pierhead jetty (`detached_cells = 0`),
 *     with marsh reed clumps, bone-tipped fish spears, oar racks, and a carved cypress
 *     dugout canoe moored inside the slip (`moored_dugout_canoe` kinetic child).
 *  3. Front `+Z` lashed-bamboo & mud-plaster boathouse cabin with 4 complete facades,
 *     teal-tinted marsh windows (`glassPanes`), overhanging reed-thatch hipped roof with
 *     carved serpent-head ridge finials, reed-cloth curtains (`clothParts`), pierhead
 *     totem brazier & anti-fog oil lanterns (`emissive_glow` + `emissive_rune`), and
 *     4 local-space `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_lizardfolk_fen_dugout_landing';

const VS = 0.1;
const DIM_X = 128;
const DIM_Y = 74;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..123 (12.0m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 123;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 64.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 64;
const CZ = 52;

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
const P_CYPRESS_DK = paint('timber', 0x473a2b);
const P_CYPRESS_MID = paint('timber', 0x6b573e);
const P_DECK_PLANK = paint('timber', 0x826f52);
const P_CANOE_WOOD = paint('timber', 0x7d5334);
const P_MUD_PLASTER = paint('plaster', 0x948466);
const P_MUD_SHADE = paint('plaster', 0x7a6c52);
const P_THATCH_MAIN = paint('tile', 0x6b6043);
const P_THATCH_DK = paint('tile', 0x544b34);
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
  a: 14,
  b: 68,
  c: 14,
  d: 64,
  mid: 41,
  grade: 14,
  plate: 42,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([2.8]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(41),
    y: 1.4,
    z: toLocalZ(64),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fen_boathouse_keeper_cabin',
      name: '泥泽船埠值守木屋',
      story: 1,
      floorY: 1.4,
      ceilingY: 4.2,
      bounds: Object.freeze({ minX: -4.7, maxX: 0.2, minZ: -3.5, maxZ: 1.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: recessed dry fen mooring slip, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'fen_dugout_mooring_slip',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(76), toLocalZ(22)]),
        Object.freeze([toLocalX(113), toLocalZ(22)]),
        Object.freeze([toLocalX(113), toLocalZ(98)]),
        Object.freeze([toLocalX(76), toLocalZ(98)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(10),
      rimY: toLocalY(14),
      waveM: 0.03,
    }),
  ]),
  flows: Object.freeze([]),
});

// ---- Glass Panes (4 teal-tinted marsh boathouse windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(23), toLocalY(27), toLocalZ(64.5)]), size: Object.freeze([1.1, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(27), toLocalZ(64.5)]), size: Object.freeze([1.1, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(14.5), toLocalY(27), toLocalZ(39)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x88d4c4, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(67.5), toLocalY(27), toLocalZ(39)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x88d4c4, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 reed-cloth rain curtains & marsh-teal pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(39), toLocalZ(72.5)]), size: Object.freeze([0.75, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b695e, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(39), toLocalZ(72.5)]), size: Object.freeze([0.75, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xd1c9ad, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(39), toLocalZ(75.5)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b695e, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(114), toLocalY(39), toLocalZ(75.5)]), size: Object.freeze([0.7, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xd1c9ad, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'moored_dugout_canoe',
    node: 'moored_dugout_canoe',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(94), toLocalY(10), toLocalZ(58)]),
    position: Object.freeze([toLocalX(94), toLocalY(10), toLocalZ(58)]),
    rangeRad: 0.07,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'jetty_fog_lantern',
    node: 'jetty_fog_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(94), toLocalY(41), toLocalZ(74)]),
    position: Object.freeze([toLocalX(94), toLocalY(41), toLocalZ(74)]),
    rangeRad: 0.16,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'boathouse_door_leaf',
    node: 'boathouse_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(32), toLocalY(15), toLocalZ(63)]),
    position: Object.freeze([toLocalX(32), toLocalY(15), toLocalZ(63)]),
    rangeRad: 1.45,
    speed: 1.25,
  }),
  Object.freeze({
    id: 'marsh_bone_chime',
    node: 'marsh_bone_chime',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(73)]),
    position: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(73)]),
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
    makeSocket('sock_boathouse_door', toLocalX(41), toLocalY(14), toLocalZ(71), toLocalX(41), toLocalY(14), toLocalZ(64), toLocalX(41), toLocalY(14), toLocalZ(56), 'boathouse_door_leaf'),
    makeSocket('sock_dugout_mooring', toLocalX(72), toLocalY(14), toLocalZ(58), toLocalX(75), toLocalY(14), toLocalZ(58), toLocalX(69), toLocalY(14), toLocalZ(64), 'moored_dugout_canoe'),
    makeSocket('sock_jetty_bench', toLocalX(58), toLocalY(14), toLocalZ(76), toLocalX(58), toLocalY(14), toLocalZ(73), toLocalX(58), toLocalY(14), toLocalZ(80)),
    makeSocket('sock_fen_channel', toLocalX(72), toLocalY(14), toLocalZ(82), toLocalX(75), toLocalY(14), toLocalZ(82), toLocalX(68), toLocalY(14), toLocalZ(86)),
    makeSocket('sock_pierhead_brazier', toLocalX(70), toLocalY(14), toLocalZ(86), toLocalX(73), toLocalY(14), toLocalZ(89), toLocalX(66), toLocalY(14), toLocalZ(84)),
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
      at: Object.freeze([toLocalX(41), toLocalY(24), toLocalZ(63)]),
    }),
    Object.freeze({
      id: 'port_dugout_canoe_moor',
      kind: 'control',
      socket: 'sock_dugout_mooring',
      node: 'moored_dugout_canoe',
      at: Object.freeze([toLocalX(94), toLocalY(12), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'port_jetty_angler_seat',
      kind: 'seat',
      socket: 'sock_jetty_bench',
      at: Object.freeze([toLocalX(58), toLocalY(18), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_fen_mooring_water',
      kind: 'water',
      socket: 'sock_fen_channel',
      at: Object.freeze([toLocalX(94), toLocalY(10), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'port_pierhead_beacon',
      kind: 'light',
      socket: 'sock_pierhead_brazier',
      at: Object.freeze([toLocalX(73), toLocalY(24), toLocalZ(90)]),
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
  // Carved pointed-prow marsh-cypress dugout canoe (1.4m wide x 4.4m long)
  const sg = new VoxelCraftGrid(14, 7, 44, { voxelSizeMeters: VS });
  for (let z = 0; z < 44; z += 1) {
    const t = Math.abs(z - 21.5) / 22.0;
    const halfW = Math.max(1, Math.round(6 * Math.pow(1 - t * t, 0.7)));
    const x0 = 7 - halfW;
    const x1 = 6 + halfW;
    // Keel & curved outer hull
    sg.box(x0, 0, z, x1, 3, z, P_CANOE_WOOD, 'wood_planks');
    if (z > 5 && z < 38 && halfW >= 3) {
      // Hollow interior cockpit
      sg.clearBox(x0 + 2, 2, z, x1 - 2, 3, z);
    }
    // Upturned pointed bow & stern prows
    if (z <= 4 || z >= 39) {
      sg.box(6, 4, z, 7, 5, z, P_CYPRESS_DK, 'wood_planks');
    }
  }
  // Cross-thwart seats & resting wooden paddle
  sg.box(3, 3, 14, 10, 3, 16, P_DECK_PLANK, 'wood_planks');
  sg.box(3, 3, 27, 10, 3, 29, P_DECK_PLANK, 'wood_planks');
  sg.box(8, 4, 15, 9, 4, 31, P_BONE_LIGHT, 'wood_planks');
  // Center hull waterline around y = 0 (localY = -0.2..+0.4)
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildFogLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_OIL_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildBoathouseDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 21, 2, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 20, 1, P_CYPRESS_DK, 'wood_planks');
  sg.box(1, 2, 0, 9, 18, 1, P_CYPRESS_MID, 'wood_planks');
  // Horizontal lashed bamboo & teal trim bands
  sg.box(0, 5, 0, 10, 6, 1, P_TEAL_TRIM, 'wood_planks');
  sg.box(0, 14, 0, 10, 15, 1, P_TEAL_TRIM, 'wood_planks');
  sg.box(8, 9, 1, 9, 11, 1, P_BONE_LIGHT, 'stone_masonry');
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBoneChimeBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  sg.box(2, 8, 2, 3, 9, 3, P_CYPRESS_DK, 'wood_planks');
  sg.box(1, 7, 1, 4, 7, 4, P_TEAL_TRIM, 'wood_planks');
  sg.box(1, 2, 1, 1, 6, 1, P_BONE_LIGHT, 'stone_masonry');
  sg.box(4, 3, 1, 4, 6, 1, P_BONE_LIGHT, 'stone_masonry');
  sg.box(1, 3, 4, 1, 6, 4, P_BONE_LIGHT, 'stone_masonry');
  sg.box(4, 2, 4, 4, 6, 4, P_BONE_LIGHT, 'stone_masonry');
  sg.box(2, 0, 2, 3, 2, 3, P_SPIRIT_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.9, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pCanoe = [toLocalX(94), toLocalY(10), toLocalZ(58)];
  const pLantern = [toLocalX(94), toLocalY(41), toLocalZ(74)];
  const pDoor = [toLocalX(32), toLocalY(15), toLocalZ(63)];
  const pChime = [toLocalX(56), toLocalY(41), toLocalZ(73)];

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
  const DECK_Y = 14;
  const PLATE_Y = 42;

  // 1. Ground-flush Dark Fen Riverbed (y = 0..1, ZERO baked water_surface voxels!)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_FEN_MUD, 'stone_masonry');

  // 2. West Moss-Stone Quay Embankment & North/East Slip Retaining Walls (y = 2..14)
  // West main quay supporting keeper cabin & front deck (x = 4..74, z = 4..76)
  g.box(4, 2, 4, 74, 12, 76, P_QUAY_DK, 'stone_masonry');
  g.box(4, 10, 4, 74, 13, 76, P_QUAY_MOSS, 'stone_masonry');
  // North bank retaining wall behind East mooring slip (x = 75..123, z = 4..21)
  g.box(75, 2, 4, 123, 13, 21, P_QUAY_DK, 'stone_masonry');
  g.box(75, 11, 4, 123, 13, 21, P_QUAY_MOSS, 'stone_masonry');
  // East narrow bank edge beside mooring slip (x = 116..123, z = 22..99)
  g.box(116, 2, 22, 123, 13, 99, P_QUAY_DK, 'stone_masonry');
  g.box(116, 11, 22, 123, 13, 99, P_QUAY_MOSS, 'stone_masonry');

  // West-front stepped stone landing stairs descending to shore (x = 18..48, z = 77..92)
  for (let s = 0; s < 6; s += 1) {
    const sy = DECK_Y - 2 * s;
    const sz0 = 77 + s * 2;
    g.box(18, 2, sz0, 48, Math.max(2, sy), sz0 + 2, (s % 2 === 0) ? P_QUAY_LT : P_QUAY_DK, 'stone_masonry');
  }

  // 3. Stilt Timber Jetty Decking & Deep Cypress Pilings around East Mooring Slip (y = 14)
  // Main cabin & jetty plank floor (x = 8..76, z = 8..76)
  for (let z = 8; z <= 76; z += 1) {
    g.box(8, DECK_Y, z, 76, DECK_Y, z, (z % 3 === 0) ? P_CYPRESS_MID : P_DECK_PLANK, 'wood_planks');
  }
  // West-side mooring pier extending along +Z (x = 66..76, z = 77..94) supported by deep pilings
  for (let z = 77; z <= 94; z += 1) {
    g.box(66, DECK_Y, z, 76, DECK_Y, z, (z % 3 === 0) ? P_CYPRESS_MID : P_DECK_PLANK, 'wood_planks');
  }
  // East finger-pier & North slip walkway (x = 75..119, z = 14..22 and x = 112..119, z = 22..94)
  g.box(75, DECK_Y, 14, 119, DECK_Y, 22, P_DECK_PLANK, 'wood_planks');
  g.box(112, DECK_Y, 22, 119, DECK_Y, 94, P_DECK_PLANK, 'wood_planks');

  // Heavy Cypress Stilt Pilings grounded to y = 0 along both sides of the mooring slip
  for (const pz of [22, 40, 58, 76, 92]) {
    g.box(73, 0, pz - 1, 75, 19, pz + 1, P_CYPRESS_DK, 'wood_planks');
    g.box(113, 0, pz - 1, 115, 19, pz + 1, P_CYPRESS_DK, 'wood_planks');
  }
  // Extra support pilings under West pierhead
  g.box(66, 0, 82, 68, 14, 84, P_CYPRESS_DK, 'wood_planks');
  g.box(66, 0, 91, 68, 14, 93, P_CYPRESS_DK, 'wood_planks');

  // Pierhead Totem Brazier Pillar at West jetty tip (x = 70..75, z = 88..93, y = 15..26)
  g.box(70, 15, 88, 75, 22, 93, P_QUAY_LT, 'stone_masonry');
  g.box(72, 17, 92, 73, 18, 93, P_SPIRIT_RUNE, 'emissive_rune');
  g.box(70, 23, 88, 75, 24, 93, P_IRON_DK, 'forged_metal');
  g.box(72, 24, 90, 73, 26, 91, P_OIL_GLOW, 'emissive_glow');

  // East Pierhead Navigation Oil-Lamp Post (x = 114..116, z = 90..92, y = 15..34)
  g.box(114, 15, 90, 116, 33, 92, P_CYPRESS_DK, 'wood_planks');
  g.box(113, 30, 89, 117, 30, 93, P_BRONZE, 'forged_metal');
  g.box(114, 28, 90, 115, 29, 91, P_OIL_GLOW, 'emissive_glow');
  g.box(113, 27, 89, 117, 27, 93, P_BRONZE, 'forged_metal');

  // Marsh Reed & Cattail Clumps growing along wet quay edges
  for (const [rx, rz, rh] of [[8, 80, 12], [11, 88, 10], [54, 86, 11], [119, 32, 13], [120, 52, 11], [119, 72, 14], [120, 88, 10]]) {
    g.box(rx, 2, rz, rx + 1, 2 + rh, rz + 1, P_REED_GREEN, 'wood_planks');
    g.box(rx + 1, 2, rz + 1, rx + 2, 2 + rh - 3, rz + 2, P_REED_DK, 'wood_planks');
  }

  // 4. Keeper Gear Cabin (x = 14..68, z = 14..64, y = 15..42)
  g.box(14, 15, 14, 68, PLATE_Y, 64, P_MUD_PLASTER, 'plaster_wall');
  g.clearBox(17, 15, 17, 65, PLATE_Y - 1, 61);
  // Lower weathered cypress plank dado & bamboo vertical corner/rib posts
  g.box(14, 15, 14, 68, 21, 16, P_CYPRESS_MID, 'wood_planks');
  g.box(14, 15, 62, 68, 21, 64, P_CYPRESS_MID, 'wood_planks');
  g.box(14, 15, 14, 16, 21, 64, P_CYPRESS_MID, 'wood_planks');
  g.box(66, 15, 14, 68, 21, 64, P_CYPRESS_MID, 'wood_planks');
  for (const tx of [14, 30, 50, 66]) {
    g.box(tx, 15, 62, tx + 2, PLATE_Y, 64, P_CYPRESS_DK, 'wood_planks');
    g.box(tx, 15, 14, tx + 2, PLATE_Y, 16, P_CYPRESS_DK, 'wood_planks');
  }
  for (const tz of [14, 38, 62]) {
    g.box(14, 15, tz, 16, PLATE_Y, tz + 2, P_CYPRESS_DK, 'wood_planks');
    g.box(66, 15, tz, 68, PLATE_Y, tz + 2, P_CYPRESS_DK, 'wood_planks');
  }

  // Front +Z Cabin Doorway (clear opening x = 32..49, y = 15..36, z = 62..64)
  g.clearBox(32, 15, 62, 49, 36, 64);
  g.box(31, 37, 62, 50, 39, 65, P_CYPRESS_DK, 'wood_planks');
  // Carved turquoise marsh-spirit rune plaque over front door (emissive_rune 2x2x2)
  g.box(39, 38, 64, 42, 41, 65, P_TEAL_TRIM, 'wood_planks');
  g.box(40, 39, 64, 41, 40, 65, P_SPIRIT_RUNE, 'emissive_rune');

  // Four Facade Slit/Latticed Marsh Windows
  for (const [wx0, wx1] of [[19, 27], [54, 62]]) {
    g.clearBox(wx0, 23, 62, wx1, 31, 64);
    g.box(Math.floor((wx0 + wx1) / 2), 23, 63, Math.floor((wx0 + wx1) / 2), 31, 63, P_CYPRESS_DK, 'wood_planks');
  }
  g.clearBox(14, 23, 33, 16, 31, 45);
  g.box(15, 23, 39, 15, 31, 39, P_CYPRESS_DK, 'wood_planks');
  g.clearBox(66, 23, 33, 68, 31, 45);
  g.box(67, 23, 39, 67, 31, 39, P_CYPRESS_DK, 'wood_planks');
  g.clearBox(33, 23, 14, 49, 31, 16);
  g.box(41, 23, 15, 41, 31, 15, P_CYPRESS_DK, 'wood_planks');

  // Interior Stone Warming Hearth, Flue & Rattan Gear Baskets
  g.box(19, 15, 19, 28, 25, 27, P_QUAY_DK, 'stone_masonry');
  g.clearBox(22, 17, 24, 25, 22, 27);
  g.box(23, 17, 24, 24, 18, 25, P_OIL_GLOW, 'emissive_glow');
  g.box(21, 25, 20, 26, 65, 25, P_MUD_SHADE, 'stone_masonry');
  // Interior wooden oar rack & baskets on East wall
  g.box(58, 15, 20, 63, 22, 25, P_THATCH_MAIN, 'wood_planks');
  g.box(58, 15, 48, 63, 21, 53, P_THATCH_DK, 'wood_planks');

  // Front Deck Angler Bench & Lean-To Bone Fish Spears
  g.box(52, 17, 71, 64, 18, 74, P_DECK_PLANK, 'wood_planks');
  g.box(53, 15, 72, 54, 16, 73, P_CYPRESS_DK, 'wood_planks');
  g.box(62, 15, 72, 63, 16, 73, P_CYPRESS_DK, 'wood_planks');
  drawLine6Connected(g, 69, 15, 67, 73, 32, 64, P_CYPRESS_MID, 'wood_planks', 1);
  g.box(73, 32, 64, 74, 34, 64, P_BONE_LIGHT, 'stone_masonry');

  // 5. East Open Boathouse Canopy Posts & Beams over Mooring Slip (x = 72..116, z = 18..76, y = 15..42)
  for (const pz of [20, 46, 73]) {
    g.box(73, 15, pz - 1, 75, PLATE_Y, pz + 1, P_CYPRESS_DK, 'wood_planks');
    g.box(113, 15, pz - 1, 115, PLATE_Y, pz + 1, P_CYPRESS_DK, 'wood_planks');
    // Overhead tie beam spanning across the mooring slip
    g.box(73, 40, pz - 1, 115, PLATE_Y, pz + 1, P_CYPRESS_DK, 'wood_planks');
    // Diagonal knee braces
    drawLine6Connected(g, 75, 33, pz, 82, 40, pz, P_CYPRESS_MID, 'wood_planks', 1);
    drawLine6Connected(g, 113, 33, pz, 106, 40, pz, P_CYPRESS_MID, 'wood_planks', 1);
  }
  // Front cabin porch posts at z = 73
  for (const px of [16, 32, 50]) {
    g.box(px - 1, 15, 72, px + 1, PLATE_Y, 74, P_CYPRESS_DK, 'wood_planks');
  }
  g.box(14, 40, 72, 117, PLATE_Y, 74, P_CYPRESS_DK, 'wood_planks');

  // 6. Heavy Layered Reed-Thatch Hipped Roof (x = 10..121, z = 10..78, y = 42..65)
  const layers = 22;
  for (let i = 0; i <= layers; i += 1) {
    const ry = PLATE_Y + i;
    const x0 = 10 + i;
    const x1 = 121 - i;
    const z0 = 10 + Math.round(i * 1.45);
    const z1 = 78 - Math.round(i * 1.45);
    if (x0 <= x1 && z0 <= z1) {
      const col = (i % 2 === 0) ? P_THATCH_MAIN : P_THATCH_DK;
      g.box(x0, ry, z0, x1, ry, z1, col, 'roof_tile');
      // Hollow out under-roof soffit slightly so it's crisp and light on vertices
      if (i >= 2 && i <= layers - 3 && x0 + 3 < x1 - 3 && z0 + 3 < z1 - 3) {
        g.clearBox(x0 + 3, ry, z0 + 3, x1 - 3, ry, z1 - 3);
      }
    }
  }
  // Keep chimney intact through roof
  g.box(21, 40, 20, 26, 65, 25, P_MUD_SHADE, 'stone_masonry');

  // Heavy Timber Ridge Pole & Carved Serpent-Head Ridge Finials (y = 64..70)
  g.box(30, 64, 43, 101, 66, 45, P_CYPRESS_DK, 'wood_planks');
  for (const [fx, dir] of [[30, -1], [101, 1]]) {
    drawLine6Connected(g, fx, 65, 44, fx + dir * 7, 71, 44, P_TEAL_TRIM, 'wood_planks', 2);
    g.box(fx + dir * 7, 70, 43, fx + dir * 8, 71, 45, P_BONE_LIGHT, 'stone_masonry');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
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
