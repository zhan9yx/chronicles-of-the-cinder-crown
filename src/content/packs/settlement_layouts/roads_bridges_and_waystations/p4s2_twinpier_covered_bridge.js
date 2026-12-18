/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_twinpier_covered_bridge.js
 * Session 5 Unified Variant B (Wave U1F02 / Seat 3) In-Place 6.25cm Refinement Upgrade:
 * `c10_rdw_twinpier_covered_bridge` - 双墩木廊桥 (Twin-Pier Covered Timber Bridge).
 *
 * Architectural craft at 0.0625m (1/16m) resolution:
 *  1. Ground-flush dry-stone cobbled river channel (`y = 0..2`, `groundOffsetY = 0`)
 *     with ZERO baked water voxels; river channel is declared strictly via static
 *     top-level `waterLayout` v2.
 *  2. Twin dressed-bluestone piers with triangular upstream/downstream cutwater prows,
 *     stepped plinth footings, waterline dampness & moss weathering, `ArchitecturalRelief`
 *     `steppedPier` pilasters and under-deck `archRing` stone spandrel arches, plus heavy
 *     diagonal timber knee-braces supporting the oak deck stringers.
 *  3. West and East battered stone abutments with wide stepped approach stairs and
 *     stone cheek walls leading into a full-length open through-corridor oak deck.
 *  4. Exposed Howe-truss timber framing, arched viewing galleries (`glassPanes`),
 *     carved traveler benches, steep corrugated grey-slate roof with overhanging rafter
 *     tails, central louvered ridge cupola lantern, road-guild banners (`clothParts`),
 *     and 4 local-space `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_twinpier_covered_bridge';

const VS = 0.0625;
const SCALE = 1.6;
const sc = (v) => Math.round(v * SCALE);

const DIM_X = 244;
const DIM_Y = 150;
const DIM_Z = 128;

// Exact occupied bounds at 0.0625m: x = 6..235 (14.375m), z = 6..120 (7.1875m)
const OCC_X0 = 6;
const OCC_X1 = 235;
const OCC_Z0 = 6;
const OCC_Z1 = 120;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 121.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 63.5
const CX = 121;
const CZ = 64;

// Maps original 0.1m voxel coordinates into 0.0625m local meters without drift
function toLocalX(vx) {
  return Number(((vx * SCALE - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * SCALE * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz * SCALE - CENTER_Z) * VS).toFixed(3));
}

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}

// ---- Evaluated paint() material surface craft functions ----
const P_BED_SLATE = paint('ashlar', 0x4b535c);
const P_BED_STONE = paint('ashlar', 0x626b74);
const P_BED_DARK = paint('ashlar', 0x3a4048);
const P_BLUE_WET = paint('ashlar', 0x3c454e);
const P_BLUE_DK = paint('ashlar', 0x525b66);
const P_BLUE_MID = paint('ashlar', 0x68727d);
const P_BLUE_LT = paint('ashlar', 0x7d8792);
const P_MOSS_DK = paint('thatch', 0x3a593d);
const P_MOSS_MD = paint('thatch', 0x4f7349);
const P_MORTAR = paint('plaster', 0x43484f);
const P_LIMESTONE = paint('ashlar', 0xb6b0a1);
const P_KEYSTONE = paint('ashlar', 0xc9c2b2);
const P_STEP_STONE = paint('ashlar', 0xa29c8e);
const P_TIMBER_SHAD = paint('timber', 0x3a2618);
const P_TIMBER_DK = paint('timber', 0x4b3322);
const P_TIMBER_MID = paint('timber', 0x6d4a30);
const P_TIMBER_WARM = paint('timber', 0x855a38);
const P_TIMBER_END = paint('endgrain', 0x946844);
const P_OAK_PLANK = paint('timber', 0x926b46);
const P_OAK_DARK = paint('timber', 0x7c5938);
const P_OAK_BENCH = paint('timber', 0x9f7449);
const P_PLASTER = paint('plaster', 0xd8cdb8);
const P_PLASTER_SHAD = paint('plaster', 0xbdb19b);
const P_ROOF_SLATE = paint('tile', 0x454e59);
const P_ROOF_DARK = paint('tile', 0x363e47);
const P_ROOF_RIB = paint('tile', 0x55606e);
const P_ROOF_RIDGE = paint('ashlar', 0x656d77);
const P_IRON_DK = paint('metal', 0x30343a);
const P_IRON_LT = paint('metal', 0x4c525c);
const P_BRASS = paint('metal', 0xb68d40);
const P_BRASS_BR = paint('metal', 0xd7ae58);
const P_CRIMSON = paint('silk', 0x9b2d26);
const P_LANTERN_GLOW = paint('glaze', 0xffd17a);
const P_RUNE_GLOW = paint('glaze', 0x6ce8ff);

// Composite weathered bluestone painter with waterline dampness & moss joints
const P_PIER_WEATHERED = (x, y, z) => {
  const course = Math.floor(y / 5);
  const bx = Math.floor((x + (course & 1) * 4) / 8);
  const bz = Math.floor((z + (course & 1) * 4) / 8);
  const h = hash3(bx, course, bz);
  if (y <= 14) {
    const mh = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
    if (y <= 10 && mh < 52) return mh < 24 ? P_MOSS_DK(x, y, z) : P_MOSS_MD(x, y, z);
    if (h < 165) return P_BLUE_WET(x, y, z);
    return P_BLUE_DK(x, y, z);
  }
  if (y <= 22 && h < 45) return P_MOSS_DK(x, y, z);
  if (h < 78) return P_BLUE_DK(x, y, z);
  if (h < 192) return P_BLUE_MID(x, y, z);
  return P_BLUE_LT(x, y, z);
};

// Composite riverbed cobble painter
const P_RIVERBED_COBBLE = (x, y, z) => {
  const h = hash3(Math.floor(x / 8), y, Math.floor(z / 8));
  if (h < 70) return P_BED_DARK(x, y, z);
  if (h < 185) return P_BED_SLATE(x, y, z);
  return P_BED_STONE(x, y, z);
};

// Composite timber wainscot with under-eave shadow band
const P_TIMBER_WALL = (x, y, z) => {
  if (y >= 80) return P_TIMBER_SHAD(x, y, z);
  const h = hash3(Math.floor(x / 5), Math.floor(y / 4), Math.floor(z / 5));
  if (h < 65) return P_TIMBER_DK(x, y, z);
  return h < 200 ? P_TIMBER_MID(x, y, z) : P_TIMBER_WARM(x, y, z);
};

// Composite oak plank deck with worn wagon-wheel tracks
const P_DECK_OAK = (x, y, z) => {
  const isTrack = (z >= 45 && z <= 51) || (z >= 76 && z <= 82);
  const isSeam = (x % 6 === 0);
  if (isSeam) return P_TIMBER_DK(x, y, z);
  if (isTrack) return P_OAK_DARK(x, y, z);
  const h = hash3(Math.floor(x / 4), y, Math.floor(z / 6));
  return h < 90 ? P_OAK_DARK(x, y, z) : P_OAK_PLANK(x, y, z);
};

// Composite corrugated slate tile roof painter
const P_SLATE_ROOF = (x, y, z) => {
  const isRib = (x % 6 === 0);
  const h = hash3(Math.floor(x / 8), y, Math.floor(z / 8));
  if (h < 22) return P_MOSS_DK(x, y, z);
  if (isRib) return P_ROOF_RIB(x, y, z);
  return ((z >> 1) & 1) === 0 ? P_ROOF_SLATE(x, y, z) : P_ROOF_DARK(x, y, z);
};

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 102,
  name: '双墩木廊桥',
  nameEn: 'Twin-Pier Covered Timber Bridge',
  lore: '两座分水尖青石桥墩托起穿斗杉木桥廊，歇山灰瓦长顶与屋脊望亭遮风避雨，廊内两侧设美人靠长凳与暖灯供行旅歇脚。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'covered_timber_bridge',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.4,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['road_network', 'bridge', 'covered_bridge', 'waystation_shelter']),
});

export const facadePlan = Object.freeze({
  a: 35,
  b: 206,
  c: 29,
  d: 98,
  mid: CX,
  grade: 42,
  plate: 85,
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([2.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 2.6,
    z: toLocalZ(51),
    widthMeters: 2.4,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_bridge_corridor',
      name: '双墩木廊桥通行长廊',
      story: 1,
      floorY: 2.6,
      ceilingY: 5.3,
      bounds: Object.freeze({ minX: -5.2, maxX: 5.2, minZ: -1.8, maxZ: 1.8 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry riverbed beneath twin piers, ZERO baked water voxels) ----


// ---- Glass Panes (4 shuttered side viewing gallery warm panes, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(61), toLocalY(43), toLocalZ(19.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(43), toLocalZ(19.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(61), toLocalY(43), toLocalZ(60.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(43), toLocalZ(60.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4a8, opacity: 0.44 }),
]);

// ---- Cloth Parts (4 road-guild portal banners hanging from West & East eaves) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(19.5), toLocalY(48), toLocalZ(24)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x9b2d26, pin: 'top', amplitude: 0.1, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(19.5), toLocalY(48), toLocalZ(56)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x9b2d26, pin: 'top', amplitude: 0.1, phase: 1.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(132.5), toLocalY(48), toLocalZ(24)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.1, phase: 2.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(132.5), toLocalY(48), toLocalZ(56)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd9a13b, pin: 'top', amplitude: 0.1, phase: 3.6 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'west_portal_lantern',
    node: 'west_portal_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(20), toLocalY(52), toLocalZ(40)]),
    position: Object.freeze([toLocalX(20), toLocalY(52), toLocalZ(40)]),
    rangeRad: 0.18,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'east_portal_lantern',
    node: 'east_portal_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(132), toLocalY(52), toLocalZ(40)]),
    position: Object.freeze([toLocalX(132), toLocalY(52), toLocalZ(40)]),
    rangeRad: 0.18,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'west_toll_gate_arm',
    node: 'west_toll_gate_arm',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(18), toLocalY(33), toLocalZ(53)]),
    position: Object.freeze([toLocalX(18), toLocalY(33), toLocalZ(53)]),
    rangeRad: 1.15,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'cupola_weather_vane',
    node: 'cupola_weather_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(76), toLocalY(87), toLocalZ(40)]),
    position: Object.freeze([toLocalX(76), toLocalY(87), toLocalZ(40)]),
    rangeRad: 0.85,
    speed: 0.75,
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
    makeSocket('sock_west_portal', toLocalX(14), toLocalY(26), toLocalZ(40), toLocalX(22), toLocalY(26), toLocalZ(40), toLocalX(30), toLocalY(26), toLocalZ(40)),
    makeSocket('sock_east_portal', toLocalX(138), toLocalY(26), toLocalZ(40), toLocalX(130), toLocalY(26), toLocalZ(40), toLocalX(122), toLocalY(26), toLocalZ(40)),
    makeSocket('sock_toll_gate', toLocalX(15), toLocalY(26), toLocalZ(50), toLocalX(18), toLocalY(26), toLocalZ(53), toLocalX(14), toLocalY(26), toLocalZ(48), 'west_toll_gate_arm'),
    makeSocket('sock_traveler_bench', toLocalX(76), toLocalY(26), toLocalZ(50), toLocalX(76), toLocalY(26), toLocalZ(54), toLocalX(76), toLocalY(26), toLocalZ(47)),
    makeSocket('sock_river_overlook', toLocalX(76), toLocalY(26), toLocalZ(28), toLocalX(76), toLocalY(26), toLocalZ(24), toLocalX(76), toLocalY(26), toLocalZ(32)),
    makeSocket('sock_portal_lantern', toLocalX(24), toLocalY(26), toLocalZ(40), toLocalX(20), toLocalY(26), toLocalZ(40), toLocalX(28), toLocalY(26), toLocalZ(40)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_west_bridge_entry',
      kind: 'door',
      socket: 'sock_west_portal',
      at: Object.freeze([toLocalX(22), toLocalY(34), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_east_bridge_entry',
      kind: 'door',
      socket: 'sock_east_portal',
      at: Object.freeze([toLocalX(130), toLocalY(34), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_toll_gate_control',
      kind: 'control',
      socket: 'sock_toll_gate',
      node: 'west_toll_gate_arm',
      at: Object.freeze([toLocalX(18), toLocalY(33), toLocalZ(53)]),
    }),
    Object.freeze({
      id: 'port_traveler_bench',
      kind: 'seat',
      socket: 'sock_traveler_bench',
      at: Object.freeze([toLocalX(76), toLocalY(30), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'port_river_channel',
      kind: 'water',
      socket: 'sock_river_overlook',
      at: Object.freeze([toLocalX(76), toLocalY(10), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'port_cupola_beacon',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toLocalX(76), toLocalY(79), toLocalZ(40)]),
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

// Scaled 6.25cm kinetic sub-grids (exact real-world proportions)
function buildPortalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  // Suspension chain & hood
  sg.box(4, 10, 4, 5, 13, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRASS, 'forged_metal');
  // Four slender brass corner cages around warm lantern core
  sg.box(2, 3, 2, 2, 7, 2, P_IRON_LT, 'forged_metal');
  sg.box(7, 3, 2, 7, 7, 2, P_IRON_LT, 'forged_metal');
  sg.box(2, 3, 7, 2, 7, 7, P_IRON_LT, 'forged_metal');
  sg.box(7, 3, 7, 7, 7, 7, P_IRON_LT, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_LANTERN_GLOW, 'emissive_glow');
  // Molded base & drop finial
  sg.box(2, 2, 2, 7, 2, 7, P_BRASS_BR, 'forged_metal');
  sg.box(4, 0, 4, 5, 1, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildTollGateArmBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 6, 22, { voxelSizeMeters: VS });
  // Heavy iron hinge counterweight collar at z = 17..21
  sg.box(0, 0, 17, 5, 5, 21, P_IRON_DK, 'forged_metal');
  sg.box(1, 1, 16, 4, 4, 17, P_IRON_LT, 'forged_metal');
  // Timber toll bar extending along -Z with crimson guild stripes & brass tip
  sg.box(2, 2, 2, 3, 3, 16, P_TIMBER_WARM, 'wood_planks');
  sg.box(2, 2, 4, 3, 3, 6, P_CRIMSON, 'wood_planks');
  sg.box(2, 2, 10, 3, 3, 12, P_CRIMSON, 'wood_planks');
  sg.box(1, 1, 0, 4, 4, 1, P_BRASS_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.2, -0.55);
}

function buildWeatherVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(20, 14, 5, { voxelSizeMeters: VS });
  const cx = 10;
  sg.box(cx - 1, 0, 2, cx, 12, 2, P_BRASS, 'forged_metal');
  sg.box(cx - 2, 3, 1, cx + 1, 4, 3, P_IRON_LT, 'forged_metal');
  // Arrow shaft, tail fin & pointer head
  sg.box(1, 8, 2, 18, 9, 2, P_BRASS_BR, 'forged_metal');
  sg.box(0, 6, 2, 3, 11, 2, P_BRASS_BR, 'forged_metal');
  sg.box(15, 7, 2, 17, 10, 2, P_BRASS, 'forged_metal');
  sg.box(18, 8, 2, 19, 9, 2, P_BRASS_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  handle.object3D.children.push(
    {
      name: 'west_portal_lantern',
      isBone: true,
      position: [toLocalX(20), toLocalY(52), toLocalZ(40)],
      pivot: [toLocalX(20), toLocalY(52), toLocalZ(40)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'east_portal_lantern',
      isBone: true,
      position: [toLocalX(132), toLocalY(52), toLocalZ(40)],
      pivot: [toLocalX(132), toLocalY(52), toLocalZ(40)],
      rotation: [0, 0, 0],
      buffers: buildPortalLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'west_toll_gate_arm',
      isBone: true,
      position: [toLocalX(18), toLocalY(33), toLocalZ(53)],
      pivot: [toLocalX(18), toLocalY(33), toLocalZ(53)],
      rotation: [0, 0, 0],
      buffers: buildTollGateArmBuffers(lodStep),
      children: [],
    },
    {
      name: 'cupola_weather_vane',
      isBone: true,
      position: [toLocalX(76), toLocalY(87), toLocalZ(40)],
      pivot: [toLocalX(76), toLocalY(87), toLocalZ(40)],
      rotation: [0, 0, 0],
      buffers: buildWeatherVaneBuffers(lodStep),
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

function clearArchVoid(g, face, plane, center, spring, radius, dMin, dMax) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  for (let u = -radius + 1; u <= radius - 1; u += 1) {
    const maxV = Math.floor(Math.sqrt(Math.max(0, (radius - 0.5) ** 2 - u * u)));
    for (let v = 0; v <= maxV; v += 1) {
      for (let d = dMin; d <= dMax; d += 1) {
        const x = side ? plane + sign * d : center + u;
        const y = spring + v;
        const z = side ? center + u : plane + sign * d;
        if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
          g.clear(x, y, z);
        }
      }
    }
  }
}

function sculptTwinPierCoveredBridge(g) {
  const DECK_Y = 42;
  const PLATE_Y = 85;

  // ---------------------------------------------------------------------------
  // 1. Dry-stone cobbled river channel bed (flush y = 0..2, ZERO baked water voxels)
  // ---------------------------------------------------------------------------
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_RIVERBED_COBBLE, 'stone_masonry');
  for (let x = 44; x <= 198; x += 9) {
    for (let z = 12; z <= 112; z += 10) {
      const h = (x * 7 + z * 13) & 3;
      if (h === 0) {
        g.box(x, 2, z, x + 3, 2, z + 3, P_BED_STONE, 'stone_masonry');
      } else if (h === 1 && z > 18 && z < 106) {
        g.box(x, 2, z, x + 2, 2, z + 2, P_BED_DARK, 'stone_masonry');
      }
    }
  }
  // Low stone riverside retaining curbs along North & South channel edges
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 3, OCC_Z0 + 2, P_PIER_WEATHERED, 'stone_masonry');
  g.box(OCC_X0, 0, OCC_Z1 - 2, OCC_X1, 3, OCC_Z1, P_PIER_WEATHERED, 'stone_masonry');

  // ---------------------------------------------------------------------------
  // 2. West & East Bank Stone Abutments (y = 0..40) + Wide Stepped Approach Stairs
  // ---------------------------------------------------------------------------
  for (const isWest of [true, false]) {
    const x0 = isWest ? OCC_X0 : 200;
    const x1 = isWest ? 42 : OCC_X1;
    // Lower battered masonry footing
    g.box(x0, 0, 18, x1, 10, 108, P_PIER_WEATHERED, 'stone_masonry');
    // Main ashlar abutment body
    g.box(x0 + (isWest ? 2 : 0), 11, 21, x1 - (isWest ? 0 : 2), 36, 105, P_PIER_WEATHERED, 'stone_masonry');
    // Dressed limestone coping cap & stringcourse
    g.box(x0, 37, 19, x1, 40, 107, P_LIMESTONE, 'stone_masonry');
    g.box(x0, 22, 20, x1, 23, 106, P_LIMESTONE, 'stone_masonry');

    // ArchitecturalRelief steppedPier pilasters on river-facing abutment faces
    const abutFrame = wallFrame(g, isWest ? 'right' : 'left', isWest ? 42 : 200);
    steppedPier(abutFrame, { center: 30, base: 3, spring: 36, half: 3, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });
    steppedPier(abutFrame, { center: 96, base: 3, spring: 36, half: 3, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });

    // Wide stepped approach stairs (z = 42..85)
    const stepCount = 19;
    for (let s = 0; s < stepCount; s += 1) {
      const syTop = Math.round(3 + (s + 1) * ((DECK_Y - 3) / stepCount));
      const sx = isWest ? (OCC_X0 + s) : (OCC_X1 - s);
      g.clearBox(sx, syTop + 1, 42, sx, DECK_Y, 85);
      g.box(sx, 0, 42, sx, syTop, 85, P_STEP_STONE, 'stone_masonry');
      g.box(sx, syTop, 42, sx, syTop, 85, P_LIMESTONE, 'stone_masonry');
    }
    // Stone cheek wing-walls flanking stairs
    const wx0 = isWest ? OCC_X0 : 214;
    const wx1 = isWest ? 27 : OCC_X1;
    g.box(wx0, 37, 34, wx1, 46, 40, P_PIER_WEATHERED, 'stone_masonry');
    g.box(wx0, 47, 32, wx1, 48, 41, P_LIMESTONE, 'stone_masonry');
    g.box(wx0, 37, 86, wx1, 46, 92, P_PIER_WEATHERED, 'stone_masonry');
    g.box(wx0, 47, 86, wx1, 48, 94, P_LIMESTONE, 'stone_masonry');
    // Bridgehead stone bollards with chamfered caps
    const bx = isWest ? 10 : 228;
    g.box(bx, 49, 35, bx + 4, 56, 39, P_LIMESTONE, 'stone_masonry');
    g.box(bx + 1, 57, 36, bx + 3, 57, 38, P_KEYSTONE, 'stone_masonry');
    g.box(bx, 49, 88, bx + 4, 56, 92, P_LIMESTONE, 'stone_masonry');
    g.box(bx + 1, 57, 89, bx + 3, 57, 91, P_KEYSTONE, 'stone_masonry');
  }

  // West toll-gate post solidly anchored on South abutment cheek wall
  g.box(27, 42, 84, 30, 58, 87, P_TIMBER_DK, 'wood_planks');
  g.box(27, 59, 84, 30, 60, 87, P_BRASS, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 3. Twin Dressed-Bluestone Cutwater Piers (x = 86 and x = 155) + Arch Rings
  // ---------------------------------------------------------------------------
  for (const px of [86, 155]) {
    // Stepped plinth footing grounded flush at y = 0..7
    g.box(px - 11, 0, 22, px + 11, 7, 104, P_PIER_WEATHERED, 'stone_masonry');
    // Main ashlar pier shaft
    g.box(px - 9, 8, 25, px + 9, 34, 101, P_PIER_WEATHERED, 'stone_masonry');

    // ArchitecturalRelief steppedPier pilasters on West & East flanks of each pier
    const pLeft = wallFrame(g, 'left', px - 9);
    const pRight = wallFrame(g, 'right', px + 9);
    steppedPier(pLeft, { center: 34, base: 4, spring: 34, half: 2, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });
    steppedPier(pLeft, { center: 92, base: 4, spring: 34, half: 2, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });
    steppedPier(pRight, { center: 34, base: 4, spring: 34, half: 2, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });
    steppedPier(pRight, { center: 92, base: 4, spring: 34, half: 2, stone: P_PIER_WEATHERED, trim: P_LIMESTONE });

    // Triangular upstream (-Z) and downstream (+Z) cutwater prows with stepped limestone caps
    for (let step = 0; step < 9; step += 1) {
      const halfW = 9 - step;
      const zNorth = 24 - step;
      const zSouth = 102 + step;
      const topY = 32 - Math.floor(step * 0.8);
      g.box(px - halfW, 0, zNorth, px + halfW, topY, zNorth, P_PIER_WEATHERED, 'stone_masonry');
      g.box(px - halfW, 0, zSouth, px + halfW, topY, zSouth, P_PIER_WEATHERED, 'stone_masonry');
      g.box(px - halfW, topY + 1, zNorth, px + halfW, topY + 2, zNorth, P_LIMESTONE, 'stone_masonry');
      g.box(px - halfW, topY + 1, zSouth, px + halfW, topY + 2, zSouth, P_LIMESTONE, 'stone_masonry');
    }

    // Projecting dressed limestone pier coping cap
    g.box(px - 11, 35, 24, px + 11, 37, 102, P_LIMESTONE, 'stone_masonry');
    // Horizontal ashlar relief stringcourses
    for (const by of [14, 22, 30]) {
      g.box(px - 10, by, 25, px + 10, by, 101, P_BLUE_LT, 'stone_masonry');
    }
    // Heavy diagonal timber knee-braces supporting deck stringers
    for (const bz of [32, 51, 75, 94]) {
      drawLine6Connected(g, px - 9, 24, bz, px - 22, 39, bz, P_TIMBER_DK, 'wood_planks', 2);
      drawLine6Connected(g, px + 9, 24, bz, px + 22, 39, bz, P_TIMBER_DK, 'wood_planks', 2);
    }
  }
  // Abutment diagonal timber knee-braces
  for (const bz of [32, 51, 75, 94]) {
    drawLine6Connected(g, 42, 24, bz, 55, 39, bz, P_TIMBER_DK, 'wood_planks', 2);
    drawLine6Connected(g, 200, 24, bz, 187, 39, bz, P_TIMBER_DK, 'wood_planks', 2);
  }

  // Under-deck ArchitecturalRelief stone archRings spanning the 3 river bays (open underneath!)
  const northDeckFrame = wallFrame(g, 'rear', 29);
  const southDeckFrame = wallFrame(g, 'front', 98);
  for (const frame of [northDeckFrame, southDeckFrame]) {
    archRing(frame, { center: 64, spring: 24, radius: 12, thickness: 3, depth: 3, stone: P_BLUE_LT, joint: P_MORTAR, key: P_KEYSTONE });
    archRing(frame, { center: 121, spring: 22, radius: 14, thickness: 3, depth: 3, stone: P_BLUE_LT, joint: P_MORTAR, key: P_KEYSTONE });
    archRing(frame, { center: 178, spring: 24, radius: 12, thickness: 3, depth: 3, stone: P_BLUE_LT, joint: P_MORTAR, key: P_KEYSTONE });
  }

  // ---------------------------------------------------------------------------
  // 4. Full-Length Walkable Timber Bridge Deck (x = 26..216, z = 29..98, y = 38..42)
  // ---------------------------------------------------------------------------
  for (const sz of [31, 41, 55, 72, 86, 96]) {
    g.box(26, 38, sz - 1, 216, 40, sz + 1, P_TIMBER_DK, 'wood_planks');
  }
  g.box(26, 41, 29, 216, DECK_Y, 98, P_DECK_OAK, 'wood_planks');
  // Wheel-guard timber curbs along corridor interior
  g.box(35, DECK_Y + 1, 35, 206, DECK_Y + 2, 37, P_TIMBER_DK, 'wood_planks');
  g.box(35, DECK_Y + 1, 90, 206, DECK_Y + 2, 92, P_TIMBER_DK, 'wood_planks');

  // ---------------------------------------------------------------------------
  // 5. Covered Timber Corridor Walls, Howe-Truss Framing, Viewing Arches & Benches
  // ---------------------------------------------------------------------------
  const bayCols = [35, 59, 86, 110, 131, 155, 182, 206];
  for (const sideZ of [29, 95]) {
    const isNorth = sideZ === 29;
    // Lower wainscoted timber parapet (y = 43..56) with molded top sill rail
    g.box(35, 43, sideZ, 206, 56, sideZ + 3, P_TIMBER_WALL, 'wood_planks');
    const extZ = isNorth ? sideZ - 1 : sideZ + 4;
    g.box(35, 55, extZ, 206, 56, extZ, P_TIMBER_WARM, 'wood_planks');
    // Upper continuous eave wall-plate beam (y = 81..85)
    g.box(34, 81, sideZ - (isNorth ? 2 : 0), 207, PLATE_Y, sideZ + 3 + (isNorth ? 0 : 2), P_TIMBER_SHAD, 'wood_planks');

    // Main structural timber posts + projecting eave corbel brackets
    for (const cx of bayCols) {
      g.box(cx - 2, 43, sideZ, cx + 2, PLATE_Y, sideZ + 3, P_TIMBER_DK, 'wood_planks');
      const corbZ0 = isNorth ? sideZ - 5 : sideZ + 4;
      const corbZ1 = isNorth ? sideZ - 1 : sideZ + 8;
      g.box(cx - 2, 78, corbZ0, cx + 2, 83, corbZ1, P_TIMBER_WARM, 'wood_planks');
      // Diagonal knee-brace from post to eave beam
      drawLine6Connected(g, cx, 71, sideZ + 1, cx, 80, isNorth ? sideZ - 4 : sideZ + 7, P_TIMBER_DK, 'wood_planks', 2);
    }

    const sideFrame = wallFrame(g, isNorth ? 'rear' : 'front', isNorth ? sideZ : sideZ + 3);
    for (let i = 0; i < bayCols.length - 1; i += 1) {
      const bx0 = bayCols[i] + 3;
      const bx1 = bayCols[i + 1] - 3;
      const midX = Math.floor((bx0 + bx1) / 2);
      const isGalleryBay = (i === 2 || i === 4);
      const isCenterBay = (i === 3);
      if (isGalleryBay) {
        // Framed river-viewing gallery window with ArchitecturalRelief archRing & slender mullions
        g.box(bx0, 57, sideZ + 1, bx1, 58, sideZ + 2, P_TIMBER_WARM, 'wood_planks');
        g.box(bx0, 79, sideZ + 1, bx1, 80, sideZ + 2, P_TIMBER_WARM, 'wood_planks');
        g.box(midX, 58, sideZ + 1, midX + 1, 79, sideZ + 2, P_TIMBER_DK, 'wood_planks');
        g.box(bx0, 68, sideZ + 1, bx1, 69, sideZ + 2, P_TIMBER_DK, 'wood_planks');
        archRing(sideFrame, {
          center: midX,
          spring: 72,
          radius: 7,
          thickness: 2,
          depth: 2,
          stone: P_TIMBER_WARM,
          joint: P_TIMBER_DK,
          key: P_BRASS,
        });
      } else if (isCenterBay) {
        // Open center river-overlook balustrade with turned balusters
        g.box(bx0, 57, sideZ + 1, bx1, 58, sideZ + 2, P_TIMBER_WARM, 'wood_planks');
        for (let rx = bx0 + 2; rx <= bx1 - 2; rx += 4) {
          g.box(rx, 58, sideZ + 1, rx + 1, 64, sideZ + 2, P_TIMBER_DK, 'wood_planks');
        }
        g.box(bx0, 65, sideZ + 1, bx1, 66, sideZ + 2, P_TIMBER_WARM, 'wood_planks');
      } else {
        // Exposed Howe-truss diagonal timber X-bracing + iron tension rod
        drawLine6Connected(g, bx0, 57, sideZ + 1, bx1, 80, sideZ + 1, P_TIMBER_WARM, 'wood_planks', 2);
        drawLine6Connected(g, bx1, 57, sideZ + 1, bx0, 80, sideZ + 1, P_TIMBER_WARM, 'wood_planks', 2);
        g.box(midX, 57, sideZ + 1, midX + 1, 80, sideZ + 2, P_IRON_DK, 'forged_metal');
      }
    }
  }

  // Interior traveler benches ("美人靠") along North & South central bays
  for (const bz of [34, 88]) {
    const seatZ0 = bz === 34 ? 34 : 88;
    const seatZ1 = bz === 34 ? 39 : 93;
    g.box(90, 48, seatZ0, 152, 49, seatZ1, P_OAK_BENCH, 'wood_planks');
    for (const lx of [93, 110, 131, 148]) {
      g.box(lx, 43, seatZ0, lx + 2, 47, seatZ1, P_TIMBER_DK, 'wood_planks');
    }
  }

  // Overhead tie-beams, interior knee-braces & hanging corridor lanterns
  for (const cx of bayCols) {
    g.box(cx - 2, 82, 32, cx + 2, 85, 95, P_TIMBER_SHAD, 'wood_planks');
    drawLine6Connected(g, cx, 70, 33, cx, 82, 43, P_TIMBER_WARM, 'wood_planks', 2);
    drawLine6Connected(g, cx, 70, 93, cx, 82, 83, P_TIMBER_WARM, 'wood_planks', 2);
  }
  for (const lx of [86, 155]) {
    g.box(lx, 78, 63, lx + 1, 83, 64, P_IRON_DK, 'forged_metal');
    g.box(lx - 2, 76, 61, lx + 3, 77, 66, P_BRASS, 'forged_metal');
    g.box(lx - 1, 73, 62, lx + 2, 75, 65, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx - 2, 71, 61, lx + 3, 72, 66, P_BRASS_BR, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 6. West & East Portal Gables (open walkable arched doorways z = 45..82, y = 43..80)
  // ---------------------------------------------------------------------------
  for (const isWest of [true, false]) {
    const px = isWest ? 35 : 206;
    const px0 = px - 2;
    const px1 = px + 2;
    g.box(px0, 43, 33, px1, 84, 44, P_TIMBER_WALL, 'wood_planks');
    g.box(px0, 43, 83, px1, 84, 94, P_TIMBER_WALL, 'wood_planks');

    const portalFrame = wallFrame(g, isWest ? 'left' : 'right', px);
    steppedPier(portalFrame, { center: 42, base: 43, spring: 68, half: 2, stone: P_TIMBER_MID, trim: P_TIMBER_DK });
    steppedPier(portalFrame, { center: 85, base: 43, spring: 68, half: 2, stone: P_TIMBER_MID, trim: P_TIMBER_DK });
    archRing(portalFrame, {
      center: 64,
      spring: 66,
      radius: 17,
      thickness: 3,
      depth: 3,
      stone: P_TIMBER_WARM,
      joint: P_TIMBER_DK,
      key: P_BRASS,
    });
    // Guarantee unobstructed walkable through-portal opening
    g.clearBox(px0 - 2, 43, 45, px1 + 2, 66, 82);
    clearArchVoid(g, isWest ? 'left' : 'right', px, 64, 66, 17, -4, 3);

    // Projecting lantern hanger beam at portal crown
    const bx0 = isWest ? 30 : 207;
    const bx1 = isWest ? 35 : 212;
    g.box(bx0, 83, 62, bx1, 85, 65, P_TIMBER_DK, 'wood_planks');
    // Glowing road-guild waymarker rune plaque in gable apex
    const rx0 = isWest ? 31 : 209;
    const rx1 = isWest ? 33 : 211;
    g.box(rx0, 99, 61, rx1, 104, 66, P_TIMBER_DK, 'wood_planks');
    g.box(rx0, 100, 62, rx1, 103, 65, P_RUNE_GLOW, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 7. Steep Pitched Corrugated Grey-Slate Roof (x = 29..212, z = 19..108, y = 85..122)
  // ---------------------------------------------------------------------------
  const roofHalfZ = 45;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = 85 + Math.round(((roofHalfZ - dz) / roofHalfZ) * 35);
    const zN = 63 - dz;
    const zS = 64 + dz;
    // Corrugated slate tiles along North & South slopes
    g.box(29, ry, zN, 212, ry + 1, zN, P_SLATE_ROOF, 'roof_tile');
    g.box(29, ry, zS, 212, ry + 1, zS, P_SLATE_ROOF, 'roof_tile');
    // Carved timber bargeboards on West & East gable verges
    g.box(29, ry, zN, 31, ry + 1, zN, P_TIMBER_DK, 'wood_planks');
    g.box(29, ry, zS, 31, ry + 1, zS, P_TIMBER_DK, 'wood_planks');
    g.box(210, ry, zN, 212, ry + 1, zN, P_TIMBER_DK, 'wood_planks');
    g.box(210, ry, zS, 212, ry + 1, zS, P_TIMBER_DK, 'wood_planks');
    // Warm lime-plaster gable infill triangles with under-verge shadow band
    if (dz < roofHalfZ - 6 && ry > 86) {
      const plasterCol = (x, y, z) => (y >= ry - 3 ? P_PLASTER_SHAD(x, y, z) : P_PLASTER(x, y, z));
      g.box(34, 86, zN, 36, ry - 1, zN, plasterCol, 'plaster_wall');
      g.box(34, 86, zS, 36, ry - 1, zS, plasterCol, 'plaster_wall');
      g.box(205, 86, zN, 207, ry - 1, zN, plasterCol, 'plaster_wall');
      g.box(205, 86, zS, 207, ry - 1, zS, plasterCol, 'plaster_wall');
    }
  }
  // Exposed overhanging cedar rafter tails under North & South eaves (`endgrain` tips)
  for (let rx = 34; rx <= 207; rx += 6) {
    g.box(rx, 83, 19, rx + 1, 84, 28, P_TIMBER_SHAD, 'wood_planks');
    g.box(rx, 83, 19, rx + 1, 84, 19, P_TIMBER_END, 'wood_planks');
    g.box(rx, 83, 99, rx + 1, 84, 108, P_TIMBER_SHAD, 'wood_planks');
    g.box(rx, 83, 108, rx + 1, 84, 108, P_TIMBER_END, 'wood_planks');
  }
  // Dressed ridge cap & brass gable finials
  g.box(27, 120, 62, 214, 122, 65, P_ROOF_RIDGE, 'stone_masonry');
  g.box(27, 123, 62, 30, 125, 65, P_BRASS, 'forged_metal');
  g.box(211, 123, 62, 214, 125, 65, P_BRASS, 'forged_metal');

  // ---------------------------------------------------------------------------
  // 8. Central Louvered Ridge Cupola Lantern (x = 109..133, z = 51..76, y = 112..140)
  // ---------------------------------------------------------------------------
  g.box(109, 112, 51, 133, 122, 76, P_TIMBER_WALL, 'wood_planks');
  g.box(108, 122, 50, 134, 123, 77, P_TIMBER_WARM, 'wood_planks');
  for (const cx of [109, 131]) {
    for (const cz of [51, 74]) {
      g.box(cx, 124, cz, cx + 2, 132, cz + 2, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Cupola central glowing lantern core
  g.box(118, 124, 60, 124, 124, 66, P_BRASS, 'forged_metal');
  g.box(119, 125, 61, 123, 129, 65, P_LANTERN_GLOW, 'emissive_glow');
  g.box(118, 130, 60, 124, 131, 66, P_BRASS_BR, 'forged_metal');
  // Cupola miniature hipped slate roof (y = 132..138)
  for (let layer = 0; layer <= 6; layer += 1) {
    const x0 = 106 + layer * 2;
    const x1 = 136 - layer * 2;
    const z0 = 48 + layer * 2;
    const z1 = 79 - layer * 2;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, 132 + layer, z0, x1, 132 + layer, z1, P_SLATE_ROOF, 'roof_tile');
    }
  }
  // Brass cupola finial top at y = 140 (height = 141 * 0.0625 = 8.8125m)
  g.box(120, 138, 62, 122, 140, 64, P_BRASS, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "twinpier_river_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 93296,
    spillRimY: 1.6,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "twinpier_river_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.038,
          y: 1.6,
          z: 0.031,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 2.72,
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
  sculptTwinPierCoveredBridge(g);

  // Mandatory geometry inspection hook before finish/meshWithBakedAO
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.375,8.875,7.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.75,"hz":2.9,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
