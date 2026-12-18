/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_giantkin_cedar_longhall.js
 * Phase 4 P4S2 Standalone Architectural Module (Unified Variant B, 6.25cm):
 * `c7_homeb_giantkin_cedar_longhall` - 雪松原木堂 (Woodland Giant Cedar Longhall).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_giantkin_cedar_longhall';

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const DIM_X = sc(140); // 224
const DIM_Y = sc(94); // 150
const DIM_Z = sc(104); // 166

// Exact occupied bounds: x = 6..216 (13.1875m), z = 6..158 (9.5625m)
const OCC_X0 = sc(4); // 6
const OCC_X1 = sc(135); // 216
const OCC_Z0 = sc(4); // 6
const OCC_Z1 = sc(99); // 158

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 111.5
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 82.5
const CX = sc(70); // 112
const CZ = sc(52); // 83

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

function weathered(paintFn) {
  return (x, y, z) => {
    const hex = paintFn(x, y, z);
    const band = Math.min(1, Math.max(0, y / DIM_Y));
    const lift = 0.93 + band * 0.14;
    const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * (lift + 0.01))));
    const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * lift)));
    const b = Math.min(255, Math.max(0, Math.round((hex & 255) * (lift - 0.01))));
    return (r << 16) | (g << 8) | b;
  };
}

// ---- Evaluated integer paint functions ----
const P_MOSS_YARD = weathered(paint('ashlar', 0x4b6344));
const P_GRANITE_DK = weathered(paint('ashlar', 0x43464c));
const P_GRANITE_MID = weathered(paint('ashlar', 0x5c6068));
const P_GRANITE_LT = weathered(paint('ashlar', 0x7c818a));
const P_CEDAR_RED = weathered(paint('timber', 0x946644));
const P_CEDAR_MID = weathered(paint('timber', 0x7a5236));
const P_CEDAR_DK = weathered(paint('timber', 0x543824));
const P_PLANK_FLOOR = weathered(paint('timber', 0x8f6b49));
const P_SHUTTER_PINE = weathered(paint('timber', 0x3b543e));
const P_ROOF_CEDAR = weathered(paint('tile', 0x4b3c31));
const P_ROOF_DK = weathered(paint('tile', 0x382c24));
const P_ANTLER_BONE = weathered(paint('ashlar', 0xdcd2be));
const P_IRON_DK = paint('metal', 0x2d3138);
const P_BRONZE = paint('metal', 0xb8893c);
const P_HEARTH_GLOW = paint('metal', 0xffb340);
const P_FROST_RUNE = paint('metal', 0x6ce4ff);

export const spec = Object.freeze({
  id: entryId,
  name: '雪松原木堂',
  nameEn: 'Woodland Giant Cedar Longhall',
  lore: '林地巨裔用合抱千年红雪松原木横叠咬合的高脊长堂，四面山墙探出雕纹粗梁头与鹿角脊饰，堂内中央大火塘炽燃不息，院角青石融雪槽清冽甘醇。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'giantkin_cedar_longhall',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.2,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['homeland', 'giantkin', 'longhall', 'cedar', 'highlands']),
});

export const facadePlan = Object.freeze({
  a: sc(18),
  b: sc(121),
  c: sc(16),
  d: sc(74),
  mid: CX,
  grade: sc(6),
  plate: sc(46),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.0]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.625,
    z: toLocalZ(sc(74)),
    widthMeters: 2.2,
    heightMeters: 2.9,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'giantkin_great_banquet_hall',
      name: '雪松巨裔大火塘宴厅',
      story: 1,
      floorY: 0.625,
      ceilingY: 4.625,
      bounds: Object.freeze({ minX: -4.8, maxX: 4.8, minZ: -3.2, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved granite snowmelt trough + eave chute pour, ZERO baked water) ----


// ---- Glass Panes (6 warm amber mullioned highland windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(35)), toLocalY(sc(23)), toLocalZ(sc(74.5))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(104)), toLocalY(sc(23)), toLocalZ(sc(74.5))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(38)), toLocalY(sc(23)), toLocalZ(sc(15.5))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(101)), toLocalY(sc(23)), toLocalZ(sc(15.5))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(17.5)), toLocalY(sc(24)), toLocalZ(sc(45))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(121.5)), toLocalY(sc(24)), toLocalZ(sc(45))]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffd27a, opacity: 0.46 }),
]);

// ---- Cloth Parts (4 heavy highland forest-green & cream felt banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(53)), toLocalY(sc(39)), toLocalZ(sc(84.5))]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x466b43, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(86)), toLocalY(sc(39)), toLocalZ(sc(84.5))]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x466b43, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(26)), toLocalY(sc(43)), toLocalZ(sc(76.5))]), size: Object.freeze([0.7, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc9ae, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(113)), toLocalY(sc(43)), toLocalZ(sc(76.5))]), size: Object.freeze([0.7, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc9ae, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'porch_left_brazier_lamp',
    node: 'porch_left_brazier_lamp',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(58)), toLocalY(sc(43)), toLocalZ(sc(82))]),
    position: Object.freeze([toLocalX(sc(58)), toLocalY(sc(43)), toLocalZ(sc(82))]),
    rangeRad: 0.16,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'porch_right_brazier_lamp',
    node: 'porch_right_brazier_lamp',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(81)), toLocalY(sc(43)), toLocalZ(sc(82))]),
    position: Object.freeze([toLocalX(sc(81)), toLocalY(sc(43)), toLocalZ(sc(82))]),
    rangeRad: 0.16,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'longhall_left_door',
    node: 'longhall_left_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(59)), toLocalY(sc(7)), toLocalZ(sc(72))]),
    position: Object.freeze([toLocalX(sc(59)), toLocalY(sc(7)), toLocalZ(sc(72))]),
    rangeRad: 1.45,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'longhall_right_door',
    node: 'longhall_right_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(80)), toLocalY(sc(7)), toLocalZ(sc(72))]),
    position: Object.freeze([toLocalX(sc(80)), toLocalY(sc(7)), toLocalZ(sc(72))]),
    rangeRad: -1.45,
    speed: 1.15,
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
    makeSocket('sock_longhall_entry', toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(82)), toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(74)), toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(64)), 'longhall_left_door'),
    makeSocket('sock_banquet_bench', toLocalX(sc(44)), toLocalY(sc(6)), toLocalZ(sc(45)), toLocalX(sc(40)), toLocalY(sc(6)), toLocalZ(sc(45)), toLocalX(sc(48)), toLocalY(sc(6)), toLocalZ(sc(45))),
    makeSocket('sock_snowmelt_trough', toLocalX(sc(92)), toLocalY(sc(2)), toLocalZ(sc(90)), toLocalX(sc(97)), toLocalY(sc(2)), toLocalZ(sc(90)), toLocalX(sc(89)), toLocalY(sc(2)), toLocalZ(sc(93))),
    makeSocket('sock_central_hearth', toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(58)), toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(54)), toLocalX(CX), toLocalY(sc(6)), toLocalZ(sc(62))),
    makeSocket('sock_right_door_ctrl', toLocalX(sc(76)), toLocalY(sc(6)), toLocalZ(sc(80)), toLocalX(sc(78)), toLocalY(sc(6)), toLocalZ(sc(74)), toLocalX(sc(74)), toLocalY(sc(6)), toLocalZ(sc(83)), 'longhall_right_door'),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_longhall_main_door',
      kind: 'door',
      socket: 'sock_longhall_entry',
      node: 'longhall_left_door',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(20)), toLocalZ(sc(72))]),
    }),
    Object.freeze({
      id: 'port_longhall_right_leaf',
      kind: 'control',
      socket: 'sock_right_door_ctrl',
      node: 'longhall_right_door',
      at: Object.freeze([toLocalX(sc(78)), toLocalY(sc(18)), toLocalZ(sc(72))]),
    }),
    Object.freeze({
      id: 'port_banquet_seat',
      kind: 'seat',
      socket: 'sock_banquet_bench',
      at: Object.freeze([toLocalX(sc(38)), toLocalY(sc(11)), toLocalZ(sc(45))]),
    }),
    Object.freeze({
      id: 'port_snowmelt_water',
      kind: 'water',
      socket: 'sock_snowmelt_trough',
      at: Object.freeze([toLocalX(sc(110)), toLocalY(sc(6)), toLocalZ(sc(89))]),
    }),
    Object.freeze({
      id: 'port_great_hearth_light',
      kind: 'light',
      socket: 'sock_central_hearth',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(14)), toLocalZ(sc(45))]),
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

function buildBrazierLampBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 15, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_IRON_DK, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_HEARTH_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE, 'forged_metal');
  sg.box(4, 0, 4, 5, 0, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function buildCedarDoorLeafBuffers(lodStep, isLeft) {
  const sg = new VoxelCraftGrid(18, 42, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 17, 41, 2, P_CEDAR_DK, 'wood_planks');
  sg.box(2, 3, 0, 15, 38, 2, P_CEDAR_MID, 'wood_planks');
  sg.box(0, 6, 0, 17, 8, 2, P_IRON_DK, 'forged_metal');
  sg.box(0, 19, 0, 17, 21, 2, P_IRON_DK, 'forged_metal');
  sg.box(0, 32, 0, 17, 34, 2, P_IRON_DK, 'forged_metal');
  const ringX = isLeft ? 13 : 2;
  sg.box(ringX, 18, 2, ringX + 2, 21, 2, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, isLeft ? 0.55 : -0.55, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pLampL = [toLocalX(sc(58)), toLocalY(sc(43)), toLocalZ(sc(82))];
  const pLampR = [toLocalX(sc(81)), toLocalY(sc(43)), toLocalZ(sc(82))];
  const pDoorL = [toLocalX(sc(59)), toLocalY(sc(7)), toLocalZ(sc(72))];
  const pDoorR = [toLocalX(sc(80)), toLocalY(sc(7)), toLocalZ(sc(72))];

  handle.object3D.children.push(
    {
      name: 'porch_left_brazier_lamp',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildBrazierLampBuffers(lodStep),
      children: [],
    },
    {
      name: 'porch_right_brazier_lamp',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildBrazierLampBuffers(lodStep),
      children: [],
    },
    {
      name: 'longhall_left_door',
      isBone: true,
      position: pDoorL,
      pivot: pDoorL,
      rotation: [0, 0, 0],
      buffers: buildCedarDoorLeafBuffers(lodStep, true),
      children: [],
    },
    {
      name: 'longhall_right_door',
      isBone: true,
      position: pDoorR,
      pivot: pDoorR,
      rotation: [0, 0, 0],
      buffers: buildCedarDoorLeafBuffers(lodStep, false),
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

function sculptGiantkinCedarLonghall(g) {
  const FLOOR_Y = sc(6); // 10
  const PLATE_Y = sc(46); // 74
  const WALL_A = sc(18); // 29
  const WALL_B = sc(121); // 194
  const WALL_C = sc(16); // 26
  const WALL_D = sc(74); // 118

  // 1. Ground-flush Highland Moss-and-Slate Yard & Megalithic Foundation Plinth (y = 0..FLOOR_Y)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_MOSS_YARD, 'stone_masonry');
  g.box(sc(12), 3, sc(12), sc(127), FLOOR_Y - 1, sc(82), P_GRANITE_DK, 'stone_masonry');
  g.box(sc(13), FLOOR_Y, sc(13), sc(126), FLOOR_Y, sc(81), P_GRANITE_MID, 'stone_masonry');
  // Warm interior cedar plank floor
  g.box(sc(21), FLOOR_Y, sc(19), sc(118), FLOOR_Y, sc(72), P_PLANK_FLOOR, 'wood_planks');
  // Monumental front +Z stone entrance stairs
  g.box(sc(54), 3, sc(83), sc(85), FLOOR_Y - 2, sc(85), P_GRANITE_MID, 'stone_masonry');
  g.box(sc(54), 3, sc(86), sc(85), FLOOR_Y - 4, sc(88), P_GRANITE_LT, 'stone_masonry');
  g.box(sc(54), 3, sc(89), sc(85), FLOOR_Y - 6, sc(91), P_GRANITE_MID, 'stone_masonry');
  g.box(sc(54), 3, sc(92), sc(85), 3, sc(94), P_GRANITE_LT, 'stone_masonry');

  // 2. Dry-Cavity Granite Snowmelt Drinking Trough & Chute (ZERO baked water!)
  g.box(sc(96), 3, sc(83), sc(125), sc(9), sc(96), P_GRANITE_MID, 'stone_masonry');
  g.clearBox(sc(99), sc(3), sc(86), sc(122), sc(9), sc(93));
  g.box(sc(109), 3, sc(80), sc(113), sc(15), sc(84), P_GRANITE_DK, 'stone_masonry');
  g.box(sc(110), sc(14), sc(83), sc(112), sc(15), sc(86), P_CEDAR_DK, 'wood_planks');

  // Front-left Giant Chopping Stump, Embedded Axe & Stacked Cedar Firewood
  g.box(sc(16), 3, sc(86), sc(24), sc(9), sc(94), P_CEDAR_MID, 'wood_planks');
  g.box(sc(17), sc(10), sc(87), sc(23), sc(10) + 1, sc(93), P_CEDAR_RED, 'wood_planks');
  g.box(sc(19), sc(11), sc(89), sc(21), sc(13), sc(90), P_IRON_DK, 'forged_metal');
  g.box(sc(21), sc(12), sc(89), sc(25), sc(13), sc(90), P_CEDAR_DK, 'wood_planks');
  for (let ly = 3; ly <= sc(7); ly += 3) {
    g.box(sc(28), ly, sc(87), sc(42), ly + 2, sc(92), (ly % 6 === 0) ? P_CEDAR_DK : P_CEDAR_RED, 'wood_planks');
  }

  // Twin Frost-Rune Courtyard Braziers flanking front stairs
  for (const bx of [sc(46), sc(88)]) {
    g.box(bx, 3, sc(87), bx + 8, sc(11), sc(92), P_GRANITE_DK, 'stone_masonry');
    g.box(bx + 3, sc(6), sc(91), bx + 5, sc(7) + 1, sc(92) + 1, P_FROST_RUNE, 'emissive_rune');
    g.box(bx, sc(12), sc(87), bx + 8, sc(13) + 1, sc(92), P_IRON_DK, 'forged_metal');
    g.box(bx + 3, sc(13) + 1, sc(89), bx + 5, sc(15) + 1, sc(90) + 1, P_HEARTH_GLOW, 'emissive_glow');
  }

  // 3. Interlocking Red-Cedar Log Longhall Walls with Protruding Corner Log Tails
  for (let y = FLOOR_Y + 1; y <= PLATE_Y; y += 5) {
    const y1 = Math.min(y + 4, PLATE_Y);
    const col = ((y - FLOOR_Y - 1) % 10 === 0) ? P_CEDAR_RED : P_CEDAR_MID;
    g.box(sc(14), y, WALL_D - 5, sc(125), y1, WALL_D, col, 'wood_planks');
    g.box(sc(14), y, WALL_C, sc(125), y1, WALL_C + 5, col, 'wood_planks');
    const colSide = ((y - FLOOR_Y - 1) % 10 === 0) ? P_CEDAR_MID : P_CEDAR_DK;
    g.box(WALL_A, y, sc(12), WALL_A + 5, y1, sc(78), colSide, 'wood_planks');
    g.box(WALL_B - 5, y, sc(12), WALL_B, y1, sc(78), colSide, 'wood_planks');
  }
  // Ensure clean walkable interior hall
  g.clearBox(WALL_A + 6, FLOOR_Y + 1, WALL_C + 6, WALL_B - 6, PLATE_Y - 1, WALL_D - 6);

  // ArchitecturalRelief stepped piers & arched doorway/window surrounds across all 4 walls
  const stampS = wallFrame(g, 'front', WALL_D);
  const stampN = wallFrame(g, 'rear', WALL_C);
  const stampW = wallFrame(g, 'left', WALL_A);
  const stampE = wallFrame(g, 'right', WALL_B);

  for (const px of [sc(22), sc(117)]) {
    steppedPier(stampS, { center: px, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 3, stone: P_GRANITE_MID, trim: P_CEDAR_DK });
    steppedPier(stampN, { center: px, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 3, stone: P_GRANITE_MID, trim: P_CEDAR_DK });
  }
  for (const pz of [sc(26), sc(64)]) {
    steppedPier(stampW, { center: pz, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 3, stone: P_GRANITE_MID, trim: P_CEDAR_DK });
    steppedPier(stampE, { center: pz, base: FLOOR_Y + 1, spring: PLATE_Y - 4, half: 3, stone: P_GRANITE_MID, trim: P_CEDAR_DK });
  }

  // Towering Main Doorway on Front +Z with ArchitecturalRelief archRing
  archRing(stampS, {
    center: CX,
    spring: sc(25),
    radius: sc(11),
    thickness: 4,
    depth: 3,
    stone: P_CEDAR_DK,
    joint: P_IRON_DK,
    key: P_BRONZE,
  });
  g.clearBox(sc(59), FLOOR_Y + 1, WALL_D - 6, sc(80), sc(35), WALL_D + 4);
  g.box(sc(57), FLOOR_Y + 1, WALL_D - 5, sc(58) + 1, sc(36), WALL_D + 2, P_CEDAR_DK, 'wood_planks');
  g.box(sc(81) - 1, FLOOR_Y + 1, WALL_D - 5, sc(82), sc(36), WALL_D + 2, P_CEDAR_DK, 'wood_planks');
  g.box(sc(57), sc(36), WALL_D - 5, sc(82), sc(38), WALL_D + 2, P_CEDAR_DK, 'wood_planks');

  // Deep-set Mullioned Windows with Pine-Green Shutters on all 4 facades
  for (const [wx0, wx1] of [[sc(28), sc(42)], [sc(97), sc(111)]]) {
    // Front +Z
    g.clearBox(wx0, sc(17), WALL_D - 5, wx1, sc(29), WALL_D);
    g.box(wx0 - 6, sc(17), WALL_D, wx0 - 1, sc(29), WALL_D + 2, P_SHUTTER_PINE, 'wood_planks');
    g.box(wx1 + 1, sc(17), WALL_D, wx1 + 6, sc(29), WALL_D + 2, P_SHUTTER_PINE, 'wood_planks');
    g.box(wx0 - 2, sc(17) - 2, WALL_D - 2, wx1 + 2, sc(17) - 1, WALL_D + 2, P_GRANITE_LT, 'stone_masonry');
    const mx = Math.floor((wx0 + wx1) / 2);
    g.box(mx, sc(17), WALL_D - 3, mx + 1, sc(29), WALL_D - 2, P_CEDAR_DK, 'wood_planks');
    g.box(wx0, sc(23), WALL_D - 3, wx1, sc(23) + 1, WALL_D - 2, P_CEDAR_DK, 'wood_planks');
    // Back -Z
    g.clearBox(wx0 + 3, sc(17), WALL_C, wx1 + 3, sc(29), WALL_C + 5);
    g.box(wx0 + 1, sc(17) - 2, WALL_C - 2, wx1 + 5, sc(17) - 1, WALL_C + 2, P_GRANITE_LT, 'stone_masonry');
    g.box(mx + 3, sc(17), WALL_C + 2, mx + 4, sc(29), WALL_C + 3, P_CEDAR_DK, 'wood_planks');
    g.box(wx0 + 3, sc(23), WALL_C + 2, wx1 + 3, sc(23) + 1, WALL_C + 3, P_CEDAR_DK, 'wood_planks');
  }
  // West & East Side Windows with archRing accent
  archRing(stampW, { center: sc(45), spring: sc(25), radius: sc(8), thickness: 3, depth: 2, stone: P_CEDAR_DK, joint: P_IRON_DK, key: P_BRONZE });
  archRing(stampE, { center: sc(45), spring: sc(25), radius: sc(8), thickness: 3, depth: 2, stone: P_CEDAR_DK, joint: P_IRON_DK, key: P_BRONZE });
  for (const sideX of [WALL_A, WALL_B - 5]) {
    g.clearBox(sideX, sc(18), sc(37), sideX + 5, sc(30), sc(53));
    g.box(sideX + 2, sc(18), sc(45), sideX + 3, sc(30), sc(45) + 1, P_CEDAR_DK, 'wood_planks');
    g.box(sideX + 2, sc(24), sc(37), sideX + 3, sc(24) + 1, sc(53), P_CEDAR_DK, 'wood_planks');
  }

  // 4. Interior Grand Central Stone Hearth & Massive Cedar Banquet Tables
  g.box(sc(58), FLOOR_Y + 1, sc(38), sc(81), sc(12), sc(52), P_GRANITE_DK, 'stone_masonry');
  g.clearBox(sc(62), sc(9), sc(41), sc(77), sc(12), sc(49));
  g.box(sc(67), sc(9), sc(43), sc(72), sc(10) + 1, sc(47), P_HEARTH_GLOW, 'emissive_glow');
  g.box(sc(63), sc(8), sc(45), sc(64) + 1, sc(20), sc(45) + 1, P_IRON_DK, 'forged_metal');
  g.box(sc(75), sc(8), sc(45), sc(76) + 1, sc(20), sc(45) + 1, P_IRON_DK, 'forged_metal');
  g.box(sc(63), sc(20), sc(45), sc(76) + 1, sc(21) + 1, sc(45) + 1, P_IRON_DK, 'forged_metal');

  // West & East Cedar Banquet Tables & Log Benches
  for (const tx0 of [sc(29), sc(97)]) {
    g.box(tx0, sc(12), sc(32), tx0 + sc(12), sc(13) + 1, sc(58), P_CEDAR_RED, 'wood_planks');
    g.box(tx0 + 3, FLOOR_Y + 1, sc(35), tx0 + sc(10), sc(11), sc(38), P_CEDAR_DK, 'wood_planks');
    g.box(tx0 + 3, FLOOR_Y + 1, sc(52), tx0 + sc(10), sc(11), sc(55), P_CEDAR_DK, 'wood_planks');
    const bx = tx0 < CX ? tx0 + sc(14) : tx0 - sc(5);
    g.box(bx, sc(10), sc(34), bx + 5, sc(10) + 1, sc(56), P_CEDAR_MID, 'wood_planks');
    g.box(bx + 1, FLOOR_Y + 1, sc(36), bx + 3, sc(9), sc(38), P_CEDAR_DK, 'wood_planks');
    g.box(bx + 1, FLOOR_Y + 1, sc(52), bx + 3, sc(9), sc(54), P_CEDAR_DK, 'wood_planks');
  }

  // 5. Grand Front +Z Carved Gable Porch
  for (const px of [sc(52), sc(84)]) {
    g.box(px, FLOOR_Y + 1, sc(81), px + 5, sc(45), sc(84), P_CEDAR_DK, 'wood_planks');
    g.box(px - 2, FLOOR_Y + 1, sc(80), px + 7, sc(10), sc(85), P_GRANITE_LT, 'stone_masonry');
    drawLine6Connected(g, px + 2, sc(36), sc(81), px + 2, sc(44), WALL_D, P_CEDAR_MID, 'wood_planks', 3);
  }
  g.box(sc(50), sc(43), sc(81), sc(89), sc(46), sc(84), P_CEDAR_DK, 'wood_planks');

  // 6. Steep Weathered Cedar-Shingle Gable Roof
  const halfZ = sc(35); // 56
  const roofCZ = sc(45); // 72
  const roofRise = sc(30); // 48
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const ry = PLATE_Y + Math.round(((halfZ - dz) / halfZ) * roofRise);
    const zN = roofCZ - dz;
    const zS = roofCZ + dz;
    const tileCol = (dz % 3 === 0) ? P_ROOF_CEDAR : P_ROOF_DK;
    g.box(sc(12), ry, zN, sc(127), ry + 2, zN, tileCol, 'roof_tile');
    g.box(sc(12), ry, zS, sc(127), ry + 2, zS, tileCol, 'roof_tile');
    g.box(sc(12), ry, zN, sc(13) + 1, ry + 2, zN, P_CEDAR_DK, 'wood_planks');
    g.box(sc(12), ry, zS, sc(13) + 1, ry + 2, zS, P_CEDAR_DK, 'wood_planks');
    g.box(sc(126) - 1, ry, zN, sc(127), ry + 2, zN, P_CEDAR_DK, 'wood_planks');
    g.box(sc(126) - 1, ry, zS, sc(127), ry + 2, zS, P_CEDAR_DK, 'wood_planks');
    if (dz < halfZ - 6 && ry > PLATE_Y + 2) {
      g.box(WALL_A, PLATE_Y + 1, zN, WALL_A + 3, ry - 1, zN, P_CEDAR_MID, 'wood_planks');
      g.box(WALL_A, PLATE_Y + 1, zS, WALL_A + 3, ry - 1, zS, P_CEDAR_MID, 'wood_planks');
      g.box(WALL_B - 3, PLATE_Y + 1, zN, WALL_B, ry - 1, zN, P_CEDAR_MID, 'wood_planks');
      g.box(WALL_B - 3, PLATE_Y + 1, zS, WALL_B, ry - 1, zS, P_CEDAR_MID, 'wood_planks');
    }
  }
  // Heavy ridge log spine & protruding purlin beamheads on West & East gables
  const ridgeY = PLATE_Y + roofRise; // 122
  g.box(sc(10), ridgeY, roofCZ - 2, sc(129), ridgeY + 3, roofCZ + 2, P_CEDAR_DK, 'wood_planks');
  for (const [pz, py] of [[sc(24), sc(58)], [sc(66), sc(58)], [sc(34), sc(67)], [sc(56), sc(67)]]) {
    g.box(sc(10), py, pz, sc(17), py + 3, pz + 3, P_CEDAR_RED, 'wood_planks');
    g.box(sc(122), py, pz, sc(129), py + 3, pz + 3, P_CEDAR_RED, 'wood_planks');
  }

  // Iconic Crossed Cedar-Log & Bleached-Antler Gable Finials at West & East peaks
  for (const fx of [sc(13), sc(126)]) {
    drawLine6Connected(g, fx, sc(75), sc(43), fx, sc(87), sc(51), P_CEDAR_DK, 'wood_planks', 3);
    drawLine6Connected(g, fx, sc(75), sc(47), fx, sc(87), sc(39), P_CEDAR_DK, 'wood_planks', 3);
    drawLine6Connected(g, fx, sc(84), sc(50), fx, sc(90), sc(54), P_ANTLER_BONE, 'stone_masonry', 2);
    drawLine6Connected(g, fx, sc(84), sc(40), fx, sc(90), sc(36), P_ANTLER_BONE, 'stone_masonry', 2);
  }

  // Front +Z Carved Porch Gable Roof & Frost-Rune Medallion
  const pHalfX = sc(21); // 34
  const pRise = sc(20); // 32
  for (let dx = 0; dx <= pHalfX; dx += 1) {
    const ry = PLATE_Y + Math.round(((pHalfX - dx) / pHalfX) * pRise);
    const xL = CX - 1 - dx;
    const xR = CX + dx;
    g.box(xL, ry, sc(62), xL, ry + 2, sc(86), P_ROOF_CEDAR, 'roof_tile');
    g.box(xR, ry, sc(62), xR, ry + 2, sc(86), P_ROOF_CEDAR, 'roof_tile');
    g.box(xL, ry, sc(85), xL, ry + 2, sc(86), P_CEDAR_DK, 'wood_planks');
    g.box(xR, ry, sc(85), xR, ry + 2, sc(86), P_CEDAR_DK, 'wood_planks');
    if (dx < pHalfX - 5 && ry > PLATE_Y + 2) {
      g.box(xL, PLATE_Y + 1, sc(82), xL, ry - 1, sc(83), P_CEDAR_RED, 'wood_planks');
      g.box(xR, PLATE_Y + 1, sc(82), xR, ry - 1, sc(83), P_CEDAR_RED, 'wood_planks');
    }
  }
  drawLine6Connected(g, sc(68), sc(65), sc(85), sc(62), sc(74), sc(86), P_ANTLER_BONE, 'stone_masonry', 3);
  drawLine6Connected(g, sc(71), sc(65), sc(85), sc(77), sc(74), sc(86), P_ANTLER_BONE, 'stone_masonry', 3);
  g.box(sc(68), sc(53), sc(83), sc(71) + 1, sc(56) + 1, sc(84) + 1, P_IRON_DK, 'forged_metal');
  g.box(sc(69), sc(54), sc(83), sc(70) + 1, sc(55) + 1, sc(84) + 1, P_FROST_RUNE, 'emissive_rune');

  // 7. Central Raised Smoke-Vent Clerestory Cupola over Great Hearth
  g.box(sc(58), sc(72), sc(39), sc(81), sc(77), sc(51), P_CEDAR_DK, 'wood_planks');
  for (const cx of [sc(58), sc(69), sc(80)]) {
    g.box(cx, sc(78), sc(39), cx + 2, sc(82), sc(40) + 1, P_CEDAR_DK, 'wood_planks');
    g.box(cx, sc(78), sc(50), cx + 2, sc(82), sc(51) + 1, P_CEDAR_DK, 'wood_planks');
  }
  g.box(sc(68), sc(78), sc(44), sc(71) + 1, sc(78) + 1, sc(46) + 1, P_IRON_DK, 'forged_metal');
  g.box(sc(69), sc(79), sc(44), sc(70) + 1, sc(81), sc(46) + 1, P_HEARTH_GLOW, 'emissive_glow');
  g.box(sc(68), sc(82), sc(44), sc(71) + 1, sc(82) + 1, sc(46) + 1, P_IRON_DK, 'forged_metal');
  const cupHalfZ = sc(8); // 13
  for (let dz = 0; dz <= cupHalfZ; dz += 1) {
    const ry = sc(82) + Math.round(((cupHalfZ - dz) / cupHalfZ) * 8);
    g.box(sc(56), ry, roofCZ - dz, sc(83), ry + 2, roofCZ - dz, P_ROOF_DK, 'roof_tile');
    g.box(sc(56), ry, roofCZ + dz, sc(83), ry + 2, roofCZ + dz, P_ROOF_DK, 'roof_tile');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "snowmelt_drinking_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1092,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "snowmelt_drinking_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.0625,
          y: 0.875,
          z: 3.8125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2748,
      }),
      Object.freeze({
        id: "snowmelt_drinking_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.0625,
          y: 1.025,
          z: 3.619,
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
    id: "snowmelt_drinking_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.0625,
      y: 1.125,
      z: 3.8125,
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
  sculptGiantkinCedarLonghall(g);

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.25,9.125,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.3,"hz":3.85,"floorY":0,"ceiling":7.7562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
