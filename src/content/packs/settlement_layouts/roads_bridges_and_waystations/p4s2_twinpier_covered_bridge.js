/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_twinpier_covered_bridge.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c10_rdw_twinpier_covered_bridge` - 双墩木廊桥 (Twin-Pier Covered Timber Bridge).
 *
 * Architectural craft:
 *  1. Ground-flush dry-stone cobbled river channel (`y = 0..1`, `groundOffsetY = 0`)
 *     with ZERO baked water_surface voxels; river channel is declared strictly via
 *     static top-level `waterLayout` v2.
 *  2. Twin dressed-bluestone piers with triangular upstream/downstream cutwater prows,
 *     stepped plinth footings, projecting limestone coping caps, and heavy diagonal
 *     timber knee-braces supporting the deck stringers (`detached_cells = 0`).
 *  3. West and East battered stone abutments with wide stepped approach stairs and
 *     stone cheek walls leading into a full-length open through-corridor oak deck.
 *  4. Exposed Howe-truss timber framing, shuttered side viewing galleries (`glassPanes`),
 *     built-in traveler benches, steep grey-slate roof with overhanging eaves, central
 *     louvered ridge cupola lantern, nighttime `emissive_glow` / `emissive_rune` cores,
 *     road-guild banners (`clothParts`), and 4 local-space `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_twinpier_covered_bridge';

const VS = 0.1;
const DIM_X = 152;
const DIM_Y = 94;
const DIM_Z = 80;

// Exact occupied bounds: x = 4..147 (14.4m), z = 4..75 (7.2m)
const OCC_X0 = 4;
const OCC_X1 = 147;
const OCC_Z0 = 4;
const OCC_Z1 = 75;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 76.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 40.0
const CX = 76;
const CZ = 40;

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
const P_BED_SLATE = paint('ashlar', 0x4b535c);
const P_BED_STONE = paint('ashlar', 0x626b74);
const P_BED_DARK = paint('ashlar', 0x3a4048);
const P_BLUE_DK = paint('ashlar', 0x525b66);
const P_BLUE_MID = paint('ashlar', 0x68727d);
const P_BLUE_LT = paint('ashlar', 0x7d8792);
const P_LIMESTONE = paint('ashlar', 0xb6b0a1);
const P_STEP_STONE = paint('ashlar', 0xa29c8e);
const P_TIMBER_DK = paint('timber', 0x4b3322);
const P_TIMBER_MID = paint('timber', 0x6d4a30);
const P_TIMBER_WARM = paint('timber', 0x855a38);
const P_OAK_PLANK = paint('timber', 0x926b46);
const P_OAK_DARK = paint('timber', 0x7c5938);
const P_OAK_BENCH = paint('timber', 0x9f7449);
const P_PLASTER = paint('plaster', 0xd8cdb8);
const P_ROOF_SLATE = paint('tile', 0x454e59);
const P_ROOF_DARK = paint('tile', 0x363e47);
const P_ROOF_RIDGE = paint('ashlar', 0x656d77);
const P_IRON_DK = paint('metal', 0x30343a);
const P_BRASS = paint('metal', 0xb68d40);
const P_BRASS_BR = paint('metal', 0xd7ae58);
const P_CRIMSON = paint('silk', 0x9b2d26);
const P_LANTERN_GLOW = paint('metal', 0xffd17a);
const P_RUNE_GLOW = paint('metal', 0x6ce8ff);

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
  a: 22,
  b: 129,
  c: 18,
  d: 61,
  mid: CX,
  grade: 26,
  plate: 53,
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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'twinpier_river_channel',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(27), toLocalZ(6)]),
        Object.freeze([toLocalX(125), toLocalZ(6)]),
        Object.freeze([toLocalX(125), toLocalZ(74)]),
        Object.freeze([toLocalX(27), toLocalZ(74)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(10),
      rimY: toLocalY(16),
      waveM: 0.04,
    }),
  ]),
  flows: Object.freeze([]),
});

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

function buildPortalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRASS, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRASS_BR, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildTollGateArmBuffers(lodStep) {
  const sg = new VoxelCraftGrid(4, 4, 14, { voxelSizeMeters: VS });
  // Iron hinge collar at z = 11..13
  sg.box(0, 0, 11, 3, 3, 13, P_IRON_DK, 'forged_metal');
  // Timber toll bar extending along -Z (z = 1..11)
  sg.box(1, 1, 1, 2, 2, 11, P_TIMBER_WARM, 'wood_planks');
  sg.box(1, 1, 2, 2, 2, 3, P_CRIMSON, 'wood_planks');
  sg.box(1, 1, 0, 2, 2, 0, P_BRASS_BR, 'forged_metal');
  // Center collar at z = 0 so arm projects cleanly along -Z from post
  return meshLocalGrid(sg, lodStep, 0, -0.2, -0.55);
}

function buildWeatherVaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(13, 9, 3, { voxelSizeMeters: VS });
  const cx = 6;
  sg.box(cx, 0, 1, cx, 7, 1, P_BRASS, 'forged_metal');
  sg.box(1, 5, 1, 11, 5, 1, P_BRASS_BR, 'forged_metal');
  sg.box(0, 4, 1, 2, 6, 1, P_BRASS_BR, 'forged_metal');
  sg.box(10, 4, 1, 12, 6, 1, P_BRASS, 'forged_metal');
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

function sculptTwinPierCoveredBridge(g) {
  const DECK_Y = 26;
  const PLATE_Y = 53;

  // 1. Dry-stone cobbled river channel bed (flush y = 0..1, ZERO baked water voxels)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_BED_SLATE, 'stone_masonry');
  for (let x = 28; x <= 123; x += 6) {
    for (let z = 8; z <= 70; z += 7) {
      const h = (x * 7 + z * 13) & 3;
      if (h === 0) {
        g.box(x, 2, z, x + 2, 2, z + 2, P_BED_STONE, 'stone_masonry');
      } else if (h === 1 && z > 12 && z < 66) {
        g.box(x, 2, z, x + 1, 2, z + 1, P_BED_DARK, 'stone_masonry');
      }
    }
  }
  // Low stone riverside retaining curbs along North & South edges
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z0 + 1, P_BLUE_DK, 'stone_masonry');
  g.box(OCC_X0, 0, OCC_Z1 - 1, OCC_X1, 2, OCC_Z1, P_BLUE_DK, 'stone_masonry');

  // 2. West & East Bank Stone Abutments (y = 0..25) + Wide Stepped Approach Stairs
  for (const isWest of [true, false]) {
    const x0 = isWest ? OCC_X0 : 125;
    const x1 = isWest ? 26 : OCC_X1;
    // Lower battered masonry footing
    g.box(x0, 0, 11, x1, 6, 68, P_BLUE_DK, 'stone_masonry');
    // Main ashlar abutment body
    g.box(x0 + (isWest ? 1 : 0), 7, 13, x1 - (isWest ? 0 : 1), 22, 66, P_BLUE_MID, 'stone_masonry');
    // Dressed limestone coping cap
    g.box(x0, 23, 12, x1, 25, 67, P_LIMESTONE, 'stone_masonry');
    // Corner quoins facing river
    for (let y = 7; y <= 21; y += 3) {
      const qx0 = isWest ? 23 : 125;
      const qx1 = isWest ? 26 : 128;
      g.box(qx0, y, 13, qx1, y + 1, 16, P_LIMESTONE, 'stone_masonry');
      g.box(qx0, y, 63, qx1, y + 1, 66, P_LIMESTONE, 'stone_masonry');
    }
    // Wide stepped approach stairs (z = 26..53)
    const stepCount = 12;
    for (let s = 0; s < stepCount; s += 1) {
      const syTop = Math.round(2 + (s + 1) * ((DECK_Y - 2) / stepCount));
      const sx = isWest ? (OCC_X0 + s) : (OCC_X1 - s);
      g.clearBox(sx, syTop + 1, 26, sx, 26, 53);
      g.box(sx, 0, 26, sx, syTop, 53, P_STEP_STONE, 'stone_masonry');
    }
    // Stone cheek wing-walls flanking stairs
    const wx0 = isWest ? OCC_X0 : 134;
    const wx1 = isWest ? 17 : OCC_X1;
    g.box(wx0, 23, 21, wx1, 29, 25, P_BLUE_MID, 'stone_masonry');
    g.box(wx0, 30, 20, wx1, 30, 25, P_LIMESTONE, 'stone_masonry');
    g.box(wx0, 23, 54, wx1, 29, 58, P_BLUE_MID, 'stone_masonry');
    g.box(wx0, 30, 54, wx1, 30, 59, P_LIMESTONE, 'stone_masonry');
    // Bridgehead stone bollards
    const bx = isWest ? 7 : 143;
    g.box(bx, 31, 22, bx + 2, 35, 24, P_LIMESTONE, 'stone_masonry');
    g.box(bx, 31, 55, bx + 2, 35, 57, P_LIMESTONE, 'stone_masonry');
  }

  // West toll-gate post solidly anchored on South abutment cheek wall
  g.box(17, 26, 53, 19, 36, 55, P_TIMBER_DK, 'wood_planks');
  g.box(17, 37, 53, 19, 37, 55, P_BRASS, 'forged_metal');

  // 3. Twin Dressed-Bluestone Cutwater Piers (x = 54 and x = 97)
  for (const px of [54, 97]) {
    // Stepped plinth footing grounded at y = 0..4
    g.box(px - 7, 0, 14, px + 7, 4, 65, P_BLUE_DK, 'stone_masonry');
    // Main ashlar pier shaft
    g.box(px - 6, 5, 16, px + 6, 21, 63, P_BLUE_MID, 'stone_masonry');
    // Triangular upstream (-Z) and downstream (+Z) cutwater prows
    for (let step = 0; step < 6; step += 1) {
      const halfW = 6 - step;
      const zNorth = 15 - step;
      const zSouth = 64 + step;
      const topY = 20 - Math.floor(step / 2);
      g.box(px - halfW, 0, zNorth, px + halfW, topY, zNorth, P_BLUE_DK, 'stone_masonry');
      g.box(px - halfW, 0, zSouth, px + halfW, topY, zSouth, P_BLUE_DK, 'stone_masonry');
      g.box(px - halfW, topY + 1, zNorth, px + halfW, topY + 1, zNorth, P_LIMESTONE, 'stone_masonry');
      g.box(px - halfW, topY + 1, zSouth, px + halfW, topY + 1, zSouth, P_LIMESTONE, 'stone_masonry');
    }
    // Projecting stone pier coping cap
    g.box(px - 7, 22, 15, px + 7, 23, 64, P_LIMESTONE, 'stone_masonry');
    // Horizontal ashlar relief bands
    for (const by of [9, 14, 19]) {
      g.box(px - 6, by, 16, px + 6, by, 63, P_BLUE_LT, 'stone_masonry');
    }
    // Heavy diagonal timber knee-braces supporting deck stringers
    for (const bz of [20, 32, 47, 59]) {
      drawLine6Connected(g, px - 6, 15, bz, px - 14, 24, bz, P_TIMBER_DK, 'wood_planks', 2);
      drawLine6Connected(g, px + 6, 15, bz, px + 14, 24, bz, P_TIMBER_DK, 'wood_planks', 2);
    }
  }
  // Abutment diagonal timber knee-braces
  for (const bz of [20, 32, 47, 59]) {
    drawLine6Connected(g, 26, 15, bz, 34, 24, bz, P_TIMBER_DK, 'wood_planks', 2);
    drawLine6Connected(g, 125, 15, bz, 117, 24, bz, P_TIMBER_DK, 'wood_planks', 2);
  }

  // 4. Full-Length Walkable Timber Bridge Deck (x = 16..135, z = 18..61, y = 24..26)
  for (const sz of [19, 25, 34, 45, 54, 60]) {
    g.box(16, 24, sz - 1, 135, 25, sz + 1, P_TIMBER_DK, 'wood_planks');
  }
  for (let x = 16; x <= 135; x += 1) {
    const plankCol = (x % 3 === 0) ? P_OAK_DARK : P_OAK_PLANK;
    g.box(x, DECK_Y, 18, x, DECK_Y, 61, plankCol, 'wood_planks');
  }
  // Wheel-guard timber curbs
  g.box(22, DECK_Y + 1, 22, 129, DECK_Y + 1, 23, P_TIMBER_DK, 'wood_planks');
  g.box(22, DECK_Y + 1, 56, 129, DECK_Y + 1, 57, P_TIMBER_DK, 'wood_planks');

  // 5. Covered Timber Bridge Corridor Walls, Howe-Truss Framing & Benches
  const bayCols = [22, 37, 54, 69, 82, 97, 114, 129];
  for (const sideZ of [18, 59]) {
    const isNorth = sideZ === 18;
    g.box(22, 27, sideZ, 129, 35, sideZ + 2, P_TIMBER_MID, 'wood_planks');
    const extZ = isNorth ? sideZ : sideZ + 2;
    g.box(22, 35, extZ, 129, 35, extZ, P_TIMBER_WARM, 'wood_planks');
    g.box(21, 51, sideZ - (isNorth ? 1 : 0), 130, PLATE_Y, sideZ + 2 + (isNorth ? 0 : 1), P_TIMBER_DK, 'wood_planks');

    for (const cx of bayCols) {
      g.box(cx - 1, 27, sideZ, cx + 1, PLATE_Y, sideZ + 2, P_TIMBER_DK, 'wood_planks');
      const corbZ0 = isNorth ? sideZ - 3 : sideZ + 3;
      const corbZ1 = isNorth ? sideZ - 1 : sideZ + 5;
      g.box(cx - 1, 49, corbZ0, cx + 1, 52, corbZ1, P_TIMBER_WARM, 'wood_planks');
    }

    for (let i = 0; i < bayCols.length - 1; i += 1) {
      const bx0 = bayCols[i] + 2;
      const bx1 = bayCols[i + 1] - 2;
      const isGalleryBay = (i === 2 || i === 4);
      const isCenterBay = (i === 3);
      if (isGalleryBay) {
        g.box(bx0, 36, sideZ + 1, bx1, 36, sideZ + 1, P_TIMBER_WARM, 'wood_planks');
        g.box(bx0, 49, sideZ + 1, bx1, 49, sideZ + 1, P_TIMBER_WARM, 'wood_planks');
        const midX = Math.floor((bx0 + bx1) / 2);
        g.box(midX, 36, sideZ + 1, midX, 49, sideZ + 1, P_TIMBER_DK, 'wood_planks');
        g.box(bx0, 43, sideZ + 1, bx1, 43, sideZ + 1, P_TIMBER_DK, 'wood_planks');
      } else if (isCenterBay) {
        g.box(bx0, 36, sideZ + 1, bx1, 36, sideZ + 1, P_TIMBER_WARM, 'wood_planks');
        for (let rx = bx0 + 2; rx <= bx1 - 2; rx += 3) {
          g.box(rx, 36, sideZ + 1, rx, 39, sideZ + 1, P_TIMBER_DK, 'wood_planks');
        }
        g.box(bx0, 40, sideZ + 1, bx1, 40, sideZ + 1, P_TIMBER_WARM, 'wood_planks');
      } else {
        drawLine6Connected(g, bx0, 36, sideZ + 1, bx1, 50, sideZ + 1, P_TIMBER_WARM, 'wood_planks', 1);
        drawLine6Connected(g, bx1, 36, sideZ + 1, bx0, 50, sideZ + 1, P_TIMBER_WARM, 'wood_planks', 1);
        const midX = Math.floor((bx0 + bx1) / 2);
        g.box(midX, 36, sideZ + 1, midX, 50, sideZ + 1, P_IRON_DK, 'forged_metal');
      }
    }
  }

  // Interior traveler benches ("美人靠") along North & South central bays
  for (const bz of [21, 55]) {
    const seatZ0 = bz === 21 ? 21 : 55;
    const seatZ1 = bz === 21 ? 24 : 58;
    g.box(56, 30, seatZ0, 95, 30, seatZ1, P_OAK_BENCH, 'wood_planks');
    for (const lx of [58, 69, 82, 93]) {
      g.box(lx, 27, seatZ0, lx + 1, 29, seatZ1, P_TIMBER_DK, 'wood_planks');
    }
  }

  // Overhead tie-beams & interior hanging lanterns
  for (const cx of bayCols) {
    g.box(cx - 1, 51, 20, cx + 1, 53, 59, P_TIMBER_DK, 'wood_planks');
    drawLine6Connected(g, cx, 44, 21, cx, 51, 27, P_TIMBER_WARM, 'wood_planks', 1);
    drawLine6Connected(g, cx, 44, 58, cx, 51, 52, P_TIMBER_WARM, 'wood_planks', 1);
  }
  for (const lx of [54, 97]) {
    g.box(lx, 49, 39, lx + 1, 52, 40, P_IRON_DK, 'forged_metal');
    g.box(lx - 1, 48, 38, lx + 2, 48, 41, P_BRASS, 'forged_metal');
    g.box(lx, 46, 39, lx + 1, 47, 40, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx - 1, 45, 38, lx + 2, 45, 41, P_BRASS, 'forged_metal');
  }

  // 6. West & East Portal Gables (open walkable arched doorways z = 28..51, y = 27..50)
  for (const isWest of [true, false]) {
    const px = isWest ? 22 : 129;
    const px0 = px - 1;
    const px1 = px + 1;
    g.box(px0, 27, 21, px1, 52, 27, P_TIMBER_MID, 'wood_planks');
    g.box(px0, 27, 52, px1, 52, 58, P_TIMBER_MID, 'wood_planks');
    g.box(px0, 27, 26, px1, 51, 27, P_TIMBER_DK, 'wood_planks');
    g.box(px0, 27, 52, px1, 51, 53, P_TIMBER_DK, 'wood_planks');
    for (let z = 28; z <= 51; z += 1) {
      const dz = Math.abs(z - 39.5) / 12.0;
      const archY = Math.round(50 - dz * dz * 6);
      g.box(px0, archY, z, px1, 53, z, P_TIMBER_DK, 'wood_planks');
    }
    const bx0 = isWest ? 19 : 130;
    const bx1 = isWest ? 22 : 133;
    g.box(bx0, 52, 39, bx1, 53, 40, P_TIMBER_DK, 'wood_planks');
    const rx0 = isWest ? 19 : 131;
    const rx1 = isWest ? 20 : 132;
    g.box(rx0, 62, 38, rx1, 65, 41, P_TIMBER_DK, 'wood_planks');
    g.box(rx0, 63, 39, rx1, 64, 40, P_RUNE_GLOW, 'emissive_rune');
  }

  // 7. Steep Pitched Grey-Slate Roof (x = 18..133, z = 12..67, y = 53..76)
  const roofHalfZ = 28;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = 53 + Math.round(((roofHalfZ - dz) / roofHalfZ) * 22);
    const zN = 39 - dz;
    const zS = 40 + dz;
    const tileCol = (dz % 2 === 0) ? P_ROOF_SLATE : P_ROOF_DARK;
    g.box(18, ry, zN, 133, ry + 1, zN, tileCol, 'roof_tile');
    g.box(18, ry, zS, 133, ry + 1, zS, tileCol, 'roof_tile');
    g.box(18, ry, zN, 19, ry + 1, zN, P_TIMBER_DK, 'wood_planks');
    g.box(18, ry, zS, 19, ry + 1, zS, P_TIMBER_DK, 'wood_planks');
    g.box(132, ry, zN, 133, ry + 1, zN, P_TIMBER_DK, 'wood_planks');
    g.box(132, ry, zS, 133, ry + 1, zS, P_TIMBER_DK, 'wood_planks');
    if (dz < roofHalfZ - 4 && ry > 54) {
      g.box(21, 54, zN, 22, ry - 1, zN, P_PLASTER, 'plaster_wall');
      g.box(21, 54, zS, 22, ry - 1, zS, P_PLASTER, 'plaster_wall');
      g.box(129, 54, zN, 130, ry - 1, zN, P_PLASTER, 'plaster_wall');
      g.box(129, 54, zS, 130, ry - 1, zS, P_PLASTER, 'plaster_wall');
    }
  }
  g.box(17, 75, 39, 134, 76, 40, P_ROOF_RIDGE, 'stone_masonry');
  g.box(17, 77, 39, 19, 78, 40, P_BRASS, 'forged_metal');
  g.box(132, 77, 39, 134, 78, 40, P_BRASS, 'forged_metal');

  // 8. Central Louvered Ridge Cupola Lantern (x = 68..83, z = 32..47, y = 70..87)
  g.box(68, 70, 32, 83, 76, 47, P_TIMBER_MID, 'wood_planks');
  for (const cx of [68, 82]) {
    for (const cz of [32, 46]) {
      g.box(cx, 77, cz, cx + 1, 82, cz + 1, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Cupola central glowing lantern core (2x3x2 >= 2x2x2)
  g.box(74, 77, 38, 77, 77, 41, P_BRASS, 'forged_metal');
  g.box(75, 78, 39, 76, 80, 40, P_LANTERN_GLOW, 'emissive_glow');
  g.box(74, 81, 38, 77, 81, 41, P_BRASS, 'forged_metal');
  // Cupola miniature hipped slate roof
  for (let layer = 0; layer <= 4; layer += 1) {
    const x0 = 66 + layer * 2;
    const x1 = 85 - layer * 2;
    const z0 = 30 + layer * 2;
    const z1 = 49 - layer * 2;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, 82 + layer, z0, x1, 82 + layer, z1, layer % 2 === 0 ? P_ROOF_SLATE : P_ROOF_DARK, 'roof_tile');
    }
  }
  g.box(75, 86, 39, 76, 87, 40, P_BRASS, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptTwinPierCoveredBridge(g);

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
