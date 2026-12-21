/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_quarry_t2.js
 * Phase 4 P4S2 Standalone Architectural Module (Variant B 0.0625m Fine-Relief Upgrade):
 * `c7_town_quarry_t2` - 滑车切石坊 (Pulley Hoist Stonecutting Yard T2).
 *
 * Upgraded Tier-2 territory town masonry and stonecutting compound at 0.0625m (1/16m) resolution:
 *  1. Ground-flush ashlar stonecutting yard apron (`y = 0..2`, `groundOffsetY = 0`)
 *     with parallel forged-iron quarry rails, loaded flatbed stone cart, and
 *     stacked dressed granite blocks on timber skids.
 *  2. Main two-story blue-slate half-timbered workshop with arched +Z portal
 *     (`archRing` + `steppedPier` 6.25cm masonry relief), heavy-timber dustproof canopy,
 *     twin glowing storm lanterns (`emissive_glow`), mason guild crest rune (`emissive_rune`),
 *     recessed iron-mullion glazed windows (`glassPanes`), and a continuous interior oak
 *     staircase connecting 1F stonecutting hall (`0.5m`) to 2F drafting loft (`3.7m`).
 *  3. West (-X) chisel-repair smithy forge bay with glowing hearth (`emissive_glow`),
 *     stepped stone chimney, and stone wet-polishing water trough fed by an eaves
 *     gutter spout (`waterLayout` v2).
 *  4. East (+X) braced heavy-timber stone-hoist crane tower with rotating jib boom
 *     and hand-cranked winch drum, plus workshop portal door and roof weathervane
 *     (`kineticParts`, local-space pivots, zero double-offset) and banners (`clothParts`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_quarry_t2';

const VS = 0.0625;
const S = 1.6;
const DIM_X = 208;
const DIM_Y = 166;
const DIM_Z = 168;

const OCC_MIN_X = 8;
const OCC_MAX_X = 199;
const OCC_MIN_Z = 6;
const OCC_MAX_Z = 159;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 104.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 83.0

const OLD_CENTER_X = 64.0;
const OLD_CENTER_Z = 52.0;

function sx(oldX) {
  return Math.round(CENTER_X + (oldX - OLD_CENTER_X) * S);
}
function sy(oldY) {
  return Math.round(oldY * S);
}
function sz(oldZ) {
  return Math.round(CENTER_Z + (oldZ - OLD_CENTER_Z) * S);
}

const SHOP_CX = sx(50); // 82

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions (rich weathered quarry & mason guild palette) ----
const P_GRANITE = paint('ashlar', 0x7e838a);
const P_GRANITE_DK = paint('ashlar', 0x575c63);
const P_GRANITE_LT = paint('ashlar', 0xa2a7ad);
const P_GRANITE_MOSS = paint('ashlar', 0x677268);
const P_MORTAR = paint('ashlar', 0x4b4e54);
const P_LIMESTONE = paint('ashlar', 0xcac3b2);
const P_LIMESTONE_WARM = paint('ashlar', 0xbab09c);
const P_QUOIN = paint('ashlar', 0xd6cfc0);
const P_YARD_STONE = paint('ashlar', 0x868178);
const P_YARD_DUST = paint('ashlar', 0xb6afa0);
const P_PLASTER = paint('plaster', 0xe2dac8);
const P_PLASTER_SHADE = paint('plaster', 0xcbc2ae);
const P_SLATE_DK = paint('tile', 0x344252);
const P_SLATE = paint('tile', 0x485a6e);
const P_SLATE_LT = paint('tile', 0x5d7084);
const P_TIMBER_DK = paint('timber', 0x4c3420);
const P_TIMBER = paint('timber', 0x6f4e30);
const P_TIMBER_LT = paint('timber', 0x916b44);
const P_TIMBER_WEATHER = paint('timber', 0x5e452e);
const P_ROPE = paint('timber', 0xa88f63);
const P_IRON_DK = paint('metal', 0x2d3238);
const P_IRON = paint('metal', 0x4c545e);
const P_IRON_RUST = paint('metal', 0x6d4736);
const P_BRONZE = paint('metal', 0xb08234);
const P_BRONZE_BR = paint('metal', 0xdca94a);
const P_COPPER_PATINA = paint('metal', 0x4e7c72);
const P_WATER = paint('silk', 0x2c7c9e);
const P_WATER_DEEP = paint('silk', 0x1d5875);
const P_WATER_FM = paint('silk', 0x86cde0);
const P_COAL_DARK = paint('ashlar', 0x292625);
const P_FORGE_GLOW = paint('metal', 0xff7b24);
const P_FORGE_CORE = paint('metal', 0xffc84a);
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
  a: sx(16),
  b: sx(84),
  c: sz(14),
  d: sz(74),
  mid: SHOP_CX,
  grade: sy(5),
  plate: sy(62),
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
    z: toLocalZ(sz(74)),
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


// ---- Glass Panes (6 iron-mullion workshop windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sx(32)), toLocalY(sy(49)), toLocalZ(sz(75.5))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(68)), toLocalY(sy(49)), toLocalZ(sz(75.5))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(32)), toLocalY(sy(49)), toLocalZ(sz(12.5))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(68)), toLocalY(sy(49)), toLocalZ(sz(12.5))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(85.5)), toLocalY(sy(49)), toLocalZ(sz(44))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(14.5)), toLocalY(sy(49)), toLocalZ(sz(44))]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xd0e6f5, opacity: 0.44 }),
]);

// ---- Cloth Parts (4 mason guild banners & canopy valances) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sx(36)), toLocalY(sy(24)), toLocalZ(sz(84.5))]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f537a, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(64)), toLocalY(sy(24)), toLocalZ(sz(84.5))]), size: Object.freeze([0.65, 1.5]), rotation: Object.freeze([0, 0, 0]), tint: 0x2f537a, pin: 'top', amplitude: 0.06, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(SHOP_CX), toLocalY(sy(31)), toLocalZ(sz(85.5))]), size: Object.freeze([2.4, 0.5]), rotation: Object.freeze([0, 0, 0]), tint: 0xc29340, pin: 'top', amplitude: 0.04, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sx(99)), toLocalY(sy(66)), toLocalZ(sz(54.5))]), size: Object.freeze([0.55, 1.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f2b2b, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'crane_jib_boom',
    node: 'crane_jib_boom',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sx(99)), toLocalY(sy(74)), toLocalZ(sz(51))]),
    position: Object.freeze([toLocalX(sx(99)), toLocalY(sy(74)), toLocalZ(sz(51))]),
    rangeRad: 0.42,
    speed: 0.35,
  }),
  Object.freeze({
    id: 'hoist_winch_drum',
    node: 'hoist_winch_drum',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sx(99)), toLocalY(sy(20)), toLocalZ(sz(55))]),
    position: Object.freeze([toLocalX(sx(99)), toLocalY(sy(20)), toLocalZ(sz(55))]),
    rangeRad: 3.14,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'workshop_portal_door',
    node: 'workshop_portal_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sx(42)), toLocalY(sy(6)), toLocalZ(sz(73))]),
    position: Object.freeze([toLocalX(sx(42)), toLocalY(sy(6)), toLocalZ(sz(73))]),
    rangeRad: 1.4,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'quarry_wind_pennant',
    node: 'quarry_wind_pennant',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(SHOP_CX), toLocalY(sy(82)), toLocalZ(sz(44))]),
    position: Object.freeze([toLocalX(SHOP_CX), toLocalY(sy(82)), toLocalZ(sz(44))]),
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
    makeSocket('sock_workshop_portal', toLocalX(SHOP_CX), toLocalY(sy(5)), toLocalZ(sz(82)), toLocalX(SHOP_CX), toLocalY(sy(5)), toLocalZ(sz(75)), toLocalX(SHOP_CX), toLocalY(sy(5)), toLocalZ(sz(84)), 'workshop_portal_door'),
    makeSocket('sock_hoist_winch', toLocalX(sx(99)), toLocalY(sy(2)), toLocalZ(sz(63)), toLocalX(sx(99)), toLocalY(sy(2)), toLocalZ(sz(58)), toLocalX(sx(99)), toLocalY(sy(2)), toLocalZ(sz(65)), 'hoist_winch_drum'),
    makeSocket('sock_quench_trough', toLocalX(sx(10)), toLocalY(sy(2)), toLocalZ(sz(75)), toLocalX(sx(10)), toLocalY(sy(2)), toLocalZ(sz(71)), toLocalX(sx(10)), toLocalY(sy(2)), toLocalZ(sz(77))),
    makeSocket('sock_cutting_bench', toLocalX(sx(56)), toLocalY(sy(5)), toLocalZ(sz(56)), toLocalX(sx(56)), toLocalY(sy(5)), toLocalZ(sz(50)), toLocalX(sx(56)), toLocalY(sy(5)), toLocalZ(sz(58))),
    makeSocket('sock_drafting_stool', toLocalX(SHOP_CX), toLocalY(sy(37)), toLocalZ(sz(48)), toLocalX(SHOP_CX), toLocalY(sy(37)), toLocalZ(sz(44)), toLocalX(SHOP_CX), toLocalY(sy(37)), toLocalZ(sz(50))),
    makeSocket('sock_chisel_forge', toLocalX(sx(12)), toLocalY(sy(2)), toLocalZ(sz(30)), toLocalX(sx(12)), toLocalY(sy(2)), toLocalZ(sz(38)), toLocalX(sx(12)), toLocalY(sy(2)), toLocalZ(sz(28))),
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
      at: Object.freeze([toLocalX(SHOP_CX), toLocalY(sy(16)), toLocalZ(sz(74))]),
    }),
    Object.freeze({
      id: 'port_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_winch',
      node: 'hoist_winch_drum',
      at: Object.freeze([toLocalX(sx(99)), toLocalY(sy(20)), toLocalZ(sz(55))]),
    }),
    Object.freeze({
      id: 'port_quench_water',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLocalX(sx(10)), toLocalY(Math.round(5.6 * S)), toLocalZ(sz(64))]),
    }),
    Object.freeze({
      id: 'port_cutting_counter',
      kind: 'counter',
      socket: 'sock_cutting_bench',
      at: Object.freeze([toLocalX(sx(56)), toLocalY(sy(12)), toLocalZ(sz(46))]),
    }),
    Object.freeze({
      id: 'port_drafting_seat',
      kind: 'seat',
      socket: 'sock_drafting_stool',
      at: Object.freeze([toLocalX(SHOP_CX), toLocalY(sy(41)), toLocalZ(sz(42))]),
    }),
    Object.freeze({
      id: 'port_forge_light',
      kind: 'light',
      socket: 'sock_chisel_forge',
      at: Object.freeze([toLocalX(sx(12)), toLocalY(sy(10)), toLocalZ(sz(45))]),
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

// ---- Local-space kinetic child meshes at 0.0625m (ZERO double-offset!) ----
function buildCraneJibBoomBuffers(lodStep) {
  // Pivot at mast collar (local 0, 0, 0); jib boom extends +Z with bronze pulley & suspended dressed block
  const sg = new VoxelCraftGrid(16, 42, 62, { voxelSizeMeters: VS });
  // Rear bronze collar & granite counterweight block (z = 0..10)
  sg.box(3, 19, 3, 12, 27, 10, P_BRONZE, 'forged_metal');
  sg.box(4, 20, 0, 11, 26, 3, P_GRANITE_DK, 'stone_masonry');
  sg.box(5, 21, 0, 10, 25, 1, P_IRON_DK, 'forged_metal');
  // Main twin-clamped heavy timber jib beam extending forward (+Z: z = 10..57)
  sg.box(6, 23, 10, 9, 27, 57, P_TIMBER_DK, 'wood_planks');
  sg.box(6, 24, 12, 9, 26, 55, P_TIMBER, 'wood_planks');
  // Iron clamp bands along jib beam
  for (const bz of [16, 28, 40, 52]) {
    sg.box(5, 22, bz, 10, 28, bz + 1, P_IRON_DK, 'forged_metal');
  }
  // Vertical king-post & upper forged-iron tension tie-rod from mast crown (y=39, z=7) to boom tip (y=27, z=55)
  sg.box(6, 27, 6, 9, 39, 9, P_TIMBER, 'wood_planks');
  sg.box(5, 37, 5, 10, 40, 10, P_BRONZE_BR, 'forged_metal');
  for (let z = 8; z <= 55; z++) {
    const ty = Math.round(39 - ((z - 8) / 47) * 12);
    sg.box(7, ty, z, 8, ty + 1, z, P_IRON_DK, 'forged_metal');
  }
  // Bronze pulley sheave housing at tip (z = 52..57, y = 20..24) + iron chain + suspended dressed limestone block (y = 0..9)
  sg.box(5, 20, 52, 10, 24, 57, P_BRONZE_BR, 'forged_metal');
  sg.box(6, 21, 53, 9, 23, 56, P_IRON_DK, 'forged_metal');
  for (let y = 10; y <= 20; y++) {
    const w = (y & 1) === 0 ? 0 : 1;
    sg.box(7 - w, y, 54, 8 + w, y, 55, P_IRON_DK, 'forged_metal');
  }
  sg.box(3, 0, 50, 12, 9, 58, P_LIMESTONE, 'stone_masonry');
  sg.box(4, 1, 51, 11, 8, 57, P_QUOIN, 'stone_masonry');
  // Forged-iron lifting sling straps around suspended stone block
  sg.box(3, 3, 50, 12, 5, 58, P_IRON, 'forged_metal');
  sg.box(6, 0, 50, 9, 9, 58, P_IRON_DK, 'forged_metal');
  // Occupied Z = 0..58 (59 voxels = 3.6875m, midpoint 1.84375m); collar center z = 6.5 -> shift +1.4375m; jib y = 24 -> shift -1.5m
  return meshLocalGrid(sg, lodStep, 0, -1.5, 1.4375);
}

function buildHoistWinchDrumBuffers(lodStep) {
  const sg = new VoxelCraftGrid(20, 14, 14, { voxelSizeMeters: VS });
  // Wound hemp rope core around oak axle drum
  sg.box(4, 4, 4, 15, 9, 9, P_TIMBER, 'wood_planks');
  for (let x = 5; x <= 14; x += 2) {
    sg.box(x, 3, 4, x, 10, 9, P_ROPE, 'wood_planks');
    sg.box(x, 4, 3, x, 9, 10, P_ROPE, 'wood_planks');
  }
  // Twin spoked iron ratchet wheel flanges
  sg.box(2, 2, 2, 4, 11, 11, P_IRON_DK, 'forged_metal');
  sg.box(15, 2, 2, 17, 11, 11, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 5, 18, 8, 8, P_IRON, 'forged_metal');
  // Bronze hand-crank arm & grip
  sg.box(17, 6, 6, 19, 8, 12, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.375, 0);
}

function buildWorkshopPortalDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(28, 34, 6, { voxelSizeMeters: VS });
  // Heavy vertical-planked oak workshop door with chamfered frame
  sg.box(1, 0, 2, 26, 31, 3, P_TIMBER_DK, 'wood_planks');
  for (let x = 3; x <= 24; x += 4) {
    sg.box(x, 1, 2, x + 2, 30, 3, P_TIMBER, 'wood_planks');
  }
  // Twin forged-iron strap hinges & cross brace
  sg.box(1, 6, 1, 26, 8, 4, P_IRON_DK, 'forged_metal');
  sg.box(1, 22, 1, 26, 24, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 0, 1, 4, 31, 4, P_IRON, 'forged_metal');
  // Bronze ring pull & escutcheon plate
  sg.box(20, 14, 1, 23, 17, 4, P_BRONZE_BR, 'forged_metal');
  // Width 26 voxels (1.625m) -> shift +0.8125m so hinge sits at local x = 0
  return meshLocalGrid(sg, lodStep, 0.8125, 0, 0);
}

function buildQuarryWindPennantBuffers(lodStep) {
  const sg = new VoxelCraftGrid(24, 15, 6, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 3;
  sg.box(cx, 0, cz, cx + 1, 12, cz, P_IRON_DK, 'forged_metal');
  sg.box(cx - 1, 12, cz - 1, cx + 2, 13, cz + 1, P_BRONZE_BR, 'forged_metal');
  sg.box(3, 8, cz, 20, 9, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 6, cz, 21, 11, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 6, cz, 6, 11, cz, P_BRONZE, 'forged_metal');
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
      position: [toLocalX(sx(99)), toLocalY(sy(74)), toLocalZ(sz(51))],
      pivot: [toLocalX(sx(99)), toLocalY(sy(74)), toLocalZ(sz(51))],
      rotation: [0, 0, 0],
      buffers: buildCraneJibBoomBuffers(lodStep),
    },
    {
      name: 'hoist_winch_drum',
      isBone: true,
      position: [toLocalX(sx(99)), toLocalY(sy(20)), toLocalZ(sz(55))],
      pivot: [toLocalX(sx(99)), toLocalY(sy(20)), toLocalZ(sz(55))],
      rotation: [0, 0, 0],
      buffers: buildHoistWinchDrumBuffers(lodStep),
    },
    {
      name: 'workshop_portal_door',
      isBone: true,
      position: [toLocalX(sx(42)), toLocalY(sy(6)), toLocalZ(sz(73))],
      pivot: [toLocalX(sx(42)), toLocalY(sy(6)), toLocalZ(sz(73))],
      rotation: [0, 0, 0],
      buffers: buildWorkshopPortalDoorBuffers(lodStep),
    },
    {
      name: 'quarry_wind_pennant',
      isBone: true,
      position: [toLocalX(SHOP_CX), toLocalY(sy(82)), toLocalZ(sz(44))],
      pivot: [toLocalX(SHOP_CX), toLocalY(sy(82)), toLocalZ(sz(44))],
      rotation: [0, 0, 0],
      buffers: buildQuarryWindPennantBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting (0.0625m Unified Variant B fine relief) ----
function sculptQuarryT2(g) {
  // 1. Ground-flush Quarry Flagstone Yard Apron (y = 0..2, exact x=8..199, z=6..159 => 12.0m x 9.625m)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 3 || x >= OCC_MAX_X - 3 || z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      const nearDust = (x >= 14 && x <= 48 && z >= 122 && z <= 152) || (x >= 140 && x <= 182 && z >= 102 && z <= 154);
      let fn = P_YARD_STONE;
      if (isBorder) {
        fn = ((Math.floor(x / 4) + Math.floor(z / 4)) % 5 === 0) ? P_GRANITE_MOSS : P_GRANITE_DK;
      } else if (nearDust && (((Math.floor(x / 4) + Math.floor(z / 4)) % 4) === 0)) {
        fn = P_YARD_DUST;
      } else if (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0) {
        fn = P_GRANITE_LT;
      }
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      // Subtle raised perimeter curb around apron edge
      if (isBorder && (x <= OCC_MIN_X + 1 || x >= OCC_MAX_X - 1 || z <= OCC_MIN_Z + 1 || z >= OCC_MAX_Z - 1)) {
        g.set(x, 2, z, P_GRANITE_DK(x, 2, z), 'stone_masonry');
      }
    }
  }

  // Iron-Rail Stone Cart Track on East Yard (x = 148..172, z = 109..154) & Loaded Flatbed Cart
  for (let z = 109; z <= 154; z += 6) {
    g.box(145, 2, z, 175, 3, z + 2, P_TIMBER_DK, 'wood_planks');
    // Iron sleeper spike plates
    g.box(148, 4, z, 151, 4, z + 2, P_IRON_RUST, 'forged_metal');
    g.box(169, 4, z, 172, 4, z + 2, P_IRON_RUST, 'forged_metal');
  }
  // Twin flanged forged-iron rails
  g.box(149, 3, 109, 150, 5, 154, P_IRON, 'forged_metal');
  g.box(170, 3, 109, 171, 5, 154, P_IRON, 'forged_metal');
  // Flatbed stone cart (x = 146..174, z = 125..144)
  for (const wx of [149, 170]) {
    for (const wz of [128, 141]) {
      g.box(wx - 1, 5, wz - 2, wx + 2, 8, wz + 2, P_IRON_DK, 'forged_metal');
      g.box(wx, 6, wz - 1, wx + 1, 7, wz + 1, P_BRONZE, 'forged_metal');
    }
  }
  // Cross axles under cart
  g.box(149, 6, 128, 171, 7, 129, P_IRON_DK, 'forged_metal');
  g.box(149, 6, 141, 171, 7, 142, P_IRON_DK, 'forged_metal');
  // Timber cart deck with corner iron brackets
  g.box(145, 8, 124, 175, 10, 145, P_TIMBER, 'wood_planks');
  g.box(145, 9, 124, 175, 9, 125, P_TIMBER_DK, 'wood_planks');
  g.box(145, 9, 144, 175, 9, 145, P_TIMBER_DK, 'wood_planks');
  for (const cx of [145, 174]) {
    for (const cz of [124, 144]) {
      g.box(cx, 8, cz, cx + 1, 11, cz + 1, P_IRON_DK, 'forged_metal');
    }
  }
  // Loaded dressed limestone ashlar block strapped to cart
  g.box(150, 11, 128, 170, 18, 141, P_LIMESTONE, 'stone_masonry');
  g.box(151, 12, 129, 169, 17, 140, P_QUOIN, 'stone_masonry');
  g.box(150, 11, 131, 170, 18, 132, P_IRON_RUST, 'forged_metal');
  g.box(150, 11, 137, 170, 18, 138, P_IRON_RUST, 'forged_metal');

  // Dressed Granite Block Stacks on Front-West Loading Apron (x = 14..38, z = 128..150)
  // Timber skids under blocks
  g.box(15, 2, 130, 37, 2, 131, P_TIMBER_WEATHER, 'wood_planks');
  g.box(15, 2, 138, 37, 2, 139, P_TIMBER_WEATHER, 'wood_planks');
  g.box(15, 3, 129, 36, 10, 140, P_GRANITE_LT, 'stone_masonry');
  g.box(19, 11, 131, 33, 16, 138, P_LIMESTONE, 'stone_masonry');
  g.box(21, 17, 133, 31, 18, 136, P_QUOIN, 'stone_masonry');
  g.box(16, 2, 143, 31, 8, 151, P_GRANITE, 'stone_masonry');
  // Iron crowbar & wooden mallet resting on stack
  g.box(32, 3, 145, 34, 9, 146, P_IRON_DK, 'forged_metal');

  // 2. Main Two-Story Stonecutting Workshop Plinth & 1F Hall (x = 27..136, z = 22..118, y = 2..58)
  const W_X0 = 27;
  const W_X1 = 136;
  const W_Z0 = 22;
  const W_Z1 = 118;

  for (let x = W_X0; x <= W_X1; x++) {
    for (let z = W_Z0; z <= W_Z1; z++) {
      for (let y = 2; y <= 8; y++) {
        const isEdge = x <= W_X0 + 2 || x >= W_X1 - 2 || z <= W_Z0 + 2 || z >= W_Z1 - 2;
        let fn = P_GRANITE;
        if (y === 8 && !isEdge) {
          fn = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0 ? P_YARD_STONE : P_LIMESTONE_WARM;
        } else if (isEdge) {
          fn = y === 8 ? P_LIMESTONE : (y <= 3 ? P_GRANITE_MOSS : P_GRANITE_DK);
        }
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Chamfered plinth water-table ledge wrapping workshop base
  g.box(W_X0 - 1, 7, W_Z0 - 1, W_X1 + 1, 8, W_Z0, P_LIMESTONE, 'stone_masonry');
  g.box(W_X0 - 1, 7, W_Z1, W_X1 + 1, 8, W_Z1 + 1, P_LIMESTONE, 'stone_masonry');
  g.box(W_X0 - 1, 7, W_Z0 - 1, W_X0, 8, W_Z1 + 1, P_LIMESTONE, 'stone_masonry');
  g.box(W_X1, 7, W_Z0 - 1, W_X1 + 1, 8, W_Z1 + 1, P_LIMESTONE, 'stone_masonry');

  // Front threshold steps up to y = 8 (z = 119..125, x = 66..98) with stone cheek curbs
  for (let s = 0; s < 6; s++) {
    const topY = Math.max(3, 8 - s);
    g.box(66, 2, 119 + s, 98, topY, 119 + s, (s & 1) === 0 ? P_LIMESTONE : P_QUOIN, 'stone_masonry');
  }
  g.box(64, 2, 119, 66, 9, 125, P_GRANITE_DK, 'stone_masonry');
  g.box(98, 2, 119, 100, 9, 125, P_GRANITE_DK, 'stone_masonry');

  // 1F Ashlar + Half-Timbered Walls (y = 9..58, 3-voxel thick walls for crisp 6.25cm reveals)
  for (let y = 9; y <= 58; y++) {
    const isStone = y <= 29;
    const isBelt = y === 30 || y === 31;
    const isBeam = y === 44 || y === 56 || y === 57 || y === 58;
    for (let x = W_X0; x <= W_X1; x++) {
      const isPost = (x - W_X0) % 27 === 0 || (x - W_X0) % 27 === 1 || x <= W_X0 + 1 || x >= W_X1 - 1;
      let fn = P_PLASTER;
      let mat = 'stone_masonry';
      if (isStone) {
        fn = ((Math.floor(x / 10) + Math.floor(y / 8)) % 3 === 0) ? P_GRANITE_LT : P_GRANITE;
      } else if (isBelt) {
        fn = P_LIMESTONE;
      } else if (isBeam || isPost) {
        fn = P_TIMBER_DK;
        mat = 'wood_planks';
      } else if (y >= 54) {
        fn = P_PLASTER_SHADE;
      }
      g.box(x, y, W_Z1 - 2, x, y, W_Z1, fn, mat);
      g.box(x, y, W_Z0, x, y, W_Z0 + 2, fn, mat);
    }
    for (let z = W_Z0; z <= W_Z1; z++) {
      const isPost = (z - W_Z0) % 24 === 0 || (z - W_Z0) % 24 === 1 || z <= W_Z0 + 1 || z >= W_Z1 - 1;
      let fn = P_PLASTER;
      let mat = 'stone_masonry';
      if (isStone) {
        fn = ((Math.floor(z / 10) + Math.floor(y / 8)) % 3 === 0) ? P_GRANITE_LT : P_GRANITE;
      } else if (isBelt) {
        fn = P_LIMESTONE;
      } else if (isBeam || isPost) {
        fn = P_TIMBER_DK;
        mat = 'wood_planks';
      } else if (y >= 54) {
        fn = P_PLASTER_SHADE;
      }
      g.box(W_X0, y, z, W_X0 + 2, y, z, fn, mat);
      g.box(W_X1 - 2, y, z, W_X1, y, z, fn, mat);
    }
  }

  // ArchitecturalRelief: Stepped masonry corner & bay piers on all 4 facades
  const frontWall = wallFrame(g, 'front', W_Z1);
  const rearWall = wallFrame(g, 'rear', W_Z0);
  const leftWall = wallFrame(g, 'left', W_X0);
  const rightWall = wallFrame(g, 'right', W_X1);

  for (const px of [W_X0 + 2, W_X1 - 2]) {
    steppedPier(frontWall, { center: px, base: 3, spring: 56, half: 3, stone: P_GRANITE_DK, trim: P_LIMESTONE });
    steppedPier(rearWall, { center: px, base: 3, spring: 56, half: 3, stone: P_GRANITE_DK, trim: P_LIMESTONE });
  }
  for (const pz of [W_Z0 + 2, W_Z1 - 2]) {
    steppedPier(leftWall, { center: pz, base: 3, spring: 56, half: 3, stone: P_GRANITE_DK, trim: P_LIMESTONE });
    steppedPier(rightWall, { center: pz, base: 3, spring: 56, half: 3, stone: P_GRANITE_DK, trim: P_LIMESTONE });
  }
  // Intermediate flanking piers framing the front portal & side bays
  steppedPier(frontWall, { center: 62, base: 3, spring: 34, half: 2, stone: P_GRANITE, trim: P_QUOIN });
  steppedPier(frontWall, { center: 102, base: 3, spring: 34, half: 2, stone: P_GRANITE, trim: P_QUOIN });
  steppedPier(rearWall, { center: SHOP_CX, base: 3, spring: 54, half: 2, stone: P_GRANITE, trim: P_LIMESTONE });
  steppedPier(rightWall, { center: 70, base: 3, spring: 54, half: 2, stone: P_GRANITE, trim: P_LIMESTONE });

  // Horizontal projecting timber belt & brackets on front/rear/side 1F walls
  frontWall(W_X0 + 6, 30, 1, W_X1 - 6, 31, 1, P_LIMESTONE, 'stone_masonry');
  rearWall(W_X0 + 6, 30, 1, W_X1 - 6, 31, 1, P_LIMESTONE, 'stone_masonry');
  rightWall(W_Z0 + 6, 30, 1, W_Z1 - 6, 31, 1, P_LIMESTONE, 'stone_masonry');

  // Carve wide +Z Arched Workshop Portal (x = 69..95, y = 9..44, z = 116..118 — unobstructed!)
  const PORTAL_SPRING = 32;
  const PORTAL_RAD = 13;
  for (let x = SHOP_CX - PORTAL_RAD; x <= SHOP_CX + PORTAL_RAD; x++) {
    for (let y = 9; y <= PORTAL_SPRING + PORTAL_RAD; y++) {
      const dx = x - SHOP_CX;
      if (y > PORTAL_SPRING && dx * dx + (y - PORTAL_SPRING) * (y - PORTAL_SPRING) > PORTAL_RAD * PORTAL_RAD) continue;
      for (let z = W_Z1 - 2; z <= W_Z1 + 3; z++) {
        g.clear(x, y, z);
      }
    }
  }
  // ArchitecturalRelief: Radial limestone voussoir archRing & impost jambs framing +Z portal
  archRing(frontWall, {
    center: SHOP_CX,
    spring: PORTAL_SPRING,
    radius: PORTAL_RAD,
    thickness: 4,
    depth: 3,
    stone: P_LIMESTONE,
    joint: P_MORTAR,
    key: P_QUOIN,
  });
  // Stone portal jamb moldings up to springline
  frontWall(SHOP_CX - PORTAL_RAD - 3, 9, -2, SHOP_CX - PORTAL_RAD - 1, PORTAL_SPRING, 2, P_LIMESTONE, 'stone_masonry');
  frontWall(SHOP_CX + PORTAL_RAD + 1, 9, -2, SHOP_CX + PORTAL_RAD + 3, PORTAL_SPRING, 2, P_LIMESTONE, 'stone_masonry');
  // Glowing mason guild crest rune in bronze bezel above arch keystone (emissive_rune)
  frontWall(SHOP_CX - 3, 50, 0, SHOP_CX + 3, 55, 2, P_BRONZE, 'forged_metal');
  frontWall(SHOP_CX - 2, 51, 1, SHOP_CX + 2, 54, 3, P_RUNE_GLOW, 'emissive_rune');

  // Heavy-Timber Dustproof Loading Canopy in front of +Z Portal (x = 55..109, z = 119..137, y = 2..58)
  for (const cx of [59, 105]) {
    // Stepped granite pedestal base
    g.box(cx - 2, 2, 130, cx + 2, 11, 134, P_GRANITE_DK, 'stone_masonry');
    g.box(cx - 3, 2, 129, cx + 3, 5, 135, P_LIMESTONE, 'stone_masonry');
    // Heavy chamfered oak canopy pillar with iron collar bands
    g.box(cx - 1, 12, 131, cx + 1, 48, 133, P_TIMBER_DK, 'wood_planks');
    g.box(cx - 2, 13, 130, cx + 2, 14, 134, P_IRON_DK, 'forged_metal');
    g.box(cx - 2, 44, 130, cx + 2, 45, 134, P_IRON_DK, 'forged_metal');
    // Diagonal timber knee-braces supporting canopy tie-beam
    for (let k = 0; k < 6; k++) {
      const dir = cx < SHOP_CX ? 1 : -1;
      g.box(cx + dir * (2 + k), 41 + k, 131, cx + dir * (3 + k), 42 + k, 133, P_TIMBER, 'wood_planks');
      g.box(cx - 1, 41 + k, 129 - k, cx + 1, 42 + k, 130 - k, P_TIMBER, 'wood_planks');
    }
    // Glowing hanging workshop storm lanterns (emissive_glow) with iron hood & bracket
    g.box(cx - 1, 35, 135, cx + 1, 39, 137, P_LANTERN_GLOW, 'emissive_glow');
    g.box(cx - 2, 40, 134, cx + 2, 41, 138, P_IRON_DK, 'forged_metal');
    g.box(cx - 1, 34, 135, cx + 1, 34, 137, P_IRON_DK, 'forged_metal');
  }
  // Canopy horizontal tie-beam
  g.box(56, 46, 131, 108, 48, 133, P_TIMBER_DK, 'wood_planks');
  // Pitched blue-slate shingle canopy roof with exposed timber rafters
  for (let z = 119; z <= 137; z++) {
    const ry = Math.round(56 - (z - 119) * 0.45);
    const fn = (z % 3 === 0) ? P_SLATE_DK : ((z % 3 === 1) ? P_SLATE : P_SLATE_LT);
    g.box(55, ry, z, 109, ry + 1, z, fn, 'stone_masonry');
    // Exposed rafters underneath every 9 voxels
    for (let rx = 59; rx <= 105; rx += 9) {
      g.box(rx, ry - 1, z, rx + 1, ry - 1, z, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Timber fascia board along canopy front eaves
  g.box(55, 47, 137, 109, 49, 138, P_TIMBER_DK, 'wood_planks');

  // 1F Stonecutting Workbench & Continuous Interior Oak Staircase (x = 34..50, z = 32..83, y = 8..59)
  // Workbench with sturdy corner legs, stretchers, and limestone slab top
  g.box(82, 9, 64, 104, 17, 80, P_TIMBER, 'wood_planks');
  g.box(84, 10, 66, 102, 15, 78, P_TIMBER_DK, 'wood_planks');
  g.box(84, 18, 66, 102, 22, 78, P_LIMESTONE, 'stone_masonry');
  g.box(86, 23, 68, 92, 24, 74, P_QUOIN, 'stone_masonry');
  g.box(96, 23, 70, 100, 24, 72, P_IRON_DK, 'forged_metal');
  // Continuous 17-step solid oak staircase connecting 1F (y=8) to 2F (y=59)
  for (let z = 32; z <= 83; z++) {
    const stepY = Math.min(59, 8 + Math.floor(((83 - z) / 51) * 51));
    g.box(34, 8, z, 50, stepY, z, P_TIMBER, 'wood_planks');
    g.box(34, stepY, z, 50, stepY, z, (z % 3 === 0) ? P_TIMBER_LT : P_TIMBER, 'wood_planks');
    // Timber balustrade & handrail along inner edge
    g.box(50, stepY + 1, z, 50, Math.min(67, stepY + 8), z, (z % 6 === 0) ? P_TIMBER_DK : P_TIMBER_WEATHER, 'wood_planks');
    g.box(49, Math.min(68, stepY + 8), z, 51, Math.min(69, stepY + 9), z, P_TIMBER_DK, 'wood_planks');
  }

  // 3. 2F Mason Drafting & Polishing Loft (x = 25..138, z = 20..120, y = 59..99)
  const U_X0 = 25;
  const U_X1 = 138;
  const U_Z0 = 20;
  const U_Z1 = 120;

  // Jetty floor slab with timber corbel brackets underneath
  for (let x = U_X0; x <= U_X1; x++) {
    for (let z = U_Z0; z <= U_Z1; z++) {
      if (x >= 34 && x <= 50 && z >= 34 && z <= 85) continue;
      g.set(x, 59, z, ((x & 3) === 0 ? P_TIMBER_DK : P_TIMBER)(x, 59, z), 'wood_planks');
    }
  }
  for (let x = U_X0 + 4; x <= U_X1 - 4; x += 12) {
    g.box(x, 56, U_Z1 - 1, x + 1, 58, U_Z1, P_TIMBER_DK, 'wood_planks');
    g.box(x, 56, U_Z0, x + 1, 58, U_Z0 + 1, P_TIMBER_DK, 'wood_planks');
  }

  // 2F Half-Timbered Walls (y = 60..99, 3-voxel thick)
  for (let y = 60; y <= 99; y++) {
    const isBeam = y === 60 || y === 61 || y === 80 || y === 97 || y === 98 || y === 99;
    for (let x = U_X0; x <= U_X1; x++) {
      const isPost = (x - U_X0) % 22 === 0 || (x - U_X0) % 22 === 1 || x <= U_X0 + 1 || x >= U_X1 - 1;
      const fn = isBeam || isPost ? P_TIMBER_DK : (y >= 93 ? P_PLASTER_SHADE : P_PLASTER);
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(x, y, U_Z1 - 2, x, y, U_Z1, fn, mat);
      g.box(x, y, U_Z0, x, y, U_Z0 + 2, fn, mat);
    }
    for (let z = U_Z0; z <= U_Z1; z++) {
      const isPost = (z - U_Z0) % 24 === 0 || (z - U_Z0) % 24 === 1 || z <= U_Z0 + 1 || z >= U_Z1 - 1;
      const fn = isBeam || isPost ? P_TIMBER_DK : (y >= 93 ? P_PLASTER_SHADE : P_PLASTER);
      const mat = isBeam || isPost ? 'wood_planks' : 'stone_masonry';
      g.box(U_X0, y, z, U_X0 + 2, y, z, fn, mat);
      g.box(U_X1 - 2, y, z, U_X1, y, z, fn, mat);
    }
  }

  // Carve 2F Recessed Windows across all 4 facades (aligned with 6 glassPanes) + limestone sills, lintels & iron mullions
  for (const wx of [sx(32), sx(68)]) {
    for (const wz of [U_Z1 - 2, U_Z0]) {
      for (let x = wx - 7; x <= wx + 7; x++) {
        for (let y = 70; y <= 85; y++) {
          g.clear(x, y, wz);
          g.clear(x, y, wz + 1);
          g.clear(x, y, wz + 2);
        }
      }
      const outZ = wz === U_Z0 ? wz - 1 : wz + 3;
      const midZ = wz + 1;
      // Molded limestone sill & corbel brackets
      g.box(wx - 9, 68, Math.min(wz, outZ), wx + 9, 69, Math.max(wz + 2, outZ), P_LIMESTONE, 'stone_masonry');
      g.box(wx - 8, 66, outZ, wx - 6, 67, outZ, P_GRANITE_DK, 'stone_masonry');
      g.box(wx + 6, 66, outZ, wx + 8, 67, outZ, P_GRANITE_DK, 'stone_masonry');
      // Heavy timber lintel & side casings
      g.box(wx - 9, 86, Math.min(wz, outZ), wx + 9, 88, Math.max(wz + 2, outZ), P_TIMBER_DK, 'wood_planks');
      g.box(wx - 8, 70, outZ, wx - 8, 85, outZ, P_TIMBER_DK, 'wood_planks');
      g.box(wx + 8, 70, outZ, wx + 8, 85, outZ, P_TIMBER_DK, 'wood_planks');
      // Recessed forged-iron cross-mullion
      g.box(wx, 70, midZ, wx, 85, midZ, P_IRON_DK, 'forged_metal');
      g.box(wx - 7, 77, midZ, wx + 7, 78, midZ, P_IRON_DK, 'forged_metal');
    }
  }
  const sideWinZ = sz(44);
  for (const ex of [U_X0, U_X1 - 2]) {
    for (let z = sideWinZ - 7; z <= sideWinZ + 7; z++) {
      for (let y = 70; y <= 85; y++) {
        g.clear(ex, y, z);
        g.clear(ex + 1, y, z);
        g.clear(ex + 2, y, z);
      }
    }
    const outX = ex === U_X0 ? ex - 1 : ex + 3;
    const midX = ex + 1;
    g.box(Math.min(ex, outX), 68, sideWinZ - 9, Math.max(ex + 2, outX), 69, sideWinZ + 9, P_LIMESTONE, 'stone_masonry');
    g.box(Math.min(ex, outX), 86, sideWinZ - 9, Math.max(ex + 2, outX), 88, sideWinZ + 9, P_TIMBER_DK, 'wood_planks');
    g.box(outX, 70, sideWinZ - 8, outX, 85, sideWinZ - 8, P_TIMBER_DK, 'wood_planks');
    g.box(outX, 70, sideWinZ + 8, outX, 85, sideWinZ + 8, P_TIMBER_DK, 'wood_planks');
    g.box(midX, 70, sideWinZ, midX, 85, sideWinZ, P_IRON_DK, 'forged_metal');
    g.box(midX, 77, sideWinZ - 7, midX, 78, sideWinZ + 7, P_IRON_DK, 'forged_metal');
  }

  // 2F Drafting table, blueprint roll & mason stool
  g.box(72, 60, 58, 92, 69, 68, P_TIMBER_LT, 'wood_planks');
  g.box(74, 70, 60, 88, 70, 66, P_PLASTER, 'stone_masonry');
  g.box(78, 60, 70, 86, 65, 75, P_TIMBER_DK, 'wood_planks');

  // Steep Pitched Blue-Slate Shingle Gable Roof (y = 99..131, ridge along z = 70)
  for (let dy = 0; dy <= 30; dy++) {
    const z0 = 16 + Math.round(dy * 1.78);
    const z1 = 124 - Math.round(dy * 1.78);
    if (z0 > z1) break;
    // Half-timbered gable end walls
    const isGableBeam = dy % 10 === 0;
    const gFn = isGableBeam ? P_TIMBER_DK : P_PLASTER;
    const gMat = isGableBeam ? 'wood_planks' : 'stone_masonry';
    if (z0 + 4 <= z1 - 4) {
      g.box(U_X0, 99 + dy, z0 + 4, U_X0 + 2, 99 + dy, z1 - 4, gFn, gMat);
      g.box(U_X1 - 2, 99 + dy, z0 + 4, U_X1, 99 + dy, z1 - 4, gFn, gMat);
    }
    // Layered blue-slate shingle slopes with staggered tonal courses
    const sFn = (dy % 3 === 0) ? P_SLATE_DK : ((dy % 3 === 1) ? P_SLATE : P_SLATE_LT);
    g.box(21, 99 + dy, z0, 142, 99 + dy, z0 + 3, sFn, 'stone_masonry');
    g.box(21, 99 + dy, z1 - 3, 142, 99 + dy, z1, sFn, 'stone_masonry');
    // Carved dark timber bargeboards on east/west gable overhangs
    g.box(21, 99 + dy, z0, 23, 99 + dy, z0 + 3, P_TIMBER_DK, 'wood_planks');
    g.box(21, 99 + dy, z1 - 3, 23, 99 + dy, z1, P_TIMBER_DK, 'wood_planks');
    g.box(140, 99 + dy, z0, 142, 99 + dy, z0 + 3, P_TIMBER_DK, 'wood_planks');
    g.box(140, 99 + dy, z1 - 3, 142, 99 + dy, z1, P_TIMBER_DK, 'wood_planks');
  }
  // Heavy timber ridge beam & bronze ridge finials
  g.box(19, 129, 68, 144, 131, 72, P_TIMBER_DK, 'wood_planks');
  g.box(20, 132, 69, 22, 134, 71, P_BRONZE, 'forged_metal');
  g.box(141, 132, 69, 143, 134, 71, P_BRONZE, 'forged_metal');

  // 4. West (-X) Chisel-Repair Smithy Forge Bay, Stepped Chimney & Quench Water Trough (x = 10..27)
  // Lean-to blue-slate shed roof over forge (z = 54..90, y = 42..56)
  for (let dx = 0; dx <= 16; dx++) {
    const ry = Math.round(56 - dx * 0.72);
    const fn = (dx & 1) === 0 ? P_SLATE_DK : P_SLATE;
    g.box(27 - dx, ry, 54, 27 - dx, ry + 1, 90, fn, 'stone_masonry');
  }
  // Chamfered timber shed corner posts on stone plinths
  for (const pz of [56, 87]) {
    g.box(10, 2, pz, 13, 8, pz + 3, P_GRANITE_DK, 'stone_masonry');
    g.box(11, 9, pz + 1, 12, 44, pz + 2, P_TIMBER_DK, 'wood_planks');
  }
  // Stone Forge Hearth & Stepped Chimney (x = 13..27, z = 64..80, y = 2..145)
  g.box(13, 2, 64, 27, 16, 80, P_GRANITE_DK, 'stone_masonry');
  g.box(12, 15, 63, 27, 16, 81, P_LIMESTONE, 'stone_masonry');
  // Glowing charcoal bed & bright forge hearth core (emissive_glow)
  g.box(14, 16, 67, 22, 17, 77, P_COAL_DARK, 'stone_masonry');
  g.box(15, 17, 68, 21, 19, 76, P_FORGE_GLOW, 'emissive_glow');
  g.box(17, 18, 70, 20, 20, 74, P_FORGE_CORE, 'emissive_glow');
  // Forged-iron chimney hood above hearth
  for (let h = 0; h < 8; h++) {
    g.box(14 + Math.floor(h * 0.5), 24 + h, 65 + Math.floor(h * 0.3), 27, 24 + h, 79 - Math.floor(h * 0.3), P_IRON_DK, 'forged_metal');
  }
  // Tall stepped granite chimney stack rising to y = 145 (9.125m total height)
  g.box(18, 30, 66, 27, 99, 78, P_GRANITE, 'stone_masonry');
  g.box(17, 62, 65, 27, 64, 79, P_LIMESTONE, 'stone_masonry');
  g.box(18, 100, 67, 27, 139, 77, P_GRANITE_LT, 'stone_masonry');
  g.box(17, 100, 66, 27, 102, 78, P_LIMESTONE, 'stone_masonry');
  // Corbeled limestone chimney crown
  g.box(16, 140, 65, 28, 145, 79, P_LIMESTONE, 'stone_masonry');
  g.box(19, 141, 68, 25, 145, 76, P_COAL_DARK, 'stone_masonry');

  // Forged-iron horn anvil on oak chopping block beside hearth
  g.box(13, 2, 57, 18, 10, 61, P_TIMBER_DK, 'wood_planks');
  g.box(12, 11, 57, 20, 14, 61, P_IRON_DK, 'forged_metal');
  g.box(11, 13, 58, 13, 14, 60, P_IRON, 'forged_metal');

  // Stone Quench & Wet-Polishing Water Trough (x = 10..25, z = 92..113, y = 2..10)
  g.box(9, 2, 91, 26, 10, 114, P_GRANITE_LT, 'stone_masonry');
  g.box(9, 9, 91, 26, 10, 114, P_LIMESTONE, 'stone_masonry');
  for (let x = 12; x <= 23; x++) {
    for (let z = 94; z <= 111; z++) {
      for (let y = 5; y <= 10; y++) g.clear(x, y, z);
      const foam = Math.abs(x - sx(10)) <= 2 && Math.abs(z - sz(64)) <= 2;
      // [dry-container] static water_surface voxel removed
      // [dry-container] static water_surface voxel removed
    }
  }
  // Patinated bronze eaves gutter spout & continuous parabolic falling water stream into trough
  g.box(21, 54, 101, 27, 57, 104, P_COPPER_PATINA, 'forged_metal');
  g.box(20, 55, 101, 22, 56, 104, P_BRONZE, 'forged_metal');
  for (let t = 0; t <= 36; t++) {
    const frac = t / 36;
    const x = Math.round(23 - frac * 6);
    const y = Math.round(56 - frac * frac * 47);
    // [dry-container] static water_surface voxel removed
  }

  // 5. East (+X) Braced Heavy-Timber Stone-Hoist Crane Tower (x = 148..172, z = 70..93, y = 2..125)
  g.box(148, 2, 70, 172, 16, 93, P_GRANITE_DK, 'stone_masonry');
  g.box(149, 15, 71, 171, 16, 92, P_MORTAR, 'stone_masonry');
  g.box(151, 17, 73, 169, 22, 90, P_LIMESTONE, 'stone_masonry');
  // Tall vertical braced heavy-timber crane mast (x = 157..163, z = 78..84, y = 22..125)
  g.box(157, 22, 78, 163, 122, 84, P_TIMBER_DK, 'wood_planks');
  g.box(158, 24, 79, 162, 120, 83, P_TIMBER, 'wood_planks');
  // Forged-iron hoop straps around crane mast
  for (const hy of [38, 62, 86, 106]) {
    g.box(156, hy, 77, 164, hy + 1, 85, P_IRON_DK, 'forged_metal');
  }
  // Bronze pivot collar & forged-iron cap crown
  g.box(155, 115, 76, 165, 120, 86, P_BRONZE, 'forged_metal');
  g.box(157, 122, 78, 163, 125, 84, P_IRON_DK, 'forged_metal');
  // 4 Diagonal Heavy-Timber Knee-Braces anchoring mast to stepped stone pedestal
  const MAST_CX = sx(99); // 160
  const MAST_CZ = sz(51); // 81
  for (let step = 0; step <= 22; step++) {
    const y = 22 + step;
    const d = Math.max(3, Math.round(11 - step * 0.4));
    g.box(MAST_CX - d, y, MAST_CZ - 1, MAST_CX - d + 2, y + 1, MAST_CZ + 1, P_TIMBER, 'wood_planks');
    g.box(MAST_CX + d - 2, y, MAST_CZ - 1, MAST_CX + d, y + 1, MAST_CZ + 1, P_TIMBER, 'wood_planks');
    g.box(MAST_CX - 1, y, MAST_CZ - d, MAST_CX + 1, y + 1, MAST_CZ - d + 2, P_TIMBER, 'wood_planks');
    g.box(MAST_CX - 1, y, MAST_CZ + d - 2, MAST_CX + 1, y + 1, MAST_CZ + d, P_TIMBER, 'wood_planks');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "quench_polishing_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 487,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "quench_polishing_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -5.344,
          y: 0.625,
          z: 1.219,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3752,
      }),
      Object.freeze({
        id: "quench_polishing_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -5.344,
          y: 0.775,
          z: 0.775,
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
    id: "quench_polishing_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -5.344,
      y: 0.875,
      z: 1.219,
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
  sculptQuarryT2(g);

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.125,9.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.754,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,3.85,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.754,0,0],"yaw":0,"sizeM":[0.99,3.85,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.65,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":3.7125,"floorY":0,"ceiling":3.47},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.558,"z":-1.7177,"hx":2.342,"hz":1.9948,"floorY":0,"ceiling":3.47},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.558,"z":2.0148,"hx":2.342,"hz":1.6978,"floorY":0,"ceiling":3.47},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.362,"z":0,"hx":2.538,"hz":3.7125,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.558,"z":0,"hx":2.342,"hz":3.7125,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8392,0,-1.7177],[1.1528,0,-1.7177]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.558,0,-0.5208],[2.558,0,0.9961]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8392,3.65,0],[1.1528,3.65,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.558,0,-1.7177]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.558,0,2.0148]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.362,3.65,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.558,3.65,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.65,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.754,"z":0,"hx":2.146,"hz":3.7125,"floorY":0,"ceiling":3.47},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.166,"z":-2.0147,"hx":2.734,"hz":1.6978,"floorY":0,"ceiling":3.47},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.166,"z":1.7178,"hx":2.734,"hz":1.9948,"floorY":0,"ceiling":3.47},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.754,"z":0,"hx":2.146,"hz":3.7125,"floorY":3.65,"ceiling":3.47},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.166,"z":0,"hx":2.734,"hz":3.7125,"floorY":3.65,"ceiling":3.47}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4664,0,-2.0147],[0.5256,0,-2.0147]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.166,0,-0.996],[2.166,0,0.5209]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4664,3.65,0],[0.5256,3.65,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.754,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.166,0,-2.0147]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.166,0,1.7178]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.754,3.65,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.166,3.65,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
