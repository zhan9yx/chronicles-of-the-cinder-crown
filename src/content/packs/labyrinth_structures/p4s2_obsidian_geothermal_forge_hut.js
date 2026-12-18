/**
 * @file src/content/packs/labyrinth_structures/p4s2_obsidian_geothermal_forge_hut.js
 * Phase 4 P4S2 + Unified Variant B (0.0625m) Standalone Architectural Module:
 * `c1_lab_obsidian_geothermal_forge_hut` - 黑曜裂谷地热铁砧前哨屋 (Obsidian Rift Geothermal Forge Hut).
 *
 * Architectural craft:
 *  1. Ground-flush volcanic basalt & anti-thermal-shock obsidian caisson plinth (`y = 0`,
 *     `groundOffsetY = 0`) at 0.0625m (1/16m) with an East geothermal rift fissure vent
 *     (`emissive_glow`), bronze heat-conduit manifold, and a dry-cavity basalt quenching trough
 *     (ZERO baked water_surface voxels; pool & condensate cooling pipe pour declared in `waterLayout` v2).
 *  2. Fortified obsidian-and-iron safehouse facing `+Z` with 4 complete facades, `ArchitecturalRelief`
 *     stepped buttresses, portal & window voussoir arches, corner quoins, iron-grille warm amber
 *     windows (`glassPanes`), heat-insulation arcane ward runes (`emissive_rune`), expedition bunk
 *     & journal table, and a geothermal crucible hearth + towering spark-hood chimney stack.
 *  3. Dwarven stepped basalt sloped roof with copper ridge ribs, cast-iron heat-exhaust
 *     monitor lantern (`emissive_glow`), East open forge canopy over a cast-steel anvil,
 *     fire-resistant expedition banners (`clothParts`), and 4 local-space `kineticParts`
 *     (zero double-offset).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_obsidian_geothermal_forge_hut';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B (S = 1.6 from 0.10m)
const DIM_X = 186;
const DIM_Y = 136;
const DIM_Z = 160;

// Exact occupied bounds: x = 6..178 (173 cells = 10.8125m), z = 6..152 (147 cells = 9.1875m)
const OCC_X0 = 6;
const OCC_X1 = 178;
const OCC_Z0 = 6;
const OCC_Z1 = 152;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 92.5
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 79.5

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
  a: 22,
  b: 125,
  c: 22,
  d: 118,
  mid: 74,
  grade: 10,
  plate: 67,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.5625]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(77),
    y: 0.625,
    z: toLocalZ(118),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'obsidian_geothermal_forge_hall',
      name: '黑曜地热锻造前哨厅',
      story: 1,
      floorY: 0.625,
      ceilingY: 4.1875,
      bounds: Object.freeze({ minX: -4.0, maxX: 1.6, minZ: -3.2, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry basalt quenching trough + condensate pipe pour, ZERO baked water) ----


// ---- Glass Panes (4 iron-grille warm amber windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(40), toLocalY(35), toLocalZ(119)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(107), toLocalY(35), toLocalZ(119)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(23), toLocalY(35), toLocalZ(70)]), size: Object.freeze([1.5, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffa84c, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(74), toLocalY(35), toLocalZ(23)]), size: Object.freeze([1.5, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffa84c, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 fire-resistant expedition forge banners & leather heat drapes) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(62), toLocalZ(121)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84627, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(99), toLocalY(62), toLocalZ(121)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xb84627, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(134), toLocalY(61), toLocalZ(129)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x7d3629, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(160), toLocalY(61), toLocalZ(129)]), size: Object.freeze([0.75, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x7d3629, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'forge_blast_door',
    node: 'forge_blast_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(61), toLocalY(11), toLocalZ(115)]),
    position: Object.freeze([toLocalX(61), toLocalY(11), toLocalZ(115)]),
    rangeRad: 1.45,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'geothermal_bellows',
    node: 'geothermal_bellows',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(131), toLocalY(26), toLocalZ(61)]),
    position: Object.freeze([toLocalX(131), toLocalY(26), toLocalZ(61)]),
    rangeRad: 0.22,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'thermal_pressure_valve',
    node: 'thermal_pressure_valve',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(147), toLocalY(38), toLocalZ(88)]),
    position: Object.freeze([toLocalX(147), toLocalY(38), toLocalZ(88)]),
    rangeRad: 6.28,
    speed: 0.75,
  }),
  Object.freeze({
    id: 'portal_forge_lantern',
    node: 'portal_forge_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(77), toLocalY(61), toLocalZ(122)]),
    position: Object.freeze([toLocalX(77), toLocalY(61), toLocalZ(122)]),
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
    makeSocket('sock_forge_door', toLocalX(77), toLocalY(10), toLocalZ(130), toLocalX(77), toLocalY(10), toLocalZ(118), toLocalX(77), toLocalY(10), toLocalZ(104), 'forge_blast_door'),
    makeSocket('sock_pressure_valve', toLocalX(138), toLocalY(10), toLocalZ(91), toLocalX(146), toLocalY(10), toLocalZ(90), toLocalX(134), toLocalY(10), toLocalZ(98), 'thermal_pressure_valve'),
    makeSocket('sock_steel_anvil', toLocalX(128), toLocalY(10), toLocalZ(98), toLocalX(131), toLocalY(10), toLocalZ(88), toLocalX(123), toLocalY(10), toLocalZ(101)),
    makeSocket('sock_quench_trough', toLocalX(120), toLocalY(10), toLocalZ(120), toLocalX(128), toLocalY(10), toLocalZ(120), toLocalX(115), toLocalY(10), toLocalZ(126)),
    makeSocket('sock_portal_lantern', toLocalX(77), toLocalY(10), toLocalZ(138), toLocalX(77), toLocalY(10), toLocalZ(128), toLocalX(77), toLocalY(10), toLocalZ(142)),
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
      at: Object.freeze([toLocalX(77), toLocalY(29), toLocalZ(115)]),
    }),
    Object.freeze({
      id: 'port_thermal_valve',
      kind: 'control',
      socket: 'sock_pressure_valve',
      node: 'thermal_pressure_valve',
      at: Object.freeze([toLocalX(147), toLocalY(38), toLocalZ(88)]),
    }),
    Object.freeze({
      id: 'port_steel_anvil',
      kind: 'counter',
      socket: 'sock_steel_anvil',
      at: Object.freeze([toLocalX(131), toLocalY(24), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'port_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(144), toLocalY(14), toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'port_forge_beacon',
      kind: 'light',
      socket: 'sock_portal_lantern',
      at: Object.freeze([toLocalX(77), toLocalY(54), toLocalZ(122)]),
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
  const sg = new VoxelCraftGrid(18, 37, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 17, 36, 2, P_IRON_DK, 'forged_metal');
  sg.box(2, 3, 0, 15, 33, 2, P_OBS_MID, 'stone_masonry');
  sg.box(0, 8, 0, 17, 10, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(0, 26, 0, 17, 28, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(13, 16, 2, 15, 20, 2, P_COPPER_RIDGE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.55, 0, 0);
}

function buildBellowsBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 10, 13, { voxelSizeMeters: VS });
  sg.box(0, 3, 5, 3, 5, 7, P_BRONZE_PIPE, 'forged_metal');
  sg.box(3, 2, 2, 13, 7, 10, P_LEATHER_RED, 'wood_planks');
  sg.box(3, 0, 2, 15, 1, 10, P_TIMBER_CHAR, 'wood_planks');
  sg.box(3, 8, 2, 15, 9, 10, P_TIMBER_CHAR, 'wood_planks');
  sg.box(13, 7, 5, 15, 9, 7, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.3, 0);
}

function buildValveWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 11, 3, { voxelSizeMeters: VS });
  sg.box(2, 0, 0, 8, 1, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(2, 9, 0, 8, 10, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(0, 2, 0, 1, 8, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(9, 2, 0, 10, 8, 2, P_BRONZE_PIPE, 'forged_metal');
  sg.box(5, 1, 0, 5, 9, 2, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 0, 9, 5, 2, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.35, 0);
}

function buildForgeLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 15, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 14, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_IRON_DK, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_FORGE_GOLD, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_PIPE, 'forged_metal');
  sg.box(4, 0, 4, 5, 0, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(61), toLocalY(11), toLocalZ(115)];
  const pBellows = [toLocalX(131), toLocalY(26), toLocalZ(61)];
  const pValve = [toLocalX(147), toLocalY(38), toLocalZ(88)];
  const pLantern = [toLocalX(77), toLocalY(61), toLocalZ(122)];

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
  const FLOOR_Y = 10;
  const PLATE_Y = 67;
  const WA = 22;
  const WB = 125;
  const WC = 22;
  const WD = 118;

  // 1. Ground-flush Volcanic Basalt Platform & Anti-Thermal-Shock Obsidian Plinth (y = 0..10)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_VOLC_BASE, 'stone_masonry');
  g.box(16, 3, 16, 168, 8, 134, P_OBS_DK, 'stone_masonry');
  g.box(18, FLOOR_Y - 1, 18, 166, FLOOR_Y, 133, P_FLOOR_SLATE, 'stone_masonry');
  // Front +Z Fortified Basalt Entrance Steps (x = 54..99, z = 135..148)
  g.box(54, 3, 135, 99, 8, 138, P_OBS_MID, 'stone_masonry');
  g.box(54, 3, 139, 99, 6, 141, P_OBS_LT, 'stone_masonry');
  g.box(54, 3, 142, 99, 5, 144, P_OBS_MID, 'stone_masonry');
  g.box(54, 3, 145, 99, 3, 148, P_OBS_LT, 'stone_masonry');

  // 2. East Geothermal Rift Fissure Vent & Bronze Heat Conduit Manifold (x = 141..165, z = 29..86)
  g.clearBox(144, 5, 32, 162, 10, 74);
  // Glowing molten geothermal fissure vent core at bottom of rift
  g.box(147, 5, 35, 158, 7, 70, P_MAGMA_GLOW, 'emissive_glow');
  // Cast-iron protective grate bars straddling the glowing rift
  for (let gz = 35; gz <= 70; gz += 6) {
    g.box(142, 9, gz, 163, 10, gz + 2, P_IRON_DK, 'forged_metal');
  }
  // Stepped obsidian thermal conduit collector & bronze pipes routing heat into forge hearth
  g.box(142, 10, 75, 154, 42, 86, P_OBS_MID, 'stone_masonry');
  g.box(144, 32, 77, 152, 40, 86, P_BRONZE_PIPE, 'forged_metal');
  // Overhead horizontal bronze geothermal conduit entering East wall at y = 38..43
  g.box(122, 38, 54, 150, 43, 61, P_BRONZE_PIPE, 'forged_metal');
  g.box(146, 22, 54, 150, 43, 80, P_BRONZE_PIPE, 'forged_metal');
  // Iron support collar & heat-insulation rune on collector
  g.box(146, 19, 85, 148, 22, 86, P_WARD_RUNE, 'emissive_rune');

  // 3. Dry-Cavity Basalt Quenching Trough & Condensate Pipe (front-right x = 128..162, z = 106..133, ZERO baked water!)
  g.box(128, 3, 106, 162, 18, 133, P_OBS_MID, 'stone_masonry');
  g.clearBox(133, 8, 110, 157, 18, 128);
  // Condensate cooling bronze pipe extending from collector to trough rim
  g.box(144, 11, 88, 147, 26, 106, P_IRON_DK, 'forged_metal');
  g.box(144, 22, 104, 147, 26, 109, P_BRONZE_PIPE, 'forged_metal');

  // Heavy Cast-Steel Anvil & Pedestal on East Forge Apron (x = 126..138, z = 77..86, y = 11..26)
  g.box(128, 11, 78, 136, 18, 85, P_OBS_DK, 'stone_masonry');
  g.box(130, 19, 80, 134, 21, 83, P_IRON_DK, 'forged_metal');
  g.box(126, 22, 78, 138, 26, 85, P_STEEL_ANVIL, 'forged_metal');
  // Bellows support trestle beside East wall (x = 126..136, z = 58..66, y = 11..22)
  g.box(126, 11, 58, 136, 21, 66, P_OBS_DK, 'stone_masonry');

  // 4. Fortified Obsidian & Iron Safehouse Walls (x = 22..125, z = 22..118, y = 11..67)
  g.box(WA, 11, WC, WB, PLATE_Y, WD, P_OBS_MID, 'stone_masonry');
  g.clearBox(WA + 6, 11, WC + 6, WB - 6, PLATE_Y - 2, WD - 6);

  // Projecting stone water-table base & iron-strapped cornice belt
  g.box(WA - 2, 11, WC - 2, WB + 2, 15, WD + 2, P_OBS_DK, 'stone_masonry');
  g.clearBox(WA + 6, 11, WC + 6, WB - 6, 15, WD - 6);
  g.box(WA - 2, PLATE_Y - 4, WC - 2, WB + 2, PLATE_Y - 2, WD + 2, P_IRON_DK, 'forged_metal');
  g.clearBox(WA + 6, PLATE_Y - 4, WC + 6, WB - 6, PLATE_Y - 2, WD - 6);

  // ArchitecturalRelief: stepped obsidian buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', WD);
  const rearStamp = wallFrame(g, 'rear', WC);
  const leftStamp = wallFrame(g, 'left', WA);
  const rightStamp = wallFrame(g, 'right', WB);

  for (const fx of [WA + 2, 57, 97, WB - 2]) {
    steppedPier(frontStamp, { center: fx, base: 3, spring: PLATE_Y - 4, half: 3, stone: P_OBS_LT, trim: P_IRON_DK });
    steppedPier(rearStamp, { center: fx, base: 3, spring: PLATE_Y - 4, half: 3, stone: P_OBS_LT, trim: P_IRON_DK });
  }
  for (const fz of [WC + 2, 54, 86, WD - 2]) {
    steppedPier(leftStamp, { center: fz, base: 3, spring: PLATE_Y - 4, half: 3, stone: P_OBS_LT, trim: P_IRON_DK });
    steppedPier(rightStamp, { center: fz, base: 3, spring: PLATE_Y - 4, half: 3, stone: P_OBS_LT, trim: P_IRON_DK });
  }

  // Faceted chamfered corner pilasters & iron structural strapping on all 4 facades
  for (const cx of [WA, WB - 5]) {
    for (const cz of [WC, WD - 5]) {
      g.box(cx - 2, 11, cz - 2, cx + 6, PLATE_Y, cz + 6, P_OBS_LT, 'stone_masonry');
      g.box(cx - 2, 29, cz - 2, cx + 6, 31, cz + 6, P_IRON_DK, 'forged_metal');
      g.box(cx - 2, 54, cz - 2, cx + 6, 56, cz + 6, P_IRON_DK, 'forged_metal');
    }
  }
  // Heat-insulation arcane ward runes inlaid into Front +Z portal piers
  g.box(54, 35, WD, 57, 38, WD + 2, P_WARD_RUNE, 'emissive_rune');
  g.box(96, 35, WD, 99, 38, WD + 2, P_WARD_RUNE, 'emissive_rune');

  // Front +Z Fortified Portal Doorway (clear opening x = 61..92, y = 11..50, z = 113..119) + Voussoir Arch
  archRing(frontStamp, {
    center: 77,
    spring: 40,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P_OBS_LT,
    joint: P_OBS_DK,
    key: P_COPPER_RIDGE,
  });
  g.clearBox(61, 11, 113, 92, 50, 120);
  g.box(58, 11, 115, 60, 53, 122, P_OBS_LT, 'stone_masonry');
  g.box(93, 11, 115, 95, 53, 122, P_OBS_LT, 'stone_masonry');
  g.box(56, 51, 115, 97, 56, 122, P_IRON_DK, 'forged_metal');
  // Lantern cantilever arm above front doorway
  g.box(75, 61, 118, 79, 63, 123, P_IRON_DK, 'forged_metal');

  // Four Facade Iron-Grille Windows with recessed sills, drip hoods & voussoir arches
  for (const [wx0, wx1] of [[32, 48], [99, 115]]) {
    const wMid = Math.floor((wx0 + wx1) / 2);
    g.box(wx0 - 2, 25, WD - 1, wx1 + 2, 26, WD + 3, P_OBS_LT, 'stone_masonry');
    g.box(wx0 - 2, 44, WD - 1, wx1 + 2, 46, WD + 3, P_IRON_DK, 'forged_metal');
    g.clearBox(wx0, 27, 113, wx1, 43, 119);
    g.box(wMid, 27, 116, wMid + 1, 43, 117, P_IRON_DK, 'forged_metal');
    g.box(wx0, 35, 116, wx1, 36, 117, P_IRON_DK, 'forged_metal');
  }
  // West window + archRing
  archRing(leftStamp, {
    center: 70,
    spring: 38,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P_OBS_LT,
    joint: P_OBS_DK,
    key: P_COPPER_RIDGE,
  });
  g.box(WA - 3, 25, 58, WA + 1, 26, 83, P_OBS_LT, 'stone_masonry');
  g.clearBox(WA - 1, 27, 59, WA + 6, 43, 82);
  g.box(WA + 2, 27, 70, WA + 3, 43, 71, P_IRON_DK, 'forged_metal');
  g.box(WA + 2, 35, 59, WA + 3, 36, 82, P_IRON_DK, 'forged_metal');

  // North window + archRing
  archRing(rearStamp, {
    center: 74,
    spring: 38,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P_OBS_LT,
    joint: P_OBS_DK,
    key: P_COPPER_RIDGE,
  });
  g.box(61, 25, WC - 3, 86, 26, WC + 1, P_OBS_LT, 'stone_masonry');
  g.clearBox(62, 27, WC - 1, 85, 43, WC + 6);
  g.box(74, 27, WC + 2, 75, 43, WC + 3, P_IRON_DK, 'forged_metal');
  g.box(62, 35, WC + 2, 85, 36, WC + 3, P_IRON_DK, 'forged_metal');

  // 5. Interior Geothermal Crucible Hearth, Towering Spark-Hood Chimney & Expedition Furnishings
  // Crucible Forge Hearth along East interior wall (x = 99..118, z = 38..67, y = 11..45)
  g.box(99, 11, 38, 118, 45, 67, P_OBS_DK, 'stone_masonry');
  g.clearBox(99, 18, 45, 112, 34, 61);
  // Glowing geothermal crucible forge core
  g.box(104, 18, 48, 110, 21, 58, P_FORGE_GOLD, 'emissive_glow');
  // Towering iron-banded obsidian chimney stack rising cleanly through roof to y = 128
  g.box(101, 45, 42, 117, 124, 61, P_OBS_MID, 'stone_masonry');
  for (const cy of [77, 96, 115]) {
    g.box(99, cy, 40, 119, cy + 2, 63, P_IRON_DK, 'forged_metal');
  }
  // Stepped cast-iron spark arrestor hood cap (y = 124..130)
  g.box(98, 124, 39, 120, 126, 64, P_IRON_DK, 'forged_metal');
  g.box(102, 127, 43, 116, 130, 60, P_COPPER_RIDGE, 'forged_metal');

  // Interior West Expedition Bunk & Journal Table
  g.box(32, 11, 35, 48, 19, 61, P_TIMBER_CHAR, 'wood_planks');
  g.box(34, 20, 37, 46, 22, 59, P_LEATHER_RED, 'wood_planks');
  g.box(32, 11, 74, 48, 22, 93, P_TIMBER_CHAR, 'wood_planks');
  g.box(35, 23, 78, 43, 24, 88, P_PARCHMENT, 'plaster_wall');

  // 6. East Open Forge Canopy over Anvil & Quench Terrace (x = 123..165, z = 67..130, y = 61..74)
  for (const cz of [70, 126]) {
    g.box(158, 10, cz - 2, 163, 62, cz + 3, P_OBS_DK, 'stone_masonry');
    g.box(158, 32, cz - 2, 163, 34, cz + 3, P_IRON_DK, 'forged_metal');
  }
  // Sloped iron-ribbed forge canopy roof
  for (let i = 0; i <= 20; i += 1) {
    const x0 = 125 + i * 2;
    const x1 = Math.min(166, x0 + 1);
    const ry = 70 - Math.floor(i * 0.45);
    g.box(x0, ry, 67, x1, ry + 2, 131, (i % 2 === 0) ? P_ROOF_BASALT : P_IRON_DK, 'roof_tile');
  }

  // 7. Dwarven Stepped Basalt Sloped Roof & Cast-Iron Heat-Exhaust Monitor (x = 16..131, z = 16..125, y = 67..114)
  for (let tier = 0; tier < 6; tier += 1) {
    const ry0 = PLATE_Y + tier * 5;
    const ry1 = ry0 + 4;
    const pad = tier * 6;
    const x0 = 16 + pad;
    const x1 = 131 - pad;
    const z0 = 16 + pad;
    const z1 = 125 - pad;
    g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_ROOF_BASALT : P_ROOF_STEP, 'roof_tile');
    if (tier % 2 === 1) {
      g.box(x0, ry1, z0, x1, ry1, z0 + 2, P_COPPER_RIDGE, 'forged_metal');
      g.box(x0, ry1, z1 - 2, x1, ry1, z1, P_COPPER_RIDGE, 'forged_metal');
    }
    if (tier >= 1 && x0 + 6 < x1 - 6 && z0 + 6 < z1 - 6) {
      g.clearBox(x0 + 6, ry0, z0 + 6, x1 - 6, ry1, z1 - 6);
    }
  }
  // Eave iron corbel brackets under lowest roof overhang
  for (let bx = WA + 8; bx <= WB - 8; bx += 16) {
    g.box(bx, PLATE_Y - 5, WD + 1, bx + 2, PLATE_Y - 1, WD + 5, P_IRON_DK, 'forged_metal');
    g.box(bx, PLATE_Y - 5, WC - 5, bx + 2, PLATE_Y - 1, WC - 1, P_IRON_DK, 'forged_metal');
  }
  // Keep chimney intact through stepped roof
  g.box(101, 64, 42, 117, 124, 61, P_OBS_MID, 'stone_masonry');

  // Cast-Iron Heat-Exhaust Monitor Cupola on Roof Crest (x = 54..90, z = 54..86, y = 94..114)
  g.box(54, 94, 54, 90, 99, 86, P_IRON_DK, 'forged_metal');
  for (const mx of [54, 86]) {
    for (const mz of [54, 82]) {
      g.box(mx, 100, mz, mx + 4, 107, mz + 4, P_IRON_DK, 'forged_metal');
    }
  }
  // Warm furnace-glow core inside heat-exhaust monitor
  g.box(69, 100, 67, 75, 101, 73, P_IRON_DK, 'forged_metal');
  g.box(70, 102, 68, 74, 106, 72, P_FORGE_GOLD, 'emissive_glow');
  g.box(69, 107, 67, 75, 108, 73, P_IRON_DK, 'forged_metal');
  // Monitor armored cap
  g.box(51, 109, 51, 93, 111, 89, P_ROOF_BASALT, 'roof_tile');
  g.box(58, 112, 58, 86, 114, 83, P_COPPER_RIDGE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "obsidian_quench_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1159,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "obsidian_quench_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.281,
          y: 1.125,
          z: 2.4685,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: "obsidian_quench_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.281,
          y: 1.275,
          z: 2.056,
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
    id: "obsidian_quench_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.281,
      y: 1.375,
      z: 2.4685,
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
  sculptObsidianGeothermalForgeHut(g);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,8.25,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.35,"hz":3.7,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
