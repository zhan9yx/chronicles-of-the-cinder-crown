/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_elf_root_teapost.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c6_homeland_elf_root_teapost` - 树根茶驿 (Root-Canopy Forest Tea Waystation).
 *
 * Architectural craft:
 *  1. Ground-flush mossy forest stone courtyard & dressed-limestone plinth (`y = 0`,
 *     `groundOffsetY = 0`) embraced by sculpted 6-connected ancient living tree roots.
 *  2. Front-right carved stone spring-water tea basin sculpted strictly as a dry cavity
 *     (ZERO baked water_surface voxels); pool and root-spout pour are declared in
 *     static top-level `waterLayout` v2.
 *  3. Two-story jettied elven timber-and-plaster tea waystation facing `+Z`: ground-floor
 *     open verandah, arched tea-hall doorway, oak tea counter, copper-kettle hearth & flue,
 *     and jettied upper wisteria flower-box gallery with layered lavender blooms.
 *  4. Steep upturned-eave emerald leaf-shingle roof with front moonlight-rune dormer
 *     (`emissive_rune`), warm floral lanterns (`emissive_glow`), latticed glazing
 *     (`glassPanes`), sheer tea curtains (`clothParts`), and 4 local-space `kineticParts`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_elf_root_teapost';

const VS = 0.1;
const DIM_X = 116;
const DIM_Y = 96;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..111 (10.8m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 111;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 58.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 58;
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
const P_EARTH_MOSS = paint('ashlar', 0x4b5c43);
const P_STONE_PAVE = paint('ashlar', 0x8c8d84);
const P_STONE_DK = paint('ashlar', 0x626761);
const P_LIMESTONE = paint('ashlar', 0xc6c1b2);
const P_BASIN_RIM = paint('ashlar', 0xb4b6aa);
const P_ROOT_DK = paint('timber', 0x4a3525);
const P_ROOT_MID = paint('timber', 0x634832);
const P_TIMBER_OAK = paint('timber', 0x7d5838);
const P_TIMBER_LT = paint('timber', 0x9c744c);
const P_PLANK_FLOOR = paint('timber', 0xa67f56);
const P_PLASTER = paint('plaster', 0xe2dbc9);
const P_PLASTER_SHADE = paint('plaster', 0xcfc7b4);
const P_LEAF_ROOF = paint('tile', 0x3b6b52);
const P_LEAF_ROOF_DK = paint('tile', 0x2c523e);
const P_LEAF_VINE = paint('silk', 0x4a8248);
const P_LEAF_BRIGHT = paint('silk', 0x639e56);
const P_WISTERIA_DK = paint('silk', 0x7e54a8);
const P_WISTERIA_LT = paint('silk', 0xb084d9);
const P_COPPER = paint('metal', 0xb86f3e);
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
  a: 18,
  b: 97,
  c: 16,
  d: 70,
  mid: CX,
  grade: 5,
  plate: 61,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.1, 2.5]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(70),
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
      floorY: 3.6,
      ceilingY: 6.1,
      bounds: Object.freeze({ minX: -4.2, maxX: 4.2, minZ: -3.6, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry carved spring tea basin + root spout pour, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'elf_spring_tea_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(84), toLocalZ(78)]),
        Object.freeze([toLocalX(100), toLocalZ(78)]),
        Object.freeze([toLocalX(100), toLocalZ(94)]),
        Object.freeze([toLocalX(84), toLocalZ(94)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(6),
      rimY: toLocalY(8),
      waveM: 0.025,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'root_spring_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(92), toLocalY(14), toLocalZ(77.5)]),
      receiver: 'elf_spring_tea_basin',
      landingXZ: Object.freeze([toLocalX(92), toLocalZ(82)]),
      widthM: 0.22,
    }),
  ]),
});

// ---- Glass Panes (6 arched/latticed elven tea-house windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(19), toLocalZ(70.5)]), size: Object.freeze([1.5, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(83), toLocalY(19), toLocalZ(70.5)]), size: Object.freeze([1.5, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(49), toLocalZ(77.5)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(80), toLocalY(49), toLocalZ(77.5)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe8b0, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(14.5), toLocalY(49), toLocalZ(46)]), size: Object.freeze([1.6, 1.3]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xdff0e8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(100.5), toLocalY(49), toLocalZ(46)]), size: Object.freeze([1.6, 1.3]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xdff0e8, opacity: 0.44 }),
]);

// ---- Cloth Parts (4 sheer lavender/cream elven tea curtains & floral pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(27), toLocalY(32), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xc9b4e3, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(42), toLocalY(32), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6dec8, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(73), toLocalY(32), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xe6dec8, pin: 'top', amplitude: 0.08, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(88), toLocalY(32), toLocalZ(84.5)]), size: Object.freeze([0.75, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xc9b4e3, pin: 'top', amplitude: 0.08, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'left_flower_lantern',
    node: 'left_flower_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(46), toLocalY(34), toLocalZ(84)]),
    position: Object.freeze([toLocalX(46), toLocalY(34), toLocalZ(84)]),
    rangeRad: 0.16,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'right_flower_lantern',
    node: 'right_flower_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(69), toLocalY(34), toLocalZ(84)]),
    position: Object.freeze([toLocalX(69), toLocalY(34), toLocalZ(84)]),
    rangeRad: 0.16,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'tea_hall_door_leaf',
    node: 'tea_hall_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(49), toLocalY(6), toLocalZ(70)]),
    position: Object.freeze([toLocalX(49), toLocalY(6), toLocalZ(70)]),
    rangeRad: 1.45,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'wisteria_wind_chime',
    node: 'wisteria_wind_chime',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(94), toLocalY(60), toLocalZ(84)]),
    position: Object.freeze([toLocalX(94), toLocalY(60), toLocalZ(84)]),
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
    makeSocket('sock_tea_hall_door', toLocalX(58), toLocalY(5), toLocalZ(79), toLocalX(58), toLocalY(5), toLocalZ(71), toLocalX(58), toLocalY(5), toLocalZ(64), 'tea_hall_door_leaf'),
    makeSocket('sock_tea_counter', toLocalX(38), toLocalY(5), toLocalZ(52), toLocalX(38), toLocalY(5), toLocalZ(47), toLocalX(38), toLocalY(5), toLocalZ(54)),
    makeSocket('sock_verandah_bench', toLocalX(31), toLocalY(5), toLocalZ(76), toLocalX(31), toLocalY(5), toLocalZ(79), toLocalX(31), toLocalY(5), toLocalZ(74)),
    makeSocket('sock_spring_basin', toLocalX(77), toLocalY(2), toLocalZ(88), toLocalX(82), toLocalY(2), toLocalZ(86), toLocalX(75), toLocalY(2), toLocalZ(91)),
    makeSocket('sock_moon_lantern', toLocalX(58), toLocalY(5), toLocalZ(89), toLocalX(58), toLocalY(5), toLocalZ(85), toLocalX(58), toLocalY(5), toLocalZ(92)),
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
      at: Object.freeze([toLocalX(58), toLocalY(16), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'port_tea_brewing_counter',
      kind: 'counter',
      socket: 'sock_tea_counter',
      at: Object.freeze([toLocalX(38), toLocalY(14), toLocalZ(44)]),
    }),
    Object.freeze({
      id: 'port_verandah_tea_seat',
      kind: 'seat',
      socket: 'sock_verandah_bench',
      at: Object.freeze([toLocalX(31), toLocalY(10), toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'port_spring_tea_basin',
      kind: 'water',
      socket: 'sock_spring_basin',
      at: Object.freeze([toLocalX(92), toLocalY(6), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'port_verandah_flower_light',
      kind: 'light',
      socket: 'sock_moon_lantern',
      at: Object.freeze([toLocalX(58), toLocalY(30), toLocalZ(84)]),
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
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  // Vine/bronze stem
  sg.box(2, 6, 2, 3, 8, 3, P_GOLD_TRIM, 'forged_metal');
  // Petal-shaped bronze crown
  sg.box(1, 5, 1, 4, 5, 4, P_LEAF_VINE, 'wood_planks');
  // Glowing floral lantern core (2x3x2 >= 2x2x2)
  sg.box(2, 2, 2, 3, 4, 3, P_LANTERN_GLOW, 'emissive_glow');
  // Lower gold calyx & tassel
  sg.box(1, 1, 1, 4, 1, 4, P_GOLD_TRIM, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_WISTERIA_LT, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 22, 2, { voxelSizeMeters: VS });
  // Carved elven wooden door leaf (1.1m wide x 2.2m tall)
  sg.box(0, 0, 0, 10, 21, 1, P_TIMBER_OAK, 'wood_planks');
  // Recessed center panels
  sg.box(2, 2, 0, 8, 9, 1, P_TIMBER_LT, 'wood_planks');
  sg.box(2, 12, 0, 8, 19, 1, P_TIMBER_LT, 'wood_planks');
  // Gold handle & hinges on left edge (x = 0)
  sg.box(0, 3, 0, 1, 4, 1, P_GOLD_TRIM, 'forged_metal');
  sg.box(0, 17, 0, 1, 18, 1, P_GOLD_TRIM, 'forged_metal');
  sg.box(8, 10, 1, 9, 11, 1, P_GOLD_TRIM, 'forged_metal');
  // Shift +0.55 along X so left hinge sits at local x = 0
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildWindChimeBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  // Hanging cord & floral wooden ring
  sg.box(2, 8, 2, 3, 9, 3, P_GOLD_TRIM, 'forged_metal');
  sg.box(1, 7, 1, 4, 7, 4, P_TIMBER_LT, 'wood_planks');
  // Four slender gold chime tubes & wisteria tassel
  sg.box(1, 2, 1, 1, 6, 1, P_GOLD_TRIM, 'forged_metal');
  sg.box(4, 3, 1, 4, 6, 1, P_GOLD_TRIM, 'forged_metal');
  sg.box(1, 3, 4, 1, 6, 4, P_GOLD_TRIM, 'forged_metal');
  sg.box(4, 2, 4, 4, 6, 4, P_GOLD_TRIM, 'forged_metal');
  sg.box(2, 0, 2, 3, 2, 3, P_WISTERIA_LT, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pLeft = [toLocalX(46), toLocalY(34), toLocalZ(84)];
  const pRight = [toLocalX(69), toLocalY(34), toLocalZ(84)];
  const pDoor = [toLocalX(49), toLocalY(6), toLocalZ(70)];
  const pChime = [toLocalX(94), toLocalY(60), toLocalZ(84)];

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

function sculptElfRootTeapost(g) {
  const F1_Y = 5;
  const F2_Y = 36;
  const EAVE_Y = 61;

  // 1. Ground-flush Mossy Forest Courtyard Base (y = 0..1)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_EARTH_MOSS, 'stone_masonry');
  // Stepping stone path leading to front +Z stairs
  for (let z = 88; z <= 98; z += 3) {
    g.box(50, 1, z, 65, 1, Math.min(z + 1, 98), P_STONE_PAVE, 'stone_masonry');
  }
  // Raised Moss-Limestone Tea Pavilion Plinth (x = 12..103, z = 12..86, y = 2..5)
  g.box(12, 2, 12, 103, 4, 86, P_STONE_DK, 'stone_masonry');
  g.box(13, F1_Y, 13, 102, F1_Y, 85, P_LIMESTONE, 'stone_masonry');
  // Interior warm oak plank flooring
  g.box(19, F1_Y, 17, 96, F1_Y, 84, P_PLANK_FLOOR, 'wood_planks');

  // Front +Z Wide Stone Entrance Steps (x = 45..70, z = 87..94)
  g.box(45, 2, 87, 70, 4, 88, P_LIMESTONE, 'stone_masonry');
  g.box(45, 2, 89, 70, 3, 91, P_STONE_PAVE, 'stone_masonry');
  g.box(45, 2, 92, 70, 2, 94, P_STONE_PAVE, 'stone_masonry');

  // 2. Dry-Cavity Carved Stone Spring-Water Tea Basin (front-right x = 81..103, z = 75..97, ZERO baked water!)
  g.box(81, 2, 75, 103, 8, 97, P_BASIN_RIM, 'stone_masonry');
  // Carve hollow dry basin cavity (x = 84..100, z = 78..94, y = 3..8) leaving stone floor at y = 2
  g.clearBox(84, 3, 78, 100, 8, 94);
  // Subtle dry pebbles on basin bottom
  g.box(87, 2, 82, 89, 2, 84, P_STONE_DK, 'stone_masonry');
  g.box(95, 2, 88, 97, 2, 90, P_STONE_DK, 'stone_masonry');
  // Root-wrapped carved stone spring spout pillar at North edge of basin (x = 89..94, z = 74..78, y = 2..17)
  g.box(89, 2, 74, 94, 17, 78, P_STONE_DK, 'stone_masonry');
  g.box(90, 14, 78, 93, 15, 79, P_COPPER, 'forged_metal');
  // Moonlight ward rune inlaid into spring pillar (emissive_rune 2x2x2)
  g.box(91, 10, 77, 92, 11, 78, P_MOON_RUNE, 'emissive_rune');

  // 3. Sculpted Ancient Entwined Living Roots embracing all 4 corners (6-connected from y = 0)
  // Front-Left root arching from courtyard up into verandah corner & upper jetty
  drawLine6Connected(g, 6, 1, 90, 15, 10, 82, P_ROOT_DK, 'wood_planks', 3);
  drawLine6Connected(g, 15, 10, 82, 17, 36, 72, P_ROOT_MID, 'wood_planks', 3);
  drawLine6Connected(g, 8, 1, 74, 17, 16, 68, P_ROOT_DK, 'wood_planks', 3);
  // Back-Left root embracing chimney/rear corner
  drawLine6Connected(g, 6, 1, 10, 17, 14, 16, P_ROOT_DK, 'wood_planks', 3);
  drawLine6Connected(g, 17, 14, 16, 16, 36, 18, P_ROOT_MID, 'wood_planks', 3);
  // Back-Right root embracing East-North corner
  drawLine6Connected(g, 108, 1, 10, 97, 14, 16, P_ROOT_DK, 'wood_planks', 3);
  drawLine6Connected(g, 97, 14, 16, 98, 36, 18, P_ROOT_MID, 'wood_planks', 3);
  // Front-Right root wrapping behind spring spout into East verandah
  drawLine6Connected(g, 108, 1, 86, 100, 14, 74, P_ROOT_DK, 'wood_planks', 3);
  drawLine6Connected(g, 100, 14, 74, 98, 36, 72, P_ROOT_MID, 'wood_planks', 3);

  // 4. Ground Floor Tea Hall Walls (x = 18..97, z = 16..70, y = 6..35)
  // Outer plaster shell
  g.box(18, 6, 16, 97, 35, 70, P_PLASTER, 'plaster_wall');
  // Carve full walkable interior (x = 21..94, z = 19..67, y = 6..34)
  g.clearBox(21, 6, 19, 94, 34, 67);
  // Lower stone wainscot dado around exterior ground floor (y = 6..12)
  g.box(18, 6, 16, 97, 12, 18, P_STONE_PAVE, 'stone_masonry');
  g.box(18, 6, 68, 97, 12, 70, P_STONE_PAVE, 'stone_masonry');
  g.box(18, 6, 16, 20, 12, 70, P_STONE_PAVE, 'stone_masonry');
  g.box(95, 6, 16, 97, 12, 70, P_STONE_PAVE, 'stone_masonry');

  // Half-timbered vertical & horizontal beams on all 4 ground facades
  for (const tx of [18, 36, 48, 67, 79, 95]) {
    g.box(tx, 6, 68, tx + 2, 35, 70, P_TIMBER_OAK, 'wood_planks');
    g.box(tx, 6, 16, tx + 2, 35, 18, P_TIMBER_OAK, 'wood_planks');
  }
  for (const tz of [16, 34, 52, 68]) {
    g.box(18, 6, tz, 20, 35, tz + 2, P_TIMBER_OAK, 'wood_planks');
    g.box(95, 6, tz, 97, 35, tz + 2, P_TIMBER_OAK, 'wood_planks');
  }

  // Front +Z Arched Tea-Hall Doorway (clear opening x = 49..66, y = 6..29, z = 68..70)
  g.clearBox(49, 6, 68, 66, 29, 70);
  // Carved pointed-arch doorway lintel & flanking frames
  for (let x = 49; x <= 66; x += 1) {
    const dx = Math.abs(x - 57.5) / 9.0;
    const archY = Math.round(30 - dx * dx * 4);
    g.box(x, archY, 68, x, 31, 70, P_TIMBER_OAK, 'wood_planks');
  }

  // Ground Floor Front +Z Latticed Windows (left x = 25..39, right x = 76..90, y = 14..25)
  for (const [wx0, wx1] of [[25, 39], [76, 90]]) {
    g.clearBox(wx0, 14, 68, wx1, 25, 70);
    g.box(wx0 - 1, 13, 68, wx1 + 1, 13, 71, P_TIMBER_LT, 'wood_planks');
    g.box(wx0 - 1, 26, 68, wx1 + 1, 26, 71, P_TIMBER_OAK, 'wood_planks');
    const midX = Math.floor((wx0 + wx1) / 2);
    g.box(midX, 14, 69, midX, 25, 69, P_TIMBER_OAK, 'wood_planks');
    g.box(wx0, 20, 69, wx1, 20, 69, P_TIMBER_OAK, 'wood_planks');
  }
  // West, East, Back ground floor windows
  for (const wz of [38, 46]) {
    g.clearBox(18, 15, wz, 20, 24, wz + 6);
    g.clearBox(95, 15, wz, 97, 24, wz + 6);
  }
  g.clearBox(48, 15, 16, 67, 24, 18);
  g.box(57, 15, 17, 58, 24, 17, P_TIMBER_OAK, 'wood_planks');

  // Front +Z Covered Verandah Columns & Low Railings (z = 83..85, y = 6..35)
  for (const vx of [17, 36, 46, 69, 79, 97]) {
    g.box(vx - 1, 6, 83, vx + 1, 35, 85, P_TIMBER_OAK, 'wood_planks');
    // Curved bracket knees at top of verandah posts
    drawLine6Connected(g, vx, 29, 83, vx, 35, 77, P_TIMBER_LT, 'wood_planks', 1);
  }
  // Front verandah header beam (y = 33..35)
  g.box(15, 33, 83, 99, 35, 85, P_TIMBER_OAK, 'wood_planks');
  // Verandah side railings (leaving front entrance x = 47..68 open)
  g.box(18, 12, 84, 45, 13, 84, P_TIMBER_LT, 'wood_planks');
  g.box(70, 12, 84, 96, 13, 84, P_TIMBER_LT, 'wood_planks');
  for (let rx = 21; rx <= 43; rx += 4) g.box(rx, 6, 84, rx, 12, 84, P_TIMBER_OAK, 'wood_planks');
  for (let rx = 72; rx <= 94; rx += 4) g.box(rx, 6, 84, rx, 12, 84, P_TIMBER_OAK, 'wood_planks');
  // Ground-floor verandah tea bench & round tea table (left side x = 23..39, z = 75..81)
  g.box(24, 9, 79, 38, 9, 82, P_TIMBER_LT, 'wood_planks');
  g.box(25, 6, 80, 26, 8, 81, P_TIMBER_OAK, 'wood_planks');
  g.box(36, 6, 80, 37, 8, 81, P_TIMBER_OAK, 'wood_planks');
  g.box(29, 10, 74, 34, 11, 77, P_TIMBER_LT, 'wood_planks');
  g.box(31, 6, 75, 32, 9, 76, P_TIMBER_OAK, 'wood_planks');

  // 5. Interior Tea Counter, Copper Kettle Hearth, Chimney Flue & Stairs
  // Oak tea serving counter (x = 26..48, z = 42..46, y = 6..14)
  g.box(26, 6, 42, 48, 13, 46, P_TIMBER_OAK, 'wood_planks');
  g.box(25, 14, 41, 49, 14, 47, P_TIMBER_LT, 'wood_planks');
  // Copper teapot & canisters on counter
  g.box(34, 15, 43, 36, 17, 45, P_COPPER, 'forged_metal');
  g.box(41, 15, 43, 42, 16, 44, P_GOLD_TRIM, 'forged_metal');
  // Stone tea-brewing hearth & chimney stack (West-North corner x = 22..32, z = 20..29)
  g.box(22, 6, 20, 32, 18, 29, P_STONE_DK, 'stone_masonry');
  g.clearBox(25, 8, 26, 29, 14, 29);
  // Glowing hearth embers (emissive_glow 2x2x2)
  g.box(26, 8, 26, 28, 9, 27, P_LANTERN_GLOW, 'emissive_glow');
  // Copper tea kettle hanging above embers
  g.box(26, 11, 26, 28, 13, 28, P_COPPER, 'forged_metal');
  // Continuous stone chimney flue rising cleanly through 2nd floor & roof to y = 84
  g.box(23, 18, 21, 30, 84, 28, P_STONE_PAVE, 'stone_masonry');
  g.box(22, 83, 20, 31, 84, 29, P_LIMESTONE, 'stone_masonry');

  // Interior wooden stairs on East wall climbing 1 voxel/step from y = 6 to y = 35 (z = 60..31)
  for (let st = 0; st < 30; st += 1) {
    const sy = 6 + st;
    const sz = 60 - st;
    g.box(84, 6, sz, 94, sy, sz, P_TIMBER_OAK, 'wood_planks');
  }

  // 6. Jettied Upper Story & Wrap-Around Wisteria Gallery (y = 35..61)
  // Jettied floor joists & overhang slab (x = 14..101, z = 14..85, y = 35..36)
  g.box(14, 35, 14, 101, F2_Y, 85, P_TIMBER_OAK, 'wood_planks');
  // Generous stairwell headroom opening directly above stairs (z = 31..62)
  g.clearBox(84, 35, 31, 94, 36, 62);
  // Curved support corbels under West/East/Back jetty overhang
  for (let z = 18; z <= 68; z += 10) {
    g.box(15, 32, z, 17, 34, z + 2, P_TIMBER_LT, 'wood_planks');
    g.box(98, 32, z, 100, 34, z + 2, P_TIMBER_LT, 'wood_planks');
  }

  // Upper Story Walls (x = 14..101, z = 14..77, y = 37..61)
  g.box(14, 37, 14, 101, EAVE_Y, 77, P_PLASTER, 'plaster_wall');
  g.clearBox(17, 37, 17, 98, 60, 74);
  // Keep chimney intact through upper story
  g.box(23, 35, 21, 30, 84, 28, P_STONE_PAVE, 'stone_masonry');

  // Upper half-timbering & curved elven framing
  for (const tx of [14, 30, 48, 67, 85, 99]) {
    g.box(tx, 37, 75, tx + 2, EAVE_Y, 77, P_TIMBER_OAK, 'wood_planks');
    g.box(tx, 37, 14, tx + 2, EAVE_Y, 16, P_TIMBER_OAK, 'wood_planks');
  }
  for (const tz of [14, 34, 54, 75]) {
    g.box(14, 37, tz, 16, EAVE_Y, tz + 2, P_TIMBER_OAK, 'wood_planks');
    g.box(99, 37, tz, 101, EAVE_Y, tz + 2, P_TIMBER_OAK, 'wood_planks');
  }
  // Upper window openings (front, West, East, back)
  for (const [wx0, wx1] of [[29, 43], [73, 87]]) {
    g.clearBox(wx0, 43, 75, wx1, 55, 77);
    const midX = Math.floor((wx0 + wx1) / 2);
    g.box(midX, 43, 76, midX, 55, 76, P_TIMBER_OAK, 'wood_planks');
  }
  // Upper front balcony archway door (x = 52..63, y = 37..55, z = 75..77)
  g.clearBox(52, 37, 75, 63, 55, 77);
  // Side upper windows
  g.clearBox(14, 43, 38, 16, 54, 53);
  g.clearBox(99, 43, 38, 101, 54, 53);
  g.clearBox(48, 43, 14, 67, 54, 16);
  // Upper interior warm hanging lantern (emissive_glow 2x2x2 connected to ceiling beam)
  g.box(57, 56, 45, 58, 60, 46, P_GOLD_TRIM, 'forged_metal');
  g.box(57, 54, 45, 58, 55, 46, P_LANTERN_GLOW, 'emissive_glow');

  // Front +Z Upper Wisteria Balcony Railing & Hanging Purple Flower Boxes (z = 83..86, y = 37..46)
  for (const vx of [15, 36, 51, 64, 79, 100]) {
    g.box(vx - 1, 37, 83, vx + 1, EAVE_Y, 85, P_TIMBER_OAK, 'wood_planks');
  }
  g.box(14, 43, 84, 101, 44, 85, P_TIMBER_LT, 'wood_planks');
  for (let rx = 18; rx <= 98; rx += 4) {
    g.box(rx, 37, 84, rx, 43, 84, P_TIMBER_OAK, 'wood_planks');
  }
  // Lush Wisteria Flower Boxes & Cascading Lavender Blossoms along entire front gallery!
  for (let bx = 18; bx <= 96; bx += 16) {
    g.box(bx, 41, 85, bx + 11, 44, 87, P_TIMBER_OAK, 'wood_planks');
    // Emerald leaf foliage base
    g.box(bx, 44, 85, bx + 11, 46, 88, P_LEAF_VINE, 'wood_planks');
    // Cascading purple/lavender wisteria clusters hanging down from boxes (connected)
    for (let wx = bx + 1; wx <= bx + 10; wx += 3) {
      const drop = 4 + ((wx * 3) % 5);
      const col = (wx % 2 === 0) ? P_WISTERIA_LT : P_WISTERIA_DK;
      g.box(wx, 44 - drop, 86, wx + 1, 44, 87, col, 'wood_planks');
    }
  }
  // Climbing ivy & wisteria vines framing the upper balcony eaves
  g.box(14, 56, 84, 101, 60, 86, P_LEAF_BRIGHT, 'wood_planks');
  for (let wx = 18; wx <= 96; wx += 7) {
    const col = (wx % 2 === 0) ? P_WISTERIA_LT : P_WISTERIA_DK;
    g.box(wx, 52, 85, wx + 2, 57, 86, col, 'wood_planks');
  }

  // 7. Steep Upturned-Eave Emerald Leaf-Shingle Roof (x = 9..106, z = 9..88, y = 61..87)
  const halfZ = 39; // z = 10..88 centered at z = 49
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = dz / halfZ;
    // Graceful concave elven curve: steeper near ridge, flared at eaves
    const rise = Math.round(Math.pow(1 - t, 1.35) * 26);
    const ry = EAVE_Y + rise;
    const zN = 49 - dz;
    const zS = 49 + dz;
    const tileCol = (dz % 2 === 0) ? P_LEAF_ROOF : P_LEAF_ROOF_DK;
    g.box(10, ry, zN, 105, ry + 1, zN, tileCol, 'roof_tile');
    g.box(10, ry, zS, 105, ry + 1, zS, tileCol, 'roof_tile');
    // Upturned timber bargeboards on West & East gables
    g.box(10, ry, zN, 11, ry + 1, zN, P_TIMBER_OAK, 'wood_planks');
    g.box(10, ry, zS, 11, ry + 1, zS, P_TIMBER_OAK, 'wood_planks');
    g.box(104, ry, zN, 105, ry + 1, zN, P_TIMBER_OAK, 'wood_planks');
    g.box(104, ry, zS, 105, ry + 1, zS, P_TIMBER_OAK, 'wood_planks');
    // Solid gable plaster infill on West & East ends
    if (dz < halfZ - 4 && ry > EAVE_Y + 1) {
      g.box(14, EAVE_Y + 1, zN, 16, ry - 1, zN, P_PLASTER_SHADE, 'plaster_wall');
      g.box(14, EAVE_Y + 1, zS, 16, ry - 1, zS, P_PLASTER_SHADE, 'plaster_wall');
      g.box(99, EAVE_Y + 1, zN, 101, ry - 1, zN, P_PLASTER_SHADE, 'plaster_wall');
      g.box(99, EAVE_Y + 1, zS, 101, ry - 1, zS, P_PLASTER_SHADE, 'plaster_wall');
    }
  }
  // Gilded elven ridge beam & upturned corner finials
  g.box(8, 87, 48, 107, 88, 50, P_GOLD_TRIM, 'forged_metal');
  g.box(8, 89, 48, 10, 91, 50, P_GOLD_TRIM, 'forged_metal');
  g.box(105, 89, 48, 107, 91, 50, P_GOLD_TRIM, 'forged_metal');

  // 8. Front +Z Carved Dormer Gable with Moonlight Rune Medallion (x = 46..69, z = 72..87, y = 62..82)
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = 63 + Math.round(((12 - dx) / 12) * 16);
    const xL = 57 - dx;
    const xR = 58 + dx;
    g.box(xL, ry, 70, xL, ry + 1, 88, P_LEAF_ROOF, 'roof_tile');
    g.box(xR, ry, 70, xR, ry + 1, 88, P_LEAF_ROOF, 'roof_tile');
    g.box(xL, ry, 87, xL, ry + 1, 88, P_GOLD_TRIM, 'forged_metal');
    g.box(xR, ry, 87, xR, ry + 1, 88, P_GOLD_TRIM, 'forged_metal');
    if (dx < 10 && ry > 63) {
      g.box(xL, 62, 85, xL, ry - 1, 86, P_PLASTER, 'plaster_wall');
      g.box(xR, 62, 85, xR, ry - 1, 86, P_PLASTER, 'plaster_wall');
    }
  }
  // Moonlight rune medallion centered in front dormer gable (emissive_rune 2x2x2)
  g.box(56, 68, 86, 59, 71, 87, P_GOLD_TRIM, 'forged_metal');
  g.box(57, 69, 86, 58, 70, 87, P_MOON_RUNE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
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
