/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_autumn_pumpkin_arcade.js
 * Unified Variant B (VS = 0.0625m) Precision-Sculpted Seasonal Festival Module:
 * `c8_fest_autumn_pumpkin_arcade` - 秋收南瓜拱廊集市棚
 * (Carved Pumpkin Lantern Pergola Arcade).
 *
 * In-place 6.25cm upgrade preserving 100% of original silhouette, 2-story layout,
 * East continuous staircase connectivity, hollow South/North pergola portals,
 * spiced-cider hearth hollow flue, dry-carved stone washing trough, 2 movable
 * kinetic submeshes (`pumpkin_arch_lantern`, `harvest_cupola_vane`), 6 `glassPanes`,
 * 6 `clothParts`, and all top-level static exports.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_fest_autumn_pumpkin_arcade';

const VS = 0.0625; // 62.5mm unified Variant B precision craft
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(132); // 211 (13.1875m)
const GRID_H = sc(112); // 179 (11.1875m)
const GRID_D = sc(120); // 192 (12.0000m)

const GRADE = 0; // 0.00m Floor 1 harvest sandstone promenade
const FLOOR2 = sc(32); // 51 (3.1875m) Floor 2 autumn lantern viewing gallery
const EAVES = sc(64); // 102 (6.3750m) vine-draped pergola eaves plate
const RIDGE = sc(90); // 144 (9.0000m) autumn-shingle gable ridge
const CHIM_TOP = sc(104); // 166 (10.3750m) Northwest spiced-cider hearth chimney cap

const MID = sc(66); // 106 X centerline
const MID_Z = sc(60); // 96 Z centerline

// Main Harvest Arcade Bounds
const AC_X0 = sc(18); // 29
const AC_X1 = sc(114); // 182
const AC_Z0 = sc(22); // 35
const AC_Z1 = sc(98); // 157

// South & North Central Pergola Arch Portals
const DOOR_W = sc(24); // 38 (2.375m clear width)
const DOOR_H = sc(28); // 45 (2.8125m clear height)

// East Interior Oak Staircase (1F 0.0m -> 2F 3.1875m, 51 continuous steps)
const STAIR_X0 = sc(94); // 150
const STAIR_X1 = sc(109); // 174 (1.5625m clear width)
const STAIR_Z_START = sc(84); // 134 -> 51 steps to z = 84
const STAIR_Z_END = STAIR_Z_START - FLOOR2 + 1; // 84

// Northwest Spiced-Cider & Roasted-Chestnut Hearth + Hollow-Flue Chimney
const CHIM_X0 = sc(20); // 32
const CHIM_X1 = sc(30); // 48
const CHIM_Z0 = sc(24); // 38
const CHIM_Z1 = sc(34); // 54
const FLUE_X0 = sc(23); // 37
const FLUE_X1 = sc(27); // 43
const FLUE_Z0 = sc(27); // 43
const FLUE_Z1 = sc(31); // 50

// East Dry-Carved Stone Produce-Washing Trough (Zero baked water voxels)
const TROUGH_X0 = sc(116); // 186
const TROUGH_X1 = sc(124); // 198
const TROUGH_Z0 = sc(64); // 102
const TROUGH_Z1 = sc(80); // 128
const TROUGH_FLOOR_Y = sc(2); // 3
const TROUGH_RIM_Y = sc(7); // 11

// Movable child submesh keys
const PUMPKIN_LANTERN_KEY = 'pumpkin_arch_lantern';
const CUPOLA_VANE_KEY = 'harvest_cupola_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'east_harvest_produce_washing_trough',
  kind: 'stone_washing_trough',
  dryCarved: true,
  floorY: toLocalY(TROUGH_FLOOR_Y),
  rimY: toLocalY(TROUGH_RIM_Y),
  waterLevelY: toLocalY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toLocalX(TROUGH_X0 + 2),
    maxX: toLocalX(TROUGH_X1 - 2),
    minY: toLocalY(TROUGH_FLOOR_Y),
    maxY: toLocalY(TROUGH_RIM_Y),
    minZ: toLocalZ(TROUGH_Z0 + 2),
    maxZ: toLocalZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toLocalX(TROUGH_X0 + 2),
    y: toLocalY(TROUGH_RIM_Y + 3),
    z: toLocalZ(sc(72)),
    source: 'oak_barrel_gravity_spout',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 2),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(sc(72)),
    target: 'sandstone_cobble_drain',
  }),
});

const CIDER_HEARTH_SPEC = Object.freeze({
  id: 'cider_and_chestnut_roasting_hearth',
  roomId: 'harvest_lantern_promenade',
  kind: 'festival_cider_roasting_hearth',
  firebox: Object.freeze({
    x: toLocalX(sc(25)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(30)),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(2),
    maxY: toLocalY(sc(13)),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(sc(8)),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '秋收南瓜拱廊集市棚',
  nameEn: 'Carved Pumpkin Lantern Pergola Arcade',
  buildingRole: 'festival_lantern_arcade',
  season: 'autumn',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.2, 3.2]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 9.6, depth: 7.6 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    sandstoneDark: 0x8b7256,
    sandstoneMid: 0xb09370,
    oakDark: 0x4b3220,
    oakPlank: 0x7a5436,
    plasterCream: 0xe0d2b8,
    shingleRust: 0x6e3a28,
    shingleDark: 0x522a1e,
    pumpkinOrange: 0xe87b22,
    pumpkinDeep: 0xc95a14,
    mapleCrimson: 0xb83824,
    oakGold: 0xdba02e,
    wheatStraw: 0xd6b05c,
    forgedIron: 0x30333a,
    bannerCrimson: 0x9c2c28,
    bannerMarigold: 0xd98a24,
    bannerCream: 0xe8dcc2,
    pumpkinGlow: 0xffa438,
    emberGlow: 0xff6e24,
  }),
});

export const facadePlan = Object.freeze({
  style: 'autumn_harvest_oak_pergola_pumpkin_lantern_arcade',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'deep_oak_pergola_colonnade_with_swaying_pumpkin_arch_lantern',
        'stacked_golden_orange_pumpkins_and_glowing_jack_o_lanterns',
        'crimson_maple_and_golden_oak_leaf_garlands',
        'crimson_and_marigold_harvest_festival_pennants',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_harvest_promenade_arch_portal_and_pumpkin_clusters',
        'northwest_spiced_cider_hearth_chimney_with_hollow_flue',
        '2f_lantern_gallery_windows_and_festive_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'covered_harvest_produce_market_stalls_and_wheat_sheaves',
        'autumn_vine_draped_pergola_eaves',
        'marigold_festival_awning_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'dry_carved_stone_produce_washing_trough_and_cider_barrels',
        '2f_viewing_gallery_window_and_cream_harvest_banner',
        'pitched_autumn_shingle_gable_and_cupola_vane',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'autumn_pumpkin_arcade',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([3.2, 3.2]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([CIDER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: AC_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: AC_X0,
    b: AC_X1,
    c: AC_Z0,
    d: AC_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 3.0,
        rooms: Object.freeze(['harvest_lantern_promenade']),
      }),
      Object.freeze({
        level: 1,
        elevationM: toLocalY(FLOOR2),
        clearHeightM: 3.0,
        rooms: Object.freeze(['autumn_lantern_gallery']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(MID),
      floorY: 0,
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
    }),
    rearDoor: Object.freeze({
      face: 'north',
      centerX: toLocalX(MID),
      floorY: 0,
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(STAIR_Z_END),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: toLocalY(FLOOR2),
      clearWidthM: +((STAIR_X1 - STAIR_X0 + 1) * VS).toFixed(4),
      headroomM: 2.8,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harvest_lantern_promenade',
      name: '一层南瓜灯笼秋收步廊与集市木摊',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(AC_X0 + 5),
        maxX: toLocalX(AC_X1 - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(AC_Z0 + 5),
        maxZ: toLocalZ(AC_Z1 - 5),
      }),
      features: Object.freeze([
        'harvest_produce_oak_market_stalls',
        'cider_and_chestnut_roasting_hearth_with_hollow_flue',
        'glowing_carved_pumpkin_lantern_clusters',
        'east_oak_staircase_to_2f_gallery',
      ]),
    }),
    Object.freeze({
      id: 'autumn_lantern_gallery',
      name: '二层秋藤观灯回廊与彩旗过桥',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(AC_X0 + 5),
        maxX: toLocalX(AC_X1 - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(AC_Z0 + 5),
        maxZ: toLocalZ(AC_Z1 - 5),
      }),
      features: Object.freeze([
        'festival_cider_tasting_balcony_tables',
        'hanging_pumpkin_garland_rafters',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PUMPKIN_LANTERN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(sc(31)), toLocalZ(AC_Z1 + sc(3))]),
    speed: 1.1,
    amplitude: 0.14,
    phase: 0.2,
    description: '南拱廊主入口悬吊雕花暖光南瓜灯',
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(sc(103)), toLocalZ(MID_Z)]),
    speed: 0.55,
    amplitude: 0.65,
    phase: 0.9,
    description: '屋脊庆典采光亭麦穗风向标',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'seasonal_autumn_festival_arcade',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_pumpkin_arch',
      label: '南向秋收南瓜拱廊主通道',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.3, z: toLocalZ(AC_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 - sc(8)) }) }),
    }),
    Object.freeze({
      id: 'sock_harvest_market_stall',
      label: '一层丰收南瓜与果酒木摊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: 0, z: toLocalZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: 1.0, z: toLocalZ(sc(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: 0, z: toLocalZ(sc(64)) }) }),
    }),
    Object.freeze({
      id: 'sock_cider_roasting_hearth',
      label: '西北角香料热果酒与烤栗石灶',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: 0, z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(28)), y: 0.9, z: toLocalZ(sc(34)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: 0, z: toLocalZ(sc(40)) }) }),
    }),
    Object.freeze({
      id: 'sock_pumpkin_lantern_control',
      label: '南拱门雕花南瓜灯悬钩',
      part: PUMPKIN_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(sc(26)), z: toLocalZ(AC_Z1 + sc(3)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + sc(9)) }) }),
    }),
    Object.freeze({
      id: 'sock_cupola_vane_control',
      label: '庆典屋脊风向标拉绳',
      part: CUPOLA_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + sc(6)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(sc(103)), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + sc(8)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pumpkin_arcade_south',
      kind: 'door',
      socket: 'sock_south_pumpkin_arch',
      at: Object.freeze([toLocalX(MID), 1.3, toLocalZ(AC_Z1)]),
    }),
    Object.freeze({
      id: 'counter_harvest_produce_stall',
      kind: 'counter',
      socket: 'sock_harvest_market_stall',
      at: Object.freeze([toLocalX(sc(38)), 1.0, toLocalZ(sc(64))]),
    }),
    Object.freeze({
      id: 'station_spiced_cider_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cider_roasting_hearth',
      at: Object.freeze([toLocalX(sc(28)), 0.9, toLocalZ(sc(34))]),
    }),
    Object.freeze({
      id: 'control_pumpkin_arch_lantern',
      kind: 'control',
      node: PUMPKIN_LANTERN_KEY,
      socket: 'sock_pumpkin_lantern_control',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(26)), toLocalZ(AC_Z1 + sc(3))]),
    }),
    Object.freeze({
      id: 'control_harvest_cupola_vane',
      kind: 'control',
      node: CUPOLA_VANE_KEY,
      socket: 'sock_cupola_vane_control',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(103)), toLocalZ(MID_Z)]),
    }),
  ]),
});

function q2Weather(baseFn, dampH = 22) {
  return (x, y, z) => {
    const hex = typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn;
    const by = y >> 2;
    const damp = y < dampH ? -0.07 * (1 - (by * 4) / dampH) : 0;
    const drift = (((((x >> 3) * 3 + by * 5 + (z >> 3) * 7) % 5) - 2) * 0.012);
    return shadeColorHex(hex, 1 + damp + drift);
  };
}

function addPumpkinCluster(g, px, py, pz, pumpFn, pumpDkFn, glowFn, stemFn) {
  // Grounded carved glowing pumpkin + smaller companion pumpkin (6.25cm ribbed proportions)
  g.box(px - 3, py, pz - 3, px + 3, py + 6, pz + 3, pumpFn, 'plaster');
  g.box(px - 2, py + 1, pz - 2, px + 2, py + 5, pz + 3, glowFn, 'emissive');
  g.box(px, py + 7, pz, px + 1, py + 9, pz + 1, stemFn, 'timber');
  g.box(px + 3, py, pz - 2, px + 8, py + 5, pz + 3, pumpDkFn, 'plaster');
  g.box(px + 5, py + 6, pz, px + 6, py + 7, pz + 1, stemFn, 'timber');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Weathered surface painters (kind first!)
  const sandDark = q2Weather(paint('ashlar', P.sandstoneDark, { grain: 0.06, mortar: 0.05 }), 26);
  const sandMid = q2Weather(paint('ashlar', P.sandstoneMid, { grain: 0.06, mortar: 0.05 }), 22);
  const oakDark = q2Weather(paint('timber', P.oakDark, { grain: 0.06 }), 20);
  const oakPlank = q2Weather(paint('timber', P.oakPlank, { grain: 0.06 }), 18);
  const plaster = q2Weather(paint('plaster', P.plasterCream, { grain: 0.03 }), 20);
  const pumpOrg = q2Weather(paint('plaster', P.pumpkinOrange, { grain: 0.05 }), 10);
  const pumpDk = q2Weather(paint('plaster', P.pumpkinDeep, { grain: 0.05 }), 10);
  const maple = q2Weather(paint('plaster', P.mapleCrimson, { grain: 0.08 }), 10);
  const oakGold = q2Weather(paint('plaster', P.oakGold, { grain: 0.08 }), 10);
  const straw = q2Weather(paint('thatch', P.wheatStraw, { grain: 0.07 }), 12);
  const iron = q2Weather(paint('metal', P.forgedIron, { grain: 0.04 }), 14);
  const shingleRustFn = q2Weather(paint('tile', P.shingleRust, { grain: 0.06 }), 12);
  const shingleDarkFn = q2Weather(paint('tile', P.shingleDark, { grain: 0.06 }), 12);
  const pumpkinGlow = (x, y, z) => shadeColorHex(P.pumpkinGlow, 1 + (((x + y + z) % 3) - 1) * 0.03);
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, 1 + (((x + y + z) % 3) - 1) * 0.04);

  const autumnShingle = (x, y, z) => (
    ((Math.floor((x + z) / 10) + Math.floor(y / 3)) & 1) === 0
      ? shingleRustFn(x, y, z)
      : shingleDarkFn(x, y, z)
  );
  const autumnGarland = (x, y, z) => (
    (((x >> 1) + (y >> 1) + (z >> 1)) & 1) === 0
      ? maple(x, y, z)
      : oakGold(x, y, z)
  );

  // =========================================================================
  // 1. WARM SANDSTONE HARVEST PROMENADE SLAB (y = 0..1, flush bufMinY === 0)
  // =========================================================================
  g.box(AC_X0 - 6, GRADE, AC_Z0 - 6, AC_X1 + 19, GRADE, AC_Z1 + 13, sandMid, 'ashlar');
  g.box(AC_X0 - 6, GRADE, AC_Z0 - 6, AC_X1 + 19, GRADE, AC_Z0 - 3, sandDark, 'ashlar');
  g.box(AC_X0 - 6, GRADE, AC_Z1 + 10, AC_X1 + 19, GRADE, AC_Z1 + 13, sandDark, 'ashlar');

  // =========================================================================
  // 2. DEEP OAK PERGOLA COLONNADE (1F) & WARM PLASTER 2F VIEWING GALLERY
  // =========================================================================
  const wallT = 5;
  g.box(AC_X0, 1, AC_Z0, AC_X1, sc(8), AC_Z1, sandDark, 'ashlar');
  g.box(AC_X0, sc(8) + 1, AC_Z0, AC_X1, FLOOR2, AC_Z1, oakDark, 'timber');
  g.box(AC_X0, FLOOR2 + 1, AC_Z0, AC_X1, EAVES, AC_Z1, plaster, 'plaster');
  g.clearBox(AC_X0 + wallT, 1, AC_Z0 + wallT, AC_X1 - wallT, EAVES - 2, AC_Z1 - wallT);

  // Stepped sandstone plinth water-table & 6.25cm corner quoins
  g.box(AC_X0 - 1, 1, AC_Z0 - 1, AC_X1 + 1, 5, AC_Z1 + 1, sandDark, 'ashlar');
  g.clearBox(AC_X0 + 1, 1, AC_Z0 + 1, AC_X1 - 1, 5, AC_Z1 - 1);
  g.box(AC_X0 - 1, sc(8), AC_Z0 - 1, AC_X1 + 1, sc(8) + 1, AC_Z1 + 1, sandMid, 'ashlar');
  g.clearBox(AC_X0 + 1, sc(8), AC_Z0 + 1, AC_X1 - 1, sc(8) + 1, AC_Z1 - 1);

  // Heavy deep-oak corner & arcade pilasters + ArchitecturalRelief steppedPiers
  for (const px of [AC_X0, sc(44), sc(88), AC_X1 - 3]) {
    g.box(px, 1, AC_Z1 - 3, px + 3, EAVES, AC_Z1, oakDark, 'timber');
    g.box(px, 1, AC_Z0, px + 3, EAVES, AC_Z0 + 3, oakDark, 'timber');
  }
  const southFrame = wallFrame(g, 'front', AC_Z1);
  const northFrame = wallFrame(g, 'rear', AC_Z0);
  const westFrame = wallFrame(g, 'left', AC_X0);
  const eastFrame = wallFrame(g, 'right', AC_X1);

  for (const cx of [AC_X0 + 2, sc(44) + 1, sc(88) + 1, AC_X1 - 2]) {
    steppedPier(southFrame, { center: cx, base: 1, spring: EAVES - 3, half: 3, stone: oakDark, trim: sandMid });
    steppedPier(northFrame, { center: cx, base: 1, spring: EAVES - 3, half: 3, stone: oakDark, trim: sandMid });
  }
  for (const cz of [AC_Z0 + 2, MID_Z - sc(18), MID_Z + sc(18), AC_Z1 - 2]) {
    steppedPier(westFrame, { center: cz, base: 1, spring: EAVES - 3, half: 3, stone: oakDark, trim: sandMid });
    steppedPier(eastFrame, { center: cz, base: 1, spring: EAVES - 3, half: 3, stone: oakDark, trim: sandMid });
  }

  // Open side arcade bays on South facade (flanking central portals) with relieving arches
  g.clearBox(sc(24), sc(9), AC_Z1 - 5, sc(42), sc(26), AC_Z1 + 4);
  g.clearBox(sc(90), sc(9), AC_Z1 - 5, sc(108), sc(26), AC_Z1 + 4);
  archRing(southFrame, { center: sc(33), spring: sc(22), radius: sc(9), thickness: 3, depth: 3, stone: oakDark, joint: sandMid, key: oakGold });
  archRing(southFrame, { center: sc(99), spring: sc(22), radius: sc(9), thickness: 3, depth: 3, stone: oakDark, joint: sandMid, key: oakGold });

  // Autumn crimson-maple & golden-oak leaf garlands + timber belt cornice at FLOOR2
  g.box(AC_X0 - 2, FLOOR2 - 2, AC_Z1, AC_X1 + 2, FLOOR2 + 2, AC_Z1 + 3, autumnGarland, 'plaster');
  g.box(AC_X0 - 2, FLOOR2 - 2, AC_Z0 - 3, AC_X1 + 2, FLOOR2 + 2, AC_Z0, autumnGarland, 'plaster');
  g.box(AC_X0 - 3, FLOOR2 - 2, AC_Z0, AC_X0, FLOOR2 + 2, AC_Z1, autumnGarland, 'plaster');
  g.box(AC_X1, FLOOR2 - 2, AC_Z0, AC_X1 + 3, FLOOR2 + 2, AC_Z1, autumnGarland, 'plaster');

  // 2F half-timber horizontal braces & forged-iron tie plates
  g.box(AC_X0 - 1, EAVES - 2, AC_Z0 - 1, AC_X1 + 1, EAVES, AC_Z1 + 1, oakDark, 'timber');
  g.clearBox(AC_X0 + 2, EAVES - 2, AC_Z0 + 2, AC_X1 - 2, EAVES, AC_Z1 - 2);

  // =========================================================================
  // 3. SECOND FLOOR GALLERY SLAB (y = 49..51) & CONTINUOUS 51-STEP STAIRCASE
  // =========================================================================
  g.box(AC_X0 + 3, FLOOR2 - 2, AC_Z0 + 3, AC_X1 - 3, FLOOR2, AC_Z1 - 3, oakPlank, 'timber');

  // Carve generous stairwell opening through 2F slab with >= 2.8m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 2, STAIR_Z_END, STAIR_X1, FLOOR2 + 45, STAIR_Z_START + 3);

  // Build 51 continuous solid-riser oak steps ascending South -> North
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > 1) {
      g.box(STAIR_X0, 1, sz, STAIR_X1, sy - 1, sz, oakDark, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 2, sz, oakDark, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 2, sz, oakDark, 'timber');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab
  g.box(STAIR_X0 - 3, FLOOR2 + 1, STAIR_Z_END, STAIR_X0 - 2, FLOOR2 + 14, STAIR_Z_START + 5, oakPlank, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 15, STAIR_Z_END, STAIR_X0 - 2, FLOOR2 + 16, STAIR_Z_START + 5, oakDark, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 1, STAIR_Z_START + 4, STAIR_X1, FLOOR2 + 14, STAIR_Z_START + 5, oakPlank, 'timber');
  g.box(STAIR_X0 - 3, FLOOR2 + 15, STAIR_Z_START + 4, STAIR_X1, FLOOR2 + 16, STAIR_Z_START + 5, oakDark, 'timber');

  // =========================================================================
  // 4. SOUTH & NORTH CENTRAL PERGOLA ARCH PORTALS (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2);
  const doorX1 = MID + Math.floor(DOOR_W / 2);
  for (const [pz, pOut, frameObj] of [[AC_Z1, 5, southFrame], [AC_Z0, -5, northFrame]]) {
    const zMin = Math.min(pz, pz + pOut);
    const zMax = Math.max(pz, pz + pOut);
    g.box(doorX0 - 5, 1, zMin, doorX0 - 1, DOOR_H + 5, zMax, oakDark, 'timber');
    g.box(doorX1 + 1, 1, zMin, doorX1 + 5, DOOR_H + 5, zMax, oakDark, 'timber');
    g.box(doorX0 - 6, DOOR_H + 1, zMin, doorX1 + 6, DOOR_H + 6, zMax, oakDark, 'timber');
    // Stepped iron brackets & arched keystone header
    archRing(frameObj, {
      center: MID,
      spring: DOOR_H - 12,
      radius: Math.floor(DOOR_W / 2) + 1,
      thickness: 4,
      depth: 4,
      stone: oakDark,
      joint: sandMid,
      key: oakGold,
    });
    g.clearBox(doorX0, 1, pz - 7, doorX1, DOOR_H, pz + 7);
  }
  // Golden-orange pumpkin clusters & glowing jack-o'-lanterns flanking South & North arches
  addPumpkinCluster(g, doorX0 - 8, 1, AC_Z1 + 5, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX1 + 8, 1, AC_Z1 + 5, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX0 - 8, 1, AC_Z0 - 5, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX1 + 8, 1, AC_Z0 - 5, pumpOrg, pumpDk, pumpkinGlow, oakDark);

  // =========================================================================
  // 5. PITCHED AUTUMN-SHINGLE ROOF, EAVE RAFTERS & GLOWING RIDGE CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((AC_Z1 - AC_Z0) / 2) + 5;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(AC_X0 - 5, ry, MID_Z - dz, AC_X1 + 5, ry + 3, MID_Z - dz, autumnShingle, 'thatch');
    g.box(AC_X0 - 5, ry, MID_Z + dz, AC_X1 + 5, ry + 3, MID_Z + dz, autumnShingle, 'thatch');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 5) {
      g.box(AC_X0, EAVES + 1, MID_Z - dz, AC_X0 + 3, ry, MID_Z - dz, plaster, 'plaster');
      g.box(AC_X0, EAVES + 1, MID_Z + dz, AC_X0 + 3, ry, MID_Z + dz, plaster, 'plaster');
      g.box(AC_X1 - 3, EAVES + 1, MID_Z - dz, AC_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(AC_X1 - 3, EAVES + 1, MID_Z + dz, AC_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  // Exposed oak eave rafter tails along South & North overhangs
  for (let rx = AC_X0 - 2; rx <= AC_X1 + 2; rx += 8) {
    g.box(rx, EAVES - 2, AC_Z1 + 1, rx + 1, EAVES, AC_Z1 + 5, oakDark, 'timber');
    g.box(rx, EAVES - 2, AC_Z0 - 5, rx + 1, EAVES, AC_Z0 - 1, oakDark, 'timber');
  }
  g.box(AC_X0 - 6, RIDGE + 1, MID_Z - 2, AC_X1 + 6, RIDGE + 5, MID_Z + 2, oakDark, 'timber');

  // Glowing Ridge Harvest Lantern Cupola
  g.box(MID - 8, RIDGE - 3, MID_Z - 8, MID + 8, RIDGE + 5, MID_Z + 8, oakDark, 'timber');
  g.box(MID - 5, RIDGE + 6, MID_Z - 5, MID + 5, RIDGE + 13, MID_Z + 5, pumpkinGlow, 'emissive');
  for (const [cx, cz] of [[MID - 6, MID_Z - 6], [MID + 6, MID_Z - 6], [MID - 6, MID_Z + 6], [MID + 6, MID_Z + 6]]) {
    g.box(cx - 1, RIDGE + 6, cz - 1, cx + 1, RIDGE + 14, cz + 1, oakDark, 'timber');
  }
  g.box(MID - 8, RIDGE + 14, MID_Z - 8, MID + 8, RIDGE + 18, MID_Z + 8, autumnShingle, 'thatch');
  g.box(MID - 3, RIDGE + 19, MID_Z - 3, MID + 3, RIDGE + 21, MID_Z + 3, oakDark, 'timber');

  // =========================================================================
  // 6. SPICED-CIDER HEARTH (HOLLOW FLUE), PRODUCE TROUGH & MARKET STALLS
  // =========================================================================
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, sandDark, 'ashlar');
  // Stepped corbelled chimney cap
  g.box(CHIM_X0 - 1, CHIM_TOP - 5, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 3, CHIM_Z1 + 1, sandMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 2, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, sandMid, 'ashlar');
  g.clearBox(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, sc(12), CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // East Dry-Carved Stone Produce-Washing Trough (zero water voxels)
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, sandMid, 'ashlar');
  g.clearBox(TROUGH_X0 + 2, TROUGH_FLOOR_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);

  // 1F Harvest Wooden Market Stalls, Wheat Sheaves & Glowing Pumpkin Displays
  g.box(sc(28), 1, sc(52), sc(42), sc(9), sc(78), oakPlank, 'timber');
  g.box(sc(27), sc(10), sc(51), sc(43), sc(10) + 1, sc(79), oakDark, 'timber');
  addPumpkinCluster(g, sc(35), sc(11) + 1, sc(60), pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, sc(35), sc(11) + 1, sc(72), pumpOrg, pumpDk, pumpkinGlow, oakDark);
  g.box(sc(22), 1, sc(40), sc(27), sc(12), sc(48), straw, 'thatch');

  // 2F Autumn Lantern Viewing Gallery Tasting Tables & Warm Pumpkin Lamps
  g.box(sc(42), FLOOR2 + 1, sc(46), sc(62), FLOOR2 + sc(8), sc(56), oakPlank, 'timber');
  g.box(sc(50), FLOOR2 + sc(9), sc(49), sc(54), FLOOR2 + sc(12), sc(53), pumpkinGlow, 'emissive');
  g.box(sc(42), FLOOR2 + 1, sc(68), sc(62), FLOOR2 + sc(8), sc(78), oakPlank, 'timber');
  g.box(sc(50), FLOOR2 + sc(9), sc(71), sc(54), FLOOR2 + sc(12), sc(75), pumpkinGlow, 'emissive');
  // Wall-to-wall oak tie-beam & anchored autumn leaf swag decorations on 2F rafters
  g.box(AC_X0, FLOOR2 + sc(27), sc(59), AC_X1, FLOOR2 + sc(29), sc(61), oakDark, 'timber');
  g.box(sc(30), FLOOR2 + sc(25), sc(58), sc(86), FLOOR2 + sc(27), sc(62), maple, 'plaster');
  g.box(sc(34), FLOOR2 + sc(24), sc(59), sc(82), FLOOR2 + sc(25), sc(61), oakGold, 'plaster');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `pumpkin_arch_lantern`: Swaying Carved Glowing Pumpkin Lantern on South Arch
  g.box(MID, sc(28), AC_Z1 + 5, MID + 1, sc(31), AC_Z1 + 5, iron, PUMPKIN_LANTERN_KEY);
  g.box(MID - 3, sc(23), AC_Z1 + 2, MID + 3, sc(27), AC_Z1 + 8, pumpOrg, PUMPKIN_LANTERN_KEY);
  g.box(MID - 2, sc(24), AC_Z1 + 2, MID + 2, sc(26), AC_Z1 + 8, pumpkinGlow, PUMPKIN_LANTERN_KEY);

  // 7B. `harvest_cupola_vane`: Rotating Forged-Iron & Gilded-Wheat Weathervane on Cupola
  g.box(MID, RIDGE + 21, MID_Z, MID + 1, RIDGE + 27, MID_Z + 1, iron, 'metal');
  g.box(MID - 9, RIDGE + 26, MID_Z, MID + 9, RIDGE + 28, MID_Z + 1, iron, CUPOLA_VANE_KEY);
  g.box(MID + 5, RIDGE + 29, MID_Z, MID + 9, RIDGE + 32, MID_Z + 1, oakGold, CUPOLA_VANE_KEY);

  // =========================================================================
  // 8. RECESSED WARM-AMBER FESTIVAL GALLERY WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmHarvestGlass = 0xe8c488;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, oakDark, 'timber');
    // Projecting stone sill & lintel trim
    g.box(wx0 - 2, wy0 - 2, wzWall + faceSign * 2, wx1 + 2, wy0 - 1, wzWall + faceSign * 3, sandMid, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 3, wx1, wy1, wzWall + 3);
    // Central oak mullion
    const cxInt = Math.round((wx0 + wx1) * 0.5);
    g.box(cxInt, wy0, wzWall, cxInt, wy1, wzWall, oakDark, 'timber');
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmHarvestGlass,
      opacity: 0.40,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, oakDark, 'timber');
    g.box(wxWall + faceSign * 2, wy0 - 2, wz0 - 2, wxWall + faceSign * 3, wy0 - 1, wz1 + 2, sandMid, 'ashlar');
    g.clearBox(wxWall - 3, wy0, wz0, wxWall + 3, wy1, wz1);
    const czInt = Math.round((wz0 + wz1) * 0.5);
    g.box(wxWall, wy0, czInt, wxWall, wy1, czInt, oakDark, 'timber');
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmHarvestGlass,
      opacity: 0.40,
    }));
  }

  // South & North 2F Lantern Viewing Gallery Windows
  carveWindowZ(sc(28), sc(40), FLOOR2 + sc(10), FLOOR2 + sc(22), AC_Z1 - 2, 1);
  carveWindowZ(sc(92), sc(104), FLOOR2 + sc(10), FLOOR2 + sc(22), AC_Z1 - 2, 1);
  carveWindowZ(sc(56), sc(76), FLOOR2 + sc(10), FLOOR2 + sc(22), AC_Z0 + 2, -1);
  carveWindowZ(sc(92), sc(104), FLOOR2 + sc(10), FLOOR2 + sc(22), AC_Z0 + 2, -1);
  // West & East 2F Viewing Gallery Windows
  carveWindowX(AC_X0 + 2, sc(52), sc(68), FLOOR2 + sc(10), FLOOR2 + sc(22), -1);
  carveWindowX(AC_X1 - 2, sc(52), sc(68), FLOOR2 + sc(10), FLOOR2 + sc(22), 1);

  // =========================================================================
  // 9. BRACKETED AUTUMN HARVEST PENNANTS & AWNINGS (`clothParts`, pin: 'top')
  // =========================================================================
  const bY = sc(58);
  for (const bx of [sc(51), sc(81)]) {
    g.box(bx - 5, bY, AC_Z1 + 5, bx + 5, bY + 1, AC_Z1 + 5, iron, 'metal');
    g.box(bx - 3, bY, AC_Z1, bx - 3, bY + 1, AC_Z1 + 5, iron, 'metal');
    g.box(bx + 3, bY, AC_Z1, bx + 3, bY + 1, AC_Z1 + 5, iron, 'metal');
  }
  const nBx = sc(42);
  g.box(nBx - 5, bY, AC_Z0 - 5, nBx + 5, bY + 1, AC_Z0 - 5, iron, 'metal');
  g.box(nBx - 3, bY, AC_Z0 - 5, nBx - 3, bY + 1, AC_Z0, iron, 'metal');
  g.box(nBx + 3, bY, AC_Z0 - 5, nBx + 3, bY + 1, AC_Z0, iron, 'metal');

  const sBz = sc(82);
  g.box(AC_X0 - 5, bY, sBz - 6, AC_X0 - 5, bY + 1, sBz + 6, iron, 'metal');
  g.box(AC_X0 - 5, bY, sBz - 4, AC_X0, bY + 1, sBz - 4, iron, 'metal');
  g.box(AC_X0 - 5, bY, sBz + 4, AC_X0, bY + 1, sBz + 4, iron, 'metal');

  g.box(AC_X1 + 5, bY, sBz - 6, AC_X1 + 5, bY + 1, sBz + 6, iron, 'metal');
  g.box(AC_X1, bY, sBz - 4, AC_X1 + 5, bY + 1, sBz - 4, iron, 'metal');
  g.box(AC_X1, bY, sBz + 4, AC_X1 + 5, bY + 1, sBz + 4, iron, 'metal');

  const nEz = sc(38);
  g.box(AC_X1 + 5, bY, nEz - 6, AC_X1 + 5, bY + 1, nEz + 6, iron, 'metal');
  g.box(AC_X1, bY, nEz - 4, AC_X1 + 5, bY + 1, nEz - 4, iron, 'metal');
  g.box(AC_X1, bY, nEz + 4, AC_X1 + 5, bY + 1, nEz + 4, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(51)), toLocalY(bY), toLocalZ(AC_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(81)), toLocalY(bY), toLocalZ(AC_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerMarigold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(42)), toLocalY(bY), toLocalZ(AC_Z0 - 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X0 - 5), toLocalY(bY), toLocalZ(sBz)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerMarigold,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X1 + 5), toLocalY(bY), toLocalZ(sBz)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X1 + 5), toLocalY(bY), toLocalZ(nEz)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 4.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.15,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === PUMPKIN_LANTERN_KEY || buf.materialKey === CUPOLA_VANE_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.1875]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,11.125,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.65,"floorY":0,"ceiling":9.4562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"east_harvest_produce_washing_trough","closedShell":true,"initialMass":0,"capacityL":90,"spillRimY":0.6875,"allowedKinds":["water"],"ports":[{"id":"east_harvest_produce_washing_trough_open_top","kind":"open_top","localPos":{"x":4.25,"y":0.6875,"z":1.5625},"normal":{"x":0,"y":1,"z":0},"radiusM":0.28}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
