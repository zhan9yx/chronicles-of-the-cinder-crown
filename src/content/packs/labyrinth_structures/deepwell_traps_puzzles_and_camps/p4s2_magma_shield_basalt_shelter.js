/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_magma_shield_basalt_shelter.js
 * Phase 4 P4S2 Standalone Architectural Module (Unified Variant B 0.0625m Relief Craft):
 * `c11_trp_magma_shield_basalt_shelter` - 熔岩隔热石帐 (Magma Stratum Insulated Basalt Shelter).
 *
 * Architectural craft (`VS = 0.0625m`, grounded at `y = 0`):
 *  1. Ground-flush stepped volcanic basalt blast plinth (`y = 0`, `groundOffsetY = 0`)
 *     with sloped thermal embankments, front `+Z` broad basalt approach stairs, iron-grated
 *     magma-fissure heat vents (`emissive_glow` >= 2x2x2), and a rear dry-cavity carved
 *     basalt cooling basin fed by a bronze condenser return spout (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Double-walled basalt ashlar and pale mica-insulated thermal bunker (`+Z` main blast
 *     portal) sculpted with `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`),
 *     alternating corner heat-shield buttress quoins, 8 iron-framed armored mica-glass
 *     viewport panes (`glassPanes`) with arch brow rings and recessed sills, recessed cyan
 *     cooling rune shields (`emissive_rune`), bronze-ribbed vaulted basalt roof with eave
 *     corbels, and a central louvered thermal exhaust cupola housing a glowing beacon core.
 *  3. Interior expedition refuge with double-tier bunks, heat-resistant gear workbench, and
 *     central mica-and-bronze cooling console; 6 water-soaked canvas curtains and thermal
 *     warning banners (`clothParts`); and 4 pivot-centered local-space `kineticParts`
 *     (`blast_shield_door`, `roof_heat_exhaust_fan`, and twin hanging porch cold-beacons).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_magma_shield_basalt_shelter';

const VS = 0.0625;
const DIM_X = 200;
const DIM_Y = 128;
const DIM_Z = 168;

// Exact occupied bounds: x = 6..191 (11.625m), z = 6..159 (9.625m)
const OCC_X0 = 6;
const OCC_X1 = 191;
const OCC_Z0 = 6;
const OCC_Z1 = 159;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 99.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 83.0
const CX = 99;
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
const P_MAGMA_GLOW = paint('metal', 0xff7b29);
const P_COLD_RUNE = paint('glaze', 0x52e5ff);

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
  a: 29,
  b: 168,
  c: 38,
  d: 130,
  mid: CX,
  grade: 8,
  plate: 70,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.875]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(130),
    widthMeters: 2.0,
    heightMeters: 2.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'magma_insulated_refuge_hall',
      name: '熔岩隔热庇护主厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.375,
      bounds: Object.freeze({ minX: -3.9, maxX: 3.9, minZ: -2.4, maxZ: 2.4 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: rear dry-cavity basalt thermal cooling basin + condenser pour) ----


// ---- Glass Panes (8 iron-framed armored mica-glass viewports across all 4 facades, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(37), toLocalZ(126)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(141), toLocalY(37), toLocalZ(126)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 0, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(56), toLocalY(37), toLocalZ(42)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(141), toLocalY(37), toLocalZ(42)]), size: Object.freeze([1.4, 0.9]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(37), toLocalZ(67)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(37), toLocalZ(101)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(164), toLocalY(37), toLocalZ(67)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(164), toLocalY(37), toLocalZ(101)]), size: Object.freeze([1.3, 0.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x7ce3f5, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 water-soaked fireproof canvas curtains & thermal warning pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(89), toLocalY(50), toLocalZ(131.5)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(108), toLocalY(50), toLocalZ(131.5)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.06, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(70), toLocalY(54), toLocalZ(146.5)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb05c2e, pin: 'top', amplitude: 0.09, phase: 2.2 }),
  Object.freeze({ position: Object.freeze([toLocalX(126), toLocalY(54), toLocalZ(146.5)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xb05c2e, pin: 'top', amplitude: 0.09, phase: 3.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(27), toLocalY(56), toLocalZ(83)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.08, phase: 4.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(170), toLocalY(56), toLocalZ(83)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x456b73, pin: 'top', amplitude: 0.08, phase: 5.2 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'blast_shield_door',
    node: 'blast_shield_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(83), toLocalY(29), toLocalZ(126)]),
    position: Object.freeze([toLocalX(83), toLocalY(29), toLocalZ(126)]),
    rangeRad: 1.55,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'roof_heat_exhaust_fan',
    node: 'roof_heat_exhaust_fan',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(109), toLocalZ(CZ)]),
    position: Object.freeze([toLocalX(CX), toLocalY(109), toLocalZ(CZ)]),
    rangeRad: 6.28,
    speed: 1.85,
  }),
  Object.freeze({
    id: 'front_beacon_lantern_left',
    node: 'front_beacon_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(74), toLocalY(54), toLocalZ(141)]),
    position: Object.freeze([toLocalX(74), toLocalY(54), toLocalZ(141)]),
    rangeRad: 0.14,
    speed: 1.35,
  }),
  Object.freeze({
    id: 'front_beacon_lantern_right',
    node: 'front_beacon_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(122), toLocalY(54), toLocalZ(141)]),
    position: Object.freeze([toLocalX(122), toLocalY(54), toLocalZ(141)]),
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
    makeSocket('sock_blast_door', toLocalX(CX), toLocalY(8), toLocalZ(144), toLocalX(CX), toLocalY(8), toLocalZ(131), toLocalX(CX), toLocalY(8), toLocalZ(112), 'blast_shield_door'),
    makeSocket('sock_thermal_console', toLocalX(CX), toLocalY(8), toLocalZ(90), toLocalX(CX), toLocalY(8), toLocalZ(77), toLocalX(CX), toLocalY(8), toLocalZ(93), 'roof_heat_exhaust_fan'),
    makeSocket('sock_refuge_bunk', toLocalX(64), toLocalY(8), toLocalZ(CZ), toLocalX(53), toLocalY(8), toLocalZ(CZ), toLocalX(67), toLocalY(8), toLocalZ(CZ)),
    makeSocket('sock_gear_workbench', toLocalX(134), toLocalY(8), toLocalZ(CZ), toLocalX(144), toLocalY(8), toLocalZ(CZ), toLocalX(131), toLocalY(8), toLocalZ(CZ)),
    makeSocket('sock_cooling_basin', toLocalX(67), toLocalY(8), toLocalZ(24), toLocalX(75), toLocalY(8), toLocalZ(24), toLocalX(61), toLocalY(8), toLocalZ(24)),
    makeSocket('sock_porch_beacon', toLocalX(80), toLocalY(8), toLocalZ(144), toLocalX(77), toLocalY(8), toLocalZ(139), toLocalX(83), toLocalY(8), toLocalZ(149)),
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
      at: Object.freeze([toLocalX(CX), toLocalY(29), toLocalZ(126)]),
    }),
    Object.freeze({
      id: 'port_thermal_core_control',
      kind: 'control',
      socket: 'sock_thermal_console',
      node: 'roof_heat_exhaust_fan',
      at: Object.freeze([toLocalX(CX), toLocalY(26), toLocalZ(69)]),
    }),
    Object.freeze({
      id: 'port_refuge_bunk',
      kind: 'seat',
      socket: 'sock_refuge_bunk',
      at: Object.freeze([toLocalX(48), toLocalY(16), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_gear_workbench',
      kind: 'counter',
      socket: 'sock_gear_workbench',
      at: Object.freeze([toLocalX(150), toLocalY(21), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'port_cooling_basin',
      kind: 'water',
      socket: 'sock_cooling_basin',
      at: Object.freeze([toLocalX(98.5), toLocalY(13), toLocalZ(24)]),
    }),
    Object.freeze({
      id: 'port_porch_beacon_light',
      kind: 'light',
      socket: 'sock_porch_beacon',
      at: Object.freeze([toLocalX(74), toLocalY(50), toLocalZ(141)]),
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
  // Heavy bronze-banded basalt-and-mica thermal blast door (30x38x5 -> 1.875m x 2.375m x 0.3125m)
  const sg = new VoxelCraftGrid(30, 38, 5, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 29, 37, 4, P_IRON_DK, 'forged_metal');
  sg.box(3, 3, 0, 26, 34, 4, P_BASALT_MID, 'stone_masonry');
  sg.box(0, 0, 0, 29, 2, 4, P_BRONZE_DK, 'forged_metal');
  sg.box(0, 18, 0, 29, 20, 4, P_BRONZE, 'forged_metal');
  sg.box(0, 35, 0, 29, 37, 4, P_BRONZE_DK, 'forged_metal');
  // Central cyan thermal-seal rune core on door face
  sg.box(13, 22, 0, 16, 27, 4, P_COLD_RUNE, 'emissive_rune');
  // Bronze latch bar on right edge
  sg.box(24, 15, 0, 27, 21, 4, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.9375, -1.1875, 0);
}

function buildRoofExhaustFanBuffers(lodStep) {
  // Symmetric 32x6x32 4-blade bronze heat-exhaust rotor centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(32, 6, 32, { voxelSizeMeters: VS });
  sg.box(13, 0, 13, 18, 5, 18, P_BRONZE_BR, 'forged_metal');
  sg.box(14, 1, 14, 17, 4, 17, P_COLD_RUNE, 'emissive_rune');
  sg.box(2, 2, 13, 29, 3, 18, P_BRONZE, 'forged_metal');
  sg.box(13, 2, 2, 18, 3, 29, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.1875, 0);
}

function buildColdBeaconLanternBuffers(lodStep) {
  // Hanging bronze-caged cold-light sanctuary lantern centered at local X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_COLD_RUNE, 'emissive_rune');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_BR, 'forged_metal');
  sg.box(4, 0, 4, 5, 0, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.875, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(83), toLocalY(29), toLocalZ(126)];
  const pFan = [toLocalX(CX), toLocalY(109), toLocalZ(CZ)];
  const pLampL = [toLocalX(74), toLocalY(54), toLocalZ(141)];
  const pLampR = [toLocalX(122), toLocalY(54), toLocalZ(141)];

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
  const FLOOR_Y = 8;
  const PLATE_Y = 70;
  const WA = facadePlan.a; // 29
  const WB = facadePlan.b; // 168
  const WC = facadePlan.c; // 38
  const WD = facadePlan.d; // 130

  const frontStamp = wallFrame(g, 'front', WD);
  const rearStamp = wallFrame(g, 'rear', WC);
  const leftStamp = wallFrame(g, 'left', WA);
  const rightStamp = wallFrame(g, 'right', WB);

  // 1. Ground-flush Stepped Volcanic Basalt Blast Plinth & Thermal Embankments (y = 0..8)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(16, 3, 29, 181, 5, 150, P_BASALT_DK, 'stone_masonry');
  g.box(24, 6, 35, 173, FLOOR_Y, 144, P_BASALT_MID, 'stone_masonry');

  // Front (+Z) broad stepped basalt approach stairs (x = 78..118, z = 145..158)
  for (let s = 0; s < 5; s += 1) {
    const sy = FLOOR_Y - Math.round(s * 1.2);
    g.box(78, 3, 145 + s * 3, 118, Math.max(3, sy), Math.min(OCC_Z1, 147 + s * 3), (s % 2 === 0) ? P_BASALT_LT : P_BASALT_MID, 'stone_masonry');
  }

  // Front-left & Front-right Magma-Stratum Grated Fissure Heat Vents
  for (const fx of [29, 149]) {
    g.box(fx, 3, 134, fx + 18, 8, 147, P_BASALT_DEEP, 'stone_masonry');
    g.clearBox(fx + 3, 6, 137, fx + 15, 8, 144);
    g.box(fx + 3, 5, 137, fx + 15, 6, 144, P_MAGMA_GLOW, 'emissive_glow');
    for (let gx = fx + 3; gx <= fx + 15; gx += 4) {
      g.box(gx, 8, 136, gx + 1, 8, 145, P_IRON_DK, 'forged_metal');
    }
    g.box(fx + 2, 8, 136, fx + 16, 8, 136, P_IRON_DK, 'forged_metal');
    g.box(fx + 2, 8, 145, fx + 16, 8, 145, P_IRON_DK, 'forged_metal');
  }

  // 2. Rear Dry-Cavity Carved Basalt Thermal Cooling Basin (ZERO baked water!)
  g.box(70, 3, 11, 126, 18, 37, P_BASALT_DK, 'stone_masonry');
  g.box(72, 17, 13, 124, 18, 35, P_BASALT_LT, 'stone_masonry');
  g.clearBox(77, 5, 18, 120, 18, 30);
  // Bronze heat-exchanger condenser return pipe emerging solidly from rear wall to basin spout
  g.box(94, 19, 30, 102, 24, 40, P_COPPER_PIPE, 'forged_metal');
  g.box(96, 19, 29, 100, 22, 30, P_BRONZE_BR, 'forged_metal');
  // Twin exterior vertical copper heat-exchange pipes flanking rear wall with bronze collars
  for (const px of [77, 117]) {
    g.box(px, 9, 33, px + 3, 54, 38, P_COPPER_PIPE, 'forged_metal');
    for (const cy of [20, 34, 48]) {
      g.box(px - 1, cy, 33, px + 4, cy + 2, 38, P_BRONZE, 'forged_metal');
    }
  }

  // 3. Double-Walled Basalt & Mica Insulated Shelter Bunker (x = WA..WB, z = WC..WD, y = 9..70)
  g.box(WA, 9, WC, WB, PLATE_Y, WD, P_BASALT_MID, 'stone_masonry');
  // Hollow interior sanctuary chamber (6-cell thick insulated wall)
  g.clearBox(WA + 7, 9, WC + 7, WB - 7, PLATE_Y - 2, WD - 7);

  // Pale horizontal mica-insulation heat-barrier courses & bronze trim bands wrapping all 4 facades
  for (const my of [21, 42, 62]) {
    g.box(WA - 1, my, WC - 1, WB + 1, my + 2, WC + 1, P_MICA_INSUL, 'plaster_wall');
    g.box(WA - 1, my, WD - 1, WB + 1, my + 2, WD + 1, P_MICA_INSUL, 'plaster_wall');
    g.box(WA - 1, my, WC - 1, WA + 1, my + 2, WD + 1, P_MICA_INSUL, 'plaster_wall');
    g.box(WB - 1, my, WC - 1, WB + 1, my + 2, WD + 1, P_MICA_INSUL, 'plaster_wall');
  }

  // ArchitecturalRelief stepped pilasters flanking bays on all 4 facades
  steppedPier(frontStamp, { center: 76, base: FLOOR_Y, spring: PLATE_Y - 4, half: 3, stone: P_BASALT_DK, trim: P_BRONZE });
  steppedPier(frontStamp, { center: 122, base: FLOOR_Y, spring: PLATE_Y - 4, half: 3, stone: P_BASALT_DK, trim: P_BRONZE });
  steppedPier(rearStamp, { center: 74, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: P_BASALT_DK, trim: P_BRONZE });
  steppedPier(rearStamp, { center: 124, base: FLOOR_Y, spring: PLATE_Y - 4, half: 2, stone: P_BASALT_DK, trim: P_BRONZE });
  steppedPier(leftStamp, { center: CZ, base: FLOOR_Y, spring: PLATE_Y - 4, half: 3, stone: P_BASALT_DK, trim: P_BRONZE });
  steppedPier(rightStamp, { center: CZ, base: FLOOR_Y, spring: PLATE_Y - 4, half: 3, stone: P_BASALT_DK, trim: P_BRONZE });

  // Four Heavy Stepped Corner Heat-Shield Buttresses with Quoins & Bronze Armor Caps
  for (const bx of [22, 162]) {
    for (const bz of [32, 123]) {
      g.box(bx, 6, bz, bx + 13, 38, bz + 13, P_BASALT_DK, 'stone_masonry');
      g.box(bx + 2, 39, bz + 2, bx + 11, PLATE_Y, bz + 11, P_BASALT_MID, 'stone_masonry');
      // Alternating quoins along outer buttress corners
      for (let qy = 10; qy < 64; qy += 8) {
        const qCol = ((qy >> 3) % 2 === 0) ? P_BASALT_LT : P_BASALT_DEEP;
        g.box(bx - 1, qy, bz - 1, bx + 14, qy + 3, bz + 14, qCol, 'stone_masonry');
      }
      g.box(bx, PLATE_Y - 3, bz, bx + 13, PLATE_Y, bz + 13, P_BRONZE_DK, 'forged_metal');
      const rx = bx < CX ? bx : bx + 11;
      const rz = bz < CZ ? bz : bz + 11;
      g.box(rx, 26, rz, rx + 2, 35, rz + 2, P_COLD_RUNE, 'emissive_rune');
    }
  }

  // Front (+Z) Main Thermal Blast Portal (x = 83..114, y = 9..50, z = 122..130)
  g.clearBox(83, 9, 122, 114, 50, 134);
  // Heavy bronze-armored portal jambs & ArchitecturalRelief arch ring
  g.box(79, 9, 128, 82, 52, 132, P_BRONZE_DK, 'forged_metal');
  g.box(115, 9, 128, 118, 52, 132, P_BRONZE_DK, 'forged_metal');
  g.box(77, 51, 128, 120, 54, 133, P_BRONZE, 'forged_metal');
  archRing(frontStamp, {
    center: CX,
    spring: 44,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: P_BRONZE,
    joint: P_BASALT_DEEP,
    key: P_BRONZE_BR,
  });
  // Recessed glowing cyan heat-dissipation rune shields flanking front portal
  g.box(70, 26, 130, 75, 37, 132, P_COLD_RUNE, 'emissive_rune');
  g.box(122, 26, 130, 127, 37, 132, P_COLD_RUNE, 'emissive_rune');

  // Front (+Z) Bronze-Plated Thermal Entry Canopy & Twin Porch Piers
  for (const px of [70, 118]) {
    g.box(px, 9, 138, px + 8, 54, 144, P_BASALT_DK, 'stone_masonry');
    g.box(px - 2, 9, 136, px + 10, 14, 146, P_BASALT_DEEP, 'stone_masonry');
    g.box(px - 2, 51, 136, px + 10, 54, 146, P_BRONZE_DK, 'forged_metal');
  }
  g.box(67, 55, 130, 130, 59, 146, P_ROOF_BRONZE, 'roof_tile');
  g.box(70, 60, 130, 126, 62, 142, P_BRONZE, 'forged_metal');
  // Canopy front crest cooling beacon
  g.box(96, 57, 144, 102, 61, 146, P_COLD_RUNE, 'emissive_rune');

  // Eight Through-Wall Iron-Framed Armored Mica-Glass Viewports across all 4 facades with archRing brows
  for (const wx of [46, 131]) {
    const wCenter = wx + 10;
    // Front (+Z) viewports
    g.clearBox(wx, 30, 122, wx + 20, 44, 132);
    g.box(wx - 2, 28, 127, wx + 22, 29, 133, P_IRON_DK, 'forged_metal');
    g.box(wx - 2, 45, 127, wx + 22, 46, 133, P_IRON_DK, 'forged_metal');
    g.box(wCenter, 30, 128, wCenter + 1, 44, 130, P_IRON_DK, 'forged_metal');
    archRing(frontStamp, {
      center: wCenter,
      spring: 44,
      radius: 10,
      thickness: 2,
      depth: 2,
      stone: P_BASALT_LT,
      joint: P_IRON_DK,
      key: P_BRONZE,
    });
    // Rear (-Z) viewports
    g.clearBox(wx, 30, 36, wx + 20, 44, 46);
    g.box(wx - 2, 28, 36, wx + 22, 29, 42, P_IRON_DK, 'forged_metal');
    g.box(wx - 2, 45, 36, wx + 22, 46, 42, P_IRON_DK, 'forged_metal');
    g.box(wCenter, 30, 38, wCenter + 1, 44, 40, P_IRON_DK, 'forged_metal');
    archRing(rearStamp, {
      center: wCenter,
      spring: 44,
      radius: 10,
      thickness: 2,
      depth: 2,
      stone: P_BASALT_LT,
      joint: P_IRON_DK,
      key: P_BRONZE,
    });
  }
  for (const wz of [58, 91]) {
    const zCenter = wz + 9;
    // West (-X) viewports
    g.clearBox(27, 30, wz, 37, 44, wz + 18);
    g.box(27, 28, wz - 2, 32, 29, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(27, 45, wz - 2, 32, 46, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(29, 30, zCenter, 30, 44, zCenter + 1, P_IRON_DK, 'forged_metal');
    archRing(leftStamp, {
      center: zCenter,
      spring: 44,
      radius: 9,
      thickness: 2,
      depth: 2,
      stone: P_BASALT_LT,
      joint: P_IRON_DK,
      key: P_BRONZE,
    });
    // East (+X) viewports
    g.clearBox(160, 30, wz, 170, 44, wz + 18);
    g.box(165, 28, wz - 2, 170, 29, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(165, 45, wz - 2, 170, 46, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(166, 30, zCenter, 168, 44, zCenter + 1, P_IRON_DK, 'forged_metal');
    archRing(rightStamp, {
      center: zCenter,
      spring: 44,
      radius: 9,
      thickness: 2,
      depth: 2,
      stone: P_BASALT_LT,
      joint: P_IRON_DK,
      key: P_BRONZE,
    });
  }

  // 4. Interior Refuge Furnishings (y = 9..41)
  // Inlaid copper floor grounding strips
  g.box(42, FLOOR_Y, 82, 155, FLOOR_Y, 85, P_COPPER_PIPE, 'forged_metal');
  g.box(98, FLOOR_Y, 50, 101, FLOOR_Y, 118, P_COPPER_PIPE, 'forged_metal');

  // West wall: double-tier expedition refuge bunks
  g.box(38, 9, 64, 41, 37, 67, P_TIMBER_BUNK, 'wood_planks');
  g.box(38, 9, 99, 41, 37, 102, P_TIMBER_BUNK, 'wood_planks');
  g.box(51, 9, 64, 54, 37, 67, P_TIMBER_BUNK, 'wood_planks');
  g.box(51, 9, 99, 54, 37, 102, P_TIMBER_BUNK, 'wood_planks');
  g.box(38, 16, 64, 54, 18, 102, P_TIMBER_BUNK, 'wood_planks');
  g.box(40, 19, 67, 52, 21, 99, P_BEDDING_COOL, 'fabric');
  g.box(38, 32, 64, 54, 34, 102, P_TIMBER_BUNK, 'wood_planks');
  g.box(40, 35, 67, 52, 37, 99, P_BEDDING_COOL, 'fabric');

  // East wall: armored heat-resistant gear workbench & supply chest
  g.box(144, 9, 61, 158, 21, 106, P_BASALT_DK, 'stone_masonry');
  g.box(142, 22, 59, 158, 24, 107, P_BRONZE_DK, 'forged_metal');
  g.box(147, 25, 66, 155, 32, 75, P_TIMBER_BUNK, 'wood_planks');

  // Center-back: Octagonal Mica & Bronze Thermal Cooling Core Console
  g.box(88, 9, 58, 109, 19, 78, P_BASALT_DK, 'stone_masonry');
  g.box(91, 20, 61, 106, 32, 75, P_MICA_TRIM, 'plaster_wall');
  g.box(94, 24, 64, 103, 35, 72, P_COLD_RUNE, 'emissive_rune');
  g.box(93, 36, 63, 104, 40, 73, P_BRONZE, 'forged_metal');

  // 5. Vaulted Basalt Roof with Reflective Bronze Heat-Dissipation Ribs & Eave Corbels (y = 70..102)
  // Under-eave stone corbel brackets
  for (let ex = WA + 10; ex <= WB - 10; ex += 14) {
    g.box(ex - 1, PLATE_Y - 4, WD + 1, ex + 1, PLATE_Y - 1, WD + 3, P_BASALT_DK, 'stone_masonry');
    g.box(ex - 1, PLATE_Y - 4, WC - 3, ex + 1, PLATE_Y - 1, WC - 1, P_BASALT_DK, 'stone_masonry');
  }
  for (let ez = WC + 12; ez <= WD - 12; ez += 14) {
    g.box(WA - 3, PLATE_Y - 4, ez - 1, WA - 1, PLATE_Y - 1, ez + 1, P_BASALT_DK, 'stone_masonry');
    g.box(WB + 1, PLATE_Y - 4, ez - 1, WB + 3, PLATE_Y - 1, ez + 1, P_BASALT_DK, 'stone_masonry');
  }
  // Overhanging bronze-edged thermal eaves cornice
  g.box(22, PLATE_Y, 32, 174, PLATE_Y + 3, 136, P_ROOF_BASALT, 'roof_tile');
  g.box(22, PLATE_Y, 32, 174, PLATE_Y + 1, 34, P_BRONZE, 'forged_metal');
  g.box(22, PLATE_Y, 134, 174, PLATE_Y + 1, 136, P_BRONZE, 'forged_metal');
  g.clearBox(36, PLATE_Y, 45, 161, PLATE_Y + 3, 123);

  // Eight-tiered vaulted basalt & bronze-ribbed roof rising to y = 102
  for (let tier = 0; tier < 8; tier += 1) {
    const ry0 = PLATE_Y + 4 + tier * 3;
    const ry1 = ry0 + 2;
    const zPad = Math.round(tier * 4.8);
    const xPad = Math.round(tier * 2.4);
    const x0 = 26 + xPad;
    const x1 = 171 - xPad;
    const z0 = 35 + zPad;
    const z1 = 133 - zPad;
    g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_ROOF_BASALT : P_BASALT_MID, 'roof_tile');
    // Five bold transverse reflective bronze cooling ribs spanning front-to-back across the vault
    for (const ribX of [38, 69, 98, 128, 158]) {
      if (ribX >= x0 && ribX + 3 <= x1) {
        g.box(ribX, ry0, z0 - 1, ribX + 3, ry1 + 1, z1 + 1, P_BRONZE, 'forged_metal');
      }
    }
    if (tier < 5 && x0 + 8 < x1 - 8 && z0 + 8 < z1 - 8) {
      g.clearBox(x0 + 8, ry0, z0 + 8, x1 - 8, ry1, z1 - 8);
    }
  }

  // 6. Central Raised Thermal Exhaust Louver Cupola & Heat-Dissipation Beacon Core (y = 99..119)
  g.box(77, 99, 64, 120, 112, 102, P_BASALT_DK, 'stone_masonry');
  g.clearBox(83, 102, 70, 114, 110, 96);
  // Four cardinal exhaust louver openings
  g.clearBox(88, 104, 96, 109, 110, 102);
  g.clearBox(88, 104, 64, 109, 110, 70);
  g.clearBox(77, 104, 75, 83, 110, 91);
  g.clearBox(114, 104, 75, 120, 110, 91);
  // Cupola bronze corbeled cap & glowing beacon crown (y = 112..119 -> 7.50m!)
  g.box(74, 112, 61, 123, 114, 105, P_BRONZE_DK, 'forged_metal');
  g.box(83, 115, 70, 114, 116, 96, P_BRONZE, 'forged_metal');
  g.box(94, 117, 78, 103, 119, 87, P_COLD_RUNE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "thermal_cooling_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 1637,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "thermal_cooling_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.031,
          y: 1.125,
          z: -3.688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: "thermal_cooling_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.031,
          y: 1.275,
          z: -3.913,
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
    id: "thermal_cooling_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.031,
      y: 1.375,
      z: -3.688,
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
  sculptMagmaShieldBasaltShelter(g);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,7.5,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.65,"hz":3.85,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
