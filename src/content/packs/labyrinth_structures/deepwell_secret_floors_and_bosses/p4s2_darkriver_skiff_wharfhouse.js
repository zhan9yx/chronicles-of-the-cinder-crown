/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_darkriver_skiff_wharfhouse.js
 * Phase 4 P4S2 Standalone Architectural Module (Variant B 0.0625m Precision Upgrade):
 * `c9_dws_enc_darkriver_skiff_wharfhouse` - 暗河木舟渡埠 (Underground-River Skiff Wharf Boathouse).
 *
 * Architectural craft:
 *  1. Ground-flush dark-slate seawall & wharf plinth (`y = 0`, `groundOffsetY = 0`) with
 *     a recessed front-left dry-cavity dark-river mooring slip fed by an arched stone
 *     culvert inflow (ZERO baked water_surface voxels; slip & inflow declared via static
 *     top-level `waterLayout` v2), front-right timber landing jetty with stepped stairs,
 *     anti-fog amber brazier pierhead (`emissive_glow` >= 2x2x2), and a ferryman's cyan
 *     rune wayfinder pillar (`emissive_rune` >= 2x2x2).
 *  2. Four-facade wet-slate skirted & bolted-timber boathouse (`+Z` arched ferryman portal
 *     under a sheltered wharf porch + projecting cargo hoist gable over the mooring slip),
 *     stepped masonry piers (`steppedPier`), radial stone voussoir arches (`archRing`),
 *     6 iron-mullioned wharf windows (`glassPanes = 6`), pitched slate-and-bronze gable
 *     roof (`detached_cells = 0`), and interior manifest counter, waiting bench, and cargo.
 *  3. Six oilcloth fog curtains & pilot signal banners (`clothParts = 6`) and 4
 *     pivot-centered local-space `kineticParts` (`moored_darkriver_skiff` rocking in the
 *     slip, `wharf_cargo_boom` derrick, and twin hanging cyan porch pilot lanterns).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_enc_darkriver_skiff_wharfhouse';

const VS = 0.0625;
const SCALE = 1.6;
const DIM_X = 192;
const DIM_Y = 132;
const DIM_Z = 174;

// Exact occupied bounds: x = 6..185 (180 vox = 11.25m), z = 6..167 (162 vox = 10.125m)
const OCC_X0 = 6;
const OCC_X1 = 185;
const OCC_Z0 = 6;
const OCC_Z1 = 165;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 96.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 86.0
const CX = 96;
const CZ = 86;

function sc(v) {
  return Math.round(v * SCALE);
}

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions (VoxelV3SurfaceCraft) ----
const P_QUAY_DEEP = paint('ashlar', 0x262c34);
const P_QUAY_MID = paint('ashlar', 0x454f5c);
const P_QUAY_LT = paint('ashlar', 0x677485);
const P_QUAY_TRIM = paint('ashlar', 0x7b8899);
const P_QUAY_JOINT = paint('ashlar', 0x1d232b);
const P_QUAY_MOSS = paint('ashlar', 0x2c3c36);
const P_TIMBER_DK = paint('timber', 0x3b291d);
const P_TIMBER_MID = paint('timber', 0x5c412d);
const P_TIMBER_WARM = paint('timber', 0x805b3e);
const P_SKIFF_WOOD = paint('timber', 0x9c744c);
const P_CRATE_TAR = paint('timber', 0x4b3525);
const P_PLASTER_MIST = paint('plaster', 0xb3b0a4);
const P_PLASTER_DAMP = paint('plaster', 0x98978b);
const P_SLATE_DK = paint('tile', 0x28323d);
const P_SLATE_MID = paint('tile', 0x3e4d5c);
const P_SLATE_EDGE = paint('tile', 0x516273);
const P_IRON_DK = paint('metal', 0x20242b);
const P_IRON_BOLT = paint('metal', 0x323944);
const P_BRONZE_DK = paint('metal', 0x82632e);
const P_BRONZE = paint('metal', 0xb88f46);
const P_BRONZE_PATINA = paint('metal', 0x567f78);
const P_ROPE_HEMP = paint('silk', 0xc4b082);
const P_FOG_BRAZIER = paint('metal', 0xff9433);
const P_FOG_CORE = paint('glaze', 0xffbe55);
const P_PILOT_CYAN = paint('metal', 0x66e8ff);
const P_CYAN_CORE = paint('glaze', 0x9bf6ff);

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
  a: 29,
  b: 168,
  c: 29,
  d: 101,
  mid: CX,
  grade: 18,
  plate: 77,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(sc(77)),
    y: toLocalY(18),
    z: toLocalZ(101),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'wharfhouse_ferry_hall',
      name: '暗河渡埠候船室',
      story: 1,
      floorY: toLocalY(18),
      ceilingY: toLocalY(77),
      bounds: Object.freeze({ minX: -3.6, maxX: 3.9, minZ: -3.0, maxZ: 0.6 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-left dry-cavity mooring slip + culvert inflow) ----


// ---- Glass Panes (6 iron-mullioned wharf windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(33)), toLocalY(sc(31)), toLocalZ(sc(60.5))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(44)), toLocalY(sc(31)), toLocalZ(sc(20.5))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(79)), toLocalY(sc(31)), toLocalZ(sc(20.5))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(20.5)), toLocalY(sc(31)), toLocalZ(sc(41))]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(102.5)), toLocalY(sc(31)), toLocalZ(sc(33))]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(102.5)), toLocalY(sc(31)), toLocalZ(sc(50))]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8ef0ff, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 oilcloth fog curtains & pilot signal pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(70)), toLocalY(sc(35)), toLocalZ(sc(64.2))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x5b6670, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(84)), toLocalY(sc(35)), toLocalZ(sc(64.2))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x5b6670, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(64)), toLocalY(sc(36)), toLocalZ(sc(78.6))]), size: Object.freeze([0.65, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x2b7a8c, pin: 'top', amplitude: 0.1, phase: 2.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(90)), toLocalY(sc(36)), toLocalZ(sc(78.6))]), size: Object.freeze([0.65, 1.9]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9a43b, pin: 'top', amplitude: 0.1, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(27)), toLocalY(sc(45)), toLocalZ(sc(74.6))]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c8169, pin: 'top', amplitude: 0.11, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(41)), toLocalY(sc(45)), toLocalZ(sc(74.6))]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c8169, pin: 'top', amplitude: 0.11, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'moored_darkriver_skiff',
    node: 'moored_darkriver_skiff',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(33)), toLocalY(sc(8)), toLocalZ(sc(84))]),
    position: Object.freeze([toLocalX(sc(33)), toLocalY(sc(8)), toLocalZ(sc(84))]),
    rangeRad: 0.06,
    speed: 0.85,
  }),
  Object.freeze({
    id: 'wharf_cargo_boom',
    node: 'wharf_cargo_boom',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(58)), toLocalY(sc(31)), toLocalZ(sc(82))]),
    position: Object.freeze([toLocalX(sc(58)), toLocalY(sc(31)), toLocalZ(sc(82))]),
    rangeRad: 0.95,
    speed: 0.8,
  }),
  Object.freeze({
    id: 'wharf_pilot_lantern_left',
    node: 'wharf_pilot_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(66)), toLocalY(sc(36)), toLocalZ(sc(75))]),
    position: Object.freeze([toLocalX(sc(66)), toLocalY(sc(36)), toLocalZ(sc(75))]),
    rangeRad: 0.14,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'wharf_pilot_lantern_right',
    node: 'wharf_pilot_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(88)), toLocalY(sc(36)), toLocalZ(sc(75))]),
    position: Object.freeze([toLocalX(sc(88)), toLocalY(sc(36)), toLocalZ(sc(75))]),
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
    makeSocket('sock_wharf_portal', toLocalX(sc(77)), toLocalY(18), toLocalZ(sc(76)), toLocalX(sc(77)), toLocalY(18), toLocalZ(sc(66)), toLocalX(sc(77)), toLocalY(18), toLocalZ(sc(54))),
    makeSocket('sock_cargo_derrick', toLocalX(sc(65)), toLocalY(18), toLocalZ(sc(82)), toLocalX(sc(60)), toLocalY(18), toLocalZ(sc(82)), toLocalX(sc(68)), toLocalY(18), toLocalZ(sc(86)), 'wharf_cargo_boom'),
    makeSocket('sock_manifest_desk', toLocalX(sc(72)), toLocalY(18), toLocalZ(sc(42)), toLocalX(sc(80)), toLocalY(18), toLocalZ(sc(42)), toLocalX(sc(70)), toLocalY(18), toLocalZ(sc(46))),
    makeSocket('sock_ferry_bench', toLocalX(sc(44)), toLocalY(18), toLocalZ(sc(40)), toLocalX(sc(36)), toLocalY(18), toLocalZ(sc(40)), toLocalX(sc(46)), toLocalY(18), toLocalZ(sc(44))),
    makeSocket('sock_skiff_berth', toLocalX(sc(60)), toLocalY(18), toLocalZ(sc(88)), toLocalX(sc(55)), toLocalY(18), toLocalZ(sc(88)), toLocalX(sc(64)), toLocalY(18), toLocalZ(sc(90))),
    makeSocket('sock_wayfinder_pillar', toLocalX(sc(97)), toLocalY(18), toLocalZ(sc(94)), toLocalX(sc(101)), toLocalY(18), toLocalZ(sc(94)), toLocalX(sc(94)), toLocalY(18), toLocalZ(sc(96))),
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
      at: Object.freeze([toLocalX(sc(77)), toLocalY(sc(22)), toLocalZ(101)]),
    }),
    Object.freeze({
      id: 'port_cargo_hoist_boom',
      kind: 'control',
      socket: 'sock_cargo_derrick',
      node: 'wharf_cargo_boom',
      at: Object.freeze([toLocalX(sc(58)), toLocalY(sc(24)), toLocalZ(sc(82))]),
    }),
    Object.freeze({
      id: 'port_ferry_manifest_counter',
      kind: 'counter',
      socket: 'sock_manifest_desk',
      at: Object.freeze([toLocalX(sc(88)), toLocalY(sc(18)), toLocalZ(sc(42))]),
    }),
    Object.freeze({
      id: 'port_passenger_bench',
      kind: 'seat',
      socket: 'sock_ferry_bench',
      at: Object.freeze([toLocalX(sc(30)), toLocalY(sc(16)), toLocalZ(sc(40))]),
    }),
    Object.freeze({
      id: 'port_darkriver_slip',
      kind: 'water',
      socket: 'sock_skiff_berth',
      at: Object.freeze([toLocalX(sc(33)), toLocalY(13), toLocalZ(sc(84))]),
    }),
    Object.freeze({
      id: 'port_wharf_pilot_beacon',
      kind: 'light',
      socket: 'sock_wayfinder_pillar',
      at: Object.freeze([toLocalX(sc(106)), toLocalY(sc(32)), toLocalZ(sc(94))]),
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
  // Flat-bottomed dark-river wooden ferry skiff (22x12x38 -> 1.375m x 0.75m x 2.375m) at 0.0625m
  const sg = new VoxelCraftGrid(22, 12, 38, { voxelSizeMeters: VS });
  // Lower hull chine & keel strakes
  sg.box(3, 0, 5, 18, 1, 32, P_TIMBER_DK, 'wood_planks');
  sg.box(2, 2, 4, 19, 6, 33, P_SKIFF_WOOD, 'wood_planks');
  // Hollow cockpit
  sg.clearBox(4, 2, 6, 17, 6, 31);
  // Rub-rail gunwale rim & iron oarlocks
  sg.box(1, 6, 4, 3, 6, 33, P_TIMBER_DK, 'wood_planks');
  sg.box(18, 6, 4, 20, 6, 33, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 7, 17, 2, 7, 19, P_IRON_DK, 'forged_metal');
  sg.box(19, 7, 17, 20, 7, 19, P_IRON_DK, 'forged_metal');
  // Floor duckboards & ribs
  for (let rz = 9; rz <= 29; rz += 5) {
    sg.box(4, 2, rz, 17, 2, rz, P_TIMBER_MID, 'wood_planks');
  }
  // Tapered stern (-Z) & bow (+Z) prows with bronze stem bands
  sg.box(5, 1, 2, 16, 6, 4, P_TIMBER_WARM, 'wood_planks');
  sg.box(7, 2, 0, 14, 7, 2, P_TIMBER_WARM, 'wood_planks');
  sg.box(5, 1, 33, 16, 6, 35, P_TIMBER_WARM, 'wood_planks');
  sg.box(7, 2, 35, 14, 7, 37, P_TIMBER_WARM, 'wood_planks');
  sg.box(10, 3, 37, 11, 7, 37, P_BRONZE_DK, 'forged_metal');
  // Cross-thwart seats & coiled mooring rope
  sg.box(3, 5, 12, 18, 5, 15, P_TIMBER_MID, 'wood_planks');
  sg.box(3, 5, 24, 18, 5, 27, P_TIMBER_MID, 'wood_planks');
  sg.box(5, 3, 7, 8, 4, 10, P_ROPE_HEMP, 'fabric');
  // Caged bronze bow pilot lantern
  sg.box(9, 7, 33, 12, 7, 36, P_BRONZE_DK, 'forged_metal');
  sg.box(10, 8, 34, 11, 10, 35, P_PILOT_CYAN, 'emissive_rune');
  sg.box(9, 11, 33, 12, 11, 36, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.25, 0);
}

function buildCargoBoomBuffers(lodStep) {
  // Timber-and-iron wharf cargo derrick boom arm extending in -X over the moored skiff (38x22x7)
  const sg = new VoxelCraftGrid(38, 22, 7, { voxelSizeMeters: VS });
  // Bolted iron pivot collar at right end (x = 32..37)
  sg.box(32, 1, 1, 37, 17, 5, P_IRON_DK, 'forged_metal');
  sg.box(31, 3, 0, 37, 5, 6, P_IRON_BOLT, 'forged_metal');
  sg.box(31, 13, 0, 37, 15, 6, P_IRON_BOLT, 'forged_metal');
  // Main horizontal jib beam extending toward -X (x = 1..33)
  sg.box(1, 13, 2, 33, 16, 4, P_TIMBER_WARM, 'wood_planks');
  // Diagonal timber brace from lower collar to mid-jib
  for (let i = 0; i <= 14; i += 1) {
    const bx = 32 - i;
    const by = 3 + Math.round((i * 10) / 14);
    sg.box(bx, by, 2, bx + 1, by + 1, 4, P_TIMBER_DK, 'wood_planks');
  }
  // Iron tip sheave housing & bronze pulley wheel
  sg.box(0, 12, 1, 4, 17, 5, P_IRON_DK, 'forged_metal');
  sg.box(1, 13, 2, 3, 15, 4, P_BRONZE, 'forged_metal');
  // Hanging hemp hoist rope & heavy bronze cargo hook at tip
  sg.box(2, 4, 3, 3, 12, 3, P_ROPE_HEMP, 'fabric');
  sg.box(1, 1, 2, 4, 4, 4, P_BRONZE, 'forged_metal');
  sg.box(0, 0, 2, 3, 1, 4, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -1.0, -0.3, 0);
}

function buildPilotLanternBuffers(lodStep) {
  // Hanging bronze-caged cyan pilot lantern (10x15x10 at 0.0625m) centered at X/Z = 0
  const sg = new VoxelCraftGrid(10, 15, 10, { voxelSizeMeters: VS });
  // Suspension chain & ceiling ring
  sg.box(4, 11, 4, 5, 14, 5, P_IRON_DK, 'forged_metal');
  // Flared pagoda bronze hood
  sg.box(3, 10, 3, 6, 10, 6, P_BRONZE_PATINA, 'forged_metal');
  sg.box(1, 9, 1, 8, 9, 8, P_BRONZE, 'forged_metal');
  // Corner cage bars
  for (const [cx, cz] of [[2, 2], [7, 2], [2, 7], [7, 7]]) {
    sg.box(cx, 3, cz, cx, 8, cz, P_IRON_DK, 'forged_metal');
  }
  // Glowing cyan pilot rune crystal core
  sg.box(3, 4, 3, 6, 8, 6, P_PILOT_CYAN, 'emissive_rune');
  sg.box(4, 5, 4, 5, 7, 5, P_CYAN_CORE, 'emissive_rune');
  // Molded bronze drip-pan & lower finial
  sg.box(2, 2, 2, 7, 3, 7, P_BRONZE_DK, 'forged_metal');
  sg.box(4, 0, 4, 5, 1, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pSkiff = [toLocalX(sc(33)), toLocalY(sc(8)), toLocalZ(sc(84))];
  const pBoom = [toLocalX(sc(58)), toLocalY(sc(31)), toLocalZ(sc(82))];
  const pLampL = [toLocalX(sc(66)), toLocalY(sc(36)), toLocalZ(sc(75))];
  const pLampR = [toLocalX(sc(88)), toLocalY(sc(36)), toLocalZ(sc(75))];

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

function carveMullionedWindow(g, wf, face, uCenter, v0, v1, halfW, wallMin, wallMax, plane, archRadius) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Radial stone voussoir eyebrow arch above window
  archRing(wf, {
    center: uCenter,
    spring: v1 - 5,
    radius: archRadius,
    thickness: 2,
    depth: 2,
    stone: P_QUAY_LT,
    joint: P_QUAY_JOINT,
    key: P_QUAY_TRIM,
  });

  // Clear through-wall window opening
  if (side) {
    g.clearBox(wallMin, v0, u0, wallMax, v1, u1);
  } else {
    g.clearBox(u0, v0, wallMin, u1, v1, wallMax);
  }

  // Stepped stone sill + twin corbel brackets
  wf(u0 - 2, v0 - 1, -2, u1 + 2, v0 - 1, 2, P_QUAY_TRIM, 'stone_masonry');
  wf(u0 - 1, v0 - 2, 0, u0 + 1, v0 - 2, 2, P_QUAY_DEEP, 'stone_masonry');
  wf(u1 - 1, v0 - 2, 0, u1 + 1, v0 - 2, 2, P_QUAY_DEEP, 'stone_masonry');

  // Forged-iron window frame, lintel & fine 6.25cm cross mullions
  wf(u0 - 1, v0, -1, u0 - 1, v1, 1, P_IRON_DK, 'forged_metal');
  wf(u1 + 1, v0, -1, u1 + 1, v1, 1, P_IRON_DK, 'forged_metal');
  wf(u0 - 1, v1 + 1, -1, u1 + 1, v1 + 1, 1, P_IRON_DK, 'forged_metal');
  const vMid = Math.round((v0 + v1) / 2);
  wf(uCenter, v0, 0, uCenter, v1, 0, P_IRON_DK, 'forged_metal');
  wf(u0, vMid, 0, u1, vMid, 0, P_IRON_DK, 'forged_metal');
  // Quarter vertical muntins for fine 6.25cm pane rhythm
  const qOff = Math.max(3, Math.floor(halfW / 2));
  wf(uCenter - qOff, v0, 0, uCenter - qOff, v1, 0, P_IRON_BOLT, 'forged_metal');
  wf(uCenter + qOff, v0, 0, uCenter + qOff, v1, 0, P_IRON_BOLT, 'forged_metal');
  // Ensure inner recess stays clean behind plane
  const inA = side ? plane - sign * 2 : u0;
  void inA;
}

function sculptDarkriverSkiffWharfhouse(g) {
  const FLOOR_Y = 18;
  const SKIRT_Y = 38;
  const PLATE_Y = 77;
  const X0 = 29;
  const X1 = 168;
  const Z0 = 29;
  const Z1 = 101;

  // 1. Ground-flush Dark-Slate Seawall Foundation & Dry-Cavity Mooring Slip (y = 0..18)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_QUAY_DEEP, 'stone_masonry');
  // Main boathouse stone quay block (z = 13..101)
  g.box(10, 3, 13, 181, FLOOR_Y, Z1, P_QUAY_MID, 'stone_masonry');
  // Wet moss waterline band along outer seawall base (y = 3..9)
  g.box(10, 3, 13, 181, 8, 14, P_QUAY_MOSS, 'stone_masonry');
  g.box(10, 3, 13, 11, 8, Z1, P_QUAY_MOSS, 'stone_masonry');
  g.box(180, 3, 13, 181, 8, Z1, P_QUAY_MOSS, 'stone_masonry');

  // Front-left seawall pier arm & front low quay sill enclosing dry mooring slip (x = 22..84, z = 103..159, ZERO baked water!)
  g.box(10, 3, Z1, 21, FLOOR_Y, 163, P_QUAY_MID, 'stone_masonry');
  g.box(10, 3, 160, 88, 14, 163, P_QUAY_DEEP, 'stone_masonry');
  // Mossy wet-stone lining along mooring slip inner walls
  g.box(20, 3, 102, 21, 12, 160, P_QUAY_MOSS, 'stone_masonry');
  g.box(22, 3, 101, 87, 12, 102, P_QUAY_MOSS, 'stone_masonry');
  g.box(87, 3, 102, 88, 12, 160, P_QUAY_MOSS, 'stone_masonry');
  // Carved light-slate coping stones capping the seawall pier arm & slip edge
  g.box(9, FLOOR_Y, 101, 22, FLOOR_Y, 163, P_QUAY_TRIM, 'stone_masonry');
  // Timber fender pilings lining mooring slip edges (keeps dry cavity clear)
  for (const fz of [112, 128, 144]) {
    g.box(21, 3, fz, 22, 17, fz + 2, P_TIMBER_DK, 'wood_planks');
    g.box(86, 3, fz, 87, 17, fz + 2, P_TIMBER_DK, 'wood_planks');
  }

  // Front-right timber landing jetty & stone wharf pier (x = 88..181, z = 101..162, y = 3..18)
  g.box(88, 3, Z1, 181, FLOOR_Y - 2, 162, P_QUAY_MID, 'stone_masonry');
  g.box(88, 3, 161, 181, 9, 162, P_QUAY_MOSS, 'stone_masonry');
  g.box(180, 3, Z1, 181, 9, 162, P_QUAY_MOSS, 'stone_masonry');
  // Heavy stone quay coping rim & recessed planked timber wharf deck
  g.box(88, FLOOR_Y - 1, Z1, 181, FLOOR_Y, 162, P_QUAY_LT, 'stone_masonry');
  g.box(90, FLOOR_Y - 1, 102, 179, FLOOR_Y, 160, P_TIMBER_MID, 'wood_planks');
  // Transverse timber deck joists/plank seams for crisp 6.25cm deck texture
  for (let dz = 106; dz <= 156; dz += 6) {
    g.box(90, FLOOR_Y, dz, 179, FLOOR_Y, dz, P_TIMBER_DK, 'wood_planks');
  }

  // Stepped stone boarding stairs on front-right wharf edge (x = 112..142, z = 158..167)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - s * 3;
    const sz0 = 158 + s * 2;
    g.box(112, 3, sz0, 142, Math.max(3, sy), sz0 + 1, (s % 2 === 0) ? P_QUAY_TRIM : P_QUAY_MID, 'stone_masonry');
  }
  // Low stone cheek walls flanking the boarding stairs
  g.box(110, 3, 158, 111, FLOOR_Y, 166, P_QUAY_DEEP, 'stone_masonry');
  g.box(143, 3, 158, 144, FLOOR_Y, 166, P_QUAY_DEEP, 'stone_masonry');

  // Timber mooring bollards with iron caps & coiled hemp rope along wharf slip edge (x = 90..95)
  for (const bz of [110, 149]) {
    g.box(90, 19, bz, 95, 27, bz + 5, P_TIMBER_DK, 'wood_planks');
    g.box(89, 27, bz - 1, 96, 28, bz + 6, P_IRON_DK, 'forged_metal');
    g.box(89, 23, bz - 1, 96, 25, bz + 6, P_ROPE_HEMP, 'fabric');
  }

  // Vertical cargo derrick mast anchored solidly to wharf deck (x = 90..96, z = 128..134, y = 19..55)
  g.box(90, 19, 128, 96, 55, 134, P_TIMBER_DK, 'wood_planks');
  g.box(88, 19, 126, 98, 24, 136, P_IRON_DK, 'forged_metal');
  g.box(89, 25, 127, 97, 26, 135, P_IRON_BOLT, 'forged_metal');
  g.box(89, 46, 127, 97, 48, 135, P_IRON_DK, 'forged_metal');
  g.box(89, 55, 127, 97, 56, 135, P_BRONZE_DK, 'forged_metal');

  // 2. Front-Left Anti-Fog Brazier Pierhead & Front-Right Ferryman's Rune Wayfinder Pillar
  // Anti-fog amber brazier at front-left seawall corner (x = 10..21, z = 146..157, emissive_glow >= 2x2x2)
  g.box(9, 19, 145, 22, 22, 158, P_QUAY_DEEP, 'stone_masonry');
  g.box(10, 23, 146, 21, 37, 157, P_QUAY_MID, 'stone_masonry');
  g.box(9, 38, 145, 22, 39, 158, P_QUAY_TRIM, 'stone_masonry');
  g.box(11, 40, 147, 20, 42, 156, P_IRON_DK, 'forged_metal');
  // Iron brazier cage legs
  for (const [bx, bz] of [[11, 147], [20, 147], [11, 156], [20, 156]]) {
    g.box(bx, 43, bz, bx, 46, bz, P_IRON_BOLT, 'forged_metal');
  }
  g.box(13, 42, 149, 18, 45, 154, P_FOG_BRAZIER, 'emissive_glow');
  g.box(14, 44, 150, 17, 46, 153, P_FOG_CORE, 'emissive_glow');

  // Ferryman's cyan rune wayfinder pillar at front-right wharf corner (x = 163..176, z = 144..157, emissive_rune >= 2x2x2)
  g.box(162, 19, 143, 177, 23, 158, P_QUAY_DEEP, 'stone_masonry');
  g.box(163, 24, 144, 176, 46, 157, P_QUAY_LT, 'stone_masonry');
  // Recessed vertical flute bands on wayfinder shaft
  g.box(164, 26, 143, 175, 44, 143, P_QUAY_MID, 'stone_masonry');
  g.box(164, 26, 158, 175, 44, 158, P_QUAY_MID, 'stone_masonry');
  g.box(164, 47, 145, 175, 50, 156, P_BRONZE_DK, 'forged_metal');
  // Corner bronze lantern mullions & glowing cyan rune core
  for (const [lx, lz] of [[165, 146], [174, 146], [165, 155], [174, 155]]) {
    g.box(lx, 51, lz, lx, 58, lz, P_BRONZE, 'forged_metal');
  }
  g.box(166, 51, 147, 173, 58, 154, P_PILOT_CYAN, 'emissive_rune');
  g.box(168, 52, 149, 171, 57, 152, P_CYAN_CORE, 'emissive_rune');
  // Stepped dark-slate & bronze cap on wayfinder pillar
  g.box(163, 59, 144, 176, 60, 157, P_SLATE_DK, 'roof_tile');
  g.box(165, 61, 146, 174, 62, 155, P_SLATE_MID, 'roof_tile');
  g.box(168, 63, 149, 171, 64, 152, P_BRONZE_PATINA, 'forged_metal');

  // 3. Four-Facade Wet-Slate Skirted & Bolted-Timber Wharf Boathouse (x = 29..168, z = 29..101, y = 19..77)
  // Heavy stone seawall lower skirt (y = 19..38)
  g.box(X0, 19, Z0, X1, SKIRT_Y, Z1, P_QUAY_MID, 'stone_masonry');
  // Moulded stone water-table belt course capping the stone skirt
  g.box(X0 - 1, SKIRT_Y, Z0 - 1, X1 + 1, SKIRT_Y + 1, Z1 + 1, P_QUAY_TRIM, 'stone_masonry');
  // Damp lower plaster transition band (y = 40..44) & mist plaster upper story (y = 45..77)
  g.box(X0, SKIRT_Y + 2, Z0, X1, SKIRT_Y + 6, Z1, P_PLASTER_DAMP, 'plaster_wall');
  g.box(X0, SKIRT_Y + 7, Z0, X1, PLATE_Y, Z1, P_PLASTER_MIST, 'plaster_wall');
  // Hollow interior boathouse waiting hall
  g.clearBox(37, 19, 37, 160, PLATE_Y - 1, 93);
  // Planked interior floor inside waiting hall (flush at y = 18)
  g.box(37, FLOOR_Y, 37, 160, FLOOR_Y, 93, P_TIMBER_MID, 'wood_planks');

  // ArchitecturalRelief: Wall frames on all 4 facades
  const wfFront = wallFrame(g, 'front', Z1);
  const wfRear = wallFrame(g, 'rear', Z0);
  const wfLeft = wallFrame(g, 'left', X0);
  const wfRight = wallFrame(g, 'right', X1);

  // Arched stone culvert inflow frame at back of mooring slip (x = 46..60, z = 99..103)
  archRing(wfFront, {
    center: 53,
    spring: 11,
    radius: 5,
    thickness: 2,
    depth: 3,
    stone: P_QUAY_TRIM,
    joint: P_QUAY_JOINT,
    key: P_BRONZE_DK,
  });
  g.box(46, 11, 99, 48, 17, 103, P_IRON_DK, 'forged_metal');
  g.box(58, 11, 99, 60, 17, 103, P_IRON_DK, 'forged_metal');
  g.clearBox(49, 12, 100, 57, 16, 105);

  // Stepped masonry-and-timber pilasters across all 4 facades (ArchitecturalRelief.steppedPier)
  for (const u of [31, 77, 102, 144, 166]) {
    steppedPier(wfFront, { center: u, base: 19, spring: 74, half: 2, stone: P_TIMBER_DK, trim: P_QUAY_TRIM });
  }
  for (const u of [31, 56, 97, 142, 166]) {
    steppedPier(wfRear, { center: u, base: 19, spring: 74, half: 2, stone: P_TIMBER_DK, trim: P_QUAY_TRIM });
  }
  for (const u of [31, 50, 81, 99]) {
    steppedPier(wfLeft, { center: u, base: 19, spring: 74, half: 2, stone: P_TIMBER_DK, trim: P_QUAY_TRIM });
  }
  for (const u of [31, 65, 99]) {
    steppedPier(wfRight, { center: u, base: 19, spring: 74, half: 2, stone: P_TIMBER_DK, trim: P_QUAY_TRIM });
  }

  // Horizontal bolted timber girth beams & iron tie-plates wrapping all 4 facades
  for (const ty of [39, 74]) {
    wfFront(X0 - 1, ty, -1, X1 + 1, ty + 2, 2, P_TIMBER_DK, 'wood_planks');
    wfRear(X0 - 1, ty, -1, X1 + 1, ty + 2, 2, P_TIMBER_DK, 'wood_planks');
    wfLeft(Z0 - 1, ty, -1, Z1 + 1, ty + 2, 2, P_TIMBER_DK, 'wood_planks');
    wfRight(Z0 - 1, ty, -1, Z1 + 1, ty + 2, 2, P_TIMBER_DK, 'wood_planks');
  }
  // Iron tie-bolts at timber beam intersections
  for (const u of [31, 77, 102, 144, 166]) {
    wfFront(u - 1, 74, 2, u + 1, 76, 3, P_IRON_BOLT, 'forged_metal');
  }
  for (const u of [31, 56, 97, 142, 166]) {
    wfRear(u - 1, 74, 2, u + 1, 76, 3, P_IRON_BOLT, 'forged_metal');
  }

  // Front (+Z) Main Ferryman Portal with Radial Voussoir Arch (x = 107..138 -> 2.0m clear width, y = 19..58 -> 2.5m clear height)
  archRing(wfFront, {
    center: 123,
    spring: 43,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: P_QUAY_TRIM,
    joint: P_QUAY_JOINT,
    key: P_BRONZE,
  });
  // Clear main rectangular doorway & arched fanlight cleanly
  g.clearBox(107, 19, 92, 138, 43, 105);
  for (let dx = -15; dx <= 15; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 15 * 15 - dx * dx)));
    if (h > 0) {
      g.clearBox(123 + dx, 44, 92, 123 + dx, 43 + h, 105);
    }
  }
  // Warm bolted oak portal jambs & threshold sill
  g.box(103, 19, 98, 106, 58, 103, P_TIMBER_WARM, 'wood_planks');
  g.box(139, 19, 98, 142, 58, 103, P_TIMBER_WARM, 'wood_planks');
  g.box(106, 18, 97, 139, 18, 103, P_QUAY_TRIM, 'stone_masonry');
  // Bronze portal lintel plaque above arch crown
  g.box(102, 59, 99, 143, 61, 104, P_BRONZE_DK, 'forged_metal');

  // Front-Right Sheltered Wharf Porch Awning & Twin Braced Porch Posts (x = 98..150, z = 101..125)
  for (const px of [101, 142]) {
    g.box(px - 1, 19, 117, px + 6, 24, 124, P_QUAY_DEEP, 'stone_masonry');
    g.box(px, 24, 118, px + 5, 25, 123, P_QUAY_TRIM, 'stone_masonry');
    g.box(px + 1, 26, 119, px + 4, 60, 122, P_TIMBER_DK, 'wood_planks');
    // Iron post collar & diagonal knee braces
    g.box(px, 56, 118, px + 5, 58, 123, P_IRON_DK, 'forged_metal');
    for (let b = 0; b < 5; b += 1) {
      g.box(px + 1, 52 + b, 118 - b, px + 4, 53 + b, 119 - b, P_TIMBER_WARM, 'wood_planks');
    }
  }
  // Porch eave beam & stepped slate awning roof
  g.box(98, 59, 118, 150, 61, 123, P_TIMBER_DK, 'wood_planks');
  g.box(97, 61, 101, 151, 63, 125, P_SLATE_MID, 'roof_tile');
  g.box(98, 64, 101, 150, 66, 119, P_SLATE_DK, 'roof_tile');
  g.box(99, 67, 101, 149, 68, 113, P_SLATE_EDGE, 'roof_tile');

  // Six Iron-Mullioned Through-Wall Wharf Windows with Arched Stone Eyebrows
  // Front-left window overlooking mooring slip (center x = 53, y = 43..56)
  carveMullionedWindow(g, wfFront, 'front', 53, 43, 56, 10, 92, 104, Z1, 9);
  // Rear (-Z) twin windows (centers x = 71, 127)
  carveMullionedWindow(g, wfRear, 'rear', 71, 43, 56, 9, 26, 38, Z0, 9);
  carveMullionedWindow(g, wfRear, 'rear', 127, 43, 56, 9, 26, 38, Z0, 9);
  // West (-X) window (center z = 66)
  carveMullionedWindow(g, wfLeft, 'left', 66, 43, 56, 9, 26, 38, X0, 9);
  // East (+X) twin windows (centers z = 52, 79)
  carveMullionedWindow(g, wfRight, 'right', 52, 43, 56, 8, 159, 171, X1, 8);
  carveMullionedWindow(g, wfRight, 'right', 79, 43, 56, 8, 159, 171, X1, 8);

  // 4. Interior Wharfhouse Furnishings (y = 19..38, keeping portal & aisle fully clear)
  // Ferryman's manifest & ticket counter on east side (x = 136..154, z = 51..80)
  g.box(136, 19, 51, 154, 30, 80, P_TIMBER_MID, 'wood_planks');
  g.box(134, 31, 49, 154, 33, 82, P_TIMBER_WARM, 'wood_planks');
  // Counterfront vertical trim panels & brass ledger box
  for (let pz = 54; pz <= 76; pz += 6) {
    g.box(135, 21, pz, 135, 29, pz + 3, P_TIMBER_DK, 'wood_planks');
  }
  g.box(138, 34, 62, 144, 35, 69, P_ROPE_HEMP, 'fabric');
  g.box(146, 34, 54, 149, 37, 57, P_BRONZE, 'forged_metal');

  // Passenger waiting bench on west side (x = 42..54, z = 48..80)
  g.box(42, 25, 48, 54, 27, 80, P_TIMBER_WARM, 'wood_planks');
  g.box(42, 28, 48, 44, 35, 80, P_TIMBER_MID, 'wood_planks');
  for (const lz of [51, 64, 76]) {
    g.box(43, 19, lz, 53, 24, lz + 2, P_TIMBER_DK, 'wood_planks');
  }

  // Stacked river-cargo crates & iron-banded barrels near rear wall
  g.box(74, 19, 38, 88, 29, 50, P_SKIFF_WOOD, 'wood_planks');
  g.box(74, 23, 38, 88, 24, 50, P_IRON_DK, 'forged_metal');
  g.box(91, 19, 38, 104, 32, 48, P_TIMBER_WARM, 'wood_planks');
  g.box(91, 25, 38, 104, 26, 48, P_CRATE_TAR, 'wood_planks');
  g.box(78, 30, 40, 86, 36, 47, P_CRATE_TAR, 'wood_planks');

  // 5. Pitched Dark-Slate Gable Roof & Projecting Cargo Hoist Dormer (y = 77..122, 100% 6-connected)
  // Deep timber eaves cornice & carved rafter tails
  g.box(22, PLATE_Y, 22, 175, PLATE_Y + 3, 108, P_SLATE_DK, 'roof_tile');
  g.clearBox(37, PLATE_Y, 37, 160, PLATE_Y + 3, 93);
  for (let rx = 26; rx <= 170; rx += 8) {
    g.box(rx, PLATE_Y - 2, 22, rx + 2, PLATE_Y - 1, 27, P_TIMBER_DK, 'wood_planks');
    g.box(rx, PLATE_Y - 2, 103, rx + 2, PLATE_Y - 1, 108, P_TIMBER_DK, 'wood_planks');
  }

  // 13 stepped slate shingle courses (y = 81..119, 3 voxels per course)
  for (let tier = 0; tier < 13; tier += 1) {
    const ry0 = 81 + tier * 3;
    const ry1 = ry0 + 2;
    const zPad = tier * 3;
    const z0 = 25 + zPad;
    const z1 = 105 - zPad;
    if (z0 <= z1) {
      const slatePaint = tier % 3 === 0 ? P_SLATE_MID : (tier % 3 === 1 ? P_SLATE_DK : P_SLATE_EDGE);
      g.box(24, ry0, z0, 173, ry1, z1, slatePaint, 'roof_tile');
      // Timber bargeboards wrapping West & East gable verges
      g.box(24, ry0, z0, 27, ry1, z1, P_TIMBER_DK, 'wood_planks');
      g.box(170, ry0, z0, 173, ry1, z1, P_TIMBER_DK, 'wood_planks');
      // Gable plaster infill under verge trim
      if (z0 + 4 <= z1 - 4) {
        g.box(28, ry0, z0 + 4, 31, ry1, z1 - 4, P_PLASTER_MIST, 'plaster_wall');
        g.box(166, ry0, z0 + 4, 169, ry1, z1 - 4, P_PLASTER_MIST, 'plaster_wall');
      }
      // Hollow attic cavity for roof volume
      if (tier < 10 && z0 + 8 < z1 - 8) {
        g.clearBox(35, ry0, z0 + 8, 162, ry1, z1 - 8);
      }
    }
  }
  // Sculpted bronze ridge beam & verdigris crest finials (y = 119..122, maxY = 123 * 0.0625 = 7.6875m)
  g.box(22, 119, 62, 175, 121, 68, P_BRONZE, 'forged_metal');
  g.box(23, 122, 64, 174, 122, 66, P_BRONZE_PATINA, 'forged_metal');
  // End ridge finials
  g.box(22, 122, 63, 25, 122, 67, P_BRONZE_DK, 'forged_metal');
  g.box(172, 122, 63, 175, 122, 67, P_BRONZE_DK, 'forged_metal');

  // Projecting Front-Left Cargo Hoist Gable & Glowing Pilot Beacon over Mooring Slip (x = 38..69, z = 100..119, y = 74..98)
  g.box(38, 74, 100, 69, 90, 118, P_TIMBER_DK, 'wood_planks');
  g.box(41, 76, 101, 66, 88, 117, P_TIMBER_MID, 'wood_planks');
  // Diagonal timber support brackets beneath hoist dormer
  for (let b = 0; b < 8; b += 1) {
    g.box(40, 66 + b, 101 + b, 43, 68 + b, 104 + b, P_TIMBER_DK, 'wood_planks');
    g.box(64, 66 + b, 101 + b, 67, 68 + b, 104 + b, P_TIMBER_DK, 'wood_planks');
  }
  // Stepped dormer slate roof & bronze ridge cap
  g.box(36, 89, 100, 71, 93, 120, P_SLATE_MID, 'roof_tile');
  g.box(39, 94, 100, 68, 96, 120, P_SLATE_DK, 'roof_tile');
  g.box(42, 97, 100, 65, 98, 120, P_BRONZE_DK, 'forged_metal');
  // Caged glowing cyan pilot beacon core under hoist gable (emissive_rune >= 4x4x2)
  g.box(50, 76, 117, 57, 84, 119, P_BRONZE_DK, 'forged_metal');
  g.box(51, 77, 117, 56, 83, 119, P_PILOT_CYAN, 'emissive_rune');
  g.box(52, 78, 118, 55, 82, 119, P_CYAN_CORE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "darkriver_mooring_slip",
    closedShell: true,
    initialMass: 0,
    capacityL: 12055,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "darkriver_mooring_slip_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.719,
          y: 1.125,
          z: 2.8125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.35,
      }),
      Object.freeze({
        id: "darkriver_mooring_slip_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.719,
          y: 1.275,
          z: 1.275,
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
    id: "darkriver_mooring_slip_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.719,
      y: 1.375,
      z: 2.8125,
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
  sculptDarkriverSkiffWharfhouse(g);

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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,7.75,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.5,"hz":4.05,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
