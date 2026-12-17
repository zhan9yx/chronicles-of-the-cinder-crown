/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_star_refraction_plinth.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c9_dws_str_star_refraction_plinth` - 星纹折光石盘 (Astral Refraction Dial Plinth).
 *
 * Architectural craft:
 *  1. Ground-flush stepped midnight-slate & star-marble observatory plinth (`y = 0`,
 *     `groundOffsetY = 0`) with 4 cardinal staircases, 4 corner astral mirror beacon
 *     pillars (`emissive_rune` + `emissive_glow` >= 2x2x2), and a front-right dry-cavity
 *     star-mirror reflection pool fed by a gilded bronze spout (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-sided arched star-marble & night-slate astronomical colonnade (`+Z` main portal)
 *     crowned by a clerestory prism-window drum (`glassPanes = 4`), six-tiered stepped
 *     night-slate dome with gilded-bronze meridian ribs, and a glowing astrolabe spire
 *     (`detached_cells = 0`).
 *  3. Central constellation refraction dial dais, west bench & north star-chart lectern;
 *     6 deep-blue astronomical banners (`clothParts = 6`); and 4 pivot-centered local-space
 *     `kineticParts` (`astral_refraction_prism`, `star_dial_turntable`, `orbital_astrolabe_ring`,
 *     and `front_prism_lantern`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_star_refraction_plinth';

const VS = 0.1;
const DIM_X = 112;
const DIM_Y = 98;
const DIM_Z = 112;

// Exact occupied bounds: x = 4..107 (10.4m), z = 4..107 (10.4m)
const OCC_X0 = 4;
const OCC_X1 = 107;
const OCC_Z0 = 4;
const OCC_Z1 = 107;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 56.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 56.0
const CX = 56;
const CZ = 56;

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
const P_NIGHT_DEEP = paint('ashlar', 0x1d2336);
const P_NIGHT_MID = paint('ashlar', 0x2f3954);
const P_NIGHT_LT = paint('ashlar', 0x4b587a);
const P_MARBLE_MID = paint('plaster', 0xa6b0c2);
const P_MARBLE_LT = paint('plaster', 0xd0d8e6);
const P_MARBLE_IVORY = paint('plaster', 0xebeef5);
const P_DOME_SLATE = paint('tile', 0x252e45);
const P_DOME_STEP = paint('tile', 0x384566);
const P_BRONZE_DK = paint('metal', 0x6b532b);
const P_BRONZE_BR = paint('metal', 0xd9ae52);
const P_GILDED = paint('metal', 0xf0c969);
const P_STAR_CYAN = paint('metal', 0x85ecff);
const P_PRISM_GOLD = paint('metal', 0xffe494);
const P_PRISM_VIOLET = paint('metal', 0xb299ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 912,
  name: '星纹折光石盘',
  nameEn: 'Astral Refraction Dial Plinth',
  lore: '镌刻星宿凹槽的星纹折光观测圣亭，中央旋转星仪转盘托起折射棱镜，四隅星镜柱与前右干槽星镜水池映照穹顶青金星光。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_astral_refraction_sanctuary',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.4,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'refraction_dial', 'astral_puzzle']),
});

export const facadePlan = Object.freeze({
  a: 20,
  b: 91,
  c: 20,
  d: 91,
  mid: CX,
  grade: 7,
  plate: 50,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.3]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.7,
    z: toLocalZ(91),
    widthMeters: 2.4,
    heightMeters: 3.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_star_plinth_hall',
      name: '星纹折光圣厅',
      story: 1,
      floorY: 0.7,
      ceilingY: 5.0,
      bounds: Object.freeze({ minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity star-mirror reflection pool + bronze spout) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'star_mirror_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(77), toLocalZ(81)]),
        Object.freeze([toLocalX(87), toLocalZ(81)]),
        Object.freeze([toLocalX(87), toLocalZ(89)]),
        Object.freeze([toLocalX(77), toLocalZ(89)]),
      ]),
      bottomY: toLocalY(6),
      levelY: toLocalY(11),
      rimY: toLocalY(13),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'astral_mirror_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(82), toLocalY(16), toLocalZ(80.5)]),
      receiver: 'star_mirror_pool',
      landingXZ: Object.freeze([toLocalX(82), toLocalZ(84)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Glass Panes (4 arched clerestory prism skylight windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(56), toLocalZ(85.5)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x85ecff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(56), toLocalZ(26.5)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x85ecff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(26.5), toLocalY(56), toLocalZ(56)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xb299ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(85.5), toLocalY(56), toLocalZ(56)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xb299ff, opacity: 0.48 }),
]);

// ---- Cloth Parts (6 deep royal-blue & gold-trimmed astronomical banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(44), toLocalZ(92.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x192852, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(86), toLocalY(44), toLocalZ(92.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x192852, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(44), toLocalZ(19.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x2b4580, pin: 'top', amplitude: 0.08, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(86), toLocalY(44), toLocalZ(19.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x2b4580, pin: 'top', amplitude: 0.08, phase: 4.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(19.5), toLocalY(44), toLocalZ(56)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xdbb356, pin: 'top', amplitude: 0.08, phase: 0.9 }),
  Object.freeze({ position: Object.freeze([toLocalX(92.5), toLocalY(44), toLocalZ(56)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xdbb356, pin: 'top', amplitude: 0.08, phase: 3.3 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'astral_refraction_prism',
    node: 'astral_refraction_prism',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(56), toLocalY(28), toLocalZ(56)]),
    position: Object.freeze([toLocalX(56), toLocalY(28), toLocalZ(56)]),
    rangeRad: 6.28,
    speed: 0.62,
  }),
  Object.freeze({
    id: 'star_dial_turntable',
    node: 'star_dial_turntable',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(56), toLocalY(17), toLocalZ(56)]),
    position: Object.freeze([toLocalX(56), toLocalY(17), toLocalZ(56)]),
    rangeRad: 1.57,
    speed: 0.5,
  }),
  Object.freeze({
    id: 'orbital_astrolabe_ring',
    node: 'orbital_astrolabe_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(56), toLocalY(57), toLocalZ(56)]),
    position: Object.freeze([toLocalX(56), toLocalY(57), toLocalZ(56)]),
    rangeRad: -6.28,
    speed: 0.38,
  }),
  Object.freeze({
    id: 'front_prism_lantern',
    node: 'front_prism_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(88)]),
    position: Object.freeze([toLocalX(56), toLocalY(41), toLocalZ(88)]),
    rangeRad: 0.14,
    speed: 1.38,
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
    makeSocket('sock_astral_portal', toLocalX(56), toLocalY(7), toLocalZ(96), toLocalX(56), toLocalY(7), toLocalZ(88), toLocalX(56), toLocalY(7), toLocalZ(76)),
    makeSocket('sock_star_dial', toLocalX(56), toLocalY(7), toLocalZ(73), toLocalX(56), toLocalY(7), toLocalZ(67), toLocalX(56), toLocalY(7), toLocalZ(76), 'star_dial_turntable'),
    makeSocket('sock_obs_bench', toLocalX(36), toLocalY(7), toLocalZ(56), toLocalX(30), toLocalY(7), toLocalZ(56), toLocalX(38), toLocalY(7), toLocalZ(56)),
    makeSocket('sock_chart_lectern', toLocalX(56), toLocalY(7), toLocalZ(36), toLocalX(56), toLocalY(7), toLocalZ(31), toLocalX(56), toLocalY(7), toLocalZ(39)),
    makeSocket('sock_mirror_pool', toLocalX(70), toLocalY(7), toLocalZ(85), toLocalX(74), toLocalY(7), toLocalZ(85), toLocalX(67), toLocalY(7), toLocalZ(89)),
    makeSocket('sock_prism_beacon', toLocalX(22), toLocalY(7), toLocalZ(94), toLocalX(18), toLocalY(7), toLocalZ(94), toLocalX(25), toLocalY(7), toLocalZ(97)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_astral_sanctuary_entry',
      kind: 'door',
      socket: 'sock_astral_portal',
      at: Object.freeze([toLocalX(56), toLocalY(20), toLocalZ(88)]),
    }),
    Object.freeze({
      id: 'port_star_refraction_dial',
      kind: 'control',
      socket: 'sock_star_dial',
      node: 'star_dial_turntable',
      at: Object.freeze([toLocalX(56), toLocalY(17), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'port_observatory_bench',
      kind: 'seat',
      socket: 'sock_obs_bench',
      at: Object.freeze([toLocalX(27), toLocalY(11), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'port_starchart_lectern',
      kind: 'counter',
      socket: 'sock_chart_lectern',
      at: Object.freeze([toLocalX(56), toLocalY(15), toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'port_star_mirror_pool',
      kind: 'water',
      socket: 'sock_mirror_pool',
      at: Object.freeze([toLocalX(82), toLocalY(11), toLocalZ(85)]),
    }),
    Object.freeze({
      id: 'port_astral_beacon_light',
      kind: 'light',
      socket: 'sock_prism_beacon',
      at: Object.freeze([toLocalX(15), toLocalY(22), toLocalZ(96)]),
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

function buildAstralPrismBuffers(lodStep) {
  // Faceted astral refraction crystal prism in gilded gimbal (10x16x10) centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 7, 1, 7, P_GILDED, 'forged_metal');
  sg.box(3, 2, 3, 6, 4, 6, P_PRISM_VIOLET, 'emissive_rune');
  sg.box(2, 5, 2, 7, 10, 7, P_STAR_CYAN, 'emissive_rune');
  sg.box(3, 11, 3, 6, 13, 6, P_PRISM_GOLD, 'emissive_glow');
  sg.box(4, 14, 4, 5, 15, 5, P_GILDED, 'forged_metal');
  // Gilded gimbal brackets
  sg.box(0, 6, 4, 9, 9, 5, P_BRONZE_BR, 'forged_metal');
  sg.box(4, 6, 0, 5, 9, 9, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function buildStarDialTurntableBuffers(lodStep) {
  // Symmetric 26x4x26 constellation refraction dial turntable centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(26, 4, 26, { voxelSizeMeters: VS });
  for (let x = 0; x < 26; x += 1) {
    for (let z = 0; z < 26; z += 1) {
      const dx = x - 12.5;
      const dz = z - 12.5;
      const dist = Math.hypot(dx, dz);
      if (dist <= 12.2 && dist >= 9.6) {
        sg.box(x, 1, z, x, 2, z, P_GILDED, 'forged_metal');
      } else if (dist < 9.6) {
        sg.box(x, 0, z, x, 1, z, P_MARBLE_LT, 'stone_masonry');
      }
      if (dist >= 10.2 && dist <= 11.8 && (Math.abs(dx) < 1.5 || Math.abs(dz) < 1.5)) {
        sg.box(x, 2, z, x, 3, z, P_STAR_CYAN, 'emissive_rune');
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildOrbitalAstrolabeBuffers(lodStep) {
  // Symmetric 30x4x30 suspended gilded celestial astrolabe ring centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(30, 4, 30, { voxelSizeMeters: VS });
  for (let x = 0; x < 30; x += 1) {
    for (let z = 0; z < 30; z += 1) {
      const dx = x - 14.5;
      const dz = z - 14.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 12.0 && dist <= 14.2) {
        sg.box(x, 1, z, x, 2, z, P_BRONZE_BR, 'forged_metal');
      }
    }
  }
  sg.box(2, 1, 14, 27, 2, 15, P_BRONZE_DK, 'forged_metal');
  sg.box(14, 1, 2, 15, 2, 27, P_BRONZE_DK, 'forged_metal');
  sg.box(13, 0, 13, 16, 3, 16, P_PRISM_GOLD, 'emissive_glow');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildPrismLanternBuffers(lodStep) {
  // Hanging gilded prism-crystal sanctuary lantern centered at X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_BRONZE_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_GILDED, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_STAR_CYAN, 'emissive_rune');
  sg.box(1, 1, 1, 4, 1, 4, P_GILDED, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pPrism = [toLocalX(56), toLocalY(28), toLocalZ(56)];
  const pDial = [toLocalX(56), toLocalY(17), toLocalZ(56)];
  const pAstro = [toLocalX(56), toLocalY(57), toLocalZ(56)];
  const pLamp = [toLocalX(56), toLocalY(41), toLocalZ(88)];

  handle.object3D.children.push(
    {
      name: 'astral_refraction_prism',
      isBone: true,
      position: pPrism,
      pivot: pPrism,
      rotation: [0, 0, 0],
      buffers: buildAstralPrismBuffers(lodStep),
      children: [],
    },
    {
      name: 'star_dial_turntable',
      isBone: true,
      position: pDial,
      pivot: pDial,
      rotation: [0, 0, 0],
      buffers: buildStarDialTurntableBuffers(lodStep),
      children: [],
    },
    {
      name: 'orbital_astrolabe_ring',
      isBone: true,
      position: pAstro,
      pivot: pAstro,
      rotation: [0, 0, 0],
      buffers: buildOrbitalAstrolabeBuffers(lodStep),
      children: [],
    },
    {
      name: 'front_prism_lantern',
      isBone: true,
      position: pLamp,
      pivot: pLamp,
      rotation: [0, 0, 0],
      buffers: buildPrismLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptStarRefractionPlinth(g) {
  const FLOOR_Y = 7;
  const PLATE_Y = 50;

  // 1. Ground-flush Stepped Night-Slate & Star-Marble Astronomical Plinth (y = 0..7)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_NIGHT_DEEP, 'stone_masonry');
  g.box(10, 2, 10, 101, 4, 101, P_NIGHT_MID, 'stone_masonry');
  g.box(16, 5, 16, 95, FLOOR_Y, 95, P_MARBLE_MID, 'stone_masonry');
  // Inlaid concentric star-marble & gilded-bronze astronomical floor compass
  g.box(28, FLOOR_Y, 28, 83, FLOOR_Y, 83, P_MARBLE_LT, 'stone_masonry');
  g.box(38, FLOOR_Y, 38, 73, FLOOR_Y, 73, P_MARBLE_IVORY, 'stone_masonry');
  g.box(55, FLOOR_Y, 24, 56, FLOOR_Y, 87, P_BRONZE_BR, 'forged_metal');
  g.box(24, FLOOR_Y, 55, 87, FLOOR_Y, 56, P_BRONZE_BR, 'forged_metal');

  // Four cardinal star-marble staircases (+Z, -Z, -X, +X)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(44, 2, 95 + s * 2, 67, Math.max(2, sy), 96 + s * 2, (s % 2 === 0) ? P_MARBLE_IVORY : P_MARBLE_LT, 'stone_masonry');
    g.box(44, 2, 15 - s * 2, 67, Math.max(2, sy), 16 - s * 2, (s % 2 === 0) ? P_MARBLE_IVORY : P_MARBLE_LT, 'stone_masonry');
    g.box(15 - s * 2, 2, 44, 16 - s * 2, Math.max(2, sy), 67, (s % 2 === 0) ? P_MARBLE_IVORY : P_MARBLE_LT, 'stone_masonry');
    g.box(95 + s * 2, 2, 44, 96 + s * 2, Math.max(2, sy), 67, (s % 2 === 0) ? P_MARBLE_IVORY : P_MARBLE_LT, 'stone_masonry');
  }

  // 2. Four Corner Astral Mirror Beacon Pillars (emissive_rune + emissive_glow >= 2x2x2)
  for (const bx of [12, 93]) {
    for (const bz of [12, 93]) {
      g.box(bx, 2, bz, bx + 6, 17, bz + 6, P_NIGHT_LT, 'stone_masonry');
      g.box(bx + 1, 18, bz + 1, bx + 5, 19, bz + 5, P_BRONZE_BR, 'forged_metal');
      g.box(bx + 2, 20, bz + 2, bx + 4, 22, bz + 4, P_PRISM_GOLD, 'emissive_glow');
      g.box(bx + 1, 23, bz + 1, bx + 5, 24, bz + 5, P_DOME_SLATE, 'roof_tile');
      const fz = bz < CZ ? bz : bz + 6;
      const fx = bx < CX ? bx : bx + 6;
      g.box(bx + 2, 10, fz, bx + 4, 13, fz, P_STAR_CYAN, 'emissive_rune');
      g.box(fx, 10, bz + 2, fx, 13, bz + 4, P_STAR_CYAN, 'emissive_rune');
    }
  }

  // 3. Front-Right Dry-Cavity Star-Mirror Reflection Pool (x = 74..90, z = 78..92, ZERO baked water!)
  g.box(74, 5, 78, 90, 13, 92, P_MARBLE_LT, 'stone_masonry');
  g.box(75, 13, 79, 89, 13, 91, P_GILDED, 'forged_metal');
  g.clearBox(77, 6, 81, 87, 13, 89);
  // Carved marble backplate + gilded star-spout grounded solidly on pool rear rim
  g.box(79, 13, 78, 85, 18, 79, P_MARBLE_IVORY, 'stone_masonry');
  g.box(80, 15, 79, 84, 17, 81, P_GILDED, 'forged_metal');

  // 4. Four-Sided Star-Marble & Night-Slate Arched Astronomical Colonnade (x = 20..91, z = 20..91, y = 8..50)
  // Four massive corner observatory bastion piers (10x10 each)
  for (const px of [20, 82]) {
    for (const pz of [20, 82]) {
      g.box(px, 8, pz, px + 9, PLATE_Y, pz + 9, P_NIGHT_MID, 'stone_masonry');
      g.box(px - 1, 8, pz - 1, px + 10, 12, pz + 10, P_NIGHT_DEEP, 'stone_masonry');
      g.box(px - 1, 46, pz - 1, px + 10, 48, pz + 10, P_BRONZE_BR, 'forged_metal');
      const rx = px < CX ? px : px + 8;
      const rz = pz < CZ ? pz : pz + 8;
      g.box(rx, 24, rz, rx + 1, 32, rz + 1, P_PRISM_VIOLET, 'emissive_rune');
    }
  }
  // Four cardinal semicircular star-marble archways (+Z, -Z, -X, +X)
  for (const sideZ of [20, 86]) {
    for (let x = 30; x <= 81; x += 1) {
      const dx = Math.abs(x - 55.5) / 14.0;
      const clearTop = dx < 1.0 ? Math.round(28 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 13) : 8;
      if (dx >= 1.0) {
        g.box(x, 8, sideZ, x, PLATE_Y, sideZ + 5, P_NIGHT_MID, 'stone_masonry');
      } else {
        g.box(x, clearTop, sideZ, x, PLATE_Y, sideZ + 5, P_NIGHT_MID, 'stone_masonry');
        g.box(x, clearTop, sideZ - 1, x, clearTop + 1, sideZ + 6, P_MARBLE_IVORY, 'stone_masonry');
      }
    }
    g.box(54, 41, sideZ - 1, 57, 45, sideZ + 6, P_GILDED, 'forged_metal');
  }
  for (const sideX of [20, 86]) {
    for (let z = 30; z <= 81; z += 1) {
      const dz = Math.abs(z - 55.5) / 14.0;
      const clearTop = dz < 1.0 ? Math.round(28 + Math.sqrt(Math.max(0, 1 - dz * dz)) * 13) : 8;
      if (dz >= 1.0) {
        g.box(sideX, 8, z, sideX + 5, PLATE_Y, z, P_NIGHT_MID, 'stone_masonry');
      } else {
        g.box(sideX, clearTop, z, sideX + 5, PLATE_Y, z, P_NIGHT_MID, 'stone_masonry');
        g.box(sideX - 1, clearTop, z, sideX + 6, clearTop + 1, z, P_MARBLE_IVORY, 'stone_masonry');
      }
    }
    g.box(sideX - 1, 41, 54, sideX + 6, 45, 57, P_GILDED, 'forged_metal');
  }

  // 5. Central Constellation Refraction Dial Pedestal & Interior Observatory Furnishings (y = 8..16)
  g.box(44, 8, 44, 67, 10, 67, P_NIGHT_DEEP, 'stone_masonry');
  g.box(47, 11, 47, 64, 13, 64, P_MARBLE_LT, 'stone_masonry');
  g.box(50, 14, 50, 61, 16, 61, P_BRONZE_DK, 'forged_metal');
  // Four cardinal floor-embedded astral star markers around dais (emissive_rune >= 2x2x2)
  g.box(55, 8, 69, 56, 9, 71, P_STAR_CYAN, 'emissive_rune');
  g.box(55, 8, 40, 56, 9, 42, P_STAR_CYAN, 'emissive_rune');
  g.box(69, 8, 55, 71, 9, 56, P_STAR_CYAN, 'emissive_rune');
  g.box(40, 8, 55, 42, 9, 56, P_STAR_CYAN, 'emissive_rune');

  // West star-marble observatory bench
  g.box(25, 11, 46, 30, 12, 65, P_MARBLE_IVORY, 'stone_masonry');
  g.box(26, 8, 48, 29, 10, 50, P_NIGHT_DEEP, 'stone_masonry');
  g.box(26, 8, 61, 29, 10, 63, P_NIGHT_DEEP, 'stone_masonry');
  // North star-chart lectern
  g.box(52, 8, 25, 59, 14, 30, P_NIGHT_DEEP, 'stone_masonry');
  g.box(51, 15, 25, 60, 16, 31, P_BRONZE_BR, 'forged_metal');

  // 6. Cornice, Clerestory Prism Drum, Stepped Night-Slate Dome & Astrolabe Spire (y = 49..94, 100% 6-connected!)
  // Overhanging cornice ring (inner opening strictly 30..81 so clerestory drum 26..85 rests 100% flush on y = 51!)
  g.box(17, 49, 17, 94, 51, 94, P_MARBLE_LT, 'stone_masonry');
  g.box(17, 51, 17, 94, 51, 94, P_GILDED, 'forged_metal');
  g.clearBox(30, 49, 30, 81, 51, 81);

  // Clerestory lantern drum (x = 26..85, z = 26..85, y = 52..61) with 4 cardinal arched prism windows
  g.box(26, 52, 26, 85, 61, 85, P_NIGHT_MID, 'stone_masonry');
  g.clearBox(30, 52, 30, 81, 61, 81);
  g.clearBox(47, 53, 81, 64, 59, 85);
  g.clearBox(47, 53, 26, 64, 59, 30);
  g.clearBox(26, 53, 47, 30, 59, 64);
  g.clearBox(81, 53, 47, 85, 59, 64);

  // Seven-tiered stepped night-slate dome with 4 gilded-bronze meridian ribs (y = 62..82)
  for (let tier = 0; tier < 7; tier += 1) {
    const ry0 = 62 + tier * 3;
    const ry1 = ry0 + 2;
    const pad = tier * 3;
    const x0 = 24 + pad;
    const x1 = 87 - pad;
    const z0 = 24 + pad;
    const z1 = 87 - pad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_DOME_SLATE : P_DOME_STEP, 'roof_tile');
      // Four gilded-bronze meridian ribs
      g.box(54, ry0, z0 - 1, 57, ry1 + 1, z1 + 1, P_GILDED, 'forged_metal');
      g.box(x0 - 1, ry0, 54, x1 + 1, ry1 + 1, 57, P_GILDED, 'forged_metal');
      if (tier < 5 && x0 + 4 < x1 - 4 && z0 + 4 < z1 - 4) {
        g.clearBox(x0 + 4, ry0, z0 + 4, x1 - 4, ry1, z1 - 4);
      }
    }
  }

  // Gilded Bronze Astrolabe Finial Spire & Astral Star Beacon Crown (y = 82..94, 100% 6-connected)
  g.box(48, 82, 48, 63, 84, 63, P_BRONZE_DK, 'forged_metal');
  g.box(51, 85, 51, 60, 86, 60, P_GILDED, 'forged_metal');
  g.box(54, 87, 54, 57, 91, 57, P_STAR_CYAN, 'emissive_rune');
  g.box(55, 92, 55, 56, 94, 56, P_PRISM_GOLD, 'emissive_glow');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptStarRefractionPlinth(g);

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
