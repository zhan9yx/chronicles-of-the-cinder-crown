/**
 * @file src/content/packs/labyrinth_structures/p4s2_shadow_caravan_delver_camp.js
 * Phase 4 / Session 5 Unified Variant B (6.25cm In-Place Craft Upgrade) Complex Precinct Module:
 * `c1_lab_enclave_shadow_caravan_delver_camp` - 影篷自由掘金客暗河驿寨
 * (Shadow-Caravan Free Delvers Underground River Wharf Outpost Complex).
 *
 * Architectural Complex Composition (VS = 0.0625m, 14.0m x 10.25m x 12.81m):
 *  1. East Wing - Two-Story Delver Assay & Barter Hall (1F barter counter, map desk,
 *     stone warming stove with continuous hollow vertical chimney flue; 2F captain's
 *     archive loft reached by a continuous 27-step solid oak interior staircase).
 *  2. Covered 2F Timber Skybridge spanning the sheltered central campfire courtyard,
 *     connecting East Hall 2F directly to West Bunkhouse 2F (`levels_disconnected = false`).
 *  3. West Wing - Two-Story Delver Bunkhouse, Gear Shelter & NW Signal Watchtower
 *     with 4-sided lookout beacon (`emissive_glow`) and wind-driven signal vane.
 *  4. Central Courtyard & South Underground River Wharf - stone-ringed campfire & broth
 *     cauldron, cut-stone boat mooring steps, dry-carved subterranean river canal paired
 *     with canonical 3D `waterLayout` v2 (`pools` + spring outfall `flows`), and a SW
 *     timber wharf cargo crane with movable `wharf_crane_pulley`.
 *  5. 6.25cm `paint()` stonework/damp plinth/plaster/canvas/slate/timber surface craft +
 *     `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) buttresses, portal
 *     voussoir arches, cornice coping, timber knee braces, and iron strapwork.
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_shadow_caravan_delver_camp';

const VS = 0.0625; // 62.5mm unified Variant B subterranean stonework, heavy timber & canvas craft
const GRID_W = 256; // 16.00m canvas width
const GRID_H = 180; // 11.25m canvas height
const GRID_D = 238; // 14.875m canvas depth

// Symmetric occupied envelope: X in [16..239] -> 14.00m; Z in [16..220] -> 12.8125m; minY = 0
const ENV_X0 = 16;
const ENV_X1 = 239;
const ENV_Z0 = 16;
const ENV_Z1 = 220;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 128.0
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 118.5

// Story elevations (voxel units, scaled x1.6 from 0.10m baseline)
const GRADE = 0; // 0.00m canal bed & wharf foundation (bufMinY === 0)
const FLOOR1 = 6; // 0.375m camp terrace, courtyard & 1F flagstone floor
const FLOOR2 = 60; // 3.75m 2F floor deck & covered skybridge (3.375m story rise)
const EAVES = 112; // 7.00m roof eave plate (3.25m 2F height)
const FLUE_TOP = 163; // 10.1875m East warming stove chimney crown
const TOWER_CAP_Y = 163; // 10.1875m NW watchtower cap apex

// Wing footprints
const EAST_X0 = 134;
const EAST_X1 = 230;
const EAST_Z0 = 26;
const EAST_Z1 = 170;
const EAST_MID_X = 182;

const WEST_X0 = 26;
const WEST_X1 = 90;
const WEST_Z0 = 35;
const WEST_Z1 = 170;
const WEST_MID_X = 58;

// Covered 2F Skybridge between West & East wings
const BRIDGE_Z0 = 74;
const BRIDGE_Z1 = 109;

// Central Campfire Courtyard
const COURT_CX = 112;
const FIRE_CZ = 141;

// South Underground River Canal (dry-carved stone basin, zero baked water voxels)
const CANAL_X0 = 22;
const CANAL_X1 = 232;
const CANAL_Z0 = 192;
const CANAL_Z1 = 214;

// Movable child submesh anchors (grid coordinates)
const PULLEY_NODE = 'wharf_crane_pulley';
const PULLEY_GX = 80;
const PULLEY_GY = 45; // bottom of hanging pulley hook assembly (2.8125m above grade)
const PULLEY_GZ = 189;

const VANE_NODE = 'watchtower_signal_vane';
const VANE_GX = 46;
const VANE_GY = 164; // base of wind vane atop NW watchtower cap (10.25m)
const VANE_GZ = 56;

function toLocalX(gx, cx = OCC_CX) {
  return +((gx - cx) * VS).toFixed(4);
}
function toLocalY(gy, minY = GRADE) {
  return +((gy - minY) * VS).toFixed(4);
}
function toLocalZ(gz, cz = OCC_CZ) {
  return +((gz - cz) * VS).toFixed(4);
}

const PAL = Object.freeze({
  stoneDamp: 0x2e2c2d,
  stoneDeep: 0x3b3838,
  stoneMid: 0x575252,
  stoneLight: 0x767070,
  plasterWarm: 0x8e8378,
  plasterLight: 0xa69b8e,
  plasterShade: 0x746b62,
  timberDark: 0x422f24,
  timberMid: 0x694c35,
  timberWarm: 0x8a6646,
  slateRoof: 0x3a3647,
  slateRidge: 0x2a2633,
  copperVerd: 0x446e66,
  canvasIndigo: 0x2c3c63,
  canvasAmber: 0xc28336,
  bannerWine: 0x843b4c,
  ironDark: 0x2c3036,
  ironSteel: 0x5e6672,
  crateWood: 0x916b43,
  parchment: 0xdfd0b2,
  bunkCloth: 0x693e47,
  amberGlow: 0xffbe55,
  emberGlow: 0xf26d29,
  windowWarm: 0xf2b55c,
});

export const facadePlan = Object.freeze({
  style: 'subterranean_shadow_caravan_delver_wharf_complex',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  a: ENV_X0,
  b: ENV_X1,
  c: ENV_Z0,
  d: ENV_Z1,
  mid: FLOOR2,
  grade: GRADE,
  plate: EAVES,
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'underground_river_wharf_canal_and_boat_steps',
        'east_barter_hall_arched_main_portal',
        'west_bunkhouse_wharf_archway',
        'sw_wharf_cargo_crane_and_pulley',
        'indigo_and_amber_caravan_awnings',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_tunnel_service_arch_portal',
        'courtyard_curtain_wall_vent_arch',
        'nw_signal_watchtower_rear_elevation',
        'iron_barred_upper_and_lower_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'bunkhouse_cut_stone_buttressed_wall',
        'nw_signal_watchtower_beacon_chamber',
        'timber_stringcourses_and_caravan_banners',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'warming_stove_stone_chimney_with_hollow_flue',
        'subterranean_spring_outfall_arch',
        'assay_hall_iron_barred_windows_and_awnings',
      ]),
    }),
  }),
});



const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_hall_warming_stove',
      room: 'east_barter_and_assay_hall',
      position: Object.freeze([toLocalX(226), toLocalY(FLOOR1 + 6), toLocalZ(110)]),
      flueTopY: toLocalY(FLUE_TOP),
      hasHollowFlue: true,
    }),
    Object.freeze({
      id: 'central_courtyard_campfire',
      room: 'central_campfire_courtyard',
      position: Object.freeze([toLocalX(COURT_CX), toLocalY(FLOOR1 + 5), toLocalZ(FIRE_CZ)]),
      flueTopY: toLocalY(FLOOR2),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '影篷自由掘金客暗河驿寨',
  nameEn: 'Shadow-Caravan Free Delvers Underground River Wharf Outpost',
  category: 'building',
  buildingRole: 'subterranean_faction_enclave_delver_wharf',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  span: Object.freeze([ENV_X1 - ENV_X0 + 1, TOWER_CAP_Y + 9, ENV_Z1 - ENV_Z0 + 1]),
  plan: Object.freeze([ENV_X0, ENV_X1, ENV_Z0, ENV_Z1]),
  grade: GRADE,
  plate: EAVES,
  minY: 0,
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  facilities: HEARTH_FACILITIES,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  levels: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(3),
    +((EAVES - FLOOR2) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    x: toLocalX(EAST_MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(EAST_Z1),
    widthMeters: 2.4,
    heightMeters: 2.8,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'east_hall_south_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(EAST_MID_X), toLocalY(FLOOR1), toLocalZ(EAST_Z1)]),
      widthMeters: 2.4,
      heightMeters: 2.8,
    }),
    Object.freeze({
      id: 'east_hall_north_tunnel_portal',
      facing: '-z',
      position: Object.freeze([toLocalX(EAST_MID_X), toLocalY(FLOOR1), toLocalZ(EAST_Z0)]),
      widthMeters: 2.0,
      heightMeters: 2.6,
    }),
    Object.freeze({
      id: 'west_bunkhouse_south_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(WEST_MID_X), toLocalY(FLOOR1), toLocalZ(WEST_Z1)]),
      widthMeters: 2.0,
      heightMeters: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_hall_main_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1),
      toY: toLocalY(FLOOR2),
      stepCount: 27,
      widthMeters: 1.3125,
      start: Object.freeze([toLocalX(144), toLocalY(FLOOR1), toLocalZ(45)]),
      end: Object.freeze([toLocalX(224), toLocalY(FLOOR2), toLocalZ(45)]),
    }),
  ]),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'east_barter_and_assay_hall',
      name: '魔石估值与矿灯易物大厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(EAST_X0 + 5),
        maxX: toLocalX(EAST_X1 - 5),
        minZ: toLocalZ(EAST_Z0 + 5),
        maxZ: toLocalZ(EAST_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'east_captain_archive_loft',
      name: '商队领队手记与勘探二层阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(EAST_X0 + 5),
        maxX: toLocalX(EAST_X1 - 5),
        minZ: toLocalZ(EAST_Z0 + 5),
        maxZ: toLocalZ(EAST_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'covered_courtyard_skybridge',
      name: '跨庭廊桥',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X1),
        maxX: toLocalX(EAST_X0),
        minZ: toLocalZ(BRIDGE_Z0 + 3),
        maxZ: toLocalZ(BRIDGE_Z1 - 3),
      }),
    }),
    Object.freeze({
      id: 'west_delver_bunkhouse',
      name: '掘金客歇脚铺与装备棚',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X0 + 5),
        maxX: toLocalX(WEST_X1 - 5),
        minZ: toLocalZ(WEST_Z0 + 5),
        maxZ: toLocalZ(WEST_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'west_watchtower_loft',
      name: '西翼瞭望塔贮备层',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X0 + 5),
        maxX: toLocalX(WEST_X1 - 5),
        minZ: toLocalZ(WEST_Z0 + 5),
        maxZ: toLocalZ(WEST_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'central_campfire_courtyard',
      name: '避风热汤火塘中庭',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X1),
        maxX: toLocalX(EAST_X0),
        minZ: toLocalZ(32),
        maxZ: toLocalZ(182),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 0.9,
    phase: 0.2,
    pivot: Object.freeze([toLocalX(PULLEY_GX), toLocalY(PULLEY_GY + 19), toLocalZ(PULLEY_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.35,
    speed: 0.65,
    phase: 1.1,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'enclave_complex',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_east_main_door',
      label: '东翼易物大厅南正门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_barter_counter',
      label: '影篷魔石估值与矿灯易物柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1), z: toLocalZ(102) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1 + 14), z: toLocalZ(93) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(202), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
    }),
    Object.freeze({
      id: 'sock_delver_ledger_table',
      label: '暗河勘探手记情报桌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: toLocalY(FLOOR1), z: toLocalZ(134) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: toLocalY(FLOOR1 + 13), z: toLocalZ(118) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: toLocalY(FLOOR1), z: toLocalZ(138) }) }),
    }),
    Object.freeze({
      id: 'sock_campfire_hearth',
      label: '中庭避风热汤铁锅火塘',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1), z: toLocalZ(FIRE_CZ + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1 + 8), z: toLocalZ(FIRE_CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1), z: toLocalZ(FIRE_CZ + 19) }) }),
    }),
    Object.freeze({
      id: 'sock_bunkhouse_rest',
      label: '西翼掘金客行军歇脚铺',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: toLocalY(FLOOR1), z: toLocalZ(67) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1 + 8), z: toLocalZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(67), y: toLocalY(FLOOR1), z: toLocalZ(67) }) }),
    }),
    Object.freeze({
      id: 'sock_wharf_water_steps',
      label: '暗河系舟石阶汲水口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(FLOOR1), z: toLocalZ(179) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(3), z: toLocalZ(190) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(115), y: toLocalY(FLOOR1), z: toLocalZ(176) }) }),
    }),
    Object.freeze({
      id: 'sock_wharf_crane_control',
      label: '码头货箱吊臂绞盘',
      part: PULLEY_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(83), y: toLocalY(FLOOR1), z: toLocalZ(176) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PULLEY_GX), y: toLocalY(FLOOR1 + 16), z: toLocalZ(179) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: toLocalY(FLOOR1), z: toLocalZ(173) }) }),
    }),
    Object.freeze({
      id: 'sock_watchtower_vane_control',
      label: '西塔风向信号标',
      part: VANE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR2), z: toLocalZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(VANE_GX), y: toLocalY(FLOOR2 + 19), z: toLocalZ(VANE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR2), z: toLocalZ(74) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_east_main_portal',
      kind: 'door',
      socket: 'sock_east_main_door',
      at: Object.freeze([toLocalX(EAST_MID_X), toLocalY(FLOOR1 + 19), toLocalZ(EAST_Z1)]),
    }),
    Object.freeze({
      id: 'counter_shadow_barter',
      kind: 'counter',
      socket: 'sock_barter_counter',
      at: Object.freeze([toLocalX(202), toLocalY(FLOOR1 + 16), toLocalZ(90)]),
    }),
    Object.freeze({
      id: 'text_delver_ledger',
      kind: 'text',
      socket: 'sock_delver_ledger_table',
      at: Object.freeze([toLocalX(160), toLocalY(FLOOR1 + 14), toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'light_courtyard_campfire',
      kind: 'light',
      socket: 'sock_campfire_hearth',
      at: Object.freeze([toLocalX(COURT_CX), toLocalY(FLOOR1 + 10), toLocalZ(FIRE_CZ)]),
    }),
    Object.freeze({
      id: 'rest_delver_bunk',
      kind: 'rest',
      socket: 'sock_bunkhouse_rest',
      at: Object.freeze([toLocalX(51), toLocalY(FLOOR1 + 8), toLocalZ(67)]),
    }),
    Object.freeze({
      id: 'water_wharf_canal',
      kind: 'water',
      socket: 'sock_wharf_water_steps',
      at: Object.freeze([toLocalX(115), toLocalY(8), toLocalZ(194)]),
    }),
    Object.freeze({
      id: 'control_wharf_crane',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'sock_wharf_crane_control',
      at: Object.freeze([toLocalX(PULLEY_GX), toLocalY(PULLEY_GY + 10), toLocalZ(PULLEY_GZ)]),
    }),
    Object.freeze({
      id: 'control_watchtower_vane',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_watchtower_vane_control',
      at: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY + 5), toLocalZ(VANE_GZ)]),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 6, bz0, bx1, yBase + 7, bz1, ironMat, 'metal');
  g.box(cx - 2, yBase + 5, cz - 2, cx + 2, yBase + 5, cz + 2, ironMat, 'metal');
  // Emissive lantern core strictly >= 2x2x2 using emissive_glow
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 4, cz + 1, PAL.amberGlow, 'emissive_glow');
  g.box(cx - 2, yBase + 1, cz - 2, cx + 2, yBase + 1, cz + 2, ironMat, 'metal');
}

function carveBarredWindowZ(g, cx, y0, y1, zWall, outDir, stoneLt, timberDark, ironMat, paneRecords) {
  const halfW = 8;
  g.clearBox(cx - halfW, y0, zWall - 4, cx + halfW, y1, zWall + 4);
  // Projecting beveled stone sill & heavy timber lintel with iron strap ends
  g.box(cx - halfW - 2, y0 - 3, zWall - 2, cx + halfW + 2, y0 - 1, zWall + outDir * 3, stoneLt, 'ashlar');
  g.box(cx - halfW - 3, y1 + 1, zWall - 2, cx + halfW + 3, y1 + 3, zWall + outDir * 3, timberDark, 'timber');
  g.box(cx - halfW - 2, y0, zWall - 1, cx - halfW - 1, y1, zWall + outDir * 2, timberDark, 'timber');
  g.box(cx + halfW + 1, y0, zWall - 1, cx + halfW + 2, y1, zWall + outDir * 2, timberDark, 'timber');
  // Iron security grille bars
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - halfW, midY, zWall, cx + halfW, midY, zWall, ironMat, 'metal');
  paneRecords.push({
    x: cx + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: zWall + 0.5,
    w: +((halfW * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: outDir > 0 ? 0 : +Math.PI.toFixed(5),
    tint: PAL.windowWarm,
  });
}

function carveBarredWindowX(g, xWall, y0, y1, cz, outDir, stoneLt, timberDark, ironMat, paneRecords) {
  const halfW = 8;
  g.clearBox(xWall - 4, y0, cz - halfW, xWall + 4, y1, cz + halfW);
  g.box(xWall - 2, y0 - 3, cz - halfW - 2, xWall + outDir * 3, y0 - 1, cz + halfW + 2, stoneLt, 'ashlar');
  g.box(xWall - 2, y1 + 1, cz - halfW - 3, xWall + outDir * 3, y1 + 3, cz + halfW + 3, timberDark, 'timber');
  g.box(xWall - 1, y0, cz - halfW - 2, xWall + outDir * 2, y1, cz - halfW - 1, timberDark, 'timber');
  g.box(xWall - 1, y0, cz + halfW + 1, xWall + outDir * 2, y1, cz + halfW + 2, timberDark, 'timber');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - halfW, xWall, midY, cz + halfW, ironMat, 'metal');
  paneRecords.push({
    x: xWall + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: cz + 0.5,
    w: +((halfW * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: outDir > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5),
    tint: PAL.windowWarm,
  });
}

function buildPulleySubGrid(ironMat, steelMat, timberWarm) {
  // Local sub-grid (11 x 22 x 11), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(11, 22, 11, { voxelSizeMeters: VS });
  // Vertical hoist cable down from crane beam (y = 10..21)
  sg.box(5, 10, 5, 5, 21, 5, timberWarm, PULLEY_NODE);
  // Iron pulley sheave & forged-iron cheek plates (y = 6..11)
  sg.box(3, 6, 3, 7, 11, 7, ironMat, PULLEY_NODE);
  sg.box(2, 8, 5, 8, 9, 5, steelMat, PULLEY_NODE);
  // Hanging amber-lit cargo lantern hook at base (y = 0..5)
  sg.box(4, 0, 4, 6, 2, 6, ironMat, PULLEY_NODE);
  sg.box(4, 3, 4, 6, 5, 6, PAL.amberGlow, PULLEY_NODE);
  return sg;
}

function buildVaneSubGrid(ironMat, amberGoldMat, copperMat) {
  // Local sub-grid (18 x 14 x 8), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(18, 14, 8, { voxelSizeMeters: VS });
  // Central iron mast spindle (y = 0..13)
  sg.box(8, 0, 3, 9, 13, 4, ironMat, VANE_NODE);
  // Directional arrow crossbar & shadow-caravan crescent tail
  sg.box(2, 8, 3, 15, 10, 4, amberGoldMat, VANE_NODE);
  sg.box(0, 8, 2, 3, 10, 5, copperMat, VANE_NODE);
  sg.box(13, 6, 3, 16, 11, 4, amberGoldMat, VANE_NODE);
  sg.box(8, 11, 3, 9, 13, 4, amberGoldMat, VANE_NODE);
  return sg;
}

function buildVoxelGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneDamp = paint('ashlar', PAL.stoneDamp);
  const stoneDeep = paint('ashlar', PAL.stoneDeep);
  const stoneMid = paint('ashlar', PAL.stoneMid);
  const stoneLt = paint('ashlar', PAL.stoneLight);
  const stoneWall = (x, y, z) => {
    if (y <= FLOOR1 + 9) return stoneDamp(x, y, z);
    return Math.floor(y / 8) % 2 === 0 ? stoneMid(x, y, z) : stoneDeep(x, y, z);
  };
  const plasterWarmP = paint('plaster', PAL.plasterWarm);
  const plasterLtP = paint('plaster', PAL.plasterLight);
  const plasterShadeP = paint('plaster', PAL.plasterShade);
  const plasterWall = (x, y, z) => (y >= EAVES - 7 ? plasterShadeP(x, y, z) : plasterWarmP(x, y, z));

  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const timberWarm = paint('timber', PAL.timberWarm);
  const timberEnd = paint('endgrain', PAL.timberDark);
  const slateRoof = paint('tile', PAL.slateRoof);
  const slateRidge = paint('tile', PAL.slateRidge);
  const copperVerd = paint('metal', PAL.copperVerd);
  const canvasIndigo = paint('silk', PAL.canvasIndigo);
  const canvasAmber = paint('silk', PAL.canvasAmber);
  const ironMat = paint('metal', PAL.ironDark);
  const steelMat = paint('metal', PAL.ironSteel);
  const crateMat = paint('timber', PAL.crateWood);
  const parchmentMat = paint('plaster', PAL.parchment);
  const bunkClothMat = paint('silk', PAL.bunkCloth);

  // =========================================================================
  // 1. GROUNDED CUT-STONE PRECINCT TERRACE & SUBTERRANEAN RIVER QUAY (y = 0..6)
  // =========================================================================
  // Full solid base slab across exact symmetric envelope [ENV_X0..ENV_X1, ENV_Z0..ENV_Z1]
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, GRADE + 2, ENV_Z1, stoneDamp, 'ashlar');
  // Raised camp terrace North of the river canal (Z = 16..191, y = 3..FLOOR1)
  g.box(ENV_X0, GRADE + 3, ENV_Z0, ENV_X1, FLOOR1, CANAL_Z0 - 1, stoneMid, 'ashlar');
  // Dressed stone quay coping along North canal edge & flanking canal retaining walls
  g.box(ENV_X0, FLOOR1, CANAL_Z0 - 3, ENV_X1, FLOOR1 + 2, CANAL_Z0 - 1, stoneLt, 'ashlar');
  g.box(ENV_X0, GRADE + 3, CANAL_Z1 + 1, ENV_X1, GRADE + 8, ENV_Z1, stoneDamp, 'ashlar');
  g.box(ENV_X0, GRADE + 3, CANAL_Z0, CANAL_X0 - 1, GRADE + 8, CANAL_Z1, stoneDamp, 'ashlar');
  g.box(CANAL_X1 + 1, GRADE + 3, CANAL_Z0, ENV_X1, GRADE + 8, CANAL_Z1, stoneDamp, 'ashlar');
  // Molded coping cap on South canal retaining wall
  g.box(ENV_X0, GRADE + 8, CANAL_Z1 + 1, ENV_X1, GRADE + 9, ENV_Z1, stoneLt, 'ashlar');

  // Cut-stone boat mooring steps descending from central quay (Z = 184..191) into river landing
  for (let s = 0; s < 4; s += 1) {
    g.clearBox(96, FLOOR1 - s, 184 + s * 2, 134, FLOOR1 + 4, 191);
  }
  // Wooden wharf mooring bollards with iron cap rings along quay coping
  for (const bx of [35, 74, 150, 214]) {
    g.box(bx - 2, FLOOR1 + 2, 187, bx + 2, FLOOR1 + 8, 189, timberDark, 'timber');
    g.box(bx - 2, FLOOR1 + 9, 187, bx + 2, FLOOR1 + 10, 189, ironMat, 'metal');
  }

  // East canal subterranean spring outfall stone arch (feeding waterLayout v2 cascade)
  g.box(CANAL_X1 - 2, GRADE + 3, 198, ENV_X1, GRADE + 19, 212, stoneMid, 'ashlar');
  g.box(CANAL_X1 - 3, GRADE + 19, 197, ENV_X1, GRADE + 21, 213, stoneLt, 'ashlar');
  g.clearBox(CANAL_X1 - 3, GRADE + 8, 201, CANAL_X1 + 3, GRADE + 16, 209);
  const outfallFace = wallFrame(g, 'left', CANAL_X1 - 2);
  archRing(outfallFace, {
    center: 205,
    spring: 11,
    radius: 5,
    thickness: 2,
    depth: 2,
    stone: PAL.stoneLight,
    joint: PAL.stoneDeep,
  });
  g.clearBox(CANAL_X1 - 3, GRADE + 8, 201, CANAL_X1 + 3, GRADE + 15, 209);

  // =========================================================================
  // 2. EAST WING - TWO-STORY DELVER ASSAY & BARTER HALL (X: 134..230, Z: 26..170)
  // =========================================================================
  const T = 4; // 250mm dressed masonry walls
  // 1F heavy dressed ashlar walls (y = 7..FLOOR2 - 1)
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z0, EAST_X1, FLOOR2 - 1, EAST_Z0 + T, stoneWall, 'ashlar');
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z1 - T, EAST_X1, FLOOR2 - 1, EAST_Z1, stoneWall, 'ashlar');
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z0, EAST_X0 + T, FLOOR2 - 1, EAST_Z1, stoneWall, 'ashlar');
  g.box(EAST_X1 - T, FLOOR1 + 1, EAST_Z0, EAST_X1, FLOOR2 - 1, EAST_Z1, stoneWall, 'ashlar');

  // 2F half-timbered warm plaster walls (y = FLOOR2..EAVES)
  g.box(EAST_X0, FLOOR2, EAST_Z0, EAST_X1, EAVES, EAST_Z0 + T, plasterWall, 'plaster');
  g.box(EAST_X0, FLOOR2, EAST_Z1 - T, EAST_X1, EAVES, EAST_Z1, plasterWall, 'plaster');
  g.box(EAST_X0, FLOOR2, EAST_Z0, EAST_X0 + T, EAVES, EAST_Z1, plasterWall, 'plaster');
  g.box(EAST_X1 - T, FLOOR2, EAST_Z0, EAST_X1, EAVES, EAST_Z1, plasterWall, 'plaster');

  // ArchitecturalRelief: stepped cut-stone buttress piers on East Wing elevations
  const eastSouthWall = wallFrame(g, 'front', EAST_Z1);
  const eastNorthWall = wallFrame(g, 'rear', EAST_Z0);
  const eastOuterWall = wallFrame(g, 'right', EAST_X1);
  for (const px of [EAST_X0 + 6, EAST_MID_X - 24, EAST_MID_X + 24, EAST_X1 - 6]) {
    steppedPier(eastSouthWall, {
      center: px,
      base: FLOOR1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.stoneMid,
      trim: PAL.stoneLight,
    });
  }
  for (const px of [EAST_X0 + 6, EAST_X1 - 6]) {
    steppedPier(eastNorthWall, {
      center: px,
      base: FLOOR1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.stoneMid,
      trim: PAL.stoneLight,
    });
  }
  for (const pz of [EAST_Z0 + 8, 96, EAST_Z1 - 8]) {
    steppedPier(eastOuterWall, {
      center: pz,
      base: FLOOR1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.stoneMid,
      trim: PAL.stoneLight,
    });
  }

  // Alternating corner quoins, story belt courses & vertical timber buttress piers with knee braces
  for (const [qx, qz] of [
    [EAST_X0, EAST_Z0],
    [EAST_X1 - 3, EAST_Z0],
    [EAST_X0, EAST_Z1 - 3],
    [EAST_X1 - 3, EAST_Z1 - 3],
  ]) {
    for (let y = FLOOR1 + 2; y < FLOOR2 - 4; y += 8) {
      g.box(qx - 1, y, qz - 1, qx + 4, y + 5, qz + 4, stoneLt, 'ashlar');
    }
    g.box(qx, FLOOR2, qz, qx + 3, EAVES, qz + 3, timberDark, 'timber');
  }
  for (const by of [FLOOR2 - 2, EAVES - 2]) {
    g.box(EAST_X0 - 2, by, EAST_Z0 - 2, EAST_X1 + 2, by + 2, EAST_Z0 + 2, timberDark, 'timber');
    g.box(EAST_X0 - 2, by, EAST_Z1 - 2, EAST_X1 + 2, by + 2, EAST_Z1 + 2, timberDark, 'timber');
    g.box(EAST_X0 - 2, by, EAST_Z0 - 2, EAST_X0 + 2, by + 2, EAST_Z1 + 2, timberDark, 'timber');
    g.box(EAST_X1 - 2, by, EAST_Z0 - 2, EAST_X1 + 2, by + 2, EAST_Z1 + 2, timberDark, 'timber');
  }
  for (const px of [157, 208]) {
    g.box(px, FLOOR1 + 1, EAST_Z1, px + 2, EAVES, EAST_Z1 + 2, timberDark, 'timber');
    g.box(px, FLOOR1 + 1, EAST_Z0 - 2, px + 2, EAVES, EAST_Z0, timberDark, 'timber');
    // Iron tie-straps & diagonal timber knee braces under eave plate
    g.box(px - 1, FLOOR2 - 1, EAST_Z1 + 2, px + 3, FLOOR2 + 1, EAST_Z1 + 2, ironMat, 'metal');
    for (let d = 1; d <= 5; d += 1) {
      g.box(px - d, EAVES - 2 - (6 - d), EAST_Z1, px - d + 1, EAVES - 1 - (6 - d), EAST_Z1 + 1, timberMid, 'timber');
      g.box(px + 2 + d, EAVES - 2 - (6 - d), EAST_Z1, px + 3 + d, EAVES - 1 - (6 - d), EAST_Z1 + 1, timberMid, 'timber');
    }
  }
  for (const pz of [61, 96, 134]) {
    g.box(EAST_X1, FLOOR1 + 1, pz, EAST_X1 + 2, EAVES, pz + 2, timberDark, 'timber');
    g.box(EAST_X0 - 2, FLOOR1 + 1, pz, EAST_X0, EAVES, pz + 2, timberDark, 'timber');
  }

  // East Hall 1F flagstone floor & 2F solid oak floor deck (y = FLOOR2 - 2..FLOOR2)
  g.box(EAST_X0 + T + 1, FLOOR1, EAST_Z0 + T + 1, EAST_X1 - T - 1, FLOOR1, EAST_Z1 - T - 1, stoneDeep, 'ashlar');
  g.box(EAST_X0 + T + 1, FLOOR2 - 2, EAST_Z0 + T + 1, EAST_X1 - T - 1, FLOOR2, EAST_Z1 - T - 1, timberMid, 'timber');

  // Continuous 27-Step Walkable Oak Interior Staircase (1F y=6 -> 2F y=60, 0.125m smooth rise)
  // Cutout x=141..197 leaves a wide 2.0m uncut 2F top landing at x=198..225
  g.clearBox(141, FLOOR2 - 2, 32, 197, EAVES - 2, 56);
  for (let step = 0; step < 27; step += 1) {
    const sx = 144 + step * 2;
    const sy = FLOOR1 + 2 + step * 2; // step=0 -> y=8, step=26 -> y=60 (flush with FLOOR2)
    g.box(sx, FLOOR1 + 1, 34, sx + 1, sy, 54, timberMid, 'timber');
    g.box(sx, sy, 34, sx + 1, sy, 54, timberWarm, 'timber');
    g.box(sx, FLOOR1 + 1, 55, sx + 1, sy + 3, 56, timberDark, 'timber');
  }
  // 2F stairwell guard balustrade seated on uncut FLOOR2 slab (Z = 57..58, x = 141..197)
  g.box(141, FLOOR2 + 1, 57, 197, FLOOR2 + 2, 58, timberDark, 'timber');
  g.box(141, FLOOR2 + 12, 57, 197, FLOOR2 + 13, 58, timberWarm, 'timber');
  for (let px = 141; px <= 195; px += 9) {
    g.box(px, FLOOR2 + 2, 57, px + 1, FLOOR2 + 12, 58, timberDark, 'timber');
  }

  // East Hall Solid Pitched Slate & Indigo-Amber Hybrid Roof (y = EAVES..EAVES + 35, zero slat gaps)
  const EAST_ROOF_H = 35;
  for (let ry = 0; ry <= EAST_ROOF_H; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.15);
    const rx0 = EAST_X0 - 5 + insetX;
    const rx1 = EAST_X1 + 5 - insetX;
    if (rx0 > rx1) break;
    const rMat = ry >= EAST_ROOF_H - 3
      ? slateRidge
      : (ry >= 11 && ry <= 22 ? (Math.floor(ry / 2) % 2 === 0 ? canvasIndigo : canvasAmber) : slateRoof);
    const rKind = (ry >= 11 && ry <= 22) ? 'silk' : 'tile';
    g.box(rx0, gy, EAST_Z0 - 5, rx1, gy, EAST_Z1 + 5, rMat, rKind);
    if (rx0 + 5 <= rx1 - 5 && ry < EAST_ROOF_H - 3) {
      g.box(rx0 + 5, gy, EAST_Z0, rx1 - 5, gy, EAST_Z0 + T, plasterLtP, 'plaster');
      g.box(rx0 + 5, gy, EAST_Z1 - T, rx1 - 5, gy, EAST_Z1, plasterLtP, 'plaster');
    }
  }
  g.box(EAST_MID_X - 3, EAVES + EAST_ROOF_H + 1, EAST_Z0 - 5, EAST_MID_X + 3, EAVES + EAST_ROOF_H + 3, EAST_Z1 + 5, copperVerd, 'metal');
  // Exposed timber rafter tails under East Hall eaves
  for (let rz = EAST_Z0; rz <= EAST_Z1; rz += 12) {
    g.box(EAST_X0 - 4, EAVES - 2, rz, EAST_X0 - 1, EAVES - 1, rz + 1, timberEnd, 'timber');
    g.box(EAST_X1 + 1, EAVES - 2, rz, EAST_X1 + 4, EAVES - 1, rz + 1, timberEnd, 'timber');
  }

  // East-Wall Stone Warming Stove & Continuous Hollow Vertical Chimney Flue (y = 0..FLUE_TOP)
  g.box(221, GRADE + 2, 99, 237, FLOOR1 + 29, 122, stoneDeep, 'ashlar');
  g.box(224, FLOOR1 + 30, 102, 237, FLUE_TOP, 118, stoneMid, 'ashlar');
  g.box(222, FLUE_TOP - 3, 101, 238, FLUE_TOP, 120, stoneLt, 'ashlar');
  for (const bandY of [FLOOR2 + 10, EAVES + 13, FLUE_TOP - 6]) {
    g.box(222, bandY, 101, 238, bandY + 2, 120, ironMat, 'metal');
  }
  // Firebox cavity + glowing hearth embers + continuous hollow flue
  g.clearBox(219, FLOOR1 + 3, 106, 232, FLOOR1 + 19, 115);
  g.box(224, FLOOR1 + 3, 107, 229, FLOOR1 + 6, 112, PAL.emberGlow, 'emissive_glow');
  g.clearBox(227, FLOOR1 + 16, 107, 232, FLUE_TOP + 3, 114);

  // =========================================================================
  // 3. WEST WING - TWO-STORY BUNKHOUSE, GEAR SHELTER & NW SIGNAL WATCHTOWER
  // =========================================================================
  // 1F cut-stone walls (X: 26..90, Z: 35..170)
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z0, WEST_X1, FLOOR2 - 1, WEST_Z0 + T, stoneWall, 'ashlar');
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z1 - T, WEST_X1, FLOOR2 - 1, WEST_Z1, stoneWall, 'ashlar');
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z0, WEST_X0 + T, FLOOR2 - 1, WEST_Z1, stoneWall, 'ashlar');
  g.box(WEST_X1 - T, FLOOR1 + 1, WEST_Z0, WEST_X1, FLOOR2 - 1, WEST_Z1, stoneWall, 'ashlar');

  // 2F half-timbered plaster walls (y = FLOOR2..EAVES)
  g.box(WEST_X0, FLOOR2, WEST_Z0, WEST_X1, EAVES, WEST_Z0 + T, plasterWall, 'plaster');
  g.box(WEST_X0, FLOOR2, WEST_Z1 - T, WEST_X1, EAVES, WEST_Z1, plasterWall, 'plaster');
  g.box(WEST_X0, FLOOR2, WEST_Z0, WEST_X0 + T, EAVES, WEST_Z1, plasterWall, 'plaster');
  g.box(WEST_X1 - T, FLOOR2, WEST_Z0, WEST_X1, EAVES, WEST_Z1, plasterWall, 'plaster');

  // ArchitecturalRelief: stepped cut-stone buttress piers on West Wing
  const westSouthWall = wallFrame(g, 'front', WEST_Z1);
  const westOuterWall = wallFrame(g, 'left', WEST_X0);
  for (const px of [WEST_X0 + 6, WEST_X1 - 6]) {
    steppedPier(westSouthWall, {
      center: px,
      base: FLOOR1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.stoneMid,
      trim: PAL.stoneLight,
    });
  }
  for (const pz of [WEST_Z0 + 8, 112, WEST_Z1 - 8]) {
    steppedPier(westOuterWall, {
      center: pz,
      base: FLOOR1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: PAL.stoneMid,
      trim: PAL.stoneLight,
    });
  }

  // Corner quoins, timber belt courses & vertical piers
  for (const [qx, qz] of [
    [WEST_X0, WEST_Z0],
    [WEST_X1 - 3, WEST_Z0],
    [WEST_X0, WEST_Z1 - 3],
    [WEST_X1 - 3, WEST_Z1 - 3],
  ]) {
    for (let y = FLOOR1 + 2; y < FLOOR2 - 4; y += 8) {
      g.box(qx - 1, y, qz - 1, qx + 4, y + 5, qz + 4, stoneLt, 'ashlar');
    }
    g.box(qx, FLOOR2, qz, qx + 3, EAVES, qz + 3, timberDark, 'timber');
  }
  for (const by of [FLOOR2 - 2, EAVES - 2]) {
    g.box(WEST_X0 - 2, by, WEST_Z0 - 2, WEST_X1 + 2, by + 2, WEST_Z0 + 2, timberDark, 'timber');
    g.box(WEST_X0 - 2, by, WEST_Z1 - 2, WEST_X1 + 2, by + 2, WEST_Z1 + 2, timberDark, 'timber');
    g.box(WEST_X0 - 2, by, WEST_Z0 - 2, WEST_X0 + 2, by + 2, WEST_Z1 + 2, timberDark, 'timber');
    g.box(WEST_X1 - 2, by, WEST_Z0 - 2, WEST_X1 + 2, by + 2, WEST_Z1 + 2, timberDark, 'timber');
  }
  for (const pz of [74, 112, 144]) {
    g.box(WEST_X0 - 2, FLOOR1 + 1, pz, WEST_X0, EAVES, pz + 2, timberDark, 'timber');
  }
  for (const px of [43, 72]) {
    g.box(px, FLOOR1 + 1, WEST_Z0 - 2, px + 2, EAVES, WEST_Z0, timberDark, 'timber');
  }

  // West Wing 1F floor & 2F solid oak floor deck
  g.box(WEST_X0 + T + 1, FLOOR1, WEST_Z0 + T + 1, WEST_X1 - T - 1, FLOOR1, WEST_Z1 - T - 1, stoneDeep, 'ashlar');
  g.box(WEST_X0 + T + 1, FLOOR2 - 2, WEST_Z0 + T + 1, WEST_X1 - T - 1, FLOOR2, WEST_Z1 - T - 1, timberMid, 'timber');

  // West Wing Solid Pitched Slate & Indigo Canvas Roof (y = EAVES..EAVES + 29)
  const WEST_ROOF_H = 29;
  for (let ry = 0; ry <= WEST_ROOF_H; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.05);
    const rx0 = WEST_X0 - 5 + insetX;
    const rx1 = WEST_X1 + 5 - insetX;
    if (rx0 > rx1) break;
    const rMat = ry >= WEST_ROOF_H - 3
      ? slateRidge
      : (ry >= 8 && ry <= 18 ? canvasIndigo : slateRoof);
    const rKind = (ry >= 8 && ry <= 18) ? 'silk' : 'tile';
    g.box(rx0, gy, WEST_Z0 - 3, rx1, gy, WEST_Z1 + 5, rMat, rKind);
    if (rx0 + 5 <= rx1 - 5 && ry < WEST_ROOF_H - 3) {
      g.box(rx0 + 5, gy, WEST_Z1 - T, rx1 - 5, gy, WEST_Z1, plasterLtP, 'plaster');
    }
  }
  g.box(WEST_MID_X - 2, EAVES + WEST_ROOF_H + 1, WEST_Z0 - 3, WEST_MID_X + 2, EAVES + WEST_ROOF_H + 3, WEST_Z1 + 5, copperVerd, 'metal');

  // NW Corner Timber-and-Stone Signal Watchtower (X: 26..67, Z: 35..77, y = EAVES..TOWER_CAP_Y)
  g.box(26, EAVES, 35, 67, EAVES + 26, 77, stoneMid, 'ashlar');
  g.clearBox(30, EAVES + 2, 39, 63, EAVES + 24, 73);
  // Open 4-sided lookout beacon arches
  g.clearBox(38, EAVES + 6, 34, 54, EAVES + 22, 78);
  g.clearBox(24, EAVES + 6, 48, 69, EAVES + 22, 64);
  // Heavy corner watchtower posts & timber cornice with iron straps
  for (const [tx, tz] of [[26, 35], [62, 35], [26, 72], [62, 72]]) {
    g.box(tx, EAVES, tz, tx + 5, EAVES + 27, tz + 5, timberDark, 'timber');
    g.box(tx - 1, EAVES + 24, tz - 1, tx + 6, EAVES + 25, tz + 6, ironMat, 'metal');
  }
  g.box(24, EAVES + 27, 34, 69, EAVES + 29, 78, timberDark, 'timber');
  // Central Watchtower Amber Beacon Lantern (emissive_glow core)
  g.box(43, EAVES + 2, 53, 50, EAVES + 7, 60, stoneLt, 'ashlar');
  g.box(43, EAVES + 8, 53, 50, EAVES + 15, 60, PAL.amberGlow, 'emissive_glow');
  g.box(42, EAVES + 16, 52, 51, EAVES + 18, 61, ironMat, 'metal');
  // Solid 4-slope pyramidal slate & verdigris-copper cap (y = EAVES+30..TOWER_CAP_Y)
  for (let ty = 0; ty <= 21; ty += 1) {
    const gy = EAVES + 30 + ty;
    const rx0 = 24 + ty;
    const rx1 = 69 - ty;
    const rz0 = 34 + ty;
    const rz1 = 78 - ty;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, gy, rz0, rx1, gy, rz1, ty >= 16 ? copperVerd : slateRoof, ty >= 16 ? 'metal' : 'tile');
  }

  // =========================================================================
  // 4. COVERED 2F TIMBER SKYBRIDGE & COURTYARD CURTAIN WALL
  // =========================================================================
  // 2F Skybridge deck (X: 90..134, Z: 74..109, y = FLOOR2 - 2..FLOOR2) + diagonal knee braces
  g.box(WEST_X1, FLOOR2 - 2, BRIDGE_Z0, EAST_X0, FLOOR2, BRIDGE_Z1, timberMid, 'timber');
  g.box(WEST_X1, FLOOR2 - 5, BRIDGE_Z0, EAST_X0, FLOOR2 - 3, BRIDGE_Z0 + 3, timberDark, 'timber');
  g.box(WEST_X1, FLOOR2 - 5, BRIDGE_Z1 - 3, EAST_X0, FLOOR2 - 3, BRIDGE_Z1, timberDark, 'timber');
  // Diagonal timber knee braces under skybridge ends
  for (let d = 0; d < 8; d += 1) {
    g.box(WEST_X1 + d, FLOOR2 - 12 + d, BRIDGE_Z0, WEST_X1 + d + 2, FLOOR2 - 10 + d, BRIDGE_Z0 + 3, timberDark, 'timber');
    g.box(WEST_X1 + d, FLOOR2 - 12 + d, BRIDGE_Z1 - 3, WEST_X1 + d + 2, FLOOR2 - 10 + d, BRIDGE_Z1, timberDark, 'timber');
    g.box(EAST_X0 - d - 2, FLOOR2 - 12 + d, BRIDGE_Z0, EAST_X0 - d, FLOOR2 - 10 + d, BRIDGE_Z0 + 3, timberDark, 'timber');
    g.box(EAST_X0 - d - 2, FLOOR2 - 12 + d, BRIDGE_Z1 - 3, EAST_X0 - d, FLOOR2 - 10 + d, BRIDGE_Z1, timberDark, 'timber');
  }
  // Skybridge side walls (y = FLOOR2 + 1..EAVES - 6)
  g.box(WEST_X1, FLOOR2 + 1, BRIDGE_Z0, EAST_X0, EAVES - 6, BRIDGE_Z0 + 2, plasterWall, 'plaster');
  g.box(WEST_X1, FLOOR2 + 1, BRIDGE_Z1 - 2, EAST_X0, EAVES - 6, BRIDGE_Z1, plasterWall, 'plaster');
  // Open skybridge passage doorways through West & East wing walls
  g.clearBox(WEST_X1 - 6, FLOOR2 + 1, BRIDGE_Z0 + 5, EAST_X0 + 6, EAVES - 10, BRIDGE_Z1 - 5);
  // Solid pitched slate roof over skybridge (y = EAVES - 6..EAVES + 10)
  for (let ry = 0; ry <= 16; ry += 1) {
    const gy = EAVES - 6 + ry;
    const rz0 = BRIDGE_Z0 - 3 + ry;
    const rz1 = BRIDGE_Z1 + 3 - ry;
    if (rz0 > rz1) break;
    g.box(WEST_X1 - 2, gy, rz0, EAST_X0 + 2, gy, rz1, ry >= 13 ? copperVerd : slateRoof, ry >= 13 ? 'metal' : 'tile');
  }

  // Rear North stone curtain wall closing courtyard rear with ArchitecturalRelief arched vent
  g.box(WEST_X1, FLOOR1 + 1, 35, EAST_X0, FLOOR1 + 38, 39, stoneWall, 'ashlar');
  g.box(WEST_X1, FLOOR1 + 39, 34, EAST_X0, FLOOR1 + 41, 40, stoneLt, 'ashlar');
  const curtainFace = wallFrame(g, 'rear', 35);
  archRing(curtainFace, {
    center: COURT_CX,
    spring: FLOOR1 + 19,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: PAL.stoneLight,
    joint: PAL.stoneDeep,
  });
  g.clearBox(102, FLOOR1 + 1, 33, 122, FLOOR1 + 28, 41);

  // =========================================================================
  // 5. CENTRAL CAMPFIRE HEARTH, SW WHARF CARGO CRANE & INTERIOR FURNISHINGS
  // =========================================================================
  // Stone-ringed courtyard campfire & iron broth cauldron
  g.box(COURT_CX - 8, FLOOR1 + 1, FIRE_CZ - 8, COURT_CX + 8, FLOOR1 + 5, FIRE_CZ + 8, stoneLt, 'ashlar');
  g.clearBox(COURT_CX - 5, FLOOR1 + 3, FIRE_CZ - 5, COURT_CX + 5, FLOOR1 + 8, FIRE_CZ + 5);
  // Glowing campfire ember core (emissive_glow)
  g.box(COURT_CX - 3, FLOOR1 + 3, FIRE_CZ - 3, COURT_CX + 2, FLOOR1 + 6, FIRE_CZ + 2, PAL.emberGlow, 'emissive_glow');
  // Forged-iron cooking tripod & broth cauldron above campfire
  g.box(COURT_CX - 6, FLOOR1 + 5, FIRE_CZ - 1, COURT_CX - 5, FLOOR1 + 18, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX + 5, FLOOR1 + 5, FIRE_CZ - 1, COURT_CX + 6, FLOOR1 + 18, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX - 6, FLOOR1 + 18, FIRE_CZ - 1, COURT_CX + 6, FLOOR1 + 19, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX - 3, FLOOR1 + 11, FIRE_CZ - 3, COURT_CX + 3, FLOOR1 + 16, FIRE_CZ + 3, ironMat, 'metal');
  // Timber log benches flanking campfire
  g.box(94, FLOOR1 + 1, FIRE_CZ - 10, 99, FLOOR1 + 6, FIRE_CZ + 10, timberWarm, 'timber');
  g.box(125, FLOOR1 + 1, FIRE_CZ - 10, 130, FLOOR1 + 6, FIRE_CZ + 10, timberWarm, 'timber');

  // SW Wharf Timber Cargo Crane Post, Iron Straps & Cantilevered Jib (overlooks river canal)
  g.box(77, FLOOR1 + 1, 173, 83, FLOOR1 + 64, 178, timberDark, 'timber');
  g.box(76, FLOOR1 + 6, 172, 84, FLOOR1 + 8, 179, ironMat, 'metal');
  g.box(76, FLOOR1 + 58, 172, 84, FLOOR1 + 60, 179, ironMat, 'metal');
  g.box(78, FLOOR1 + 59, 173, 82, FLOOR1 + 62, 192, timberDark, 'timber');
  for (let d = 0; d < 12; d += 1) {
    g.box(78, FLOOR1 + 46 + d, 178 + d, 82, FLOOR1 + 49 + d, 180 + d, timberMid, 'timber');
  }
  // Stacked expedition supply crates on SW & SE wharf
  g.box(32, FLOOR1 + 1, 173, 48, FLOOR1 + 14, 184, crateMat, 'timber');
  g.box(35, FLOOR1 + 15, 174, 45, FLOOR1 + 24, 182, timberWarm, 'timber');
  g.box(208, FLOOR1 + 1, 173, 227, FLOOR1 + 13, 184, crateMat, 'timber');
  g.box(208, FLOOR1 + 6, 173, 227, FLOOR1 + 8, 184, ironMat, 'metal');

  // East Hall 1F: Magic-Stone Weighing & Lantern Barter Counter + Delver Ledger Map Table
  g.box(186, FLOOR1 + 1, 77, 218, FLOOR1 + 14, 91, timberDark, 'timber');
  g.box(184, FLOOR1 + 15, 75, 220, FLOOR1 + 16, 93, timberWarm, 'timber');
  g.box(192, FLOOR1 + 17, 82, 198, FLOOR1 + 21, 86, steelMat, 'metal');
  g.box(147, FLOOR1 + 1, 106, 173, FLOOR1 + 13, 125, timberMid, 'timber');
  g.box(150, FLOOR1 + 14, 109, 170, FLOOR1 + 14, 122, parchmentMat, 'plaster');

  // East Hall 2F: Captain's Archive Desk & Gear Chest
  g.box(189, FLOOR2 + 1, 134, 218, FLOOR2 + 13, 154, timberMid, 'timber');
  g.box(194, FLOOR2 + 14, 139, 213, FLOOR2 + 14, 149, parchmentMat, 'plaster');

  // West Bunkhouse 1F: Delver Rest Bunks & Pickaxe Gear Rack
  for (const bz of [51, 83]) {
    g.box(32, FLOOR1 + 1, bz, 58, FLOOR1 + 8, bz + 16, timberMid, 'timber');
    g.box(34, FLOOR1 + 9, bz + 2, 56, FLOOR1 + 10, bz + 14, bunkClothMat, 'silk');
  }
  g.box(32, FLOOR1 + 1, 118, 40, FLOOR1 + 29, 154, timberDark, 'timber');

  // =========================================================================
  // 6. IRON-BARRED WINDOWS (23 glassPanes strictly in windows, ZERO in doors)
  // =========================================================================
  // East Hall South (flanking main portal) & North windows (1F + 2F)
  for (const wx of [152, 213]) {
    carveBarredWindowZ(g, wx, FLOOR1 + 18, FLOOR1 + 38, EAST_Z1 - 2, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR2 + 14, FLOOR2 + 35, EAST_Z1 - 2, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR1 + 18, FLOOR1 + 38, EAST_Z0 + 2, -1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR2 + 14, FLOOR2 + 35, EAST_Z0 + 2, -1, stoneLt, timberDark, ironMat, paneRecords);
  }
  // East Hall East wall windows (flanking stove chimney)
  for (const wz of [70, 147]) {
    carveBarredWindowX(g, EAST_X1 - 2, FLOOR1 + 18, FLOOR1 + 38, wz, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowX(g, EAST_X1 - 2, FLOOR2 + 14, FLOOR2 + 35, wz, 1, stoneLt, timberDark, ironMat, paneRecords);
  }
  // West Bunkhouse West wall windows & South/North windows
  for (const wz of [61, 102, 144]) {
    carveBarredWindowX(g, WEST_X0 + 2, FLOOR1 + 18, FLOOR1 + 38, wz, -1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowX(g, WEST_X0 + 2, FLOOR2 + 14, FLOOR2 + 35, wz, -1, stoneLt, timberDark, ironMat, paneRecords);
  }
  carveBarredWindowZ(g, WEST_MID_X, FLOOR2 + 14, FLOOR2 + 35, WEST_Z1 - 2, 1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, WEST_MID_X, FLOOR1 + 18, FLOOR1 + 38, WEST_Z0 + 2, -1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, WEST_MID_X, FLOOR2 + 14, FLOOR2 + 35, WEST_Z0 + 2, -1, stoneLt, timberDark, ironMat, paneRecords);
  // Covered Skybridge South & North viewing windows
  carveBarredWindowZ(g, COURT_CX, FLOOR2 + 14, FLOOR2 + 32, BRIDGE_Z1, 1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, COURT_CX, FLOOR2 + 14, FLOOR2 + 32, BRIDGE_Z0, -1, stoneLt, timberDark, ironMat, paneRecords);

  // =========================================================================
  // 7. NOCTURNAL AMBER WALL LANTERNS (emissive_glow >= 2x2x2)
  // =========================================================================
  buildWallLantern(g, 158, FLOOR1 + 32, EAST_Z1 + 3, 0, -3, ironMat);
  buildWallLantern(g, 206, FLOOR1 + 32, EAST_Z1 + 3, 0, -3, ironMat);
  buildWallLantern(g, 38, FLOOR1 + 32, WEST_Z1 + 3, 0, -3, ironMat);
  buildWallLantern(g, 77, FLOOR1 + 32, WEST_Z1 + 3, 0, -3, ironMat);
  buildWallLantern(g, 163, FLOOR1 + 32, EAST_Z0 - 3, 0, 3, ironMat);
  buildWallLantern(g, 202, FLOOR1 + 32, EAST_Z0 - 3, 0, 3, ironMat);
  buildWallLantern(g, EAST_X1 - 6, FLOOR1 + 35, 86, 3, 0, ironMat);
  buildWallLantern(g, EAST_X1 - 6, FLOOR2 + 32, 86, 3, 0, ironMat);
  buildWallLantern(g, WEST_X0 + 6, FLOOR1 + 35, 125, -3, 0, ironMat);

  // =========================================================================
  // 8. PORTAL VOUSSOIR ARCHES & FINAL CLEARANCE PASS (UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // East Hall Primary South Main Portal (2.4m wide x 2.8m tall, +Z) with ArchitecturalRelief archRing
  g.box(EAST_MID_X - 22, FLOOR1 + 1, EAST_Z1, EAST_MID_X - 20, FLOOR1 + 46, EAST_Z1 + 3, stoneLt, 'ashlar');
  g.box(EAST_MID_X + 20, FLOOR1 + 1, EAST_Z1, EAST_MID_X + 22, FLOOR1 + 46, EAST_Z1 + 3, stoneLt, 'ashlar');
  archRing(eastSouthWall, {
    center: EAST_MID_X,
    spring: FLOOR1 + 26,
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: PAL.stoneLight,
    joint: PAL.stoneDeep,
  });
  g.box(EAST_MID_X - 22, FLOOR1 + 46, EAST_Z1, EAST_MID_X + 22, FLOOR1 + 49, EAST_Z1 + 3, timberDark, 'timber');
  g.clearBox(EAST_MID_X - 19, FLOOR1 + 1, EAST_Z1 - 6, EAST_MID_X + 19, FLOOR1 + 45, EAST_Z1 + 6);

  // East Hall Rear North Tunnel Portal (2.0m wide x 2.6m tall, -Z) with ArchitecturalRelief archRing
  archRing(eastNorthWall, {
    center: EAST_MID_X,
    spring: FLOOR1 + 26,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: PAL.stoneLight,
    joint: PAL.stoneDeep,
  });
  g.clearBox(EAST_MID_X - 16, FLOOR1 + 1, EAST_Z0 - 6, EAST_MID_X + 16, FLOOR1 + 42, EAST_Z0 + 6);

  // East Hall West Courtyard Passage Arch (2.0m wide x 2.6m tall)
  g.clearBox(EAST_X0 - 5, FLOOR1 + 1, 118, EAST_X0 + 6, FLOOR1 + 42, 150);

  // West Bunkhouse South Wharf Portal (2.0m wide x 2.6m tall, +Z) with ArchitecturalRelief archRing
  archRing(westSouthWall, {
    center: WEST_MID_X,
    spring: FLOOR1 + 26,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: PAL.stoneLight,
    joint: PAL.stoneDeep,
  });
  g.clearBox(WEST_MID_X - 16, FLOOR1 + 1, WEST_Z1 - 6, WEST_MID_X + 16, FLOOR1 + 42, WEST_Z1 + 6);

  // West Bunkhouse East Courtyard Passage Arch (2.0m wide x 2.6m tall)
  g.clearBox(WEST_X1 - 6, FLOOR1 + 1, 118, WEST_X1 + 5, FLOOR1 + 42, 150);

  return g;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, { lodLevel });
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: {
      kineticNode: nodeName,
      pivotLocal,
      bounds: subHandle.bounds,
    },
  };
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const c of this.children ?? []) {
          if (c?.name === targetName) return c;
          if (typeof c?.getObjectByName === 'function') {
            const hit = c.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "subterranean_river_wharf_canal",
    closedShell: true,
    initialMass: 0,
    capacityL: 9479,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "subterranean_river_wharf_canal_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0313,
          y: 0.625,
          z: 5.3125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.575,
      }),
      Object.freeze({
        id: "subterranean_river_wharf_canal_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0313,
          y: 0.775,
          z: 4.7438,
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
    id: "subterranean_river_wharf_canal_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.0313,
      y: 0.875,
      z: 5.3125,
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
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const paneRecords = [];
  const g = buildVoxelGrid(paneRecords);

  const ironMat = paint('metal', PAL.ironDark);
  const steelMat = paint('metal', PAL.ironSteel);
  const timberWarm = paint('timber', PAL.timberWarm);
  const amberGoldMat = paint('metal', PAL.canvasAmber);
  const copperMat = paint('metal', PAL.copperVerd);

  const pulleyGrid = buildPulleySubGrid(ironMat, steelMat, timberWarm);
  const vaneGrid = buildVaneSubGrid(ironMat, amberGoldMat, copperMat);

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(pulleyGrid, PULLEY_NODE);
  ctx.inspectGrid?.(vaneGrid, VANE_NODE);

  // Align all overlay channels & kinetic children to exact occupied voxel midpoint
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => toLocalX(gx, occ.cx);
  const ly = (gy) => toLocalY(gy, occ.minY);
  const lz = (gz) => toLocalZ(gz, occ.cz);

  const glassPanes = Object.freeze(
    paneRecords.map((p) => Object.freeze({
      position: Object.freeze([lx(p.x), ly(p.y), lz(p.z)]),
      size: Object.freeze([p.w, p.h]),
      rotation: Object.freeze([0, p.rotY, 0]),
      tint: p.tint,
      opacity: 0.44,
    })),
  );

  // Deep-indigo, amber & wine shadow-caravan awnings & hanging banners (pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([lx(EAST_MID_X), ly(FLOOR1 + 46), lz(EAST_Z1 + 4)]),
      size: Object.freeze([2.6, 0.55]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(152), ly(FLOOR2 - 3), lz(EAST_Z1 + 3)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasAmber,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(213), ly(FLOOR2 - 3), lz(EAST_Z1 + 3)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasAmber,
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([lx(WEST_MID_X), ly(FLOOR1 + 45), lz(WEST_Z1 + 4)]),
      size: Object.freeze([2.2, 0.55]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerWine,
      amplitude: 0.08,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([lx(COURT_CX), ly(FLOOR2 - 3), lz(BRIDGE_Z1 + 2.5)]),
      size: Object.freeze([2.0, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.10,
      phase: 2.7,
    }),
    Object.freeze({
      position: Object.freeze([lx(WEST_X0 - 2.5), ly(FLOOR2 - 3), lz(102)]),
      size: Object.freeze([1.3, 1.8]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(EAST_X1 + 2.5), ly(FLOOR2 - 3), lz(70)]),
      size: Object.freeze([1.3, 1.8]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.bannerWine,
      amplitude: 0.09,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(EAST_MID_X), ly(FLOOR1 + 45), lz(EAST_Z0 - 3.5)]),
      size: Object.freeze([2.0, 0.55]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.canvasAmber,
      amplitude: 0.08,
      phase: 4.3,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const pulleyWorldPos = [lx(PULLEY_GX + 0.5), ly(PULLEY_GY), lz(PULLEY_GZ + 0.5)];
  const pulleyPivot = [lx(PULLEY_GX + 0.5), ly(PULLEY_GY + 19), lz(PULLEY_GZ + 0.5)];
  attachKineticChild(handle, PULLEY_NODE, pulleyGrid, pulleyWorldPos, pulleyPivot, effectiveCtx.lodLevel);

  const vaneWorldPos = [lx(VANE_GX + 0.5), ly(VANE_GY), lz(VANE_GZ + 0.5)];
  const vanePivot = [lx(VANE_GX + 0.5), ly(VANE_GY), lz(VANE_GZ + 0.5)];
  attachKineticChild(handle, VANE_NODE, vaneGrid, vaneWorldPos, vanePivot, effectiveCtx.lodLevel);

  return handle;
}

export default build;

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,10.25,12.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.6,"hz":5.15,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
  _dedupKineticMeshNames(handle?.object3D);
  return handle;
}
export const buildVisual = build;

function _dedupKineticMeshNames(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.buffers) && node.name) {
    for (let i = 0; i < node.buffers.length; i++) {
      const b = node.buffers[i];
      if (b && (!b.name || b.name === node.name)) b.name = `${node.name}_mesh_${i}`;
    }
  }
  if (Array.isArray(node.children)) {
    for (const c of node.children) _dedupKineticMeshNames(c);
  }
}
