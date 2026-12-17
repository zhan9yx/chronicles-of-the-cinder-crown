/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_magma_shield_basalt_shelter.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c11_trp_magma_shield_basalt_shelter` - 熔岩隔热石帐 (Magma Stratum Insulated Basalt Shelter).
 *
 * Architectural craft:
 *  1. Ground-flush stepped volcanic basalt blast plinth (`y = 0`, `groundOffsetY = 0`)
 *     with sloped thermal embankments, front `+Z` broad basalt approach stairs, iron-grated
 *     magma-fissure heat vents (`emissive_glow` >= 2x2x2), and a rear dry-cavity carved
 *     basalt cooling basin fed by a bronze condenser return spout (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Double-walled basalt ashlar and pale mica-insulated thermal bunker (`+Z` main blast
 *     portal) with four complete facades, angled corner heat-shield buttresses, 8 iron-framed
 *     armored mica-glass viewport panes (`glassPanes`), recessed cyan cooling rune shields
 *     (`emissive_rune` >= 2x2x2), bronze-ribbed vaulted basalt roof, and a central thermal
 *     exhaust cupola housing a glowing heat-dissipation beacon core (`detached_cells = 0`).
 *  3. Interior expedition refuge with double-tier bunks, heat-resistant gear workbench, and
 *     central mica-and-bronze cooling console; 6 water-soaked canvas curtains and thermal
 *     warning banners (`clothParts`); and 4 pivot-centered local-space `kineticParts`
 *     (`blast_shield_door`, `roof_heat_exhaust_fan`, and twin hanging porch cold-beacons).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_magma_shield_basalt_shelter';

const VS = 0.1;
const DIM_X = 124;
const DIM_Y = 78;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..119 (11.6m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 119;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 62.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 62;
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
const P_BASALT_DEEP = paint('ashlar', 0x26292e);
const P_BASALT_DK = paint('ashlar', 0x353941);
const P_BASALT_MID = paint('ashlar', 0x484e57);
const P_BASALT_LT = paint('ashlar', 0x626973);
const P_MICA_INSUL = paint('plaster', 0xc9c2b2);
const P_MICA_TRIM = paint('plaster', 0xa8a090);
const P_BRONZE_DK = paint('metal', 0x735229);
const P_BRONZE = paint('metal', 0xb0803c);
const P_BRONZE_BR = paint('metal', 0xd6a452);
const P_IRON_DK = paint('metal', 0x252830);
const P_COPPER_PIPE = paint('metal', 0x9c5a3c);
const P_ROOF_BASALT = paint('tile', 0x30363f);
const P_ROOF_BRONZE = paint('tile', 0x8a6434);
const P_TIMBER_BUNK = paint('timber', 0x6b4c35);
const P_BEDDING_COOL = paint('silk', 0x4e7a82);
const P_CANVAS_WET = paint('silk', 0x456b73);
const P_MAGMA_GLOW = paint('metal', 0xff7b29);
const P_COLD_RUNE = paint('metal', 0x52e5ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 1103,
  name: '熔岩隔热石帐',
  nameEn: 'Magma Stratum Insulated Basalt Shelter',
  lore: '双层玄武岩夹云母隔热板抵御熔岩层炙浪，拱顶覆反光青铜散热肋瓦，后侧设干槽冷却水池与冷凝回水管，门廊垂挂浸水厚帆布帘与冷光信标灯。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_safe_camp',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['deepwell_safe_camp', 'magma_stratum', 'insulated_shelter', 'basalt_roof']),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 105,
  c: 24,
  d: 81,
  mid: CX,
  grade: 5,
  plate: 44,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.9]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(81),
    widthMeters: 2.0,
    heightMeters: 2.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'magma_insulated_refuge_hall',
      name: '熔岩隔热庇护主厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.4,
      bounds: Object.freeze({ minX: -3.9, maxX: 3.9, minZ: -2.4, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: rear dry-cavity basalt thermal cooling basin + condenser pour) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'thermal_cooling_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(48), toLocalZ(11)]),
        Object.freeze([toLocalX(75), toLocalZ(11)]),
        Object.freeze([toLocalX(75), toLocalZ(19)]),
        Object.freeze([toLocalX(48), toLocalZ(19)]),
      ]),
      bottomY: toLocalY(3),
      levelY: toLocalY(8),
      rimY: toLocalY(11),
      waveM: 0.018,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'condenser_return_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(61.5), toLocalY(13), toLocalZ(19)]),
      receiver: 'thermal_cooling_basin',
      landingXZ: Object.freeze([toLocalX(61.5), toLocalZ(16)]),
      widthM: 0.22,
    }),
  ]),
});

// ---- Glass Panes (8 iron-framed armored mica-glass viewports across all 4 facades, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(23), toLocalZ(78.5)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(88), toLocalY(23), toLocalZ(78.5)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(23), toLocalZ(26.5)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(88), toLocalY(23), toLocalZ(26.5)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(23), toLocalZ(42)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(23), toLocalZ(63)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(23), toLocalZ(42)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(23), toLocalZ(63)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 water-soaked fireproof canvas curtains & thermal warning pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(55.5), toLocalY(31), toLocalZ(82.2)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(67.5), toLocalY(31), toLocalZ(82.2)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(44), toLocalY(34), toLocalZ(91.6)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb05c2e, pin: 'top', amplitude: 0.09, phase: 2.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(79), toLocalY(34), toLocalZ(91.6)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb05c2e, pin: 'top', amplitude: 0.09, phase: 3.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(17), toLocalY(35), toLocalZ(52)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.08, phase: 4.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(106), toLocalY(35), toLocalZ(52)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.08, phase: 5.2 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'blast_shield_door',
    node: 'blast_shield_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(52), toLocalY(18), toLocalZ(78.5)]),
    position: Object.freeze([toLocalX(52), toLocalY(18), toLocalZ(78.5)]),
    rangeRad: 1.55,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'roof_heat_exhaust_fan',
    node: 'roof_heat_exhaust_fan',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(62), toLocalY(68), toLocalZ(52)]),
    position: Object.freeze([toLocalX(62), toLocalY(68), toLocalZ(52)]),
    rangeRad: 6.28,
    speed: 1.85,
  }),
  Object.freeze({
    id: 'front_beacon_lantern_left',
    node: 'front_beacon_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(46.5), toLocalY(34), toLocalZ(88)]),
    position: Object.freeze([toLocalX(46.5), toLocalY(34), toLocalZ(88)]),
    rangeRad: 0.14,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'front_beacon_lantern_right',
    node: 'front_beacon_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(76.5), toLocalY(34), toLocalZ(88)]),
    position: Object.freeze([toLocalX(76.5), toLocalY(34), toLocalZ(88)]),
    rangeRad: 0.14,
    speed: 1.48,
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
    makeSocket('sock_blast_door', toLocalX(62), toLocalY(5), toLocalZ(90), toLocalX(62), toLocalY(5), toLocalZ(82), toLocalX(62), toLocalY(5), toLocalZ(70), 'blast_shield_door'),
    makeSocket('sock_thermal_console', toLocalX(62), toLocalY(5), toLocalZ(56), toLocalX(62), toLocalY(5), toLocalZ(48), toLocalX(62), toLocalY(5), toLocalZ(58), 'roof_heat_exhaust_fan'),
    makeSocket('sock_refuge_bunk', toLocalX(40), toLocalY(5), toLocalZ(52), toLocalX(33), toLocalY(5), toLocalZ(52), toLocalX(42), toLocalY(5), toLocalZ(52)),
    makeSocket('sock_gear_workbench', toLocalX(84), toLocalY(5), toLocalZ(52), toLocalX(90), toLocalY(5), toLocalZ(52), toLocalX(82), toLocalY(5), toLocalZ(52)),
    makeSocket('sock_cooling_basin', toLocalX(42), toLocalY(5), toLocalZ(15), toLocalX(47), toLocalY(5), toLocalZ(15), toLocalX(38), toLocalY(5), toLocalZ(15)),
    makeSocket('sock_porch_beacon', toLocalX(50), toLocalY(5), toLocalZ(90), toLocalX(48), toLocalY(5), toLocalZ(87), toLocalX(52), toLocalY(5), toLocalZ(93)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_shelter_blast_door',
      kind: 'door',
      socket: 'sock_blast_door',
      node: 'blast_shield_door',
      at: Object.freeze([toLocalX(62), toLocalY(18), toLocalZ(78.5)]),
    }),
    Object.freeze({
      id: 'port_thermal_core_control',
      kind: 'control',
      socket: 'sock_thermal_console',
      node: 'roof_heat_exhaust_fan',
      at: Object.freeze([toLocalX(62), toLocalY(16), toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'port_refuge_bunk',
      kind: 'seat',
      socket: 'sock_refuge_bunk',
      at: Object.freeze([toLocalX(30), toLocalY(10), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'port_gear_workbench',
      kind: 'counter',
      socket: 'sock_gear_workbench',
      at: Object.freeze([toLocalX(94), toLocalY(13), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'port_cooling_basin',
      kind: 'water',
      socket: 'sock_cooling_basin',
      at: Object.freeze([toLocalX(61.5), toLocalY(8), toLocalZ(15)]),
    }),
    Object.freeze({
      id: 'port_porch_beacon_light',
      kind: 'light',
      socket: 'sock_porch_beacon',
      at: Object.freeze([toLocalX(46.5), toLocalY(31), toLocalZ(88)]),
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

function buildBlastShieldDoorBuffers(lodStep) {
  // Heavy bronze-banded basalt-and-mica thermal blast door (19x24x3 -> 1.9m x 2.4m x 0.3m)
  // Left hinge sits strictly at local x = 0, centered vertically around y = 0.
  const sg = new VoxelCraftGrid(19, 24, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 18, 23, 2, P_IRON_DK, 'forged_metal');
  sg.box(2, 2, 0, 16, 21, 2, P_BASALT_MID, 'stone_masonry');
  sg.box(0, 0, 0, 18, 1, 2, P_BRONZE_DK, 'forged_metal');
  sg.box(0, 11, 0, 18, 12, 2, P_BRONZE, 'forged_metal');
  sg.box(0, 22, 0, 18, 23, 2, P_BRONZE_DK, 'forged_metal');
  // Central cyan thermal-seal rune core on door face (emissive_rune 3x4x3)
  sg.box(8, 14, 0, 10, 17, 2, P_COLD_RUNE, 'emissive_rune');
  // Bronze latch bar on right edge
  sg.box(15, 9, 0, 17, 13, 2, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.95, -1.2, 0);
}

function buildRoofExhaustFanBuffers(lodStep) {
  // Symmetric 20x4x20 4-blade bronze heat-exhaust rotor centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(20, 4, 20, { voxelSizeMeters: VS });
  sg.box(8, 0, 8, 11, 3, 11, P_BRONZE_BR, 'forged_metal');
  sg.box(9, 1, 9, 10, 2, 10, P_COLD_RUNE, 'emissive_rune');
  sg.box(1, 1, 8, 18, 2, 11, P_BRONZE, 'forged_metal');
  sg.box(8, 1, 1, 11, 2, 18, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildColdBeaconLanternBuffers(lodStep) {
  // Hanging bronze-caged cold-light sanctuary lantern centered at local X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_COLD_RUNE, 'emissive_rune');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(52), toLocalY(18), toLocalZ(78.5)];
  const pFan = [toLocalX(62), toLocalY(68), toLocalZ(52)];
  const pLampL = [toLocalX(46.5), toLocalY(34), toLocalZ(88)];
  const pLampR = [toLocalX(76.5), toLocalY(34), toLocalZ(88)];

  handle.object3D.children.push(
    {
      name: 'blast_shield_door',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildBlastShieldDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'roof_heat_exhaust_fan',
      isBone: true,
      position: pFan,
      pivot: pFan,
      rotation: [0, 0, 0],
      buffers: buildRoofExhaustFanBuffers(lodStep),
      children: [],
    },
    {
      name: 'front_beacon_lantern_left',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildColdBeaconLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'front_beacon_lantern_right',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildColdBeaconLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptMagmaShieldBasaltShelter(g) {
  const FLOOR_Y = 5;
  const PLATE_Y = 44;

  // 1. Ground-flush Stepped Volcanic Basalt Blast Plinth & Thermal Embankments (y = 0..5)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(10, 2, 18, 113, 3, 94, P_BASALT_DK, 'stone_masonry');
  g.box(15, 4, 22, 108, FLOOR_Y, 90, P_BASALT_MID, 'stone_masonry');

  // Front (+Z) broad stepped basalt approach stairs (x = 49..74, z = 90..98)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(49, 2, 91 + s * 2, 74, Math.max(2, sy), 92 + s * 2, (s % 2 === 0) ? P_BASALT_LT : P_BASALT_MID, 'stone_masonry');
  }

  // Front-left & Front-right Magma-Stratum Grated Fissure Heat Vents (emissive_glow >= 2x2x2)
  for (const fx of [18, 93]) {
    g.box(fx, 2, 84, fx + 11, 5, 92, P_BASALT_DEEP, 'stone_masonry');
    g.clearBox(fx + 2, 4, 86, fx + 9, 5, 90);
    g.box(fx + 2, 3, 86, fx + 9, 4, 90, P_MAGMA_GLOW, 'emissive_glow');
    // Heavy forged-iron grate bars spanning over the glowing magma fissure
    for (let gx = fx + 2; gx <= fx + 9; gx += 3) {
      g.box(gx, 5, 85, gx, 5, 91, P_IRON_DK, 'forged_metal');
    }
    g.box(fx + 1, 5, 85, fx + 10, 5, 85, P_IRON_DK, 'forged_metal');
    g.box(fx + 1, 5, 91, fx + 10, 5, 91, P_IRON_DK, 'forged_metal');
  }

  // 2. Rear Dry-Cavity Carved Basalt Thermal Cooling Basin (x = 44..79, z = 7..23, y = 2..11, ZERO baked water!)
  g.box(44, 2, 7, 79, 11, 23, P_BASALT_DK, 'stone_masonry');
  g.box(45, 11, 8, 78, 11, 22, P_BASALT_LT, 'stone_masonry');
  g.clearBox(48, 3, 11, 75, 11, 19);
  // Bronze heat-exchanger condenser return pipe emerging solidly from rear wall (z = 24) to basin spout (z = 19)
  g.box(59, 12, 19, 64, 15, 25, P_COPPER_PIPE, 'forged_metal');
  g.box(60, 12, 18, 63, 14, 19, P_BRONZE_BR, 'forged_metal');
  // Twin exterior vertical copper heat-exchange pipes flanking rear wall
  for (const px of [48, 73]) {
    g.box(px, 6, 21, px + 2, 34, 24, P_COPPER_PIPE, 'forged_metal');
    g.box(px - 1, 16, 21, px + 3, 17, 24, P_BRONZE, 'forged_metal');
    g.box(px - 1, 28, 21, px + 3, 29, 24, P_BRONZE, 'forged_metal');
  }

  // 3. Double-Walled Basalt & Mica Insulated Shelter Bunker (x = 18..105, z = 24..81, y = 6..44)
  g.box(18, 6, 24, 105, PLATE_Y, 81, P_BASALT_MID, 'stone_masonry');
  // Hollow interior sanctuary chamber
  g.clearBox(23, 6, 29, 100, PLATE_Y - 1, 76);

  // Pale horizontal mica-insulation heat-barrier courses wrapping all 4 facades
  for (const my of [13, 26, 39]) {
    g.box(18, my, 24, 105, my + 1, 25, P_MICA_INSUL, 'plaster_wall');
    g.box(18, my, 80, 105, my + 1, 81, P_MICA_INSUL, 'plaster_wall');
    g.box(18, my, 24, 19, my + 1, 81, P_MICA_INSUL, 'plaster_wall');
    g.box(104, my, 24, 105, my + 1, 81, P_MICA_INSUL, 'plaster_wall');
  }

  // Four Heavy Stepped Corner Heat-Shield Buttresses (with bronze armor caps & cyan cooling runes)
  for (const bx of [14, 101]) {
    for (const bz of [20, 77]) {
      g.box(bx, 4, bz, bx + 8, 24, bz + 8, P_BASALT_DK, 'stone_masonry');
      g.box(bx + 1, 25, bz + 1, bx + 7, 44, bz + 7, P_BASALT_MID, 'stone_masonry');
      g.box(bx, 42, bz, bx + 8, 44, bz + 8, P_BRONZE_DK, 'forged_metal');
      const rx = bx < CX ? bx : bx + 7;
      const rz = bz < CZ ? bz : bz + 7;
      g.box(rx, 16, rz, rx + 1, 22, rz + 1, P_COLD_RUNE, 'emissive_rune');
    }
  }

  // Front (+Z) Main Thermal Blast Portal (x = 52..71, y = 6..31, z = 76..81)
  g.clearBox(52, 6, 76, 71, 31, 81);
  // Heavy bronze-armored portal surround & lintel
  g.box(49, 6, 80, 51, 33, 82, P_BRONZE_DK, 'forged_metal');
  g.box(72, 6, 80, 74, 33, 82, P_BRONZE_DK, 'forged_metal');
  g.box(48, 32, 80, 75, 34, 83, P_BRONZE, 'forged_metal');
  // Recessed glowing cyan heat-dissipation rune shields flanking front portal (emissive_rune >= 2x2x2)
  g.box(44, 16, 81, 47, 23, 82, P_COLD_RUNE, 'emissive_rune');
  g.box(76, 16, 81, 79, 23, 82, P_COLD_RUNE, 'emissive_rune');

  // Front (+Z) Bronze-Plated Thermal Entry Canopy & Twin Porch Piers (x = 42..81, z = 81..91)
  for (const px of [44, 74]) {
    g.box(px, 6, 86, px + 5, 34, 90, P_BASALT_DK, 'stone_masonry');
    g.box(px - 1, 6, 85, px + 6, 9, 91, P_BASALT_DEEP, 'stone_masonry');
    g.box(px - 1, 32, 85, px + 6, 34, 91, P_BRONZE_DK, 'forged_metal');
  }
  g.box(42, 35, 81, 81, 37, 91, P_ROOF_BRONZE, 'roof_tile');
  g.box(44, 38, 81, 79, 39, 89, P_BRONZE, 'forged_metal');
  // Canopy front crest cooling beacon (emissive_rune 4x3x2)
  g.box(60, 36, 90, 63, 38, 91, P_COLD_RUNE, 'emissive_rune');

  // Eight Through-Wall Iron-Framed Armored Mica-Glass Viewports across all 4 facades
  for (const wx of [29, 82]) {
    // Front (+Z) viewports
    g.clearBox(wx, 19, 76, wx + 12, 27, 81);
    g.box(wx - 1, 18, 79, wx + 13, 18, 82, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 28, 79, wx + 13, 28, 82, P_IRON_DK, 'forged_metal');
    g.box(wx + 6, 19, 80, wx + 6, 27, 81, P_IRON_DK, 'forged_metal');
    // Rear (-Z) viewports
    g.clearBox(wx, 19, 24, wx + 12, 27, 29);
    g.box(wx - 1, 18, 23, wx + 13, 18, 26, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 28, 23, wx + 13, 28, 26, P_IRON_DK, 'forged_metal');
    g.box(wx + 6, 19, 24, wx + 6, 27, 25, P_IRON_DK, 'forged_metal');
  }
  for (const wz of [36, 57]) {
    // West (-X) viewports
    g.clearBox(18, 19, wz, 23, 27, wz + 11);
    g.box(17, 18, wz - 1, 20, 18, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(17, 28, wz - 1, 20, 28, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(18, 19, wz + 5, 19, 27, wz + 6, P_IRON_DK, 'forged_metal');
    // East (+X) viewports
    g.clearBox(100, 19, wz, 105, 27, wz + 11);
    g.box(103, 18, wz - 1, 106, 18, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(103, 28, wz - 1, 106, 28, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(104, 19, wz + 5, 105, 27, wz + 6, P_IRON_DK, 'forged_metal');
  }

  // 4. Interior Refuge Furnishings (y = 6..26)
  // Inlaid copper floor grounding strips
  g.box(26, FLOOR_Y, 51, 97, FLOOR_Y, 53, P_COPPER_PIPE, 'forged_metal');
  g.box(61, FLOOR_Y, 31, 63, FLOOR_Y, 74, P_COPPER_PIPE, 'forged_metal');

  // West wall: double-tier expedition refuge bunks (x = 24..34, z = 40..64)
  g.box(24, 6, 40, 26, 23, 42, P_TIMBER_BUNK, 'wood_planks');
  g.box(24, 6, 62, 26, 23, 64, P_TIMBER_BUNK, 'wood_planks');
  g.box(32, 6, 40, 34, 23, 42, P_TIMBER_BUNK, 'wood_planks');
  g.box(32, 6, 62, 34, 23, 64, P_TIMBER_BUNK, 'wood_planks');
  g.box(24, 10, 40, 34, 11, 64, P_TIMBER_BUNK, 'wood_planks');
  g.box(25, 12, 42, 33, 13, 62, P_BEDDING_COOL, 'fabric');
  g.box(24, 20, 40, 34, 21, 64, P_TIMBER_BUNK, 'wood_planks');
  g.box(25, 22, 42, 33, 23, 62, P_BEDDING_COOL, 'fabric');

  // East wall: armored heat-resistant gear workbench & supply chest (x = 90..99, z = 38..66)
  g.box(90, 6, 38, 99, 13, 66, P_BASALT_DK, 'stone_masonry');
  g.box(89, 14, 37, 99, 15, 67, P_BRONZE_DK, 'forged_metal');
  g.box(92, 16, 41, 97, 20, 47, P_TIMBER_BUNK, 'wood_planks');

  // Center-back: Octagonal Mica & Bronze Thermal Cooling Core Console (x = 55..68, z = 36..49, y = 6..26)
  g.box(55, 6, 36, 68, 12, 49, P_BASALT_DK, 'stone_masonry');
  g.box(57, 13, 38, 66, 20, 47, P_MICA_TRIM, 'plaster_wall');
  g.box(59, 15, 40, 64, 22, 45, P_COLD_RUNE, 'emissive_rune');
  g.box(58, 23, 39, 65, 25, 46, P_BRONZE, 'forged_metal');

  // 5. Vaulted Basalt Roof with Reflective Bronze Heat-Dissipation Ribs (y = 44..64)
  // Overhanging bronze-edged thermal eaves cornice
  g.box(14, 44, 20, 109, 46, 85, P_ROOF_BASALT, 'roof_tile');
  g.box(14, 44, 20, 109, 44, 21, P_BRONZE, 'forged_metal');
  g.box(14, 44, 84, 109, 44, 85, P_BRONZE, 'forged_metal');
  g.clearBox(23, 44, 29, 100, 46, 76);

  // Six-tiered vaulted basalt & bronze-ribbed roof rising to y = 64
  for (let tier = 0; tier < 6; tier += 1) {
    const ry0 = 47 + tier * 3;
    const ry1 = ry0 + 2;
    const zPad = tier * 4;
    const xPad = tier * 2;
    const x0 = 16 + xPad;
    const x1 = 107 - xPad;
    const z0 = 22 + zPad;
    const z1 = 83 - zPad;
    g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_ROOF_BASALT : P_BASALT_MID, 'roof_tile');
    // Five bold transverse reflective bronze cooling ribs spanning front-to-back across the vault
    for (const ribX of [24, 43, 61, 80, 99]) {
      if (ribX >= x0 && ribX + 2 <= x1) {
        g.box(ribX, ry0, z0 - 1, ribX + 2, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
      }
    }
    if (tier < 4 && x0 + 5 < x1 - 5 && z0 + 5 < z1 - 5) {
      g.clearBox(x0 + 5, ry0, z0 + 5, x1 - 5, ry1, z1 - 5);
    }
  }

  // 6. Central Raised Thermal Exhaust Louver Cupola & Heat-Dissipation Beacon Core (y = 62..74, 100% 6-connected)
  g.box(48, 62, 40, 75, 70, 64, P_BASALT_DK, 'stone_masonry');
  g.clearBox(52, 64, 44, 71, 69, 60);
  // Four cardinal exhaust louver openings
  g.clearBox(55, 65, 60, 68, 69, 64);
  g.clearBox(55, 65, 40, 68, 69, 44);
  g.clearBox(48, 65, 47, 52, 69, 57);
  g.clearBox(71, 65, 47, 75, 69, 57);
  // Cupola bronze cap & glowing dual-tone beacon crown (y = 70..74)
  g.box(46, 70, 38, 77, 71, 66, P_BRONZE_DK, 'forged_metal');
  g.box(52, 72, 44, 71, 72, 60, P_BRONZE, 'forged_metal');
  g.box(59, 73, 49, 64, 74, 54, P_COLD_RUNE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptMagmaShieldBasaltShelter(g);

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
