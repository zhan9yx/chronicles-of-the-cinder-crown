/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_fissure_glimmer_door.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c9_dws_str_fissure_glimmer_door` - 裂缝微光暗门 (Fissure Glimmer Secret Portal).
 *
 * Architectural craft:
 *  1. Ground-flush fissure-basalt megalith plinth (`y = 0`, `groundOffsetY = 0`) with
 *     front `+Z` and rear `-Z` stepped stone threshold stairs, twin front gatekeeper stone
 *     lantern pillars (`emissive_glow` + `emissive_rune` >= 2x2x2), and a front-right
 *     dry-cavity fissure seepage stone pool fed by a crystal-veined rock trickle (ZERO
 *     baked water_surface voxels; pool & trickle declared via static top-level `waterLayout` v2).
 *  2. Four-facade dark fissure-basalt & cut-stone secret gatehouse (`+Z` & `-Z` pointed-arch
 *     portal passage) inlaid with glowing cyan fissure crystal veins (`emissive_rune` >= 2x2x2),
 *     6 iron-mullioned watch windows (`glassPanes = 6`), and a split-level stepped stone-slab
 *     vaulted roof crowned by a glowing crystal fissure spire (`detached_cells = 0`).
 *  3. Six deepwell delver banners & dust curtains (`clothParts = 6`) and 4 pivot-centered
 *     local-space `kineticParts`: twin counterweight basalt secret doors
 *     (`fissure_stone_door_left`/`right` with glowing center seam) and front/rear rotating
 *     bronze star-wheel glimmer lock rings (`glimmer_lock_ring_front`/`rear`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_fissure_glimmer_door';

const VS = 0.1;
const DIM_X = 120;
const DIM_Y = 88;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..115 (11.2m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 115;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 60.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 60;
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
const P_BASALT_DEEP = paint('ashlar', 0x22262d);
const P_BASALT_DK = paint('ashlar', 0x353b45);
const P_BASALT_MID = paint('ashlar', 0x4c5461);
const P_BASALT_LT = paint('ashlar', 0x6b7585);
const P_SLAB_ROOF = paint('tile', 0x303845);
const P_SLAB_STEP = paint('tile', 0x434d5e);
const P_BRONZE_DK = paint('metal', 0x735629);
const P_BRONZE = paint('metal', 0xb0863e);
const P_BRONZE_BR = paint('metal', 0xd9ad52);
const P_IRON_DK = paint('metal', 0x1f2329);
const P_MOSS_KARST = paint('plaster', 0x4b706a);
const P_LAMP_WARM = paint('metal', 0xffc657);
const P_GLIMMER_CYAN = paint('metal', 0x4ee8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 901,
  name: '裂缝微光暗门',
  nameEn: 'Fissure Glimmer Secret Portal',
  lore: '深井玄武岩壁天然裂隙后嵌合的双开配重石门亭，门缝与岩脉透出幽幽青蓝微光，旋动门楣微光星轮锁环可开启夹层秘室，前右石潭承接裂隙渗水。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_secret_fissure_gatehouse',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.4,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'hidden_door', 'fissure_portal']),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 101,
  c: 20,
  d: 76,
  mid: CX,
  grade: 6,
  plate: 52,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.4]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.6,
    z: toLocalZ(76),
    widthMeters: 2.4,
    heightMeters: 2.8,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fissure_portal_vault_passage',
      name: '裂隙微光秘门通道',
      story: 1,
      floorY: 0.6,
      ceilingY: 5.0,
      bounds: Object.freeze({ minX: -3.6, maxX: 3.6, minZ: -2.6, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity fissure seepage pool + rock trickle) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'fissure_seepage_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(79), toLocalZ(81)]),
        Object.freeze([toLocalX(92), toLocalZ(81)]),
        Object.freeze([toLocalX(92), toLocalZ(89)]),
        Object.freeze([toLocalX(79), toLocalZ(89)]),
      ]),
      bottomY: toLocalY(3),
      levelY: toLocalY(8),
      rimY: toLocalY(11),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'fissure_rock_trickle',
      kind: 'pour',
      source: Object.freeze([toLocalX(85.5), toLocalY(15), toLocalZ(80.5)]),
      receiver: 'fissure_seepage_pool',
      landingXZ: Object.freeze([toLocalX(85.5), toLocalZ(84)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Glass Panes (6 iron-mullioned pointed-arch watch windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(30), toLocalZ(73.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(87), toLocalY(30), toLocalZ(73.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(30), toLocalZ(22.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(87), toLocalY(30), toLocalZ(22.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(30), toLocalZ(48)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(98.5), toLocalY(30), toLocalZ(48)]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x70ecff, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 deepwell delver banners & dust curtains) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(45), toLocalZ(77.5)]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(78), toLocalY(45), toLocalZ(77.5)]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(45), toLocalZ(18.5)]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x455066, pin: 'top', amplitude: 0.08, phase: 2.9 }),
  Object.freeze({ position: Object.freeze([toLocalX(78), toLocalY(45), toLocalZ(18.5)]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x455066, pin: 'top', amplitude: 0.08, phase: 4.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(16.5), toLocalY(44), toLocalZ(48)]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.09, phase: 1.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(44), toLocalZ(48)]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.09, phase: 3.7 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'fissure_stone_door_left',
    node: 'fissure_stone_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(48), toLocalY(20), toLocalZ(73)]),
    position: Object.freeze([toLocalX(48), toLocalY(20), toLocalZ(73)]),
    rangeRad: 1.48,
    speed: 0.88,
  }),
  Object.freeze({
    id: 'fissure_stone_door_right',
    node: 'fissure_stone_door_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(72), toLocalY(20), toLocalZ(73)]),
    position: Object.freeze([toLocalX(72), toLocalY(20), toLocalZ(73)]),
    rangeRad: -1.48,
    speed: 0.88,
  }),
  Object.freeze({
    id: 'glimmer_lock_ring_front',
    node: 'glimmer_lock_ring_front',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(60), toLocalY(44), toLocalZ(77.5)]),
    position: Object.freeze([toLocalX(60), toLocalY(44), toLocalZ(77.5)]),
    rangeRad: 6.28,
    speed: 0.65,
  }),
  Object.freeze({
    id: 'glimmer_lock_ring_rear',
    node: 'glimmer_lock_ring_rear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(60), toLocalY(44), toLocalZ(18.5)]),
    position: Object.freeze([toLocalX(60), toLocalY(44), toLocalZ(18.5)]),
    rangeRad: -6.28,
    speed: 0.65,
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
    makeSocket('sock_fissure_portal', toLocalX(60), toLocalY(6), toLocalZ(88), toLocalX(60), toLocalY(6), toLocalZ(78), toLocalX(60), toLocalY(6), toLocalZ(64), 'fissure_stone_door_left'),
    makeSocket('sock_glimmer_ring', toLocalX(60), toLocalY(6), toLocalZ(84), toLocalX(60), toLocalY(6), toLocalZ(79), toLocalX(60), toLocalY(6), toLocalZ(90), 'glimmer_lock_ring_front'),
    makeSocket('sock_guard_bench', toLocalX(36), toLocalY(6), toLocalZ(48), toLocalX(30), toLocalY(6), toLocalZ(48), toLocalX(38), toLocalY(6), toLocalZ(48)),
    makeSocket('sock_ledger_pedestal', toLocalX(82), toLocalY(6), toLocalZ(48), toLocalX(88), toLocalY(6), toLocalZ(48), toLocalX(80), toLocalY(6), toLocalZ(48)),
    makeSocket('sock_seepage_pool', toLocalX(72), toLocalY(6), toLocalZ(85), toLocalX(76), toLocalY(6), toLocalZ(85), toLocalX(69), toLocalY(6), toLocalZ(89)),
    makeSocket('sock_gatekeeper_lamp', toLocalX(26), toLocalY(6), toLocalZ(88), toLocalX(22), toLocalY(6), toLocalZ(88), toLocalX(29), toLocalY(6), toLocalZ(92)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_fissure_secret_door',
      kind: 'door',
      socket: 'sock_fissure_portal',
      node: 'fissure_stone_door_left',
      at: Object.freeze([toLocalX(60), toLocalY(20), toLocalZ(73)]),
    }),
    Object.freeze({
      id: 'port_glimmer_starwheel',
      kind: 'control',
      socket: 'sock_glimmer_ring',
      node: 'glimmer_lock_ring_front',
      at: Object.freeze([toLocalX(60), toLocalY(44), toLocalZ(77.5)]),
    }),
    Object.freeze({
      id: 'port_gatehouse_bench',
      kind: 'seat',
      socket: 'sock_guard_bench',
      at: Object.freeze([toLocalX(27), toLocalY(11), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_mechanism_pedestal',
      kind: 'counter',
      socket: 'sock_ledger_pedestal',
      at: Object.freeze([toLocalX(91), toLocalY(15), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_fissure_seepage_pool',
      kind: 'water',
      socket: 'sock_seepage_pool',
      at: Object.freeze([toLocalX(85.5), toLocalY(8), toLocalZ(85)]),
    }),
    Object.freeze({
      id: 'port_gatekeeper_lantern',
      kind: 'light',
      socket: 'sock_gatekeeper_lamp',
      at: Object.freeze([toLocalX(20), toLocalY(26), toLocalZ(86)]),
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

function buildFissureDoorLeafBuffers(lodStep, isRight) {
  // Heavy basalt counterweight secret door leaf (12x26x4 -> 1.2m x 2.6m x 0.4m)
  // Hinge sits strictly at local x = 0, centered vertically around y = 0.
  const sg = new VoxelCraftGrid(12, 26, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 11, 25, 3, P_BASALT_DK, 'stone_masonry');
  sg.box(0, 0, 0, 11, 1, 3, P_BRONZE_DK, 'forged_metal');
  sg.box(0, 12, 0, 11, 13, 3, P_BRONZE, 'forged_metal');
  sg.box(0, 24, 0, 11, 25, 3, P_BRONZE_DK, 'forged_metal');
  // Glowing cyan fissure seam edge on the meeting side of the leaf (emissive_rune 2x20x4)
  const seamX0 = isRight ? 0 : 10;
  const seamX1 = isRight ? 1 : 11;
  sg.box(seamX0, 3, 0, seamX1, 22, 3, P_GLIMMER_CYAN, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, isRight ? -0.6 : 0.6, -1.3, 0);
}

function buildGlimmerLockRingBuffers(lodStep) {
  // Circular bronze & glowing cyan star-wheel lock ring centered strictly at local (0, 0, 0)
  const sg = new VoxelCraftGrid(14, 14, 3, { voxelSizeMeters: VS });
  for (let x = 0; x < 14; x += 1) {
    for (let y = 0; y < 14; y += 1) {
      const dx = x - 6.5;
      const dy = y - 6.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 4.4 && dist <= 6.4) {
        sg.box(x, y, 0, x, y, 2, P_BRONZE_BR, 'forged_metal');
      }
    }
  }
  sg.box(2, 6, 1, 11, 7, 1, P_BRONZE_DK, 'forged_metal');
  sg.box(6, 2, 1, 7, 11, 1, P_BRONZE_DK, 'forged_metal');
  sg.box(5, 5, 0, 8, 8, 2, P_GLIMMER_CYAN, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoorL = [toLocalX(48), toLocalY(20), toLocalZ(73)];
  const pDoorR = [toLocalX(72), toLocalY(20), toLocalZ(73)];
  const pRingF = [toLocalX(60), toLocalY(44), toLocalZ(77.5)];
  const pRingR = [toLocalX(60), toLocalY(44), toLocalZ(18.5)];

  handle.object3D.children.push(
    {
      name: 'fissure_stone_door_left',
      isBone: true,
      position: pDoorL,
      pivot: pDoorL,
      rotation: [0, 0, 0],
      buffers: buildFissureDoorLeafBuffers(lodStep, false),
      children: [],
    },
    {
      name: 'fissure_stone_door_right',
      isBone: true,
      position: pDoorR,
      pivot: pDoorR,
      rotation: [0, 0, 0],
      buffers: buildFissureDoorLeafBuffers(lodStep, true),
      children: [],
    },
    {
      name: 'glimmer_lock_ring_front',
      isBone: true,
      position: pRingF,
      pivot: pRingF,
      rotation: [0, 0, 0],
      buffers: buildGlimmerLockRingBuffers(lodStep),
      children: [],
    },
    {
      name: 'glimmer_lock_ring_rear',
      isBone: true,
      position: pRingR,
      pivot: pRingR,
      rotation: [0, 0, 0],
      buffers: buildGlimmerLockRingBuffers(lodStep),
      children: [],
    },
  );
}

function sculptFissureGlimmerDoor(g) {
  const FLOOR_Y = 6;
  const PLATE_Y = 52;

  // 1. Ground-flush Fissure-Basalt Megalith Plinth & Front/Rear Threshold Stairs (y = 0..6)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(10, 2, 10, 109, 4, 93, P_BASALT_DK, 'stone_masonry');
  g.box(14, 5, 14, 105, FLOOR_Y, 90, P_BASALT_MID, 'stone_masonry');

  // Front (+Z) & Rear (-Z) stepped stone threshold stairs
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(46, 2, 91 + s * 2, 73, Math.max(2, sy), 92 + s * 2, (s % 2 === 0) ? P_BASALT_LT : P_BASALT_MID, 'stone_masonry');
    g.box(46, 2, 11 - s * 2, 73, Math.max(2, sy), 12 - s * 2, (s % 2 === 0) ? P_BASALT_LT : P_BASALT_MID, 'stone_masonry');
  }

  // 2. Front-Right Dry-Cavity Fissure Seepage Stone Pool (x = 76..95, z = 78..92, ZERO baked water!)
  g.box(76, 2, 78, 95, 11, 92, P_BASALT_DK, 'stone_masonry');
  g.box(77, 11, 79, 94, 11, 91, P_MOSS_KARST, 'stone_masonry');
  g.clearBox(79, 3, 81, 92, 11, 89);
  // Crystal-veined rock seepage spout emerging solidly from front-right wall (z = 76) over pool
  g.box(83, 12, 75, 88, 17, 79, P_BASALT_MID, 'stone_masonry');
  g.box(84, 14, 79, 87, 16, 81, P_BRONZE_DK, 'forged_metal');

  // 3. Twin Front Gatekeeper Stone Lantern Pillars (emissive_glow + emissive_rune >= 2x2x2)
  for (const lx of [17, 96]) {
    g.box(lx, 7, 83, lx + 6, 22, 89, P_BASALT_MID, 'stone_masonry');
    g.box(lx + 1, 23, 84, lx + 5, 24, 88, P_BRONZE_DK, 'forged_metal');
    g.box(lx + 2, 25, 85, lx + 4, 27, 87, P_LAMP_WARM, 'emissive_glow');
    g.box(lx + 1, 28, 84, lx + 5, 29, 88, P_SLAB_ROOF, 'roof_tile');
    g.box(lx + 2, 13, 88, lx + 4, 17, 89, P_GLIMMER_CYAN, 'emissive_rune');
  }

  // 4. Four-Facade Split-Rock & Cut-Stone Secret Portal Gatehouse (x = 18..101, z = 20..76, y = 7..52)
  g.box(18, 7, 20, 101, PLATE_Y, 76, P_BASALT_MID, 'stone_masonry');
  g.clearBox(24, 7, 26, 95, PLATE_Y - 2, 70);

  // Heavy stepped bedrock corner wing buttresses inlaid with glowing cyan fissure crystal veins
  for (const px of [14, 96]) {
    for (const pz of [17, 69]) {
      g.box(px, 7, pz, px + 9, 28, pz + 9, P_BASALT_DEEP, 'stone_masonry');
      g.box(px + 1, 29, pz + 1, px + 8, PLATE_Y, pz + 8, P_BASALT_DK, 'stone_masonry');
      const vx = px < CX ? px : px + 8;
      const vz = pz < CZ ? pz : pz + 8;
      g.box(vx, 14, vz, vx + 1, 24, vz + 1, P_GLIMMER_CYAN, 'emissive_rune');
      g.box(vx, 34, vz, vx + 1, 43, vz + 1, P_GLIMMER_CYAN, 'emissive_rune');
    }
  }

  // Front (+Z) & Rear (-Z) Pointed-Arch Secret Portal Passage (x = 48..71, y = 7..36)
  for (let x = 48; x <= 71; x += 1) {
    const dx = Math.abs(x - 59.5) / 12.0;
    const archTop = Math.round(36 - dx * 9);
    g.clearBox(x, 7, 70, x, archTop, 76);
    g.clearBox(x, 7, 20, x, archTop, 26);
    g.box(x, archTop + 1, 75, x, archTop + 2, 77, P_BASALT_LT, 'stone_masonry');
    g.box(x, archTop + 1, 19, x, archTop + 2, 21, P_BASALT_LT, 'stone_masonry');
  }
  // Glowing fissure-glimmer jamb slits inside front portal surround (emissive_rune >= 2x2x2)
  g.box(46, 12, 75, 47, 30, 77, P_GLIMMER_CYAN, 'emissive_rune');
  g.box(72, 12, 75, 73, 30, 77, P_GLIMMER_CYAN, 'emissive_rune');
  // Star-wheel lock backing bosses on front & rear lintels
  g.box(52, 37, 75, 67, 50, 77, P_BASALT_DEEP, 'stone_masonry');
  g.box(52, 37, 19, 67, 50, 21, P_BASALT_DEEP, 'stone_masonry');

  // Six Iron-Mullioned Through-Wall Watch Windows across all 4 facades
  for (const wx of [27, 81]) {
    g.clearBox(wx, 25, 70, wx + 10, 35, 76);
    g.box(wx - 1, 24, 73, wx + 11, 24, 76, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 36, 73, wx + 11, 36, 76, P_IRON_DK, 'forged_metal');
    g.box(wx + 5, 25, 74, wx + 5, 35, 75, P_IRON_DK, 'forged_metal');

    g.clearBox(wx, 25, 20, wx + 10, 35, 26);
    g.box(wx - 1, 24, 20, wx + 11, 24, 23, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 36, 20, wx + 11, 36, 23, P_IRON_DK, 'forged_metal');
    g.box(wx + 5, 25, 21, wx + 5, 35, 22, P_IRON_DK, 'forged_metal');
  }
  g.clearBox(18, 25, 42, 24, 35, 54);
  g.box(17, 24, 41, 20, 24, 55, P_IRON_DK, 'forged_metal');
  g.box(17, 36, 41, 20, 36, 55, P_IRON_DK, 'forged_metal');
  g.box(18, 25, 48, 19, 35, 48, P_IRON_DK, 'forged_metal');

  g.clearBox(95, 25, 42, 101, 35, 54);
  g.box(99, 24, 41, 102, 24, 55, P_IRON_DK, 'forged_metal');
  g.box(99, 36, 41, 102, 36, 55, P_IRON_DK, 'forged_metal');
  g.box(100, 25, 48, 101, 35, 48, P_IRON_DK, 'forged_metal');

  // 5. Interior Guard Alcoves & Mechanism Pedestal (y = 7..22)
  // West stone watch bench
  g.box(25, 11, 38, 31, 12, 58, P_BASALT_LT, 'stone_masonry');
  g.box(26, 7, 40, 30, 10, 42, P_BASALT_DEEP, 'stone_masonry');
  g.box(26, 7, 54, 30, 10, 56, P_BASALT_DEEP, 'stone_masonry');
  // East secret mechanism ledger pedestal + glowing cyan crystal cluster
  g.box(87, 7, 40, 94, 15, 55, P_BASALT_DK, 'stone_masonry');
  g.box(89, 16, 45, 92, 21, 50, P_GLIMMER_CYAN, 'emissive_rune');

  // 6. Split-Level Stepped Stone-Slab Vaulted Roof & Glowing Fissure Spire (y = 51..84, 100% 6-connected)
  // Heavy overhanging basalt cornice (inner opening 29..90 x 29..67 so upper roof tiers rest 100% flush!)
  g.box(14, 51, 16, 105, 54, 80, P_BASALT_LT, 'stone_masonry');
  g.clearBox(29, 51, 29, 90, 54, 67);

  // Flanking lower stone-slab wing roofs (west x = 16..42, east x = 77..103, y = 55..63)
  for (let tier = 0; tier < 3; tier += 1) {
    const ry0 = 55 + tier * 3;
    const ry1 = ry0 + 2;
    const pad = tier * 3;
    g.box(16 + pad, ry0, 18 + pad, 103 - pad, ry1, 78 - pad, (tier % 2 === 0) ? P_SLAB_ROOF : P_SLAB_STEP, 'roof_tile');
    if (tier < 2) {
      g.clearBox(28 + pad, ry0, 28 + pad, 91 - pad, ry1, 68 - pad);
    }
  }

  // Central elevated star-arch crown & glowing fissure crystal spire (x = 38..81, z = 24..72, y = 63..84)
  for (let tier = 0; tier < 5; tier += 1) {
    const ry0 = 63 + tier * 3;
    const ry1 = ry0 + 2;
    const xPad = tier * 3;
    const zPad = tier * 4;
    const x0 = 38 + xPad;
    const x1 = 81 - xPad;
    const z0 = 24 + zPad;
    const z1 = 72 - zPad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_BASALT_DK : P_SLAB_STEP, 'roof_tile');
      // Bronze spine ribs & glowing cyan fissure ridge vein
      g.box(58, ry0, z0 - 1, 61, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
    }
  }
  // Glowing cyan crystal fissure apex finial (y = 78..84)
  g.box(55, 78, 43, 64, 79, 53, P_BRONZE_BR, 'forged_metal');
  g.box(58, 80, 46, 61, 84, 50, P_GLIMMER_CYAN, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptFissureGlimmerDoor(g);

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
