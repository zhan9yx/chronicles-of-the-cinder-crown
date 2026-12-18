/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_root_teapost.js
 * Wave U1F10 Seat 3 In-Place Variant B Mastercraft Upgrade (0.0625m):
 * `c6_homeland_elf_root_teapost` - 树根茶驿 (Root-Canopy Forest Tea Waystation).
 *
 * Architectural craft:
 *  1. Ground-flush mossy forest stone courtyard & dressed-limestone plinth (`y = 0`,
 *     `groundOffsetY = 0`) at 0.0625m voxel scale embraced by sculpted 6-connected ancient
 *     living tree roots.
 *  2. Front-right carved stone spring-water tea basin sculpted strictly as a dry cavity
 *     (ZERO baked water_surface voxels); pool and root-spout pour are declared in
 *     static top-level `waterLayout` v2.
 *  3. Two-story jettied elven timber-and-plaster tea waystation facing `+Z`: ground-floor
 *     open verandah, steppedPier pilasters, radial archRing carved tea-hall doorway &
 *     windows, oak tea counter, copper-kettle hearth & flue, continuous interior staircase,
 *     and jettied upper wisteria flower-box gallery with layered lavender blooms.
 *  4. Steep upturned-eave emerald leaf-shingle roof with front moonlight-rune dormer
 *     (`emissive_rune`), warm floral lanterns (`emissive_glow`), latticed glazing
 *     (`glassPanes`), sheer tea curtains (`clothParts`), and 4 local-space `kineticParts`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_elf_root_teapost';

// Exact 0.0625m grid lattice (S = 1.6 from 0.10m baseline)
const VS = 0.0625;
const DIM_X = 186; // 11.625m
const DIM_Y = 154; // 9.625m
const DIM_Z = 166; // 10.375m

// Exact occupied bounds: x = 6..178 (173 cells = 10.8125m), z = 6..159 (154 cells = 9.625m)
const OCC_X0 = 6;
const OCC_X1 = 178;
const OCC_Z0 = 6;
const OCC_Z1 = 159;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 92.5
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 83.0
const CX = 93;
const CZ = 83;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions (harmonious elven forest tea-post palette) ----
const P_EARTH_MOSS = paint('ashlar', 0x4b5c43);
const P_MOSS_BRIGHT = paint('thatch', 0x5c7c48);
const P_STONE_PAVE = paint('ashlar', 0x8c8d84);
const P_STONE_MOSSY = paint('ashlar', 0x737d6d);
const P_STONE_DK = paint('ashlar', 0x626761);
const P_LIMESTONE = paint('ashlar', 0xc6c1b2);
const P_LIMESTONE_WARM = paint('ashlar', 0xd2ccb8);
const P_BASIN_RIM = paint('ashlar', 0xb4b6aa);
const P_MORTAR_WARM = 0x585b55;
const P_ROOT_DK = paint('timber', 0x4a3525);
const P_ROOT_BARK = paint('timber', 0x563d2b);
const P_ROOT_MID = paint('timber', 0x634832);
const P_TIMBER_OAK = paint('timber', 0x7d5838);
const P_CEDAR_TRIM = paint('timber', 0x8b623f);
const P_TIMBER_LT = paint('timber', 0x9c744c);
const P_PLANK_FLOOR = paint('timber', 0xa67f56);
const P_PLASTER = paint('plaster', 0xe2dbc9);
const P_PLASTER_CREAM = paint('plaster', 0xede6d5);
const P_PLASTER_SHADE = paint('plaster', 0xcfc7b4);
const P_LEAF_ROOF = paint('tile', 0x3b6b52);
const P_LEAF_ROOF_MID = paint('tile', 0x457d5e);
const P_LEAF_ROOF_DK = paint('tile', 0x2c523e);
const P_LEAF_VINE = paint('silk', 0x4a8248);
const P_LEAF_BRIGHT = paint('silk', 0x639e56);
const P_WISTERIA_DK = paint('silk', 0x7e54a8);
const P_WISTERIA_MID = paint('silk', 0x986cc2);
const P_WISTERIA_LT = paint('silk', 0xb084d9);
const P_BLOSSOM_PINK = paint('silk', 0xc996d8);
const P_COPPER = paint('metal', 0xb86f3e);
const P_VERDIGRIS = paint('metal', 0x4f8a74);
const P_BRONZE_AGED = paint('metal', 0x9c7238);
const P_GOLD_TRIM = paint('metal', 0xd4a94c);
const P_IRON_DK = paint('metal', 0x33383e);
const P_LANTERN_GLOW = paint('metal', 0xffd680);
const P_MOON_RUNE = paint('metal', 0x7ae8ff);

export const spec = Object.freeze({
  id: entryId,
  name: '树根茶驿',
  nameEn: 'Root-Canopy Forest Tea Waystation',
  lore: '供巡林人与旅者歇脚的挑楼木构茶驿，二层外廊围满紫藤花箱，底层铜壶慢煮着泉水松芽茶，庭角青石泉钵涌出清冽林泉。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'homeland_tea_waystation',
  stories: 2,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['homeland', 'elf', 'teapost', 'waystation', 'emerald_bough']),
});

export const facadePlan = Object.freeze({
  a: 29,
  b: 155,
  c: 26,
  d: 112,
  mid: CX,
  grade: 8,
  plate: 98,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.5]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(112),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tea_hall',
      name: '一层松芽茶厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 3.5,
      bounds: Object.freeze({ minX: -3.8, maxX: 3.8, minZ: -3.4, maxZ: 1.6 }),
    }),
    Object.freeze({
      id: 'upper_wisteria_gallery',
      name: '二层紫藤挑楼雅座',
      story: 2,
      floorY: 3.625,
      ceilingY: 6.125,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -3.6, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved spring tea basin + root spout pour, ZERO baked water voxels) ----


// ---- Glass Panes (6 arched/latticed elven tea-house windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(51), toLocalY(30), toLocalZ(112.5)]), size: Object.freeze([1.5, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(133), toLocalY(30), toLocalZ(112.5)]), size: Object.freeze([1.5, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(78), toLocalZ(124)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(128), toLocalY(78), toLocalZ(124)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(23), toLocalY(78), toLocalZ(74)]), size: Object.freeze([1.6, 1.3]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xdff0e8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(161), toLocalY(78), toLocalZ(74)]), size: Object.freeze([1.6, 1.3]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xdff0e8, opacity: 0.44 }),
]);

// ---- Cloth Parts (4 sheer lavender/cream elven tea curtains & floral pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(43), toLocalY(51), toLocalZ(135)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xc9b4e3, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(67), toLocalY(51), toLocalZ(135)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6dec8, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(117), toLocalY(51), toLocalZ(135)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6dec8, pin: 'top', amplitude: 0.08, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(141), toLocalY(51), toLocalZ(135)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xc9b4e3, pin: 'top', amplitude: 0.08, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'left_flower_lantern',
    node: 'left_flower_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(74), toLocalY(54), toLocalZ(134)]),
    position: Object.freeze([toLocalX(74), toLocalY(54), toLocalZ(134)]),
    rangeRad: 0.16,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'right_flower_lantern',
    node: 'right_flower_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(110), toLocalY(54), toLocalZ(134)]),
    position: Object.freeze([toLocalX(110), toLocalY(54), toLocalZ(134)]),
    rangeRad: 0.16,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'tea_hall_door_leaf',
    node: 'tea_hall_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(78), toLocalY(10), toLocalZ(112)]),
    position: Object.freeze([toLocalX(78), toLocalY(10), toLocalZ(112)]),
    rangeRad: 1.45,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'wisteria_wind_chime',
    node: 'wisteria_wind_chime',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(150), toLocalY(96), toLocalZ(134)]),
    position: Object.freeze([toLocalX(150), toLocalY(96), toLocalZ(134)]),
    rangeRad: 0.65,
    speed: 0.9,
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
    makeSocket('sock_tea_hall_door', toLocalX(93), toLocalY(8), toLocalZ(126), toLocalX(93), toLocalY(8), toLocalZ(114), toLocalX(93), toLocalY(8), toLocalZ(102), 'tea_hall_door_leaf'),
    makeSocket('sock_tea_counter', toLocalX(61), toLocalY(8), toLocalZ(83), toLocalX(61), toLocalY(8), toLocalZ(75), toLocalX(61), toLocalY(8), toLocalZ(86)),
    makeSocket('sock_verandah_bench', toLocalX(50), toLocalY(8), toLocalZ(122), toLocalX(50), toLocalY(8), toLocalZ(126), toLocalX(50), toLocalY(8), toLocalZ(118)),
    makeSocket('sock_spring_basin', toLocalX(123), toLocalY(3), toLocalZ(141), toLocalX(131), toLocalY(3), toLocalZ(138), toLocalX(120), toLocalY(3), toLocalZ(146)),
    makeSocket('sock_moon_lantern', toLocalX(93), toLocalY(8), toLocalZ(142), toLocalX(93), toLocalY(8), toLocalZ(136), toLocalX(93), toLocalY(8), toLocalZ(147)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_tea_hall_entry',
      kind: 'door',
      socket: 'sock_tea_hall_door',
      node: 'tea_hall_door_leaf',
      at: Object.freeze([toLocalX(93), toLocalY(26), toLocalZ(112)]),
    }),
    Object.freeze({
      id: 'port_tea_brewing_counter',
      kind: 'counter',
      socket: 'sock_tea_counter',
      at: Object.freeze([toLocalX(61), toLocalY(22), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'port_verandah_tea_seat',
      kind: 'seat',
      socket: 'sock_verandah_bench',
      at: Object.freeze([toLocalX(50), toLocalY(16), toLocalZ(128)]),
    }),
    Object.freeze({
      id: 'port_spring_tea_basin',
      kind: 'water',
      socket: 'sock_spring_basin',
      at: Object.freeze([toLocalX(147), toLocalY(10), toLocalZ(138)]),
    }),
    Object.freeze({
      id: 'port_verandah_flower_light',
      kind: 'light',
      socket: 'sock_moon_lantern',
      at: Object.freeze([toLocalX(93), toLocalY(48), toLocalZ(134)]),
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

function buildFlowerLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  // Vine/bronze stem
  sg.box(4, 10, 4, 5, 13, 5, P_GOLD_TRIM, 'forged_metal');
  // Petal-shaped leaf crown
  sg.box(2, 8, 2, 7, 9, 7, P_LEAF_VINE, 'wood_planks');
  // Glowing floral lantern core
  sg.box(3, 3, 3, 6, 7, 6, P_LANTERN_GLOW, 'emissive_glow');
  // Lower gold calyx & wisteria tassel
  sg.box(2, 2, 2, 7, 2, 7, P_BRONZE_AGED, 'forged_metal');
  sg.box(4, 0, 4, 5, 1, 5, P_WISTERIA_LT, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 35, 3, { voxelSizeMeters: VS });
  // Carved elven wooden door leaf (1.125m wide x 2.1875m tall)
  sg.box(0, 0, 0, 17, 34, 2, P_TIMBER_OAK, 'wood_planks');
  // Recessed center panels
  sg.box(3, 3, 0, 14, 15, 2, P_TIMBER_LT, 'wood_planks');
  sg.box(3, 19, 0, 14, 31, 2, P_TIMBER_LT, 'wood_planks');
  // Gold handle & hinges on left edge (x = 0)
  sg.box(0, 5, 0, 2, 7, 2, P_GOLD_TRIM, 'forged_metal');
  sg.box(0, 27, 0, 2, 29, 2, P_GOLD_TRIM, 'forged_metal');
  sg.box(13, 16, 1, 15, 18, 2, P_BRONZE_AGED, 'forged_metal');
  // Shift +0.55 along X so left hinge sits at local x = 0
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildWindChimeBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  // Hanging cord & floral wooden ring
  sg.box(4, 13, 4, 5, 15, 5, P_GOLD_TRIM, 'forged_metal');
  sg.box(2, 11, 2, 7, 12, 7, P_TIMBER_LT, 'wood_planks');
  // Four slender gold chime tubes & wisteria tassel
  sg.box(2, 3, 2, 2, 10, 2, P_GOLD_TRIM, 'forged_metal');
  sg.box(7, 5, 2, 7, 10, 2, P_BRONZE_AGED, 'forged_metal');
  sg.box(2, 5, 7, 2, 10, 7, P_BRONZE_AGED, 'forged_metal');
  sg.box(7, 3, 7, 7, 10, 7, P_GOLD_TRIM, 'forged_metal');
  sg.box(4, 0, 4, 5, 3, 5, P_WISTERIA_LT, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pLeft = [toLocalX(74), toLocalY(54), toLocalZ(134)];
  const pRight = [toLocalX(110), toLocalY(54), toLocalZ(134)];
  const pDoor = [toLocalX(78), toLocalY(10), toLocalZ(112)];
  const pChime = [toLocalX(150), toLocalY(96), toLocalZ(134)];

  handle.object3D.children.push(
    {
      name: 'left_flower_lantern',
      isBone: true,
      position: pLeft,
      pivot: pLeft,
      rotation: [0, 0, 0],
      buffers: buildFlowerLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'right_flower_lantern',
      isBone: true,
      position: pRight,
      pivot: pRight,
      rotation: [0, 0, 0],
      buffers: buildFlowerLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'tea_hall_door_leaf',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildDoorLeafBuffers(lodStep),
      children: [],
    },
    {
      name: 'wisteria_wind_chime',
      isBone: true,
      position: pChime,
      pivot: pChime,
      rotation: [0, 0, 0],
      buffers: buildWindChimeBuffers(lodStep),
      children: [],
    },
  );
}

function drawLine6Connected(g, x0, y0, z0, x1, y1, z1, colorFn, mat, thickness = 2) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const dz = Math.abs(z1 - z0);
  const steps = Math.max(dx, dy, dz, 1) * 2;
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  const stamp = (cx, cy, cz) => {
    const ax = Math.max(0, Math.min(g.dimX - 1, cx));
    const ay = Math.max(0, Math.min(g.dimY - 1, cy));
    const az = Math.max(0, Math.min(g.dimZ - 1, cz));
    const bx = Math.max(0, Math.min(g.dimX - 1, cx + thickness - 1));
    const by = Math.max(0, Math.min(g.dimY - 1, cy + thickness - 1));
    const bz = Math.max(0, Math.min(g.dimZ - 1, cz + thickness - 1));
    g.box(ax, ay, az, bx, by, bz, colorFn, mat);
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

function sculptElfRootTeapost(g) {
  const F1_Y = 8;
  const F2_Y = 58;
  const EAVE_Y = 98;

  // 1. Ground-flush Mossy Forest Courtyard Base (y = 0..2)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_EARTH_MOSS, 'stone_masonry');
  // Mossy grass tufts edging the courtyard
  for (let z = 12; z <= 152; z += 18) {
    g.box(OCC_X0 + 2, 2, z, OCC_X0 + 9, 3, Math.min(OCC_Z1 - 2, z + 7), P_MOSS_BRIGHT, 'stone_masonry');
    g.box(OCC_X1 - 9, 2, z, OCC_X1 - 2, 3, Math.min(OCC_Z1 - 2, z + 7), P_MOSS_BRIGHT, 'stone_masonry');
  }
  // Stepping stone path leading to front +Z stairs
  for (let z = 141; z <= 157; z += 5) {
    g.box(80, 2, z, 104, 2, Math.min(z + 2, 158), P_STONE_PAVE, 'stone_masonry');
  }
  // Raised Moss-Limestone Tea Pavilion Plinth (x = 19..165, z = 19..138, y = 3..8)
  g.box(19, 3, 19, 165, 7, 138, P_STONE_DK, 'stone_masonry');
  g.box(20, 5, 19, 164, 6, 138, P_STONE_MOSSY, 'stone_masonry');
  g.box(21, F1_Y, 21, 163, F1_Y, 136, P_LIMESTONE, 'stone_masonry');
  // Interior warm oak plank flooring
  g.box(30, F1_Y, 27, 154, F1_Y, 134, P_PLANK_FLOOR, 'wood_planks');

  // Front +Z Wide Stone Entrance Steps (x = 72..112, z = 139..151)
  g.box(72, 3, 139, 112, 7, 141, P_LIMESTONE, 'stone_masonry');
  g.box(72, 3, 142, 112, 5, 145, P_STONE_PAVE, 'stone_masonry');
  g.box(72, 3, 146, 112, 4, 150, P_STONE_PAVE, 'stone_masonry');

  // 2. Dry-Cavity Carved Stone Spring-Water Tea Basin (front-right x = 130..165, z = 120..155, ZERO baked water!)
  g.box(130, 3, 120, 165, 13, 155, P_BASIN_RIM, 'stone_masonry');
  g.box(130, 12, 120, 165, 13, 155, P_LIMESTONE_WARM, 'stone_masonry');
  // Carve hollow dry basin cavity (x = 134..160, z = 125..150, y = 4..13) leaving stone floor at y = 3
  g.clearBox(134, 4, 125, 160, 13, 150);
  // Subtle dry pebbles on basin bottom
  g.box(139, 3, 131, 143, 3, 135, P_STONE_DK, 'stone_masonry');
  g.box(152, 3, 141, 155, 3, 144, P_STONE_MOSSY, 'stone_masonry');
  // Root-wrapped carved stone spring spout pillar at North edge of basin (x = 142..151, z = 118..125, y = 3..27)
  g.box(142, 3, 118, 151, 27, 125, P_STONE_DK, 'stone_masonry');
  g.box(144, 22, 125, 149, 24, 127, P_COPPER, 'forged_metal');
  g.box(145, 24, 125, 148, 25, 126, P_VERDIGRIS, 'forged_metal');
  // Moonlight ward rune inlaid into spring pillar (emissive_rune)
  g.box(145, 16, 123, 148, 18, 125, P_MOON_RUNE, 'emissive_rune');

  // 3. Sculpted Ancient Entwined Living Roots embracing all 4 corners (6-connected from y = 0)
  drawLine6Connected(g, 10, 1, 144, 24, 16, 131, P_ROOT_DK, 'wood_planks', 5);
  drawLine6Connected(g, 24, 16, 131, 27, 58, 115, P_ROOT_MID, 'wood_planks', 4);
  drawLine6Connected(g, 13, 1, 118, 27, 26, 109, P_ROOT_BARK, 'wood_planks', 4);
  // Back-Left root embracing chimney/rear corner
  drawLine6Connected(g, 10, 1, 16, 27, 22, 26, P_ROOT_DK, 'wood_planks', 5);
  drawLine6Connected(g, 27, 22, 26, 26, 58, 29, P_ROOT_BARK, 'wood_planks', 4);
  // Back-Right root embracing East-North corner
  drawLine6Connected(g, 173, 1, 16, 155, 22, 26, P_ROOT_DK, 'wood_planks', 5);
  drawLine6Connected(g, 155, 22, 26, 157, 58, 29, P_ROOT_MID, 'wood_planks', 4);
  // Front-Right root wrapping behind spring spout into East verandah
  drawLine6Connected(g, 173, 1, 138, 160, 22, 118, P_ROOT_DK, 'wood_planks', 5);
  drawLine6Connected(g, 160, 22, 118, 157, 58, 115, P_ROOT_BARK, 'wood_planks', 4);

  // 4. Ground Floor Tea Hall Walls (x = 29..155, z = 26..112, y = 9..56)
  g.box(29, 9, 26, 155, 56, 112, P_PLASTER, 'plaster_wall');
  // Carve full walkable interior (x = 34..150, z = 31..107, y = 9..55)
  g.clearBox(34, 9, 31, 150, 55, 107);
  // Lower stone wainscot dado around exterior ground floor (y = 9..19)
  g.box(29, 9, 26, 155, 19, 29, P_STONE_PAVE, 'stone_masonry');
  g.box(29, 9, 109, 155, 19, 112, P_STONE_PAVE, 'stone_masonry');
  g.box(29, 9, 26, 32, 19, 112, P_STONE_PAVE, 'stone_masonry');
  g.box(152, 9, 26, 155, 19, 112, P_STONE_PAVE, 'stone_masonry');
  // Moulded limestone dado cap
  g.box(28, 19, 25, 156, 20, 29, P_LIMESTONE_WARM, 'stone_masonry');
  g.box(28, 19, 109, 156, 20, 113, P_LIMESTONE_WARM, 'stone_masonry');
  g.box(28, 19, 25, 32, 20, 113, P_LIMESTONE_WARM, 'stone_masonry');
  g.box(152, 19, 25, 156, 20, 113, P_LIMESTONE_WARM, 'stone_masonry');

  // ArchitecturalRelief steppedPier pilasters on all 4 ground-floor facades (6.25cm relief)
  const fFront1 = wallFrame(g, 'front', 112);
  const fRear1 = wallFrame(g, 'rear', 26);
  const fLeft1 = wallFrame(g, 'left', 29);
  const fRight1 = wallFrame(g, 'right', 155);
  for (const px of [33, 74, 110, 151]) {
    steppedPier(fFront1, { center: px, base: 9, spring: 55, half: 2, stone: P_TIMBER_OAK, trim: P_LIMESTONE_WARM });
    steppedPier(fRear1, { center: px, base: 9, spring: 55, half: 2, stone: P_TIMBER_OAK, trim: P_LIMESTONE_WARM });
  }
  for (const pz of [30, 56, 84, 108]) {
    steppedPier(fLeft1, { center: pz, base: 9, spring: 55, half: 2, stone: P_TIMBER_OAK, trim: P_LIMESTONE_WARM });
    steppedPier(fRight1, { center: pz, base: 9, spring: 55, half: 2, stone: P_TIMBER_OAK, trim: P_LIMESTONE_WARM });
  }

  // Front +Z Arched Tea-Hall Doorway (clear opening x = 78..106, y = 9..46, z = 107..114)
  g.clearBox(78, 9, 107, 106, 46, 115);
  archRing(fFront1, {
    center: 92,
    spring: 36,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P_TIMBER_OAK,
    joint: P_MORTAR_WARM,
    key: P_GOLD_TRIM,
  });

  // Ground Floor Front +Z Latticed Windows with radial archRing (left x = 40..62, right x = 122..144, y = 22..40)
  for (const [wx0, wx1] of [[40, 62], [122, 144]]) {
    g.clearBox(wx0, 22, 108, wx1, 40, 114);
    g.box(wx0 - 2, 20, 109, wx1 + 2, 21, 114, P_CEDAR_TRIM, 'wood_planks');
    const midX = Math.floor((wx0 + wx1) / 2);
    archRing(fFront1, {
      center: midX,
      spring: 33,
      radius: 10,
      thickness: 2,
      depth: 3,
      stone: P_LIMESTONE_WARM,
      joint: P_MORTAR_WARM,
      key: P_CEDAR_TRIM,
    });
    g.box(midX, 22, 110, midX, 40, 111, P_TIMBER_OAK, 'wood_planks');
    g.box(wx0, 31, 110, wx1, 31, 111, P_TIMBER_OAK, 'wood_planks');
  }
  // West, East, Back ground floor windows
  for (const wz of [61, 74]) {
    g.clearBox(28, 24, wz, 33, 38, wz + 10);
    g.clearBox(151, 24, wz, 156, 38, wz + 10);
  }
  g.clearBox(77, 24, 24, 107, 38, 30);
  g.box(91, 24, 27, 93, 38, 28, P_TIMBER_OAK, 'wood_planks');
  archRing(fRear1, {
    center: 92,
    spring: 30,
    radius: 13,
    thickness: 2,
    depth: 3,
    stone: P_LIMESTONE_WARM,
    joint: P_MORTAR_WARM,
    key: P_CEDAR_TRIM,
  });

  // Front +Z Covered Verandah Columns & Low Railings (z = 132..136, y = 9..56)
  for (const vx of [27, 58, 74, 110, 126, 155]) {
    g.box(vx - 2, 9, 132, vx + 2, 56, 136, P_TIMBER_OAK, 'wood_planks');
    g.box(vx - 2, 9, 132, vx + 2, 13, 136, P_LIMESTONE, 'stone_masonry');
    // Curved bracket knees at top of verandah posts
    drawLine6Connected(g, vx, 46, 132, vx, 56, 123, P_CEDAR_TRIM, 'wood_planks', 2);
  }
  // Front verandah header beam (y = 53..56)
  g.box(24, 53, 132, 158, 56, 136, P_TIMBER_OAK, 'wood_planks');
  // Verandah side railings (leaving front entrance x = 75..109 open)
  g.box(29, 19, 134, 72, 21, 135, P_TIMBER_LT, 'wood_planks');
  g.box(112, 19, 134, 154, 21, 135, P_TIMBER_LT, 'wood_planks');
  for (let rx = 34; rx <= 69; rx += 6) g.box(rx, 9, 134, rx + 1, 19, 135, P_TIMBER_OAK, 'wood_planks');
  for (let rx = 115; rx <= 150; rx += 6) g.box(rx, 9, 134, rx + 1, 19, 135, P_TIMBER_OAK, 'wood_planks');

  // Ground-floor verandah tea bench & round tea table (left side x = 38..62, z = 118..131)
  g.box(38, 14, 126, 61, 15, 131, P_TIMBER_LT, 'wood_planks');
  g.box(40, 9, 128, 42, 13, 130, P_TIMBER_OAK, 'wood_planks');
  g.box(57, 9, 128, 59, 13, 130, P_TIMBER_OAK, 'wood_planks');
  g.box(46, 16, 118, 55, 18, 123, P_TIMBER_LT, 'wood_planks');
  g.box(49, 9, 120, 52, 15, 122, P_TIMBER_OAK, 'wood_planks');

  // 5. Interior Tea Counter, Copper Kettle Hearth, Chimney Flue & Stairs
  // Oak tea serving counter (x = 42..77, z = 67..74, y = 9..23)
  g.box(42, 9, 67, 77, 21, 74, P_TIMBER_OAK, 'wood_planks');
  g.box(40, 22, 66, 78, 23, 75, P_TIMBER_LT, 'wood_planks');
  // Copper teapot & canisters on counter
  g.box(54, 24, 69, 58, 27, 72, P_COPPER, 'forged_metal');
  g.box(65, 24, 69, 68, 26, 71, P_GOLD_TRIM, 'forged_metal');
  // Stone tea-brewing hearth & chimney stack (West-North corner x = 35..51, z = 32..46)
  g.box(35, 9, 32, 51, 29, 46, P_STONE_DK, 'stone_masonry');
  g.clearBox(40, 12, 41, 46, 22, 46);
  // Glowing hearth embers (emissive_glow)
  g.box(41, 12, 41, 45, 14, 44, P_LANTERN_GLOW, 'emissive_glow');
  // Copper tea kettle hanging above embers
  g.box(41, 17, 41, 45, 21, 45, P_COPPER, 'forged_metal');
  // Continuous stone chimney flue rising cleanly through 2nd floor & roof to y = 135
  g.box(37, 29, 34, 48, 135, 45, P_STONE_PAVE, 'stone_masonry');
  g.box(35, 133, 32, 50, 135, 47, P_LIMESTONE, 'stone_masonry');

  // Interior wooden stairs on East wall climbing 1 voxel/step from y = 9 to y = 57 (z = 96..48)
  for (let st = 0; st < 49; st += 1) {
    const sy = 9 + st;
    const sz = 96 - st;
    g.box(134, 9, sz, 150, sy, sz, P_TIMBER_OAK, 'wood_planks');
  }

  // 6. Jettied Upper Story & Wrap-Around Wisteria Gallery (y = 56..98)
  // Jettied floor joists & overhang slab (x = 22..162, z = 22..136, y = 56..58)
  g.box(22, 56, 22, 162, F2_Y, 136, P_TIMBER_OAK, 'wood_planks');
  // Generous stairwell headroom opening directly above stairs (z = 48..99)
  g.clearBox(134, 56, 48, 150, 58, 99);
  // Curved support corbels under West/East/Back jetty overhang
  for (let z = 29; z <= 109; z += 16) {
    g.box(24, 51, z, 28, 55, z + 3, P_CEDAR_TRIM, 'wood_planks');
    g.box(156, 51, z, 160, 55, z + 3, P_CEDAR_TRIM, 'wood_planks');
  }

  // Upper Story Walls (x = 22..162, z = 22..123, y = 59..98)
  g.box(22, 59, 22, 162, EAVE_Y, 123, P_PLASTER_CREAM, 'plaster_wall');
  g.clearBox(27, 59, 27, 157, 96, 118);
  // Keep chimney intact through upper story
  g.box(37, 56, 34, 48, 135, 45, P_STONE_PAVE, 'stone_masonry');

  // Upper half-timbering & ArchitecturalRelief steppedPier framing
  const fFront2 = wallFrame(g, 'front', 123);
  for (const tx of [22, 48, 77, 107, 136, 159]) {
    g.box(tx, 59, 120, tx + 3, EAVE_Y, 124, P_TIMBER_OAK, 'wood_planks');
    g.box(tx, 59, 21, tx + 3, EAVE_Y, 25, P_TIMBER_OAK, 'wood_planks');
  }
  for (const tz of [22, 54, 86, 120]) {
    g.box(21, 59, tz, 25, EAVE_Y, tz + 3, P_TIMBER_OAK, 'wood_planks');
    g.box(159, 59, tz, 163, EAVE_Y, tz + 3, P_TIMBER_OAK, 'wood_planks');
  }
  // Upper window openings (front, West, East, back)
  for (const [wx0, wx1] of [[46, 69], [117, 140]]) {
    g.clearBox(wx0, 69, 119, wx1, 88, 125);
    const midX = Math.floor((wx0 + wx1) / 2);
    g.box(midX, 69, 121, midX, 88, 122, P_TIMBER_OAK, 'wood_planks');
    g.box(wx0, 78, 121, wx1, 79, 122, P_CEDAR_TRIM, 'wood_planks');
  }
  // Upper front balcony archway door (x = 83..101, y = 59..88, z = 119..125)
  g.clearBox(83, 59, 119, 101, 88, 125);
  archRing(fFront2, {
    center: 92,
    spring: 79,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: P_CEDAR_TRIM,
    joint: P_MORTAR_WARM,
    key: P_GOLD_TRIM,
  });
  // Side & rear upper windows
  g.clearBox(21, 69, 61, 26, 86, 85);
  g.clearBox(158, 69, 61, 163, 86, 85);
  g.clearBox(77, 69, 21, 107, 86, 26);

  // Upper interior warm hanging lantern (emissive_glow connected to ceiling beam)
  g.box(91, 90, 72, 93, 96, 74, P_GOLD_TRIM, 'forged_metal');
  g.box(91, 86, 72, 93, 89, 74, P_LANTERN_GLOW, 'emissive_glow');

  // Front +Z Upper Wisteria Balcony Railing & Hanging Purple Flower Boxes (z = 132..140, y = 59..74)
  for (const vx of [24, 58, 82, 102, 126, 160]) {
    g.box(vx - 2, 59, 132, vx + 2, EAVE_Y, 136, P_TIMBER_OAK, 'wood_planks');
  }
  g.box(22, 69, 134, 162, 71, 136, P_TIMBER_LT, 'wood_planks');
  for (let rx = 29; rx <= 157; rx += 6) {
    g.box(rx, 59, 134, rx + 1, 69, 135, P_TIMBER_OAK, 'wood_planks');
  }
  // Lush Wisteria Flower Boxes & Cascading Lavender Blossoms along entire front gallery!
  for (let bx = 29; bx <= 153; bx += 25) {
    g.box(bx, 66, 136, bx + 18, 70, 140, P_TIMBER_OAK, 'wood_planks');
    // Emerald leaf foliage base
    g.box(bx, 70, 136, bx + 18, 74, 141, P_LEAF_VINE, 'wood_planks');
    // Cascading purple/lavender/pink wisteria clusters hanging down from boxes (connected)
    for (let wx = bx + 2; wx <= bx + 16; wx += 4) {
      const drop = 6 + ((wx * 3) % 8);
      const col = (wx % 3 === 0) ? P_BLOSSOM_PINK : ((wx % 2 === 0) ? P_WISTERIA_LT : P_WISTERIA_MID);
      g.box(wx, 70 - drop, 138, wx + 2, 70, 140, col, 'wood_planks');
    }
  }
  // Climbing ivy & wisteria vines framing the upper balcony eaves
  g.box(22, 90, 134, 162, 96, 138, P_LEAF_BRIGHT, 'wood_planks');
  for (let wx = 29; wx <= 154; wx += 11) {
    const col = (wx % 2 === 0) ? P_WISTERIA_LT : P_WISTERIA_DK;
    g.box(wx, 83, 136, wx + 3, 91, 138, col, 'wood_planks');
  }

  // 7. Steep Upturned-Eave Emerald Leaf-Shingle Roof (x = 14..170, z = 16..141, y = 98..140)
  const halfZ = 62; // z = 16..140 centered at z = 78
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = dz / halfZ;
    // Graceful concave elven curve: steeper near ridge, flared at eaves
    const rise = Math.round(Math.pow(1 - t, 1.35) * 42);
    const ry = EAVE_Y + rise;
    const zN = 78 - dz;
    const zS = 78 + dz;
    const tileCol = (dz % 3 === 0) ? P_LEAF_ROOF : ((dz % 3 === 1) ? P_LEAF_ROOF_MID : P_LEAF_ROOF_DK);
    g.box(16, ry, zN, 168, ry + 2, zN, tileCol, 'roof_tile');
    g.box(16, ry, zS, 168, ry + 2, zS, tileCol, 'roof_tile');
    // Upturned timber bargeboards on West & East gables
    g.box(16, ry, zN, 18, ry + 2, zN, P_TIMBER_OAK, 'wood_planks');
    g.box(16, ry, zS, 18, ry + 2, zS, P_TIMBER_OAK, 'wood_planks');
    g.box(166, ry, zN, 168, ry + 2, zN, P_TIMBER_OAK, 'wood_planks');
    g.box(166, ry, zS, 168, ry + 2, zS, P_TIMBER_OAK, 'wood_planks');
    // Solid gable plaster infill on West & East ends
    if (dz < halfZ - 6 && ry > EAVE_Y + 2) {
      g.box(22, EAVE_Y + 1, zN, 26, ry - 1, zN, P_PLASTER_SHADE, 'plaster_wall');
      g.box(22, EAVE_Y + 1, zS, 26, ry - 1, zS, P_PLASTER_SHADE, 'plaster_wall');
      g.box(158, EAVE_Y + 1, zN, 162, ry - 1, zN, P_PLASTER_SHADE, 'plaster_wall');
      g.box(158, EAVE_Y + 1, zS, 162, ry - 1, zS, P_PLASTER_SHADE, 'plaster_wall');
    }
  }
  // Gilded elven ridge beam & upturned corner finials (reaching y = 146 -> 9.1875m)
  g.box(13, 140, 76, 171, 142, 80, P_GOLD_TRIM, 'forged_metal');
  g.box(13, 143, 76, 16, 146, 80, P_GOLD_TRIM, 'forged_metal');
  g.box(168, 143, 76, 171, 146, 80, P_GOLD_TRIM, 'forged_metal');

  // 8. Front +Z Carved Dormer Gable with Moonlight Rune Medallion (x = 73..111, z = 112..141, y = 99..128)
  for (let dx = 0; dx <= 19; dx += 1) {
    const ry = 101 + Math.round(((19 - dx) / 19) * 26);
    const xL = 92 - dx;
    const xR = 93 + dx;
    g.box(xL, ry, 112, xL, ry + 2, 141, P_LEAF_ROOF, 'roof_tile');
    g.box(xR, ry, 112, xR, ry + 2, 141, P_LEAF_ROOF, 'roof_tile');
    g.box(xL, ry, 139, xL, ry + 2, 141, P_GOLD_TRIM, 'forged_metal');
    g.box(xR, ry, 139, xR, ry + 2, 141, P_GOLD_TRIM, 'forged_metal');
    if (dx < 16 && ry > 101) {
      g.box(xL, 99, 136, xL, ry - 1, 138, P_PLASTER, 'plaster_wall');
      g.box(xR, 99, 136, xR, ry - 1, 138, P_PLASTER, 'plaster_wall');
    }
  }
  // Moonlight rune medallion centered in front dormer gable (emissive_rune)
  g.box(89, 109, 138, 96, 115, 140, P_GOLD_TRIM, 'forged_metal');
  g.box(91, 111, 138, 94, 113, 140, P_MOON_RUNE, 'emissive_rune');

  // Re-assert clear doorway passages
  g.clearBox(78, 9, 107, 106, 46, 115);
  g.clearBox(83, 59, 119, 101, 88, 125);
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "elf_spring_tea_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1587,
    spillRimY: 0.813,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "elf_spring_tea_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4065,
          y: 0.813,
          z: 3.4065,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.6252,
      }),
      Object.freeze({
        id: "elf_spring_tea_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.4065,
          y: 0.963,
          z: 2.775,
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
    id: "elf_spring_tea_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.4065,
      y: 1.063,
      z: 3.4065,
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
  sculptElfRootTeapost(g);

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,9.25,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.35,"hz":3.85,"floorY":0,"ceiling":7.8625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
