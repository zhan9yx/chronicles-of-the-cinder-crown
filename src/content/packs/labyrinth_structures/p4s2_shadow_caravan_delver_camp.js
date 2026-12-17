/**
 * @file src/content/packs/labyrinth_structures/p4s2_shadow_caravan_delver_camp.js
 * Phase 4 (Wave P4B01 Seat neon02) Complex Precinct Rework Module:
 * `c1_lab_enclave_shadow_caravan_delver_camp` - 影篷自由掘金客暗河驿寨
 * (Shadow-Caravan Free Delvers Underground River Wharf Outpost Complex).
 *
 * Architectural Complex Composition (VS = 0.10m, 14.0m x 10.8m x 12.8m):
 *  1. East Wing - Two-Story Delver Assay & Barter Hall (1F barter counter, map desk,
 *     stone warming stove with continuous hollow vertical chimney flue; 2F captain's
 *     archive loft reached by an even-aligned 17-step solid oak interior staircase).
 *  2. Covered 2F Timber Skybridge spanning the sheltered central campfire courtyard,
 *     connecting East Hall 2F directly to West Bunkhouse 2F (`levels_disconnected = false`).
 *  3. West Wing - Two-Story Delver Bunkhouse, Gear Shelter & NW Signal Watchtower
 *     with 4-sided lookout beacon (`emissive_glow`) and wind-driven signal vane.
 *  4. Central Courtyard & South Underground River Wharf - stone-ringed campfire & broth
 *     cauldron, cut-stone boat mooring steps, dry-carved subterranean river canal paired
 *     with canonical 3D `waterLayout` v2 (`pools` + spring outfall `flows`), and a SW
 *     timber wharf cargo crane with movable `wharf_crane_pulley`.
 *  5. Grounded flush at y = 0 (`bufMinY === 0`, `groundOffsetY === 0`), zero double-offset
 *     on kinetic child submeshes, full top-level static `atomicSpec` / `furnishingMeta` /
 *     `kineticParts` / `waterLayout` exports passing `readAtomicSpec()` without `build()`.
 */

import { Vector3, Quaternion, Euler } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_enclave_shadow_caravan_delver_camp';

const VS = 0.10; // 100mm subterranean stonework, heavy timber & caravan canvas craft
const GRID_W = 160; // 16.0m canvas width
const GRID_H = 112; // 11.2m canvas height
const GRID_D = 148; // 14.8m canvas depth

// Symmetric occupied envelope: X in [10..149] -> cx = 80.0; Z in [10..137] -> cz = 74.0; minY = 0
const ENV_X0 = 10;
const ENV_X1 = 149;
const ENV_Z0 = 10;
const ENV_Z1 = 137;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 80.0
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 74.0

// Even-aligned story elevations (voxel units)
const GRADE = 0; // 0.00m canal bed & wharf foundation (bufMinY === 0)
const FLOOR1 = 4; // 0.40m camp terrace, courtyard & 1F flagstone floor
const FLOOR2 = 38; // 3.80m 2F floor deck & covered skybridge (3.4m story rise, 3.2m clear headroom)
const EAVES = 70; // 7.00m roof eave plate (3.2m 2F height, 3.0m clear headroom)
const FLUE_TOP = 102; // 10.20m East warming stove chimney crown
const TOWER_CAP_Y = 102; // 10.20m NW watchtower cap apex

// Wing footprints
const EAST_X0 = 84;
const EAST_X1 = 144;
const EAST_Z0 = 16;
const EAST_Z1 = 106;
const EAST_MID_X = 114;

const WEST_X0 = 16;
const WEST_X1 = 56;
const WEST_Z0 = 22;
const WEST_Z1 = 106;
const WEST_MID_X = 36;

// Covered 2F Skybridge between West & East wings
const BRIDGE_Z0 = 46;
const BRIDGE_Z1 = 68;

// Central Campfire Courtyard
const COURT_CX = 70;
const FIRE_CZ = 88;

// South Underground River Canal (dry-carved stone basin, zero baked water voxels)
const CANAL_X0 = 14;
const CANAL_X1 = 145;
const CANAL_Z0 = 120;
const CANAL_Z1 = 134;

// Movable child submesh anchors (grid coordinates)
const PULLEY_NODE = 'wharf_crane_pulley';
const PULLEY_GX = 50;
const PULLEY_GY = 28; // bottom of hanging pulley hook assembly (2.80m above grade)
const PULLEY_GZ = 118;

const VANE_NODE = 'watchtower_signal_vane';
const VANE_GX = 29;
const VANE_GY = 103; // base of wind vane atop NW watchtower cap (10.30m)
const VANE_GZ = 35;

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
  stoneDeep: 0x3b3838,
  stoneMid: 0x575252,
  stoneLight: 0x767070,
  plasterWarm: 0x8e8378,
  plasterLight: 0xa69b8e,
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

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'subterranean_river_wharf_canal',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(CANAL_X0), toLocalZ(CANAL_Z0)]),
        Object.freeze([toLocalX(CANAL_X1 + 1), toLocalZ(CANAL_Z0)]),
        Object.freeze([toLocalX(CANAL_X1 + 1), toLocalZ(CANAL_Z1 + 1)]),
        Object.freeze([toLocalX(CANAL_X0), toLocalZ(CANAL_Z1 + 1)]),
      ]),
      bottomY: toLocalY(1),
      levelY: toLocalY(4.5),
      rimY: toLocalY(6),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'east_spring_outfall_cascade',
      kind: 'cascade',
      source: Object.freeze([toLocalX(CANAL_X1), toLocalY(8.5), toLocalZ(128)]),
      receiver: 'subterranean_river_wharf_canal',
      landingXZ: Object.freeze([toLocalX(CANAL_X1 - 3), toLocalZ(128)]),
      widthM: 0.45,
      spanXZ: Object.freeze([0, 1]),
    }),
  ]),
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_hall_warming_stove',
      room: 'east_barter_and_assay_hall',
      position: Object.freeze([toLocalX(141), toLocalY(FLOOR1 + 4), toLocalZ(69)]),
      flueTopY: toLocalY(FLUE_TOP),
      hasHollowFlue: true,
    }),
    Object.freeze({
      id: 'central_courtyard_campfire',
      room: 'central_campfire_courtyard',
      position: Object.freeze([toLocalX(COURT_CX), toLocalY(FLOOR1 + 3), toLocalZ(FIRE_CZ)]),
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
  span: Object.freeze([ENV_X1 - ENV_X0 + 1, TOWER_CAP_Y + 6, ENV_Z1 - ENV_Z0 + 1]),
  plan: Object.freeze([ENV_X0, ENV_X1, ENV_Z0, ENV_Z1]),
  grade: GRADE,
  plate: EAVES,
  minY: 0,
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  waterLayout,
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
      stepCount: 17,
      widthMeters: 1.3,
      start: Object.freeze([toLocalX(90), toLocalY(FLOOR1), toLocalZ(28)]),
      end: Object.freeze([toLocalX(140), toLocalY(FLOOR2), toLocalZ(28)]),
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
        minX: toLocalX(EAST_X0 + 3),
        maxX: toLocalX(EAST_X1 - 3),
        minZ: toLocalZ(EAST_Z0 + 3),
        maxZ: toLocalZ(EAST_Z1 - 3),
      }),
    }),
    Object.freeze({
      id: 'east_captain_archive_loft',
      name: '商队领队手记与勘探二层阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(EAST_X0 + 3),
        maxX: toLocalX(EAST_X1 - 3),
        minZ: toLocalZ(EAST_Z0 + 3),
        maxZ: toLocalZ(EAST_Z1 - 3),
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
        minZ: toLocalZ(BRIDGE_Z0 + 2),
        maxZ: toLocalZ(BRIDGE_Z1 - 2),
      }),
    }),
    Object.freeze({
      id: 'west_delver_bunkhouse',
      name: '掘金客歇脚铺与装备棚',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X0 + 3),
        maxX: toLocalX(WEST_X1 - 3),
        minZ: toLocalZ(WEST_Z0 + 3),
        maxZ: toLocalZ(WEST_Z1 - 3),
      }),
    }),
    Object.freeze({
      id: 'west_watchtower_loft',
      name: '西翼瞭望塔贮备层',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(WEST_X0 + 3),
        maxX: toLocalX(WEST_X1 - 3),
        minZ: toLocalZ(WEST_Z0 + 3),
        maxZ: toLocalZ(WEST_Z1 - 3),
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
        minZ: toLocalZ(20),
        maxZ: toLocalZ(114),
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
    pivot: Object.freeze([toLocalX(PULLEY_GX), toLocalY(PULLEY_GY + 12), toLocalZ(PULLEY_GZ)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(EAST_MID_X), y: toLocalY(FLOOR1), z: toLocalZ(EAST_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_barter_counter',
      label: '影篷魔石估值与矿灯易物柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(126), y: toLocalY(FLOOR1), z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(126), y: toLocalY(FLOOR1 + 9), z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(126), y: toLocalY(FLOOR1), z: toLocalZ(66) }) }),
    }),
    Object.freeze({
      id: 'sock_delver_ledger_table',
      label: '暗河勘探手记情报桌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1 + 8), z: toLocalZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(86) }) }),
    }),
    Object.freeze({
      id: 'sock_campfire_hearth',
      label: '中庭避风热汤铁锅火塘',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1), z: toLocalZ(FIRE_CZ + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1 + 5), z: toLocalZ(FIRE_CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(COURT_CX), y: toLocalY(FLOOR1), z: toLocalZ(FIRE_CZ + 12) }) }),
    }),
    Object.freeze({
      id: 'sock_bunkhouse_rest',
      label: '西翼掘金客行军歇脚铺',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR1 + 5), z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'sock_wharf_water_steps',
      label: '暗河系舟石阶汲水口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(FLOOR1), z: toLocalZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(2), z: toLocalZ(119) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
    }),
    Object.freeze({
      id: 'sock_wharf_crane_control',
      label: '码头货箱吊臂绞盘',
      part: PULLEY_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PULLEY_GX), y: toLocalY(FLOOR1 + 10), z: toLocalZ(112) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(108) }) }),
    }),
    Object.freeze({
      id: 'sock_watchtower_vane_control',
      label: '西塔风向信号标',
      part: VANE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: toLocalY(FLOOR2), z: toLocalZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(VANE_GX), y: toLocalY(FLOOR2 + 12), z: toLocalZ(VANE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR2), z: toLocalZ(46) }) }),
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
      at: Object.freeze([toLocalX(EAST_MID_X), toLocalY(FLOOR1 + 12), toLocalZ(EAST_Z1)]),
    }),
    Object.freeze({
      id: 'counter_shadow_barter',
      kind: 'counter',
      socket: 'sock_barter_counter',
      at: Object.freeze([toLocalX(126), toLocalY(FLOOR1 + 10), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'text_delver_ledger',
      kind: 'text',
      socket: 'sock_delver_ledger_table',
      at: Object.freeze([toLocalX(100), toLocalY(FLOOR1 + 9), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'light_courtyard_campfire',
      kind: 'light',
      socket: 'sock_campfire_hearth',
      at: Object.freeze([toLocalX(COURT_CX), toLocalY(FLOOR1 + 6), toLocalZ(FIRE_CZ)]),
    }),
    Object.freeze({
      id: 'rest_delver_bunk',
      kind: 'rest',
      socket: 'sock_bunkhouse_rest',
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR1 + 5), toLocalZ(42)]),
    }),
    Object.freeze({
      id: 'water_wharf_canal',
      kind: 'water',
      socket: 'sock_wharf_water_steps',
      at: Object.freeze([toLocalX(72), toLocalY(5), toLocalZ(121)]),
    }),
    Object.freeze({
      id: 'control_wharf_crane',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'sock_wharf_crane_control',
      at: Object.freeze([toLocalX(PULLEY_GX), toLocalY(PULLEY_GY + 6), toLocalZ(PULLEY_GZ)]),
    }),
    Object.freeze({
      id: 'control_watchtower_vane',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_watchtower_vane_control',
      at: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY + 3), toLocalZ(VANE_GZ)]),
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
  g.box(bx0, yBase + 4, bz0, bx1, yBase + 5, bz1, ironMat, 'metal');
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, ironMat, 'metal');
  // Emissive lantern core strictly >= 2x2x2 using emissive_glow
  g.box(cx - 1, yBase + 1, cz - 1, cx + 1, yBase + 2, cz + 1, PAL.amberGlow, 'emissive_glow');
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat, 'metal');
}

function carveBarredWindowZ(g, cx, y0, y1, zWall, outDir, stoneLt, timberDark, ironMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, zWall - 2, cx + halfW, y1, zWall + 2);
  // Projecting stone sill & heavy timber lintel
  g.box(cx - halfW - 1, y0 - 2, zWall - 1, cx + halfW + 1, y0 - 1, zWall + outDir * 2, stoneLt, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, zWall - 1, cx + halfW + 2, y1 + 2, zWall + outDir * 2, timberDark, 'timber');
  g.box(cx - halfW - 1, y0, zWall, cx - halfW - 1, y1, zWall + outDir, timberDark, 'timber');
  g.box(cx + halfW + 1, y0, zWall, cx + halfW + 1, y1, zWall + outDir, timberDark, 'timber');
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
  const halfW = 5;
  g.clearBox(xWall - 2, y0, cz - halfW, xWall + 2, y1, cz + halfW);
  g.box(xWall - 1, y0 - 2, cz - halfW - 1, xWall + outDir * 2, y0 - 1, cz + halfW + 1, stoneLt, 'ashlar');
  g.box(xWall - 1, y1 + 1, cz - halfW - 2, xWall + outDir * 2, y1 + 2, cz + halfW + 2, timberDark, 'timber');
  g.box(xWall, y0, cz - halfW - 1, xWall + outDir, y1, cz - halfW - 1, timberDark, 'timber');
  g.box(xWall, y0, cz + halfW + 1, xWall + outDir, y1, cz + halfW + 1, timberDark, 'timber');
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
  // Local sub-grid (7 x 14 x 7), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(7, 14, 7, { voxelSizeMeters: VS });
  // Vertical hoist cable down from crane beam (y = 6..13)
  sg.box(3, 6, 3, 3, 13, 3, timberWarm, PULLEY_NODE);
  // Iron pulley sheave & forged-iron cheek plates (y = 3..7)
  sg.box(2, 4, 2, 4, 7, 4, ironMat, PULLEY_NODE);
  sg.box(1, 5, 3, 5, 6, 3, steelMat, PULLEY_NODE);
  // Hanging amber-lit cargo lantern hook at base (y = 0..3)
  sg.box(2, 0, 2, 4, 1, 4, ironMat, PULLEY_NODE);
  sg.box(2, 2, 2, 4, 3, 4, PAL.amberGlow, PULLEY_NODE);
  return sg;
}

function buildVaneSubGrid(ironMat, amberGoldMat, copperMat) {
  // Local sub-grid (11 x 9 x 5), bottom-centered at local (0, 0, 0)
  const sg = new VoxelCraftGrid(11, 9, 5, { voxelSizeMeters: VS });
  // Central iron mast spindle (y = 0..8)
  sg.box(5, 0, 2, 5, 8, 2, ironMat, VANE_NODE);
  // Directional arrow crossbar & shadow-caravan crescent tail
  sg.box(1, 5, 2, 9, 6, 2, amberGoldMat, VANE_NODE);
  sg.box(0, 5, 1, 2, 6, 3, copperMat, VANE_NODE);
  sg.box(8, 4, 2, 10, 7, 2, amberGoldMat, VANE_NODE);
  sg.box(5, 7, 2, 5, 8, 2, amberGoldMat, VANE_NODE);
  return sg;
}

function buildVoxelGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stoneDeep = paint('ashlar', PAL.stoneDeep);
  const stoneMid = paint('ashlar', PAL.stoneMid);
  const stoneLt = paint('ashlar', PAL.stoneLight);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const plasterLt = paint('plaster', PAL.plasterLight);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const timberWarm = paint('timber', PAL.timberWarm);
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
  // 1. GROUNDED CUT-STONE PRECINCT TERRACE & SUBTERRANEAN RIVER QUAY (y = 0..4)
  // =========================================================================
  // Full solid base slab across exact symmetric envelope [ENV_X0..ENV_X1, ENV_Z0..ENV_Z1]
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, GRADE + 1, ENV_Z1, stoneDeep, 'ashlar');
  // Raised camp terrace North of the river canal (Z = 10..119, y = 2..FLOOR1)
  g.box(ENV_X0, GRADE + 2, ENV_Z0, ENV_X1, FLOOR1, CANAL_Z0 - 1, stoneMid, 'ashlar');
  // Dressed stone quay coping along North canal edge & flanking canal retaining walls
  g.box(ENV_X0, FLOOR1, CANAL_Z0 - 2, ENV_X1, FLOOR1 + 1, CANAL_Z0 - 1, stoneLt, 'ashlar');
  g.box(ENV_X0, GRADE + 2, CANAL_Z1 + 1, ENV_X1, GRADE + 5, ENV_Z1, stoneMid, 'ashlar');
  g.box(ENV_X0, GRADE + 2, CANAL_Z0, CANAL_X0 - 1, GRADE + 5, CANAL_Z1, stoneMid, 'ashlar');
  g.box(CANAL_X1 + 1, GRADE + 2, CANAL_Z0, ENV_X1, GRADE + 5, CANAL_Z1, stoneMid, 'ashlar');

  // Cut-stone boat mooring steps descending from central quay (Z = 114..119) into river landing
  for (let s = 0; s < 3; s += 1) {
    g.clearBox(60, FLOOR1 - s, 115 + s * 2, 84, FLOOR1 + 3, 119);
  }
  // Wooden wharf mooring bollards along quay coping
  for (const bx of [22, 46, 94, 134]) {
    g.box(bx - 1, FLOOR1 + 1, 117, bx + 1, FLOOR1 + 5, 118, timberDark, 'timber');
    g.box(bx - 1, FLOOR1 + 6, 117, bx + 1, FLOOR1 + 6, 118, ironMat, 'metal');
  }

  // East canal subterranean spring outfall stone arch (feeding waterLayout v2 cascade)
  g.box(CANAL_X1 - 1, GRADE + 2, 124, ENV_X1, GRADE + 12, 132, stoneMid, 'ashlar');
  g.box(CANAL_X1 - 2, GRADE + 12, 123, ENV_X1, GRADE + 13, 133, stoneLt, 'ashlar');
  g.clearBox(CANAL_X1 - 2, GRADE + 5, 126, CANAL_X1 + 2, GRADE + 10, 130);

  // =========================================================================
  // 2. EAST WING - TWO-STORY DELVER ASSAY & BARTER HALL (X: 84..144, Z: 16..106)
  // =========================================================================
  // 1F heavy dressed ashlar walls (y = 5..FLOOR2 - 1)
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z0, EAST_X1, FLOOR2 - 1, EAST_Z0 + 2, stoneMid, 'ashlar');
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z1 - 2, EAST_X1, FLOOR2 - 1, EAST_Z1, stoneMid, 'ashlar');
  g.box(EAST_X0, FLOOR1 + 1, EAST_Z0, EAST_X0 + 2, FLOOR2 - 1, EAST_Z1, stoneMid, 'ashlar');
  g.box(EAST_X1 - 2, FLOOR1 + 1, EAST_Z0, EAST_X1, FLOOR2 - 1, EAST_Z1, stoneMid, 'ashlar');

  // 2F half-timbered warm plaster walls (y = FLOOR2..EAVES)
  g.box(EAST_X0, FLOOR2, EAST_Z0, EAST_X1, EAVES, EAST_Z0 + 2, plasterWarm, 'plaster');
  g.box(EAST_X0, FLOOR2, EAST_Z1 - 2, EAST_X1, EAVES, EAST_Z1, plasterWarm, 'plaster');
  g.box(EAST_X0, FLOOR2, EAST_Z0, EAST_X0 + 2, EAVES, EAST_Z1, plasterWarm, 'plaster');
  g.box(EAST_X1 - 2, FLOOR2, EAST_Z0, EAST_X1, EAVES, EAST_Z1, plasterWarm, 'plaster');

  // Corner quoins, story belt courses & vertical timber buttress piers on all 4 faces
  for (const [qx, qz] of [
    [EAST_X0, EAST_Z0],
    [EAST_X1 - 2, EAST_Z0],
    [EAST_X0, EAST_Z1 - 2],
    [EAST_X1 - 2, EAST_Z1 - 2],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 2, FLOOR2 - 1, qz + 2, stoneLt, 'ashlar');
    g.box(qx, FLOOR2, qz, qx + 2, EAVES, qz + 2, timberDark, 'timber');
  }
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(EAST_X0 - 1, by, EAST_Z0 - 1, EAST_X1 + 1, by + 1, EAST_Z0 + 1, timberDark, 'timber');
    g.box(EAST_X0 - 1, by, EAST_Z1 - 1, EAST_X1 + 1, by + 1, EAST_Z1 + 1, timberDark, 'timber');
    g.box(EAST_X0 - 1, by, EAST_Z0 - 1, EAST_X0 + 1, by + 1, EAST_Z1 + 1, timberDark, 'timber');
    g.box(EAST_X1 - 1, by, EAST_Z0 - 1, EAST_X1 + 1, by + 1, EAST_Z1 + 1, timberDark, 'timber');
  }
  for (const px of [98, 130]) {
    g.box(px, FLOOR1 + 1, EAST_Z1, px + 1, EAVES, EAST_Z1 + 1, timberDark, 'timber');
    g.box(px, FLOOR1 + 1, EAST_Z0 - 1, px + 1, EAVES, EAST_Z0, timberDark, 'timber');
  }
  for (const pz of [38, 60, 84]) {
    g.box(EAST_X1, FLOOR1 + 1, pz, EAST_X1 + 1, EAVES, pz + 1, timberDark, 'timber');
    g.box(EAST_X0 - 1, FLOOR1 + 1, pz, EAST_X0, EAVES, pz + 1, timberDark, 'timber');
  }

  // East Hall 1F flagstone floor & 2F solid oak floor deck (y = FLOOR2 - 1..FLOOR2)
  g.box(EAST_X0 + 3, FLOOR1, EAST_Z0 + 3, EAST_X1 - 3, FLOOR1, EAST_Z1 - 3, stoneDeep, 'ashlar');
  g.box(EAST_X0 + 3, FLOOR2 - 1, EAST_Z0 + 3, EAST_X1 - 3, FLOOR2, EAST_Z1 - 3, timberMid, 'timber');

  // Continuous 34-Step Walkable Oak Interior Staircase (1F y=4 -> 2F y=38, 0.10m smooth rise)
  // Cutout x=88..123 leaves a wide 1.8m uncut 2F top landing at x=124..141
  g.clearBox(88, FLOOR2 - 1, 20, 123, EAVES - 1, 35);
  for (let step = 0; step < 34; step += 1) {
    const sx = 90 + step;
    const sy = FLOOR1 + 1 + step; // step=0 -> y=5, step=33 -> y=38 (flush with FLOOR2)
    g.box(sx, FLOOR1 + 1, 21, sx, sy, 34, timberMid, 'timber');
    g.box(sx, sy, 21, sx, sy, 34, timberWarm, 'timber');
    g.box(sx, FLOOR1 + 1, 35, sx, sy + 2, 35, timberDark, 'timber');
  }
  // 2F stairwell guard balustrade seated on uncut FLOOR2 slab (Z = 36, x = 88..123)
  g.box(88, FLOOR2 + 1, 36, 123, FLOOR2 + 1, 36, timberDark, 'timber');
  g.box(88, FLOOR2 + 8, 36, 123, FLOOR2 + 8, 36, timberWarm, 'timber');
  for (let px = 88; px <= 122; px += 6) {
    g.box(px, FLOOR2 + 1, 36, px + 1, FLOOR2 + 8, 36, timberDark, 'timber');
  }

  // East Hall Solid Pitched Slate & Indigo-Amber Hybrid Roof (y = EAVES..EAVES + 22, zero slat gaps)
  const EAST_ROOF_H = 22;
  for (let ry = 0; ry <= EAST_ROOF_H; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.15);
    const rx0 = EAST_X0 - 3 + insetX;
    const rx1 = EAST_X1 + 3 - insetX;
    if (rx0 > rx1) break;
    const rMat = ry >= EAST_ROOF_H - 2
      ? slateRidge
      : (ry >= 7 && ry <= 14 ? (ry % 2 === 0 ? canvasIndigo : canvasAmber) : slateRoof);
    const rKind = (ry >= 7 && ry <= 14) ? 'silk' : 'tile';
    g.box(rx0, gy, EAST_Z0 - 3, rx1, gy, EAST_Z1 + 3, rMat, rKind);
    if (rx0 + 3 <= rx1 - 3 && ry < EAST_ROOF_H - 2) {
      g.box(rx0 + 3, gy, EAST_Z0, rx1 - 3, gy, EAST_Z0 + 2, plasterLt, 'plaster');
      g.box(rx0 + 3, gy, EAST_Z1 - 2, rx1 - 3, gy, EAST_Z1, plasterLt, 'plaster');
    }
  }
  g.box(EAST_MID_X - 2, EAVES + EAST_ROOF_H + 1, EAST_Z0 - 3, EAST_MID_X + 2, EAVES + EAST_ROOF_H + 2, EAST_Z1 + 3, copperVerd, 'metal');

  // East-Wall Stone Warming Stove & Continuous Hollow Vertical Chimney Flue (y = 0..FLUE_TOP)
  g.box(138, GRADE + 1, 62, 148, FLOOR1 + 18, 76, stoneDeep, 'ashlar');
  g.box(140, FLOOR1 + 19, 64, 148, FLUE_TOP, 74, stoneMid, 'ashlar');
  g.box(139, FLUE_TOP - 2, 63, 149, FLUE_TOP, 75, stoneLt, 'ashlar');
  for (const bandY of [FLOOR2 + 6, EAVES + 8, FLUE_TOP - 4]) {
    g.box(139, bandY, 63, 149, bandY + 1, 75, ironMat, 'metal');
  }
  // Firebox cavity + glowing hearth embers (4x3x4 >= 2x2x2, emissive_glow) + continuous hollow flue
  g.clearBox(137, FLOOR1 + 2, 66, 145, FLOOR1 + 12, 72);
  g.box(140, FLOOR1 + 2, 67, 143, FLOOR1 + 4, 70, PAL.emberGlow, 'emissive_glow');
  g.clearBox(142, FLOOR1 + 10, 67, 145, FLUE_TOP + 2, 71);

  // =========================================================================
  // 3. WEST WING - TWO-STORY BUNKHOUSE, GEAR SHELTER & NW SIGNAL WATCHTOWER
  // =========================================================================
  // 1F cut-stone walls (X: 16..56, Z: 22..106)
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z0, WEST_X1, FLOOR2 - 1, WEST_Z0 + 2, stoneMid, 'ashlar');
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z1 - 2, WEST_X1, FLOOR2 - 1, WEST_Z1, stoneMid, 'ashlar');
  g.box(WEST_X0, FLOOR1 + 1, WEST_Z0, WEST_X0 + 2, FLOOR2 - 1, WEST_Z1, stoneMid, 'ashlar');
  g.box(WEST_X1 - 2, FLOOR1 + 1, WEST_Z0, WEST_X1, FLOOR2 - 1, WEST_Z1, stoneMid, 'ashlar');

  // 2F half-timbered plaster walls (y = FLOOR2..EAVES)
  g.box(WEST_X0, FLOOR2, WEST_Z0, WEST_X1, EAVES, WEST_Z0 + 2, plasterWarm, 'plaster');
  g.box(WEST_X0, FLOOR2, WEST_Z1 - 2, WEST_X1, EAVES, WEST_Z1, plasterWarm, 'plaster');
  g.box(WEST_X0, FLOOR2, WEST_Z0, WEST_X0 + 2, EAVES, WEST_Z1, plasterWarm, 'plaster');
  g.box(WEST_X1 - 2, FLOOR2, WEST_Z0, WEST_X1, EAVES, WEST_Z1, plasterWarm, 'plaster');

  // Corner quoins, timber belt courses & vertical piers
  for (const [qx, qz] of [
    [WEST_X0, WEST_Z0],
    [WEST_X1 - 2, WEST_Z0],
    [WEST_X0, WEST_Z1 - 2],
    [WEST_X1 - 2, WEST_Z1 - 2],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 2, FLOOR2 - 1, qz + 2, stoneLt, 'ashlar');
    g.box(qx, FLOOR2, qz, qx + 2, EAVES, qz + 2, timberDark, 'timber');
  }
  for (const by of [FLOOR2 - 1, EAVES - 1]) {
    g.box(WEST_X0 - 1, by, WEST_Z0 - 1, WEST_X1 + 1, by + 1, WEST_Z0 + 1, timberDark, 'timber');
    g.box(WEST_X0 - 1, by, WEST_Z1 - 1, WEST_X1 + 1, by + 1, WEST_Z1 + 1, timberDark, 'timber');
    g.box(WEST_X0 - 1, by, WEST_Z0 - 1, WEST_X0 + 1, by + 1, WEST_Z1 + 1, timberDark, 'timber');
    g.box(WEST_X1 - 1, by, WEST_Z0 - 1, WEST_X1 + 1, by + 1, WEST_Z1 + 1, timberDark, 'timber');
  }
  for (const pz of [46, 70, 90]) {
    g.box(WEST_X0 - 1, FLOOR1 + 1, pz, WEST_X0, EAVES, pz + 1, timberDark, 'timber');
  }
  for (const px of [27, 45]) {
    g.box(px, FLOOR1 + 1, WEST_Z0 - 1, px + 1, EAVES, WEST_Z0, timberDark, 'timber');
  }

  // West Wing 1F floor & 2F solid oak floor deck
  g.box(WEST_X0 + 3, FLOOR1, WEST_Z0 + 3, WEST_X1 - 3, FLOOR1, WEST_Z1 - 3, stoneDeep, 'ashlar');
  g.box(WEST_X0 + 3, FLOOR2 - 1, WEST_Z0 + 3, WEST_X1 - 3, FLOOR2, WEST_Z1 - 3, timberMid, 'timber');

  // West Wing Solid Pitched Slate & Indigo Canvas Roof (y = EAVES..EAVES + 18)
  const WEST_ROOF_H = 18;
  for (let ry = 0; ry <= WEST_ROOF_H; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.05);
    const rx0 = WEST_X0 - 3 + insetX;
    const rx1 = WEST_X1 + 3 - insetX;
    if (rx0 > rx1) break;
    const rMat = ry >= WEST_ROOF_H - 2
      ? slateRidge
      : (ry >= 5 && ry <= 11 ? canvasIndigo : slateRoof);
    const rKind = (ry >= 5 && ry <= 11) ? 'silk' : 'tile';
    g.box(rx0, gy, WEST_Z0 - 2, rx1, gy, WEST_Z1 + 3, rMat, rKind);
    if (rx0 + 3 <= rx1 - 3 && ry < WEST_ROOF_H - 2) {
      g.box(rx0 + 3, gy, WEST_Z1 - 2, rx1 - 3, gy, WEST_Z1, plasterLt, 'plaster');
    }
  }
  g.box(WEST_MID_X - 1, EAVES + WEST_ROOF_H + 1, WEST_Z0 - 2, WEST_MID_X + 1, EAVES + WEST_ROOF_H + 2, WEST_Z1 + 3, copperVerd, 'metal');

  // NW Corner Timber-and-Stone Signal Watchtower (X: 16..42, Z: 22..48, y = EAVES..TOWER_CAP_Y)
  g.box(16, EAVES, 22, 42, EAVES + 16, 48, stoneMid, 'ashlar');
  g.clearBox(19, EAVES + 1, 25, 39, EAVES + 15, 45);
  // Open 4-sided lookout beacon arches
  g.clearBox(24, EAVES + 4, 21, 34, EAVES + 14, 49);
  g.clearBox(15, EAVES + 4, 30, 43, EAVES + 14, 40);
  // Heavy corner watchtower posts & timber cornice
  for (const [tx, tz] of [[16, 22], [39, 22], [16, 45], [39, 45]]) {
    g.box(tx, EAVES, tz, tx + 3, EAVES + 17, tz + 3, timberDark, 'timber');
  }
  g.box(15, EAVES + 17, 21, 43, EAVES + 18, 49, timberDark, 'timber');
  // Central Watchtower Amber Beacon Lantern (4x4x4 emissive_glow core)
  g.box(27, EAVES + 1, 33, 31, EAVES + 4, 37, stoneLt, 'ashlar');
  g.box(27, EAVES + 5, 33, 31, EAVES + 9, 37, PAL.amberGlow, 'emissive_glow');
  g.box(26, EAVES + 10, 32, 32, EAVES + 11, 38, ironMat, 'metal');
  // Solid 4-slope pyramidal slate & verdigris-copper cap (y = 89..102)
  for (let ty = 0; ty <= 13; ty += 1) {
    const gy = EAVES + 19 + ty;
    const rx0 = 15 + ty;
    const rx1 = 43 - ty;
    const rz0 = 21 + ty;
    const rz1 = 49 - ty;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, gy, rz0, rx1, gy, rz1, ty >= 10 ? copperVerd : slateRoof, ty >= 10 ? 'metal' : 'tile');
  }

  // =========================================================================
  // 4. COVERED 2F TIMBER SKYBRIDGE & COURTYARD CURTAIN WALL
  // =========================================================================
  // 2F Skybridge deck (X: 56..84, Z: 46..68, y = FLOOR2 - 1..FLOOR2) + diagonal knee braces
  g.box(WEST_X1, FLOOR2 - 1, BRIDGE_Z0, EAST_X0, FLOOR2, BRIDGE_Z1, timberMid, 'timber');
  g.box(WEST_X1, FLOOR2 - 3, BRIDGE_Z0, EAST_X0, FLOOR2 - 2, BRIDGE_Z0 + 2, timberDark, 'timber');
  g.box(WEST_X1, FLOOR2 - 3, BRIDGE_Z1 - 2, EAST_X0, FLOOR2 - 2, BRIDGE_Z1, timberDark, 'timber');
  // Skybridge side walls (y = FLOOR2 + 1..EAVES - 4)
  g.box(WEST_X1, FLOOR2 + 1, BRIDGE_Z0, EAST_X0, EAVES - 4, BRIDGE_Z0 + 1, plasterWarm, 'plaster');
  g.box(WEST_X1, FLOOR2 + 1, BRIDGE_Z1 - 1, EAST_X0, EAVES - 4, BRIDGE_Z1, plasterWarm, 'plaster');
  // Open skybridge passage doorways through West & East wing walls (Z: 49..65, y: FLOOR2+1..EAVES-6)
  g.clearBox(WEST_X1 - 4, FLOOR2 + 1, BRIDGE_Z0 + 3, EAST_X0 + 4, EAVES - 6, BRIDGE_Z1 - 3);
  // Solid pitched slate roof over skybridge (y = EAVES - 4..EAVES + 6)
  for (let ry = 0; ry <= 10; ry += 1) {
    const gy = EAVES - 4 + ry;
    const rz0 = BRIDGE_Z0 - 2 + ry;
    const rz1 = BRIDGE_Z1 + 2 - ry;
    if (rz0 > rz1) break;
    g.box(WEST_X1 - 1, gy, rz0, EAST_X0 + 1, gy, rz1, ry >= 8 ? copperVerd : slateRoof, ry >= 8 ? 'metal' : 'tile');
  }

  // Rear North stone curtain wall closing courtyard rear with arched tunnel vent
  g.box(WEST_X1, FLOOR1 + 1, 22, EAST_X0, FLOOR1 + 24, 24, stoneMid, 'ashlar');
  g.box(WEST_X1, FLOOR1 + 25, 21, EAST_X0, FLOOR1 + 26, 25, stoneLt, 'ashlar');
  g.clearBox(64, FLOOR1 + 1, 21, 76, FLOOR1 + 18, 26);

  // =========================================================================
  // 5. CENTRAL CAMPFIRE HEARTH, SW WHARF CARGO CRANE & INTERIOR FURNISHINGS
  // =========================================================================
  // Stone-ringed courtyard campfire & iron broth cauldron (X: 66..74, Z: 84..92)
  g.box(COURT_CX - 5, FLOOR1 + 1, FIRE_CZ - 5, COURT_CX + 5, FLOOR1 + 3, FIRE_CZ + 5, stoneLt, 'ashlar');
  g.clearBox(COURT_CX - 3, FLOOR1 + 2, FIRE_CZ - 3, COURT_CX + 3, FLOOR1 + 5, FIRE_CZ + 3);
  // Glowing campfire ember core (4x3x4 >= 2x2x2, emissive_glow)
  g.box(COURT_CX - 2, FLOOR1 + 2, FIRE_CZ - 2, COURT_CX + 1, FLOOR1 + 4, FIRE_CZ + 1, PAL.emberGlow, 'emissive_glow');
  // Forged-iron cooking tripod & broth cauldron above campfire
  g.box(COURT_CX - 4, FLOOR1 + 3, FIRE_CZ, COURT_CX - 4, FLOOR1 + 11, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX + 4, FLOOR1 + 3, FIRE_CZ, COURT_CX + 4, FLOOR1 + 11, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX - 4, FLOOR1 + 11, FIRE_CZ, COURT_CX + 4, FLOOR1 + 12, FIRE_CZ, ironMat, 'metal');
  g.box(COURT_CX - 2, FLOOR1 + 7, FIRE_CZ - 2, COURT_CX + 2, FLOOR1 + 10, FIRE_CZ + 2, ironMat, 'metal');
  // Timber log benches flanking campfire
  g.box(59, FLOOR1 + 1, FIRE_CZ - 6, 62, FLOOR1 + 4, FIRE_CZ + 6, timberWarm, 'timber');
  g.box(78, FLOOR1 + 1, FIRE_CZ - 6, 81, FLOOR1 + 4, FIRE_CZ + 6, timberWarm, 'timber');

  // SW Wharf Timber Cargo Crane Post & Cantilevered Jib (overlooks river canal at PULLEY_GX, PULLEY_GZ)
  g.box(48, FLOOR1 + 1, 108, 52, FLOOR1 + 40, 111, timberDark, 'timber');
  g.box(49, FLOOR1 + 37, 108, 51, FLOOR1 + 39, 120, timberDark, 'timber');
  for (let d = 0; d < 8; d += 1) {
    g.box(49, FLOOR1 + 29 + d, 111 + d, 51, FLOOR1 + 31 + d, 112 + d, timberMid, 'timber');
  }
  // Stacked expedition supply crates on SW wharf
  g.box(20, FLOOR1 + 1, 108, 30, FLOOR1 + 9, 115, crateMat, 'timber');
  g.box(22, FLOOR1 + 10, 109, 28, FLOOR1 + 15, 114, timberWarm, 'timber');
  g.box(130, FLOOR1 + 1, 108, 142, FLOOR1 + 8, 115, crateMat, 'timber');
  g.box(130, FLOOR1 + 4, 108, 142, FLOOR1 + 5, 115, ironMat, 'metal');

  // East Hall 1F: Magic-Stone Weighing & Lantern Barter Counter + Delver Ledger Map Table
  g.box(116, FLOOR1 + 1, 48, 136, FLOOR1 + 9, 57, timberDark, 'timber');
  g.box(115, FLOOR1 + 10, 47, 137, FLOOR1 + 10, 58, timberWarm, 'timber');
  g.box(120, FLOOR1 + 11, 51, 124, FLOOR1 + 13, 54, steelMat, 'metal');
  g.box(92, FLOOR1 + 1, 66, 108, FLOOR1 + 8, 78, timberMid, 'timber');
  g.box(94, FLOOR1 + 9, 68, 106, FLOOR1 + 9, 76, parchmentMat, 'plaster');

  // East Hall 2F: Captain's Archive Desk & Gear Chest
  g.box(118, FLOOR2 + 1, 84, 136, FLOOR2 + 8, 96, timberMid, 'timber');
  g.box(121, FLOOR2 + 9, 87, 133, FLOOR2 + 9, 93, parchmentMat, 'plaster');

  // West Bunkhouse 1F: Delver Rest Bunks & Pickaxe Gear Rack
  for (const bz of [32, 52]) {
    g.box(20, FLOOR1 + 1, bz, 36, FLOOR1 + 5, bz + 10, timberMid, 'timber');
    g.box(21, FLOOR1 + 6, bz + 1, 35, FLOOR1 + 6, bz + 9, bunkClothMat, 'silk');
  }
  g.box(20, FLOOR1 + 1, 74, 25, FLOOR1 + 18, 96, timberDark, 'timber');

  // =========================================================================
  // 6. IRON-BARRED WINDOWS (glassPanes strictly in windows, ZERO in doors)
  // =========================================================================
  // East Hall South (flanking main portal) & North windows (1F + 2F)
  for (const wx of [95, 133]) {
    carveBarredWindowZ(g, wx, FLOOR1 + 11, FLOOR1 + 24, EAST_Z1 - 1, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR2 + 9, FLOOR2 + 22, EAST_Z1 - 1, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR1 + 11, FLOOR1 + 24, EAST_Z0 + 1, -1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowZ(g, wx, FLOOR2 + 9, FLOOR2 + 22, EAST_Z0 + 1, -1, stoneLt, timberDark, ironMat, paneRecords);
  }
  // East Hall East wall windows (flanking stove chimney)
  for (const wz of [44, 92]) {
    carveBarredWindowX(g, EAST_X1 - 1, FLOOR1 + 11, FLOOR1 + 24, wz, 1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowX(g, EAST_X1 - 1, FLOOR2 + 9, FLOOR2 + 22, wz, 1, stoneLt, timberDark, ironMat, paneRecords);
  }
  // West Bunkhouse West wall windows & South 2F window
  for (const wz of [38, 64, 90]) {
    carveBarredWindowX(g, WEST_X0 + 1, FLOOR1 + 11, FLOOR1 + 24, wz, -1, stoneLt, timberDark, ironMat, paneRecords);
    carveBarredWindowX(g, WEST_X0 + 1, FLOOR2 + 9, FLOOR2 + 22, wz, -1, stoneLt, timberDark, ironMat, paneRecords);
  }
  carveBarredWindowZ(g, WEST_MID_X, FLOOR2 + 9, FLOOR2 + 22, WEST_Z1 - 1, 1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, WEST_MID_X, FLOOR1 + 11, FLOOR1 + 24, WEST_Z0 + 1, -1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, WEST_MID_X, FLOOR2 + 9, FLOOR2 + 22, WEST_Z0 + 1, -1, stoneLt, timberDark, ironMat, paneRecords);
  // Covered Skybridge South & North viewing windows
  carveBarredWindowZ(g, COURT_CX, FLOOR2 + 9, FLOOR2 + 20, BRIDGE_Z1, 1, stoneLt, timberDark, ironMat, paneRecords);
  carveBarredWindowZ(g, COURT_CX, FLOOR2 + 9, FLOOR2 + 20, BRIDGE_Z0, -1, stoneLt, timberDark, ironMat, paneRecords);

  // =========================================================================
  // 7. NOCTURNAL AMBER WALL LANTERNS (emissive_glow >= 2x2x2)
  // =========================================================================
  buildWallLantern(g, 99, FLOOR1 + 20, EAST_Z1 + 2, 0, -2, ironMat);
  buildWallLantern(g, 129, FLOOR1 + 20, EAST_Z1 + 2, 0, -2, ironMat);
  buildWallLantern(g, 24, FLOOR1 + 20, WEST_Z1 + 2, 0, -2, ironMat);
  buildWallLantern(g, 48, FLOOR1 + 20, WEST_Z1 + 2, 0, -2, ironMat);
  buildWallLantern(g, 102, FLOOR1 + 20, EAST_Z0 - 2, 0, 2, ironMat);
  buildWallLantern(g, 126, FLOOR1 + 20, EAST_Z0 - 2, 0, 2, ironMat);
  buildWallLantern(g, EAST_X1 - 4, FLOOR1 + 22, 54, 2, 0, ironMat);
  buildWallLantern(g, EAST_X1 - 4, FLOOR2 + 20, 54, 2, 0, ironMat);
  buildWallLantern(g, WEST_X0 + 4, FLOOR1 + 22, 78, -2, 0, ironMat);

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // East Hall Primary South Main Portal (2.4m wide x 2.8m tall, +Z)
  g.box(EAST_MID_X - 14, FLOOR1 + 1, EAST_Z1, EAST_MID_X - 13, FLOOR1 + 29, EAST_Z1 + 2, stoneLt, 'ashlar');
  g.box(EAST_MID_X + 13, FLOOR1 + 1, EAST_Z1, EAST_MID_X + 14, FLOOR1 + 29, EAST_Z1 + 2, stoneLt, 'ashlar');
  g.box(EAST_MID_X - 14, FLOOR1 + 29, EAST_Z1, EAST_MID_X + 14, FLOOR1 + 31, EAST_Z1 + 2, timberDark, 'timber');
  g.clearBox(EAST_MID_X - 12, FLOOR1 + 1, EAST_Z1 - 4, EAST_MID_X + 12, FLOOR1 + 28, EAST_Z1 + 4);

  // East Hall Rear North Tunnel Portal (2.0m wide x 2.6m tall, -Z)
  g.clearBox(EAST_MID_X - 10, FLOOR1 + 1, EAST_Z0 - 4, EAST_MID_X + 10, FLOOR1 + 26, EAST_Z0 + 4);

  // East Hall West Courtyard Passage Arch (2.0m wide x 2.6m tall)
  g.clearBox(EAST_X0 - 3, FLOOR1 + 1, 74, EAST_X0 + 4, FLOOR1 + 26, 94);

  // West Bunkhouse South Wharf Portal (2.0m wide x 2.6m tall, +Z)
  g.clearBox(WEST_MID_X - 10, FLOOR1 + 1, WEST_Z1 - 4, WEST_MID_X + 10, FLOOR1 + 26, WEST_Z1 + 4);

  // West Bunkhouse East Courtyard Passage Arch (2.0m wide x 2.6m tall)
  g.clearBox(WEST_X1 - 4, FLOOR1 + 1, 74, WEST_X1 + 3, FLOOR1 + 26, 94);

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

export function build(id = entryId, ctx = {}) {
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
      position: Object.freeze([lx(EAST_MID_X), ly(FLOOR1 + 29), lz(EAST_Z1 + 2.5)]),
      size: Object.freeze([2.6, 0.55]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(95), ly(FLOOR2 - 2), lz(EAST_Z1 + 2)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasAmber,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(133), ly(FLOOR2 - 2), lz(EAST_Z1 + 2)]),
      size: Object.freeze([1.2, 1.5]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasAmber,
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([lx(WEST_MID_X), ly(FLOOR1 + 28), lz(WEST_Z1 + 2.5)]),
      size: Object.freeze([2.2, 0.55]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerWine,
      amplitude: 0.08,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([lx(COURT_CX), ly(FLOOR2 - 2), lz(BRIDGE_Z1 + 1.5)]),
      size: Object.freeze([2.0, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.10,
      phase: 2.7,
    }),
    Object.freeze({
      position: Object.freeze([lx(WEST_X0 - 1.5), ly(FLOOR2 - 2), lz(64)]),
      size: Object.freeze([1.3, 1.8]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.canvasIndigo,
      amplitude: 0.09,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(EAST_X1 + 1.5), ly(FLOOR2 - 2), lz(44)]),
      size: Object.freeze([1.3, 1.8]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.bannerWine,
      amplitude: 0.09,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([lx(EAST_MID_X), ly(FLOOR1 + 28), lz(EAST_Z0 - 2.2)]),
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
    waterLayout,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const pulleyWorldPos = [lx(PULLEY_GX + 0.5), ly(PULLEY_GY), lz(PULLEY_GZ + 0.5)];
  const pulleyPivot = [lx(PULLEY_GX + 0.5), ly(PULLEY_GY + 12), lz(PULLEY_GZ + 0.5)];
  attachKineticChild(handle, PULLEY_NODE, pulleyGrid, pulleyWorldPos, pulleyPivot, effectiveCtx.lodLevel);

  const vaneWorldPos = [lx(VANE_GX + 0.5), ly(VANE_GY), lz(VANE_GZ + 0.5)];
  const vanePivot = [lx(VANE_GX + 0.5), ly(VANE_GY), lz(VANE_GZ + 0.5)];
  attachKineticChild(handle, VANE_NODE, vaneGrid, vaneWorldPos, vanePivot, effectiveCtx.lodLevel);

  return handle;
}

export default build;
