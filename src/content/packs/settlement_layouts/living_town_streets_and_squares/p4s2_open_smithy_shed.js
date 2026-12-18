/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_open_smithy_shed.js
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.6):
 * `c8_str_open_smithy_shed` - 铁匠露天棚 (Open-Veranda Blacksmith Forge Shed).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_open_smithy_shed';

const VS = 0.0625;
const DIM_X = 179;
const DIM_Y = 154;
const DIM_Z = 141;

const OCC_MIN_X = 6;
const OCC_MAX_X = 171;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 133;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 89.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 70.0
const CX = 90;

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
const P_BLUESTONE = paint('ashlar', 0x67707b);
const P_BLUESTONE_DK = paint('ashlar', 0x484f58);
const P_BLUESTONE_LT = paint('ashlar', 0x89929e);
const P_LIMESTONE = paint('ashlar', 0xc9c0ae);
const P_LIMESTONE_WARM = paint('ashlar', 0xb8ae9b);
const P_EARTH_DECK = paint('ashlar', 0x766c5f);
const P_BRICK = paint('ashlar', 0x9c4534);
const P_BRICK_DK = paint('ashlar', 0x753225);
const P_BRICK_LT = paint('ashlar', 0xb85946);
const P_BRICK_SOOT = paint('ashlar', 0x5c2b22);
const P_SLATE_DK = paint('tile', 0x35404c);
const P_SLATE = paint('tile', 0x4b5968);
const P_SLATE_LT = paint('tile', 0x5f7082);
const P_OAK_DK = paint('timber', 0x47301e);
const P_OAK_AGED = paint('timber', 0x5a3d26);
const P_OAK = paint('timber', 0x6b4a2e);
const P_OAK_LT = paint('timber', 0x8f6742);
const P_LEATHER = paint('silk', 0x6e3a24);
const P_COAL = paint('ashlar', 0x22252a);
const P_IRON_DK = paint('metal', 0x2a2f36);
const P_IRON = paint('metal', 0x4d5560);
const P_BRONZE = paint('metal', 0xb28436);
const P_BRONZE_BR = paint('metal', 0xdea949);
const P_FORGE_GLOW = paint('metal', 0xff781f);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x5cd8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 810,
  name: '铁匠露天棚',
  nameEn: 'Open-Veranda Blacksmith Forge Shed',
  lore: '半敞木棚下红砖锻炉火苗正旺，配连动皮风箱、带角钢砧与干砌石质淬火槽，外廊悬铁砧招牌与防火星帆布帘，檐下风灯入夜长明。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'open_smithy_shed',
  compactStructure: true,
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['town_street', 'artisan_lane', 'blacksmith_shed', 'anvil_forge']),
  scene: Object.freeze({
    districtRole: 'artisan_lane',
    peakHours: '07:00-17:30',
    ambientNpcRoles: Object.freeze(['blacksmith', 'bellows_apprentice', 'waiting_farmer']),
    acousticMoodTag: 'anvil_hammer_sparks',
  }),
});

export const facadePlan = Object.freeze({
  a: 19,
  b: 157,
  c: 19,
  d: 115,
  mid: CX,
  grade: 8,
  plate: 67,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.7]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.5,
    z: toLocalZ(115),
    widthMeters: 4.4,
    heightMeters: 3.5,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_veranda_smithy_floor',
      name: '露天铁匠棚锻造与淬火工区',
      story: 1,
      floorY: 0.5,
      ceilingY: 4.1875,
      bounds: Object.freeze({ minX: -4.0, maxX: 4.0, minZ: -2.8, maxZ: 2.6 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: dry-masonry stone quench trough, ZERO baked water voxels) ----


// ---- Glass Panes (4 iron-barred rear and east ventilation windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(99), toLocalY(38), toLocalZ(23.2)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(131), toLocalY(38), toLocalZ(23.2)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(154.4), toLocalY(38), toLocalZ(42)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
  Object.freeze({ position: Object.freeze([toLocalX(154.4), toLocalY(38), toLocalZ(61)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xcfe2f0, opacity: 0.42 }),
]);

// ---- Cloth Parts (4 spark-guard canvas eaves & artisan lane banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(58), toLocalY(61), toLocalZ(116)]), size: Object.freeze([2.8, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6462b, pin: 'top', amplitude: 0.05, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(122), toLocalY(61), toLocalZ(116)]), size: Object.freeze([2.8, 0.7]), rotation: Object.freeze([0, 0, 0]), tint: 0xa6462b, pin: 'top', amplitude: 0.05, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(26), toLocalY(42), toLocalZ(112.8)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b4d63, pin: 'top', amplitude: 0.07, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(150), toLocalY(42), toLocalZ(112.8)]), size: Object.freeze([0.55, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x3b4d63, pin: 'top', amplitude: 0.07, phase: 4.2 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'forge_bellows_arm',
    node: 'forge_bellows_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(74), toLocalY(29), toLocalZ(45)]),
    position: Object.freeze([toLocalX(74), toLocalY(29), toLocalZ(45)]),
    rangeRad: 0.28,
    speed: 1.8,
  }),
  Object.freeze({
    id: 'anvil_signboard',
    node: 'anvil_signboard',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(26), toLocalY(61), toLocalZ(118)]),
    position: Object.freeze([toLocalX(26), toLocalY(61), toLocalZ(118)]),
    rangeRad: 0.22,
    speed: 1.3,
  }),
  Object.freeze({
    id: 'coal_bunker_lid',
    node: 'coal_bunker_lid',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(22), toLocalY(18), toLocalZ(56)]),
    position: Object.freeze([toLocalX(22), toLocalY(18), toLocalZ(56)]),
    rangeRad: 1.25,
    speed: 1.4,
  }),
  Object.freeze({
    id: 'veranda_lantern_center',
    node: 'veranda_lantern_center',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(66), toLocalZ(109)]),
    position: Object.freeze([toLocalX(CX), toLocalY(66), toLocalZ(109)]),
    rangeRad: 0.16,
    speed: 1.5,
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
    makeSocket('sock_smithy_front_entry', toLocalX(CX), toLocalY(3), toLocalZ(125), toLocalX(CX), toLocalY(8), toLocalZ(112), toLocalX(CX), toLocalY(3), toLocalZ(128)),
    makeSocket('sock_coal_bunker', toLocalX(6), toLocalY(3), toLocalZ(56), toLocalX(13), toLocalY(3), toLocalZ(56), toLocalX(6), toLocalY(3), toLocalZ(61), 'coal_bunker_lid'),
    makeSocket('sock_quench_trough', toLocalX(115), toLocalY(8), toLocalZ(82), toLocalX(122), toLocalY(8), toLocalZ(82), toLocalX(112), toLocalY(8), toLocalZ(82)),
    makeSocket('sock_anvil_station', toLocalX(94), toLocalY(8), toLocalZ(90), toLocalX(94), toLocalY(8), toLocalZ(82), toLocalX(94), toLocalY(8), toLocalZ(93)),
    makeSocket('sock_waiting_bench', toLocalX(51), toLocalY(8), toLocalZ(106), toLocalX(51), toLocalY(8), toLocalZ(99), toLocalX(51), toLocalY(8), toLocalZ(109)),
    makeSocket('sock_forge_hearth', toLocalX(56), toLocalY(8), toLocalZ(67), toLocalX(56), toLocalY(8), toLocalZ(59), toLocalX(56), toLocalY(8), toLocalZ(70)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_smithy_entry',
      kind: 'door',
      socket: 'sock_smithy_front_entry',
      at: Object.freeze([toLocalX(CX), toLocalY(22), toLocalZ(115)]),
    }),
    Object.freeze({
      id: 'port_coal_bunker_ctrl',
      kind: 'control',
      socket: 'sock_coal_bunker',
      node: 'coal_bunker_lid',
      at: Object.freeze([toLocalX(16), toLocalY(18), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(131), toLocalY(19.5), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'port_anvil_counter',
      kind: 'counter',
      socket: 'sock_anvil_station',
      at: Object.freeze([toLocalX(94), toLocalY(22), toLocalZ(75)]),
    }),
    Object.freeze({
      id: 'port_waiting_seat',
      kind: 'seat',
      socket: 'sock_waiting_bench',
      at: Object.freeze([toLocalX(51), toLocalY(14), toLocalZ(98)]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_forge_hearth',
      at: Object.freeze([toLocalX(56), toLocalY(22), toLocalZ(45)]),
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

// ---- Local-space kinetic child meshes (scaled 1.6x to 0.0625m) ----
function buildForgeBellowsArmBuffers(lodStep) {
  const sg = new VoxelCraftGrid(22, 11, 16, { voxelSizeMeters: VS });
  sg.box(2, 0, 3, 16, 6, 11, P_LEATHER, 'stone_masonry');
  sg.box(2, 6, 2, 18, 8, 13, P_OAK, 'wood_planks');
  sg.box(18, 6, 6, 21, 8, 8, P_OAK_LT, 'wood_planks');
  sg.box(2, 2, 6, 4, 5, 8, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.6, -0.2, 0);
}

function buildAnvilSignboardBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 14, 5, { voxelSizeMeters: VS });
  sg.box(3, 10, 2, 4, 13, 2, P_IRON_DK, 'forged_metal');
  sg.box(11, 10, 2, 12, 13, 2, P_IRON_DK, 'forged_metal');
  sg.box(2, 2, 2, 13, 10, 2, P_OAK_DK, 'wood_planks');
  sg.box(3, 5, 1, 11, 6, 3, P_BRONZE_BR, 'forged_metal');
  sg.box(5, 3, 1, 10, 4, 3, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function buildCoalBunkerLidBuffers(lodStep) {
  const sg = new VoxelCraftGrid(16, 5, 29, { voxelSizeMeters: VS });
  sg.box(2, 0, 2, 13, 2, 26, P_OAK, 'wood_planks');
  sg.box(2, 2, 5, 13, 3, 7, P_IRON_DK, 'forged_metal');
  sg.box(2, 2, 21, 13, 3, 23, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -0.4, 0, 0);
}

function buildVerandaLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(3, 10, 3, 5, 13, 5, P_IRON_DK, 'forged_metal');
  sg.box(2, 8, 2, 6, 9, 6, P_BRONZE, 'forged_metal');
  sg.box(3, 3, 3, 5, 7, 5, P_LANTERN_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 6, 2, 6, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.8, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'forge_bellows_arm',
      isBone: true,
      position: [toLocalX(74), toLocalY(29), toLocalZ(45)],
      pivot: [toLocalX(74), toLocalY(29), toLocalZ(45)],
      rotation: [0, 0, 0],
      buffers: buildForgeBellowsArmBuffers(lodStep),
    },
    {
      name: 'anvil_signboard',
      isBone: true,
      position: [toLocalX(26), toLocalY(61), toLocalZ(118)],
      pivot: [toLocalX(26), toLocalY(61), toLocalZ(118)],
      rotation: [0, 0, 0],
      buffers: buildAnvilSignboardBuffers(lodStep),
    },
    {
      name: 'coal_bunker_lid',
      isBone: true,
      position: [toLocalX(22), toLocalY(18), toLocalZ(56)],
      pivot: [toLocalX(22), toLocalY(18), toLocalZ(56)],
      rotation: [0, 0, 0],
      buffers: buildCoalBunkerLidBuffers(lodStep),
    },
    {
      name: 'veranda_lantern_center',
      isBone: true,
      position: [toLocalX(CX), toLocalY(66), toLocalZ(109)],
      pivot: [toLocalX(CX), toLocalY(66), toLocalZ(109)],
      rotation: [0, 0, 0],
      buffers: buildVerandaLanternBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (scaled 1.6x to 0.0625m with ArchitecturalRelief) ----
function sculptOpenSmithyShed(g, isLod1) {
  // 1. Ground-flush Cobblestone Street Skirt (y = 0..2, exact x=6..171, z=6..133)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_BLUESTONE, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MIN_Z + 4, P_BLUESTONE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MAX_Z - 4, OCC_MAX_X, 2, OCC_MAX_Z, P_BLUESTONE_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MIN_X + 4, 2, OCC_MAX_Z, P_BLUESTONE_DK, 'stone_masonry');
  g.box(OCC_MAX_X - 4, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_BLUESTONE_DK, 'stone_masonry');
  if (!isLod1) {
    for (let x = OCC_MIN_X + 8; x <= OCC_MAX_X - 12; x += 12) {
      for (let z = OCC_MIN_Z + 8; z <= OCC_MAX_Z - 12; z += 12) {
        g.box(x, 2, z, x + 5, 2, z + 5, P_BLUESTONE_LT, 'stone_masonry');
      }
    }
  }

  // 2. Raised Rough-Stone & Packed-Earth Smithy Work Plinth (x = 19..157, z = 19..115, y = 3..8)
  g.box(19, 3, 19, 157, 8, 115, P_BLUESTONE, 'stone_masonry');
  g.box(19, 3, 19, 157, 8, 23, P_BLUESTONE_DK, 'stone_masonry');
  g.box(19, 3, 111, 157, 8, 115, P_BLUESTONE_DK, 'stone_masonry');
  g.box(19, 3, 19, 23, 8, 115, P_BLUESTONE_DK, 'stone_masonry');
  g.box(153, 3, 19, 157, 8, 115, P_BLUESTONE_DK, 'stone_masonry');
  g.box(24, 8, 24, 152, 8, 110, P_EARTH_DECK, 'stone_masonry');

  // Front (+Z) Stepped Stone Entry Apron (x = 54..125, z = 116..122)
  for (let s = 0; s < 6; s++) {
    g.box(54, 3, 116 + s, 125, Math.max(3, 8 - s), 116 + s, s % 2 === 0 ? P_LIMESTONE : P_LIMESTONE_WARM, 'stone_masonry');
  }

  // External West Timber-Curbed Charcoal Bunker (x = 10..22, z = 42..70, y = 3..18)
  g.box(10, 3, 42, 22, 16, 70, P_OAK_DK, 'wood_planks');
  g.box(11, 13, 44, 21, 16, 69, P_COAL, 'stone_masonry');

  // 3. Six Mortised Dark-Oak Columns, North Buttressed Bluestone Wall & East Tool Bay (y = 9..67)
  for (const colX of [26, CX, 150]) {
    for (const colZ of [26, 109]) {
      g.box(colX - 3, 9, colZ - 3, colX + 3, 14, colZ + 3, P_LIMESTONE, 'stone_masonry');
      g.box(colX - 2, 15, colZ - 2, colX + 2, 67, colZ + 2, P_OAK_DK, 'wood_planks');
      g.box(colX - 5, 61, colZ - 2, colX + 5, 64, colZ + 2, P_OAK, 'wood_planks');
      g.box(colX - 2, 61, colZ - 5, colX + 2, 64, colZ + 5, P_OAK, 'wood_planks');
    }
  }
  // Twin glowing forge-shed lanterns on front columns
  for (const lx of [24, 150]) {
    g.box(lx, 42, 112, lx + 2, 46, 114, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx, 47, 110, lx + 2, 48, 114, P_IRON_DK, 'forged_metal');
  }
  // Wrought-iron hanging bracket for anvil signboard at front-west column
  g.box(24, 62, 110, 27, 64, 120, P_IRON_DK, 'forged_metal');

  // Buttressed North (-Z) Bluestone Rear Wall (x = 22..154, z = 22..26, y = 9..67)
  g.box(22, 9, 22, 154, 67, 26, P_BLUESTONE, 'stone_masonry');
  for (const bx of [26, CX, 150]) {
    g.box(bx - 3, 3, 18, bx + 3, 38, 22, P_BLUESTONE_DK, 'stone_masonry');
    g.box(bx - 3, 39, 19, bx + 3, 58, 22, P_LIMESTONE, 'stone_masonry');
  }
  // Carve 2 North rear iron-barred ventilation windows (x = 99, 131, y = 30..45)
  for (const wx of [99, 131]) {
    g.clearBox(wx - 6, 30, 21, wx + 6, 45, 27);
    g.box(wx - 8, 28, 21, wx + 8, 29, 27, P_LIMESTONE, 'stone_masonry');
    g.box(wx - 8, 46, 21, wx + 8, 47, 27, P_OAK_DK, 'wood_planks');
    g.box(wx, 30, 24, wx + 1, 45, 24, P_IRON_DK, 'forged_metal');
    if (!isLod1) {
      g.box(wx - 3, 30, 24, wx - 3, 45, 24, P_IRON_DK, 'forged_metal');
      g.box(wx + 4, 30, 24, wx + 4, 45, 24, P_IRON_DK, 'forged_metal');
      g.box(wx - 6, 37, 24, wx + 6, 38, 24, P_IRON_DK, 'forged_metal');
    }
  }

  // West (-X) Dwarf Stone Wall & East (+X) Half-Wall Tool Storage Enclosure
  g.box(22, 9, 26, 26, 29, 109, P_BLUESTONE, 'stone_masonry');
  g.box(22, 30, 26, 26, 32, 109, P_LIMESTONE, 'stone_masonry');
  g.box(150, 9, 26, 154, 67, 74, P_BLUESTONE, 'stone_masonry');
  for (const wz of [42, 61]) {
    g.clearBox(149, 30, wz - 6, 155, 45, wz + 6);
    g.box(149, 28, wz - 8, 155, 29, wz + 8, P_LIMESTONE, 'stone_masonry');
    g.box(149, 46, wz - 8, 155, 47, wz + 8, P_OAK_DK, 'wood_planks');
    if (!isLod1) {
      g.box(152, 30, wz, 152, 45, wz + 1, P_IRON_DK, 'forged_metal');
      g.box(152, 37, wz - 6, 152, 38, wz + 6, P_IRON_DK, 'forged_metal');
    }
  }

  // ArchitecturalRelief on North & East masonry walls (LOD0)
  if (!isLod1) {
    const northStamp = wallFrame(g, 'rear', 22);
    const eastStamp = wallFrame(g, 'right', 154);
    steppedPier(northStamp, { center: 58, base: 9, spring: 46, half: 3, stone: P_BLUESTONE_DK, trim: P_LIMESTONE_WARM });
    steppedPier(northStamp, { center: 115, base: 9, spring: 46, half: 3, stone: P_BLUESTONE_DK, trim: P_LIMESTONE_WARM });
    northStamp(28, 26, 0, 148, 27, 2, P_LIMESTONE_WARM);
    northStamp(28, 61, 0, 148, 63, 2, P_OAK_AGED);
    steppedPier(eastStamp, { center: 28, base: 9, spring: 46, half: 3, stone: P_BLUESTONE_DK, trim: P_LIMESTONE_WARM });
    steppedPier(eastStamp, { center: 72, base: 9, spring: 46, half: 3, stone: P_BLUESTONE_DK, trim: P_LIMESTONE_WARM });
    eastStamp(30, 26, 0, 70, 27, 2, P_LIMESTONE_WARM);
  }

  // Upper Perimeter Timber Ring Beams (y = 64..67)
  g.box(22, 64, 107, 154, 67, 110, P_OAK_DK, 'wood_planks');
  g.box(22, 64, 24, 154, 67, 27, P_OAK_DK, 'wood_planks');
  g.box(22, 64, 24, 26, 67, 110, P_OAK_DK, 'wood_planks');
  g.box(150, 64, 24, 154, 67, 110, P_OAK_DK, 'wood_planks');

  // 4. Red-Brick & Ashlar Forge Hearth, Glowing Ember Bed & Tall Corbelled Chimney (x = 38..74, z = 29..58, y = 9..138)
  g.box(38, 9, 29, 74, 24, 58, P_BRICK_DK, 'stone_masonry');
  g.clearBox(50, 9, 54, 62, 18, 59);
  g.box(51, 9, 51, 61, 13, 54, P_COAL, 'stone_masonry');
  // Glowing red-hot forge ember bed
  g.box(50, 24, 40, 62, 27, 51, P_FORGE_GLOW, 'emissive_glow');
  // Rear & side firebox masonry cheeks + tapered brick hood (y = 25..70)
  g.box(38, 25, 29, 74, 42, 35, P_BRICK, 'stone_masonry');
  g.box(38, 25, 35, 45, 42, 56, P_BRICK, 'stone_masonry');
  g.box(67, 25, 35, 74, 42, 56, P_BRICK, 'stone_masonry');
  if (!isLod1) {
    const hearthFront = wallFrame(g, 'front', 58);
    archRing(hearthFront, {
      center: 56, spring: 14, radius: 6, thickness: 2, depth: 2,
      stone: P_LIMESTONE_WARM, joint: P_BRICK_SOOT, key: P_IRON,
    });
    archRing(hearthFront, {
      center: 56, spring: 32, radius: 11, thickness: 3, depth: 3,
      stone: P_BRICK_LT, joint: P_BRICK_SOOT, key: P_BRONZE,
    });
  }
  for (let dy = 0; dy <= 26; dy++) {
    const padX = Math.round(dy * 0.35);
    const padZ = Math.round(dy * 0.25);
    const fn = (dy % 3 === 0) ? P_BRICK_SOOT : ((dy % 3 === 1) ? P_BRICK : P_BRICK_LT);
    g.box(38 + padX, 42 + dy, 29 + Math.floor(padZ * 0.5), 74 - padX, 42 + dy, 58 - padZ, fn, 'stone_masonry');
  }
  // Glowing smithy guild rune crest on front of forge hood
  g.box(54, 46, 56, 57, 49, 58, P_RUNE_GLOW, 'emissive_rune');
  // Tall corbelled red-brick chimney stack rising cleanly above roof (y = 68..138)
  g.box(48, 68, 34, 64, 131, 50, P_BRICK, 'stone_masonry');
  g.box(46, 132, 32, 66, 138, 52, P_LIMESTONE, 'stone_masonry');
  if (!isLod1) {
    g.box(47, 126, 33, 65, 128, 51, P_BRICK_SOOT, 'stone_masonry');
    g.box(47, 100, 33, 65, 102, 51, P_LIMESTONE_WARM, 'stone_masonry');
  }
  // Hollow chimney top flue
  g.box(52, 128, 38, 60, 138, 46, P_COAL, 'stone_masonry');
  g.clearBox(54, 128, 40, 58, 138, 44);
  // Stationary timber bellows trestle stand beside forge hearth supporting forge_bellows_arm
  g.box(74, 9, 38, 90, 26, 51, P_OAK_DK, 'wood_planks');

  // 5. Horned Anvil on Oak Stump, Waiting Bench & Dry-Masonry Cut-Stone Quenching Trough (ZERO baked water voxels)
  g.box(90, 9, 70, 99, 19, 80, P_OAK_DK, 'wood_planks');
  g.box(90, 13, 70, 99, 15, 80, P_IRON_DK, 'forged_metal');
  g.box(88, 20, 72, 101, 24, 78, P_IRON, 'forged_metal');
  g.box(85, 22, 74, 88, 24, 77, P_IRON_DK, 'forged_metal');
  // Farmer waiting bench on front-west veranda
  g.box(38, 9, 96, 64, 14, 101, P_OAK, 'wood_planks');

  // Dry-Masonry Cut-Stone Quenching Trough (x = 122..141, z = 70..93, y = 9..22, DRY CAVITY ONLY)
  g.box(122, 9, 70, 141, 22, 93, P_BLUESTONE_LT, 'stone_masonry');
  g.box(122, 21, 70, 141, 22, 93, P_LIMESTONE, 'stone_masonry');
  g.clearBox(125, 12, 74, 138, 23, 90);
  g.box(125, 11, 74, 138, 11, 90, P_BLUESTONE_DK, 'stone_masonry');

  // 6. Overhanging Grey-Slate Tile Gable Roof (y = 67..99, ridge along z = 67)
  for (let dy = 0; dy <= 31; dy++) {
    const z0 = 16 + Math.round(dy * 1.65);
    const z1 = 118 - Math.round(dy * 1.65);
    if (z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_SLATE_DK : ((dy % 3 === 1) ? P_SLATE : P_SLATE_LT);
    g.box(16, 67 + dy, z0, 163, 67 + dy, z0 + 3, fn, 'stone_masonry');
    g.box(16, 67 + dy, z1 - 3, 163, 67 + dy, z1, fn, 'stone_masonry');
    // Dark-oak bargeboards at West & East gables
    g.box(16, 67 + dy, z0, 18, 67 + dy, z0 + 3, P_OAK_DK, 'wood_planks');
    g.box(16, 67 + dy, z1 - 3, 18, 67 + dy, z1, P_OAK_DK, 'wood_planks');
    g.box(161, 67 + dy, z0, 163, 67 + dy, z0 + 3, P_OAK_DK, 'wood_planks');
    g.box(161, 67 + dy, z1 - 3, 163, 67 + dy, z1, P_OAK_DK, 'wood_planks');
    // Timber gable truss infill at x = 24 and x = 152
    g.box(24, 67 + dy, z0 + 3, 26, 67 + dy, z1 - 3, P_OAK, 'wood_planks');
    g.box(150, 67 + dy, z0 + 3, 152, 67 + dy, z1 - 3, P_OAK, 'wood_planks');
  }
  if (!isLod1) {
    // Exposed eaves rafters under slate gable roof
    for (let rx = 20; rx <= 159; rx += 8) {
      g.box(rx, 65, 16, rx + 2, 66, 23, P_OAK_AGED, 'wood_planks');
      g.box(rx, 65, 111, rx + 2, 66, 118, P_OAK_AGED, 'wood_planks');
    }
  }
  // Oak & bronze ridge cap (y = 98..100)
  g.box(14, 98, 65, 165, 100, 69, P_OAK_DK, 'wood_planks');
  g.box(86, 100, 65, 93, 101, 69, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "smithy_quench_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 559,
    spillRimY: 1.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "smithy_quench_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.6565,
          y: 1.375,
          z: 0.75,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3252,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptOpenSmithyShed(g, isLod1);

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
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,8.75,8],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":3.2,"floorY":0,"ceiling":7.4375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
