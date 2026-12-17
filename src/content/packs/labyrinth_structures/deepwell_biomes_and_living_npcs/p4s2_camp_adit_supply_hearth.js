/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_adit_supply_hearth.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_dw_camp_adit_supply_hearth` - 矿道补给炉 (Basalt Adit Twin-Hearth Supply Station).
 *
 * Architectural craft:
 *  1. Ground-flush stepped basalt & ore-stone adit plinth (`y = 0`, `groundOffsetY = 0`)
 *     with broad `+Z` front steps, front-left glowing adit wayfinder rune signpost
 *     (`emissive_rune` >= 2x2x2) & supply crates, and a front-right dry-cavity carved
 *     stone seepage wash trough fed by an iron collection pipe (ZERO baked water_surface
 *     voxels; pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-facade coarse stone wainscot & bolted mine-timber supply lodge (`+Z` main
 *     arched portal under a projecting corrugated-iron porch awning), 6 iron-mullioned
 *     through-wall glass windows (`glassPanes`), pitched shingle & corrugated-iron gable
 *     roof, and a towering rear red-brick & basalt twin-hearth chimney (`detached_cells = 0`).
 *  3. Interior twin-hearth station (left smokeless coal forge hearth + pickaxe anvil, right
 *     stew cauldron hearth + glowing ember beds via `emissive_glow` >= 2x2x2), timber
 *     boot-drying bench, serving counter, 6 dust-proof canvas curtains & mining signal
 *     flags (`clothParts`), and 4 pivot-centered local-space `kineticParts`
 *     (`adit_supply_door`, `hearth_bellows_lever`, and twin hanging porch miner lanterns).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_adit_supply_hearth';

const VS = 0.1;
const DIM_X = 120;
const DIM_Y = 92;
const DIM_Z = 104;

// Exact occupied bounds: x = 4..115 (11.2m), z = 4..99 (9.6m)
const OCC_X0 = 4;
const OCC_X1 = 115;
const OCC_Z0 = 4;
const OCC_Z1 = 99;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 60.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 52.0
const CX = 60;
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
const P_ORE_DK = paint('ashlar', 0x3b3d42);
const P_ORE_MID = paint('ashlar', 0x575a61);
const P_ORE_LT = paint('ashlar', 0x767a82);
const P_BRICK_RED = paint('ashlar', 0x823f32);
const P_BRICK_DK = paint('ashlar', 0x5e2d24);
const P_TIMBER_DK = paint('timber', 0x422c1d);
const P_TIMBER_MID = paint('timber', 0x66442c);
const P_TIMBER_WARM = paint('timber', 0x885e3c);
const P_PLASTER_CAMP = paint('plaster', 0xbab09e);
const P_ROOF_IRON = paint('tile', 0x454e59);
const P_ROOF_SHINGLE = paint('tile', 0x593e2d);
const P_IRON_DK = paint('metal', 0x26292e);
const P_IRON_RIVET = paint('metal', 0x6b727d);
const P_BRASS_TRIM = paint('metal', 0xb08948);
const P_CRATE_WOOD = paint('timber', 0x997046);
const P_EMBER_HOT = paint('metal', 0xff6e24);
const P_LAMP_WARM = paint('metal', 0xffcf6e);
const P_WAY_RUNE = paint('metal', 0x5ee8d4);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 704,
  name: '矿道补给炉',
  nameEn: 'Basalt Adit Twin-Hearth Supply Station',
  lore: '旧矿道交汇处的玄武岩与矿木补给站，双膛红砖炭炉终日不熄，左膛硬炭修镐、右膛文火煨汤，门前设坑道渗水洗锅石槽与指路符文牌。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_safe_camp_forge',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['safe_camp', 'supply_forge', 'twin_hearth', 'adit_station']),
});

export const facadePlan = Object.freeze({
  a: 16,
  b: 103,
  c: 22,
  d: 79,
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
    z: toLocalZ(79),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'adit_twin_hearth_hall',
      name: '矿道双炉补给厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.4,
      bounds: Object.freeze({ minX: -3.8, maxX: 3.8, minZ: -2.4, maxZ: 2.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity seepage wash trough + iron spout pour) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'adit_wash_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(87), toLocalZ(83)]),
        Object.freeze([toLocalX(100), toLocalZ(83)]),
        Object.freeze([toLocalX(100), toLocalZ(89)]),
        Object.freeze([toLocalX(87), toLocalZ(89)]),
      ]),
      bottomY: toLocalY(7),
      levelY: toLocalY(11),
      rimY: toLocalY(13),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'seepage_pipe_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(93.5), toLocalY(15), toLocalZ(83)]),
      receiver: 'adit_wash_trough',
      landingXZ: Object.freeze([toLocalX(93.5), toLocalZ(85.5)]),
      widthM: 0.18,
    }),
  ]),
});

// ---- Glass Panes (6 iron-mullioned through-wall glass windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(25), toLocalZ(76.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(87), toLocalY(25), toLocalZ(76.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(18.5), toLocalY(25), toLocalZ(41)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(18.5), toLocalY(25), toLocalZ(61)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(100.5), toLocalY(25), toLocalZ(41)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(100.5), toLocalY(25), toLocalZ(61)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
]);

// ---- Cloth Parts (6 dust-proof canvas door curtains & amber/rust mining signal flags) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(53), toLocalY(31), toLocalZ(80.2)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c8e73, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(66), toLocalY(31), toLocalZ(80.2)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c8e73, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(34), toLocalZ(91.5)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9922b, pin: 'top', amplitude: 0.09, phase: 2.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(78), toLocalY(34), toLocalZ(91.5)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xa63c29, pin: 'top', amplitude: 0.09, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLocalX(15), toLocalY(36), toLocalZ(51)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xd9922b, pin: 'top', amplitude: 0.08, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(104), toLocalY(36), toLocalZ(51)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xa63c29, pin: 'top', amplitude: 0.08, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'adit_supply_door',
    node: 'adit_supply_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(50), toLocalY(18), toLocalZ(76.5)]),
    position: Object.freeze([toLocalX(50), toLocalY(18), toLocalZ(76.5)]),
    rangeRad: 1.55,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'hearth_bellows_lever',
    node: 'hearth_bellows_lever',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(42), toLocalY(15), toLocalZ(33)]),
    position: Object.freeze([toLocalX(42), toLocalY(15), toLocalZ(33)]),
    rangeRad: 0.28,
    speed: 1.65,
  }),
  Object.freeze({
    id: 'porch_miner_lantern_left',
    node: 'porch_miner_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(44), toLocalY(33), toLocalZ(88)]),
    position: Object.freeze([toLocalX(44), toLocalY(33), toLocalZ(88)]),
    rangeRad: 0.14,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'porch_miner_lantern_right',
    node: 'porch_miner_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(75), toLocalY(33), toLocalZ(88)]),
    position: Object.freeze([toLocalX(75), toLocalY(33), toLocalZ(88)]),
    rangeRad: 0.14,
    speed: 1.46,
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
    makeSocket('sock_adit_door', toLocalX(60), toLocalY(5), toLocalZ(88), toLocalX(60), toLocalY(5), toLocalZ(80), toLocalX(60), toLocalY(5), toLocalZ(68), 'adit_supply_door'),
    makeSocket('sock_forge_bellows', toLocalX(46), toLocalY(5), toLocalZ(42), toLocalX(45), toLocalY(5), toLocalZ(36), toLocalX(48), toLocalY(5), toLocalZ(45), 'hearth_bellows_lever'),
    makeSocket('sock_miners_bench', toLocalX(38), toLocalY(5), toLocalZ(56), toLocalX(32), toLocalY(5), toLocalZ(56), toLocalX(40), toLocalY(5), toLocalZ(56)),
    makeSocket('sock_soup_counter', toLocalX(78), toLocalY(5), toLocalZ(54), toLocalX(84), toLocalY(5), toLocalZ(54), toLocalX(76), toLocalY(5), toLocalZ(54)),
    makeSocket('sock_wash_trough', toLocalX(93), toLocalY(5), toLocalZ(96), toLocalX(93), toLocalY(5), toLocalZ(92), toLocalX(93), toLocalY(5), toLocalZ(98)),
    makeSocket('sock_wayfinder_beacon', toLocalX(20), toLocalY(5), toLocalZ(95), toLocalX(20), toLocalY(5), toLocalZ(91), toLocalX(20), toLocalY(5), toLocalZ(97)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_adit_entry_door',
      kind: 'door',
      socket: 'sock_adit_door',
      node: 'adit_supply_door',
      at: Object.freeze([toLocalX(60), toLocalY(18), toLocalZ(76.5)]),
    }),
    Object.freeze({
      id: 'port_twin_hearth_bellows',
      kind: 'control',
      socket: 'sock_forge_bellows',
      node: 'hearth_bellows_lever',
      at: Object.freeze([toLocalX(42), toLocalY(15), toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'port_miners_bench',
      kind: 'seat',
      socket: 'sock_miners_bench',
      at: Object.freeze([toLocalX(27), toLocalY(10), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'port_soup_supply_counter',
      kind: 'counter',
      socket: 'sock_soup_counter',
      at: Object.freeze([toLocalX(90), toLocalY(13), toLocalZ(54)]),
    }),
    Object.freeze({
      id: 'port_adit_wash_trough',
      kind: 'water',
      socket: 'sock_wash_trough',
      at: Object.freeze([toLocalX(93.5), toLocalY(11), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'port_camp_wayfinder_light',
      kind: 'light',
      socket: 'sock_wayfinder_beacon',
      at: Object.freeze([toLocalX(20), toLocalY(26), toLocalZ(88)]),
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

function buildAditDoorBuffers(lodStep) {
  // Heavy iron-strapped mine-timber door (19x24x3 -> 1.9m x 2.4m x 0.3m)
  // Left hinge sits strictly at local x = 0, centered vertically around y = 0.
  const sg = new VoxelCraftGrid(19, 24, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 18, 23, 2, P_TIMBER_MID, 'wood_planks');
  sg.box(0, 0, 0, 18, 1, 2, P_IRON_DK, 'forged_metal');
  sg.box(0, 11, 0, 18, 12, 2, P_IRON_DK, 'forged_metal');
  sg.box(0, 22, 0, 18, 23, 2, P_IRON_DK, 'forged_metal');
  // Small glowing amber peephole lantern grid in upper center
  sg.box(8, 15, 0, 10, 18, 2, P_LAMP_WARM, 'emissive_glow');
  // Brass handle on right side
  sg.box(15, 9, 0, 17, 12, 2, P_BRASS_TRIM, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.95, -1.2, 0);
}

function buildBellowsLeverBuffers(lodStep) {
  // Forge bellows pump arm centered around local pivot (0, 0, 0)
  const sg = new VoxelCraftGrid(10, 4, 4, { voxelSizeMeters: VS });
  sg.box(0, 1, 1, 9, 2, 2, P_TIMBER_WARM, 'wood_planks');
  sg.box(0, 0, 0, 3, 3, 3, P_IRON_DK, 'forged_metal');
  sg.box(8, 1, 1, 9, 2, 2, P_BRASS_TRIM, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildMinerLanternBuffers(lodStep) {
  // Hanging brass-caged warm miners' lantern centered on X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRASS_TRIM, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_LAMP_WARM, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRASS_TRIM, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(50), toLocalY(18), toLocalZ(76.5)];
  const pBellows = [toLocalX(42), toLocalY(15), toLocalZ(33)];
  const pLampL = [toLocalX(44), toLocalY(33), toLocalZ(88)];
  const pLampR = [toLocalX(75), toLocalY(33), toLocalZ(88)];

  handle.object3D.children.push(
    {
      name: 'adit_supply_door',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildAditDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'hearth_bellows_lever',
      isBone: true,
      position: pBellows,
      pivot: pBellows,
      rotation: [0, 0, 0],
      buffers: buildBellowsLeverBuffers(lodStep),
      children: [],
    },
    {
      name: 'porch_miner_lantern_left',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildMinerLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'porch_miner_lantern_right',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildMinerLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptAditSupplyHearth(g) {
  const FLOOR_Y = 5;
  const PLATE_Y = 44;

  // 1. Ground-flush Ore-Stone & Basalt Adit Plinth (y = 0..5)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_ORE_DK, 'stone_masonry');
  g.box(10, 2, 12, 109, 3, 94, P_ORE_MID, 'stone_masonry');
  g.box(14, 4, 16, 105, FLOOR_Y, 92, P_TIMBER_MID, 'wood_planks');
  // Stone apron framing the timber deck
  g.box(14, 4, 16, 105, FLOOR_Y, 22, P_ORE_LT, 'stone_masonry');
  g.box(82, 4, 79, 105, FLOOR_Y, 92, P_ORE_LT, 'stone_masonry');

  // Front (+Z) broad stepped stone & timber porch stairs (x = 46..73, z = 93..98)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(46, 2, 92 + s * 2, 73, Math.max(2, sy), 93 + s * 2, (s % 2 === 0) ? P_ORE_LT : P_ORE_MID, 'stone_masonry');
  }

  // 2. Front-Right Dry-Cavity Carved Stone Seepage Wash Trough (x = 84..103, z = 80..92, ZERO baked water!)
  g.box(84, 6, 80, 103, 13, 92, P_ORE_MID, 'stone_masonry');
  g.box(85, 13, 81, 102, 13, 91, P_ORE_LT, 'stone_masonry');
  g.clearBox(87, 7, 83, 100, 13, 89);
  // Iron seepage collection pipe emerging solidly from front-right stone wall (z = 79) over trough
  g.box(92, 14, 78, 95, 16, 83, P_IRON_RIVET, 'forged_metal');
  g.box(92, 14, 83, 95, 15, 84, P_BRASS_TRIM, 'forged_metal');

  // 3. Front-Left Camp Wayfinder Rune Signpost & Supply Crates (x = 16..37, z = 82..91)
  g.box(17, 6, 85, 22, 10, 90, P_ORE_DK, 'stone_masonry');
  g.box(18, 11, 86, 21, 32, 89, P_TIMBER_DK, 'wood_planks');
  g.box(16, 23, 86, 23, 29, 89, P_IRON_DK, 'forged_metal');
  // Glowing cyan adit directional wayfinder rune plaque on front & back of signpost (emissive_rune >= 2x2x2)
  g.box(18, 24, 85, 21, 28, 90, P_WAY_RUNE, 'emissive_rune');
  g.box(17, 30, 85, 22, 32, 90, P_ROOF_IRON, 'forged_metal');
  // Stacked expedition supply crates & coal brick bin
  g.box(25, 6, 82, 32, 12, 89, P_CRATE_WOOD, 'wood_planks');
  g.box(26, 13, 83, 31, 17, 88, P_TIMBER_WARM, 'wood_planks');
  g.box(33, 6, 83, 38, 10, 89, P_ORE_DK, 'stone_masonry');

  // 4. Four-Facade Stone Wainscot & Bolted Mine-Timber Supply Lodge (x = 16..103, z = 22..79, y = 6..44)
  // Coarse ore-stone lower wainscot guard wall (y = 6..20)
  g.box(16, 6, 22, 103, 20, 79, P_ORE_MID, 'stone_masonry');
  // Warm camp plaster & timber upper walls (y = 21..44)
  g.box(16, 21, 22, 103, PLATE_Y, 79, P_PLASTER_CAMP, 'plaster_wall');
  // Hollow interior supply hall
  g.clearBox(21, 6, 27, 98, PLATE_Y - 1, 74);

  // Heavy bolted mine-timber framing posts & beams wrapping all 4 facades
  for (const tx of [16, 44, 73, 100]) {
    g.box(tx, 6, 77, tx + 3, PLATE_Y, 80, P_TIMBER_DK, 'wood_planks');
    g.box(tx, 6, 21, tx + 3, PLATE_Y, 24, P_TIMBER_DK, 'wood_planks');
  }
  for (const tz of [22, 49, 76]) {
    g.box(15, 6, tz, 18, PLATE_Y, tz + 3, P_TIMBER_DK, 'wood_planks');
    g.box(101, 6, tz, 104, PLATE_Y, tz + 3, P_TIMBER_DK, 'wood_planks');
  }
  // Horizontal timber belt course & wall-plate beam
  for (const ty of [20, 42]) {
    g.box(15, ty, 21, 104, ty + 1, 23, P_TIMBER_DK, 'wood_planks');
    g.box(15, ty, 78, 104, ty + 1, 80, P_TIMBER_DK, 'wood_planks');
    g.box(15, ty, 21, 17, ty + 1, 80, P_TIMBER_DK, 'wood_planks');
    g.box(102, ty, 21, 104, ty + 1, 80, P_TIMBER_DK, 'wood_planks');
  }

  // Front (+Z) Main Arched Adit Portal (x = 50..69, y = 6..30, z = 74..80)
  g.clearBox(50, 6, 74, 69, 30, 80);
  g.box(47, 6, 78, 49, 32, 81, P_TIMBER_WARM, 'wood_planks');
  g.box(70, 6, 78, 72, 32, 81, P_TIMBER_WARM, 'wood_planks');
  g.box(46, 31, 78, 73, 33, 82, P_TIMBER_DK, 'wood_planks');

  // Front (+Z) Projecting Corrugated-Iron Porch Awning & Twin Bolted Columns (x = 39..80, z = 79..91)
  for (const px of [41, 75]) {
    g.box(px, 6, 87, px + 3, 34, 90, P_TIMBER_DK, 'wood_planks');
    g.box(px - 1, 6, 86, px + 4, 9, 91, P_ORE_DK, 'stone_masonry');
  }
  g.box(39, 34, 79, 80, 36, 91, P_ROOF_IRON, 'roof_tile');
  g.box(40, 37, 79, 79, 38, 86, P_ROOF_SHINGLE, 'roof_tile');
  // Warm miner porch sign lamp above canopy center (emissive_glow 4x2x2)
  g.box(58, 35, 90, 61, 36, 91, P_LAMP_WARM, 'emissive_glow');

  // Six Iron-Mullioned Through-Wall Glass Windows
  for (const wx of [26, 81]) {
    g.clearBox(wx, 21, 74, wx + 12, 29, 80);
    g.box(wx - 1, 20, 77, wx + 13, 20, 80, P_IRON_DK, 'forged_metal');
    g.box(wx - 1, 30, 77, wx + 13, 30, 80, P_IRON_DK, 'forged_metal');
    g.box(wx + 6, 21, 78, wx + 6, 29, 79, P_IRON_DK, 'forged_metal');
  }
  for (const wz of [35, 55]) {
    g.clearBox(15, 21, wz, 21, 29, wz + 11);
    g.box(15, 20, wz - 1, 18, 20, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(15, 30, wz - 1, 18, 30, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(16, 21, wz + 5, 17, 29, wz + 6, P_IRON_DK, 'forged_metal');

    g.clearBox(98, 21, wz, 104, 29, wz + 11);
    g.box(101, 20, wz - 1, 104, 20, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(101, 30, wz - 1, 104, 30, wz + 12, P_IRON_DK, 'forged_metal');
    g.box(102, 21, wz + 5, 103, 29, wz + 6, P_IRON_DK, 'forged_metal');
  }

  // 5. Rear-Center Projecting Red-Brick & Basalt Twin-Hearth Furnace & Tall Chimney (x = 43..76, z = 14..32, y = 6..88)
  // Twin hearth massive red-brick & basalt firebox block
  g.box(43, 6, 14, 76, 36, 32, P_BRICK_RED, 'stone_masonry');
  g.box(42, 6, 14, 77, 11, 33, P_ORE_DK, 'stone_masonry');
  g.box(42, 24, 14, 77, 26, 33, P_ORE_LT, 'stone_masonry');
  // Left firebox cavity (smokeless hard-coal forge hearth) + glowing ember bed (emissive_glow >= 2x2x2)
  g.clearBox(46, 12, 24, 57, 22, 32);
  g.box(47, 11, 24, 56, 13, 29, P_EMBER_HOT, 'emissive_glow');
  // Right firebox cavity (slow-simmer stew cauldron hearth) + glowing ember bed + iron cauldron
  g.clearBox(62, 12, 24, 73, 22, 32);
  g.box(63, 11, 24, 72, 13, 29, P_EMBER_HOT, 'emissive_glow');
  g.box(65, 15, 25, 70, 19, 30, P_IRON_DK, 'forged_metal');
  g.box(67, 19, 27, 68, 23, 28, P_IRON_RIVET, 'forged_metal');
  // Tapered twin-flue stone & red-brick chimney rising through roof to y = 88 (100% 6-connected)
  g.box(48, 36, 16, 71, 66, 30, P_BRICK_DK, 'stone_masonry');
  g.box(51, 67, 18, 68, 83, 28, P_ORE_MID, 'stone_masonry');
  g.box(49, 84, 16, 70, 85, 30, P_IRON_DK, 'forged_metal');
  // Four chimney hood corner posts + iron spark-arrestor cap (y = 86..88)
  g.box(50, 86, 17, 52, 87, 19, P_IRON_DK, 'forged_metal');
  g.box(67, 86, 17, 69, 87, 19, P_IRON_DK, 'forged_metal');
  g.box(50, 86, 27, 52, 87, 29, P_IRON_DK, 'forged_metal');
  g.box(67, 86, 27, 69, 87, 29, P_IRON_DK, 'forged_metal');
  g.box(49, 88, 16, 70, 88, 30, P_IRON_RIVET, 'forged_metal');

  // 6. Interior Supply Furnishings (y = 6..18)
  // Pickaxe repair anvil beside left forge hearth (x = 34..40, z = 34..39)
  g.box(35, 6, 35, 39, 10, 38, P_ORE_DK, 'stone_masonry');
  g.box(34, 11, 34, 40, 13, 39, P_IRON_DK, 'forged_metal');
  // West wall: miners' boot-drying & dining bench (x = 24..31, z = 47..65)
  g.box(24, 10, 47, 31, 11, 65, P_TIMBER_WARM, 'wood_planks');
  g.box(25, 6, 49, 30, 9, 51, P_TIMBER_DK, 'wood_planks');
  g.box(25, 6, 61, 30, 9, 63, P_TIMBER_DK, 'wood_planks');
  // East wall: hot soup serving & ration counter (x = 87..96, z = 42..65)
  g.box(87, 6, 42, 96, 13, 65, P_TIMBER_MID, 'wood_planks');
  g.box(86, 14, 41, 96, 15, 66, P_CRATE_WOOD, 'wood_planks');
  g.box(89, 16, 46, 93, 18, 50, P_BRASS_TRIM, 'forged_metal');

  // 7. Pitched Corrugated-Iron & Shingle Gable Roof (y = 44..72, 100% 6-connected)
  // Overhanging eaves apron
  g.box(12, 44, 18, 107, 46, 83, P_ROOF_SHINGLE, 'roof_tile');
  g.clearBox(21, 44, 27, 98, 46, 74);
  // Nine-tier stepped gable roof running along X
  for (let tier = 0; tier < 9; tier += 1) {
    const ry0 = 47 + tier * 2 + Math.floor(tier / 2);
    const ry1 = ry0 + 2;
    const zPad = tier * 3;
    const z0 = 20 + zPad;
    const z1 = 81 - zPad;
    if (z0 <= z1) {
      g.box(13, ry0, z0, 106, ry1, z1, (tier % 2 === 0) ? P_ROOF_IRON : P_ROOF_SHINGLE, 'roof_tile');
      // End gable timber verge boards
      g.box(13, ry0, z0, 15, ry1, z1, P_TIMBER_DK, 'wood_planks');
      g.box(104, ry0, z0, 106, ry1, z1, P_TIMBER_DK, 'wood_planks');
      if (tier < 7 && z0 + 5 < z1 - 5) {
        g.clearBox(20, ry0, z0 + 5, 99, ry1, z1 - 5);
      }
    }
  }
  // Heavy riveted ridge beam crowning the gable roof (y = 69..71)
  g.box(12, 69, 48, 107, 71, 53, P_IRON_RIVET, 'forged_metal');
  g.box(12, 71, 49, 107, 71, 52, P_BRASS_TRIM, 'forged_metal');
  // Re-ensure solid rear chimney core through roof slope
  g.box(48, 44, 16, 71, 66, 30, P_BRICK_DK, 'stone_masonry');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptAditSupplyHearth(g);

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
