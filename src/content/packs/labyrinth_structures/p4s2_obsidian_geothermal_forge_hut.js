/**
 * @file src/content/packs/labyrinth_structures/p4s2_obsidian_geothermal_forge_hut.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c1_lab_obsidian_geothermal_forge_hut` - 黑曜裂谷地热铁砧前哨屋 (Obsidian Rift Geothermal Forge Hut).
 *
 * Architectural craft:
 *  1. Ground-flush volcanic basalt & anti-thermal-shock obsidian caisson plinth (`y = 0`,
 *     `groundOffsetY = 0`) with an East geothermal rift fissure vent (`emissive_glow`),
 *     bronze heat-conduit manifold, and a dry-cavity basalt quenching trough (ZERO baked
 *     water_surface voxels; pool & condensate cooling pipe pour declared in `waterLayout` v2).
 *  2. Fortified obsidian-and-iron safehouse facing `+Z` with 4 complete facades, iron-grille
 *     warm amber windows (`glassPanes`), heat-insulation arcane ward runes (`emissive_rune`),
 *     expedition bunk & journal table, and a geothermal crucible hearth + towering spark-hood
 *     chimney stack (`detached_cells = 0`).
 *  3. Dwarven stepped basalt sloped roof with copper ridge ribs, cast-iron heat-exhaust
 *     monitor lantern (`emissive_glow`), East open forge canopy over a cast-steel anvil,
 *     fire-resistant expedition banners (`clothParts`), and 4 local-space `kineticParts`
 *     (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_obsidian_geothermal_forge_hut';

const VS = 0.1;
const DIM_X = 116;
const DIM_Y = 84;
const DIM_Z = 100;

// Exact occupied bounds: x = 4..111 (10.8m), z = 4..95 (9.2m)
const OCC_X0 = 4;
const OCC_X1 = 111;
const OCC_Z0 = 4;
const OCC_Z1 = 95;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 58.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 50.0
const CX = 58;
const CZ = 50;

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
const P_VOLC_BASE = paint('ashlar', 0x29272d);
const P_OBS_DK = paint('ashlar', 0x35313b);
const P_OBS_MID = paint('ashlar', 0x4b4552);
const P_OBS_LT = paint('ashlar', 0x625b6b);
const P_FLOOR_SLATE = paint('ashlar', 0x3e3a45);
const P_ROOF_BASALT = paint('tile', 0x312e38);
const P_ROOF_STEP = paint('tile', 0x423d4a);
const P_COPPER_RIDGE = paint('metal', 0x8a5136);
const P_BRONZE_PIPE = paint('metal', 0xb87e3c);
const P_IRON_DK = paint('metal', 0x24282e);
const P_STEEL_ANVIL = paint('metal', 0x5c6470);
const P_TIMBER_CHAR = paint('timber', 0x593d2e);
const P_LEATHER_RED = paint('silk', 0x7d3629);
const P_BANNER_RUST = paint('silk', 0xb84627);
const P_PARCHMENT = paint('plaster', 0xdccab0);
const P_MAGMA_GLOW = paint('metal', 0xff6e2b);
const P_FORGE_GOLD = paint('metal', 0xffb845);
const P_WARD_RUNE = paint('metal', 0x54e2ff);

export const spec = Object.freeze({
  id: entryId,
  name: '黑曜裂谷地热铁砧前哨屋',
  nameEn: 'Obsidian Rift Geothermal Anvil-Outpost Safehouse',
  lore: '屹立于深渊热脉边缘玄武岩台地上的耐火黑曜石前哨屋，东侧设地热裂隙导流铜管、铸钢铁砧与干腔玄武岩淬火槽，供远征队修补兵甲。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'labyrinth_geothermal_forge_hut',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structure', 'enterable_dwelling', 'obsidian_forge_hut', 'geothermal']),
});

export const facadePlan = Object.freeze({
  a: 14,
  b: 78,
  c: 14,
  d: 74,
  mid: 46,
  grade: 6,
  plate: 42,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.6]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(48),
    y: 0.6,
    z: toLocalZ(74),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'obsidian_geothermal_forge_hall',
      name: '黑曜地热锻造前哨厅',
      story: 1,
      floorY: 0.6,
      ceilingY: 4.2,
      bounds: Object.freeze({ minX: -4.0, maxX: 1.6, minZ: -3.2, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry basalt quenching trough + condensate pipe pour, ZERO baked water) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'obsidian_quench_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(83), toLocalZ(69)]),
        Object.freeze([toLocalX(98), toLocalZ(69)]),
        Object.freeze([toLocalX(98), toLocalZ(80)]),
        Object.freeze([toLocalX(83), toLocalZ(80)]),
      ]),
      bottomY: toLocalY(4),
      levelY: toLocalY(8.5),
      rimY: toLocalY(11),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'condensate_cooling_pipe',
      kind: 'pour',
      source: Object.freeze([toLocalX(91), toLocalY(15), toLocalZ(67.5)]),
      receiver: 'obsidian_quench_trough',
      landingXZ: Object.freeze([toLocalX(91), toLocalZ(71)]),
      widthM: 0.18,
    }),
  ]),
});

// ---- Glass Panes (4 iron-grille warm amber windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(25), toLocalY(22), toLocalZ(74.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(67), toLocalY(22), toLocalZ(74.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(14.5), toLocalY(22), toLocalZ(44)]), size: Object.freeze([1.5, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(46), toLocalY(22), toLocalZ(14.5)]), size: Object.freeze([1.5, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffa84c, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 fire-resistant expedition forge banners & leather heat drapes) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(39), toLocalZ(75.5)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84627, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(62), toLocalY(39), toLocalZ(75.5)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84627, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(38), toLocalZ(80.5)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x7d3629, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(100), toLocalY(38), toLocalZ(80.5)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x7d3629, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'forge_blast_door',
    node: 'forge_blast_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(38), toLocalY(7), toLocalZ(72)]),
    position: Object.freeze([toLocalX(38), toLocalY(7), toLocalZ(72)]),
    rangeRad: 1.45,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'geothermal_bellows',
    node: 'geothermal_bellows',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(82), toLocalY(16), toLocalZ(38)]),
    position: Object.freeze([toLocalX(82), toLocalY(16), toLocalZ(38)]),
    rangeRad: 0.22,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'thermal_pressure_valve',
    node: 'thermal_pressure_valve',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(55)]),
    position: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(55)]),
    rangeRad: 6.28,
    speed: 0.75,
  }),
  Object.freeze({
    id: 'portal_forge_lantern',
    node: 'portal_forge_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(48), toLocalY(38), toLocalZ(76)]),
    position: Object.freeze([toLocalX(48), toLocalY(38), toLocalZ(76)]),
    rangeRad: 0.16,
    speed: 1.45,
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
    makeSocket('sock_forge_door', toLocalX(48), toLocalY(6), toLocalZ(81), toLocalX(48), toLocalY(6), toLocalZ(74), toLocalX(48), toLocalY(6), toLocalZ(65), 'forge_blast_door'),
    makeSocket('sock_pressure_valve', toLocalX(86), toLocalY(6), toLocalZ(57), toLocalX(91), toLocalY(6), toLocalZ(56), toLocalX(84), toLocalY(6), toLocalZ(61), 'thermal_pressure_valve'),
    makeSocket('sock_steel_anvil', toLocalX(80), toLocalY(6), toLocalZ(61), toLocalX(82), toLocalY(6), toLocalZ(55), toLocalX(77), toLocalY(6), toLocalZ(63)),
    makeSocket('sock_quench_trough', toLocalX(75), toLocalY(6), toLocalZ(75), toLocalX(80), toLocalY(6), toLocalZ(75), toLocalX(72), toLocalY(6), toLocalZ(79)),
    makeSocket('sock_portal_lantern', toLocalX(48), toLocalY(6), toLocalZ(86), toLocalX(48), toLocalY(6), toLocalZ(80), toLocalX(48), toLocalY(6), toLocalZ(89)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_forge_portal',
      kind: 'door',
      socket: 'sock_forge_door',
      node: 'forge_blast_door',
      at: Object.freeze([toLocalX(48), toLocalY(18), toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'port_thermal_valve',
      kind: 'control',
      socket: 'sock_pressure_valve',
      node: 'thermal_pressure_valve',
      at: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(55)]),
    }),
    Object.freeze({
      id: 'port_steel_anvil',
      kind: 'counter',
      socket: 'sock_steel_anvil',
      at: Object.freeze([toLocalX(82), toLocalY(15), toLocalZ(51)]),
    }),
    Object.freeze({
      id: 'port_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(90), toLocalY(9), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'port_forge_beacon',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toLocalX(48), toLocalY(34), toLocalZ(76)]),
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

function buildBlastDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 23, 2, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 10, 22, 1, P_IRON_DK, 'forged_metal');
  sg.box(1, 2, 0, 9, 20, 1, P_OBS_MID, 'stone_masonry');
  sg.box(0, 5, 0, 10, 6, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(0, 16, 0, 10, 17, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(8, 10, 1, 9, 12, 1, P_COPPER_RIDGE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBellowsBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 6, 8, { voxelSizeMeters: VS });
  sg.box(0, 2, 3, 2, 3, 4, P_BRONZE_PIPE, 'forged_metal');
  sg.box(2, 1, 1, 8, 4, 6, P_LEATHER_RED, 'wood_planks');
  sg.box(2, 0, 1, 9, 0, 6, P_TIMBER_CHAR, 'wood_planks');
  sg.box(2, 5, 1, 9, 5, 6, P_TIMBER_CHAR, 'wood_planks');
  sg.box(8, 4, 3, 9, 5, 4, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.3, 0);
}

function buildValveWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(7, 7, 2, { voxelSizeMeters: VS });
  sg.box(1, 0, 0, 5, 0, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(1, 6, 0, 5, 6, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(0, 1, 0, 0, 5, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(6, 1, 0, 6, 5, 1, P_BRONZE_PIPE, 'forged_metal');
  sg.box(3, 1, 0, 3, 5, 1, P_IRON_DK, 'forged_metal');
  sg.box(1, 3, 0, 5, 3, 1, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.35, 0);
}

function buildForgeLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_FORGE_GOLD, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_PIPE, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(38), toLocalY(7), toLocalZ(72)];
  const pBellows = [toLocalX(82), toLocalY(16), toLocalZ(38)];
  const pValve = [toLocalX(92), toLocalY(24), toLocalZ(55)];
  const pLantern = [toLocalX(48), toLocalY(38), toLocalZ(76)];

  handle.object3D.children.push(
    {
      name: 'forge_blast_door',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildBlastDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'geothermal_bellows',
      isBone: true,
      position: pBellows,
      pivot: pBellows,
      rotation: [0, 0, 0],
      buffers: buildBellowsBuffers(lodStep),
      children: [],
    },
    {
      name: 'thermal_pressure_valve',
      isBone: true,
      position: pValve,
      pivot: pValve,
      rotation: [0, 0, 0],
      buffers: buildValveWheelBuffers(lodStep),
      children: [],
    },
    {
      name: 'portal_forge_lantern',
      isBone: true,
      position: pLantern,
      pivot: pLantern,
      rotation: [0, 0, 0],
      buffers: buildForgeLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptObsidianGeothermalForgeHut(g) {
  const FLOOR_Y = 6;
  const PLATE_Y = 42;

  // 1. Ground-flush Volcanic Basalt Platform & Anti-Thermal-Shock Obsidian Plinth (y = 0..6)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_VOLC_BASE, 'stone_masonry');
  g.box(10, 2, 10, 105, 5, 84, P_OBS_DK, 'stone_masonry');
  g.box(11, FLOOR_Y, 11, 104, FLOOR_Y, 83, P_FLOOR_SLATE, 'stone_masonry');
  // Front +Z Fortified Basalt Entrance Steps (x = 34..62, z = 85..92)
  g.box(34, 2, 85, 62, 5, 86, P_OBS_MID, 'stone_masonry');
  g.box(34, 2, 87, 62, 4, 88, P_OBS_LT, 'stone_masonry');
  g.box(34, 2, 89, 62, 3, 90, P_OBS_MID, 'stone_masonry');
  g.box(34, 2, 91, 62, 2, 92, P_OBS_LT, 'stone_masonry');

  // 2. East Geothermal Rift Fissure Vent & Bronze Heat Conduit Manifold (x = 88..103, z = 18..54)
  g.clearBox(90, 3, 20, 101, 6, 46);
  // Glowing molten geothermal fissure vent core at bottom of rift (emissive_glow 8x2x22 >= 2x2x2)
  g.box(92, 3, 22, 99, 4, 44, P_MAGMA_GLOW, 'emissive_glow');
  // Cast-iron protective grate bars straddling the glowing rift
  for (let gz = 22; gz <= 44; gz += 4) {
    g.box(89, 6, gz, 102, 6, gz + 1, P_IRON_DK, 'forged_metal');
  }
  // Stepped obsidian thermal conduit collector & bronze pipes routing heat into forge hearth
  g.box(89, 6, 47, 96, 26, 54, P_OBS_MID, 'stone_masonry');
  g.box(90, 20, 48, 95, 25, 54, P_BRONZE_PIPE, 'forged_metal');
  // Overhead horizontal bronze geothermal conduit entering East wall at y = 24..27
  g.box(76, 24, 34, 94, 27, 38, P_BRONZE_PIPE, 'forged_metal');
  g.box(91, 14, 34, 94, 27, 50, P_BRONZE_PIPE, 'forged_metal');
  // Iron support collar & heat-insulation rune on collector
  g.box(91, 12, 53, 92, 13, 54, P_WARD_RUNE, 'emissive_rune');

  // 3. Dry-Cavity Basalt Quenching Trough & Condensate Pipe (front-right x = 80..101, z = 66..83, ZERO baked water!)
  g.box(80, 2, 66, 101, 11, 83, P_OBS_MID, 'stone_masonry');
  g.clearBox(83, 5, 69, 98, 11, 80);
  // Condensate cooling bronze pipe extending from collector to trough rim
  g.box(90, 7, 55, 92, 16, 66, P_IRON_DK, 'forged_metal');
  g.box(90, 14, 65, 92, 16, 68, P_BRONZE_PIPE, 'forged_metal');

  // Heavy Cast-Steel Anvil & Pedestal on East Forge Apron (x = 79..86, z = 48..54, y = 7..16)
  g.box(80, 7, 49, 85, 11, 53, P_OBS_DK, 'stone_masonry');
  g.box(81, 12, 50, 84, 13, 52, P_IRON_DK, 'forged_metal');
  g.box(79, 14, 49, 86, 16, 53, P_STEEL_ANVIL, 'forged_metal');
  // Bellows support trestle beside East wall (x = 79..85, z = 36..41, y = 7..14)
  g.box(79, 7, 36, 85, 13, 41, P_OBS_DK, 'stone_masonry');

  // 4. Fortified Obsidian & Iron Safehouse Walls (x = 14..78, z = 14..74, y = 7..42)
  g.box(14, 7, 14, 78, PLATE_Y, 74, P_OBS_MID, 'stone_masonry');
  g.clearBox(18, 7, 18, 74, PLATE_Y - 1, 70);
  // Faceted chamfered corner pilasters & iron structural strapping on all 4 facades
  for (const cx of [14, 75]) {
    for (const cz of [14, 71]) {
      g.box(cx - 1, 7, cz - 1, cx + 4, PLATE_Y, cz + 4, P_OBS_LT, 'stone_masonry');
      g.box(cx - 1, 18, cz - 1, cx + 4, 19, cz + 4, P_IRON_DK, 'forged_metal');
      g.box(cx - 1, 34, cz - 1, cx + 4, 35, cz + 4, P_IRON_DK, 'forged_metal');
    }
  }
  // Heat-insulation arcane ward runes inlaid into Front +Z portal piers (emissive_rune 2x2x2)
  g.box(34, 22, 74, 35, 23, 75, P_WARD_RUNE, 'emissive_rune');
  g.box(60, 22, 74, 61, 23, 75, P_WARD_RUNE, 'emissive_rune');

  // Front +Z Fortified Portal Doorway (clear opening x = 38..57, y = 7..31, z = 71..74)
  g.clearBox(38, 7, 71, 57, 31, 74);
  g.box(36, 7, 72, 37, 33, 76, P_OBS_LT, 'stone_masonry');
  g.box(58, 7, 72, 59, 33, 76, P_OBS_LT, 'stone_masonry');
  g.box(35, 32, 72, 60, 35, 76, P_IRON_DK, 'forged_metal');
  // Lantern cantilever arm above front doorway
  g.box(47, 38, 74, 49, 39, 77, P_IRON_DK, 'forged_metal');

  // Four Facade Iron-Grille Windows
  for (const [wx0, wx1] of [[20, 30], [62, 72]]) {
    g.clearBox(wx0, 17, 71, wx1, 27, 74);
    g.box(Math.floor((wx0 + wx1) / 2), 17, 73, Math.floor((wx0 + wx1) / 2), 27, 73, P_IRON_DK, 'forged_metal');
    g.box(wx0, 22, 73, wx1, 22, 73, P_IRON_DK, 'forged_metal');
  }
  g.clearBox(14, 17, 37, 17, 27, 51);
  g.box(15, 17, 44, 15, 27, 44, P_IRON_DK, 'forged_metal');
  g.clearBox(39, 17, 14, 53, 27, 17);
  g.box(46, 17, 15, 46, 27, 15, P_IRON_DK, 'forged_metal');

  // 5. Interior Geothermal Crucible Hearth, Towering Spark-Hood Chimney & Expedition Furnishings
  // Crucible Forge Hearth along East interior wall (x = 62..74, z = 24..42, y = 7..28)
  g.box(62, 7, 24, 74, 28, 42, P_OBS_DK, 'stone_masonry');
  g.clearBox(62, 11, 28, 70, 21, 38);
  // Glowing geothermal crucible forge core (emissive_glow 4x3x6 >= 2x2x2)
  g.box(65, 11, 30, 69, 13, 36, P_FORGE_GOLD, 'emissive_glow');
  // Towering iron-banded obsidian chimney stack rising cleanly through roof to y = 80
  g.box(63, 28, 26, 73, 78, 38, P_OBS_MID, 'stone_masonry');
  for (const cy of [48, 60, 72]) {
    g.box(62, cy, 25, 74, cy + 1, 39, P_IRON_DK, 'forged_metal');
  }
  // Cast-iron spark arrestor hood cap (y = 78..81)
  g.box(61, 78, 24, 75, 79, 40, P_IRON_DK, 'forged_metal');
  g.box(64, 80, 27, 72, 81, 37, P_COPPER_RIDGE, 'forged_metal');

  // Interior West Expedition Bunk & Journal Table
  g.box(20, 7, 22, 30, 12, 38, P_TIMBER_CHAR, 'wood_planks');
  g.box(21, 13, 23, 29, 14, 37, P_LEATHER_RED, 'wood_planks');
  g.box(20, 7, 46, 30, 14, 58, P_TIMBER_CHAR, 'wood_planks');
  g.box(22, 15, 49, 27, 15, 55, P_PARCHMENT, 'plaster_wall');

  // 6. East Open Forge Canopy over Anvil & Quench Terrace (x = 77..103, z = 42..81, y = 38..46)
  for (const cz of [44, 79]) {
    g.box(99, 6, cz - 1, 102, 39, cz + 2, P_OBS_DK, 'stone_masonry');
    g.box(99, 20, cz - 1, 102, 21, cz + 2, P_IRON_DK, 'forged_metal');
  }
  // Sloped iron-ribbed forge canopy roof
  for (let i = 0; i <= 12; i += 1) {
    const x0 = 78 + i * 2;
    const x1 = Math.min(104, x0 + 1);
    const ry = 44 - Math.floor(i * 0.45);
    g.box(x0, ry, 42, x1, ry + 1, 82, (i % 2 === 0) ? P_ROOF_BASALT : P_IRON_DK, 'roof_tile');
  }

  // 7. Dwarven Stepped Basalt Sloped Roof & Cast-Iron Heat-Exhaust Monitor (x = 10..82, z = 10..78, y = 42..71)
  for (let tier = 0; tier < 6; tier += 1) {
    const ry0 = PLATE_Y + tier * 3;
    const ry1 = ry0 + 2;
    const pad = tier * 4;
    const x0 = 10 + pad;
    const x1 = 82 - pad;
    const z0 = 10 + pad;
    const z1 = 78 - pad;
    g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_ROOF_BASALT : P_ROOF_STEP, 'roof_tile');
    // Copper heat-dissipation trim on every second step
    if (tier % 2 === 1) {
      g.box(x0, ry1, z0, x1, ry1, z0 + 1, P_COPPER_RIDGE, 'forged_metal');
      g.box(x0, ry1, z1 - 1, x1, ry1, z1, P_COPPER_RIDGE, 'forged_metal');
    }
    if (tier >= 1 && x0 + 4 < x1 - 4 && z0 + 4 < z1 - 4) {
      g.clearBox(x0 + 4, ry0, z0 + 4, x1 - 4, ry1, z1 - 4);
    }
  }
  // Keep chimney intact through stepped roof
  g.box(63, 40, 26, 73, 78, 38, P_OBS_MID, 'stone_masonry');

  // Cast-Iron Heat-Exhaust Monitor Cupola on Roof Crest (x = 34..56, z = 34..54, y = 59..70)
  g.box(34, 59, 34, 56, 62, 54, P_IRON_DK, 'forged_metal');
  for (const mx of [34, 54]) {
    for (const mz of [34, 52]) {
      g.box(mx, 63, mz, mx + 2, 67, mz + 2, P_IRON_DK, 'forged_metal');
    }
  }
  // Warm furnace-glow core inside heat-exhaust monitor (emissive_glow 4x3x4 >= 2x2x2, connected to floor & roof)
  g.box(43, 63, 42, 47, 63, 46, P_IRON_DK, 'forged_metal');
  g.box(44, 64, 43, 46, 66, 45, P_FORGE_GOLD, 'emissive_glow');
  g.box(43, 67, 42, 47, 67, 46, P_IRON_DK, 'forged_metal');
  // Monitor armored cap
  g.box(32, 68, 32, 58, 69, 56, P_ROOF_BASALT, 'roof_tile');
  g.box(36, 70, 36, 54, 71, 52, P_COPPER_RIDGE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptObsidianGeothermalForgeHut(g);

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
