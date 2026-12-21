/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_guild_t3.js
 * Variant B Mastercraft (6.25cm / 0.0625m) Territory Town Landmark Module:
 * `c7_town_guild_t3` - 领地公会大厅三阶
 * (Frontier Guild Grand Hall Tier 3).
 *
 * Preserves the full Tier 3 Frontier Guild Hall silhouette, 3-story walkable interior
 * (Flight 1 West Bay 1F->2F, Flight 2 East Bay 2F->3F), colonnaded South portico,
 * 2F Grand Marshal Balcony, twin East/West stone hearths with continuous hollow flues,
 * gilded-bronze sword-and-shield gable emblem, octagonal verdigris-copper belfry spire,
 * 12 recessed arched leaded windows, 4 bracketed guild banners, and 2 named movable
 * child submeshes (`guild_belfry_bell`, `guild_portico_chandelier`).
 *
 * Upgraded in place to 0.0625m (S = 1.6) with VoxelV3SurfaceCraft `paint()` micro-grain
 * surfaces and ArchitecturalRelief `wallFrame`/`archRing`/`steppedPier` 6.25cm relief.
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

export const entryId = 'c7_town_guild_t3';

const VS = 0.0625; // 62.5mm Variant B mastercraft masonry & timber craft
const GRID_W = 232; // 14.50m grid width
const GRID_H = 232; // 14.50m grid height
const GRID_D = 206; // 12.875m grid depth

const GRADE = 0; // 0.00m Floor 1 Grand Commission Hall
const FLOOR2 = 51; // 3.1875m Floor 2 High Council Chamber & Marshal Balcony
const FLOOR3 = 102; // 6.375m Floor 3 Commander's Archive & Bell Loft
const EAVES = 154; // 9.625m Main slate roof eaves
const RIDGE = 189; // 11.8125m Main multi-slope slate ridge
const CHIM_TOP = 195; // 12.1875m Twin East/West chimney crowns
const SPIRE_TOP = 221; // 13.8125m Octagonal verdigris-copper belfry spire apex

const MID = 116; // X centerline (7.25m)
const MID_Z = 103; // Z centerline (6.4375m)

// Main 3-Story Guild Hall Footprint (X: 36..196 = 10.00m, Z: 42..154 = 7.00m)
const GH_X0 = 36;
const GH_X1 = 196;
const GH_Z0 = 42;
const GH_Z1 = 154;

// Primary South Portico Portal & Secondary North Expedition Portal
const SOUTH_DOOR_W = 38; // 2.375m clear width
const SOUTH_DOOR_H = 45; // 2.8125m clear height
const NORTH_DOOR_W = 29; // 1.8125m clear width
const NORTH_DOOR_H = 42; // 2.625m clear height

// Flight 1: 1F (0.0m) -> 2F (3.1875m) West Bay Staircase
const STAIR1_X0 = 42;
const STAIR1_X1 = 66; // 1.5625m clear width
const STAIR1_Z_START = 135; // 51 steps: z=135 (y=1) -> z=85 (y=51)
const STAIR1_Z_END = STAIR1_Z_START - (FLOOR2 - 1); // 85

// Flight 2: 2F (3.1875m) -> 3F (6.375m) East Bay Staircase
const STAIR2_X0 = 166;
const STAIR2_X1 = 190; // 1.5625m clear width
const STAIR2_Z_START = 135; // 51 steps: z=135 (y=52) -> z=85 (y=102)
const STAIR2_Z_END = STAIR2_Z_START - (FLOOR3 - FLOOR2 - 1); // 85

// Twin West & East Stone Hearth Chimneys
const WCHIM_X0 = 20;
const WCHIM_X1 = 35;
const ECHIM_X0 = 197;
const ECHIM_X1 = 212;
const CHIM_Z0 = 90;
const CHIM_Z1 = 109;

// Movable child submesh keys
const BELL_KEY = 'guild_belfry_bell';
const CHANDELIER_KEY = 'guild_portico_chandelier';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const HEARTH_SPECS = Object.freeze([
  Object.freeze({
    id: 'west_commission_hall_hearth',
    roomId: 'grand_commission_hall',
    kind: 'dressed_ashlar_guild_hearth',
    firebox: Object.freeze({
      x: toLocalX(34),
      y: toLocalY(6),
      z: toLocalZ(99),
      minX: toLocalX(23),
      maxX: toLocalX(41),
      minY: toLocalY(1),
      maxY: toLocalY(22),
      minZ: toLocalZ(93),
      maxZ: toLocalZ(106),
    }),
    flue: Object.freeze({
      continuousHollow: true,
      minX: toLocalX(25),
      maxX: toLocalX(31),
      minZ: toLocalZ(96),
      maxZ: toLocalZ(103),
      bottomY: toLocalY(13),
      topY: toLocalY(CHIM_TOP + 2),
    }),
    chimneyCapY: toLocalY(CHIM_TOP),
  }),
  Object.freeze({
    id: 'east_commission_hall_hearth',
    roomId: 'grand_commission_hall',
    kind: 'dressed_ashlar_guild_hearth',
    firebox: Object.freeze({
      x: toLocalX(198),
      y: toLocalY(6),
      z: toLocalZ(99),
      minX: toLocalX(191),
      maxX: toLocalX(209),
      minY: toLocalY(1),
      maxY: toLocalY(22),
      minZ: toLocalZ(93),
      maxZ: toLocalZ(106),
    }),
    flue: Object.freeze({
      continuousHollow: true,
      minX: toLocalX(201),
      maxX: toLocalX(207),
      minZ: toLocalZ(96),
      maxZ: toLocalZ(103),
      bottomY: toLocalY(13),
      topY: toLocalY(CHIM_TOP + 2),
    }),
    chimneyCapY: toLocalY(CHIM_TOP),
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '领地公会大厅三阶',
  nameEn: 'Frontier Guild Grand Hall (Tier 3)',
  districtId: 'territory_town_civic_guild',
  buildingRole: 'territory_guild_t3',
  paletteKey: 'guild_ashlar_timber_royal',
  tier: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 10.0, depth: 7.0 }),
  palette: Object.freeze({
    ashlarDark: 0x565c66,
    ashlarMid: 0x727985,
    ashlarLight: 0x9aa0ab,
    plasterWarm: 0xd9d1c0,
    timberDark: 0x4b3424,
    oakPlank: 0x7e5a3b,
    slateBlue: 0x435466,
    slateDark: 0x32404f,
    verdigrisCopper: 0x46786e,
    gildedBronze: 0xdca840,
    forgedIron: 0x2d3138,
    bannerCrimson: 0x8e242c,
    bannerRoyalBlue: 0x254878,
    emberGlow: 0xff7028,
    lampGlow: 0xffd274,
  }),
});

export const facadePlan = Object.freeze({
  style: 'frontier_town_t3_ashlar_timber_blue_slate_guildhall',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'colonnaded_ashlar_portico_with_bronze_brazier_bollards',
        'full_width_2f_grand_marshal_balcony_with_crimson_royal_banners',
        'gilded_bronze_sword_and_shield_guild_gable_crest',
        'octagonal_verdigris_copper_belfry_spire_with_assembly_bell',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'hollowed_expedition_rear_portal_and_warm_sconces',
        'dressed_ashlar_1f_and_half_timbered_upper_bays',
        'arched_leaded_council_and_archive_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'tall_west_ashlar_hearth_chimney_with_hollow_flue',
        'multi_slope_blue_grey_slate_gable_with_copper_seams',
        'royal_blue_guild_banner_on_iron_bracket',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'tall_east_ashlar_hearth_chimney_with_hollow_flue',
        'multi_slope_blue_grey_slate_gable_with_copper_seams',
        'crimson_guild_banner_on_iron_bracket',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'territory_guild_t3',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, 3.2, 6.4]),
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  facilities: Object.freeze({
    hearths: HEARTH_SPECS,
  }),
  doorClearanceMeters: Object.freeze({
    width: +(SOUTH_DOOR_W * VS).toFixed(4),
    height: +(SOUTH_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: GH_Z1,
    widthCells: SOUTH_DOOR_W,
    heightCells: SOUTH_DOOR_H,
  }),
  plan: Object.freeze({
    a: GH_X0,
    b: GH_X1,
    c: GH_Z0,
    d: GH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 3.0,
        rooms: Object.freeze(['grand_commission_hall']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 3.2,
        clearHeightM: 3.0,
        rooms: Object.freeze(['high_council_war_map_chamber', 'south_grand_marshal_balcony']),
      }),
      Object.freeze({
        level: 2,
        elevationM: 6.4,
        clearHeightM: 3.0,
        rooms: Object.freeze(['commanders_archive_and_belfry_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(MID),
      floorY: 0,
      clearWidthM: 2.4,
      clearHeightM: 2.8,
    }),
    rearDoor: Object.freeze({
      face: 'north',
      centerX: toLocalX(MID),
      floorY: 0,
      clearWidthM: 1.8,
      clearHeightM: 2.6,
    }),
    staircases: Object.freeze([
      Object.freeze({
        fromFloor: 0,
        toFloor: 1,
        minX: toLocalX(STAIR1_X0),
        maxX: toLocalX(STAIR1_X1),
        minZ: toLocalZ(STAIR1_Z_END),
        maxZ: toLocalZ(STAIR1_Z_START),
        riseMeters: 3.2,
        clearWidthM: 1.6,
        headroomM: 2.8,
      }),
      Object.freeze({
        fromFloor: 1,
        toFloor: 2,
        minX: toLocalX(STAIR2_X0),
        maxX: toLocalX(STAIR2_X1),
        minZ: toLocalZ(STAIR2_Z_END),
        maxZ: toLocalZ(STAIR2_Z_START),
        riseMeters: 3.2,
        clearWidthM: 1.6,
        headroomM: 2.8,
      }),
    ]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_commission_hall',
      name: '一楼冒险者委托大厅与悬赏柜台',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(GH_X0 + 5),
        maxX: toLocalX(GH_X1 - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(GH_Z0 + 5),
        maxZ: toLocalZ(GH_Z1 - 5),
      }),
      features: Object.freeze([
        'guild_commission_appraisal_counter',
        'twin_east_west_ashlar_hearths_with_hollow_flues',
        'west_bay_staircase_to_2f_council',
      ]),
    }),
    Object.freeze({
      id: 'high_council_war_map_chamber',
      name: '二楼议事回廊与战局沙盘厅',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(FLOOR3 - 2),
      bounds: Object.freeze({
        minX: toLocalX(GH_X0 + 5),
        maxX: toLocalX(GH_X1 - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3 - 2),
        minZ: toLocalZ(GH_Z0 + 5),
        maxZ: toLocalZ(GH_Z1 + 14),
      }),
      features: Object.freeze([
        'council_war_map_table',
        'colonnaded_south_grand_marshal_balcony',
        'east_bay_staircase_to_3f_archive',
      ]),
    }),
    Object.freeze({
      id: 'commanders_archive_and_belfry_loft',
      name: '三楼藏书秘档与钟阁执勤厅',
      floor: 2,
      floorY: toLocalY(FLOOR3),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(GH_X0 + 5),
        maxX: toLocalX(GH_X1 - 5),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(GH_Z0 + 5),
        maxZ: toLocalZ(GH_Z1 - 5),
      }),
      features: Object.freeze([
        'guild_charter_bookshelves',
        'commanders_reading_desk',
        'belfry_bell_pull_station',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(202), toLocalZ(98)]),
    speed: 0.9,
    amplitude: 0.22,
    phase: 0.0,
    description: '屋顶八角铜绿钟楼鎏金青铜集会钟',
  }),
  Object.freeze({
    node: CHANDELIER_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(45), toLocalZ(109)]),
    speed: 0.25,
    amplitude: 0.35,
    phase: 0.5,
    description: '一楼委托大厅锻铁鎏金悬吊大枝形灯',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'territory_town_guild_t3',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_guild_south_portico',
      label: '南立面列柱门廊主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.3, z: toLocalZ(GH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_north_expedition_door',
      label: '北侧远征补给后门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z0 - 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.2, z: toLocalZ(GH_Z0) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z0 + 13) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_commission_counter',
      label: '一楼公会委托登记与鉴宝柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.1, z: toLocalZ(77) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(93) }) }),
    }),
    Object.freeze({
      id: 'sock_council_war_map',
      label: '二楼议事厅领地战局沙盘',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(109) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 16), z: toLocalZ(96) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(112) }) }),
    }),
    Object.freeze({
      id: 'sock_belfry_bell_control',
      label: '三楼钟阁集会青铜钟拉索',
      part: BELL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3 + 19), z: toLocalZ(98) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(109) }) }),
    }),
    Object.freeze({
      id: 'sock_hall_chandelier_control',
      label: '一楼大枝形吊灯升降绞盘',
      part: CHANDELIER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(119) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(35), z: toLocalZ(109) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(122) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guild_south_portico',
      kind: 'door',
      socket: 'sock_guild_south_portico',
      at: Object.freeze([toLocalX(MID), 1.3, toLocalZ(GH_Z1)]),
    }),
    Object.freeze({
      id: 'door_guild_north_rear',
      kind: 'door',
      socket: 'sock_guild_north_expedition_door',
      at: Object.freeze([toLocalX(MID), 1.2, toLocalZ(GH_Z0)]),
    }),
    Object.freeze({
      id: 'counter_guild_commissions',
      kind: 'counter',
      socket: 'sock_guild_commission_counter',
      at: Object.freeze([toLocalX(MID), 1.1, toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'text_council_war_map',
      kind: 'text',
      socket: 'sock_council_war_map',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 16), toLocalZ(96)]),
    }),
    Object.freeze({
      id: 'control_belfry_bell',
      kind: 'control',
      node: BELL_KEY,
      socket: 'sock_belfry_bell_control',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 19), toLocalZ(98)]),
    }),
    Object.freeze({
      id: 'control_hall_chandelier',
      kind: 'control',
      node: CHANDELIER_KEY,
      socket: 'sock_hall_chandelier_control',
      at: Object.freeze([toLocalX(MID), toLocalY(35), toLocalZ(109)]),
    }),
  ]),
});

function addSconce(g, lx, ly, lz, ironFn, bronzeFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 3, lz - 1, lx + 1, ly + 6, lz + 1, glowFn, 'emissive');
  g.box(lx - 2, ly + 7, lz - 2, lx + 2, ly + 8, lz + 2, bronzeFn, 'metal');
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (VoxelV3SurfaceCraft paint(kind, baseHex) micro-grain surfaces)
  const ashlarDark = paint('ashlar', P.ashlarDark, { grain: 0.08, mortar: 0.06 });
  const ashlarMid = paint('ashlar', P.ashlarMid, { grain: 0.08, mortar: 0.06 });
  const ashlarLt = paint('ashlar', P.ashlarLight, { grain: 0.07, mortar: 0.05 });
  const plaster = paint('plaster', P.plasterWarm, { grain: 0.05 });
  const timberDark = paint('timber', P.timberDark, { grain: 0.07 });
  const oakPlank = paint('timber', P.oakPlank, { grain: 0.07 });
  const slateBlue = paint('tile', P.slateBlue, { grain: 0.08 });
  const slateDark = paint('tile', P.slateDark, { grain: 0.08 });
  const verdCopper = paint('metal', P.verdigrisCopper, { grain: 0.06 });
  const gilded = paint('metal', P.gildedBronze, { grain: 0.05 });
  const iron = paint('metal', P.forgedIron, { grain: 0.05 });
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lampGlow = (x, y, z) => shadeColorHex(P.lampGlow, (((x + y + z) % 3) - 1) * 0.03);

  // Shingled blue-grey slate roof with verdigris-copper standing seams
  const slateCopperRoof = (x, y, z) => {
    const seamMod = (x - GH_X0) % 16;
    if (seamMod === 0 || seamMod === 1) return verdCopper(x, y, z);
    return (((Math.floor(x / 16) + Math.floor(z / 10)) & 1) === 0)
      ? slateBlue(x, y, z)
      : slateDark(x, y, z);
  };

  // =========================================================================
  // 1. GROUND ASHLAR PODIUM SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(GH_X0 - 6, GRADE, GH_Z0 - 6, GH_X1 + 6, GRADE, GH_Z1 + 22, ashlarDark, 'ashlar');
  g.box(WCHIM_X0 - 2, GRADE, CHIM_Z0 - 2, GH_X0, GRADE, CHIM_Z1 + 2, ashlarDark, 'ashlar');
  g.box(GH_X1, GRADE, CHIM_Z0 - 2, ECHIM_X1 + 2, GRADE, CHIM_Z1 + 2, ashlarDark, 'ashlar');

  // =========================================================================
  // 2. THREE-STORY OUTER MASONRY & HALF-TIMBERED SHELL
  // =========================================================================
  // 1F Dressed Ashlar walls (y = 1..FLOOR2)
  g.box(GH_X0, 1, GH_Z0, GH_X1, 16, GH_Z1, ashlarDark, 'ashlar');
  g.box(GH_X0, 17, GH_Z0, GH_X1, FLOOR2, GH_Z1, ashlarMid, 'ashlar');
  // 2F & 3F Half-timbered Warm Plaster walls (y = FLOOR2 + 1..EAVES)
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z1, plaster, 'plaster');
  // Clear main hall interior across all 3 stories before inserting Floor 2 & Floor 3 slabs
  g.clearBox(GH_X0 + 5, 1, GH_Z0 + 5, GH_X1 - 5, EAVES - 2, GH_Z1 - 5);

  // Corner stone quoins (1F) & heavy dark-timber corner pilasters (2F/3F)
  for (const [qx, qz] of [
    [GH_X0, GH_Z0],
    [GH_X1 - 4, GH_Z0],
    [GH_X0, GH_Z1 - 4],
    [GH_X1 - 4, GH_Z1 - 4],
  ]) {
    g.box(qx, 1, qz, qx + 4, FLOOR2, qz + 4, ashlarLt, 'ashlar');
    g.box(qx, FLOOR2 + 1, qz, qx + 4, EAVES, qz + 4, timberDark, 'timber');
  }
  // Moulded stone & timber horizontal belt courses at story breaks
  for (const by of [FLOOR2, FLOOR3, EAVES - 2]) {
    const trimFn = (by === FLOOR2) ? ashlarLt : timberDark;
    const matK = (by === FLOOR2) ? 'ashlar' : 'timber';
    g.box(GH_X0 - 2, by, GH_Z0 - 2, GH_X1 + 2, by + 2, GH_Z1 + 2, trimFn, matK);
    g.clearBox(GH_X0 + 4, by, GH_Z0 + 4, GH_X1 - 4, by + 2, GH_Z1 - 4);
  }
  // Vertical half-timber posts & knee-brace framing on 2F & 3F North/South facades
  for (const tx of [64, 90, 141, 166]) {
    g.box(tx, FLOOR2 + 1, GH_Z1 - 1, tx + 2, EAVES, GH_Z1 + 1, timberDark, 'timber');
    g.box(tx, FLOOR2 + 1, GH_Z0 - 1, tx + 2, EAVES, GH_Z0 + 1, timberDark, 'timber');
  }
  // Vertical half-timber posts on 2F & 3F West/East flanks
  for (const tz of [GH_Z0 + 24, GH_Z1 - 24]) {
    g.box(GH_X0 - 1, FLOOR2 + 1, tz, GH_X0 + 1, EAVES, tz + 2, timberDark, 'timber');
    g.box(GH_X1 - 1, FLOOR2 + 1, tz, GH_X1 + 1, EAVES, tz + 2, timberDark, 'timber');
  }

  // =========================================================================
  // 2B. 6.25cm ARCHITECTURAL RELIEF (wallFrame / steppedPier / corbel cornices)
  // =========================================================================
  const frontFrame = wallFrame(g, 'front', GH_Z1);
  const rearFrame = wallFrame(g, 'rear', GH_Z0);
  const leftFrame = wallFrame(g, 'left', GH_X0);
  const rightFrame = wallFrame(g, 'right', GH_X1);

  // 1F Stepped ashlar pilasters across all 4 facades
  for (const cx of [GH_X0 + 4, MID - 30, MID + 30, GH_X1 - 4]) {
    steppedPier(frontFrame, {
      center: cx,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: ashlarLt,
      trim: ashlarDark,
    });
  }
  for (const cx of [GH_X0 + 4, MID - 26, MID + 26, GH_X1 - 4]) {
    steppedPier(rearFrame, {
      center: cx,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: ashlarLt,
      trim: ashlarDark,
    });
  }
  for (const cz of [GH_Z0 + 8, GH_Z0 + 32, GH_Z1 - 30, GH_Z1 - 8]) {
    steppedPier(leftFrame, {
      center: cz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: ashlarLt,
      trim: ashlarDark,
    });
    steppedPier(rightFrame, {
      center: cz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: ashlarLt,
      trim: ashlarDark,
    });
  }

  // Carved oak eave corbel brackets under EAVES on all 4 faces
  for (let cx = GH_X0 + 10; cx <= GH_X1 - 10; cx += 16) {
    frontFrame(cx - 1, EAVES - 6, 0, cx + 1, EAVES - 2, 2, timberDark);
    rearFrame(cx - 1, EAVES - 6, 0, cx + 1, EAVES - 2, 2, timberDark);
  }
  for (let cz = GH_Z0 + 10; cz <= GH_Z1 - 10; cz += 16) {
    leftFrame(cz - 1, EAVES - 6, 0, cz + 1, EAVES - 2, 2, timberDark);
    rightFrame(cz - 1, EAVES - 6, 0, cz + 1, EAVES - 2, 2, timberDark);
  }

  // =========================================================================
  // 3. FLOOR 2 & FLOOR 3 SLABS + COLONNADED PORTICO & 2F GRAND MARSHAL BALCONY
  // =========================================================================
  // Floor 2 slab extending South to form the full-width 2F Marshal Balcony (z = GH_Z1..GH_Z1 + 16)
  g.box(GH_X0 + 3, FLOOR2 - 2, GH_Z0 + 3, GH_X1 - 3, FLOOR2, GH_Z1 + 16, oakPlank, 'timber');
  // Floor 3 slab
  g.box(GH_X0 + 3, FLOOR3 - 2, GH_Z0 + 3, GH_X1 - 3, FLOOR3, GH_Z1 - 3, oakPlank, 'timber');

  // Colonnaded South 1F Portico piers supporting the 2F Grand Marshal Balcony
  for (const px of [GH_X0 + 3, 68, 92, 137, 161, GH_X1 - 7]) {
    g.box(px - 1, 1, GH_Z1 + 11, px + 5, 5, GH_Z1 + 17, ashlarDark, 'ashlar');
    g.box(px, 6, GH_Z1 + 12, px + 4, FLOOR2 - 5, GH_Z1 + 16, ashlarLt, 'ashlar');
    g.box(px - 1, FLOOR2 - 4, GH_Z1 + 11, px + 5, FLOOR2 - 2, GH_Z1 + 17, ashlarLt, 'ashlar');
  }
  // Twin bronze brazier bollards flanking South ceremonial approach
  for (const bx of [87, 145]) {
    g.box(bx - 2, 1, GH_Z1 + 18, bx + 2, 13, GH_Z1 + 22, ashlarDark, 'ashlar');
    g.box(bx - 3, 14, GH_Z1 + 17, bx + 3, 16, GH_Z1 + 23, gilded, 'metal');
    g.box(bx - 2, 17, GH_Z1 + 18, bx + 2, 19, GH_Z1 + 22, emberGlow, 'emissive');
  }

  // 2F Grand Marshal Balcony stone balustrade & timber colonnade posts
  g.box(GH_X0 + 3, FLOOR2 + 1, GH_Z1 + 14, GH_X1 - 3, FLOOR2 + 13, GH_Z1 + 16, ashlarLt, 'ashlar');
  g.box(GH_X0 + 3, FLOOR2 + 1, GH_Z1, GH_X0 + 5, FLOOR2 + 13, GH_Z1 + 16, ashlarLt, 'ashlar');
  g.box(GH_X1 - 5, FLOOR2 + 1, GH_Z1, GH_X1 - 3, FLOOR2 + 13, GH_Z1 + 16, ashlarLt, 'ashlar');
  // Carved balustrade coping rail
  g.box(GH_X0 + 2, FLOOR2 + 13, GH_Z1 + 13, GH_X1 - 2, FLOOR2 + 14, GH_Z1 + 17, ashlarDark, 'ashlar');
  for (const px of [GH_X0 + 3, 92, 137, GH_X1 - 7]) {
    g.box(px, FLOOR2 + 14, GH_Z1 + 13, px + 4, FLOOR3, GH_Z1 + 16, timberDark, 'timber');
  }
  // Overhanging slate canopy over 2F Marshal Balcony (y = FLOOR3 .. FLOOR3 + 13)
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = FLOOR3 + 13 - Math.floor((dz * 11) / 16);
    g.box(GH_X0 + 2, ry, GH_Z1 + dz, GH_X1 - 2, ry + 2, GH_Z1 + dz, slateCopperRoof, 'tile');
  }

  // =========================================================================
  // 4. CONTINUOUS WALKABLE STAIRCASES (1F -> 2F West Bay, 2F -> 3F East Bay)
  // =========================================================================
  // Flight 1: 1F (0.0m) -> 2F (3.1875m) in West Bay
  g.clearBox(STAIR1_X0, FLOOR2 - 2, STAIR1_Z_END, STAIR1_X1, FLOOR2 + 45, STAIR1_Z_START + 3);
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR1_Z_START - step;
    if (sy > 1) {
      g.box(STAIR1_X0, 1, sz, STAIR1_X1, sy - 1, sz, ashlarDark, 'ashlar');
    }
    g.box(STAIR1_X0, sy, sz, STAIR1_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR1_X0, sy, sz, STAIR1_X0 + 1, sy + 2, sz, gilded, 'metal');
    g.box(STAIR1_X1 - 1, sy, sz, STAIR1_X1, sy + 2, sz, gilded, 'metal');
  }
  // 2F Flight 1 guard balustrades seated strictly on uncut FLOOR2 slab
  g.box(STAIR1_X1 + 2, FLOOR2 + 1, STAIR1_Z_END, STAIR1_X1 + 3, FLOOR2 + 14, STAIR1_Z_START + 5, timberDark, 'timber');
  g.box(STAIR1_X1 + 2, FLOOR2 + 15, STAIR1_Z_END, STAIR1_X1 + 3, FLOOR2 + 16, STAIR1_Z_START + 5, gilded, 'metal');
  g.box(STAIR1_X0, FLOOR2 + 1, STAIR1_Z_START + 4, STAIR1_X1 + 3, FLOOR2 + 14, STAIR1_Z_START + 5, timberDark, 'timber');
  g.box(STAIR1_X0, FLOOR2 + 15, STAIR1_Z_START + 4, STAIR1_X1 + 3, FLOOR2 + 16, STAIR1_Z_START + 5, gilded, 'metal');

  // Flight 2: 2F (3.1875m) -> 3F (6.375m) in East Bay
  g.clearBox(STAIR2_X0, FLOOR3 - 2, STAIR2_Z_END, STAIR2_X1, FLOOR3 + 45, STAIR2_Z_START + 3);
  const rise2 = FLOOR3 - FLOOR2;
  for (let step = 0; step < rise2; step += 1) {
    const sy = FLOOR2 + 1 + step;
    const sz = STAIR2_Z_START - step;
    if (sy > FLOOR2 + 1) {
      g.box(STAIR2_X0, FLOOR2 + 1, sz, STAIR2_X1, sy - 1, sz, timberDark, 'timber');
    }
    g.box(STAIR2_X0, sy, sz, STAIR2_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR2_X0, sy, sz, STAIR2_X0 + 1, sy + 2, sz, gilded, 'metal');
    g.box(STAIR2_X1 - 1, sy, sz, STAIR2_X1, sy + 2, sz, gilded, 'metal');
  }
  // 3F Flight 2 guard balustrades seated strictly on uncut FLOOR3 slab
  g.box(STAIR2_X0 - 3, FLOOR3 + 1, STAIR2_Z_END, STAIR2_X0 - 2, FLOOR3 + 14, STAIR2_Z_START + 5, timberDark, 'timber');
  g.box(STAIR2_X0 - 3, FLOOR3 + 15, STAIR2_Z_END, STAIR2_X0 - 2, FLOOR3 + 16, STAIR2_Z_START + 5, gilded, 'metal');
  g.box(STAIR2_X0 - 3, FLOOR3 + 1, STAIR2_Z_START + 4, STAIR2_X1, FLOOR3 + 14, STAIR2_Z_START + 5, timberDark, 'timber');
  g.box(STAIR2_X0 - 3, FLOOR3 + 15, STAIR2_Z_START + 4, STAIR2_X1, FLOOR3 + 16, STAIR2_Z_START + 5, gilded, 'metal');

  // =========================================================================
  // 5. TRUE HOLLOWED PORTALS WITH ARCHED MASONRY SURROUNDS (Zero Blocking Glass)
  // =========================================================================
  // Primary South Grand Portico Portal (2.375m wide x 2.8125m high)
  const sDoorX0 = MID - Math.floor(SOUTH_DOOR_W / 2);
  const sDoorX1 = MID + Math.floor(SOUTH_DOOR_W / 2);
  g.box(sDoorX0 - 3, 1, GH_Z1, sDoorX0 - 1, SOUTH_DOOR_H + 3, GH_Z1 + 3, ashlarLt, 'ashlar');
  g.box(sDoorX1 + 1, 1, GH_Z1, sDoorX1 + 3, SOUTH_DOOR_H + 3, GH_Z1 + 3, ashlarLt, 'ashlar');
  g.box(sDoorX0 - 3, SOUTH_DOOR_H + 2, GH_Z1, sDoorX1 + 3, SOUTH_DOOR_H + 5, GH_Z1 + 3, gilded, 'metal');
  archRing(frontFrame, {
    center: MID,
    spring: SOUTH_DOOR_H - 14,
    radius: 19,
    thickness: 4,
    depth: 4,
    stone: ashlarLt,
    joint: ashlarDark,
    key: gilded,
  });
  g.clearBox(sDoorX0, 1, GH_Z1 - 6, sDoorX1, SOUTH_DOOR_H, GH_Z1 + 7);
  addSconce(g, sDoorX0 - 5, 28, GH_Z1 + 4, iron, gilded, lampGlow);
  addSconce(g, sDoorX1 + 5, 28, GH_Z1 + 4, iron, gilded, lampGlow);

  // Secondary North Expedition Rear Portal (1.8125m wide x 2.625m high)
  const nDoorX0 = MID - Math.floor(NORTH_DOOR_W / 2);
  const nDoorX1 = MID + Math.floor(NORTH_DOOR_W / 2);
  g.box(nDoorX0 - 3, 1, GH_Z0 - 2, nDoorX0 - 1, NORTH_DOOR_H + 3, GH_Z0, ashlarLt, 'ashlar');
  g.box(nDoorX1 + 1, 1, GH_Z0 - 2, nDoorX1 + 3, NORTH_DOOR_H + 3, GH_Z0, ashlarLt, 'ashlar');
  archRing(rearFrame, {
    center: MID,
    spring: NORTH_DOOR_H - 12,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: ashlarLt,
    joint: ashlarDark,
    key: gilded,
  });
  g.clearBox(nDoorX0, 1, GH_Z0 - 6, nDoorX1, NORTH_DOOR_H, GH_Z0 + 6);
  addSconce(g, nDoorX0 - 5, 28, GH_Z0 - 3, iron, gilded, lampGlow);
  addSconce(g, nDoorX1 + 5, 28, GH_Z0 - 3, iron, gilded, lampGlow);

  // 2F South Grand Marshal Balcony Portal (2.00m wide x 2.625m high)
  archRing(frontFrame, {
    center: MID,
    spring: FLOOR2 + 28,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: timberDark,
    joint: ashlarDark,
    key: gilded,
  });
  g.clearBox(MID - 16, FLOOR2 + 1, GH_Z1 - 6, MID + 16, FLOOR2 + 42, GH_Z1 + 6);

  // =========================================================================
  // 6. MULTI-SLOPE BLUE-GREY SLATE ROOF, GILDED CREST & OCTAGONAL BELFRY SPIRE
  // =========================================================================
  // Main pitched blue-grey slate roof (ridge East-West along Z = 98)
  const roofMidZ = Math.floor((GH_Z0 + GH_Z1) / 2); // 98
  const roofHalfZ = Math.floor((GH_Z1 - GH_Z0) / 2) + 5; // 61
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = (EAVES - 3) + Math.floor(((roofHalfZ - dz) * (RIDGE - (EAVES - 3))) / roofHalfZ);
    g.box(GH_X0 - 5, ry, roofMidZ - dz, GH_X1 + 5, ry + 4, roofMidZ - dz, slateCopperRoof, 'tile');
    g.box(GH_X0 - 5, ry, roofMidZ + dz, GH_X1 + 5, ry + 4, roofMidZ + dz, slateCopperRoof, 'tile');
    if (ry > EAVES && dz <= roofHalfZ - 5) {
      g.box(GH_X0 + 5, EAVES, roofMidZ - dz, GH_X1 - 5, ry, roofMidZ - dz, timberDark, 'timber');
      g.box(GH_X0 + 5, EAVES, roofMidZ + dz, GH_X1 - 5, ry, roofMidZ + dz, timberDark, 'timber');
      g.box(GH_X0, EAVES + 1, roofMidZ - dz, GH_X0 + 4, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(GH_X0, EAVES + 1, roofMidZ + dz, GH_X0 + 4, ry, roofMidZ + dz, plaster, 'plaster');
      g.box(GH_X1 - 4, EAVES + 1, roofMidZ - dz, GH_X1, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(GH_X1 - 4, EAVES + 1, roofMidZ + dz, GH_X1, ry, roofMidZ + dz, plaster, 'plaster');
    }
  }
  // Verdigris-copper ridge crest
  g.box(GH_X0 - 6, RIDGE + 2, roofMidZ - 2, GH_X1 + 6, RIDGE + 5, roofMidZ + 2, verdCopper, 'metal');

  // South Central Cross-Gable Pediment & Gilded-Bronze Sword-and-Shield Guild Crest
  const gHalfX = 32;
  for (let dx = 0; dx <= gHalfX; dx += 1) {
    const ry = (EAVES - 3) + Math.floor(((gHalfX - dx) * (RIDGE - (EAVES - 3))) / gHalfX);
    g.box(MID - dx, ry, roofMidZ, MID - dx, ry + 4, GH_Z1 + 3, slateCopperRoof, 'tile');
    g.box(MID + dx, ry, roofMidZ, MID + dx, ry + 4, GH_Z1 + 3, slateCopperRoof, 'tile');
    if (ry > EAVES && dx <= gHalfX - 3) {
      g.box(MID - dx, EAVES, roofMidZ, MID - dx, ry, GH_Z1 - 5, timberDark, 'timber');
      g.box(MID + dx, EAVES, roofMidZ, MID + dx, ry, GH_Z1 - 5, timberDark, 'timber');
      g.box(MID - dx, EAVES + 1, GH_Z1 - 4, MID - dx, ry, GH_Z1, plaster, 'plaster');
      g.box(MID + dx, EAVES + 1, GH_Z1 - 4, MID + dx, ry, GH_Z1, plaster, 'plaster');
    }
  }
  // Monumental Gilded-Bronze Sword & Shield Emblem on South Cross-Gable
  g.box(MID - 10, 162, GH_Z1, MID + 10, 176, GH_Z1 + 2, ashlarDark, 'ashlar');
  g.box(MID - 8, 164, GH_Z1 + 2, MID + 8, 174, GH_Z1 + 3, gilded, 'metal');
  g.box(MID - 2, 157, GH_Z1 + 3, MID + 2, 182, GH_Z1 + 4, gilded, 'metal'); // vertical sword blade
  g.box(MID - 6, 177, GH_Z1 + 3, MID + 6, 179, GH_Z1 + 4, gilded, 'metal'); // sword crossguard

  // Central Octagonal Verdigris-Copper Bell-Watchtower Spire (centered on MID, roofMidZ)
  g.box(MID - 11, RIDGE - 3, roofMidZ - 11, MID + 11, 195, roofMidZ + 11, ashlarLt, 'ashlar');
  g.box(MID - 12, 194, roofMidZ - 12, MID + 12, 196, roofMidZ + 12, ashlarDark, 'ashlar');
  for (const [bx, bz] of [
    [MID - 10, roofMidZ - 10],
    [MID + 6, roofMidZ - 10],
    [MID - 10, roofMidZ + 6],
    [MID + 6, roofMidZ + 6],
  ]) {
    g.box(bx, 196, bz, bx + 4, 206, bz + 4, timberDark, 'timber');
  }
  g.box(MID - 11, 206, roofMidZ - 11, MID + 11, 208, roofMidZ + 11, gilded, 'metal');
  for (let sy = 209; sy <= SPIRE_TOP; sy += 1) {
    const r = Math.max(1, Math.floor(((SPIRE_TOP - sy) * 11) / (SPIRE_TOP - 208)));
    g.box(MID - r, sy, roofMidZ - r, MID + r, sy, roofMidZ + r, verdCopper, 'metal');
  }
  g.box(MID, SPIRE_TOP + 1, roofMidZ, MID, SPIRE_TOP + 6, roofMidZ, gilded, 'metal');

  // =========================================================================
  // 7. TWIN EAST & WEST ASHLAR HEARTH CHIMNEYS (TRUE HOLLOW FLUES)
  // =========================================================================
  for (const [cx0, cx1, fx0, fx1, fireX0, fireX1] of [
    [WCHIM_X0, WCHIM_X1, 25, 31, 31, 41],
    [ECHIM_X0, ECHIM_X1, 201, 207, 191, 201],
  ]) {
    g.box(cx0, 1, CHIM_Z0, cx1, CHIM_TOP, CHIM_Z1, ashlarMid, 'ashlar');
    g.box(cx0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, cx1 + 2, CHIM_TOP, CHIM_Z1 + 2, ashlarLt, 'ashlar');
    g.box(cx0 - 1, FLOOR2, CHIM_Z0 - 1, cx1 + 1, FLOOR2 + 2, CHIM_Z1 + 1, ashlarLt, 'ashlar');
    g.box(cx0 - 1, FLOOR3, CHIM_Z0 - 1, cx1 + 1, FLOOR3 + 2, CHIM_Z1 + 1, ashlarLt, 'ashlar');
    g.box(fireX0, 1, 93, fireX1, 22, 106, ashlarDark, 'ashlar');
    g.clearBox(fireX0, 4, 96, fireX1, 18, 103);
    g.box(fireX0 + 2, 3, 96, fireX1 - 2, 6, 103, emberGlow, 'emissive');
    g.clearBox(fx0, 13, 96, fx1, CHIM_TOP + 3, 103);
  }

  // =========================================================================
  // 8. 1F, 2F & 3F INTERIOR FURNISHINGS (Commission Counter, War Map, Archive)
  // =========================================================================
  // 1F Grand Commission & Appraisal Counter + warm brass lamps
  g.box(87, 1, 67, 145, 16, 80, oakPlank, 'timber');
  g.box(85, 17, 66, 147, 18, 82, gilded, 'metal');
  addSconce(g, 93, 19, 74, iron, gilded, lampGlow);
  addSconce(g, 138, 19, 74, iron, gilded, lampGlow);

  // 2F High Council War-Map Table & lamps
  g.box(90, FLOOR2 + 1, 87, 142, FLOOR2 + 14, 106, timberDark, 'timber');
  g.box(93, FLOOR2 + 15, 90, 139, FLOOR2 + 16, 103, verdCopper, 'metal');
  addSconce(g, MID, FLOOR2 + 17, 96, iron, gilded, lampGlow);

  // 3F Commander's Archive Charter Bookshelves & Reading Desk
  g.box(74, FLOOR3 + 1, GH_Z0 + 5, 158, FLOOR3 + 35, GH_Z0 + 13, timberDark, 'timber');
  g.box(77, FLOOR3 + 13, GH_Z0 + 13, 155, FLOOR3 + 16, GH_Z0 + 14, gilded, 'metal');
  g.box(93, FLOOR3 + 1, 103, 139, FLOOR3 + 14, 119, oakPlank, 'timber');
  addSconce(g, MID, FLOOR3 + 15, 111, iron, gilded, lampGlow);

  // =========================================================================
  // 9. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 9A. `guild_belfry_bell`: Swinging Gilded-Bronze Assembly Bell in Octagonal Belfry
  g.box(MID - 8, 205, roofMidZ - 1, MID + 8, 206, roofMidZ + 1, timberDark, 'timber');
  g.box(MID - 2, 202, roofMidZ - 2, MID + 2, 205, roofMidZ + 2, gilded, BELL_KEY);
  g.box(MID - 3, 199, roofMidZ - 3, MID + 3, 202, roofMidZ + 3, gilded, BELL_KEY);
  g.box(MID - 5, 197, roofMidZ - 5, MID + 5, 198, roofMidZ + 5, gilded, BELL_KEY);

  // 9B. `guild_portico_chandelier`: Grand Hall Forged-Iron & Gilded-Bronze Chandelier
  g.box(MID, 43, 109, MID, 49, 109, iron, 'metal');
  g.box(MID - 10, 40, 108, MID + 10, 42, 110, iron, CHANDELIER_KEY);
  g.box(MID - 1, 40, 99, MID + 1, 42, 119, iron, CHANDELIER_KEY);
  g.box(MID - 10, 43, 108, MID - 8, 45, 110, lampGlow, CHANDELIER_KEY);
  g.box(MID + 8, 43, 108, MID + 10, 45, 110, lampGlow, CHANDELIER_KEY);
  g.box(MID - 1, 43, 99, MID + 1, 45, 101, lampGlow, CHANDELIER_KEY);
  g.box(MID - 1, 43, 117, MID + 1, 45, 119, lampGlow, CHANDELIER_KEY);

  // =========================================================================
  // 10. RECESSED ARCHED LEADED WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmGuildGlass = 0xdfcd98;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    const cx = Math.round((wx0 + wx1) * 0.5);
    const frameFn = faceSign > 0 ? frontFrame : rearFrame;
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, ashlarLt, 'ashlar');
    // Sill & jamb relief
    g.box(wx0 - 3, wy0 - 3, wzWall - 2, wx1 + 3, wy0 - 1, wzWall + 3, ashlarDark, 'ashlar');
    archRing(frameFn, {
      center: cx,
      spring: wy1 - 7,
      radius: 11,
      thickness: 3,
      depth: 3,
      stone: ashlarLt,
      joint: ashlarDark,
      key: gilded,
    });
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX((wx0 + wx1) * 0.5), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.40,
    }));
  }

  // South 1F flanking portico (12 windows total preserved identically)
  carveWindowZ(49, 71, 16, 38, GH_Z1 - 2, 1);
  carveWindowZ(161, 183, 16, 38, GH_Z1 - 2, 1);
  // South 2F flanking Marshal Balcony door
  carveWindowZ(49, 71, FLOOR2 + 16, FLOOR2 + 38, GH_Z1 - 2, 1);
  carveWindowZ(161, 183, FLOOR2 + 16, FLOOR2 + 38, GH_Z1 - 2, 1);
  // South 3F Commander's Loft windows
  carveWindowZ(49, 71, FLOOR3 + 16, FLOOR3 + 38, GH_Z1 - 2, 1);
  carveWindowZ(105, 127, FLOOR3 + 16, FLOOR3 + 38, GH_Z1 - 2, 1);
  carveWindowZ(161, 183, FLOOR3 + 16, FLOOR3 + 38, GH_Z1 - 2, 1);
  // North 1F, 2F & 3F Council & Archive windows
  carveWindowZ(49, 71, 16, 38, GH_Z0 + 2, -1);
  carveWindowZ(161, 183, 16, 38, GH_Z0 + 2, -1);
  carveWindowZ(49, 71, FLOOR2 + 16, FLOOR2 + 38, GH_Z0 + 2, -1);
  carveWindowZ(161, 183, FLOOR2 + 16, FLOOR2 + 38, GH_Z0 + 2, -1);
  carveWindowZ(105, 127, FLOOR3 + 16, FLOOR3 + 38, GH_Z0 + 2, -1);

  // =========================================================================
  // 11. BRACKETED CRIMSON & ROYAL-BLUE GUILD BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [93, 139]) {
    g.box(bx - 5, 93, GH_Z1 + 17, bx + 5, 95, GH_Z1 + 18, iron, 'metal');
    g.box(bx - 3, 93, GH_Z1 + 14, bx - 3, 95, GH_Z1 + 18, iron, 'metal');
    g.box(bx + 3, 93, GH_Z1 + 14, bx + 3, 95, GH_Z1 + 18, iron, 'metal');
  }
  // West & East solid 2F flank piers North of chimneys
  g.box(GH_X0 - 5, 93, 58, GH_X0 - 4, 95, 70, iron, 'metal');
  g.box(GH_X0 - 5, 93, 59, GH_X0, 95, 60, iron, 'metal');
  g.box(GH_X0 - 5, 93, 68, GH_X0, 95, 69, iron, 'metal');

  g.box(GH_X1 + 4, 93, 58, GH_X1 + 5, 95, 70, iron, 'metal');
  g.box(GH_X1, 93, 59, GH_X1 + 5, 95, 60, iron, 'metal');
  g.box(GH_X1, 93, 68, GH_X1 + 5, 95, 69, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(93), toLocalY(93), toLocalZ(GH_Z1 + 18)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(139), toLocalY(93), toLocalZ(GH_Z1 + 18)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerRoyalBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X0 - 5), toLocalY(93), toLocalZ(64)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerRoyalBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X1 + 5), toLocalY(93), toLocalZ(64)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.22,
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
      if (buf && (buf.materialKey === BELL_KEY || buf.materialKey === CHANDELIER_KEY)) {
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,14.25,8.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.452,3.8,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.859,3.8,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.6555,"z":-1.5452,"hx":2.432,"hz":1.7923,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.6555,"z":1.8123,"hx":2.432,"hz":1.5253,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.6555,"z":0,"hx":2.432,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":7.6,"ceiling":3.62},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":3.3375,"floorY":7.6,"ceiling":3.62}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8707,0,-1.5452],[1.1963,0,-1.5452]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.6555,0,-0.4698],[2.6555,0,0.8971]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8707,3.8,0],[1.1963,3.8,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-0.8707,7.6,0],[1.1963,7.6,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.6555,0,-1.5452]},{"id":"target_f0_goods_vault","kind":"room","at":[2.6555,0,1.8123]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.452,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.6555,3.8,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.452,7.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.6555,7.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.2485,"z":-1.8122,"hx":2.839,"hz":1.5253,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.2485,"z":1.5453,"hx":2.839,"hz":1.7923,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.2485,"z":0,"hx":2.839,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":7.6,"ceiling":3.62},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.2485,"z":0,"hx":2.839,"hz":3.3375,"floorY":7.6,"ceiling":3.62}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.5219,0,-1.8122],[0.5451,0,-1.8122]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.2485,0,-0.897],[2.2485,0,0.4699]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.5219,3.8,0],[0.5451,3.8,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.5219,7.6,0],[0.5451,7.6,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.2485,0,-1.8122]},{"id":"target_f0_goods_vault","kind":"room","at":[2.2485,0,1.5453]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.859,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.2485,3.8,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.859,7.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.2485,7.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
