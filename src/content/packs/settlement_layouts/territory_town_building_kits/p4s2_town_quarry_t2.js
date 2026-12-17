/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_quarry_t2.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_town_quarry_t2` - 滑车切石坊 (Pulley Hoist Stonecutting Yard T2).
 *
 * Upgraded Tier-2 territory town masonry and stonecutting compound featuring:
 *  1. Ground-flush ashlar stonecutting yard apron (`y = 0..1`, `groundOffsetY = 0`)
 *     with parallel forged-iron quarry rails, loaded flatbed stone cart, and
 *     stacked dressed granite blocks.
 *  2. Main two-story blue-slate half-timbered workshop with arched +Z portal,
 *     heavy-timber dustproof canopy, twin glowing storm lanterns (`emissive_glow`),
 *     mason guild crest rune (`emissive_rune`), recessed iron-mullion glazed
 *     windows (`glassPanes`), and a continuous interior oak staircase connecting
 *     1F stonecutting hall (`0.5m`) to 2F drafting loft (`3.7m`).
 *  3. West (-X) chisel-repair smithy forge bay with glowing hearth (`emissive_glow`),
 *     stepped stone chimney, and stone wet-polishing water trough fed by an eaves
 *     gutter spout (`waterLayout` v2).
 *  4. East (+X) braced heavy-timber stone-hoist crane tower with rotating jib boom
 *     and hand-cranked winch drum, plus workshop portal door and roof weathervane
 *     (`kineticParts`, local-space pivots, zero double-offset) and banners (`clothParts`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_quarry_t2';

const VS = 0.1;
const DIM_X = 128;
const DIM_Y = 104;
const DIM_Z = 104;

const OCC_MIN_X = 4;
const OCC_MAX_X = 123;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 99;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 64.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 52.0
const SHOP_CX = 50;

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
const P_GRANITE = paint('ashlar', 0x7e838a);
const P_GRANITE_DK = paint('ashlar', 0x575c63);
const P_GRANITE_LT = paint('ashlar', 0xa2a7ad);
const P_LIMESTONE = paint('ashlar', 0xcac3b2);
const P_YARD_STONE = paint('ashlar', 0x868178);
const P_PLASTER = paint('plaster', 0xe2dac8);
const P_SLATE_DK = paint('tile', 0x344252);
const P_SLATE = paint('tile', 0x485a6e);
const P_TIMBER_DK = paint('timber', 0x4c3420);
const P_TIMBER = paint('timber', 0x6f4e30);
const P_TIMBER_LT = paint('timber', 0x916b44);
const P_IRON_DK = paint('metal', 0x2d3238);
const P_IRON = paint('metal', 0x4c545e);
const P_BRONZE = paint('metal', 0xb08234);
const P_BRONZE_BR = paint('metal', 0xdca94a);
const P_WATER = paint('silk', 0x2c7c9e);
const P_WATER_FM = paint('silk', 0x86cde0);
const P_FORGE_GLOW = paint('metal', 0xff7b24);
const P_LANTERN_GLOW = paint('metal', 0xffd578);
const P_RUNE_GLOW = paint('metal', 0x5cd8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 711,
  name: '滑车切石坊',
  nameEn: 'Pulley Hoist Stonecutting Yard',
  lore: '青瓦半木切石主工坊外接东翼重木三角吊石滑车与铁轨运石平车，西翼附设铁匠修凿锻炉与水磨冷却槽，内部实心木梯贯通一楼切石大厅与二楼制图阁楼。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_quarry_t2',
  stories: 2,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['territory_kit', 'stone_quarry', 'tier_2', 'pulley_hoist', 'production']),
  kit: Object.freeze({
    upgradeLineId: 'stone_quarry',
    tier: 2,
    maxTier: 3,
    prerequisiteId: 'c7_town_quarry_t1',
    buildCostGp: 250,
    timberUnits: 44,
    stoneUnits: 42,
    ironUnits: 16,
    residentBeds: 2,
    jobSlots: 4,
    jobRoleTag: 'quarry_mason',
    defenseRating: 15,
  }),
});

export const facadePlan = Object.freeze({
  a: 16,
  b: 84,
  c: 14,
  d: 74,
  mid: SHOP_CX,
  grade: 5,
  plate: 62,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.2, 2.5]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(SHOP_CX),
    y: 0.5,
    z: toLocalZ(74),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'quarry_cutting_hall_1f',
      name: '切石坊一楼精切大厅',
      story: 1,
      floorY: 0.5,
      ceilingY: 3.6,
      bounds: Object.freeze({ minX: -4.6, maxX: 1.8, minZ: -3.6, maxZ: 2.0 }),
    }),
    Object.freeze({
      id: 'quarry_drafting_loft_2f',
      name: '二楼石匠制图与打磨阁楼',
      story: 2,
      floorY: 3.7,
      ceilingY: 6.2,
      bounds: Object.freeze({ minX: -4.7, maxX: 1.9, minZ: -3.7, maxZ: 2.1 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'quench_polishing_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(6), toLocalZ(58)]),
        Object.freeze([toLocalX(15), toLocalZ(58)]),
        Object.freeze([toLocalX(15), toLocalZ(70)]),
        Object.freeze([toLocalX(6), toLocalZ(70)]),
      ]),
      bottomY: toLocalY(2),
      levelY: toLocalY(5.6),
      rimY: toLocalY(6.5),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'forge_eaves_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(14), toLocalY(35), toLocalZ(64)]),
      receiver: 'quench_polishing_trough',
      landingXZ: Object.freeze([toLocalX(10), toLocalZ(64)]),
      widthM: 0.22,
    }),
  ]),
});

// ---- Glass Panes (6 iron-mullion workshop windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(49), toLocalZ(75.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(68), toLocalY(49), toLocalZ(75.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(32), toLocalY(49), toLocalZ(12.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(68), toLocalY(49), toLocalZ(12.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(85.5), toLocalY(49), toLocalZ(44)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(14.5), toLocalY(49), toLocalZ(44)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
]);

// ---- Cloth Parts (4 mason guild banners & canopy valances) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(24), toLocalZ(84.5)]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f537a, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(64), toLocalY(24), toLocalZ(84.5)]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f537a, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(50), toLocalY(31), toLocalZ(85.5)]), size: Object.freeze([2.4, 0.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xc29340, pin: 'top', amplitude: 0.04, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(99), toLocalY(66), toLocalZ(54.5)]), size: Object.freeze([0.55, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2b2b, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'crane_jib_boom',
    node: 'crane_jib_boom',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(99), toLocalY(74), toLocalZ(51)]),
    position: Object.freeze([toLocalX(99), toLocalY(74), toLocalZ(51)]),
    rangeRad: 0.42,
    speed: 0.35,
  }),
  Object.freeze({
    id: 'hoist_winch_drum',
    node: 'hoist_winch_drum',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(99), toLocalY(20), toLocalZ(55)]),
    position: Object.freeze([toLocalX(99), toLocalY(20), toLocalZ(55)]),
    rangeRad: 3.14,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'workshop_portal_door',
    node: 'workshop_portal_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(42), toLocalY(6), toLocalZ(73)]),
    position: Object.freeze([toLocalX(42), toLocalY(6), toLocalZ(73)]),
    rangeRad: 1.4,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'quarry_wind_pennant',
    node: 'quarry_wind_pennant',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(50), toLocalY(82), toLocalZ(44)]),
    position: Object.freeze([toLocalX(50), toLocalY(82), toLocalZ(44)]),
    rangeRad: 0.85,
    speed: 0.8,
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
    makeSocket('sock_workshop_portal', toLocalX(50), toLocalY(5), toLocalZ(82), toLocalX(50), toLocalY(5), toLocalZ(75), toLocalX(50), toLocalY(5), toLocalZ(84), 'workshop_portal_door'),
    makeSocket('sock_hoist_winch', toLocalX(99), toLocalY(2), toLocalZ(63), toLocalX(99), toLocalY(2), toLocalZ(58), toLocalX(99), toLocalY(2), toLocalZ(65), 'hoist_winch_drum'),
    makeSocket('sock_quench_trough', toLocalX(10), toLocalY(2), toLocalZ(75), toLocalX(10), toLocalY(2), toLocalZ(71), toLocalX(10), toLocalY(2), toLocalZ(77)),
    makeSocket('sock_cutting_bench', toLocalX(56), toLocalY(5), toLocalZ(56), toLocalX(56), toLocalY(5), toLocalZ(50), toLocalX(56), toLocalY(5), toLocalZ(58)),
    makeSocket('sock_drafting_stool', toLocalX(50), toLocalY(37), toLocalZ(48), toLocalX(50), toLocalY(37), toLocalZ(44), toLocalX(50), toLocalY(37), toLocalZ(50)),
    makeSocket('sock_chisel_forge', toLocalX(12), toLocalY(2), toLocalZ(30), toLocalX(12), toLocalY(2), toLocalZ(38), toLocalX(12), toLocalY(2), toLocalZ(28)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_workshop_door',
      kind: 'door',
      socket: 'sock_workshop_portal',
      node: 'workshop_portal_door',
      at: Object.freeze([toLocalX(50), toLocalY(16), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'port_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_winch',
      node: 'hoist_winch_drum',
      at: Object.freeze([toLocalX(99), toLocalY(20), toLocalZ(55)]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(10), toLocalY(5.6), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'port_cutting_counter',
      kind: 'counter',
      socket: 'sock_cutting_bench',
      at: Object.freeze([toLocalX(56), toLocalY(12), toLocalZ(46)]),
    }),
    Object.freeze({
      id: 'port_drafting_seat',
      kind: 'seat',
      socket: 'sock_drafting_stool',
      at: Object.freeze([toLocalX(50), toLocalY(41), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_chisel_forge',
      at: Object.freeze([toLocalX(12), toLocalY(10), toLocalZ(45)]),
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

// ---- Local-space kinetic child meshes (ZERO double-offset!) ----
function buildCraneJibBoomBuffers(lodStep) {
  // Pivot at mast collar (local 0, 0, 0); jib boom extends +Z (z = 2..36) and rises slightly, with hanging bronze pulley & granite block
  const sg = new VoxelCraftGrid(10, 26, 38, { voxelSizeMeters: VS });
  // Rear counterweight collar around z = 2..6
  sg.box(2, 12, 2, 7, 17, 6, P_BRONZE, 'forged_metal');
  sg.box(3, 13, 0, 6, 16, 2, P_GRANITE_DK, 'stone_masonry');
  // Main horizontal & angled timber jib beam extending forward (+Z: z = 6..35)
  sg.box(4, 15, 6, 5, 17, 35, P_TIMBER_DK, 'wood_planks');
  // Upper tension tie-rod from mast crown (y=24, z=4) to boom tip (y=17, z=34)
  sg.box(4, 17, 4, 5, 24, 5, P_TIMBER, 'wood_planks');
  for (let z = 5; z <= 34; z++) {
    const ty = Math.round(24 - ((z - 5) / 29) * 7);
    sg.box(4, ty, z, 5, ty + 1, z, P_IRON_DK, 'forged_metal');
  }
  // Bronze pulley sheave at tip (z = 33..35, y = 13..15) + iron chain + suspended dressed granite block (y = 0..6)
  sg.box(3, 13, 33, 6, 15, 35, P_BRONZE_BR, 'forged_metal');
  sg.box(4, 6, 34, 5, 13, 34, P_IRON_DK, 'forged_metal');
  sg.box(2, 0, 31, 7, 5, 36, P_LIMESTONE, 'stone_masonry');
  sg.box(2, 2, 31, 7, 3, 36, P_IRON, 'forged_metal');
  // Occupied Z is 0..36 (length 3.7m, midpoint 1.85m); we want z=4 (collar) at local z=0 -> offsetZ = +1.45m; y=15 at local y=0 -> offsetY = -1.5m
  return meshLocalGrid(sg, lodStep, 0, -1.5, 1.45);
}

function buildHoistWinchDrumBuffers(lodStep) {
  const sg = new VoxelCraftGrid(12, 8, 8, { voxelSizeMeters: VS });
  sg.box(2, 2, 2, 9, 5, 5, P_TIMBER, 'wood_planks');
  sg.box(1, 1, 1, 2, 6, 6, P_IRON_DK, 'forged_metal');
  sg.box(9, 1, 1, 10, 6, 6, P_IRON_DK, 'forged_metal');
  sg.box(10, 3, 3, 11, 4, 6, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.35, 0);
}

function buildWorkshopPortalDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 22, 4, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 16, 19, 2, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 4, 0, 16, 5, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 14, 0, 16, 15, 3, P_IRON_DK, 'forged_metal');
  sg.box(13, 9, 0, 14, 10, 3, P_BRONZE_BR, 'forged_metal');
  // Width 16 voxels (1.6m) -> shift +0.8m so hinge sits at local x = 0
  return meshLocalGrid(sg, lodStep, 0.8, 0, 0);
}

function buildQuarryWindPennantBuffers(lodStep) {
  const sg = new VoxelCraftGrid(15, 9, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 7, cz, P_IRON_DK, 'forged_metal');
  sg.box(2, 5, cz, 12, 5, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(10, 4, cz, 13, 6, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 4, cz, 3, 7, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'crane_jib_boom',
      isBone: true,
      position: [toLocalX(99), toLocalY(74), toLocalZ(51)],
      pivot: [toLocalX(99), toLocalY(74), toLocalZ(51)],
      rotation: [0, 0, 0],
      buffers: buildCraneJibBoomBuffers(lodStep),
    },
    {
      name: 'hoist_winch_drum',
      isBone: true,
      position: [toLocalX(99), toLocalY(20), toLocalZ(55)],
      pivot: [toLocalX(99), toLocalY(20), toLocalZ(55)],
      rotation: [0, 0, 0],
      buffers: buildHoistWinchDrumBuffers(lodStep),
    },
    {
      name: 'workshop_portal_door',
      isBone: true,
      position: [toLocalX(42), toLocalY(6), toLocalZ(73)],
      pivot: [toLocalX(42), toLocalY(6), toLocalZ(73)],
      rotation: [0, 0, 0],
      buffers: buildWorkshopPortalDoorBuffers(lodStep),
    },
    {
      name: 'quarry_wind_pennant',
      isBone: true,
      position: [toLocalX(50), toLocalY(82), toLocalZ(44)],
      pivot: [toLocalX(50), toLocalY(82), toLocalZ(44)],
      rotation: [0, 0, 0],
      buffers: buildQuarryWindPennantBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptQuarryT2(g) {
  // 1. Ground-flush Quarry Flagstone Yard Apron (y = 0..1, exact x=4..123, z=4..99)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      let fn = P_YARD_STONE;
      if (isBorder) fn = P_GRANITE_DK;
      else if (((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0) fn = P_GRANITE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
    }
  }

  // Iron-Rail Stone Cart Track on East Yard (x = 92..106, z = 68..96) & Loaded Flatbed Cart
  for (let z = 68; z <= 96; z += 4) {
    g.box(90, 2, z, 108, 2, z + 1, P_TIMBER_DK, 'wood_planks');
  }
  g.box(92, 2, 68, 93, 3, 96, P_IRON, 'forged_metal');
  g.box(105, 2, 68, 106, 3, 96, P_IRON, 'forged_metal');
  // Flatbed stone cart (x = 91..107, z = 78..90)
  for (const wx of [92, 105]) {
    for (const wz of [80, 88]) {
      g.box(wx, 3, wz - 1, wx + 1, 5, wz + 1, P_IRON_DK, 'forged_metal');
    }
  }
  g.box(90, 5, 78, 108, 6, 90, P_TIMBER, 'wood_planks');
  g.box(93, 7, 80, 105, 11, 88, P_LIMESTONE, 'stone_masonry');

  // Dressed Granite Block Stacks on Front-West Loading Apron (x = 8..24, z = 80..93)
  g.box(9, 2, 81, 22, 6, 87, P_GRANITE_LT, 'stone_masonry');
  g.box(11, 7, 82, 20, 10, 86, P_LIMESTONE, 'stone_masonry');
  g.box(10, 2, 89, 19, 5, 94, P_GRANITE, 'stone_masonry');

  // 2. Main Two-Story Stonecutting Workshop Plinth & 1F Hall (x = 16..84, z = 14..74, y = 2..36)
  for (let x = 16; x <= 84; x++) {
    for (let z = 14; z <= 74; z++) {
      for (let y = 2; y <= 5; y++) {
        const isEdge = x <= 18 || x >= 82 || z <= 16 || z >= 72;
        const fn = y === 5 && !isEdge ? P_YARD_STONE : (isEdge ? P_GRANITE_DK : P_GRANITE);
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Front threshold steps up to y = 5 (z = 75..78)
  for (let s = 0; s < 4; s++) {
    g.box(40, 2, 75 + s, 60, 5 - s, 75 + s, P_LIMESTONE, 'stone_masonry');
  }
  // Stepped stone corner buttresses on workshop
  for (const bx of [15, 82]) {
    for (const bz of [13, 72]) {
      g.box(bx, 2, bz, bx + 3, 20, bz + 3, P_GRANITE_DK, 'stone_masonry');
      g.box(bx, 21, bz, bx + 2, 34, bz + 2, P_LIMESTONE, 'stone_masonry');
    }
  }
  // 1F Ashlar + Half-Timbered Walls (y = 6..36)
  for (let y = 6; y <= 36; y++) {
    const isStone = y <= 18;
    const isBeam = y === 19 || y === 35 || y === 36;
    for (let x = 16; x <= 84; x++) {
      const isPost = (x - 16) % 17 === 0 || x === 16 || x === 84;
      const fn = isStone ? P_GRANITE : (isBeam || isPost ? P_TIMBER_DK : P_PLASTER);
      const mat = isStone ? 'stone_masonry' : (isBeam || isPost ? 'wood_planks' : 'stone_masonry');
      g.box(x, y, 73, x, y, 74, fn, mat);
      g.box(x, y, 14, x, y, 15, fn, mat);
    }
    for (let z = 14; z <= 74; z++) {
      const isPost = (z - 14) % 15 === 0 || z === 14 || z === 74;
      const fn = isStone ? P_GRANITE : (isBeam || isPost ? P_TIMBER_DK : P_PLASTER);
      const mat = isStone ? 'stone_masonry' : (isBeam || isPost ? 'wood_planks' : 'stone_masonry');
      g.box(16, y, z, 17, y, z, fn, mat);
      g.box(83, y, z, 84, y, z, fn, mat);
    }
  }
  // Carve wide +Z Arched Workshop Portal (x = 42..58, y = 6..27, z = 73..74)
  for (let x = 42; x <= 58; x++) {
    for (let y = 6; y <= 27; y++) {
      const dx = x - SHOP_CX;
      if (y > 20 && dx * dx + (y - 20) * (y - 20) > 64) continue;
      g.clear(x, y, 73);
      g.clear(x, y, 74);
    }
  }
  // Limestone voussoir arch ring & glowing guild rune crest above portal (2x2x2 emissive_rune)
  for (let x = 39; x <= 61; x++) {
    for (let y = 6; y <= 30; y++) {
      const dx = x - SHOP_CX;
      const d = Math.hypot(dx, Math.max(0, y - 20));
      if (d >= 8.0 && d <= 10.2 && (y >= 20 || Math.abs(dx) >= 8)) {
        g.box(x, y, 73, x, y, 75, P_LIMESTONE, 'stone_masonry');
      }
    }
  }
  g.box(SHOP_CX - 1, 31, 74, SHOP_CX, 32, 75, P_RUNE_GLOW, 'emissive_rune');

  // Heavy-Timber Dustproof Loading Canopy in front of +Z Portal (x = 34..66, z = 75..85, y = 2..36)
  for (const cx of [36, 64]) {
    g.box(cx - 1, 2, 82, cx + 1, 7, 84, P_GRANITE_DK, 'stone_masonry');
    g.box(cx - 1, 8, 82, cx + 1, 30, 84, P_TIMBER_DK, 'wood_planks');
    // Glowing hanging workshop storm lanterns (2x3x2 emissive_glow)
    g.box(cx - 1, 22, 85, cx, 24, 86, P_LANTERN_GLOW, 'emissive_glow');
    g.box(cx - 1, 25, 84, cx, 25, 86, P_IRON_DK, 'forged_metal');
  }
  for (let z = 75; z <= 86; z++) {
    const ry = Math.round(35 - (z - 75) * 0.45);
    g.box(34, ry, z, 66, ry + 1, z, (z & 1) === 0 ? P_SLATE_DK : P_SLATE, 'stone_masonry');
  }

  // 1F Stonecutting Workbench & Continuous Interior Oak Staircase (x = 20..30, z = 20..52, y = 5..37)
  g.box(50, 6, 40, 64, 11, 50, P_TIMBER, 'wood_planks');
  g.box(52, 12, 42, 62, 14, 48, P_LIMESTONE, 'stone_masonry');
  for (let z = 20; z <= 52; z++) {
    const stepY = Math.min(37, 5 + (52 - z));
    g.box(20, 5, z, 30, stepY, z, P_TIMBER, 'wood_planks');
    g.box(20, stepY, z, 30, stepY, z, P_TIMBER_LT, 'wood_planks');
    g.box(30, stepY + 1, z, 30, Math.min(42, stepY + 5), z, P_TIMBER_DK, 'wood_planks');
  }

  // 3. 2F Mason Drafting & Polishing Loft (x = 15..85, z = 13..75, y = 37..62)
  for (let x = 15; x <= 85; x++) {
    for (let z = 13; z <= 75; z++) {
      if (x >= 20 && x <= 30 && z >= 21 && z <= 53) continue;
      g.set(x, 37, z, P_TIMBER(x, 37, z), 'wood_planks');
    }
  }
  for (let y = 38; y <= 62; y++) {
    const isBeam = y === 38 || y === 50 || y === 61 || y === 62;
    for (let x = 15; x <= 85; x++) {
      const isPost = (x - 15) % 14 === 0 || x === 15 || x === 85;
      const fn = isBeam || isPost ? P_TIMBER_DK : P_PLASTER;
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(x, y, 74, x, y, 75, fn, mat);
      g.box(x, y, 13, x, y, 14, fn, mat);
    }
    for (let z = 13; z <= 75; z++) {
      const isPost = (z - 13) % 15 === 0 || z === 13 || z === 75;
      const fn = isBeam || isPost ? P_TIMBER_DK : P_PLASTER;
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(15, y, z, 16, y, z, fn, mat);
      g.box(84, y, z, 85, y, z, fn, mat);
    }
  }
  // Carve 2F Recessed Windows across all 4 facades
  for (const wx of [32, 68]) {
    for (const wz of [74, 13]) {
      for (let x = wx - 4; x <= wx + 4; x++) {
        for (let y = 44; y <= 53; y++) {
          g.clear(x, y, wz);
          g.clear(x, y, wz + 1);
        }
      }
      g.box(wx - 5, 43, wz - 1, wx + 5, 43, wz + 2, P_LIMESTONE, 'stone_masonry');
      g.box(wx - 5, 54, wz - 1, wx + 5, 54, wz + 2, P_TIMBER_DK, 'wood_planks');
    }
  }
  for (const ex of [15, 84]) {
    for (let z = 40; z <= 48; z++) {
      for (let y = 44; y <= 53; y++) {
        g.clear(ex, y, z);
        g.clear(ex + 1, y, z);
      }
    }
    g.box(ex - 1, 43, 39, ex + 2, 43, 49, P_LIMESTONE, 'stone_masonry');
    g.box(ex - 1, 54, 39, ex + 2, 54, 49, P_TIMBER_DK, 'wood_planks');
  }
  // 2F Drafting table & stool
  g.box(44, 38, 36, 56, 43, 42, P_TIMBER_LT, 'wood_planks');
  g.box(48, 38, 43, 52, 41, 46, P_TIMBER_DK, 'wood_planks');

  // Steep Pitched Blue-Slate Shingle Gable Roof (y = 62..82, ridge along z = 44)
  for (let dy = 0; dy <= 19; dy++) {
    const z0 = 10 + Math.round(dy * 1.75);
    const z1 = 78 - Math.round(dy * 1.75);
    if (z0 > z1) break;
    g.box(15, 62 + dy, z0 + 2, 16, 62 + dy, z1 - 2, P_PLASTER, 'stone_masonry');
    g.box(84, 62 + dy, z0 + 2, 85, 62 + dy, z1 - 2, P_PLASTER, 'stone_masonry');
    const fn = (dy & 1) === 0 ? P_SLATE_DK : P_SLATE;
    g.box(12, 62 + dy, z0, 88, 62 + dy, z0 + 2, fn, 'stone_masonry');
    g.box(12, 62 + dy, z1 - 2, 88, 62 + dy, z1, fn, 'stone_masonry');
    g.box(12, 62 + dy, z0, 13, 62 + dy, z0 + 2, P_TIMBER_DK, 'wood_planks');
    g.box(12, 62 + dy, z1 - 2, 13, 62 + dy, z1, P_TIMBER_DK, 'wood_planks');
    g.box(87, 62 + dy, z0, 88, 62 + dy, z0 + 2, P_TIMBER_DK, 'wood_planks');
    g.box(87, 62 + dy, z1 - 2, 88, 62 + dy, z1, P_TIMBER_DK, 'wood_planks');
  }
  g.box(11, 81, 43, 89, 82, 45, P_TIMBER_DK, 'wood_planks');

  // 4. West (-X) Chisel-Repair Smithy Forge Bay, Chimney & Quench Water Trough (x = 6..16)
  // Lean-to shed roof over forge (z = 34..56, y = 26..35)
  for (let dx = 0; dx <= 10; dx++) {
    const ry = Math.round(35 - dx * 0.7);
    g.box(16 - dx, ry, 34, 16 - dx, ry + 1, 56, P_SLATE_DK, 'stone_masonry');
  }
  g.box(6, 2, 35, 7, 27, 36, P_TIMBER_DK, 'wood_planks');
  g.box(6, 2, 54, 7, 27, 55, P_TIMBER_DK, 'wood_planks');
  // Stone Forge Hearth & Stepped Chimney (x = 8..16, z = 40..50, y = 2..90)
  g.box(8, 2, 40, 16, 10, 50, P_GRANITE_DK, 'stone_masonry');
  g.box(9, 10, 42, 13, 12, 48, P_FORGE_GLOW, 'emissive_glow');
  g.box(11, 18, 41, 16, 62, 49, P_GRANITE, 'stone_masonry');
  g.box(11, 63, 42, 16, 87, 48, P_GRANITE_LT, 'stone_masonry');
  g.box(10, 88, 41, 17, 90, 49, P_LIMESTONE, 'stone_masonry');
  // Forged-iron anvil beside hearth
  g.box(8, 2, 36, 11, 6, 38, P_TIMBER_DK, 'wood_planks');
  g.box(7, 7, 36, 12, 9, 38, P_IRON_DK, 'forged_metal');

  // Stone Quench & Wet-Polishing Water Trough (x = 6..15, z = 58..70, y = 2..6)
  g.box(5, 2, 57, 16, 6, 71, P_GRANITE_LT, 'stone_masonry');
  for (let x = 7; x <= 14; x++) {
    for (let z = 59; z <= 69; z++) {
      g.clear(x, 6, z);
      g.clear(x, 5, z);
      g.clear(x, 4, z);
      g.clear(x, 3, z);
      const foam = Math.abs(x - 10) <= 1 && Math.abs(z - 64) <= 1;
      g.set(x, 5, z, (foam ? P_WATER_FM : P_WATER)(x, 5, z), 'water_surface');
    }
  }
  // Eaves gutter spout & continuous falling water stream into trough
  g.box(13, 34, 63, 16, 36, 65, P_BRONZE, 'forged_metal');
  for (let t = 0; t <= 24; t++) {
    const frac = t / 24;
    const x = Math.round(14 - frac * 4);
    const y = Math.round(35 - frac * frac * 30);
    g.box(x, Math.max(5, y - 4), 64, x, y, 64, P_WATER_FM, 'water_surface');
  }

  // 5. East (+X) Braced Heavy-Timber Stone-Hoist Crane Tower (x = 92..106, z = 44..58, y = 2..78)
  g.box(92, 2, 44, 106, 10, 58, P_GRANITE_DK, 'stone_masonry');
  g.box(94, 11, 46, 104, 14, 56, P_LIMESTONE, 'stone_masonry');
  // Tall vertical braced crane mast (x = 97..101, z = 49..53, y = 14..78)
  g.box(97, 14, 49, 101, 76, 53, P_TIMBER_DK, 'wood_planks');
  g.box(96, 72, 48, 102, 75, 54, P_BRONZE, 'forged_metal');
  g.box(97, 77, 49, 101, 78, 53, P_IRON_DK, 'forged_metal');
  // 4 Diagonal Timber Knee-Braces anchoring mast to stone pedestal
  for (let step = 0; step <= 14; step++) {
    const y = 14 + step;
    const d = Math.max(2, Math.round(7 - step * 0.4));
    g.box(99 - d, y, 50, 99 - d + 1, y + 1, 52, P_TIMBER, 'wood_planks');
    g.box(99 + d - 1, y, 50, 99 + d, y + 1, 52, P_TIMBER, 'wood_planks');
    g.box(98, y, 51 - d, 100, y + 1, 51 - d + 1, P_TIMBER, 'wood_planks');
    g.box(98, y, 51 + d - 1, 100, y + 1, 51 + d, P_TIMBER, 'wood_planks');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptQuarryT2(g);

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
