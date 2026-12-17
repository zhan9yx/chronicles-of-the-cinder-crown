/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_darkriver_skiff_wharfhouse.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c9_dws_enc_darkriver_skiff_wharfhouse` - 暗河木舟渡埠 (Underground-River Skiff Wharf Boathouse).
 *
 * Architectural craft:
 *  1. Ground-flush dark-slate seawall & wharf plinth (`y = 0`, `groundOffsetY = 0`) with
 *     a recessed front-left dry-cavity dark-river mooring slip fed by an arched stone
 *     culvert inflow (ZERO baked water_surface voxels; slip & inflow declared via static
 *     top-level `waterLayout` v2), front-right timber landing jetty with stepped stairs,
 *     anti-fog amber brazier pierhead (`emissive_glow` >= 2x2x2), and a ferryman's cyan
 *     rune wayfinder pillar (`emissive_rune` >= 2x2x2).
 *  2. Four-facade wet-slate skirted & bolted-timber boathouse (`+Z` main ferryman portal
 *     under a sheltered wharf porch + projecting cargo hoist gable over the mooring slip),
 *     6 iron-mullioned wharf windows (`glassPanes = 6`), pitched slate-and-bronze gable
 *     roof (`detached_cells = 0`), and interior manifest counter, waiting bench, and cargo.
 *  3. Six oilcloth fog curtains & pilot signal banners (`clothParts = 6`) and 4
 *     pivot-centered local-space `kineticParts` (`moored_darkriver_skiff` rocking in the
 *     slip, `wharf_cargo_boom` derrick, and twin hanging cyan porch pilot lanterns).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_darkriver_skiff_wharfhouse';

const VS = 0.1;
const DIM_X = 120;
const DIM_Y = 82;
const DIM_Z = 108;

// Exact occupied bounds: x = 4..115 (11.2m), z = 4..103 (10.0m)
const OCC_X0 = 4;
const OCC_X1 = 115;
const OCC_Z0 = 4;
const OCC_Z1 = 103;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 60.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 54.0
const CX = 60;
const CZ = 54;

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
const P_QUAY_DEEP = paint('ashlar', 0x2a3038);
const P_QUAY_MID = paint('ashlar', 0x454f5c);
const P_QUAY_LT = paint('ashlar', 0x677485);
const P_TIMBER_DK = paint('timber', 0x3b291d);
const P_TIMBER_MID = paint('timber', 0x5c412d);
const P_TIMBER_WARM = paint('timber', 0x805b3e);
const P_SKIFF_WOOD = paint('timber', 0x9c744c);
const P_PLASTER_MIST = paint('plaster', 0xb3b0a4);
const P_SLATE_DK = paint('tile', 0x28323d);
const P_SLATE_MID = paint('tile', 0x3e4d5c);
const P_IRON_DK = paint('metal', 0x20242b);
const P_BRONZE_DK = paint('metal', 0x82632e);
const P_BRONZE = paint('metal', 0xb88f46);
const P_ROPE_HEMP = paint('silk', 0xc4b082);
const P_FOG_BRAZIER = paint('metal', 0xff9433);
const P_PILOT_CYAN = paint('metal', 0x66e8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 923,
  name: '暗河木舟渡埠',
  nameEn: 'Underground-River Skiff Wharf Boathouse',
  lore: '紧贴地下暗河缓流湾砌出深水石裙边的系舟渡口屋，前左干槽泊船水道系有平底木舟与起货吊臂，前右渡口符文柱与檐下指路青灯穿透暗河浓雾。',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  buildingRole: 'darkriver_skiff_wharf',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'river_wharf', 'skiff_ferry']),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 105,
  c: 18,
  d: 63,
  mid: CX,
  grade: 11,
  plate: 48,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(77),
    y: 1.1,
    z: toLocalZ(63),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wharfhouse_ferry_hall',
      name: '暗河渡埠候船室',
      story: 1,
      floorY: 1.1,
      ceilingY: 4.8,
      bounds: Object.freeze({ minX: -3.6, maxX: 3.9, minZ: -3.0, maxZ: 0.6 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-left dry-cavity mooring slip + culvert inflow) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'darkriver_mooring_slip',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(14), toLocalZ(65)]),
        Object.freeze([toLocalX(52), toLocalZ(65)]),
        Object.freeze([toLocalX(52), toLocalZ(99)]),
        Object.freeze([toLocalX(14), toLocalZ(99)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(8),
      rimY: toLocalY(11),
      waveM: 0.022,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'darkriver_culvert_inflow',
      kind: 'pour',
      source: Object.freeze([toLocalX(33), toLocalY(10), toLocalZ(64)]),
      receiver: 'darkriver_mooring_slip',
      landingXZ: Object.freeze([toLocalX(33), toLocalZ(69)]),
      widthM: 0.34,
    }),
  ]),
});

// ---- Glass Panes (6 iron-mullioned wharf windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(31), toLocalZ(60.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(44), toLocalY(31), toLocalZ(20.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(79), toLocalY(31), toLocalZ(20.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(31), toLocalZ(41)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(31), toLocalZ(33)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(31), toLocalZ(50)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 oilcloth fog curtains & pilot signal pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(70), toLocalY(35), toLocalZ(64.2)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x5b6670, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(35), toLocalZ(64.2)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x5b6670, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(64), toLocalY(36), toLocalZ(78.6)]), size: Object.freeze([0.65, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x2b7a8c, pin: 'top', amplitude: 0.1, phase: 2.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(36), toLocalZ(78.6)]), size: Object.freeze([0.65, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9a43b, pin: 'top', amplitude: 0.1, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLocalX(27), toLocalY(45), toLocalZ(74.6)]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c8169, pin: 'top', amplitude: 0.11, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(45), toLocalZ(74.6)]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c8169, pin: 'top', amplitude: 0.11, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'moored_darkriver_skiff',
    node: 'moored_darkriver_skiff',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(33), toLocalY(8), toLocalZ(84)]),
    position: Object.freeze([toLocalX(33), toLocalY(8), toLocalZ(84)]),
    rangeRad: 0.06,
    speed: 0.85,
  }),
  Object.freeze({
    id: 'wharf_cargo_boom',
    node: 'wharf_cargo_boom',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(58), toLocalY(31), toLocalZ(82)]),
    position: Object.freeze([toLocalX(58), toLocalY(31), toLocalZ(82)]),
    rangeRad: 0.95,
    speed: 0.8,
  }),
  Object.freeze({
    id: 'wharf_pilot_lantern_left',
    node: 'wharf_pilot_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(66), toLocalY(36), toLocalZ(75)]),
    position: Object.freeze([toLocalX(66), toLocalY(36), toLocalZ(75)]),
    rangeRad: 0.14,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'wharf_pilot_lantern_right',
    node: 'wharf_pilot_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(88), toLocalY(36), toLocalZ(75)]),
    position: Object.freeze([toLocalX(88), toLocalY(36), toLocalZ(75)]),
    rangeRad: 0.14,
    speed: 1.46,
  }),
]);

// ---- Furnishing Meta & Interaction Sockets (paired 1-to-1 with atomicSpec v1) ----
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
    makeSocket('sock_wharf_portal', toLocalX(77), toLocalY(11), toLocalZ(76), toLocalX(77), toLocalY(11), toLocalZ(66), toLocalX(77), toLocalY(11), toLocalZ(54)),
    makeSocket('sock_cargo_derrick', toLocalX(65), toLocalY(11), toLocalZ(82), toLocalX(60), toLocalY(11), toLocalZ(82), toLocalX(68), toLocalY(11), toLocalZ(86), 'wharf_cargo_boom'),
    makeSocket('sock_manifest_desk', toLocalX(72), toLocalY(11), toLocalZ(42), toLocalX(80), toLocalY(11), toLocalZ(42), toLocalX(70), toLocalY(11), toLocalZ(46)),
    makeSocket('sock_ferry_bench', toLocalX(44), toLocalY(11), toLocalZ(40), toLocalX(36), toLocalY(11), toLocalZ(40), toLocalX(46), toLocalY(11), toLocalZ(44)),
    makeSocket('sock_skiff_berth', toLocalX(60), toLocalY(11), toLocalZ(88), toLocalX(55), toLocalY(11), toLocalZ(88), toLocalX(64), toLocalY(11), toLocalZ(90)),
    makeSocket('sock_wayfinder_pillar', toLocalX(97), toLocalY(11), toLocalZ(94), toLocalX(101), toLocalY(11), toLocalZ(94), toLocalX(94), toLocalY(11), toLocalZ(96)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_wharfhouse_door',
      kind: 'door',
      socket: 'sock_wharf_portal',
      at: Object.freeze([toLocalX(77), toLocalY(22), toLocalZ(63)]),
    }),
    Object.freeze({
      id: 'port_cargo_hoist_boom',
      kind: 'control',
      socket: 'sock_cargo_derrick',
      node: 'wharf_cargo_boom',
      at: Object.freeze([toLocalX(58), toLocalY(24), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'port_ferry_manifest_counter',
      kind: 'counter',
      socket: 'sock_manifest_desk',
      at: Object.freeze([toLocalX(88), toLocalY(18), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'port_passenger_bench',
      kind: 'seat',
      socket: 'sock_ferry_bench',
      at: Object.freeze([toLocalX(30), toLocalY(16), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_darkriver_slip',
      kind: 'water',
      socket: 'sock_skiff_berth',
      at: Object.freeze([toLocalX(33), toLocalY(8), toLocalZ(84)]),
    }),
    Object.freeze({
      id: 'port_wharf_pilot_beacon',
      kind: 'light',
      socket: 'sock_wayfinder_pillar',
      at: Object.freeze([toLocalX(106), toLocalY(32), toLocalZ(94)]),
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

function buildMooredSkiffBuffers(lodStep) {
  // Flat-bottomed dark-river wooden ferry skiff (14x7x24 -> 1.4m x 0.7m x 2.4m) centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(14, 7, 24, { voxelSizeMeters: VS });
  // Hull floor & curved gunwales
  sg.box(2, 0, 3, 11, 1, 20, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 2, 2, 12, 4, 21, P_SKIFF_WOOD, 'wood_planks');
  sg.clearBox(3, 2, 4, 10, 4, 19);
  // Tapered bow (+Z) & stern (-Z) prows
  sg.box(4, 1, 0, 9, 4, 2, P_TIMBER_WARM, 'wood_planks');
  sg.box(4, 1, 21, 9, 4, 23, P_TIMBER_WARM, 'wood_planks');
  // Cross-thwart seats & bronze bow pilot lantern
  sg.box(2, 3, 8, 11, 3, 10, P_TIMBER_MID, 'wood_planks');
  sg.box(2, 3, 15, 11, 3, 17, P_TIMBER_MID, 'wood_planks');
  sg.box(6, 5, 21, 7, 6, 22, P_PILOT_CYAN, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.25, 0);
}

function buildCargoBoomBuffers(lodStep) {
  // Timber-and-iron wharf cargo derrick boom arm extending in -X over the moored skiff
  // Mast pivot sits strictly at local x = 0, y = 0, z = 0.
  const sg = new VoxelCraftGrid(24, 14, 4, { voxelSizeMeters: VS });
  // Pivot collar at right end (x = 20..23)
  sg.box(20, 0, 0, 23, 10, 3, P_IRON_DK, 'forged_metal');
  // Angled boom jib extending toward -X (x = 0..22)
  sg.box(0, 8, 1, 21, 10, 2, P_TIMBER_WARM, 'wood_planks');
  sg.box(10, 2, 1, 21, 4, 2, P_TIMBER_DK, 'wood_planks');
  // Hanging hemp hoist rope & bronze cargo hook at tip (x = 1..3)
  sg.box(1, 2, 1, 2, 8, 2, P_ROPE_HEMP, 'fabric');
  sg.box(0, 0, 0, 3, 2, 3, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -1.0, -0.3, 0);
}

function buildPilotLanternBuffers(lodStep) {
  // Hanging bronze-caged cyan pilot lantern centered at X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_PILOT_CYAN, 'emissive_rune');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_DK, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pSkiff = [toLocalX(33), toLocalY(8), toLocalZ(84)];
  const pBoom = [toLocalX(58), toLocalY(31), toLocalZ(82)];
  const pLampL = [toLocalX(66), toLocalY(36), toLocalZ(75)];
  const pLampR = [toLocalX(88), toLocalY(36), toLocalZ(75)];

  handle.object3D.children.push(
    {
      name: 'moored_darkriver_skiff',
      isBone: true,
      position: pSkiff,
      pivot: pSkiff,
      rotation: [0, 0, 0],
      buffers: buildMooredSkiffBuffers(lodStep),
      children: [],
    },
    {
      name: 'wharf_cargo_boom',
      isBone: true,
      position: pBoom,
      pivot: pBoom,
      rotation: [0, 0, 0],
      buffers: buildCargoBoomBuffers(lodStep),
      children: [],
    },
    {
      name: 'wharf_pilot_lantern_left',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildPilotLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'wharf_pilot_lantern_right',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildPilotLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptDarkriverSkiffWharfhouse(g) {
  const FLOOR_Y = 11;
  const PLATE_Y = 48;

  // 1. Ground-flush Dark-Slate Seawall Foundation & Dry-Cavity Mooring Slip (y = 0..11)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_QUAY_DEEP, 'stone_masonry');
  // Main boathouse stone quay block (z = 8..63)
  g.box(6, 2, 8, 113, FLOOR_Y, 63, P_QUAY_MID, 'stone_masonry');
  // Front-left seawall pier arm & front low quay sill enclosing dry mooring slip (x = 12..54, z = 64..100, ZERO baked water!)
  g.box(6, 2, 63, 13, FLOOR_Y, 102, P_QUAY_MID, 'stone_masonry');
  g.box(6, 2, 100, 55, 9, 102, P_QUAY_DEEP, 'stone_masonry');
  // Arched stone culvert inflow frame at back of mooring slip (x = 30..36, z = 62..64)
  g.box(29, 7, 62, 37, 11, 64, P_IRON_DK, 'forged_metal');
  g.clearBox(31, 8, 63, 35, 10, 64);

  // Front-right timber landing jetty & stone wharf pier (x = 55..113, z = 63..101, y = 2..11)
  g.box(55, 2, 63, 113, FLOOR_Y - 1, 101, P_QUAY_MID, 'stone_masonry');
  g.box(55, FLOOR_Y, 63, 112, FLOOR_Y, 100, P_TIMBER_MID, 'wood_planks');
  // Stepped stone boarding stairs on front-right wharf edge (x = 70..89, z = 98..103)
  for (let s = 0; s < 3; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(70, 2, 99 + s * 2, 89, Math.max(2, sy), 100 + s * 2, (s % 2 === 0) ? P_QUAY_LT : P_QUAY_MID, 'stone_masonry');
  }
  // Timber mooring bollards & cargo crane mast base along wharf slip edge (x = 56..60)
  for (const bz of [69, 93]) {
    g.box(56, 12, bz, 59, 17, bz + 3, P_TIMBER_DK, 'wood_planks');
    g.box(56, 15, bz, 59, 16, bz + 3, P_ROPE_HEMP, 'fabric');
  }
  // Vertical cargo derrick mast anchored solidly to wharf deck (x = 56..60, z = 80..84, y = 12..34)
  g.box(56, 12, 80, 60, 34, 84, P_TIMBER_DK, 'wood_planks');
  g.box(55, 12, 79, 61, 15, 85, P_IRON_DK, 'forged_metal');

  // 2. Front-Left Anti-Fog Brazier Pierhead & Front-Right Ferryman's Rune Wayfinder Pillar
  // Anti-fog amber brazier at front-left seawall corner (x = 6..13, z = 91..98, emissive_glow >= 2x2x2)
  g.box(6, 12, 91, 13, 24, 98, P_QUAY_MID, 'stone_masonry');
  g.box(7, 25, 92, 12, 26, 97, P_IRON_DK, 'forged_metal');
  g.box(8, 26, 93, 11, 28, 96, P_FOG_BRAZIER, 'emissive_glow');

  // Ferryman's cyan rune wayfinder pillar at front-right wharf corner (x = 102..110, z = 90..98, emissive_rune >= 2x2x2)
  g.box(102, 12, 90, 110, 29, 98, P_QUAY_LT, 'stone_masonry');
  g.box(103, 30, 91, 109, 31, 97, P_BRONZE_DK, 'forged_metal');
  g.box(104, 32, 92, 108, 36, 96, P_PILOT_CYAN, 'emissive_rune');
  g.box(103, 37, 91, 109, 38, 97, P_SLATE_DK, 'roof_tile');

  // 3. Four-Facade Wet-Slate Skirted & Bolted-Timber Wharf Boathouse (x = 18..105, z = 18..63, y = 12..48)
  // Heavy stone seawall lower skirt (y = 12..24)
  g.box(18, 12, 18, 105, 24, 63, P_QUAY_MID, 'stone_masonry');
  // Weathered plaster & plank upper story (y = 25..48)
  g.box(18, 25, 18, 105, PLATE_Y, 63, P_PLASTER_MIST, 'plaster_wall');
  // Hollow interior boathouse waiting hall
  g.clearBox(23, 12, 23, 100, PLATE_Y - 1, 58);

  // Dark bolted timber framing posts & beams wrapping all 4 facades
  for (const tx of [18, 48, 76, 102]) {
    g.box(tx, 12, 61, tx + 3, PLATE_Y, 64, P_TIMBER_DK, 'wood_planks');
    g.box(tx, 12, 17, tx + 3, PLATE_Y, 20, P_TIMBER_DK, 'wood_planks');
  }
  for (const tz of [18, 40, 60]) {
    g.box(17, 12, tz, 20, PLATE_Y, tz + 3, P_TIMBER_DK, 'wood_planks');
    g.box(103, 12, tz, 106, PLATE_Y, tz + 3, P_TIMBER_DK, 'wood_planks');
  }
  for (const ty of [24, 46]) {
    g.box(17, ty, 17, 106, ty + 1, 19, P_TIMBER_DK, 'wood_planks');
    g.box(17, ty, 62, 106, ty + 1, 64, P_TIMBER_DK, 'wood_planks');
    g.box(17, ty, 17, 19, ty + 1, 64, P_TIMBER_DK, 'wood_planks');
    g.box(104, ty, 17, 106, ty + 1, 64, P_TIMBER_DK, 'wood_planks');
  }

  // Front (+Z) Main Ferryman Portal (x = 67..86, y = 12..36, z = 58..64)
  g.clearBox(67, 12, 58, 86, 36, 64);
  g.box(64, 12, 62, 66, 37, 65, P_TIMBER_WARM, 'wood_planks');
  g.box(87, 12, 62, 89, 37, 65, P_TIMBER_WARM, 'wood_planks');
  g.box(63, 37, 62, 90, 39, 65, P_BRONZE_DK, 'forged_metal');

  // Front-Right Sheltered Wharf Porch Awning & Twin Porch Posts (x = 61..94, z = 63..78)
  for (const px of [63, 89]) {
    g.box(px, 12, 74, px + 3, 37, 77, P_TIMBER_DK, 'wood_planks');
    g.box(px - 1, 12, 73, px + 4, 15, 78, P_QUAY_DEEP, 'stone_masonry');
  }
  g.box(61, 38, 63, 94, 40, 78, P_SLATE_MID, 'roof_tile');
  g.box(62, 41, 63, 93, 42, 72, P_SLATE_DK, 'roof_tile');

  // Six Iron-Mullioned Through-Wall Wharf Windows
  // Front-left window overlooking mooring slip
  g.clearBox(27, 27, 58, 39, 35, 64);
  g.box(26, 26, 61, 40, 26, 64, P_IRON_DK, 'forged_metal');
  g.box(26, 36, 61, 40, 36, 64, P_IRON_DK, 'forged_metal');
  g.box(33, 27, 62, 34, 35, 63, P_IRON_DK, 'forged_metal');
  // Rear (-Z) twin windows
  for (const wx of [38, 73]) {
    g.clearBox(wx, 27, 17, wx + 12, 35, 23);
    g.box(wx - 1, 26, 17, wx + 13, 26, 20, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 36, 17, wx + 13, 36, 20, P_IRON_DK, 'forged_metal');
    g.box(wx + 6, 27, 18, wx + 6, 35, 19, P_IRON_DK, 'forged_metal');
  }
  // West (-X) window
  g.clearBox(17, 27, 35, 23, 35, 47);
  g.box(17, 26, 34, 20, 26, 48, P_IRON_DK, 'forged_metal');
  g.box(17, 36, 34, 20, 36, 48, P_IRON_DK, 'forged_metal');
  g.box(18, 27, 41, 19, 35, 42, P_IRON_DK, 'forged_metal');
  // East (+X) twin windows
  for (const wz of [27, 44]) {
    g.clearBox(100, 27, wz, 106, 35, wz + 11);
    g.box(103, 26, wz - 1, 106, 26, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(103, 36, wz - 1, 106, 36, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(104, 27, wz + 5, 105, 35, wz + 6, P_IRON_DK, 'forged_metal');
  }

  // 4. Interior Wharfhouse Furnishings (y = 12..24)
  // Ferryman's manifest & ticket counter on east side (x = 85..96, z = 32..50)
  g.box(85, 12, 32, 96, 19, 50, P_TIMBER_MID, 'wood_planks');
  g.box(84, 20, 31, 96, 21, 51, P_TIMBER_WARM, 'wood_planks');
  // Passenger waiting bench on west side (x = 26..34, z = 30..50)
  g.box(26, 16, 30, 34, 17, 50, P_TIMBER_WARM, 'wood_planks');
  g.box(27, 12, 32, 33, 15, 34, P_TIMBER_DK, 'wood_planks');
  g.box(27, 12, 46, 33, 15, 48, P_TIMBER_DK, 'wood_planks');
  // Stacked river-cargo crates near rear wall
  g.box(46, 12, 24, 55, 18, 31, P_SKIFF_WOOD, 'wood_planks');
  g.box(57, 12, 24, 65, 20, 30, P_TIMBER_WARM, 'wood_planks');

  // 5. Pitched Dark-Slate Gable Roof & Projecting Cargo Hoist Dormer (y = 48..75, 100% 6-connected)
  g.box(14, 48, 14, 109, 50, 67, P_SLATE_DK, 'roof_tile');
  g.clearBox(23, 48, 23, 100, 50, 58);
  for (let tier = 0; tier < 8; tier += 1) {
    const ry0 = 51 + tier * 3;
    const ry1 = ry0 + 2;
    const zPad = tier * 3;
    const z0 = 16 + zPad;
    const z1 = 65 - zPad;
    if (z0 <= z1) {
      g.box(15, ry0, z0, 108, ry1, z1, (tier % 2 === 0) ? P_SLATE_MID : P_SLATE_DK, 'roof_tile');
      g.box(15, ry0, z0, 17, ry1, z1, P_TIMBER_DK, 'wood_planks');
      g.box(106, ry0, z0, 108, ry1, z1, P_TIMBER_DK, 'wood_planks');
      if (tier < 6 && z0 + 5 < z1 - 5) {
        g.clearBox(22, ry0, z0 + 5, 101, ry1, z1 - 5);
      }
    }
  }
  // Bronze-capped ridge beam (y = 74..76)
  g.box(14, 74, 38, 109, 76, 43, P_BRONZE, 'forged_metal');

  // Projecting Front-Left Cargo Hoist Gable & Glowing Pilot Beacon over Mooring Slip (x = 24..43, z = 63..74, y = 46..61)
  g.box(24, 46, 62, 43, 56, 74, P_TIMBER_DK, 'wood_planks');
  g.box(23, 55, 62, 44, 58, 75, P_SLATE_MID, 'roof_tile');
  g.box(26, 59, 62, 41, 61, 75, P_BRONZE_DK, 'forged_metal');
  // Glowing cyan pilot beacon core under hoist gable (emissive_rune 4x3x2)
  g.box(32, 48, 73, 35, 51, 74, P_PILOT_CYAN, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptDarkriverSkiffWharfhouse(g);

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
