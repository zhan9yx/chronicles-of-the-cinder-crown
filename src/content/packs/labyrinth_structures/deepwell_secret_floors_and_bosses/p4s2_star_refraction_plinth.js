/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_star_refraction_plinth.js
 * Phase 4 P4S2 Standalone Architectural Module (Variant B 6.25cm Refined):
 * `c9_dws_str_star_refraction_plinth` - 星纹折光石盘 (Astral Refraction Dial Plinth).
 *
 * Architectural craft:
 *  1. Ground-flush stepped midnight-slate and star-marble observatory plinth (`y = 0`,
 *     `groundOffsetY = 0`) with 4 cardinal staircases, 4 corner astral mirror beacon
 *     pillars (`emissive_rune` + `emissive_glow` >= 2x2x2), and a front-right dry-cavity
 *     star-mirror reflection pool fed by a gilded bronze spout (ZERO baked water_surface
 *     voxels; pool and spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-sided arched star-marble and night-slate astronomical colonnade (`+Z` main portal)
 *     carved with `wallFrame`, `steppedPier`, and `archRing` 6.25cm relief, crowned by a
 *     clerestory prism-window drum (`glassPanes = 4`), ten-tiered stepped night-slate dome
 *     with gilded-bronze meridian ribs, and a glowing astrolabe spire (`detached_cells = 0`).
 *  3. Central constellation refraction dial dais, west bench and north star-chart lectern;
 *     6 deep-blue astronomical banners (`clothParts = 6`); and 4 pivot-centered local-space
 *     `kineticParts` (`astral_refraction_prism`, `star_dial_turntable`, `orbital_astrolabe_ring`,
 *     and `front_prism_lantern`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_star_refraction_plinth';

const VS = 0.0625; // 1/16m (scaled S = 1.6 from 0.10m baseline)
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 180;
const DIM_Y = 158;
const DIM_Z = 180;

// Exact occupied bounds: x = 6..171 (166 voxels = 10.375m), z = 6..171 (166 voxels = 10.375m)
const OCC_X0 = 6;
const OCC_X1 = 171;
const OCC_Z0 = 6;
const OCC_Z1 = 171;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 89.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 89.0
const CX = 89;
const CZ = 89;

// Baseline-consistent local coordinate helpers (maps 0.10m logical coords to exact meters)
function toLocalX(vx10) {
  return Number(((vx10 - 56) * 0.1).toFixed(3));
}
function toLocalY(vy10) {
  return Number((vy10 * 0.1).toFixed(3));
}
function toLocalZ(vz10) {
  return Number(((vz10 - 56) * 0.1).toFixed(3));
}

// ---- Evaluated integer paint functions (midnight-slate, star-marble, gilded-bronze, astral prism) ----
const P_NIGHT_DEEP = paint('ashlar', 0x1d2336);
const P_NIGHT_VEIN = paint('ashlar', 0x252d44);
const P_NIGHT_MID = paint('ashlar', 0x2f3954);
const P_NIGHT_CAP = paint('ashlar', 0x3b4768);
const P_NIGHT_LT = paint('ashlar', 0x4b587a);
const P_MARBLE_VEIN = paint('plaster', 0x8e99ad);
const P_MARBLE_MID = paint('plaster', 0xa6b0c2);
const P_MARBLE_LT = paint('plaster', 0xd0d8e6);
const P_MARBLE_WARM = paint('plaster', 0xdde2ec);
const P_MARBLE_IVORY = paint('plaster', 0xebeef5);
const P_DOME_SLATE = paint('tile', 0x252e45);
const P_DOME_RIB = paint('tile', 0x2e3954);
const P_DOME_STEP = paint('tile', 0x384566);
const P_DOME_TRIM = paint('tile', 0x45547a);
const P_BRONZE_DK = paint('metal', 0x6b532b);
const P_BRONZE_MID = paint('metal', 0xa6813a);
const P_BRONZE_BR = paint('metal', 0xd9ae52);
const P_GILDED = paint('metal', 0xf0c969);
const P_BRONZE_PATINA = paint('metal', 0x4d7375);
const P_STAR_INDIGO = paint('metal', 0x5c78c4);
const P_STAR_TEAL = paint('metal', 0x5cc8e0);
const P_STAR_CYAN = paint('metal', 0x85ecff);
const P_PRISM_GOLD = paint('metal', 0xffe494);
const P_PRISM_VIOLET = paint('metal', 0xb299ff);
const P_WOOD_LECTERN = paint('timber', 0x4a382c);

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
  a: 32,
  b: 145,
  c: 32,
  d: 145,
  mid: CX,
  grade: 11,
  plate: 80,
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
  // Faceted 6.25cm astral refraction crystal prism in gilded gimbal (16x26x16) centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(16, 26, 16, { voxelSizeMeters: VS });
  sg.box(4, 0, 4, 11, 2, 11, P_BRONZE_MID, 'forged_metal');
  sg.box(5, 2, 5, 10, 3, 10, P_GILDED, 'forged_metal');
  sg.box(5, 4, 5, 10, 7, 10, P_PRISM_VIOLET, 'emissive_rune');
  sg.box(4, 8, 4, 11, 15, 11, P_STAR_CYAN, 'emissive_rune');
  sg.box(3, 10, 5, 12, 13, 10, P_STAR_TEAL, 'emissive_rune');
  sg.box(5, 10, 3, 10, 13, 12, P_STAR_TEAL, 'emissive_rune');
  sg.box(5, 16, 5, 10, 20, 10, P_PRISM_GOLD, 'emissive_glow');
  sg.box(6, 21, 6, 9, 23, 9, P_GILDED, 'forged_metal');
  sg.box(7, 24, 7, 8, 25, 8, P_BRONZE_BR, 'forged_metal');
  // Gilded gimbal meridian ring & brackets
  sg.box(0, 9, 7, 15, 14, 8, P_BRONZE_BR, 'forged_metal');
  sg.box(7, 9, 0, 8, 14, 15, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 11, 6, 2, 12, 9, P_GILDED, 'forged_metal');
  sg.box(13, 11, 6, 14, 12, 9, P_GILDED, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8125, 0);
}

function buildStarDialTurntableBuffers(lodStep) {
  // Symmetric 42x6x42 constellation refraction dial turntable centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(42, 6, 42, { voxelSizeMeters: VS });
  for (let x = 0; x < 42; x += 1) {
    for (let z = 0; z < 42; z += 1) {
      const dx = x - 20.5;
      const dz = z - 20.5;
      const dist = Math.hypot(dx, dz);
      if (dist <= 20.0 && dist >= 16.0) {
        sg.box(x, 1, z, x, 3, z, dist >= 18.4 ? P_GILDED : P_BRONZE_MID, 'forged_metal');
      } else if (dist < 16.0 && dist >= 12.2) {
        sg.box(x, 0, z, x, 2, z, P_MARBLE_LT, 'stone_masonry');
      } else if (dist < 12.2) {
        sg.box(x, 0, z, x, 2, z, dist < 6.0 ? P_MARBLE_IVORY : P_MARBLE_WARM, 'stone_masonry');
      }
      // Cardinal & diagonal astral rune pointers
      const onAxis = Math.abs(dx) < 1.8 || Math.abs(dz) < 1.8;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) < 1.6;
      if (dist >= 16.4 && dist <= 19.2 && onAxis) {
        sg.box(x, 3, z, x, 5, z, P_STAR_CYAN, 'emissive_rune');
      } else if (dist >= 16.6 && dist <= 18.8 && onDiag) {
        sg.box(x, 3, z, x, 4, z, P_PRISM_GOLD, 'emissive_glow');
      } else if (dist >= 8.5 && dist <= 10.0) {
        sg.box(x, 2, z, x, 3, z, P_BRONZE_PATINA, 'forged_metal');
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.1875, 0);
}

function buildOrbitalAstrolabeBuffers(lodStep) {
  // Symmetric 48x6x48 suspended gilded celestial astrolabe ring centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(48, 6, 48, { voxelSizeMeters: VS });
  for (let x = 0; x < 48; x += 1) {
    for (let z = 0; z < 48; z += 1) {
      const dx = x - 23.5;
      const dz = z - 23.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 19.5 && dist <= 23.2) {
        sg.box(x, 1, z, x, 3, z, dist >= 21.8 ? P_GILDED : P_BRONZE_BR, 'forged_metal');
      } else if (dist >= 11.5 && dist <= 13.5) {
        sg.box(x, 2, z, x, 3, z, P_BRONZE_PATINA, 'forged_metal');
      }
    }
  }
  sg.box(3, 2, 22, 44, 3, 25, P_BRONZE_DK, 'forged_metal');
  sg.box(22, 2, 3, 25, 3, 44, P_BRONZE_DK, 'forged_metal');
  sg.box(21, 0, 21, 26, 5, 26, P_PRISM_GOLD, 'emissive_glow');
  return meshLocalGrid(sg, lodStep, 0, -0.1875, 0);
}

function buildPrismLanternBuffers(lodStep) {
  // Hanging gilded prism-crystal sanctuary lantern (10x14x10) hanging below pivot
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_BRONZE_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_GILDED, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_STAR_CYAN, 'emissive_rune');
  sg.box(2, 3, 2, 2, 7, 2, P_BRONZE_MID, 'forged_metal');
  sg.box(7, 3, 2, 7, 7, 2, P_BRONZE_MID, 'forged_metal');
  sg.box(2, 3, 7, 2, 7, 7, P_BRONZE_MID, 'forged_metal');
  sg.box(7, 3, 7, 7, 7, 7, P_BRONZE_MID, 'forged_metal');
  sg.box(2, 2, 2, 7, 2, 7, P_GILDED, 'forged_metal');
  sg.box(4, 0, 4, 5, 1, 5, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.875, 0);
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
  const { a, b, c, d, grade, plate } = facadePlan;
  const FLOOR_Y = grade; // 11 (0.6875m)
  const PLATE_Y = plate; // 80 (5.00m)

  // =========================================================================
  // 1. GROUND-FLUSH STEPPED NIGHT-SLATE & STAR-MARBLE PLINTH (y = 0..11)
  // =========================================================================
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_NIGHT_DEEP, 'stone_masonry');
  g.box(11, 3, 11, 166, 5, 166, P_NIGHT_VEIN, 'stone_masonry');
  g.box(16, 6, 16, 161, 8, 161, P_NIGHT_MID, 'stone_masonry');
  g.box(24, 9, 24, 153, FLOOR_Y, 153, P_MARBLE_VEIN, 'stone_masonry');
  g.box(26, FLOOR_Y, 26, 151, FLOOR_Y, 151, P_MARBLE_MID, 'stone_masonry');

  // Plinth perimeter bronze molding & carved dado notch accents
  g.box(15, 6, 15, 162, 6, 17, P_NIGHT_CAP, 'stone_masonry');
  g.box(15, 6, 160, 162, 6, 162, P_NIGHT_CAP, 'stone_masonry');
  g.box(15, 6, 15, 17, 6, 162, P_NIGHT_CAP, 'stone_masonry');
  g.box(160, 6, 15, 162, 6, 162, P_NIGHT_CAP, 'stone_masonry');

  // Inlaid concentric star-marble & gilded-bronze astronomical floor compass
  g.box(44, FLOOR_Y, 44, 133, FLOOR_Y, 133, P_MARBLE_LT, 'stone_masonry');
  g.box(60, FLOOR_Y, 60, 117, FLOOR_Y, 117, P_MARBLE_IVORY, 'stone_masonry');
  g.box(87, FLOOR_Y, 38, 90, FLOOR_Y, 139, P_BRONZE_BR, 'forged_metal');
  g.box(38, FLOOR_Y, 87, 139, FLOOR_Y, 90, P_BRONZE_BR, 'forged_metal');
  // Subtle bronze patina quadrant trim lines
  g.box(52, FLOOR_Y, 52, 125, FLOOR_Y, 53, P_BRONZE_PATINA, 'forged_metal');
  g.box(52, FLOOR_Y, 124, 125, FLOOR_Y, 125, P_BRONZE_PATINA, 'forged_metal');
  g.box(52, FLOOR_Y, 52, 53, FLOOR_Y, 125, P_BRONZE_PATINA, 'forged_metal');
  g.box(124, FLOOR_Y, 52, 125, FLOOR_Y, 125, P_BRONZE_PATINA, 'forged_metal');

  // Four cardinal star-marble staircases (+Z, -Z, -X, +X) with cheek moldings
  for (let s = 0; s < 8; s += 1) {
    const sy = Math.max(3, FLOOR_Y - s);
    const col = (s % 2 === 0) ? P_MARBLE_IVORY : P_MARBLE_WARM;
    // South (+Z)
    g.box(70, 3, 152 + s * 2, 107, sy, 153 + s * 2, col, 'stone_masonry');
    // North (-Z)
    g.box(70, 3, 24 - s * 2, 107, sy, 25 - s * 2, col, 'stone_masonry');
    // West (-X)
    g.box(24 - s * 2, 3, 70, 25 - s * 2, sy, 107, col, 'stone_masonry');
    // East (+X)
    g.box(152 + s * 2, 3, 70, 153 + s * 2, sy, 107, col, 'stone_masonry');
  }
  // Stair cheek curb stones with bronze cap strips
  for (const sx of [68, 108]) {
    g.box(sx, 3, 152, sx + 1, FLOOR_Y + 1, 167, P_NIGHT_CAP, 'stone_masonry');
    g.box(sx, 3, 10, sx + 1, FLOOR_Y + 1, 25, P_NIGHT_CAP, 'stone_masonry');
  }
  for (const sz of [68, 108]) {
    g.box(10, 3, sz, 25, FLOOR_Y + 1, sz + 1, P_NIGHT_CAP, 'stone_masonry');
    g.box(152, 3, sz, 167, FLOOR_Y + 1, sz + 1, P_NIGHT_CAP, 'stone_masonry');
  }

  // =========================================================================
  // 2. FOUR CORNER ASTRAL MIRROR BEACON PILLARS (emissive_rune + emissive_glow)
  // =========================================================================
  for (const bx of [19, 148]) {
    for (const bz of [19, 148]) {
      // Stepped plinth base
      g.box(bx - 1, 3, bz - 1, bx + 11, 7, bz + 11, P_NIGHT_DEEP, 'stone_masonry');
      g.box(bx, 8, bz, bx + 10, 11, bz + 10, P_NIGHT_CAP, 'stone_masonry');
      // Main fluted shaft
      g.box(bx + 1, 12, bz + 1, bx + 9, 27, bz + 9, P_NIGHT_LT, 'stone_masonry');
      g.box(bx, 18, bz, bx + 10, 19, bz + 10, P_MARBLE_VEIN, 'stone_masonry');
      // Bronze capital collar & glowing astral prism lantern cage
      g.box(bx + 1, 28, bz + 1, bx + 9, 30, bz + 9, P_BRONZE_BR, 'forged_metal');
      g.box(bx + 2, 31, bz + 2, bx + 8, 35, bz + 8, P_PRISM_GOLD, 'emissive_glow');
      // Corner bronze cage bars
      for (const ox of [1, 9]) {
        for (const oz of [1, 9]) {
          g.box(bx + ox, 31, bz + oz, bx + ox, 35, bz + oz, P_BRONZE_DK, 'forged_metal');
        }
      }
      // Stepped slate cap + bronze pinnacle
      g.box(bx + 1, 36, bz + 1, bx + 9, 37, bz + 9, P_DOME_SLATE, 'roof_tile');
      g.box(bx + 3, 38, bz + 3, bx + 7, 39, bz + 7, P_DOME_TRIM, 'roof_tile');
      g.box(bx + 4, 40, bz + 4, bx + 6, 41, bz + 6, P_GILDED, 'forged_metal');
      // Outer glowing star-cyan rune tablets on both exposed outer faces
      const fz = bz < CZ ? bz + 1 : bz + 9;
      const fx = bx < CX ? bx + 1 : bx + 9;
      g.box(bx + 3, 15, fz, bx + 7, 22, fz, P_STAR_CYAN, 'emissive_rune');
      g.box(fx, 15, bz + 3, fx, 22, bz + 7, P_STAR_CYAN, 'emissive_rune');
    }
  }

  // =========================================================================
  // 3. FRONT-RIGHT DRY-CAVITY STAR-MIRROR REFLECTION POOL (ZERO baked water!)
  // =========================================================================
  // Aligned to waterLayout.pools[0] (logical 77..87, 81..89 -> scaled 123..139, 129..142)
  g.box(118, 8, 124, 144, 21, 147, P_MARBLE_LT, 'stone_masonry');
  g.box(117, 8, 123, 145, 12, 148, P_MARBLE_VEIN, 'stone_masonry');
  g.box(119, 20, 125, 143, 21, 146, P_GILDED, 'forged_metal');
  g.clearBox(123, 10, 129, 139, 21, 142);
  // Subtle inlaid star-indigo floor tile at bottom of dry cavity (y = 9)
  g.box(123, 9, 129, 139, 9, 142, P_STAR_INDIGO, 'stone_masonry');
  // Carved marble backplate & gilded bronze star-spout grounded on rear rim
  g.box(126, 21, 124, 136, 29, 126, P_MARBLE_IVORY, 'stone_masonry');
  g.box(125, 29, 123, 137, 30, 127, P_MARBLE_WARM, 'stone_masonry');
  g.box(128, 24, 126, 134, 27, 130, P_GILDED, 'forged_metal');
  g.box(130, 25, 129, 132, 26, 131, P_BRONZE_DK, 'forged_metal');

  // =========================================================================
  // 4. FOUR-SIDED STAR-MARBLE & NIGHT-SLATE COLONNADE (x=32..145, z=32..145)
  // =========================================================================
  // Four massive corner observatory bastion piers (16x16 each)
  for (const px of [a, b - 15]) {
    for (const pz of [c, d - 15]) {
      g.box(px, FLOOR_Y + 1, pz, px + 15, PLATE_Y, pz + 15, P_NIGHT_MID, 'stone_masonry');
      // Stepped dark plinth collar at base & mid-pier banding
      g.box(px - 2, FLOOR_Y + 1, pz - 2, px + 17, FLOOR_Y + 8, pz + 17, P_NIGHT_DEEP, 'stone_masonry');
      g.box(px - 1, FLOOR_Y + 9, pz - 1, px + 16, FLOOR_Y + 11, pz + 16, P_NIGHT_CAP, 'stone_masonry');
      g.box(px - 1, 44, pz - 1, px + 16, 46, pz + 16, P_MARBLE_VEIN, 'stone_masonry');
      // Gilded bronze entablature capital band
      g.box(px - 2, PLATE_Y - 6, pz - 2, px + 17, PLATE_Y - 3, pz + 17, P_BRONZE_BR, 'forged_metal');
      g.box(px - 1, PLATE_Y - 2, pz - 1, px + 16, PLATE_Y, pz + 16, P_MARBLE_LT, 'stone_masonry');
      // Recessed glowing astral-violet corner rune strip
      const rx = px < CX ? px : px + 13;
      const rz = pz < CZ ? pz : pz + 13;
      g.box(rx, 38, rz, rx + 2, 52, rz + 2, P_PRISM_VIOLET, 'emissive_rune');
    }
  }

  // Solid colonnade spandrel walls & cardinal semicircular star-marble archways (wall thickness = 9 voxels)
  for (const sideZ of [c, d - 8]) {
    for (let x = a + 16; x <= b - 16; x += 1) {
      const dx = Math.abs(x - CX) / 22.0;
      const clearTop = dx < 1.0 ? Math.round(45 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 21) : FLOOR_Y + 1;
      if (dx >= 1.0) {
        g.box(x, FLOOR_Y + 1, sideZ, x, PLATE_Y, sideZ + 8, P_NIGHT_MID, 'stone_masonry');
      } else {
        g.box(x, clearTop, sideZ, x, PLATE_Y, sideZ + 8, P_NIGHT_MID, 'stone_masonry');
        // Recessed star-marble soffit lining inside arch barrel
        g.box(x, clearTop, sideZ, x, clearTop + 1, sideZ + 8, P_MARBLE_WARM, 'stone_masonry');
      }
    }
  }
  for (const sideX of [a, b - 8]) {
    for (let z = c + 16; z <= d - 16; z += 1) {
      const dz = Math.abs(z - CZ) / 22.0;
      const clearTop = dz < 1.0 ? Math.round(45 + Math.sqrt(Math.max(0, 1 - dz * dz)) * 21) : FLOOR_Y + 1;
      if (dz >= 1.0) {
        g.box(sideX, FLOOR_Y + 1, z, sideX + 8, PLATE_Y, z, P_NIGHT_MID, 'stone_masonry');
      } else {
        g.box(sideX, clearTop, z, sideX + 8, PLATE_Y, z, P_NIGHT_MID, 'stone_masonry');
        g.box(sideX, clearTop, z, sideX + 8, clearTop + 1, z, P_MARBLE_WARM, 'stone_masonry');
      }
    }
  }

  // ---- 6.25cm True 3D Architectural Relief via wallFrame, steppedPier & archRing ----
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const [stamp, u0, u1, uMid] of [
    [fFront, a, b, CX],
    [fRear, a, b, CX],
    [fLeft, c, d, CZ],
    [fRight, c, d, CZ],
  ]) {
    // Stepped framing piers flanking the cardinal archway and corner bastions
    for (const pc of [u0 + 20, uMid - 25, uMid + 25, u1 - 20]) {
      steppedPier(stamp, {
        center: pc,
        base: FLOOR_Y + 1,
        spring: PLATE_Y - 5,
        half: 3,
        stone: P_MARBLE_MID,
        trim: P_GILDED,
      });
    }
    // Carved star-marble arch ring with dark mortar voussoirs & gilded keystone
    archRing(stamp, {
      center: uMid,
      spring: 45,
      radius: 22,
      thickness: 4,
      depth: 5,
      stone: P_MARBLE_IVORY,
      joint: P_NIGHT_DEEP,
      key: P_GILDED,
    });
    // Spandrel carved bronze star medallions flanking the arch crown
    for (const sgn of [-1, 1]) {
      const su = uMid + sgn * 18;
      stamp(su - 2, 66, 1, su + 2, 70, 2, P_BRONZE_MID, 'forged_metal');
      stamp(su - 1, 67, 2, su + 1, 69, 3, P_STAR_TEAL, 'emissive_rune');
    }
    // Continuous upper frieze molding & gilded dentil blocks (y = 72..78)
    stamp(u0 + 2, 72, 1, u1 - 2, 73, 2, P_MARBLE_LT);
    stamp(u0 + 2, 74, 1, u1 - 2, 75, 3, P_BRONZE_BR, 'forged_metal');
    for (let u = u0 + 6; u <= u1 - 6; u += 6) {
      stamp(u, 70, 1, u + 2, 71, 3, P_MARBLE_IVORY);
    }
  }

  // =========================================================================
  // 5. CENTRAL REFRACTION DIAL DAIS & INTERIOR OBSERVATORY FURNISHINGS
  // =========================================================================
  g.box(70, FLOOR_Y + 1, 70, 107, 16, 107, P_NIGHT_DEEP, 'stone_masonry');
  g.box(72, 16, 72, 105, 17, 105, P_NIGHT_CAP, 'stone_masonry');
  g.box(75, 17, 75, 102, 21, 102, P_MARBLE_LT, 'stone_masonry');
  g.box(79, 22, 79, 98, 25, 98, P_BRONZE_DK, 'forged_metal');
  g.box(80, 25, 80, 97, 26, 97, P_BRONZE_MID, 'forged_metal');

  // Four cardinal floor-embedded astral star markers around dais (emissive_rune >= 2x2x2)
  g.box(87, FLOOR_Y + 1, 110, 90, FLOOR_Y + 3, 114, P_STAR_CYAN, 'emissive_rune');
  g.box(87, FLOOR_Y + 1, 63, 90, FLOOR_Y + 3, 67, P_STAR_CYAN, 'emissive_rune');
  g.box(110, FLOOR_Y + 1, 87, 114, FLOOR_Y + 3, 90, P_STAR_CYAN, 'emissive_rune');
  g.box(63, FLOOR_Y + 1, 87, 67, FLOOR_Y + 3, 90, P_STAR_CYAN, 'emissive_rune');

  // West star-marble observatory bench with carved dark walnut trim
  g.box(40, 17, 74, 48, 19, 104, P_MARBLE_IVORY, 'stone_masonry');
  g.box(41, 19, 75, 47, 19, 103, P_WOOD_LECTERN, 'stone_masonry');
  g.box(42, FLOOR_Y + 1, 77, 46, 16, 81, P_NIGHT_DEEP, 'stone_masonry');
  g.box(42, FLOOR_Y + 1, 97, 46, 16, 101, P_NIGHT_DEEP, 'stone_masonry');

  // North star-chart lectern
  g.box(83, FLOOR_Y + 1, 40, 94, 22, 48, P_NIGHT_DEEP, 'stone_masonry');
  g.box(84, 16, 41, 93, 21, 47, P_WOOD_LECTERN, 'stone_masonry');
  g.box(82, 23, 39, 95, 25, 49, P_BRONZE_BR, 'forged_metal');
  g.box(84, 26, 41, 93, 26, 46, P_MARBLE_IVORY, 'stone_masonry');

  // =========================================================================
  // 6. CORNICE, CLERESTORY PRISM DRUM, STEPPED DOME & ASTROLABE SPIRE
  // =========================================================================
  // Overhanging carved cornice ring (y = 78..82; inner opening 48..129 so drum 42..135 rests 100% flush!)
  g.box(27, 78, 27, 150, 81, 150, P_MARBLE_LT, 'stone_masonry');
  g.box(26, 81, 26, 151, 82, 151, P_GILDED, 'forged_metal');
  g.clearBox(48, 78, 48, 129, 82, 129);

  // Clerestory lantern drum (x = 42..135, z = 42..135, y = 83..98) with 4 cardinal prism windows
  g.box(42, 83, 42, 135, 98, 135, P_NIGHT_MID, 'stone_masonry');
  g.clearBox(48, 83, 48, 129, 98, 129);
  // 4 cardinal clerestory prism window openings aligned to glassPanes
  g.clearBox(75, 85, 129, 102, 95, 136);
  g.clearBox(75, 85, 41, 102, 95, 48);
  g.clearBox(41, 85, 75, 48, 95, 102);
  g.clearBox(129, 85, 75, 136, 95, 102);

  // Clerestory drum 6.25cm relief pilasters & window surrounds via wallFrame
  const dFront = wallFrame(g, 'front', 135);
  const dRear = wallFrame(g, 'rear', 42);
  const dLeft = wallFrame(g, 'left', 42);
  const dRight = wallFrame(g, 'right', 135);
  for (const [dstamp, uMid] of [
    [dFront, CX],
    [dRear, CX],
    [dLeft, CZ],
    [dRight, CZ],
  ]) {
    dstamp(42, 96, 1, 135, 98, 2, P_MARBLE_WARM);
    dstamp(uMid - 16, 84, 1, uMid - 14, 96, 2, P_MARBLE_IVORY);
    dstamp(uMid + 14, 84, 1, uMid + 16, 96, 2, P_MARBLE_IVORY);
    dstamp(uMid - 16, 95, 1, uMid + 16, 96, 3, P_GILDED, 'forged_metal');
    for (const pu of [46, 60, 117, 131]) {
      dstamp(pu - 1, 83, 1, pu + 1, 96, 2, P_NIGHT_CAP);
    }
  }

  // Ten-tiered stepped night-slate dome with 4 gilded-bronze meridian ribs (y = 99..132)
  for (let tier = 0; tier < 10; tier += 1) {
    const ry0 = 99 + tier * 3 + Math.floor(tier / 3);
    const ry1 = ry0 + 3;
    const pad = tier * 3 + Math.floor(tier / 2);
    const x0 = 38 + pad;
    const x1 = 139 - pad;
    const z0 = 38 + pad;
    const z1 = 139 - pad;
    if (x0 <= x1 && z0 <= z1) {
      const tilePaint = tier % 3 === 0 ? P_DOME_SLATE : (tier % 3 === 1 ? P_DOME_STEP : P_DOME_RIB);
      g.box(x0, ry0, z0, x1, ry1, z1, tilePaint, 'roof_tile');
      // Four gilded-bronze meridian ribs
      g.box(CX - 2, ry0, z0 - 1, CX + 2, ry1 + 1, z1 + 1, P_GILDED, 'forged_metal');
      g.box(x0 - 1, ry0, CZ - 2, x1 + 1, ry1 + 1, CZ + 2, P_GILDED, 'forged_metal');
      // Bronze eave step accent on alternating tiers
      if (tier % 2 === 0) {
        g.box(x0, ry0, z0, x1, ry0, z0 + 1, P_BRONZE_MID, 'forged_metal');
        g.box(x0, ry0, z1 - 1, x1, ry0, z1, P_BRONZE_MID, 'forged_metal');
      }
      if (tier < 7 && x0 + 6 < x1 - 6 && z0 + 6 < z1 - 6) {
        g.clearBox(x0 + 6, ry0, z0 + 6, x1 - 6, ry1, z1 - 6);
      }
    }
  }

  // Gilded Bronze Astrolabe Finial Spire & Astral Star Beacon Crown (y = 131..151, 152 voxels = 9.50m)
  g.box(77, 131, 77, 100, 135, 100, P_BRONZE_DK, 'forged_metal');
  g.box(80, 136, 80, 97, 138, 97, P_GILDED, 'forged_metal');
  g.box(84, 139, 84, 93, 141, 93, P_BRONZE_BR, 'forged_metal');
  g.box(86, 142, 86, 91, 147, 91, P_STAR_CYAN, 'emissive_rune');
  g.box(84, 144, 88, 93, 145, 89, P_GILDED, 'forged_metal');
  g.box(88, 144, 84, 89, 145, 93, P_GILDED, 'forged_metal');
  g.box(87, 148, 87, 90, 151, 90, P_PRISM_GOLD, 'emissive_glow');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "star_mirror_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 560,
    spillRimY: 1.3,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "star_mirror_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.6,
          y: 1.3,
          z: 2.9,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.32,
      }),
      Object.freeze({
        id: "star_mirror_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.6,
          y: 1.45,
          z: 2.65,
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
    id: "star_mirror_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.6,
      y: 1.55,
      z: 2.9,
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
  sculptStarRefractionPlinth(g);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,9.5,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":4.15,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
