/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_adit_supply_hearth.js
 * Phase 4 P4S2 / Unified Variant B 0.0625m Architectural Upgrade:
 * `c7_dw_camp_adit_supply_hearth` - 矿道补给炉 (Basalt Adit Twin-Hearth Supply Station).
 *
 * Architectural craft (6.25cm micro-voxel scale, S = 1.6):
 *  1. Ground-flush stepped basalt & ore-stone adit plinth (`y = 0`, `groundOffsetY = 0`)
 *     with broad `+Z` front steps, front-left glowing adit wayfinder rune signpost
 *     (`emissive_rune`) & supply crates, and front-right dry-cavity carved stone seepage
 *     wash trough fed by an iron collection pipe (ZERO baked water_surface voxels;
 *     pool & spout pour declared via static top-level `waterLayout` v2).
 *  2. Four-facade coarse stone wainscot & bolted mine-timber supply lodge enhanced with
 *     ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) corner buttress piers,
 *     arched mine portal surround, corbelled chimney crown, eaves rafters, 6 iron-mullioned
 *     through-wall glass windows (`glassPanes`), and pitched shingle & corrugated-iron gable roof.
 *  3. Interior twin-hearth station (left coal forge hearth + pickaxe anvil, right stew cauldron
 *     hearth + glowing ember beds), timber boot-drying bench, serving counter, 6 `clothParts`,
 *     and 4 pivot-centered local-space `kineticParts` (`adit_supply_door`, `hearth_bellows_lever`,
 *     `porch_miner_lantern_left`, `porch_miner_lantern_right`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_dw_camp_adit_supply_hearth';

const VS = 0.0625;
const DIM_X = 192;
const DIM_Y = 148;
const DIM_Z = 166;

// Exact occupied bounds: x = 6..184 (11.1875m), z = 6..158 (9.5625m)
const OCC_X0 = 6;
const OCC_X1 = 184;
const OCC_Z0 = 6;
const OCC_Z1 = 158;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 95.5
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 82.5
const CX = 96;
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
const P_ORE_DK = paint('ashlar', 0x3b3d42);
const P_ORE_MID = paint('ashlar', 0x575a61);
const P_ORE_LT = paint('ashlar', 0x767a82);
const P_ORE_WARM = paint('ashlar', 0x656870);
const P_BRICK_RED = paint('ashlar', 0x823f32);
const P_BRICK_DK = paint('ashlar', 0x5e2d24);
const P_TIMBER_DK = paint('timber', 0x422c1d);
const P_TIMBER_MID = paint('timber', 0x66442c);
const P_TIMBER_WARM = paint('timber', 0x885e3c);
const P_TIMBER_AGED = paint('timber', 0x543824);
const P_PLASTER_CAMP = paint('plaster', 0xbab09e);
const P_ROOF_IRON = paint('tile', 0x454e59);
const P_ROOF_RUST = paint('tile', 0x52463d);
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
  compactStructure: true,
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['safe_camp', 'supply_forge', 'twin_hearth', 'adit_station']),
});

export const facadePlan = Object.freeze({
  a: 26,
  b: 165,
  c: 35,
  d: 126,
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
    z: toLocalZ(126),
    widthMeters: 2.0,
    heightMeters: 2.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'adit_twin_hearth_hall',
      name: '矿道双炉补给厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.375,
      bounds: Object.freeze({ minX: -3.8, maxX: 3.8, minZ: -2.4, maxZ: 2.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity seepage wash trough + iron spout pour) ----


// ---- Glass Panes (6 iron-mullioned through-wall glass windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(51), toLocalY(40), toLocalZ(122.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(139), toLocalY(40), toLocalZ(122.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(29.5), toLocalY(40), toLocalZ(66)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(29.5), toLocalY(40), toLocalZ(98)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(161), toLocalY(40), toLocalZ(66)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(161), toLocalY(40), toLocalZ(98)]), size: Object.freeze([1.3, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe4b3, opacity: 0.48 }),
]);

// ---- Cloth Parts (6 dust-proof canvas door curtains & amber/rust mining signal flags) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(85), toLocalY(50), toLocalZ(128.3)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c8e73, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(106), toLocalY(50), toLocalZ(128.3)]), size: Object.freeze([0.85, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x9c8e73, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(66), toLocalY(54), toLocalZ(146.4)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9922b, pin: 'top', amplitude: 0.09, phase: 2.3 }),
  Object.freeze({ position: Object.freeze([toLocalX(125), toLocalY(54), toLocalZ(146.4)]), size: Object.freeze([0.65, 1.8]), rotation: Object.freeze([0, 0, 0]), tint: 0xa63c29, pin: 'top', amplitude: 0.09, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLocalX(24), toLocalY(58), toLocalZ(82)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xd9922b, pin: 'top', amplitude: 0.08, phase: 4.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(166), toLocalY(58), toLocalZ(82)]), size: Object.freeze([0.7, 1.9]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xa63c29, pin: 'top', amplitude: 0.08, phase: 5.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'adit_supply_door',
    node: 'adit_supply_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(80), toLocalY(29), toLocalZ(122.5)]),
    position: Object.freeze([toLocalX(80), toLocalY(29), toLocalZ(122.5)]),
    rangeRad: 1.55,
    speed: 1.45,
  }),
  Object.freeze({
    id: 'hearth_bellows_lever',
    node: 'hearth_bellows_lever',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(67), toLocalY(24), toLocalZ(53)]),
    position: Object.freeze([toLocalX(67), toLocalY(24), toLocalZ(53)]),
    rangeRad: 0.28,
    speed: 1.65,
  }),
  Object.freeze({
    id: 'porch_miner_lantern_left',
    node: 'porch_miner_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(70), toLocalY(53), toLocalZ(141)]),
    position: Object.freeze([toLocalX(70), toLocalY(53), toLocalZ(141)]),
    rangeRad: 0.14,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'porch_miner_lantern_right',
    node: 'porch_miner_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(120), toLocalY(53), toLocalZ(141)]),
    position: Object.freeze([toLocalX(120), toLocalY(53), toLocalZ(141)]),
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
    makeSocket('sock_adit_door', toLocalX(CX), toLocalY(8), toLocalZ(141), toLocalX(CX), toLocalY(8), toLocalZ(128), toLocalX(CX), toLocalY(8), toLocalZ(109), 'adit_supply_door'),
    makeSocket('sock_forge_bellows', toLocalX(74), toLocalY(8), toLocalZ(67), toLocalX(72), toLocalY(8), toLocalZ(58), toLocalX(77), toLocalY(8), toLocalZ(72), 'hearth_bellows_lever'),
    makeSocket('sock_miners_bench', toLocalX(61), toLocalY(8), toLocalZ(90), toLocalX(51), toLocalY(8), toLocalZ(90), toLocalX(64), toLocalY(8), toLocalZ(90)),
    makeSocket('sock_soup_counter', toLocalX(125), toLocalY(8), toLocalZ(86), toLocalX(134), toLocalY(8), toLocalZ(86), toLocalX(122), toLocalY(8), toLocalZ(86)),
    makeSocket('sock_wash_trough', toLocalX(149), toLocalY(8), toLocalZ(154), toLocalX(149), toLocalY(8), toLocalZ(147), toLocalX(149), toLocalY(8), toLocalZ(157)),
    makeSocket('sock_wayfinder_beacon', toLocalX(32), toLocalY(8), toLocalZ(152), toLocalX(32), toLocalY(8), toLocalZ(146), toLocalX(32), toLocalY(8), toLocalZ(155)),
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
      at: Object.freeze([toLocalX(CX), toLocalY(29), toLocalZ(122.5)]),
    }),
    Object.freeze({
      id: 'port_twin_hearth_bellows',
      kind: 'control',
      socket: 'sock_forge_bellows',
      node: 'hearth_bellows_lever',
      at: Object.freeze([toLocalX(67), toLocalY(24), toLocalZ(53)]),
    }),
    Object.freeze({
      id: 'port_miners_bench',
      kind: 'seat',
      socket: 'sock_miners_bench',
      at: Object.freeze([toLocalX(43), toLocalY(16), toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'port_soup_supply_counter',
      kind: 'counter',
      socket: 'sock_soup_counter',
      at: Object.freeze([toLocalX(144), toLocalY(21), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'port_adit_wash_trough',
      kind: 'water',
      socket: 'sock_wash_trough',
      at: Object.freeze([toLocalX(150), toLocalY(18), toLocalZ(138)]),
    }),
    Object.freeze({
      id: 'port_camp_wayfinder_light',
      kind: 'light',
      socket: 'sock_wayfinder_beacon',
      at: Object.freeze([toLocalX(32), toLocalY(42), toLocalZ(141)]),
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
  // Heavy iron-strapped mine-timber door (30x38x5 -> 1.875m x 2.375m x 0.3125m)
  const sg = new VoxelCraftGrid(30, 38, 5, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 29, 37, 4, P_TIMBER_MID, 'wood_planks');
  sg.box(0, 0, 0, 29, 2, 4, P_IRON_DK, 'forged_metal');
  sg.box(0, 17, 0, 29, 19, 4, P_IRON_DK, 'forged_metal');
  sg.box(0, 35, 0, 29, 37, 4, P_IRON_DK, 'forged_metal');
  sg.box(13, 24, 0, 16, 29, 4, P_LAMP_WARM, 'emissive_glow');
  sg.box(24, 14, 0, 27, 19, 4, P_BRASS_TRIM, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.9375, -1.1875, 0);
}

function buildBellowsLeverBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 6, 6, { voxelSizeMeters: VS });
  sg.box(0, 2, 2, 15, 3, 3, P_TIMBER_WARM, 'wood_planks');
  sg.box(0, 0, 0, 5, 5, 5, P_IRON_DK, 'forged_metal');
  sg.box(13, 2, 2, 15, 3, 3, P_BRASS_TRIM, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.2, 0);
}

function buildMinerLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRASS_TRIM, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_LAMP_WARM, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRASS_TRIM, 'forged_metal');
  sg.box(4, 0, 4, 5, 0, 5, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(80), toLocalY(29), toLocalZ(122.5)];
  const pBellows = [toLocalX(67), toLocalY(24), toLocalZ(53)];
  const pLampL = [toLocalX(70), toLocalY(53), toLocalZ(141)];
  const pLampR = [toLocalX(120), toLocalY(53), toLocalZ(141)];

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

function sculptAditSupplyHearth(g, isLod1) {
  const FLOOR_Y = 8;
  const PLATE_Y = 70;

  // 1. Ground-flush Ore-Stone & Basalt Adit Plinth (y = 0..8)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_ORE_DK, 'stone_masonry');
  g.box(16, 3, 19, 174, 5, 150, P_ORE_MID, 'stone_masonry');
  g.box(22, 6, 26, 168, FLOOR_Y, 147, P_TIMBER_MID, 'wood_planks');
  g.box(22, 6, 26, 168, FLOOR_Y, 35, P_ORE_LT, 'stone_masonry');
  g.box(131, 6, 126, 168, FLOOR_Y, 147, P_ORE_LT, 'stone_masonry');

  // Front (+Z) broad stepped stone & timber porch stairs (x = 74..117, z = 148..157)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(74, 3, 147 + s * 3, 117, Math.max(3, sy), 149 + s * 3, (s % 2 === 0) ? P_ORE_LT : P_ORE_WARM, 'stone_masonry');
  }

  // 2. Front-Right Dry-Cavity Carved Stone Seepage Wash Trough (x = 134..165, z = 128..147, ZERO baked water!)
  g.box(134, 9, 128, 165, 21, 147, P_ORE_MID, 'stone_masonry');
  g.box(136, 21, 130, 163, 21, 145, P_ORE_LT, 'stone_masonry');
  g.clearBox(139, 11, 133, 160, 21, 142);
  g.box(147, 22, 125, 152, 26, 133, P_IRON_RIVET, 'forged_metal');
  g.box(147, 22, 133, 152, 24, 134, P_BRASS_TRIM, 'forged_metal');

  // 3. Front-Left Camp Wayfinder Rune Signpost & Supply Crates (x = 26..60, z = 131..146)
  g.box(27, 9, 136, 35, 16, 144, P_ORE_DK, 'stone_masonry');
  g.box(29, 17, 138, 34, 51, 142, P_TIMBER_DK, 'wood_planks');
  g.box(26, 37, 138, 37, 46, 142, P_IRON_DK, 'forged_metal');
  g.box(29, 38, 136, 34, 45, 144, P_WAY_RUNE, 'emissive_rune');
  g.box(27, 48, 136, 35, 51, 144, P_ROOF_IRON, 'forged_metal');
  // Stacked expedition supply crates & coal brick bin
  g.box(40, 9, 131, 51, 19, 142, P_CRATE_WOOD, 'wood_planks');
  g.box(42, 20, 133, 50, 27, 141, P_TIMBER_WARM, 'wood_planks');
  g.box(53, 9, 133, 61, 16, 142, P_ORE_DK, 'stone_masonry');

  // 4. Four-Facade Stone Wainscot & Bolted Mine-Timber Supply Lodge (x = 26..165, z = 35..126, y = 9..70)
  g.box(26, 9, 35, 165, 32, 126, P_ORE_MID, 'stone_masonry');
  g.box(26, 33, 35, 165, PLATE_Y, 126, P_PLASTER_CAMP, 'plaster_wall');
  g.clearBox(34, 9, 43, 157, PLATE_Y - 2, 118);

  // Heavy bolted mine-timber framing posts & beams wrapping all 4 facades
  for (const tx of [26, 70, 117, 160]) {
    g.box(tx, 9, 123, tx + 5, PLATE_Y, 128, P_TIMBER_DK, 'wood_planks');
    g.box(tx, 9, 34, tx + 5, PLATE_Y, 38, P_TIMBER_DK, 'wood_planks');
  }
  for (const tz of [35, 78, 122]) {
    g.box(24, 9, tz, 29, PLATE_Y, tz + 5, P_TIMBER_DK, 'wood_planks');
    g.box(162, 9, tz, 166, PLATE_Y, tz + 5, P_TIMBER_DK, 'wood_planks');
  }
  for (const ty of [32, 67]) {
    g.box(24, ty, 34, 166, ty + 2, 37, P_TIMBER_DK, 'wood_planks');
    g.box(24, ty, 125, 166, ty + 2, 128, P_TIMBER_DK, 'wood_planks');
    g.box(24, ty, 34, 27, ty + 2, 128, P_TIMBER_DK, 'wood_planks');
    g.box(163, ty, 34, 166, ty + 2, 128, P_TIMBER_DK, 'wood_planks');
  }

  if (!isLod1) {
    // ArchitecturalRelief stepped stone corner piers & timber wallFrame belt details
    const frontF = wallFrame(g, 'front', 126);
    const rearF = wallFrame(g, 'rear', 35);
    const leftF = wallFrame(g, 'left', 26);
    const rightF = wallFrame(g, 'right', 165);
    for (const u of [30, 161]) {
      steppedPier(frontF, { center: u, base: 9, spring: 34, half: 2, stone: P_ORE_WARM, trim: P_ORE_LT });
      steppedPier(rearF, { center: u, base: 9, spring: 34, half: 2, stone: P_ORE_WARM, trim: P_ORE_LT });
    }
    steppedPier(leftF, { center: 80, base: 9, spring: 34, half: 2, stone: P_ORE_WARM, trim: P_ORE_LT });
    steppedPier(rightF, { center: 80, base: 9, spring: 34, half: 2, stone: P_ORE_WARM, trim: P_ORE_LT });
    frontF(30, 32, 0, 161, 34, 2, P_TIMBER_AGED);
    rearF(30, 32, 0, 161, 34, 2, P_TIMBER_AGED);
  }

  // Front (+Z) Main Arched Adit Portal (x = 80..110, y = 9..48, z = 118..128)
  g.clearBox(80, 9, 118, 110, 48, 128);
  g.box(75, 9, 125, 79, 51, 130, P_TIMBER_WARM, 'wood_planks');
  g.box(111, 9, 125, 115, 51, 130, P_TIMBER_WARM, 'wood_planks');
  g.box(74, 50, 125, 117, 53, 131, P_TIMBER_DK, 'wood_planks');
  if (!isLod1) {
    const portalF = wallFrame(g, 'front', 126);
    archRing(portalF, { center: 95, spring: 36, radius: 15, thickness: 3, depth: 3, stone: P_ORE_LT, joint: P_ORE_DK, key: P_BRASS_TRIM });
  }

  // Front (+Z) Projecting Corrugated-Iron Porch Awning & Twin Bolted Columns (x = 62..128, z = 126..146)
  for (const px of [66, 120]) {
    g.box(px, 9, 139, px + 5, 54, 144, P_TIMBER_DK, 'wood_planks');
    g.box(px - 2, 9, 138, px + 7, 14, 146, P_ORE_DK, 'stone_masonry');
  }
  g.box(62, 54, 126, 128, 58, 146, P_ROOF_IRON, 'roof_tile');
  g.box(64, 59, 126, 126, 61, 138, P_ROOF_SHINGLE, 'roof_tile');
  g.box(93, 56, 144, 98, 58, 146, P_LAMP_WARM, 'emissive_glow');

  // Six Iron-Mullioned Through-Wall Glass Windows
  for (const wx of [42, 130]) {
    g.clearBox(wx, 34, 118, wx + 19, 46, 128);
    g.box(wx - 2, 32, 123, wx + 21, 33, 128, P_IRON_DK, 'forged_metal');
    g.box(wx - 2, 47, 123, wx + 21, 48, 128, P_IRON_DK, 'forged_metal');
    g.box(wx + 9, 34, 125, wx + 10, 46, 126, P_IRON_DK, 'forged_metal');
  }
  for (const wz of [56, 88]) {
    g.clearBox(24, 34, wz, 34, 46, wz + 18);
    g.box(24, 32, wz - 2, 29, 33, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(24, 47, wz - 2, 29, 48, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(26, 34, wz + 8, 27, 46, wz + 9, P_IRON_DK, 'forged_metal');

    g.clearBox(157, 34, wz, 166, 46, wz + 18);
    g.box(162, 32, wz - 2, 166, 33, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(162, 47, wz - 2, 166, 48, wz + 20, P_IRON_DK, 'forged_metal');
    g.box(163, 34, wz + 8, 164, 46, wz + 9, P_IRON_DK, 'forged_metal');
  }

  // 5. Rear-Center Projecting Red-Brick & Basalt Twin-Hearth Furnace & Tall Chimney (x = 69..122, z = 22..51, y = 9..141)
  g.box(69, 9, 22, 122, 58, 51, P_BRICK_RED, 'stone_masonry');
  g.box(67, 9, 22, 123, 18, 53, P_ORE_DK, 'stone_masonry');
  g.box(67, 38, 22, 123, 42, 53, P_ORE_LT, 'stone_masonry');
  // Left firebox cavity + glowing ember bed
  g.clearBox(74, 19, 38, 91, 35, 51);
  g.box(75, 18, 38, 90, 21, 46, P_EMBER_HOT, 'emissive_glow');
  // Right firebox cavity + glowing ember bed + iron cauldron
  g.clearBox(99, 19, 38, 117, 35, 51);
  g.box(101, 18, 38, 115, 21, 46, P_EMBER_HOT, 'emissive_glow');
  g.box(104, 24, 40, 112, 30, 48, P_IRON_DK, 'forged_metal');
  g.box(107, 30, 43, 109, 37, 45, P_IRON_RIVET, 'forged_metal');
  // Tapered twin-flue stone & red-brick chimney rising through roof to y = 141
  g.box(77, 58, 26, 114, 106, 48, P_BRICK_DK, 'stone_masonry');
  g.box(82, 107, 29, 109, 133, 45, P_ORE_MID, 'stone_masonry');
  g.box(78, 134, 26, 112, 136, 48, P_IRON_DK, 'forged_metal');
  g.box(80, 137, 27, 83, 139, 30, P_IRON_DK, 'forged_metal');
  g.box(107, 137, 27, 110, 139, 30, P_IRON_DK, 'forged_metal');
  g.box(80, 137, 43, 83, 139, 46, P_IRON_DK, 'forged_metal');
  g.box(107, 137, 43, 110, 139, 46, P_IRON_DK, 'forged_metal');
  g.box(78, 140, 26, 112, 141, 48, P_IRON_RIVET, 'forged_metal');

  // 6. Interior Supply Furnishings (y = 9..29)
  g.box(56, 9, 56, 62, 16, 61, P_ORE_DK, 'stone_masonry');
  g.box(54, 17, 54, 64, 21, 62, P_IRON_DK, 'forged_metal');
  g.box(38, 16, 75, 50, 18, 104, P_TIMBER_WARM, 'wood_planks');
  g.box(40, 9, 78, 48, 15, 82, P_TIMBER_DK, 'wood_planks');
  g.box(40, 9, 98, 48, 15, 101, P_TIMBER_DK, 'wood_planks');
  g.box(139, 9, 67, 154, 21, 104, P_TIMBER_MID, 'wood_planks');
  g.box(138, 22, 66, 154, 24, 106, P_CRATE_WOOD, 'wood_planks');
  g.box(142, 25, 74, 149, 29, 80, P_BRASS_TRIM, 'forged_metal');

  // 7. Pitched Corrugated-Iron & Shingle Gable Roof (y = 70..114)
  g.box(19, 70, 29, 171, 74, 133, P_ROOF_SHINGLE, 'roof_tile');
  g.clearBox(34, 70, 43, 157, 74, 118);
  for (let tier = 0; tier < 14; tier += 1) {
    const ry0 = 75 + tier * 2 + Math.floor(tier * 0.65);
    const ry1 = ry0 + 2;
    const zPad = tier * 3;
    const z0 = 32 + zPad;
    const z1 = 130 - zPad;
    if (z0 <= z1) {
      const rCol = tier % 3 === 0 ? P_ROOF_IRON : (tier % 3 === 1 ? P_ROOF_RUST : P_ROOF_SHINGLE);
      g.box(21, ry0, z0, 170, ry1, z1, rCol, 'roof_tile');
      g.box(21, ry0, z0, 24, ry1, z1, P_TIMBER_DK, 'wood_planks');
      g.box(166, ry0, z0, 170, ry1, z1, P_TIMBER_DK, 'wood_planks');
      if (tier < 11 && z0 + 7 < z1 - 7) {
        g.clearBox(32, ry0, z0 + 7, 158, ry1, z1 - 7);
      }
    }
  }
  if (!isLod1) {
    // Exposed mine-timber eaves rafters
    for (let rx = 24; rx <= 166; rx += 12) {
      g.box(rx, 67, 29, rx + 2, 69, 35, P_TIMBER_AGED, 'wood_planks');
      g.box(rx, 67, 126, rx + 2, 69, 132, P_TIMBER_AGED, 'wood_planks');
    }
  }
  // Heavy riveted ridge beam crowning the gable roof (y = 110..114)
  g.box(19, 110, 77, 171, 113, 85, P_IRON_RIVET, 'forged_metal');
  g.box(19, 113, 78, 171, 114, 83, P_BRASS_TRIM, 'forged_metal');
  // Re-ensure solid rear chimney core through roof slope
  g.box(77, 70, 26, 114, 106, 48, P_BRICK_DK, 'stone_masonry');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "adit_wash_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 462,
    spillRimY: 1.313,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "adit_wash_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.375,
          y: 1.313,
          z: 3.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2252,
      }),
      Object.freeze({
        id: "adit_wash_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.375,
          y: 1.463,
          z: 3.306,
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
    id: "adit_wash_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.375,
      y: 1.563,
      z: 3.4375,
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
  sculptAditSupplyHearth(g, isLod1);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.875,9.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":3.85,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
