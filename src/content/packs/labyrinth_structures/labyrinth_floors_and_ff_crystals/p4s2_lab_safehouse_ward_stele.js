/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_safehouse_ward_stele.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c6_lab_safehouse_ward_stele` - 安全屋护界石碑亭 (Safehouse Ward Sanctuary Pavilion).
 *
 * Architectural craft:
 *  1. Ground-flush stepped labyrinth slate & cut-stone sanctuary plinth (`y = 0`,
 *     `groundOffsetY = 0`) with 4 cardinal approach staircases, 4 corner guardian
 *     brazier pillars (`emissive_glow` + `emissive_rune`), vanguard repair anvil,
 *     and a front-right dry-cavity carved blessing basin (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-sided thick cut-stone arched colonnade pavilion (`+Z` main portal) crowned
 *     by a multi-tiered stepped stone dome with radial bronze ribs, clerestory arched
 *     windows (`glassPanes`), and a glowing apex crystal finial (`detached_cells = 0`).
 *  3. Central towering warm-alabaster & bronze-filigree ward stele inlaid with glowing
 *     exorcism runes on all 4 faces and topped by a sanctuary ward crystal (`emissive_rune`),
 *     plus ward banners (`clothParts`) and 4 pivot-centered local-space `kineticParts`
 *     (`floating_ward_ring`, `sanctuary_astrolabe_wheel`, and twin hanging crystal lanterns).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_safehouse_ward_stele';

const VS = 0.1;
const DIM_X = 108;
const DIM_Y = 98;
const DIM_Z = 108;

// Exact occupied bounds: x = 4..103 (10.0m), z = 4..103 (10.0m)
const OCC_X0 = 4;
const OCC_X1 = 103;
const OCC_Z0 = 4;
const OCC_Z1 = 103;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 54.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 54.0
const CX = 54;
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
const P_SLATE_BASE = paint('ashlar', 0x3b4048);
const P_STONE_DK = paint('ashlar', 0x545b63);
const P_STONE_MID = paint('ashlar', 0x737b84);
const P_STONE_LT = paint('ashlar', 0x9aa2ab);
const P_ALABASTER = paint('plaster', 0xe5dfd2);
const P_ALABASTER_SH = paint('plaster', 0xc9c1b2);
const P_DOME_SLATE = paint('tile', 0x48525e);
const P_DOME_STEP = paint('tile', 0x5c6775);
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
  a: 20,
  b: 87,
  c: 20,
  d: 87,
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
    z: toLocalZ(87),
    widthMeters: 2.4,
    heightMeters: 3.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ward_stele_sanctuary_chamber',
      name: '护界石碑庇护圣厅',
      story: 1,
      floorY: 0.7,
      ceilingY: 5.0,
      bounds: Object.freeze({ minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved blessing font + spout pour, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'sanctuary_blessing_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(73), toLocalZ(77)]),
        Object.freeze([toLocalX(82), toLocalZ(77)]),
        Object.freeze([toLocalX(82), toLocalZ(86)]),
        Object.freeze([toLocalX(73), toLocalZ(86)]),
      ]),
      bottomY: toLocalY(8),
      levelY: toLocalY(12),
      rimY: toLocalY(14),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'blessing_font_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(77.5), toLocalY(17), toLocalZ(77)]),
      receiver: 'sanctuary_blessing_basin',
      landingXZ: Object.freeze([toLocalX(77.5), toLocalZ(79)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Glass Panes (4 arched clerestory sanctuary lantern windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(54), toLocalY(56), toLocalZ(81.5)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(54), toLocalY(56), toLocalZ(26.5)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(26.5), toLocalY(56), toLocalZ(54)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(81.5), toLocalY(56), toLocalZ(54)]), size: Object.freeze([1.8, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x8cf0ff, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 woven teal-and-ivory sanctuary ward banners on corner piers) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(44), toLocalZ(88.5)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x2e6e78, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(82), toLocalY(44), toLocalZ(88.5)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x2e6e78, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(44), toLocalZ(19.5)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdcd5c2, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(82), toLocalY(44), toLocalZ(19.5)]), size: Object.freeze([0.75, 2.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xdcd5c2, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'floating_ward_ring',
    node: 'floating_ward_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(41), toLocalZ(54)]),
    position: Object.freeze([toLocalX(54), toLocalY(41), toLocalZ(54)]),
    rangeRad: 6.28,
    speed: 0.55,
  }),
  Object.freeze({
    id: 'sanctuary_astrolabe_wheel',
    node: 'sanctuary_astrolabe_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(54), toLocalY(58), toLocalZ(54)]),
    position: Object.freeze([toLocalX(54), toLocalY(58), toLocalZ(54)]),
    rangeRad: -6.28,
    speed: 0.35,
  }),
  Object.freeze({
    id: 'front_ward_lantern_left',
    node: 'front_ward_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(44), toLocalY(42), toLocalZ(84)]),
    position: Object.freeze([toLocalX(44), toLocalY(42), toLocalZ(84)]),
    rangeRad: 0.14,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'front_ward_lantern_right',
    node: 'front_ward_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(63), toLocalY(42), toLocalZ(84)]),
    position: Object.freeze([toLocalX(63), toLocalY(42), toLocalZ(84)]),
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
    makeSocket('sock_front_sanctuary_arch', toLocalX(54), toLocalY(7), toLocalZ(91), toLocalX(54), toLocalY(7), toLocalZ(84), toLocalX(54), toLocalY(7), toLocalZ(74)),
    makeSocket('sock_touch_ward_stele', toLocalX(54), toLocalY(7), toLocalZ(69), toLocalX(54), toLocalY(7), toLocalZ(64), toLocalX(54), toLocalY(7), toLocalZ(72), 'floating_ward_ring'),
    makeSocket('sock_rest_bench', toLocalX(34), toLocalY(7), toLocalZ(54), toLocalX(29), toLocalY(7), toLocalZ(54), toLocalX(37), toLocalY(7), toLocalZ(54)),
    makeSocket('sock_blessing_basin', toLocalX(68), toLocalY(7), toLocalZ(82), toLocalX(72), toLocalY(7), toLocalZ(82), toLocalX(65), toLocalY(7), toLocalZ(86)),
    makeSocket('sock_vanguard_anvil', toLocalX(36), toLocalY(7), toLocalZ(79), toLocalX(32), toLocalY(7), toLocalZ(79), toLocalX(39), toLocalY(7), toLocalZ(83)),
    makeSocket('sock_stele_light', toLocalX(54), toLocalY(7), toLocalZ(69), toLocalX(54), toLocalY(7), toLocalZ(64), toLocalX(54), toLocalY(7), toLocalZ(72)),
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
      at: Object.freeze([toLocalX(54), toLocalY(20), toLocalZ(84)]),
    }),
    Object.freeze({
      id: 'port_ward_stele_attune',
      kind: 'control',
      socket: 'sock_touch_ward_stele',
      node: 'floating_ward_ring',
      at: Object.freeze([toLocalX(54), toLocalY(24), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'port_sanctuary_bench',
      kind: 'seat',
      socket: 'sock_rest_bench',
      at: Object.freeze([toLocalX(27), toLocalY(11), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'port_blessing_font',
      kind: 'water',
      socket: 'sock_blessing_basin',
      at: Object.freeze([toLocalX(77), toLocalY(12), toLocalZ(81)]),
    }),
    Object.freeze({
      id: 'port_vanguard_anvil',
      kind: 'counter',
      socket: 'sock_vanguard_anvil',
      at: Object.freeze([toLocalX(30), toLocalY(14), toLocalZ(79)]),
    }),
    Object.freeze({
      id: 'port_stele_ward_light',
      kind: 'light',
      socket: 'sock_stele_light',
      at: Object.freeze([toLocalX(54), toLocalY(50), toLocalZ(54)]),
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
  // Symmetric 22x5x22 floating bronze-and-rune ring centered strictly at local (0, 0, 0)
  const sg = new VoxelCraftGrid(22, 5, 22, { voxelSizeMeters: VS });
  for (let x = 0; x < 22; x += 1) {
    for (let z = 0; z < 22; z += 1) {
      const dx = x - 10.5;
      const dz = z - 10.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 7.8 && dist <= 10.2) {
        sg.box(x, 1, z, x, 2, z, P_BRONZE, 'forged_metal');
        if (Math.abs(dx) < 1.6 || Math.abs(dz) < 1.6) {
          sg.box(x, 0, z, x, 3, z, P_WARD_CYAN, 'emissive_rune');
        }
      }
    }
  }
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildAstrolabeWheelBuffers(lodStep) {
  // Symmetric 26x4x26 bronze arcane astrolabe wheel centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(26, 4, 26, { voxelSizeMeters: VS });
  for (let x = 0; x < 26; x += 1) {
    for (let z = 0; z < 26; z += 1) {
      const dx = x - 12.5;
      const dz = z - 12.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 10.2 && dist <= 12.2) {
        sg.box(x, 1, z, x, 2, z, P_BRONZE_BR, 'forged_metal');
      }
    }
  }
  // Cardinal spokes
  sg.box(2, 1, 12, 23, 2, 13, P_BRONZE_DK, 'forged_metal');
  sg.box(12, 1, 2, 13, 2, 23, P_BRONZE_DK, 'forged_metal');
  sg.box(11, 0, 11, 14, 3, 14, P_WARD_CYAN, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildCrystalLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_BRONZE_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_WARD_CYAN, 'emissive_rune');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pRing = [toLocalX(54), toLocalY(41), toLocalZ(54)];
  const pAstro = [toLocalX(54), toLocalY(58), toLocalZ(54)];
  const pLampL = [toLocalX(44), toLocalY(42), toLocalZ(84)];
  const pLampR = [toLocalX(63), toLocalY(42), toLocalZ(84)];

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

function sculptSafehouseWardStele(g) {
  const FLOOR_Y = 7;
  const PLATE_Y = 50;

  // 1. Ground-flush Stepped Sanctuary Plinth & 4 Cardinal Staircases (y = 0..7)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_SLATE_BASE, 'stone_masonry');
  g.box(10, 2, 10, 97, 4, 97, P_STONE_DK, 'stone_masonry');
  g.box(16, 5, 16, 91, FLOOR_Y, 91, P_STONE_MID, 'stone_masonry');
  // Inlaid alabaster sanctuary mosaic ring on chamber floor
  g.box(28, FLOOR_Y, 28, 79, FLOOR_Y, 79, P_ALABASTER_SH, 'stone_masonry');
  g.box(34, FLOOR_Y, 34, 73, FLOOR_Y, 73, P_STONE_LT, 'stone_masonry');
  g.box(40, FLOOR_Y, 40, 67, FLOOR_Y, 67, P_ALABASTER, 'stone_masonry');

  // Four cardinal stepped stone staircases (+Z, -Z, -X, +X)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - s;
    // South (+Z) front stairs
    g.box(42, 2, 91 + s * 2, 65, Math.max(2, sy), 92 + s * 2, (s % 2 === 0) ? P_STONE_LT : P_STONE_MID, 'stone_masonry');
    // North (-Z) back stairs
    g.box(42, 2, 15 - s * 2, 65, Math.max(2, sy), 16 - s * 2, (s % 2 === 0) ? P_STONE_LT : P_STONE_MID, 'stone_masonry');
    // West (-X) stairs
    g.box(15 - s * 2, 2, 42, 16 - s * 2, Math.max(2, sy), 65, (s % 2 === 0) ? P_STONE_LT : P_STONE_MID, 'stone_masonry');
    // East (+X) stairs
    g.box(91 + s * 2, 2, 42, 92 + s * 2, Math.max(2, sy), 65, (s % 2 === 0) ? P_STONE_LT : P_STONE_MID, 'stone_masonry');
  }

  // 2. Four Corner Guardian Brazier Pillars (emissive_glow + emissive_rune >= 2x2x2)
  for (const bx of [12, 89]) {
    for (const bz of [12, 89]) {
      g.box(bx, 2, bz, bx + 6, 17, bz + 6, P_STONE_MID, 'stone_masonry');
      g.box(bx + 1, 18, bz + 1, bx + 5, 19, bz + 5, P_BRONZE_DK, 'forged_metal');
      // Glowing sanctuary ember fire bowl (emissive_glow 3x2x3)
      g.box(bx + 2, 19, bz + 2, bx + 4, 21, bz + 4, P_BRAZIER_GLOW, 'emissive_glow');
      // Cyan ward glyph on outer faces (emissive_rune 2x2x2)
      g.box(bx + 2, 10, bz + 2, bx + 4, 12, bz + 4, P_WARD_CYAN, 'emissive_rune');
      // Carve small peek slits so the rune shows cleanly on outer faces
      const faceZ = bz < 54 ? bz : bz + 6;
      const faceX = bx < 54 ? bx : bx + 6;
      g.box(bx + 2, 10, faceZ, bx + 4, 12, faceZ, P_WARD_CYAN, 'emissive_rune');
      g.box(faceX, 10, bz + 2, faceX, 12, bz + 4, P_WARD_CYAN, 'emissive_rune');
    }
  }

  // 3. Dry-Cavity Carved Sanctuary Blessing Basin & Spout (front-right x = 70..85, z = 74..89, ZERO baked water!)
  g.box(70, 8, 74, 85, 14, 89, P_ALABASTER_SH, 'stone_masonry');
  g.clearBox(73, 9, 77, 82, 14, 86);
  // Bronze runic spout feeding basin from front-right bastion pier
  g.box(75, 14, 74, 80, 19, 75, P_ALABASTER_SH, 'stone_masonry');
  g.box(76, 16, 75, 79, 18, 77, P_BRONZE, 'forged_metal');

  // Front-left Vanguard Expedition Repair Anvil (x = 26..33, z = 76..82, y = 8..16)
  g.box(27, 8, 77, 32, 12, 81, P_STONE_DK, 'stone_masonry');
  g.box(28, 13, 78, 31, 14, 80, P_IRON_DK, 'forged_metal');
  g.box(26, 15, 77, 33, 16, 81, P_STONE_LT, 'forged_metal');

  // West & North Colonnade Explorer Rest Benches
  g.box(24, 11, 44, 29, 11, 63, P_TIMBER_BENCH, 'wood_planks');
  g.box(25, 8, 46, 28, 10, 48, P_STONE_DK, 'stone_masonry');
  g.box(25, 8, 59, 28, 10, 61, P_STONE_DK, 'stone_masonry');
  g.box(44, 11, 24, 63, 11, 29, P_TIMBER_BENCH, 'wood_planks');
  g.box(46, 8, 25, 48, 10, 28, P_STONE_DK, 'stone_masonry');
  g.box(59, 8, 25, 61, 10, 28, P_STONE_DK, 'stone_masonry');

  // 4. Four-Sided Cut-Stone Arched Colonnade Sanctuary Pavilion (x = 20..87, z = 20..87, y = 8..50)
  // Four massive corner bastion piers (10x10 each)
  for (const px of [20, 78]) {
    for (const pz of [20, 78]) {
      g.box(px, 8, pz, px + 9, PLATE_Y, pz + 9, P_STONE_MID, 'stone_masonry');
      g.box(px - 1, 8, pz - 1, px + 10, 12, pz + 10, P_STONE_DK, 'stone_masonry');
      g.box(px - 1, 46, pz - 1, px + 10, 48, pz + 10, P_BRONZE_DK, 'forged_metal');
      // Corner vertical ward rune inlay on outer corner
      const rx = px < 54 ? px : px + 8;
      const rz = pz < 54 ? pz : pz + 8;
      g.box(rx, 24, rz, rx + 1, 31, rz + 1, P_WARD_CYAN, 'emissive_rune');
    }
  }
  // Four cardinal archway spandrels & semicircular voussoir arch rings (+Z, -Z, -X, +X)
  for (const sideZ of [20, 82]) {
    for (let x = 30; x <= 77; x += 1) {
      const dx = Math.abs(x - 53.5) / 14.0;
      const archY = dx < 1.0 ? Math.round(41 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 0 + (1 - Math.sqrt(Math.max(0, 1 - dx * dx))) * -10) : 8;
      const clearTop = dx < 1.0 ? Math.round(28 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 13) : 8;
      if (dx >= 1.0) {
        g.box(x, 8, sideZ, x, PLATE_Y, sideZ + 5, P_STONE_MID, 'stone_masonry');
      } else {
        g.box(x, clearTop, sideZ, x, PLATE_Y, sideZ + 5, P_STONE_MID, 'stone_masonry');
        g.box(x, clearTop, sideZ - 1, x, clearTop + 1, sideZ + 6, P_ALABASTER_SH, 'stone_masonry');
      }
      void archY;
    }
    // Bronze keystone at arch crown
    g.box(52, 41, sideZ - 1, 55, 45, sideZ + 6, P_BRONZE, 'forged_metal');
  }
  for (const sideX of [20, 82]) {
    for (let z = 30; z <= 77; z += 1) {
      const dz = Math.abs(z - 53.5) / 14.0;
      const clearTop = dz < 1.0 ? Math.round(28 + Math.sqrt(Math.max(0, 1 - dz * dz)) * 13) : 8;
      if (dz >= 1.0) {
        g.box(sideX, 8, z, sideX + 5, PLATE_Y, z, P_STONE_MID, 'stone_masonry');
      } else {
        g.box(sideX, clearTop, z, sideX + 5, PLATE_Y, z, P_STONE_MID, 'stone_masonry');
        g.box(sideX - 1, clearTop, z, sideX + 6, clearTop + 1, z, P_ALABASTER_SH, 'stone_masonry');
      }
    }
    g.box(sideX - 1, 41, 52, sideX + 6, 45, 55, P_BRONZE, 'forged_metal');
  }

  // 5. Central Towering Alabaster & Bronze Ward Stele (x = 43..64, z = 43..64, y = 8..55)
  // Stepped bronze-rimmed altar dais
  g.box(43, 8, 43, 64, 9, 64, P_STONE_DK, 'stone_masonry');
  g.box(46, 10, 46, 61, 11, 61, P_BRONZE_DK, 'forged_metal');
  // Main warm-alabaster monolith shaft (y = 12..44)
  g.box(49, 12, 49, 58, 31, 58, P_ALABASTER, 'plaster_wall');
  g.box(50, 32, 50, 57, 44, 57, P_ALABASTER, 'plaster_wall');
  // Bronze filigree bands wrapping the monolith
  for (const by of [15, 29, 43]) {
    g.box(48, by, 48, 59, by + 1, 59, P_BRONZE, 'forged_metal');
  }
  // Tall glowing cyan exorcism rune panels inlaid on all 4 vertical stele faces (emissive_rune >= 2x2x2)
  g.box(53, 18, 49, 54, 40, 58, P_WARD_CYAN, 'emissive_rune');
  g.box(49, 18, 53, 58, 40, 54, P_WARD_CYAN, 'emissive_rune');
  // Bronze crystal cradle & towering glowing sanctuary ward crystal (y = 45..55)
  g.box(50, 45, 50, 57, 46, 57, P_BRONZE_BR, 'forged_metal');
  g.box(52, 47, 52, 55, 53, 55, P_WARD_CYAN, 'emissive_rune');
  g.box(53, 54, 53, 54, 55, 54, P_BRAZIER_GLOW, 'emissive_glow');

  // 6. Cornice Entablature, Clerestory Drum & Multi-Tiered Stepped Stone Dome (y = 49..94)
  // Heavy overhanging cornice ring
  g.box(17, 49, 17, 90, 51, 90, P_STONE_LT, 'stone_masonry');
  g.clearBox(30, 49, 30, 77, 51, 77);
  // Clerestory lantern drum (x = 26..81, z = 26..81, y = 52..60) with 4 cardinal arched windows
  g.box(26, 52, 26, 81, 60, 81, P_STONE_MID, 'stone_masonry');
  g.clearBox(30, 52, 30, 77, 60, 77);
  g.clearBox(46, 53, 77, 61, 59, 81);
  g.clearBox(46, 53, 26, 61, 59, 30);
  g.clearBox(26, 53, 46, 30, 59, 61);
  g.clearBox(77, 53, 46, 81, 59, 61);

  // Six-tiered stepped cut-stone dome with 4 radial bronze structural ribs (y = 61..82)
  for (let tier = 0; tier < 7; tier += 1) {
    const ry0 = 61 + tier * 3;
    const ry1 = ry0 + 2;
    const pad = tier * 3;
    const x0 = 24 + pad;
    const x1 = 83 - pad;
    const z0 = 24 + pad;
    const z1 = 83 - pad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_DOME_SLATE : P_DOME_STEP, 'roof_tile');
      // Radial bronze ribs along North-South & West-East spines
      g.box(52, ry0, z0 - 1, 55, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
      g.box(x0 - 1, ry0, 52, x1 + 1, ry1 + 1, 55, P_BRONZE, 'forged_metal');
      if (tier < 5 && x0 + 4 < x1 - 4 && z0 + 4 < z1 - 4) {
        g.clearBox(x0 + 4, ry0, z0 + 4, x1 - 4, ry1, z1 - 4);
      }
    }
  }

  // Apex Bronze Cupola Spire & Glowing Sanctuary Beacon Crystal Finial (y = 82..94, 100% 6-connected)
  g.box(46, 82, 46, 61, 84, 61, P_BRONZE_DK, 'forged_metal');
  g.box(49, 85, 49, 58, 86, 58, P_BRONZE_BR, 'forged_metal');
  g.box(52, 87, 52, 55, 91, 55, P_WARD_CYAN, 'emissive_rune');
  g.box(53, 92, 53, 54, 94, 54, P_BRAZIER_GLOW, 'emissive_glow');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptSafehouseWardStele(g);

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
