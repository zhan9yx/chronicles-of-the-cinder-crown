/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_safehouse_ward_stele.js
 * Phase 4 P4S2 Standalone Architectural Module (Unified Variant B VS = 0.0625m):
 * `c6_lab_safehouse_ward_stele` - 安全屋护界石碑亭 (Safehouse Ward Sanctuary Pavilion).
 *
 * Architectural craft:
 *  1. Ground-flush stepped labyrinth slate & cut-stone sanctuary plinth (`y = 0`,
 *     `groundOffsetY = 0`) with 4 cardinal approach staircases, 4 corner guardian
 *     brazier pillars (`emissive_glow` + `emissive_rune`), vanguard repair anvil,
 *     and a front-right dry-cavity carved blessing basin (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-sided thick cut-stone arched colonnade pavilion (`+Z` main portal) with
 *     6.25cm ArchitecturalRelief (`archRing` voussoirs & `steppedPier` bastion shafts),
 *     crowned by a multi-tiered stepped stone dome with radial bronze ribs, clerestory
 *     arched windows (`glassPanes`), and a glowing apex crystal finial.
 *  3. Central towering warm-alabaster & bronze-filigree ward stele inlaid with glowing
 *     exorcism runes on all 4 faces and topped by a sanctuary ward crystal (`emissive_rune`),
 *     plus ward banners (`clothParts`) and 4 pivot-centered local-space `kineticParts`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_safehouse_ward_stele';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 174;
const DIM_Y = 158;
const DIM_Z = 174;

// Exact occupied bounds: x = 7..166 (160 * 0.0625 = 10.0m), z = 7..166 (10.0m)
const OCC_X0 = 7;
const OCC_X1 = 166;
const OCC_Z0 = 7;
const OCC_Z1 = 166;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 87.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 87.0
const CX = 87;
const CZ = 87;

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
const P_SLATE_BASE = paint('ashlar', 0x3b4048);
const P_STONE_DK = paint('ashlar', 0x545b63);
const P_STONE_MID = paint('ashlar', 0x737b84);
const P_STONE_WARM = paint('ashlar', 0x7e8388);
const P_STONE_LT = paint('ashlar', 0x9aa2ab);
const P_ALABASTER = paint('plaster', 0xe5dfd2);
const P_ALABASTER_SH = paint('plaster', 0xc9c1b2);
const P_ALABASTER_WARM = paint('plaster', 0xd8d0be);
const P_DOME_SLATE = paint('tile', 0x48525e);
const P_DOME_STEP = paint('tile', 0x5c6775);
const P_DOME_TRIM = paint('tile', 0x6b7785);
const P_BRONZE_DK = paint('metal', 0x7d5d2b);
const P_BRONZE = paint('metal', 0xb88b3e);
const P_BRONZE_BR = paint('metal', 0xdcb057);
const P_IRON_DK = paint('metal', 0x2c3038);
const P_TIMBER_BENCH = paint('timber', 0x6e4e34);
const P_BANNER_TEAL = paint('silk', 0x2e6e78);
const P_BANNER_IVORY = paint('silk', 0xdcd5c2);
const P_BRAZIER_GLOW = paint('metal', 0xffc85c);
const P_WARD_CYAN = paint('metal', 0x58ecff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 614,
  name: '安全屋护界石碑亭',
  nameEn: 'Safehouse Ward Sanctuary Pavilion',
  lore: '迷宫深层厚石拱顶护界碑亭，中央耸立铭刻驱魔青光符文的暖白方碑与悬浮符环，四隅火盆长明，石阶旁设圣水庇护泉钵与先遣修补铁砧。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'labyrinth_safehouse',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.4,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth', 'safehouse', 'ward_stele', 'rest_sanctuary']),
});

export const facadePlan = Object.freeze({
  a: 32,
  b: 141,
  c: 32,
  d: 141,
  mid: CX,
  grade: 11,
  plate: 80,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.3125]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.6875,
    z: toLocalZ(141),
    widthMeters: 2.4,
    heightMeters: 3.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ward_stele_sanctuary_chamber',
      name: '护界石碑庇护圣厅',
      story: 1,
      floorY: 0.6875,
      ceilingY: 5.0,
      bounds: Object.freeze({ minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved blessing font + spout pour, ZERO baked water voxels) ----


// ---- Glass Panes (4 arched clerestory sanctuary lantern windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(CX), toLocalY(sc(56)), toLocalZ(81.5 * S)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(CX), toLocalY(sc(56)), toLocalZ(26.5 * S)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(26.5 * S), toLocalY(sc(56)), toLocalZ(CZ)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(81.5 * S), toLocalY(sc(56)), toLocalZ(CZ)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 woven teal-and-ivory sanctuary ward banners on corner piers) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(25)), toLocalY(sc(44)), toLocalZ(143)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x2e6e78, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(82)), toLocalY(sc(44)), toLocalZ(143)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x2e6e78, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(25)), toLocalY(sc(44)), toLocalZ(30)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdcd5c2, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(82)), toLocalY(sc(44)), toLocalZ(30)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdcd5c2, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'floating_ward_ring',
    node: 'floating_ward_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(sc(41)), toLocalZ(CZ)]),
    position: Object.freeze([toLocalX(CX), toLocalY(sc(41)), toLocalZ(CZ)]),
    rangeRad: 6.28,
    speed: 0.55,
  }),
  Object.freeze({
    id: 'sanctuary_astrolabe_wheel',
    node: 'sanctuary_astrolabe_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(sc(58)), toLocalZ(CZ)]),
    position: Object.freeze([toLocalX(CX), toLocalY(sc(58)), toLocalZ(CZ)]),
    rangeRad: -6.28,
    speed: 0.35,
  }),
  Object.freeze({
    id: 'front_ward_lantern_left',
    node: 'front_ward_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(44)), toLocalY(sc(42)), toLocalZ(sc(84))]),
    position: Object.freeze([toLocalX(sc(44)), toLocalY(sc(42)), toLocalZ(sc(84))]),
    rangeRad: 0.14,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'front_ward_lantern_right',
    node: 'front_ward_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(63)), toLocalY(sc(42)), toLocalZ(sc(84))]),
    position: Object.freeze([toLocalX(sc(63)), toLocalY(sc(42)), toLocalZ(sc(84))]),
    rangeRad: 0.14,
    speed: 1.45,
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
    makeSocket('sock_front_sanctuary_arch', toLocalX(CX), toLocalY(11), toLocalZ(sc(91)), toLocalX(CX), toLocalY(11), toLocalZ(sc(84)), toLocalX(CX), toLocalY(11), toLocalZ(sc(74))),
    makeSocket('sock_touch_ward_stele', toLocalX(CX), toLocalY(11), toLocalZ(sc(69)), toLocalX(CX), toLocalY(11), toLocalZ(sc(64)), toLocalX(CX), toLocalY(11), toLocalZ(sc(72)), 'floating_ward_ring'),
    makeSocket('sock_rest_bench', toLocalX(sc(34)), toLocalY(11), toLocalZ(CZ), toLocalX(sc(29)), toLocalY(11), toLocalZ(CZ), toLocalX(sc(37)), toLocalY(11), toLocalZ(CZ)),
    makeSocket('sock_blessing_basin', toLocalX(sc(68)), toLocalY(11), toLocalZ(sc(82)), toLocalX(sc(72)), toLocalY(11), toLocalZ(sc(82)), toLocalX(sc(65)), toLocalY(11), toLocalZ(sc(86))),
    makeSocket('sock_vanguard_anvil', toLocalX(sc(36)), toLocalY(11), toLocalZ(sc(79)), toLocalX(sc(32)), toLocalY(11), toLocalZ(sc(79)), toLocalX(sc(39)), toLocalY(11), toLocalZ(sc(83))),
    makeSocket('sock_stele_light', toLocalX(CX), toLocalY(11), toLocalZ(sc(69)), toLocalX(CX), toLocalY(11), toLocalZ(sc(64)), toLocalX(CX), toLocalY(11), toLocalZ(sc(72))),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_sanctuary_entry',
      kind: 'door',
      socket: 'sock_front_sanctuary_arch',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(20)), toLocalZ(sc(84))]),
    }),
    Object.freeze({
      id: 'port_ward_stele_attune',
      kind: 'control',
      socket: 'sock_touch_ward_stele',
      node: 'floating_ward_ring',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(24)), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_sanctuary_bench',
      kind: 'seat',
      socket: 'sock_rest_bench',
      at: Object.freeze([toLocalX(sc(27)), toLocalY(sc(11)), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_blessing_font',
      kind: 'water',
      socket: 'sock_blessing_basin',
      at: Object.freeze([toLocalX(sc(77)), toLocalY(sc(12)), toLocalZ(sc(81))]),
    }),
    Object.freeze({
      id: 'port_vanguard_anvil',
      kind: 'counter',
      socket: 'sock_vanguard_anvil',
      at: Object.freeze([toLocalX(sc(30)), toLocalY(sc(14)), toLocalZ(sc(79))]),
    }),
    Object.freeze({
      id: 'port_stele_ward_light',
      kind: 'light',
      socket: 'sock_stele_light',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(50)), toLocalZ(CZ)]),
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

function buildFloatingWardRingBuffers(lodStep) {
  // Symmetric 36x8x36 floating bronze-and-rune ring centered strictly at local (0, 0, 0)
  const sg = new VoxelCraftGrid(36, 8, 36, { voxelSizeMeters: VS });
  for (let x = 0; x < 36; x += 1) {
    for (let z = 0; z < 36; z += 1) {
      const dx = x - 17.5;
      const dz = z - 17.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 12.5 && dist <= 16.3) {
        sg.box(x, 2, z, x, 4, z, P_BRONZE, 'forged_metal');
        if (Math.abs(dx) < 2.5 || Math.abs(dz) < 2.5) {
          sg.box(x, 1, z, x, 5, z, P_WARD_CYAN, 'emissive_rune');
        }
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildAstrolabeWheelBuffers(lodStep) {
  // Symmetric 42x6x42 bronze arcane astrolabe wheel centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(42, 6, 42, { voxelSizeMeters: VS });
  for (let x = 0; x < 42; x += 1) {
    for (let z = 0; z < 42; z += 1) {
      const dx = x - 20.5;
      const dz = z - 20.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 16.3 && dist <= 19.5) {
        sg.box(x, 1, z, x, 3, z, P_BRONZE_BR, 'forged_metal');
      }
    }
  }
  sg.box(3, 1, 19, 38, 3, 21, P_BRONZE_DK, 'forged_metal');
  sg.box(19, 1, 3, 21, 3, 38, P_BRONZE_DK, 'forged_metal');
  sg.box(18, 0, 18, 23, 5, 23, P_WARD_CYAN, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildCrystalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_BRONZE_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_WARD_CYAN, 'emissive_rune');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_BR, 'forged_metal');
  sg.box(4, 0, 4, 5, 0, 5, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pRing = [toLocalX(CX), toLocalY(sc(41)), toLocalZ(CZ)];
  const pAstro = [toLocalX(CX), toLocalY(sc(58)), toLocalZ(CZ)];
  const pLampL = [toLocalX(sc(44)), toLocalY(sc(42)), toLocalZ(sc(84))];
  const pLampR = [toLocalX(sc(63)), toLocalY(sc(42)), toLocalZ(sc(84))];

  handle.object3D.children.push(
    {
      name: 'floating_ward_ring',
      isBone: true,
      position: pRing,
      pivot: pRing,
      rotation: [0, 0, 0],
      buffers: buildFloatingWardRingBuffers(lodStep),
      children: [],
    },
    {
      name: 'sanctuary_astrolabe_wheel',
      isBone: true,
      position: pAstro,
      pivot: pAstro,
      rotation: [0, 0, 0],
      buffers: buildAstrolabeWheelBuffers(lodStep),
      children: [],
    },
    {
      name: 'front_ward_lantern_left',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildCrystalLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'front_ward_lantern_right',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildCrystalLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptSafehouseWardStele(g, isLod1) {
  const FLOOR_Y = 11; // 11 * 0.0625 = 0.6875m
  const PLATE_Y = 80; // 80 * 0.0625 = 5.0m
  const A = facadePlan.a; // 32
  const B = facadePlan.b; // 141
  const C = facadePlan.c; // 32
  const D = facadePlan.d; // 141

  // 1. Ground-flush Stepped Sanctuary Plinth & 4 Cardinal Staircases (y = 0..11)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_SLATE_BASE, 'stone_masonry');
  g.box(16, 3, 16, 157, 6, 157, P_STONE_DK, 'stone_masonry');
  g.box(26, 7, 26, 147, FLOOR_Y, 147, P_STONE_MID, 'stone_masonry');
  // Inlaid alabaster sanctuary mosaic ring on chamber floor
  g.box(45, FLOOR_Y, 45, 128, FLOOR_Y, 128, P_ALABASTER_SH, 'stone_masonry');
  g.box(54, FLOOR_Y, 54, 119, FLOOR_Y, 119, P_STONE_LT, 'stone_masonry');
  g.box(64, FLOOR_Y, 64, 109, FLOOR_Y, 109, P_ALABASTER, 'stone_masonry');

  // Four cardinal stepped stone staircases (+Z, -Z, -X, +X)
  for (let s = 0; s < 5; s += 1) {
    const sy = Math.max(3, FLOOR_Y - Math.round(s * 1.6));
    const stepD0 = 147 + s * 3;
    const stepD1 = stepD0 + 2;
    const stepN1 = 26 - s * 3;
    const stepN0 = stepN1 - 2;
    const stPaint = (s % 2 === 0) ? P_STONE_LT : P_STONE_WARM;
    g.box(67, 3, stepD0, 106, sy, stepD1, stPaint, 'stone_masonry');
    g.box(67, 3, stepN0, 106, sy, stepN1, stPaint, 'stone_masonry');
    g.box(stepN0, 3, 67, stepN1, sy, 106, stPaint, 'stone_masonry');
    g.box(stepD0, 3, 67, stepD1, sy, 106, stPaint, 'stone_masonry');
  }

  // 2. Four Corner Guardian Brazier Pillars (emissive_glow + emissive_rune)
  for (const bx of [19, 144]) {
    for (const bz of [19, 144]) {
      g.box(bx, 3, bz, bx + 10, 27, bz + 10, P_STONE_MID, 'stone_masonry');
      g.box(bx - 1, 3, bz - 1, bx + 11, 7, bz + 11, P_STONE_DK, 'stone_masonry');
      g.box(bx + 1, 28, bz + 1, bx + 9, 30, bz + 9, P_BRONZE_DK, 'forged_metal');
      g.box(bx + 3, 30, bz + 3, bx + 7, 34, bz + 7, P_BRAZIER_GLOW, 'emissive_glow');
      g.box(bx + 3, 16, bz + 3, bx + 7, 20, bz + 7, P_WARD_CYAN, 'emissive_rune');
      const faceZ = bz < CZ ? bz : bz + 10;
      const faceX = bx < CX ? bx : bx + 10;
      g.box(bx + 3, 16, faceZ, bx + 7, 20, faceZ, P_WARD_CYAN, 'emissive_rune');
      g.box(faceX, 16, bz + 3, faceX, 20, bz + 7, P_WARD_CYAN, 'emissive_rune');
    }
  }

  // 3. Dry-Cavity Carved Sanctuary Blessing Basin & Spout (ZERO baked water!)
  g.box(sc(70), FLOOR_Y + 1, sc(74), sc(85), sc(14), sc(89), P_ALABASTER_SH, 'stone_masonry');
  g.clearBox(sc(73), sc(9), sc(77), sc(82), sc(14), sc(86));
  g.box(sc(75), sc(14), sc(74), sc(80), sc(19), sc(75), P_ALABASTER_WARM, 'stone_masonry');
  g.box(sc(76), sc(16), sc(75), sc(79), sc(18), sc(77), P_BRONZE, 'forged_metal');

  // Front-left Vanguard Expedition Repair Anvil
  g.box(sc(27), FLOOR_Y + 1, sc(77), sc(32), sc(12), sc(81), P_STONE_DK, 'stone_masonry');
  g.box(sc(28), sc(13), sc(78), sc(31), sc(14), sc(80), P_IRON_DK, 'forged_metal');
  g.box(sc(26), sc(15), sc(77), sc(33), sc(16), sc(81), P_STONE_LT, 'forged_metal');

  // West & North Colonnade Explorer Rest Benches
  g.box(sc(24), sc(11), sc(44), sc(29), sc(11) + 1, sc(63), P_TIMBER_BENCH, 'wood_planks');
  g.box(sc(25), FLOOR_Y + 1, sc(46), sc(28), sc(10), sc(48), P_STONE_DK, 'stone_masonry');
  g.box(sc(25), FLOOR_Y + 1, sc(59), sc(28), sc(10), sc(61), P_STONE_DK, 'stone_masonry');
  g.box(sc(44), sc(11), sc(24), sc(63), sc(11) + 1, sc(29), P_TIMBER_BENCH, 'wood_planks');
  g.box(sc(46), FLOOR_Y + 1, sc(25), sc(48), sc(10), sc(28), P_STONE_DK, 'stone_masonry');
  g.box(sc(59), FLOOR_Y + 1, sc(25), sc(61), sc(10), sc(28), P_STONE_DK, 'stone_masonry');

  // 4. Four-Sided Cut-Stone Arched Colonnade Sanctuary Pavilion (x = 32..141, z = 32..141, y = 12..80)
  for (const px of [A, B - 15]) {
    for (const pz of [C, D - 15]) {
      g.box(px, FLOOR_Y + 1, pz, px + 15, PLATE_Y, pz + 15, P_STONE_MID, 'stone_masonry');
      g.box(px - 2, FLOOR_Y + 1, pz - 2, px + 17, FLOOR_Y + 8, pz + 17, P_STONE_DK, 'stone_masonry');
      g.box(px - 2, PLATE_Y - 6, pz - 2, px + 17, PLATE_Y - 3, pz + 17, P_BRONZE_DK, 'forged_metal');
      const rx = px < CX ? px : px + 13;
      const rz = pz < CZ ? pz : pz + 13;
      g.box(rx, 38, rz, rx + 2, 50, rz + 2, P_WARD_CYAN, 'emissive_rune');
    }
  }

  // Four cardinal archway spandrels + ArchitecturalRelief archRing & steppedPier on all 4 facades
  const archSpanHalf = 22;
  const archSpringY = 45;
  const wallThick = 9;

  for (const sideZ of [C, D - wallThick + 1]) {
    for (let x = A + 16; x <= B - 16; x += 1) {
      const dx = Math.abs(x - (CX - 0.5)) / archSpanHalf;
      const clearTop = dx < 1.0 ? Math.round(archSpringY + Math.sqrt(Math.max(0, 1 - dx * dx)) * 21) : FLOOR_Y + 1;
      if (dx >= 1.0) {
        g.box(x, FLOOR_Y + 1, sideZ, x, PLATE_Y, sideZ + wallThick - 1, P_STONE_MID, 'stone_masonry');
      } else {
        g.box(x, clearTop, sideZ, x, PLATE_Y, sideZ + wallThick - 1, P_STONE_MID, 'stone_masonry');
      }
    }
  }
  for (const sideX of [A, B - wallThick + 1]) {
    for (let z = C + 16; z <= D - 16; z += 1) {
      const dz = Math.abs(z - (CZ - 0.5)) / archSpanHalf;
      const clearTop = dz < 1.0 ? Math.round(archSpringY + Math.sqrt(Math.max(0, 1 - dz * dz)) * 21) : FLOOR_Y + 1;
      if (dz >= 1.0) {
        g.box(sideX, FLOOR_Y + 1, z, sideX + wallThick - 1, PLATE_Y, z, P_STONE_MID, 'stone_masonry');
      } else {
        g.box(sideX, clearTop, z, sideX + wallThick - 1, PLATE_Y, z, P_STONE_MID, 'stone_masonry');
      }
    }
  }

  // 6.25cm ArchitecturalRelief: archRing & steppedPier on all 4 cardinal facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    archRing(stamp, {
      center: CX,
      spring: archSpringY,
      radius: archSpanHalf,
      thickness: 4,
      depth: 6,
      stone: P_ALABASTER_SH,
      joint: P_STONE_DK,
      key: P_BRONZE,
    });
    if (!isLod1) {
      steppedPier(stamp, { center: 56, base: FLOOR_Y + 1, spring: PLATE_Y - 3, half: 3, stone: P_STONE_WARM, trim: P_STONE_LT });
      steppedPier(stamp, { center: 117, base: FLOOR_Y + 1, spring: PLATE_Y - 3, half: 3, stone: P_STONE_WARM, trim: P_STONE_LT });
    }
  }

  // 5. Central Towering Alabaster & Bronze Ward Stele (y = 12..88)
  g.box(69, FLOOR_Y + 1, 69, 104, FLOOR_Y + 4, 104, P_STONE_DK, 'stone_masonry');
  g.box(74, FLOOR_Y + 5, 74, 99, FLOOR_Y + 7, 99, P_BRONZE_DK, 'forged_metal');
  g.box(79, FLOOR_Y + 8, 79, 94, 50, 94, P_ALABASTER, 'plaster_wall');
  g.box(80, 51, 80, 93, 70, 93, P_ALABASTER_WARM, 'plaster_wall');
  for (const by of [24, 46, 68]) {
    g.box(77, by, 77, 96, by + 2, 96, P_BRONZE, 'forged_metal');
  }
  // Tall glowing cyan exorcism rune panels inlaid on all 4 vertical stele faces
  g.box(85, 29, 79, 88, 64, 94, P_WARD_CYAN, 'emissive_rune');
  g.box(79, 29, 85, 94, 64, 88, P_WARD_CYAN, 'emissive_rune');
  // Bronze crystal cradle & towering glowing sanctuary ward crystal
  g.box(80, 71, 80, 93, 74, 93, P_BRONZE_BR, 'forged_metal');
  g.box(83, 75, 83, 90, 85, 90, P_WARD_CYAN, 'emissive_rune');
  g.box(85, 86, 85, 88, 88, 88, P_BRAZIER_GLOW, 'emissive_glow');

  // 6. Cornice Entablature, Clerestory Drum & Multi-Tiered Stepped Stone Dome (y = 78..151)
  g.box(27, 78, 27, 146, 82, 146, P_STONE_LT, 'stone_masonry');
  g.clearBox(48, 78, 48, 125, 82, 125);
  // Dentil corbel molding under cornice
  if (!isLod1) {
    for (let u = 30; u <= 142; u += 6) {
      g.box(u, 76, 28, u + 2, 77, 31, P_ALABASTER_SH, 'stone_masonry');
      g.box(u, 76, 142, u + 2, 77, 145, P_ALABASTER_SH, 'stone_masonry');
      g.box(28, 76, u, 31, 77, u + 2, P_ALABASTER_SH, 'stone_masonry');
      g.box(142, 76, u, 145, 77, u + 2, P_ALABASTER_SH, 'stone_masonry');
    }
  }
  // Clerestory lantern drum (y = 83..97) with 4 cardinal framed windows
  g.box(42, 83, 42, 131, 97, 131, P_STONE_MID, 'stone_masonry');
  g.clearBox(48, 83, 48, 125, 97, 125);
  g.clearBox(74, 85, 125, 99, 95, 131);
  g.clearBox(74, 85, 42, 99, 95, 48);
  g.clearBox(42, 85, 74, 48, 95, 99);
  g.clearBox(125, 85, 74, 131, 95, 99);
  // Clerestory window sills & bronze mullions
  if (!isLod1) {
    for (const wz of [41, 131]) {
      g.box(72, 84, wz, 101, 85, wz + 1, P_ALABASTER_SH, 'stone_masonry');
      g.box(86, 85, wz, 87, 95, wz + 1, P_BRONZE_DK, 'forged_metal');
    }
    for (const wx of [41, 131]) {
      g.box(wx, 84, 72, wx + 1, 85, 101, P_ALABASTER_SH, 'stone_masonry');
      g.box(wx, 85, 86, wx + 1, 95, 87, P_BRONZE_DK, 'forged_metal');
    }
  }

  // Nine-tiered stepped cut-stone dome with 4 radial bronze structural ribs (y = 98..133)
  for (let tier = 0; tier < 9; tier += 1) {
    const ry0 = 98 + tier * 4;
    const ry1 = ry0 + 3;
    const pad = Math.round(tier * 3.8);
    const x0 = 38 + pad;
    const x1 = 135 - pad;
    const z0 = 38 + pad;
    const z1 = 135 - pad;
    if (x0 <= x1 && z0 <= z1) {
      const domePaint = tier % 3 === 0 ? P_DOME_SLATE : (tier % 3 === 1 ? P_DOME_STEP : P_DOME_TRIM);
      g.box(x0, ry0, z0, x1, ry1, z1, domePaint, 'roof_tile');
      g.box(84, ry0, z0 - 1, 89, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
      g.box(x0 - 1, ry0, 84, x1 + 1, ry1 + 1, 89, P_BRONZE, 'forged_metal');
      if (tier < 6 && x0 + 6 < x1 - 6 && z0 + 6 < z1 - 6) {
        g.clearBox(x0 + 6, ry0, z0 + 6, x1 - 6, ry1, z1 - 6);
      }
    }
  }

  // Apex Bronze Cupola Spire & Glowing Sanctuary Beacon Crystal Finial (y = 132..151, 9.50m total)
  g.box(74, 132, 74, 99, 136, 99, P_BRONZE_DK, 'forged_metal');
  g.box(79, 137, 79, 94, 139, 94, P_BRONZE_BR, 'forged_metal');
  g.box(83, 140, 83, 90, 147, 90, P_WARD_CYAN, 'emissive_rune');
  g.box(85, 148, 85, 88, 151, 88, P_BRAZIER_GLOW, 'emissive_glow');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sanctuary_blessing_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 461,
    spillRimY: 1.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sanctuary_blessing_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.3125,
          y: 1.375,
          z: 2.719,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: "sanctuary_blessing_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.3125,
          y: 1.525,
          z: 2.4,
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
    id: "sanctuary_blessing_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.3125,
      y: 1.625,
      z: 2.719,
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
  sculptSafehouseWardStele(g, isLod1);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.125,9.5,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.05,"hz":4.05,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
