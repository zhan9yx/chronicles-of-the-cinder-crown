/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_orc_rib_butcher_shed.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c6_homeland_orc_rib_butcher_shed` - 骨架肉铺棚 (Bone-Frame Frontier Butcher Shed).
 *
 * Architectural craft:
 *  1. Ground-flush compacted steppe-earth & rough basalt stone plinth (`y = 0`,
 *     `groundOffsetY = 0`) spanned by 4 pairs of monumental 6-connected bleached
 *     beast-rib external arch frames crossing at the roof spine (`detached_cells = 0`).
 *  2. Front-right carved dark-basalt meat-washing stone trough sculpted strictly as a
 *     dry cavity (ZERO baked water_surface voxels); rinse pool and wooden keg spigot
 *     pour are declared via static top-level `waterLayout` v2.
 *  3. Front `+Z` semi-open butcher sales porch with oak chopping block, iron cleaver,
 *     hanging smoked haunch & forged butcher lantern, tribal brazier (`emissive_glow`),
 *     and bone-totem ward runes (`emissive_rune`).
 *  4. Enclosed rear smokehouse & salt-curing room with hollow stone hearth, bone-broth
 *     iron cauldron, continuous chimney flue, patched rawhide-and-timber roof, clan
 *     banners (`clothParts`), warm smokehouse glazing (`glassPanes`), and 4 local-space
 *     `kineticParts` (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_orc_rib_butcher_shed';

const VS = 0.1;
const DIM_X = 112;
const DIM_Y = 76;
const DIM_Z = 96;

// Exact occupied bounds: x = 4..107 (10.4m), z = 4..91 (8.8m)
const OCC_X0 = 4;
const OCC_X1 = 107;
const OCC_Z0 = 4;
const OCC_Z1 = 91;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 56.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 48.0
const CX = 56;
const CZ = 48;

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
const P_STONE_LIGHT = paint('ashlar', 0x847d72);
const P_BONE_LIGHT = paint('ashlar', 0xe2d8c3);
const P_BONE_SHADE = paint('ashlar', 0xc7bba3);
const P_TIMBER_DK = paint('timber', 0x473020);
const P_TIMBER_MID = paint('timber', 0x69472e);
const P_OAK_BLOCK = paint('timber', 0x8c623d);
const P_HIDE_OCHRE = paint('plaster', 0x915c36);
const P_HIDE_DARK = paint('plaster', 0x734629);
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
  a: 18,
  b: 93,
  c: 14,
  d: 58,
  mid: CX,
  grade: 4,
  plate: 39,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.5]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.4,
    z: toLocalZ(58),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'smokehouse_curing_room',
      name: '后室盐渍熏肉房',
      story: 1,
      floorY: 0.4,
      ceilingY: 3.9,
      bounds: Object.freeze({ minX: -3.5, maxX: 3.5, minZ: -3.2, maxZ: 0.8 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry basalt rinse trough + keg spigot pour, ZERO baked water voxels) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'butcher_rinse_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(79), toLocalZ(73)]),
        Object.freeze([toLocalX(94), toLocalZ(73)]),
        Object.freeze([toLocalX(94), toLocalZ(84)]),
        Object.freeze([toLocalX(79), toLocalZ(84)]),
      ]),
      bottomY: toLocalY(3),
      levelY: toLocalY(6.5),
      rimY: toLocalY(9),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'keg_spigot_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(86.5), toLocalY(12), toLocalZ(71.5)]),
      receiver: 'butcher_rinse_trough',
      landingXZ: Object.freeze([toLocalX(86.5), toLocalZ(75)]),
      widthM: 0.18,
    }),
  ]),
});

// ---- Glass Panes (4 warm amber smokehouse & porch windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(31), toLocalY(20), toLocalZ(58.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(80), toLocalY(20), toLocalZ(58.5)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(18.5), toLocalY(22), toLocalZ(38)]), size: Object.freeze([1.5, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffc87a, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(92.5), toLocalY(22), toLocalZ(38)]), size: Object.freeze([1.5, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffc87a, opacity: 0.46 }),
]);

// ---- Cloth Parts (4 ochre-red rawhide wind-flaps & clan banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(34), toLocalZ(80.5)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c3226, pin: 'top', amplitude: 0.09, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(40), toLocalY(34), toLocalZ(80.5)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x915c36, pin: 'top', amplitude: 0.09, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(72), toLocalY(34), toLocalZ(80.5)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x915c36, pin: 'top', amplitude: 0.09, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(87), toLocalY(34), toLocalZ(80.5)]), size: Object.freeze([0.85, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8c3226, pin: 'top', amplitude: 0.09, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hanging_smoked_haunch_left',
    node: 'hanging_smoked_haunch_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(32), toLocalY(33), toLocalZ(78)]),
    position: Object.freeze([toLocalX(32), toLocalY(33), toLocalZ(78)]),
    rangeRad: 0.16,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'forged_butcher_lantern',
    node: 'forged_butcher_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(78), toLocalY(33), toLocalZ(78)]),
    position: Object.freeze([toLocalX(78), toLocalY(33), toLocalZ(78)]),
    rangeRad: 0.18,
    speed: 1.5,
  }),
  Object.freeze({
    id: 'butcher_door_leaf',
    node: 'butcher_door_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(46), toLocalY(5), toLocalZ(57)]),
    position: Object.freeze([toLocalX(46), toLocalY(5), toLocalZ(57)]),
    rangeRad: 1.45,
    speed: 1.25,
  }),
  Object.freeze({
    id: 'bone_totem_sign',
    node: 'bone_totem_sign',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(18), toLocalY(43), toLocalZ(84)]),
    position: Object.freeze([toLocalX(18), toLocalY(43), toLocalZ(84)]),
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
    makeSocket('sock_butcher_door', toLocalX(56), toLocalY(4), toLocalZ(66), toLocalX(56), toLocalY(4), toLocalZ(59), toLocalX(56), toLocalY(4), toLocalZ(51), 'butcher_door_leaf'),
    makeSocket('sock_chopping_counter', toLocalX(32), toLocalY(4), toLocalZ(77), toLocalX(32), toLocalY(4), toLocalZ(73), toLocalX(32), toLocalY(4), toLocalZ(80)),
    makeSocket('sock_rinse_trough', toLocalX(72), toLocalY(4), toLocalZ(79), toLocalX(76), toLocalY(4), toLocalZ(79), toLocalX(70), toLocalY(4), toLocalZ(83)),
    makeSocket('sock_porch_bench', toLocalX(22), toLocalY(4), toLocalZ(85), toLocalX(22), toLocalY(4), toLocalZ(82), toLocalX(22), toLocalY(4), toLocalZ(88)),
    makeSocket('sock_brazier_light', toLocalX(16), toLocalY(2), toLocalZ(89), toLocalX(16), toLocalY(2), toLocalZ(86), toLocalX(16), toLocalY(2), toLocalZ(91)),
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
      at: Object.freeze([toLocalX(56), toLocalY(15), toLocalZ(57)]),
    }),
    Object.freeze({
      id: 'port_chopping_counter',
      kind: 'counter',
      socket: 'sock_chopping_counter',
      at: Object.freeze([toLocalX(32), toLocalY(13), toLocalZ(70)]),
    }),
    Object.freeze({
      id: 'port_rinse_trough',
      kind: 'water',
      socket: 'sock_rinse_trough',
      at: Object.freeze([toLocalX(86), toLocalY(7), toLocalZ(79)]),
    }),
    Object.freeze({
      id: 'port_hunter_bench',
      kind: 'seat',
      socket: 'sock_porch_bench',
      at: Object.freeze([toLocalX(22), toLocalY(9), toLocalZ(81)]),
    }),
    Object.freeze({
      id: 'port_tribal_brazier',
      kind: 'light',
      socket: 'sock_brazier_light',
      at: Object.freeze([toLocalX(16), toLocalY(13), toLocalZ(85)]),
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
  const sg = new VoxelCraftGrid(6, 11, 6, { voxelSizeMeters: VS });
  // Forged iron hook & chain
  sg.box(2, 8, 2, 3, 10, 3, P_IRON_DK, 'forged_metal');
  // Bone shank top
  sg.box(2, 6, 2, 3, 7, 3, P_BONE_LIGHT, 'stone_masonry');
  // Smoked haunch body
  sg.box(1, 2, 1, 4, 5, 4, P_SMOKED_MEAT, 'wood_planks');
  sg.box(2, 1, 2, 3, 1, 3, P_HIDE_DARK, 'wood_planks');
  sg.box(2, 0, 2, 3, 0, 3, P_BONE_SHADE, 'stone_masonry');
  return meshLocalGrid(sg, lodStep, 0, -1.05, 0);
}

function buildForgedLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_EMBER_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function buildButcherDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 22, 2, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 21, 1, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 2, 0, 9, 19, 1, P_TIMBER_MID, 'wood_planks');
  // Heavy horizontal iron strap bands
  sg.box(0, 4, 0, 10, 5, 1, P_IRON_DK, 'forged_metal');
  sg.box(0, 16, 0, 10, 17, 1, P_IRON_DK, 'forged_metal');
  sg.box(8, 10, 1, 9, 11, 1, P_BRONZE, 'forged_metal');
  // Shift +0.55 along X so left hinge sits at local x = 0
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBoneTotemSignBuffers(lodStep) {
  const sg = new VoxelCraftGrid(8, 10, 3, { voxelSizeMeters: VS });
  // Hanging iron chain
  sg.box(3, 8, 1, 4, 9, 1, P_IRON_DK, 'forged_metal');
  // Bone-framed wooden butcher cleaver sign
  sg.box(1, 2, 1, 6, 7, 1, P_TIMBER_MID, 'wood_planks');
  sg.box(0, 6, 1, 7, 7, 1, P_BONE_LIGHT, 'stone_masonry');
  sg.box(0, 2, 1, 7, 2, 1, P_BONE_LIGHT, 'stone_masonry');
  sg.box(2, 3, 1, 5, 5, 1, P_STEEL_BLADE, 'forged_metal');
  sg.box(3, 0, 1, 4, 1, 1, P_HIDE_CRIMSON, 'wood_planks');
  return meshLocalGrid(sg, lodStep, 0, -0.95, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pHaunch = [toLocalX(32), toLocalY(33), toLocalZ(78)];
  const pLantern = [toLocalX(78), toLocalY(33), toLocalZ(78)];
  const pDoor = [toLocalX(46), toLocalY(5), toLocalZ(57)];
  const pSign = [toLocalX(18), toLocalY(43), toLocalZ(84)];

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
  const FLOOR_Y = 4;
  const PLATE_Y = 39;

  // 1. Ground-flush Steppe Earth & Rough Stone Butcher Plinth (y = 0..4)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_STEPPE_DIRT, 'stone_masonry');
  g.box(12, 2, 12, 99, 3, 82, P_BASALT_DK, 'stone_masonry');
  g.box(13, FLOOR_Y, 13, 98, FLOOR_Y, 81, P_STONE_LIGHT, 'stone_masonry');
  // Front +Z stepped stone apron ramp (x = 42..69, z = 83..89)
  g.box(42, 2, 83, 69, 3, 85, P_BASALT_MID, 'stone_masonry');
  g.box(42, 2, 86, 69, 2, 89, P_STONE_LIGHT, 'stone_masonry');

  // 2. Dry-Cavity Carved Basalt Meat-Washing Trough & Water Keg (front-right x = 76..97, z = 70..87, ZERO baked water!)
  g.box(76, 2, 70, 97, 9, 87, P_BASALT_MID, 'stone_masonry');
  // Hollow dry trough cavity (x = 79..94, z = 73..84, y = 4..9), dry stone bottom at y = 3
  g.clearBox(79, 4, 73, 94, 9, 84);
  // Banded oak water keg resting behind trough with forged iron spigot (x = 84..89, z = 66..71, y = 5..16)
  g.box(84, 5, 66, 89, 16, 71, P_TIMBER_MID, 'wood_planks');
  g.box(83, 7, 66, 90, 8, 71, P_IRON_DK, 'forged_metal');
  g.box(83, 13, 66, 90, 14, 71, P_IRON_DK, 'forged_metal');
  g.box(86, 12, 71, 87, 13, 73, P_BRONZE, 'forged_metal');

  // 3. Rear Smokehouse & Salt-Curing Chamber (x = 18..93, z = 14..58, y = 5..39)
  // Rough basalt lower walls (y = 5..16) + heavy timber plank upper walls (y = 17..39)
  g.box(18, 5, 14, 93, 16, 58, P_BASALT_MID, 'stone_masonry');
  g.box(18, 17, 14, 93, PLATE_Y, 58, P_TIMBER_MID, 'wood_planks');
  // Carve walkable smokehouse interior (x = 21..90, z = 17..55, y = 5..38)
  g.clearBox(21, 5, 17, 90, 38, 55);
  // Heavy dark timber corner posts & mid-wall buttresses
  for (const tx of [18, 43, 68, 91]) {
    g.box(tx, 5, 56, tx + 2, PLATE_Y, 58, P_TIMBER_DK, 'wood_planks');
    g.box(tx, 5, 14, tx + 2, PLATE_Y, 16, P_TIMBER_DK, 'wood_planks');
  }
  for (const tz of [14, 35, 56]) {
    g.box(18, 5, tz, 20, PLATE_Y, tz + 2, P_TIMBER_DK, 'wood_planks');
    g.box(91, 5, tz, 93, PLATE_Y, tz + 2, P_TIMBER_DK, 'wood_planks');
  }

  // Front +Z Wide Smokehouse Doorway (clear opening x = 46..65, y = 5..29, z = 56..58)
  g.clearBox(46, 5, 56, 65, 29, 58);
  g.box(45, 30, 56, 66, 32, 59, P_TIMBER_DK, 'wood_planks');
  g.box(45, 5, 56, 46, 29, 59, P_IRON_DK, 'forged_metal');
  g.box(65, 5, 56, 66, 29, 59, P_IRON_DK, 'forged_metal');

  // Recessed barred windows on Front, West, East, and Back facades
  for (const [wx0, wx1] of [[25, 38], [73, 86]]) {
    g.clearBox(wx0, 15, 56, wx1, 25, 58);
    g.box(wx0 - 1, 14, 56, wx1 + 1, 14, 59, P_TIMBER_DK, 'wood_planks');
    g.box(Math.floor((wx0 + wx1) / 2), 15, 57, Math.floor((wx0 + wx1) / 2), 25, 57, P_IRON_DK, 'forged_metal');
  }
  g.clearBox(18, 17, 32, 20, 26, 44);
  g.box(19, 17, 38, 19, 26, 38, P_IRON_DK, 'forged_metal');
  g.clearBox(91, 17, 32, 93, 26, 44);
  g.box(92, 17, 38, 92, 26, 38, P_IRON_DK, 'forged_metal');
  g.clearBox(47, 17, 14, 64, 26, 16);
  g.box(55, 17, 15, 56, 26, 15, P_IRON_DK, 'forged_metal');

  // Interior Smokehouse Stone Hearth, Bone-Broth Cauldron & Chimney Flue (West-rear x = 21..35, z = 17..30)
  g.box(21, 5, 17, 35, 22, 29, P_BASALT_DK, 'stone_masonry');
  g.clearBox(24, 7, 25, 32, 16, 29);
  // Glowing hearth ember core (emissive_glow 3x2x3 >= 2x2x2)
  g.box(26, 7, 25, 30, 8, 27, P_EMBER_GLOW, 'emissive_glow');
  // Heavy iron bone-broth cauldron over embers
  g.box(25, 10, 24, 31, 14, 29, P_IRON_DK, 'forged_metal');
  // Continuous rugged basalt chimney stack rising cleanly through roof to y = 72
  g.box(23, 22, 18, 32, 72, 26, P_BASALT_MID, 'stone_masonry');
  g.box(22, 70, 17, 33, 72, 27, P_STONE_LIGHT, 'stone_masonry');

  // Interior East brine barrels & hanging smoked meat rack
  for (const bz of [24, 36, 48]) {
    g.box(83, 5, bz - 3, 89, 14, bz + 3, P_TIMBER_MID, 'wood_planks');
    g.box(83, 7, bz - 3, 89, 8, bz + 3, P_IRON_DK, 'forged_metal');
    g.box(83, 12, bz - 3, 89, 13, bz + 3, P_IRON_DK, 'forged_metal');
  }

  // 4. Front +Z Open Butcher Sales Porch (z = 59..80, y = 5..39)
  for (const px of [18, 43, 68, 93]) {
    g.box(px - 1, 5, 77, px + 1, PLATE_Y, 79, P_TIMBER_DK, 'wood_planks');
    // Iron base collar & upper cross-brace
    g.box(px - 1, 5, 77, px + 1, 7, 79, P_IRON_DK, 'forged_metal');
    drawLine6Connected(g, px, 31, 77, px, 38, 70, P_TIMBER_MID, 'wood_planks', 2);
  }
  // Overhead front butcher beam & iron hook rail
  g.box(16, 33, 77, 95, 35, 79, P_TIMBER_DK, 'wood_planks');
  g.box(16, 37, 77, 95, PLATE_Y, 79, P_TIMBER_DK, 'wood_planks');
  // Cantilever sign pole on front-left for kinetic bone_totem_sign (x = 17..19, y = 43..44, z = 78..85)
  g.box(17, 43, 78, 19, 44, 85, P_TIMBER_DK, 'wood_planks');

  // Left-front Butcher Counter, Banded Oak Chopping Block & Steel Cleaver (x = 22..41, z = 65..72)
  g.box(22, 5, 65, 41, 13, 72, P_TIMBER_MID, 'wood_planks');
  g.box(21, 14, 64, 42, 14, 73, P_OAK_BLOCK, 'wood_planks');
  // Thick round-ish banded oak chopping stump on counter right
  g.box(34, 15, 66, 40, 17, 71, P_OAK_BLOCK, 'wood_planks');
  g.box(34, 16, 66, 40, 16, 71, P_IRON_DK, 'forged_metal');
  // Forged steel cleaver blade embedded upright in chopping block
  g.box(36, 18, 68, 39, 20, 68, P_STEEL_BLADE, 'forged_metal');
  g.box(35, 19, 68, 36, 19, 68, P_TIMBER_DK, 'wood_planks');

  // Front-left Tribal Iron Brazier (emissive_glow 2x2x2) & Bone-Totem Ward Pillar (emissive_rune 2x2x2)
  g.box(14, 2, 83, 18, 12, 87, P_IRON_DK, 'forged_metal');
  g.box(13, 11, 82, 19, 13, 88, P_IRON_DK, 'forged_metal');
  g.box(15, 12, 84, 17, 14, 86, P_EMBER_GLOW, 'emissive_glow');
  // Bone-totem pillar beside brazier (x = 14..17, z = 77..80, y = 5..24)
  g.box(14, 5, 77, 17, 23, 80, P_BONE_SHADE, 'stone_masonry');
  g.box(15, 16, 79, 16, 17, 80, P_TOTEM_RUNE, 'emissive_rune');
  // Hunter log bench on front-left edge (x = 20..30, z = 80..82, y = 5..9)
  g.box(20, 8, 80, 30, 9, 82, P_OAK_BLOCK, 'wood_planks');
  g.box(21, 5, 80, 22, 7, 82, P_TIMBER_DK, 'wood_planks');
  g.box(28, 5, 80, 29, 7, 82, P_TIMBER_DK, 'wood_planks');

  // 5. Layered Tanned Rawhide & Timber Shed Roof (x = 14..97, z = 10..84, y = 39..64)
  const halfX = 42; // x = 14..98 centered at CX = 56
  for (let dx = 0; dx <= halfX; dx += 1) {
    const ry = PLATE_Y + Math.round(((halfX - dx) / halfX) * 24);
    const xL = 55 - dx;
    const xR = 56 + dx;
    const hideCol = (dx % 4 < 2) ? P_HIDE_OCHRE : P_HIDE_DARK;
    g.box(xL, ry, 10, xL, ry + 1, 83, hideCol, 'roof_tile');
    g.box(xR, ry, 10, xR, ry + 1, 83, hideCol, 'roof_tile');
    // Crimson-dyed leather trim strips along front & rear eaves
    g.box(xL, ry, 81, xL, ry + 1, 83, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xR, ry, 81, xR, ry + 1, 83, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xL, ry, 10, xL, ry + 1, 12, P_HIDE_CRIMSON, 'roof_tile');
    g.box(xR, ry, 10, xR, ry + 1, 12, P_HIDE_CRIMSON, 'roof_tile');
    // Solid gable timber infill on Front (+Z at z = 78..79) & Back (-Z at z = 14..15)
    if (dx < halfX - 4 && ry > PLATE_Y + 1) {
      g.box(xL, PLATE_Y + 1, 78, xL, ry - 1, 79, P_TIMBER_DK, 'wood_planks');
      g.box(xR, PLATE_Y + 1, 78, xR, ry - 1, 79, P_TIMBER_DK, 'wood_planks');
      g.box(xL, PLATE_Y + 1, 14, xL, ry - 1, 15, P_TIMBER_DK, 'wood_planks');
      g.box(xR, PLATE_Y + 1, 14, xR, ry - 1, 15, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Heavy ridge spine beam
  g.box(54, 63, 9, 57, 65, 84, P_TIMBER_DK, 'wood_planks');
  // Front +Z Gable Tribal Horn Trophy & Glowing Rune Medallion (emissive_rune 2x2x2)
  g.box(54, 50, 79, 57, 53, 81, P_BONE_LIGHT, 'stone_masonry');
  g.box(55, 51, 80, 56, 52, 81, P_TOTEM_RUNE, 'emissive_rune');
  drawLine6Connected(g, 54, 52, 80, 44, 59, 82, P_BONE_LIGHT, 'stone_masonry', 2);
  drawLine6Connected(g, 57, 52, 80, 67, 59, 82, P_BONE_LIGHT, 'stone_masonry', 2);

  // 6. Four Colossal Bleached Beast-Rib External Arch Frames (100% 6-connected from y = 0!)
  for (const rz of [18, 38, 58, 76]) {
    // Heavy stone-and-iron rib socket bases grounded at y = 0..7
    g.box(8, 0, rz - 2, 14, 7, rz + 2, P_BASALT_DK, 'stone_masonry');
    g.box(97, 0, rz - 2, 103, 7, rz + 2, P_BASALT_DK, 'stone_masonry');
    g.box(9, 6, rz - 2, 13, 8, rz + 2, P_IRON_DK, 'forged_metal');
    g.box(98, 6, rz - 2, 102, 8, rz + 2, P_IRON_DK, 'forged_metal');

    // Left colossal curved beast rib curving outward -> up -> inward across the ridge spine!
    drawLine6Connected(g, 10, 7, rz, 8, 28, rz, P_BONE_SHADE, 'stone_masonry', 3);
    drawLine6Connected(g, 8, 28, rz, 14, 46, rz, P_BONE_LIGHT, 'stone_masonry', 3);
    drawLine6Connected(g, 14, 46, rz, 34, 60, rz, P_BONE_LIGHT, 'stone_masonry', 3);
    drawLine6Connected(g, 34, 60, rz, 60, 68, rz, P_BONE_LIGHT, 'stone_masonry', 2);

    // Right colossal curved beast rib mirroring across ridge spine!
    drawLine6Connected(g, 100, 7, rz, 102, 28, rz, P_BONE_SHADE, 'stone_masonry', 3);
    drawLine6Connected(g, 102, 28, rz, 96, 46, rz, P_BONE_LIGHT, 'stone_masonry', 3);
    drawLine6Connected(g, 96, 46, rz, 76, 60, rz, P_BONE_LIGHT, 'stone_masonry', 3);
    drawLine6Connected(g, 76, 60, rz, 50, 68, rz, P_BONE_LIGHT, 'stone_masonry', 2);

    // Iron lashing collar where the twin ribs cross at the spine
    g.box(54, 64, rz - 1, 57, 67, rz + 2, P_IRON_DK, 'forged_metal');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptOrcRibButcherShed(g);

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
