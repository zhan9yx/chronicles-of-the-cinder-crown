/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_giantkin_cedar_longhall.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_homeb_giantkin_cedar_longhall` - 雪松原木堂 (Woodland Giant Cedar Longhall).
 *
 * Architectural craft:
 *  1. Ground-flush megalithic granite foundation plinth (`y = 0`, `groundOffsetY = 0`)
 *     with front `+Z` monumental stone stairs, giant firewood chopping stump & stacked
 *     logs, and a front-right dry-cavity snowmelt stone drinking trough (ZERO baked
 *     water_surface voxels; pool & eave snowmelt pour declared in `waterLayout` v2).
 *  2. Towering interlocking red-cedar log walls with protruding notched corner log tails,
 *     four complete mullioned-window facades (`glassPanes`), and a grand `+Z` carved
 *     gable porch with twin iron-bound cedar door leaves (`actuator` + `travel: 'rotate'`).
 *  3. Steep weathered cedar-shingle roof with crossed log-and-antler gable ridge finials,
 *     central raised smoke-vent clerestory over a grand stone hearth (`emissive_glow`),
 *     twin frost-rune courtyard braziers (`emissive_glow` + `emissive_rune`), tribal felt
 *     banners (`clothParts`), and 4 local-space `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_giantkin_cedar_longhall';

const VS = 0.1;
const DIM_X = 140;
const DIM_Y = 94;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..135 (13.2m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 135;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 70.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 70;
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
const P_MOSS_YARD = paint('ashlar', 0x4b6344);
const P_GRANITE_DK = paint('ashlar', 0x43464c);
const P_GRANITE_MID = paint('ashlar', 0x5c6068);
const P_GRANITE_LT = paint('ashlar', 0x7c818a);
const P_CEDAR_RED = paint('timber', 0x946644);
const P_CEDAR_MID = paint('timber', 0x7a5236);
const P_CEDAR_DK = paint('timber', 0x543824);
const P_PLANK_FLOOR = paint('timber', 0x8f6b49);
const P_SHUTTER_PINE = paint('timber', 0x3b543e);
const P_ROOF_CEDAR = paint('tile', 0x4b3c31);
const P_ROOF_DK = paint('tile', 0x382c24);
const P_ANTLER_BONE = paint('ashlar', 0xdcd2be);
const P_IRON_DK = paint('metal', 0x2d3138);
const P_BRONZE = paint('metal', 0xb8893c);
const P_FELT_GREEN = paint('silk', 0x466b43);
const P_FELT_CREAM = paint('silk', 0xdcc9ae);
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
  a: 18,
  b: 121,
  c: 16,
  d: 74,
  mid: CX,
  grade: 6,
  plate: 46,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.0]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.6,
    z: toLocalZ(74),
    widthMeters: 2.2,
    heightMeters: 2.9,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'giantkin_great_banquet_hall',
      name: '雪松巨裔大火塘宴厅',
      story: 1,
      floorY: 0.6,
      ceilingY: 4.6,
      bounds: Object.freeze({ minX: -4.8, maxX: 4.8, minZ: -3.2, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved granite snowmelt trough + eave chute pour, ZERO baked water) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'snowmelt_drinking_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(99), toLocalZ(86)]),
        Object.freeze([toLocalX(122), toLocalZ(86)]),
        Object.freeze([toLocalX(122), toLocalZ(93)]),
        Object.freeze([toLocalX(99), toLocalZ(93)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(6.5),
      rimY: toLocalY(9),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'eave_snowmelt_chute',
      kind: 'pour',
      source: Object.freeze([toLocalX(111), toLocalY(14), toLocalZ(84.5)]),
      receiver: 'snowmelt_drinking_trough',
      landingXZ: Object.freeze([toLocalX(111), toLocalZ(88)]),
      widthM: 0.22,
    }),
  ]),
});

// ---- Glass Panes (6 warm amber mullioned highland windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(23), toLocalZ(74.5)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(104), toLocalY(23), toLocalZ(74.5)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(23), toLocalZ(15.5)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(101), toLocalY(23), toLocalZ(15.5)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(17.5), toLocalY(24), toLocalZ(45)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd27a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(121.5), toLocalY(24), toLocalZ(45)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffd27a, opacity: 0.46 }),
]);

// ---- Cloth Parts (4 heavy highland forest-green & cream felt banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(39), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x466b43, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(86), toLocalY(39), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0x466b43, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(43), toLocalZ(76.5)]), size: Object.freeze([0.7, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc9ae, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(113), toLocalY(43), toLocalZ(76.5)]), size: Object.freeze([0.7, 1.6]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc9ae, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'porch_left_brazier_lamp',
    node: 'porch_left_brazier_lamp',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(58), toLocalY(43), toLocalZ(82)]),
    position: Object.freeze([toLocalX(58), toLocalY(43), toLocalZ(82)]),
    rangeRad: 0.16,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'porch_right_brazier_lamp',
    node: 'porch_right_brazier_lamp',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(81), toLocalY(43), toLocalZ(82)]),
    position: Object.freeze([toLocalX(81), toLocalY(43), toLocalZ(82)]),
    rangeRad: 0.16,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'longhall_left_door',
    node: 'longhall_left_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(59), toLocalY(7), toLocalZ(72)]),
    position: Object.freeze([toLocalX(59), toLocalY(7), toLocalZ(72)]),
    rangeRad: 1.45,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'longhall_right_door',
    node: 'longhall_right_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(80), toLocalY(7), toLocalZ(72)]),
    position: Object.freeze([toLocalX(80), toLocalY(7), toLocalZ(72)]),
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
    makeSocket('sock_longhall_entry', toLocalX(70), toLocalY(6), toLocalZ(82), toLocalX(70), toLocalY(6), toLocalZ(74), toLocalX(70), toLocalY(6), toLocalZ(64), 'longhall_left_door'),
    makeSocket('sock_banquet_bench', toLocalX(44), toLocalY(6), toLocalZ(45), toLocalX(40), toLocalY(6), toLocalZ(45), toLocalX(48), toLocalY(6), toLocalZ(45)),
    makeSocket('sock_snowmelt_trough', toLocalX(92), toLocalY(2), toLocalZ(90), toLocalX(97), toLocalY(2), toLocalZ(90), toLocalX(89), toLocalY(2), toLocalZ(93)),
    makeSocket('sock_central_hearth', toLocalX(70), toLocalY(6), toLocalZ(58), toLocalX(70), toLocalY(6), toLocalZ(54), toLocalX(70), toLocalY(6), toLocalZ(62)),
    makeSocket('sock_right_door_ctrl', toLocalX(76), toLocalY(6), toLocalZ(80), toLocalX(78), toLocalY(6), toLocalZ(74), toLocalX(74), toLocalY(6), toLocalZ(83), 'longhall_right_door'),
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
      at: Object.freeze([toLocalX(70), toLocalY(20), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_longhall_right_leaf',
      kind: 'control',
      socket: 'sock_right_door_ctrl',
      node: 'longhall_right_door',
      at: Object.freeze([toLocalX(78), toLocalY(18), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_banquet_seat',
      kind: 'seat',
      socket: 'sock_banquet_bench',
      at: Object.freeze([toLocalX(38), toLocalY(11), toLocalZ(45)]),
    }),
    Object.freeze({
      id: 'port_snowmelt_water',
      kind: 'water',
      socket: 'sock_snowmelt_trough',
      at: Object.freeze([toLocalX(110), toLocalY(6), toLocalZ(89)]),
    }),
    Object.freeze({
      id: 'port_great_hearth_light',
      kind: 'light',
      socket: 'sock_central_hearth',
      at: Object.freeze([toLocalX(70), toLocalY(14), toLocalZ(45)]),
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

function buildBrazierLampBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  // Iron chain down from beam
  sg.box(2, 6, 2, 3, 9, 3, P_IRON_DK, 'forged_metal');
  // Forged iron basket cap
  sg.box(1, 5, 1, 4, 5, 4, P_IRON_DK, 'forged_metal');
  // Glowing hearth-amber brazier core (2x3x2 >= 2x2x2)
  sg.box(2, 2, 2, 3, 4, 3, P_HEARTH_GLOW, 'emissive_glow');
  // Bronze ring & finial
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function buildCedarDoorLeafBuffers(lodStep, isLeft) {
  const sg = new VoxelCraftGrid(11, 26, 2, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 25, 1, P_CEDAR_DK, 'wood_planks');
  sg.box(1, 2, 0, 9, 23, 1, P_CEDAR_MID, 'wood_planks');
  // Heavy iron strap bands
  sg.box(0, 4, 0, 10, 5, 1, P_IRON_DK, 'forged_metal');
  sg.box(0, 12, 0, 10, 13, 1, P_IRON_DK, 'forged_metal');
  sg.box(0, 20, 0, 10, 21, 1, P_IRON_DK, 'forged_metal');
  // Bronze pull ring near meeting edge
  const ringX = isLeft ? 8 : 1;
  sg.box(ringX, 11, 1, ringX + 1, 13, 1, P_BRONZE, 'forged_metal');
  // Offset so hinge edge sits at local x = 0
  return meshLocalGrid(sg, lodStep, isLeft ? 0.55 : -0.55, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pLampL = [toLocalX(58), toLocalY(43), toLocalZ(82)];
  const pLampR = [toLocalX(81), toLocalY(43), toLocalZ(82)];
  const pDoorL = [toLocalX(59), toLocalY(7), toLocalZ(72)];
  const pDoorR = [toLocalX(80), toLocalY(7), toLocalZ(72)];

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
  const FLOOR_Y = 6;
  const PLATE_Y = 46;

  // 1. Ground-flush Highland Moss-and-Slate Yard & Megalithic Foundation Plinth (y = 0..6)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_MOSS_YARD, 'stone_masonry');
  g.box(12, 2, 12, 127, 5, 82, P_GRANITE_DK, 'stone_masonry');
  g.box(13, FLOOR_Y, 13, 126, FLOOR_Y, 81, P_GRANITE_MID, 'stone_masonry');
  // Warm interior cedar plank floor
  g.box(21, FLOOR_Y, 19, 118, FLOOR_Y, 72, P_PLANK_FLOOR, 'wood_planks');
  // Monumental front +Z stone entrance stairs (x = 54..85, z = 83..94)
  g.box(54, 2, 83, 85, 5, 85, P_GRANITE_MID, 'stone_masonry');
  g.box(54, 2, 86, 85, 4, 88, P_GRANITE_LT, 'stone_masonry');
  g.box(54, 2, 89, 85, 3, 91, P_GRANITE_MID, 'stone_masonry');
  g.box(54, 2, 92, 85, 2, 94, P_GRANITE_LT, 'stone_masonry');

  // 2. Dry-Cavity Granite Snowmelt Drinking Trough & Chute (front-right x = 96..125, z = 83..96, ZERO baked water!)
  g.box(96, 2, 83, 125, 9, 96, P_GRANITE_MID, 'stone_masonry');
  g.clearBox(99, 3, 86, 122, 9, 93);
  // Carved timber-and-stone eaves snowmelt chute pouring into trough (x = 109..113, z = 80..85, y = 2..16)
  g.box(109, 2, 80, 113, 15, 84, P_GRANITE_DK, 'stone_masonry');
  g.box(110, 14, 83, 112, 15, 86, P_CEDAR_DK, 'wood_planks');

  // Front-left Giant Chopping Stump, Embedded Axe & Stacked Cedar Firewood
  g.box(16, 2, 86, 24, 9, 94, P_CEDAR_MID, 'wood_planks');
  g.box(17, 10, 87, 23, 10, 93, P_CEDAR_RED, 'wood_planks');
  g.box(19, 11, 89, 21, 13, 90, P_IRON_DK, 'forged_metal');
  g.box(21, 12, 89, 25, 13, 90, P_CEDAR_DK, 'wood_planks');
  // Firewood stack
  for (let ly = 2; ly <= 7; ly += 2) {
    g.box(28, ly, 87, 42, ly + 1, 92, (ly % 4 === 0) ? P_CEDAR_DK : P_CEDAR_RED, 'wood_planks');
  }

  // Twin Frost-Rune Courtyard Braziers flanking front stairs (x = 46..51 and x = 88..93, z = 87..92)
  for (const bx of [46, 88]) {
    g.box(bx, 2, 87, bx + 5, 11, 92, P_GRANITE_DK, 'stone_masonry');
    // Glowing frost-blue rune band on front pedestal face (emissive_rune 2x2x2)
    g.box(bx + 2, 6, 91, bx + 3, 7, 92, P_FROST_RUNE, 'emissive_rune');
    // Iron fire bowl & glowing hearth embers (emissive_glow 2x2x2)
    g.box(bx, 12, 87, bx + 5, 13, 92, P_IRON_DK, 'forged_metal');
    g.box(bx + 2, 13, 89, bx + 3, 15, 90, P_HEARTH_GLOW, 'emissive_glow');
  }

  // 3. Interlocking Red-Cedar Log Longhall Walls with Protruding Corner Log Tails (x = 18..121, z = 16..74, y = 7..46)
  for (let y = 7; y <= PLATE_Y; y += 3) {
    const y1 = Math.min(y + 2, PLATE_Y);
    const col = ((y - 7) % 6 === 0) ? P_CEDAR_RED : P_CEDAR_MID;
    // Front (+Z) & Back (-Z) log courses extending 4 voxels past corners as notched tails (x = 14..125)
    g.box(14, y, 71, 125, y1, 74, col, 'wood_planks');
    g.box(14, y, 16, 125, y1, 19, col, 'wood_planks');
    // West (-X) & East (+X) log courses offset vertically by 1 voxel & extending 4 voxels past corners (z = 12..78)
    const colSide = ((y - 7) % 6 === 0) ? P_CEDAR_MID : P_CEDAR_DK;
    g.box(18, y, 12, 21, y1, 78, colSide, 'wood_planks');
    g.box(118, y, 12, 121, y1, 78, colSide, 'wood_planks');
  }
  // Ensure clean walkable interior hall
  g.clearBox(22, 7, 20, 117, 45, 70);

  // Towering Main Doorway on Front +Z (clear opening x = 59..80, y = 7..35, z = 71..74)
  g.clearBox(59, 7, 71, 80, 35, 74);
  g.box(57, 7, 71, 58, 36, 75, P_CEDAR_DK, 'wood_planks');
  g.box(81, 7, 71, 82, 36, 75, P_CEDAR_DK, 'wood_planks');
  g.box(57, 36, 71, 82, 38, 75, P_CEDAR_DK, 'wood_planks');

  // Deep-set Mullioned Windows with Pine-Green Shutters on all 4 facades
  for (const [wx0, wx1] of [[28, 42], [97, 111]]) {
    // Front +Z
    g.clearBox(wx0, 17, 71, wx1, 29, 74);
    g.box(wx0 - 4, 17, 74, wx0 - 1, 29, 75, P_SHUTTER_PINE, 'wood_planks');
    g.box(wx1 + 1, 17, 74, wx1 + 4, 29, 75, P_SHUTTER_PINE, 'wood_planks');
    const mx = Math.floor((wx0 + wx1) / 2);
    g.box(mx, 17, 72, mx, 29, 72, P_CEDAR_DK, 'wood_planks');
    g.box(wx0, 23, 72, wx1, 23, 72, P_CEDAR_DK, 'wood_planks');
    // Back -Z
    g.clearBox(wx0 + 2, 17, 16, wx1 + 2, 29, 19);
    g.box(mx + 2, 17, 17, mx + 2, 29, 17, P_CEDAR_DK, 'wood_planks');
    g.box(wx0 + 2, 23, 17, wx1 + 2, 23, 17, P_CEDAR_DK, 'wood_planks');
  }
  // West & East Side Windows
  for (const sideX of [18, 118]) {
    g.clearBox(sideX, 18, 37, sideX + 3, 30, 53);
    g.box(sideX + 1, 18, 45, sideX + 2, 30, 45, P_CEDAR_DK, 'wood_planks');
    g.box(sideX + 1, 24, 37, sideX + 2, 24, 53, P_CEDAR_DK, 'wood_planks');
  }

  // 4. Interior Grand Central Stone Hearth & Massive Cedar Banquet Tables
  // Central Great Hearth pit (x = 58..81, z = 38..52, y = 7..13)
  g.box(58, 7, 38, 81, 12, 52, P_GRANITE_DK, 'stone_masonry');
  g.clearBox(62, 9, 41, 77, 12, 49);
  // Glowing central hearth firebed (emissive_glow 6x2x4 >= 2x2x2)
  g.box(67, 9, 43, 72, 10, 47, P_HEARTH_GLOW, 'emissive_glow');
  // Iron hearth cauldron arch over firebed
  g.box(63, 8, 45, 64, 20, 45, P_IRON_DK, 'forged_metal');
  g.box(75, 8, 45, 76, 20, 45, P_IRON_DK, 'forged_metal');
  g.box(63, 20, 45, 76, 21, 45, P_IRON_DK, 'forged_metal');

  // West & East Cedar Banquet Tables & Log Benches
  for (const tx0 of [29, 97]) {
    g.box(tx0, 12, 32, tx0 + 12, 13, 58, P_CEDAR_RED, 'wood_planks');
    g.box(tx0 + 2, 7, 35, tx0 + 10, 11, 38, P_CEDAR_DK, 'wood_planks');
    g.box(tx0 + 2, 7, 52, tx0 + 10, 11, 55, P_CEDAR_DK, 'wood_planks');
    // Bench facing hearth
    const bx = tx0 < 70 ? tx0 + 14 : tx0 - 5;
    g.box(bx, 10, 34, bx + 3, 10, 56, P_CEDAR_MID, 'wood_planks');
    g.box(bx + 1, 7, 36, bx + 2, 9, 38, P_CEDAR_DK, 'wood_planks');
    g.box(bx + 1, 7, 52, bx + 2, 9, 54, P_CEDAR_DK, 'wood_planks');
  }

  // 5. Grand Front +Z Carved Gable Porch (x = 50..89, z = 74..85, y = 7..68)
  for (const px of [52, 84]) {
    g.box(px, 7, 81, px + 3, 45, 84, P_CEDAR_DK, 'wood_planks');
    g.box(px - 1, 7, 80, px + 4, 10, 85, P_GRANITE_LT, 'stone_masonry');
    // Diagonal timber knee braces
    drawLine6Connected(g, px + 1, 36, 81, px + 1, 44, 74, P_CEDAR_MID, 'wood_planks', 2);
  }
  // Porch header beam
  g.box(50, 43, 81, 89, 46, 84, P_CEDAR_DK, 'wood_planks');

  // 6. Steep Weathered Cedar-Shingle Gable Roof (x = 12..127, z = 10..80, y = 46..76)
  const halfZ = 35; // z = 10..80 centered at z = 45
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const ry = PLATE_Y + Math.round(((halfZ - dz) / halfZ) * 30);
    const zN = 45 - dz;
    const zS = 45 + dz;
    const tileCol = (dz % 2 === 0) ? P_ROOF_CEDAR : P_ROOF_DK;
    g.box(12, ry, zN, 127, ry + 1, zN, tileCol, 'roof_tile');
    g.box(12, ry, zS, 127, ry + 1, zS, tileCol, 'roof_tile');
    // Heavy gable bargeboards at West & East
    g.box(12, ry, zN, 13, ry + 1, zN, P_CEDAR_DK, 'wood_planks');
    g.box(12, ry, zS, 13, ry + 1, zS, P_CEDAR_DK, 'wood_planks');
    g.box(126, ry, zN, 127, ry + 1, zN, P_CEDAR_DK, 'wood_planks');
    g.box(126, ry, zS, 127, ry + 1, zS, P_CEDAR_DK, 'wood_planks');
    // Solid cedar log gable infill at West (x = 18..20) & East (x = 119..121)
    if (dz < halfZ - 4 && ry > PLATE_Y + 1) {
      g.box(18, PLATE_Y + 1, zN, 20, ry - 1, zN, P_CEDAR_MID, 'wood_planks');
      g.box(18, PLATE_Y + 1, zS, 20, ry - 1, zS, P_CEDAR_MID, 'wood_planks');
      g.box(119, PLATE_Y + 1, zN, 121, ry - 1, zN, P_CEDAR_MID, 'wood_planks');
      g.box(119, PLATE_Y + 1, zS, 121, ry - 1, zS, P_CEDAR_MID, 'wood_planks');
    }
  }
  // Heavy ridge log spine & protruding purlin beamheads on West & East gables
  g.box(10, 76, 44, 129, 78, 46, P_CEDAR_DK, 'wood_planks');
  for (const [pz, py] of [[24, 58], [66, 58], [34, 67], [56, 67]]) {
    g.box(10, py, pz, 17, py + 2, pz + 2, P_CEDAR_RED, 'wood_planks');
    g.box(122, py, pz, 129, py + 2, pz + 2, P_CEDAR_RED, 'wood_planks');
  }

  // Iconic Crossed Cedar-Log & Bleached-Antler Gable Finials at West & East peaks (y = 76..89)
  for (const fx of [13, 126]) {
    drawLine6Connected(g, fx, 75, 43, fx, 87, 51, P_CEDAR_DK, 'wood_planks', 2);
    drawLine6Connected(g, fx, 75, 47, fx, 87, 39, P_CEDAR_DK, 'wood_planks', 2);
    drawLine6Connected(g, fx, 84, 50, fx, 90, 54, P_ANTLER_BONE, 'stone_masonry', 1);
    drawLine6Connected(g, fx, 84, 40, fx, 90, 36, P_ANTLER_BONE, 'stone_masonry', 1);
  }

  // Front +Z Carved Porch Gable Roof & Frost-Rune Medallion (x = 48..91, z = 64..86, y = 46..68)
  for (let dx = 0; dx <= 21; dx += 1) {
    const ry = 46 + Math.round(((21 - dx) / 21) * 20);
    const xL = 69 - dx;
    const xR = 70 + dx;
    g.box(xL, ry, 62, xL, ry + 1, 86, P_ROOF_CEDAR, 'roof_tile');
    g.box(xR, ry, 62, xR, ry + 1, 86, P_ROOF_CEDAR, 'roof_tile');
    g.box(xL, ry, 85, xL, ry + 1, 86, P_CEDAR_DK, 'wood_planks');
    g.box(xR, ry, 85, xR, ry + 1, 86, P_CEDAR_DK, 'wood_planks');
    if (dx < 18 && ry > 47) {
      g.box(xL, 47, 82, xL, ry - 1, 83, P_CEDAR_RED, 'wood_planks');
      g.box(xR, 47, 82, xR, ry - 1, 83, P_CEDAR_RED, 'wood_planks');
    }
  }
  // Crossed antler finials on front porch gable peak + glowing frost-blue rune crest (emissive_rune 2x2x2)
  drawLine6Connected(g, 68, 65, 85, 62, 74, 86, P_ANTLER_BONE, 'stone_masonry', 2);
  drawLine6Connected(g, 71, 65, 85, 77, 74, 86, P_ANTLER_BONE, 'stone_masonry', 2);
  g.box(68, 53, 83, 71, 56, 84, P_IRON_DK, 'forged_metal');
  g.box(69, 54, 83, 70, 55, 84, P_FROST_RUNE, 'emissive_rune');

  // 7. Central Raised Smoke-Vent Clerestory Cupola over Great Hearth (x = 58..81, z = 39..51, y = 72..86)
  g.box(58, 72, 39, 81, 77, 51, P_CEDAR_DK, 'wood_planks');
  for (const cx of [58, 69, 80]) {
    g.box(cx, 78, 39, cx + 1, 82, 40, P_CEDAR_DK, 'wood_planks');
    g.box(cx, 78, 50, cx + 1, 82, 51, P_CEDAR_DK, 'wood_planks');
  }
  // Warm hearth-glow core inside smoke-vent cupola (emissive_glow 2x2x2, connected to floor & roof)
  g.box(68, 78, 44, 71, 78, 46, P_IRON_DK, 'forged_metal');
  g.box(69, 79, 44, 70, 81, 46, P_HEARTH_GLOW, 'emissive_glow');
  g.box(68, 82, 44, 71, 82, 46, P_IRON_DK, 'forged_metal');
  // Clerestory pitched mini-roof
  for (let dz = 0; dz <= 8; dz += 1) {
    const ry = 82 + Math.round(((8 - dz) / 8) * 5);
    g.box(56, ry, 45 - dz, 83, ry + 1, 45 - dz, P_ROOF_DK, 'roof_tile');
    g.box(56, ry, 45 + dz, 83, ry + 1, 45 + dz, P_ROOF_DK, 'roof_tile');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptGiantkinCedarLonghall(g);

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
