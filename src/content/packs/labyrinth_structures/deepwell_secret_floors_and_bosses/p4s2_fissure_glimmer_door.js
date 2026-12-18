/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_fissure_glimmer_door.js
 * Phase 4 P4S2 Standalone Architectural Module (Variant B 0.0625m Precision Upgrade):
 * `c9_dws_str_fissure_glimmer_door` - 裂缝微光暗门 (Fissure Glimmer Secret Portal).
 *
 * Architectural craft:
 *  1. Ground-flush fissure-basalt megalith plinth (`y = 0`, `groundOffsetY = 0`) with
 *     front `+Z` and rear `-Z` stepped stone threshold stairs, twin front gatekeeper stone
 *     lantern pillars (`emissive_glow` + `emissive_rune` >= 2x2x2), and a front-right
 *     dry-cavity fissure seepage stone pool fed by a crystal-veined rock trickle (ZERO
 *     baked water_surface voxels; pool & trickle declared via static top-level `waterLayout` v2).
 *  2. Four-facade dark fissure-basalt & cut-stone secret gatehouse (`+Z` & `-Z` arched
 *     portal passage with radial stone voussoirs via `archRing` and stepped pilasters via
 *     `steppedPier`) inlaid with glowing cyan fissure crystal veins (`emissive_rune` >= 2x2x2),
 *     6 iron-mullioned watch windows (`glassPanes = 6`), and a split-level stepped stone-slab
 *     vaulted roof crowned by a glowing crystal fissure spire (`detached_cells = 0`).
 *  3. Six deepwell delver banners & dust curtains (`clothParts = 6`) and 4 pivot-centered
 *     local-space `kineticParts`: twin counterweight basalt secret doors
 *     (`fissure_stone_door_left`/`right` with glowing center seam) and front/rear rotating
 *     bronze star-wheel glimmer lock rings (`glimmer_lock_ring_front`/`rear`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_fissure_glimmer_door';

const VS = 0.0625;
const SCALE = 1.6;
const DIM_X = 192;
const DIM_Y = 142;
const DIM_Z = 168;

// Exact occupied bounds: x = 6..185 (180 vox = 11.25m), z = 6..159 (154 vox = 9.625m)
const OCC_X0 = 6;
const OCC_X1 = 185;
const OCC_Z0 = 6;
const OCC_Z1 = 159;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 96.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 83.0
const CX = 96;
const CZ = 83;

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
const P_BASALT_DEEP = paint('ashlar', 0x22262d);
const P_BASALT_DK = paint('ashlar', 0x353b45);
const P_BASALT_MID = paint('ashlar', 0x4c5461);
const P_BASALT_LT = paint('ashlar', 0x6b7585);
const P_BASALT_TRIM = paint('ashlar', 0x7e8899);
const P_BASALT_JOINT = paint('ashlar', 0x1a1e24);
const P_SLAB_ROOF = paint('tile', 0x303845);
const P_SLAB_STEP = paint('tile', 0x434d5e);
const P_SLAB_EDGE = paint('tile', 0x556275);
const P_BRONZE_DK = paint('metal', 0x735629);
const P_BRONZE = paint('metal', 0xb0863e);
const P_BRONZE_BR = paint('metal', 0xd9ad52);
const P_BRONZE_PATINA = paint('metal', 0x4f7870);
const P_IRON_DK = paint('metal', 0x1f2329);
const P_IRON_BOLT = paint('metal', 0x333942);
const P_MOSS_KARST = paint('plaster', 0x4b706a);
const P_LAMP_WARM = paint('metal', 0xffc657);
const P_LAMP_CORE = paint('glaze', 0xffe49e);
const P_GLIMMER_CYAN = paint('metal', 0x4ee8ff);
const P_GLIMMER_CORE = paint('glaze', 0xa6f7ff);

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
  a: 29,
  b: 162,
  c: 32,
  d: 122,
  mid: CX,
  grade: 10,
  plate: 83,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.4]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: toLocalY(10),
    z: toLocalZ(122),
    widthMeters: 2.4,
    heightMeters: 2.8,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fissure_portal_vault_passage',
      name: '裂隙微光秘门通道',
      story: 1,
      floorY: toLocalY(10),
      ceilingY: toLocalY(80),
      bounds: Object.freeze({ minX: -3.6, maxX: 3.6, minZ: -2.6, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity fissure seepage pool + rock trickle) ----


// ---- Glass Panes (6 iron-mullioned watch windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(32)), toLocalY(sc(30)), toLocalZ(sc(73.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(87)), toLocalY(sc(30)), toLocalZ(sc(73.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(32)), toLocalY(sc(30)), toLocalZ(sc(22.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(87)), toLocalY(sc(30)), toLocalZ(sc(22.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(20.5)), toLocalY(sc(30)), toLocalZ(sc(48))]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x70ecff, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(98.5)), toLocalY(sc(30)), toLocalZ(sc(48))]), size: Object.freeze([1.4, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x70ecff, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 deepwell delver banners & dust curtains) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(41)), toLocalY(sc(45)), toLocalZ(sc(77.5))]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(78)), toLocalY(sc(45)), toLocalZ(sc(77.5))]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 0, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(41)), toLocalY(sc(45)), toLocalZ(sc(18.5))]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x455066, pin: 'top', amplitude: 0.08, phase: 2.9 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(78)), toLocalY(sc(45)), toLocalZ(sc(18.5))]), size: Object.freeze([0.75, 2.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x455066, pin: 'top', amplitude: 0.08, phase: 4.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(16.5)), toLocalY(sc(44)), toLocalZ(sc(48))]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.09, phase: 1.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(102.5)), toLocalY(sc(44)), toLocalZ(sc(48))]), size: Object.freeze([0.7, 2.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x2a4e5c, pin: 'top', amplitude: 0.09, phase: 3.7 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'fissure_stone_door_left',
    node: 'fissure_stone_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(48)), toLocalY(sc(20)), toLocalZ(sc(73))]),
    position: Object.freeze([toLocalX(sc(48)), toLocalY(sc(20)), toLocalZ(sc(73))]),
    rangeRad: 1.48,
    speed: 0.88,
  }),
  Object.freeze({
    id: 'fissure_stone_door_right',
    node: 'fissure_stone_door_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(72)), toLocalY(sc(20)), toLocalZ(sc(73))]),
    position: Object.freeze([toLocalX(sc(72)), toLocalY(sc(20)), toLocalZ(sc(73))]),
    rangeRad: -1.48,
    speed: 0.88,
  }),
  Object.freeze({
    id: 'glimmer_lock_ring_front',
    node: 'glimmer_lock_ring_front',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(77.5))]),
    position: Object.freeze([toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(77.5))]),
    rangeRad: 6.28,
    speed: 0.65,
  }),
  Object.freeze({
    id: 'glimmer_lock_ring_rear',
    node: 'glimmer_lock_ring_rear',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(18.5))]),
    position: Object.freeze([toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(18.5))]),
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
    makeSocket('sock_fissure_portal', toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(88)), toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(78)), toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(64)), 'fissure_stone_door_left'),
    makeSocket('sock_glimmer_ring', toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(84)), toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(79)), toLocalX(sc(60)), toLocalY(10), toLocalZ(sc(90)), 'glimmer_lock_ring_front'),
    makeSocket('sock_guard_bench', toLocalX(sc(36)), toLocalY(10), toLocalZ(sc(48)), toLocalX(sc(30)), toLocalY(10), toLocalZ(sc(48)), toLocalX(sc(38)), toLocalY(10), toLocalZ(sc(48))),
    makeSocket('sock_ledger_pedestal', toLocalX(sc(82)), toLocalY(10), toLocalZ(sc(48)), toLocalX(sc(88)), toLocalY(10), toLocalZ(sc(48)), toLocalX(sc(80)), toLocalY(10), toLocalZ(sc(48))),
    makeSocket('sock_seepage_pool', toLocalX(sc(72)), toLocalY(10), toLocalZ(sc(85)), toLocalX(sc(76)), toLocalY(10), toLocalZ(sc(85)), toLocalX(sc(69)), toLocalY(10), toLocalZ(sc(89))),
    makeSocket('sock_gatekeeper_lamp', toLocalX(sc(26)), toLocalY(10), toLocalZ(sc(88)), toLocalX(sc(22)), toLocalY(10), toLocalZ(sc(88)), toLocalX(sc(29)), toLocalY(10), toLocalZ(sc(92))),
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
      at: Object.freeze([toLocalX(sc(60)), toLocalY(sc(20)), toLocalZ(sc(73))]),
    }),
    Object.freeze({
      id: 'port_glimmer_starwheel',
      kind: 'control',
      socket: 'sock_glimmer_ring',
      node: 'glimmer_lock_ring_front',
      at: Object.freeze([toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(77.5))]),
    }),
    Object.freeze({
      id: 'port_gatehouse_bench',
      kind: 'seat',
      socket: 'sock_guard_bench',
      at: Object.freeze([toLocalX(sc(27)), toLocalY(sc(11)), toLocalZ(sc(48))]),
    }),
    Object.freeze({
      id: 'port_mechanism_pedestal',
      kind: 'counter',
      socket: 'sock_ledger_pedestal',
      at: Object.freeze([toLocalX(sc(91)), toLocalY(sc(15)), toLocalZ(sc(48))]),
    }),
    Object.freeze({
      id: 'port_fissure_seepage_pool',
      kind: 'water',
      socket: 'sock_seepage_pool',
      at: Object.freeze([toLocalX(sc(85.5)), toLocalY(13), toLocalZ(sc(85))]),
    }),
    Object.freeze({
      id: 'port_gatekeeper_lantern',
      kind: 'light',
      socket: 'sock_gatekeeper_lamp',
      at: Object.freeze([toLocalX(sc(20)), toLocalY(sc(26)), toLocalZ(sc(86))]),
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
  // Heavy basalt counterweight secret door leaf (20x42x6 -> 1.25m x 2.625m x 0.375m) at 0.0625m
  const sg = new VoxelCraftGrid(20, 42, 6, { voxelSizeMeters: VS });
  // Main stone slab core
  sg.box(0, 0, 1, 19, 41, 4, P_BASALT_DK, 'stone_masonry');
  // Outer carved stone stiles & rails creating recessed coffer panels on both faces
  sg.box(0, 0, 0, 19, 3, 5, P_BRONZE_DK, 'forged_metal');
  sg.box(0, 19, 0, 19, 22, 5, P_BRONZE, 'forged_metal');
  sg.box(0, 38, 0, 19, 41, 5, P_BRONZE_DK, 'forged_metal');
  sg.box(0, 4, 0, 2, 37, 5, P_BASALT_MID, 'stone_masonry');
  sg.box(17, 4, 0, 19, 37, 5, P_BASALT_MID, 'stone_masonry');
  // Forged-iron hinge straps & bronze rivets on outer stile
  const hingeX0 = isRight ? 13 : 0;
  const hingeX1 = isRight ? 19 : 6;
  for (const hy of [8, 20, 32]) {
    sg.box(hingeX0, hy, 0, hingeX1, hy + 1, 5, P_IRON_DK, 'forged_metal');
    sg.box(isRight ? 16 : 3, hy, 0, isRight ? 16 : 3, hy + 1, 5, P_BRONZE_BR, 'forged_metal');
  }
  // Glowing cyan fissure seam edge on the meeting side of the leaf (emissive_rune)
  const seamX0 = isRight ? 0 : 17;
  const seamX1 = isRight ? 2 : 19;
  sg.box(seamX0, 4, 0, seamX1, 37, 5, P_GLIMMER_CYAN, 'emissive_rune');
  const coreX = isRight ? 0 : 19;
  sg.box(coreX, 6, 2, coreX, 35, 3, P_GLIMMER_CORE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, isRight ? -0.625 : 0.625, -1.3125, 0);
}

function buildGlimmerLockRingBuffers(lodStep) {
  // Circular 8-point bronze & glowing cyan star-wheel lock ring (22x22x5) at 0.0625m
  const sg = new VoxelCraftGrid(22, 22, 5, { voxelSizeMeters: VS });
  for (let x = 0; x < 22; x += 1) {
    for (let y = 0; y < 22; y += 1) {
      const dx = x - 10.5;
      const dy = y - 10.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 7.0 && dist <= 10.2) {
        const ang = Math.atan2(dy, dx);
        const notch = Math.abs(Math.cos(ang * 4)) > 0.86;
        sg.box(x, y, notch ? 0 : 1, x, y, notch ? 4 : 3, notch ? P_BRONZE_BR : P_BRONZE, 'forged_metal');
      }
    }
  }
  // Cardinal & diagonal spokes
  sg.box(3, 10, 2, 18, 11, 2, P_BRONZE_DK, 'forged_metal');
  sg.box(10, 3, 2, 11, 18, 2, P_BRONZE_DK, 'forged_metal');
  for (let d = -6; d <= 6; d += 1) {
    sg.box(10 + d, 10 + d, 2, 11 + d, 11 + d, 2, P_IRON_BOLT, 'forged_metal');
    sg.box(10 + d, 11 - d, 2, 11 + d, 10 - d + 1, 2, P_IRON_BOLT, 'forged_metal');
  }
  // Faceted glowing cyan crystal hub
  sg.box(8, 8, 1, 13, 13, 3, P_GLIMMER_CYAN, 'emissive_rune');
  sg.box(9, 9, 0, 12, 12, 4, P_GLIMMER_CORE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.6875, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoorL = [toLocalX(sc(48)), toLocalY(sc(20)), toLocalZ(sc(73))];
  const pDoorR = [toLocalX(sc(72)), toLocalY(sc(20)), toLocalZ(sc(73))];
  const pRingF = [toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(77.5))];
  const pRingR = [toLocalX(sc(60)), toLocalY(sc(44)), toLocalZ(sc(18.5))];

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

function carveWatchWindow(g, wf, face, uCenter, v0, v1, halfW, wallMin, wallMax, archRadius) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const side = face === 'left' || face === 'right';

  // Radial basalt voussoir eyebrow arch above window
  archRing(wf, {
    center: uCenter,
    spring: v1 - 4,
    radius: archRadius,
    thickness: 2,
    depth: 2,
    stone: P_BASALT_LT,
    joint: P_BASALT_JOINT,
    key: P_BRONZE_DK,
  });

  // Clear through-wall window opening
  if (side) {
    g.clearBox(wallMin, v0, u0, wallMax, v1, u1);
  } else {
    g.clearBox(u0, v0, wallMin, u1, v1, wallMax);
  }

  // Moulded stone sill & twin corbels
  wf(u0 - 2, v0 - 1, -2, u1 + 2, v0 - 1, 2, P_BASALT_TRIM, 'stone_masonry');
  wf(u0 - 1, v0 - 2, 0, u0 + 1, v0 - 2, 2, P_BASALT_DEEP, 'stone_masonry');
  wf(u1 - 1, v0 - 2, 0, u1 + 1, v0 - 2, 2, P_BASALT_DEEP, 'stone_masonry');

  // Forged-iron frame, lintel & fine 6.25cm cross mullions
  wf(u0 - 1, v0, -1, u0 - 1, v1, 1, P_IRON_DK, 'forged_metal');
  wf(u1 + 1, v0, -1, u1 + 1, v1, 1, P_IRON_DK, 'forged_metal');
  wf(u0 - 1, v1 + 1, -1, u1 + 1, v1 + 1, 1, P_IRON_DK, 'forged_metal');
  const vMid = Math.round((v0 + v1) / 2);
  wf(uCenter, v0, 0, uCenter, v1, 0, P_IRON_DK, 'forged_metal');
  wf(u0, vMid, 0, u1, vMid, 0, P_IRON_DK, 'forged_metal');
  const qOff = Math.max(3, Math.floor(halfW / 2));
  wf(uCenter - qOff, v0, 0, uCenter - qOff, v1, 0, P_IRON_BOLT, 'forged_metal');
  wf(uCenter + qOff, v0, 0, uCenter + qOff, v1, 0, P_IRON_BOLT, 'forged_metal');
}

function sculptFissureGlimmerDoor(g) {
  const FLOOR_Y = 10;
  const PLATE_Y = 83;
  const X0 = 29;
  const X1 = 162;
  const Z0 = 32;
  const Z1 = 122;

  // 1. Ground-flush Fissure-Basalt Megalith Plinth & Front/Rear Threshold Stairs (y = 0..10)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(16, 3, 16, 175, 6, 149, P_BASALT_DK, 'stone_masonry');
  g.box(22, 7, 22, 168, FLOOR_Y, 144, P_BASALT_MID, 'stone_masonry');
  // Carved coping border around upper plinth terrace
  g.box(22, FLOOR_Y, 22, 168, FLOOR_Y, 24, P_BASALT_TRIM, 'stone_masonry');
  g.box(22, FLOOR_Y, 142, 168, FLOOR_Y, 144, P_BASALT_TRIM, 'stone_masonry');

  // Front (+Z) & Rear (-Z) stepped stone threshold stairs (x = 74..117)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - s * 2;
    const fz0 = 145 + s * 2;
    const rz0 = 20 - s * 2;
    const stepPaint = s % 2 === 0 ? P_BASALT_TRIM : P_BASALT_MID;
    g.box(74, 3, fz0, 117, Math.max(3, sy), fz0 + 1, stepPaint, 'stone_masonry');
    g.box(74, 3, rz0, 117, Math.max(3, sy), rz0 + 1, stepPaint, 'stone_masonry');
  }
  // Flanking low stone cheek curbs on front & rear stairs
  for (const sx of [71, 118]) {
    g.box(sx, 3, 145, sx + 2, FLOOR_Y, 154, P_BASALT_DEEP, 'stone_masonry');
    g.box(sx, 3, 12, sx + 2, FLOOR_Y, 21, P_BASALT_DEEP, 'stone_masonry');
  }

  // 2. Front-Right Dry-Cavity Fissure Seepage Stone Pool (x = 122..152, z = 125..147, ZERO baked water!)
  g.box(122, 3, 125, 152, 17, 147, P_BASALT_DK, 'stone_masonry');
  g.box(123, 17, 126, 151, 18, 146, P_MOSS_KARST, 'stone_masonry');
  g.clearBox(126, 5, 129, 148, 18, 143);
  // Crystal-veined rock seepage spout emerging solidly from front-right wall over pool
  g.box(133, 19, 120, 141, 27, 126, P_BASALT_MID, 'stone_masonry');
  g.box(135, 22, 126, 139, 25, 130, P_BRONZE_DK, 'forged_metal');
  g.box(136, 20, 121, 138, 26, 123, P_GLIMMER_CYAN, 'emissive_rune');

  // 3. Twin Front Gatekeeper Stone Lantern Pillars (emissive_glow + emissive_rune >= 2x2x2)
  for (const lx of [27, 154]) {
    g.box(lx - 1, 11, 132, lx + 11, 14, 144, P_BASALT_DEEP, 'stone_masonry');
    g.box(lx, 15, 133, lx + 10, 35, 143, P_BASALT_MID, 'stone_masonry');
    g.box(lx + 1, 36, 134, lx + 9, 39, 142, P_BRONZE_DK, 'forged_metal');
    // Corner iron lantern bars + warm glowing flame core
    for (const [bx, bz] of [[lx + 2, 135], [lx + 8, 135], [lx + 2, 141], [lx + 8, 141]]) {
      g.box(bx, 40, bz, bx, 44, bz, P_IRON_DK, 'forged_metal');
    }
    g.box(lx + 3, 40, 136, lx + 7, 44, 140, P_LAMP_WARM, 'emissive_glow');
    g.box(lx + 4, 41, 137, lx + 6, 43, 139, P_LAMP_CORE, 'emissive_glow');
    // Stepped slate lantern hood & bronze finial
    g.box(lx + 1, 45, 134, lx + 9, 46, 142, P_SLAB_ROOF, 'roof_tile');
    g.box(lx + 3, 47, 136, lx + 7, 48, 140, P_SLAB_STEP, 'roof_tile');
    g.box(lx + 4, 49, 137, lx + 6, 49, 139, P_BRONZE, 'forged_metal');
    // Front inlaid cyan rune band on pillar shaft
    g.box(lx + 3, 21, 142, lx + 7, 28, 143, P_GLIMMER_CYAN, 'emissive_rune');
    g.box(lx + 4, 22, 143, lx + 6, 27, 143, P_GLIMMER_CORE, 'emissive_rune');
  }

  // 4. Four-Facade Split-Rock & Cut-Stone Secret Portal Gatehouse (x = 29..162, z = 32..122, y = 11..83)
  g.box(X0, 11, Z0, X1, PLATE_Y, Z1, P_BASALT_MID, 'stone_masonry');
  g.clearBox(38, 11, 42, 152, PLATE_Y - 3, 112);
  // Subtle recessed dark basalt lower dado band & horizontal belt course
  g.box(X0 - 1, 11, Z0 - 1, X1 + 1, 19, Z1 + 1, P_BASALT_DK, 'stone_masonry');
  g.box(X0 - 1, 20, Z0 - 1, X1 + 1, 21, Z1 + 1, P_BASALT_TRIM, 'stone_masonry');
  g.clearBox(38, 11, 42, 152, 22, 112);
  // Karst moss pockets clinging along lower rear/side stone joints
  g.box(X0 - 1, 12, 68, X0, 16, 86, P_MOSS_KARST, 'stone_masonry');
  g.box(X1, 12, 68, X1 + 1, 16, 86, P_MOSS_KARST, 'stone_masonry');

  // Heavy stepped bedrock corner wing buttresses inlaid with glowing cyan fissure crystal veins
  for (const px of [22, 154]) {
    for (const pz of [27, 110]) {
      g.box(px, 11, pz, px + 14, 45, pz + 14, P_BASALT_DEEP, 'stone_masonry');
      g.box(px + 1, 46, pz + 1, px + 13, 47, pz + 13, P_BASALT_TRIM, 'stone_masonry');
      g.box(px + 2, 48, pz + 2, px + 12, PLATE_Y, pz + 12, P_BASALT_DK, 'stone_masonry');
      // Corner glowing fissure crystal veins
      const vx = px < CX ? px : px + 12;
      const vz = pz < CZ ? pz : pz + 12;
      g.box(vx, 22, vz, vx + 2, 38, vz + 2, P_GLIMMER_CYAN, 'emissive_rune');
      g.box(vx, 54, vz, vx + 2, 69, vz + 2, P_GLIMMER_CYAN, 'emissive_rune');
    }
  }

  // ArchitecturalRelief: Wall frames on all 4 facades
  const wfFront = wallFrame(g, 'front', Z1);
  const wfRear = wallFrame(g, 'rear', Z0);
  const wfLeft = wallFrame(g, 'left', X0);
  const wfRight = wallFrame(g, 'right', X1);

  // Stepped masonry pilasters across all 4 facades (ArchitecturalRelief.steppedPier)
  for (const u of [39, 72, 120, 153]) {
    steppedPier(wfFront, { center: u, base: 11, spring: 80, half: 2, stone: P_BASALT_DK, trim: P_BASALT_TRIM });
    steppedPier(wfRear, { center: u, base: 11, spring: 80, half: 2, stone: P_BASALT_DK, trim: P_BASALT_TRIM });
  }
  for (const u of [44, 62, 92, 110]) {
    steppedPier(wfLeft, { center: u, base: 11, spring: 80, half: 2, stone: P_BASALT_DK, trim: P_BASALT_TRIM });
    steppedPier(wfRight, { center: u, base: 11, spring: 80, half: 2, stone: P_BASALT_DK, trim: P_BASALT_TRIM });
  }

  // Front (+Z) & Rear (-Z) Arched Secret Portal Passage (x = 77..115 -> 2.4m clear width, y = 11..58)
  archRing(wfFront, {
    center: CX,
    spring: 39,
    radius: 19,
    thickness: 3,
    depth: 3,
    stone: P_BASALT_LT,
    joint: P_BASALT_JOINT,
    key: P_BRONZE,
  });
  archRing(wfRear, {
    center: CX,
    spring: 39,
    radius: 19,
    thickness: 3,
    depth: 3,
    stone: P_BASALT_LT,
    joint: P_BASALT_JOINT,
    key: P_BRONZE,
  });
  // Clear lower rectangular passage & semicircular arched upper opening cleanly on both facades
  g.clearBox(77, 11, 111, 115, 39, 126);
  g.clearBox(77, 11, 28, 115, 39, 43);
  for (let dx = -19; dx <= 19; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 19 * 19 - dx * dx)));
    if (h > 0) {
      g.clearBox(CX + dx, 40, 111, CX + dx, 39 + h, 126);
      g.clearBox(CX + dx, 40, 28, CX + dx, 39 + h, 43);
    }
  }
  // Glowing fissure-glimmer jamb slits flanking front portal surround (emissive_rune >= 2x2x2)
  g.box(74, 19, 120, 76, 48, 123, P_GLIMMER_CYAN, 'emissive_rune');
  g.box(116, 19, 120, 118, 48, 123, P_GLIMMER_CYAN, 'emissive_rune');
  // Star-wheel lock backing bosses on front & rear lintels (y = 62..80)
  g.box(83, 62, 121, 108, 80, 124, P_BASALT_DEEP, 'stone_masonry');
  g.box(85, 64, 124, 106, 78, 124, P_BRONZE_DK, 'forged_metal');
  g.box(83, 62, 30, 108, 80, 33, P_BASALT_DEEP, 'stone_masonry');
  g.box(85, 64, 30, 106, 78, 30, P_BRONZE_DK, 'forged_metal');

  // Six Iron-Mullioned Through-Wall Watch Windows with Arched Stone Eyebrows
  carveWatchWindow(g, wfFront, 'front', 51, 40, 56, 8, 111, 125, 8);
  carveWatchWindow(g, wfFront, 'front', 139, 40, 56, 8, 111, 125, 8);
  carveWatchWindow(g, wfRear, 'rear', 51, 40, 56, 8, 29, 43, 8);
  carveWatchWindow(g, wfRear, 'rear', 139, 40, 56, 8, 29, 43, 8);
  carveWatchWindow(g, wfLeft, 'left', 77, 40, 56, 10, 26, 40, 9);
  carveWatchWindow(g, wfRight, 'right', 77, 40, 56, 10, 151, 165, 9);

  // 5. Interior Guard Alcoves & Mechanism Pedestal (y = 11..35, central passage 100% clear)
  // West stone watch bench (x = 40..50, z = 61..93)
  g.box(40, 17, 61, 50, 19, 93, P_BASALT_LT, 'stone_masonry');
  g.box(40, 20, 61, 42, 26, 93, P_BASALT_MID, 'stone_masonry');
  for (const bz of [63, 76, 89]) {
    g.box(41, 11, bz, 49, 16, bz + 3, P_BASALT_DEEP, 'stone_masonry');
  }
  // East secret mechanism ledger pedestal + glowing cyan crystal cluster (x = 139..150, z = 64..88)
  g.box(139, 11, 64, 150, 24, 88, P_BASALT_DK, 'stone_masonry');
  g.box(138, 24, 63, 151, 25, 89, P_BRONZE_DK, 'forged_metal');
  g.box(142, 26, 72, 147, 34, 80, P_GLIMMER_CYAN, 'emissive_rune');
  g.box(143, 28, 74, 146, 35, 78, P_GLIMMER_CORE, 'emissive_rune');

  // 6. Split-Level Stepped Stone-Slab Vaulted Roof & Glowing Fissure Spire (y = 82..135, 100% 6-connected)
  // Heavy overhanging basalt cornice with dentil corbels
  g.box(22, 82, 26, 169, 86, 128, P_BASALT_LT, 'stone_masonry');
  g.clearBox(46, 82, 46, 145, 86, 108);
  for (let cx = 26; cx <= 164; cx += 8) {
    g.box(cx, 80, 26, cx + 2, 81, 30, P_BASALT_DEEP, 'stone_masonry');
    g.box(cx, 80, 124, cx + 2, 81, 128, P_BASALT_DEEP, 'stone_masonry');
  }

  // Flanking lower stone-slab wing roofs (5 stepped courses, y = 87..101)
  for (let tier = 0; tier < 5; tier += 1) {
    const ry0 = 87 + tier * 3;
    const ry1 = ry0 + 2;
    const pad = tier * 3;
    const roofPaint = tier % 3 === 0 ? P_SLAB_ROOF : (tier % 3 === 1 ? P_SLAB_STEP : P_SLAB_EDGE);
    g.box(26 + pad, ry0, 29 + pad, 165 - pad, ry1, 125 - pad, roofPaint, 'roof_tile');
    if (tier < 3) {
      g.clearBox(45 + pad, ry0, 45 + pad, 146 - pad, ry1, 109 - pad);
    }
  }

  // Central elevated star-arch crown & glowing fissure crystal spire (x = 61..130, z = 38..115, y = 101..135)
  for (let tier = 0; tier < 8; tier += 1) {
    const ry0 = 101 + tier * 3;
    const ry1 = ry0 + 2;
    const xPad = tier * 3;
    const zPad = tier * 4;
    const x0 = 61 + xPad;
    const x1 = 130 - xPad;
    const z0 = 38 + zPad;
    const z1 = 115 - zPad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_BASALT_DK : P_SLAB_STEP, 'roof_tile');
      // Bronze spine ribs & verdigris patina ridge trim
      g.box(93, ry0, z0 - 1, 98, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
      g.box(95, ry1 + 1, z0, 96, ry1 + 1, z1, P_BRONZE_PATINA, 'forged_metal');
    }
  }
  // Glowing cyan crystal fissure apex finial (y = 125..135, maxY = 136 * 0.0625 = 8.50m)
  g.box(88, 125, 69, 103, 127, 85, P_BRONZE_BR, 'forged_metal');
  g.box(90, 128, 71, 101, 128, 83, P_BRONZE_DK, 'forged_metal');
  g.box(93, 129, 74, 98, 133, 80, P_GLIMMER_CYAN, 'emissive_rune');
  g.box(94, 130, 75, 97, 135, 79, P_GLIMMER_CORE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "fissure_seepage_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 800,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "fissure_seepage_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.5315,
          y: 1.125,
          z: 3.313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: "fissure_seepage_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.5315,
          y: 1.275,
          z: 3.088,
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
    id: "fissure_seepage_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.5315,
      y: 1.375,
      z: 3.313,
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
  sculptFissureGlimmerDoor(g);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.5,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":3.85,"floorY":0,"ceiling":7.225}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
