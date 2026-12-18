/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_rib_butcher_shed.js
 * Unified Variant B (VS = 0.0625m) Standalone Architectural Module:
 * `c6_homeland_orc_rib_butcher_shed` - 骨架肉铺棚 (Bone-Frame Frontier Butcher Shed).
 *
 * Architectural craft (upgraded in-place to 6.25cm precision, S = 1.6):
 *  1. Ground-flush compacted steppe-earth & rough basalt stone plinth (`y = 0`,
 *     `groundOffsetY = 0`) spanned by 4 pairs of monumental 6-connected bleached
 *     beast-rib external arch frames crossing at the roof spine (`detached_cells = 0`).
 *  2. Front-right carved dark-basalt meat-washing stone trough sculpted strictly as a
 *     dry cavity (ZERO baked water_surface voxels); rinse pool and wooden keg spigot
 *     pour are declared via static top-level `waterLayout` v2.
 *  3. Front `+Z` semi-open butcher sales porch with oak chopping block, iron cleaver,
 *     hanging smoked haunch & forged butcher lantern, tribal brazier (`emissive_glow`),
 *     and bone-totem ward runes (`emissive_rune`).
 *  4. Enclosed rear smokehouse & salt-curing room with `ArchitecturalRelief` (`wallFrame`,
 *     `steppedPier`, `archRing`) basalt-and-timber buttresses and arched smokehouse entry,
 *     hollow stone hearth, bone-broth iron cauldron, corbeled chimney stack, patched
 *     rawhide-and-timber roof with 6.25cm eaves rafters, clan banners (`clothParts`), warm
 *     smokehouse glazing (`glassPanes`), and 4 local-space `kineticParts`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_orc_rib_butcher_shed';

const VS = 0.0625;
const DIM_X = 180;
const DIM_Y = 122;
const DIM_Z = 154;

// Exact occupied bounds: x = 6..171 (166 vox = 10.375m), z = 6..146 (141 vox = 8.8125m)
const OCC_X0 = 6;
const OCC_X1 = 171;
const OCC_Z0 = 6;
const OCC_Z1 = 146;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 89.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 76.5
const CX = 89;
const CZ = 76;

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
const P_STEPPE_DIRT = paint('ashlar', 0x6b5842);
const P_BASALT_DK = paint('ashlar', 0x454342);
const P_BASALT_MID = paint('ashlar', 0x5c5854);
const P_BASALT_MOSS = paint('ashlar', 0x4b5748);
const P_STONE_LIGHT = paint('ashlar', 0x847d72);
const P_BONE_LIGHT = paint('ashlar', 0xe2d8c3);
const P_BONE_SHADE = paint('ashlar', 0xc7bba3);
const P_TIMBER_DK = paint('timber', 0x473020);
const P_TIMBER_MID = paint('timber', 0x69472e);
const P_OAK_BLOCK = paint('timber', 0x8c623d);
const P_HIDE_OCHRE = paint('plaster', 0x915c36);
const P_HIDE_DARK = paint('plaster', 0x734629);
const P_HIDE_WORN = paint('plaster', 0xa67346);
const P_HIDE_CRIMSON = paint('silk', 0x8c3226);
const P_SMOKED_MEAT = paint('silk', 0x782c22);
const P_IRON_DK = paint('metal', 0x2c2f34);
const P_STEEL_BLADE = paint('metal', 0x9aa2ab);
const P_BRONZE = paint('metal', 0xb3823c);
const P_EMBER_GLOW = paint('metal', 0xff9d3b);
const P_TOTEM_RUNE = paint('metal', 0xff5a2a);

export const spec = Object.freeze({
  id: entryId,
  name: '骨架肉铺棚',
  nameEn: 'Bone-Frame Frontier Butcher Shed',
  lore: '以巨兽肋骨与硬木梁混搭挑檐的荒原分割肉铺，门廊铁钩悬着烟熏兽腿与锻铁挂灯，石灶大锅熬煮骨汤，庭角青石槽供清洗肉块。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'homeland_butcher_station',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['homeland', 'orc', 'butcher', 'steppe', 'nomad_khanate']),
});

export const facadePlan = Object.freeze({
  a: 29,
  b: 149,
  c: 22,
  d: 93,
  mid: CX,
  grade: 6,
  plate: 62,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.5]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.375,
    z: toLocalZ(93),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'smokehouse_curing_room',
      name: '后室盐渍熏肉房',
      story: 1,
      floorY: 0.375,
      ceilingY: 3.875,
      bounds: Object.freeze({ minX: -3.5, maxX: 3.5, minZ: -3.2, maxZ: 0.8 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry basalt rinse trough + keg spigot pour, ZERO baked water voxels) ----


// ---- Glass Panes (4 warm amber smokehouse & porch windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(50), toLocalY(32), toLocalZ(93.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(128), toLocalY(32), toLocalZ(93.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(29.5), toLocalY(35), toLocalZ(61)]), size: Object.freeze([1.5, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(148.5), toLocalY(35), toLocalZ(61)]), size: Object.freeze([1.5, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffc87a, opacity: 0.46 }),
]);

// ---- Cloth Parts (4 ochre-red rawhide wind-flaps & clan banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(40), toLocalY(54), toLocalZ(129)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c3226, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(64), toLocalY(54), toLocalZ(129)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x915c36, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(115), toLocalY(54), toLocalZ(129)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x915c36, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(139), toLocalY(54), toLocalZ(129)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c3226, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hanging_smoked_haunch_left',
    node: 'hanging_smoked_haunch_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(51), toLocalY(53), toLocalZ(125)]),
    position: Object.freeze([toLocalX(51), toLocalY(53), toLocalZ(125)]),
    rangeRad: 0.16,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'forged_butcher_lantern',
    node: 'forged_butcher_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(125), toLocalY(53), toLocalZ(125)]),
    position: Object.freeze([toLocalX(125), toLocalY(53), toLocalZ(125)]),
    rangeRad: 0.18,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'butcher_door_leaf',
    node: 'butcher_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(74), toLocalY(8), toLocalZ(91)]),
    position: Object.freeze([toLocalX(74), toLocalY(8), toLocalZ(91)]),
    rangeRad: 1.45,
    speed: 1.25,
  }),
  Object.freeze({
    id: 'bone_totem_sign',
    node: 'bone_totem_sign',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(29), toLocalY(69), toLocalZ(134)]),
    position: Object.freeze([toLocalX(29), toLocalY(69), toLocalZ(134)]),
    rangeRad: 0.55,
    speed: 0.85,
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
    makeSocket('sock_butcher_door', toLocalX(89), toLocalY(6), toLocalZ(106), toLocalX(89), toLocalY(6), toLocalZ(94), toLocalX(89), toLocalY(6), toLocalZ(82), 'butcher_door_leaf'),
    makeSocket('sock_chopping_counter', toLocalX(51), toLocalY(6), toLocalZ(123), toLocalX(51), toLocalY(6), toLocalZ(117), toLocalX(51), toLocalY(6), toLocalZ(128)),
    makeSocket('sock_rinse_trough', toLocalX(115), toLocalY(6), toLocalZ(126), toLocalX(122), toLocalY(6), toLocalZ(126), toLocalX(112), toLocalY(6), toLocalZ(133)),
    makeSocket('sock_porch_bench', toLocalX(35), toLocalY(6), toLocalZ(136), toLocalX(35), toLocalY(6), toLocalZ(131), toLocalX(35), toLocalY(6), toLocalZ(141)),
    makeSocket('sock_brazier_light', toLocalX(26), toLocalY(3), toLocalZ(142), toLocalX(26), toLocalY(3), toLocalZ(138), toLocalX(26), toLocalY(3), toLocalZ(146)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_smokehouse_entry',
      kind: 'door',
      socket: 'sock_butcher_door',
      node: 'butcher_door_leaf',
      at: Object.freeze([toLocalX(89), toLocalY(24), toLocalZ(91)]),
    }),
    Object.freeze({
      id: 'port_chopping_counter',
      kind: 'counter',
      socket: 'sock_chopping_counter',
      at: Object.freeze([toLocalX(51), toLocalY(21), toLocalZ(112)]),
    }),
    Object.freeze({
      id: 'port_rinse_trough',
      kind: 'water',
      socket: 'sock_rinse_trough',
      at: Object.freeze([toLocalX(138), toLocalY(11), toLocalZ(126)]),
    }),
    Object.freeze({
      id: 'port_hunter_bench',
      kind: 'seat',
      socket: 'sock_porch_bench',
      at: Object.freeze([toLocalX(35), toLocalY(14), toLocalZ(130)]),
    }),
    Object.freeze({
      id: 'port_tribal_brazier',
      kind: 'light',
      socket: 'sock_brazier_light',
      at: Object.freeze([toLocalX(26), toLocalY(21), toLocalZ(136)]),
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

function buildSmokedHaunchBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 18, 10, { voxelSizeMeters: VS });
  sg.box(3, 13, 3, 6, 17, 6, P_IRON_DK, 'forged_metal');
  sg.box(3, 10, 3, 6, 12, 6, P_BONE_LIGHT, 'stone_masonry');
  sg.box(2, 3, 2, 7, 9, 7, P_SMOKED_MEAT, 'wood_planks');
  sg.box(3, 2, 3, 6, 2, 6, P_HIDE_DARK, 'wood_planks');
  sg.box(3, 0, 3, 6, 1, 6, P_BONE_SHADE, 'stone_masonry');
  return meshLocalGrid(sg, lodStep, 0, -1.05, 0);
}

function buildForgedLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(3, 10, 3, 6, 13, 6, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_IRON_DK, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_EMBER_GLOW, 'emissive_glow');
  sg.box(2, 2, 2, 7, 2, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 0, 3, 6, 1, 6, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildButcherDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 35, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 17, 34, 2, P_TIMBER_DK, 'wood_planks');
  sg.box(2, 3, 0, 15, 31, 2, P_TIMBER_MID, 'wood_planks');
  sg.box(0, 6, 0, 17, 8, 2, P_IRON_DK, 'forged_metal');
  sg.box(0, 26, 0, 17, 28, 2, P_IRON_DK, 'forged_metal');
  sg.box(13, 16, 2, 15, 18, 2, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBoneTotemSignBuffers(lodStep) {
  const sg = new VoxelCraftGrid(13, 16, 5, { voxelSizeMeters: VS });
  sg.box(5, 13, 2, 7, 15, 2, P_IRON_DK, 'forged_metal');
  sg.box(2, 3, 2, 10, 12, 2, P_TIMBER_MID, 'wood_planks');
  sg.box(0, 10, 2, 12, 12, 2, P_BONE_LIGHT, 'stone_masonry');
  sg.box(0, 3, 2, 12, 4, 2, P_BONE_LIGHT, 'stone_masonry');
  sg.box(3, 5, 2, 9, 9, 2, P_STEEL_BLADE, 'forged_metal');
  sg.box(5, 0, 2, 7, 2, 2, P_HIDE_CRIMSON, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pHaunch = [toLocalX(51), toLocalY(53), toLocalZ(125)];
  const pLantern = [toLocalX(125), toLocalY(53), toLocalZ(125)];
  const pDoor = [toLocalX(74), toLocalY(8), toLocalZ(91)];
  const pSign = [toLocalX(29), toLocalY(69), toLocalZ(134)];

  handle.object3D.children.push(
    {
      name: 'hanging_smoked_haunch_left',
      isBone: true,
      position: pHaunch,
      pivot: pHaunch,
      rotation: [0, 0, 0],
      buffers: buildSmokedHaunchBuffers(lodStep),
      children: [],
    },
    {
      name: 'forged_butcher_lantern',
      isBone: true,
      position: pLantern,
      pivot: pLantern,
      rotation: [0, 0, 0],
      buffers: buildForgedLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'butcher_door_leaf',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildButcherDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'bone_totem_sign',
      isBone: true,
      position: pSign,
      pivot: pSign,
      rotation: [0, 0, 0],
      buffers: buildBoneTotemSignBuffers(lodStep),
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

function sculptOrcRibButcherShed(g) {
  const FLOOR_Y = 6;
  const PLATE_Y = 62;
  const A = 29;
  const B = 149;
  const C = 22;
  const D_WALL = 93;

  // 1. Ground-flush Steppe Earth & Rough Stone Butcher Plinth (y = 0..6)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_STEPPE_DIRT, 'stone_masonry');
  g.box(19, 3, 19, 158, 5, 131, P_BASALT_DK, 'stone_masonry');
  g.box(21, FLOOR_Y, 21, 157, FLOOR_Y, 130, P_STONE_LIGHT, 'stone_masonry');
  // Mossy basalt plinth trim along north & south edges
  g.box(19, 3, 19, 158, 4, 21, P_BASALT_MOSS, 'stone_masonry');
  g.box(19, 3, 129, 158, 4, 131, P_BASALT_MOSS, 'stone_masonry');
  // Front +Z stepped stone apron ramp (x = 67..110, z = 132..142)
  g.box(67, 3, 132, 110, 5, 136, P_BASALT_MID, 'stone_masonry');
  g.box(67, 3, 137, 110, 3, 142, P_STONE_LIGHT, 'stone_masonry');

  // 2. Dry-Cavity Carved Basalt Meat-Washing Trough & Water Keg (front-right x = 122..155, z = 112..139, ZERO baked water!)
  g.box(122, 3, 112, 155, 14, 139, P_BASALT_MID, 'stone_masonry');
  g.box(122, 14, 112, 155, 14, 139, P_STONE_LIGHT, 'stone_masonry');
  g.clearBox(126, 6, 117, 150, 15, 134);
  // Banded oak water keg resting behind trough with forged iron spigot
  g.box(134, 8, 106, 142, 26, 114, P_TIMBER_MID, 'wood_planks');
  g.box(133, 11, 106, 143, 13, 114, P_IRON_DK, 'forged_metal');
  g.box(133, 21, 106, 143, 23, 114, P_IRON_DK, 'forged_metal');
  g.box(137, 19, 114, 139, 21, 117, P_BRONZE, 'forged_metal');

  // 3. Rear Smokehouse & Salt-Curing Chamber (x = A..B, z = C..D_WALL, y = 7..PLATE_Y)
  g.box(A, 7, C, B, 26, D_WALL, P_BASALT_MID, 'stone_masonry');
  g.box(A, 27, C, B, PLATE_Y, D_WALL, P_TIMBER_MID, 'wood_planks');
  // Carve walkable smokehouse interior
  g.clearBox(A + 5, 7, C + 5, B - 5, PLATE_Y - 2, D_WALL - 5);

  // ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) on all 4 smokehouse facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, 25, 0, B, 27, 3, P_STONE_LIGHT);
    stamp(A, PLATE_Y - 3, 0, B, PLATE_Y, 3, P_TIMBER_DK);
    for (const u of [A + 3, 69, 109, B - 3]) {
      steppedPier(stamp, { center: u, base: 7, spring: 26, half: 3, stone: P_BASALT_DK, trim: P_STONE_LIGHT });
      steppedPier(stamp, { center: u, base: 27, spring: PLATE_Y - 3, half: 2, stone: P_TIMBER_DK, trim: P_IRON_DK });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, 25, 0, D_WALL, 27, 3, P_STONE_LIGHT);
    stamp(C, PLATE_Y - 3, 0, D_WALL, PLATE_Y, 3, P_TIMBER_DK);
    for (const u of [C + 3, 56, D_WALL - 3]) {
      steppedPier(stamp, { center: u, base: 7, spring: 26, half: 3, stone: P_BASALT_DK, trim: P_STONE_LIGHT });
      steppedPier(stamp, { center: u, base: 27, spring: PLATE_Y - 3, half: 2, stone: P_TIMBER_DK, trim: P_IRON_DK });
    }
    // 6.25cm eaves rafter tails under roof plate
    for (let rz = C + 4; rz <= D_WALL - 4; rz += 10) {
      stamp(rz, PLATE_Y - 4, 1, rz + 2, PLATE_Y - 2, 5, P_TIMBER_DK);
    }
  }

  // Front +Z Wide Smokehouse Doorway (clear opening x = 74..104, y = 7..46, z = 88..94) + archRing
  g.clearBox(74, 7, D_WALL - 6, 104, 46, D_WALL + 4);
  g.box(72, 47, D_WALL - 4, 106, 51, D_WALL + 3, P_TIMBER_DK, 'wood_planks');
  g.box(72, 7, D_WALL - 4, 74, 46, D_WALL + 2, P_IRON_DK, 'forged_metal');
  g.box(104, 7, D_WALL - 4, 106, 46, D_WALL + 2, P_IRON_DK, 'forged_metal');
  archRing(frontStamp, {
    center: CX,
    spring: 34,
    radius: 16,
    thickness: 4,
    depth: 3,
    stone: P_BONE_LIGHT,
    joint: P_BASALT_DK,
    key: P_IRON_DK,
  });

  // Recessed barred windows on Front, West, East, and Back facades
  for (const [wx0, wx1] of [[40, 61], [117, 138]]) {
    g.clearBox(wx0, 24, D_WALL - 5, wx1, 40, D_WALL + 3);
    g.box(wx0 - 2, 22, D_WALL - 4, wx1 + 2, 23, D_WALL + 3, P_TIMBER_DK, 'wood_planks');
    g.box(wx0 - 2, 41, D_WALL - 4, wx1 + 2, 42, D_WALL + 3, P_TIMBER_DK, 'wood_planks');
    const xm = Math.floor((wx0 + wx1) / 2);
    g.box(xm, 24, D_WALL - 1, xm, 40, D_WALL - 1, P_IRON_DK, 'forged_metal');
  }
  g.clearBox(A - 2, 27, 51, A + 5, 42, 70);
  g.box(A - 2, 25, 50, A + 4, 26, 71, P_TIMBER_DK, 'wood_planks');
  g.box(A + 1, 27, 60, A + 1, 42, 61, P_IRON_DK, 'forged_metal');

  g.clearBox(B - 5, 27, 51, B + 2, 42, 70);
  g.box(B - 4, 25, 50, B + 2, 26, 71, P_TIMBER_DK, 'wood_planks');
  g.box(B - 1, 27, 60, B - 1, 42, 61, P_IRON_DK, 'forged_metal');

  g.clearBox(75, 27, C - 2, 102, 42, C + 5);
  g.box(74, 25, C - 2, 103, 26, C + 4, P_TIMBER_DK, 'wood_planks');
  g.box(88, 27, C + 1, 89, 42, C + 1, P_IRON_DK, 'forged_metal');

  // Interior Smokehouse Stone Hearth, Bone-Broth Cauldron & Chimney Flue (West-rear x = 34..56, z = 27..48)
  g.box(34, 7, 27, 56, 35, 46, P_BASALT_DK, 'stone_masonry');
  g.clearBox(38, 11, 40, 51, 26, 46);
  g.box(42, 11, 40, 48, 13, 43, P_EMBER_GLOW, 'emissive_glow');
  g.box(40, 16, 38, 50, 22, 46, P_IRON_DK, 'forged_metal');
  // Continuous rugged basalt chimney stack rising cleanly through roof to y = 115 with corbeled crown
  g.box(37, 35, 29, 51, 114, 42, P_BASALT_MID, 'stone_masonry');
  g.box(36, 110, 28, 52, 112, 43, P_BASALT_DK, 'stone_masonry');
  g.box(35, 113, 27, 53, 116, 44, P_STONE_LIGHT, 'stone_masonry');

  // Interior East brine barrels & hanging smoked meat rack
  for (const bz of [38, 58, 77]) {
    g.box(133, 7, bz - 5, 142, 22, bz + 5, P_TIMBER_MID, 'wood_planks');
    g.box(133, 11, bz - 5, 142, 13, bz + 5, P_IRON_DK, 'forged_metal');
    g.box(133, 19, bz - 5, 142, 21, bz + 5, P_IRON_DK, 'forged_metal');
  }

  // 4. Front +Z Open Butcher Sales Porch (z = 94..128, y = 7..PLATE_Y)
  for (const px of [29, 69, 109, 149]) {
    g.box(px - 2, 7, 123, px + 2, PLATE_Y, 126, P_TIMBER_DK, 'wood_planks');
    g.box(px - 2, 7, 123, px + 2, 11, 126, P_IRON_DK, 'forged_metal');
    drawLine6Connected(g, px, 50, 123, px, 61, 112, P_TIMBER_MID, 'wood_planks', 3);
  }
  // Overhead front butcher beam & iron hook rail
  g.box(26, 53, 123, 152, 56, 126, P_TIMBER_DK, 'wood_planks');
  g.box(26, 59, 123, 152, PLATE_Y, 126, P_TIMBER_DK, 'wood_planks');
  // Cantilever sign pole on front-left for kinetic bone_totem_sign
  g.box(27, 69, 125, 30, 71, 136, P_TIMBER_DK, 'wood_planks');

  // Left-front Butcher Counter, Banded Oak Chopping Block & Steel Cleaver (x = 35..66, z = 104..115)
  g.box(35, 7, 104, 66, 21, 115, P_TIMBER_MID, 'wood_planks');
  g.box(34, 22, 102, 67, 23, 117, P_OAK_BLOCK, 'wood_planks');
  g.box(54, 24, 106, 64, 27, 114, P_OAK_BLOCK, 'wood_planks');
  g.box(54, 25, 106, 64, 26, 114, P_IRON_DK, 'forged_metal');
  g.box(58, 28, 109, 62, 32, 109, P_STEEL_BLADE, 'forged_metal');
  g.box(56, 30, 109, 58, 30, 109, P_TIMBER_DK, 'wood_planks');

  // Front-left Tribal Iron Brazier & Bone-Totem Ward Pillar
  g.box(22, 3, 133, 29, 19, 139, P_IRON_DK, 'forged_metal');
  g.box(21, 18, 131, 30, 21, 141, P_IRON_DK, 'forged_metal');
  g.box(24, 19, 134, 27, 22, 138, P_EMBER_GLOW, 'emissive_glow');
  g.box(22, 7, 123, 27, 37, 128, P_BONE_SHADE, 'stone_masonry');
  g.box(24, 26, 126, 26, 28, 128, P_TOTEM_RUNE, 'emissive_rune');
  // Hunter log bench on front-left edge
  g.box(32, 13, 128, 48, 14, 131, P_OAK_BLOCK, 'wood_planks');
  g.box(34, 7, 128, 36, 12, 131, P_TIMBER_DK, 'wood_planks');
  g.box(44, 7, 128, 46, 12, 131, P_TIMBER_DK, 'wood_planks');

  // 5. Layered Tanned Rawhide & Timber Shed Roof (x = 22..156, z = 16..134, y = 62..102)
  const halfX = 67;
  for (let dx = 0; dx <= halfX; dx += 1) {
    const ry = PLATE_Y + Math.round(((halfX - dx) / halfX) * 38);
    const xL = 88 - dx;
    const xR = 89 + dx;
    const hideCol = (dx % 6 < 2) ? P_HIDE_OCHRE : (dx % 6 < 4 ? P_HIDE_DARK : P_HIDE_WORN);
    g.box(xL, ry, 16, xL, ry + 2, 133, hideCol, 'roof_tile');
    g.box(xR, ry, 16, xR, ry + 2, 133, hideCol, 'roof_tile');
    g.box(xL, ry, 130, xL, ry + 2, 133, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xR, ry, 130, xR, ry + 2, 133, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xL, ry, 16, xL, ry + 2, 19, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xR, ry, 16, xR, ry + 2, 19, P_HIDE_CRIMSON, 'roof_tile');
    if (dx < halfX - 6 && ry > PLATE_Y + 2) {
      g.box(xL, PLATE_Y + 1, 125, xL, ry - 1, 126, P_TIMBER_DK, 'wood_planks');
      g.box(xR, PLATE_Y + 1, 125, xR, ry - 1, 126, P_TIMBER_DK, 'wood_planks');
      g.box(xL, PLATE_Y + 1, 22, xL, ry - 1, 24, P_TIMBER_DK, 'wood_planks');
      g.box(xR, PLATE_Y + 1, 22, xR, ry - 1, 24, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Heavy ridge spine beam
  g.box(86, 100, 14, 91, 104, 134, P_TIMBER_DK, 'wood_planks');
  // Front +Z Gable Tribal Horn Trophy & Glowing Rune Medallion
  g.box(86, 80, 126, 91, 85, 130, P_BONE_LIGHT, 'stone_masonry');
  g.box(88, 82, 128, 90, 84, 130, P_TOTEM_RUNE, 'emissive_rune');
  drawLine6Connected(g, 86, 83, 128, 70, 94, 131, P_BONE_LIGHT, 'stone_masonry', 3);
  drawLine6Connected(g, 91, 83, 128, 107, 94, 131, P_BONE_LIGHT, 'stone_masonry', 3);

  // 6. Four Colossal Bleached Beast-Rib External Arch Frames (100% 6-connected from y = 0!)
  for (const rz of [29, 61, 93, 122]) {
    g.box(13, 0, rz - 3, 22, 11, rz + 3, P_BASALT_DK, 'stone_masonry');
    g.box(155, 0, rz - 3, 165, 11, rz + 3, P_BASALT_DK, 'stone_masonry');
    g.box(14, 10, rz - 3, 21, 13, rz + 3, P_IRON_DK, 'forged_metal');
    g.box(157, 10, rz - 3, 163, 13, rz + 3, P_IRON_DK, 'forged_metal');

    drawLine6Connected(g, 16, 11, rz, 13, 45, rz, P_BONE_SHADE, 'stone_masonry', 4);
    drawLine6Connected(g, 13, 45, rz, 22, 74, rz, P_BONE_LIGHT, 'stone_masonry', 4);
    drawLine6Connected(g, 22, 74, rz, 54, 96, rz, P_BONE_LIGHT, 'stone_masonry', 4);
    drawLine6Connected(g, 54, 96, rz, 96, 109, rz, P_BONE_LIGHT, 'stone_masonry', 3);

    drawLine6Connected(g, 160, 11, rz, 163, 45, rz, P_BONE_SHADE, 'stone_masonry', 4);
    drawLine6Connected(g, 163, 45, rz, 154, 74, rz, P_BONE_LIGHT, 'stone_masonry', 4);
    drawLine6Connected(g, 154, 74, rz, 122, 96, rz, P_BONE_LIGHT, 'stone_masonry', 4);
    drawLine6Connected(g, 122, 96, rz, 80, 109, rz, P_BONE_LIGHT, 'stone_masonry', 3);

    g.box(86, 102, rz - 2, 91, 107, rz + 3, P_IRON_DK, 'forged_metal');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "butcher_rinse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 896,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "butcher_rinse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.063,
          y: 0.875,
          z: 3.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4252,
      }),
      Object.freeze({
        id: "butcher_rinse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.063,
          y: 1.025,
          z: 2.681,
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
    id: "butcher_rinse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.063,
      y: 1.125,
      z: 3.0625,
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
  sculptOrcRibButcherShed(g);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,7.375,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":3.55,"floorY":0,"ceiling":6.2687}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
