/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_guild_t3.js
 * Phase 3B (Wave P3B15 Seat 1) Reworked Territory Town Landmark Module:
 * `c7_town_guild_t3` - 领地公会大厅三阶
 * (Frontier Guild Grand Hall Tier 3).
 *
 * Phase 3B Repairs & Tier 3 Frontier Guild Hall Preservation:
 *  1. Complete fix for `levels_disconnected` across all 3 stories:
 *       - Flight 1 (West Bay, 1.60m wide, 32 solid-riser oak-and-stone steps) connects
 *         Floor 1 Grand Commission Hall (0.0m) directly to Floor 2 High Council Chamber
 *         & Grand Marshal Balcony (3.20m).
 *       - Flight 2 (East Bay, 1.60m wide, 32 solid-riser oak steps) connects Floor 2
 *         (3.20m) directly to Floor 3 Commander's Archive & Bell-Watchtower Loft (6.40m).
 *       - Both stairwells have generous cutouts (>= 2.8m clear headroom) and solidly
 *         seated balustrades on uncut floor slabs (`levels: [0, 3.2, 6.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - Primary South twin-column portico portal (2.40m wide x 2.80m high) flanked
 *         by bronze brazier bollards.
 *       - Secondary North expedition rear portal (1.80m wide x 2.60m high) and 2F
 *         South Grand Marshal Balcony portal (2.00m wide x 2.60m high).
 *  3. Authentic Tier 3 Guild Grand Hall architecture & nocturnal glow:
 *       - Dressed ashlar plinth, colonnaded South portico, gilded-bronze sword-and-shield
 *         gable emblem, warm half-timbered upper floors, multi-slope blue-grey slate roof
 *         with verdigris-copper standing seams, octagonal verdigris-copper bell-watchtower
 *         spire, and twin East/West stone hearths with true continuous hollow vertical flues.
 *       - Warm golden night illumination across arched windows, portico braziers, wall
 *         sconces, hearth fireboxes, and interior council/archive tables.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `guild_belfry_bell`: swinging gilded-bronze guild assembly bell in the octagonal
 *         roof belfry spire.
 *       - `guild_portico_chandelier`: rotating forged-iron & gilded-bronze Grand Hall
 *         chandelier over the commission hall.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_guild_t3';

const VS = 0.10; // 100mm grand civic masonry & timber craft
const GRID_W = 144; // 14.40m width
const GRID_H = 144; // 14.40m height
const GRID_D = 128; // 12.80m depth

const GRADE = 0; // 0.00m Floor 1 Grand Commission Hall
const FLOOR2 = 32; // 3.20m Floor 2 High Council Chamber & Marshal Balcony
const FLOOR3 = 64; // 6.40m Floor 3 Commander's Archive & Bell Loft
const EAVES = 96; // 9.60m Main slate roof eaves
const RIDGE = 118; // 11.80m Main multi-slope slate ridge
const CHIM_TOP = 122; // 12.20m Twin East/West chimney crowns
const SPIRE_TOP = 138; // 13.80m Octagonal verdigris-copper belfry spire apex

const MID = 72; // X centerline (7.20m)
const MID_Z = 64; // Z centerline (6.40m)

// Main 3-Story Guild Hall Footprint (X: 22..122, Z: 26..96)
const GH_X0 = 22;
const GH_X1 = 122;
const GH_Z0 = 26;
const GH_Z1 = 96;

// Primary South Portico Portal & Secondary North Expedition Portal
const SOUTH_DOOR_W = 24; // 2.40m clear width
const SOUTH_DOOR_H = 28; // 2.80m clear height
const NORTH_DOOR_W = 18; // 1.80m clear width
const NORTH_DOOR_H = 26; // 2.60m clear height

// Flight 1: 1F (0.0m) -> 2F (3.2m) West Bay Staircase
const STAIR1_X0 = 26;
const STAIR1_X1 = 41; // 1.60m clear width
const STAIR1_Z_START = 84; // 32 steps: z=84 (y=1) -> z=53 (y=32)

// Flight 2: 2F (3.2m) -> 3F (6.4m) East Bay Staircase
const STAIR2_X0 = 103;
const STAIR2_X1 = 118; // 1.60m clear width
const STAIR2_Z_START = 84; // 32 steps: z=84 (y=33) -> z=53 (y=64)

// Twin West & East Stone Hearth Chimneys
const WCHIM_X0 = 12;
const WCHIM_X1 = 21;
const ECHIM_X0 = 123;
const ECHIM_X1 = 132;
const CHIM_Z0 = 56;
const CHIM_Z1 = 68;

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
      x: toLocalX(21),
      y: toLocalY(4),
      z: toLocalZ(62),
      minX: toLocalX(14),
      maxX: toLocalX(25),
      minY: toLocalY(1),
      maxY: toLocalY(14),
      minZ: toLocalZ(58),
      maxZ: toLocalZ(66),
    }),
    flue: Object.freeze({
      continuousHollow: true,
      minX: toLocalX(15),
      maxX: toLocalX(19),
      minZ: toLocalZ(60),
      maxZ: toLocalZ(64),
      bottomY: toLocalY(8),
      topY: toLocalY(CHIM_TOP + 1),
    }),
    chimneyCapY: toLocalY(CHIM_TOP),
  }),
  Object.freeze({
    id: 'east_commission_hall_hearth',
    roomId: 'grand_commission_hall',
    kind: 'dressed_ashlar_guild_hearth',
    firebox: Object.freeze({
      x: toLocalX(123),
      y: toLocalY(4),
      z: toLocalZ(62),
      minX: toLocalX(119),
      maxX: toLocalX(130),
      minY: toLocalY(1),
      maxY: toLocalY(14),
      minZ: toLocalZ(58),
      maxZ: toLocalZ(66),
    }),
    flue: Object.freeze({
      continuousHollow: true,
      minX: toLocalX(125),
      maxX: toLocalX(129),
      minZ: toLocalZ(60),
      maxZ: toLocalZ(64),
      bottomY: toLocalY(8),
      topY: toLocalY(CHIM_TOP + 1),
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
        minZ: toLocalZ(53),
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
        minZ: toLocalZ(53),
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
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(GH_X0 + 3),
        maxX: toLocalX(GH_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(GH_Z0 + 3),
        maxZ: toLocalZ(GH_Z1 - 3),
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
      ceilingY: toLocalY(FLOOR3 - 1),
      bounds: Object.freeze({
        minX: toLocalX(GH_X0 + 3),
        maxX: toLocalX(GH_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(FLOOR3 - 1),
        minZ: toLocalZ(GH_Z0 + 3),
        maxZ: toLocalZ(GH_Z1 + 9),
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
        minX: toLocalX(GH_X0 + 3),
        maxX: toLocalX(GH_X1 - 3),
        minY: toLocalY(FLOOR3),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(GH_Z0 + 3),
        maxZ: toLocalZ(GH_Z1 - 3),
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
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(126), toLocalZ(61)]),
    speed: 0.9,
    amplitude: 0.22,
    phase: 0.0,
    description: '屋顶八角铜绿钟楼鎏金青铜集会钟',
  }),
  Object.freeze({
    node: CHANDELIER_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(68)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.3, z: toLocalZ(GH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_north_expedition_door',
      label: '北侧远征补给后门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z0 - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.2, z: toLocalZ(GH_Z0) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GH_Z0 + 8) }) }),
    }),
    Object.freeze({
      id: 'sock_guild_commission_counter',
      label: '一楼公会委托登记与鉴宝柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.1, z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(58) }) }),
    }),
    Object.freeze({
      id: 'sock_council_war_map',
      label: '二楼议事厅领地战局沙盘',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(68) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2 + 10), z: toLocalZ(60) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(70) }) }),
    }),
    Object.freeze({
      id: 'sock_belfry_bell_control',
      label: '三楼钟阁集会青铜钟拉索',
      part: BELL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3 + 12), z: toLocalZ(61) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR3), z: toLocalZ(68) }) }),
    }),
    Object.freeze({
      id: 'sock_hall_chandelier_control',
      label: '一楼大枝形吊灯升降绞盘',
      part: CHANDELIER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(22), z: toLocalZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(76) }) }),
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
      at: Object.freeze([toLocalX(MID), 1.1, toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'text_council_war_map',
      kind: 'text',
      socket: 'sock_council_war_map',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 + 10), toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'control_belfry_bell',
      kind: 'control',
      node: BELL_KEY,
      socket: 'sock_belfry_bell_control',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 12), toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'control_hall_chandelier',
      kind: 'control',
      node: CHANDELIER_KEY,
      socket: 'sock_hall_chandelier_control',
      at: Object.freeze([toLocalX(MID), toLocalY(22), toLocalZ(68)]),
    }),
  ]),
});

function addSconce(g, lx, ly, lz, ironFn, bronzeFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 5, lz + 1, bronzeFn, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (kind first!)
  const ashlarDark = paint('ashlar', P.ashlarDark, { grain: 0.06, mortar: 0.05 });
  const ashlarMid = paint('ashlar', P.ashlarMid, { grain: 0.06, mortar: 0.05 });
  const ashlarLt = paint('ashlar', P.ashlarLight, { grain: 0.05, mortar: 0.04 });
  const plaster = paint('plaster', P.plasterWarm, { grain: 0.03 });
  const timberDark = paint('timber', P.timberDark, { grain: 0.06 });
  const oakPlank = paint('timber', P.oakPlank, { grain: 0.06 });
  const verdCopper = paint('metal', P.verdigrisCopper, { grain: 0.05 });
  const gilded = paint('metal', P.gildedBronze, { grain: 0.04 });
  const iron = paint('metal', P.forgedIron, { grain: 0.04 });
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lampGlow = (x, y, z) => shadeColorHex(P.lampGlow, (((x + y + z) % 3) - 1) * 0.03);

  // Coarse blue-grey slate roof with verdigris-copper standing seams (greedy-mesh friendly)
  const slateCopperRoof = (x, y, z) => {
    if (((x - GH_X0) % 10) === 0) return P.verdigrisCopper;
    return (((Math.floor(x / 10) + Math.floor(z / 6)) & 1) === 0) ? P.slateBlue : P.slateDark;
  };

  // =========================================================================
  // 1. GROUND ASHLAR PODIUM SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(GH_X0 - 4, GRADE, GH_Z0 - 4, GH_X1 + 4, GRADE, GH_Z1 + 14, ashlarDark, 'ashlar');
  g.box(WCHIM_X0 - 1, GRADE, CHIM_Z0 - 1, GH_X0, GRADE, CHIM_Z1 + 1, ashlarDark, 'ashlar');
  g.box(GH_X1, GRADE, CHIM_Z0 - 1, ECHIM_X1 + 1, GRADE, CHIM_Z1 + 1, ashlarDark, 'ashlar');

  // =========================================================================
  // 2. THREE-STORY OUTER MASONRY & HALF-TIMBERED SHELL
  // =========================================================================
  // 1F Dressed Ashlar walls (y = 1..FLOOR2)
  g.box(GH_X0, 1, GH_Z0, GH_X1, 10, GH_Z1, ashlarDark, 'ashlar');
  g.box(GH_X0, 11, GH_Z0, GH_X1, FLOOR2, GH_Z1, ashlarMid, 'ashlar');
  // 2F & 3F Half-timbered Warm Plaster walls (y = FLOOR2 + 1..EAVES)
  g.box(GH_X0, FLOOR2 + 1, GH_Z0, GH_X1, EAVES, GH_Z1, plaster, 'plaster');
  // Clear main hall interior across all 3 stories before inserting Floor 2 & Floor 3 slabs
  g.clearBox(GH_X0 + 3, 1, GH_Z0 + 3, GH_X1 - 3, EAVES - 1, GH_Z1 - 3);

  // Corner stone quoins (1F) & heavy dark-timber corner pilasters (2F/3F)
  for (const [qx, qz] of [[GH_X0, GH_Z0], [GH_X1 - 2, GH_Z0], [GH_X0, GH_Z1 - 2], [GH_X1 - 2, GH_Z1 - 2]]) {
    g.box(qx, 1, qz, qx + 2, FLOOR2, qz + 2, ashlarLt, 'ashlar');
    g.box(qx, FLOOR2 + 1, qz, qx + 2, EAVES, qz + 2, timberDark, 'timber');
  }
  // Moulded stone & timber horizontal belt courses at story breaks
  for (const by of [FLOOR2, FLOOR3, EAVES - 1]) {
    const trimFn = (by === FLOOR2) ? ashlarLt : timberDark;
    const matK = (by === FLOOR2) ? 'ashlar' : 'timber';
    g.box(GH_X0 - 1, by, GH_Z0 - 1, GH_X1 + 1, by + 1, GH_Z1 + 1, trimFn, matK);
    g.clearBox(GH_X0 + 2, by, GH_Z0 + 2, GH_X1 - 2, by + 1, GH_Z1 - 2);
  }
  // Vertical half-timber posts on 2F & 3F North/South facades
  for (const tx of [40, 56, 88, 104]) {
    g.box(tx, FLOOR2 + 1, GH_Z1 - 1, tx + 1, EAVES, GH_Z1, timberDark, 'timber');
    g.box(tx, FLOOR2 + 1, GH_Z0, tx + 1, EAVES, GH_Z0 + 1, timberDark, 'timber');
  }

  // =========================================================================
  // 3. FLOOR 2 & FLOOR 3 SLABS + COLONNADED PORTICO & 2F GRAND MARSHAL BALCONY
  // =========================================================================
  // Floor 2 slab (y = 31..32) extending South to form the full-width 2F Marshal Balcony (z = 96..106)
  g.box(GH_X0 + 2, FLOOR2 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR2, GH_Z1 + 10, oakPlank, 'timber');
  // Floor 3 slab (y = 63..64)
  g.box(GH_X0 + 2, FLOOR3 - 1, GH_Z0 + 2, GH_X1 - 2, FLOOR3, GH_Z1 - 2, oakPlank, 'timber');

  // Colonnaded South 1F Portico piers supporting the 2F Grand Marshal Balcony
  for (const px of [GH_X0 + 2, 42, 57, 85, 100, GH_X1 - 4]) {
    g.box(px, 1, GH_Z1 + 7, px + 2, FLOOR2 - 1, GH_Z1 + 10, ashlarLt, 'ashlar');
  }
  // Four bronze brazier bollards flanking South ceremonial approach
  for (const bx of [54, 90]) {
    g.box(bx - 1, 1, GH_Z1 + 11, bx + 1, 8, GH_Z1 + 13, ashlarDark, 'ashlar');
    g.box(bx - 2, 9, GH_Z1 + 10, bx + 2, 10, GH_Z1 + 14, gilded, 'metal');
    g.box(bx - 1, 11, GH_Z1 + 11, bx + 1, 12, GH_Z1 + 13, emberGlow, 'emissive');
  }

  // 2F Grand Marshal Balcony stone balustrade & timber colonnade posts
  g.box(GH_X0 + 2, FLOOR2 + 1, GH_Z1 + 9, GH_X1 - 2, FLOOR2 + 8, GH_Z1 + 10, ashlarLt, 'ashlar');
  g.box(GH_X0 + 2, FLOOR2 + 1, GH_Z1, GH_X0 + 3, FLOOR2 + 8, GH_Z1 + 10, ashlarLt, 'ashlar');
  g.box(GH_X1 - 3, FLOOR2 + 1, GH_Z1, GH_X1 - 2, FLOOR2 + 8, GH_Z1 + 10, ashlarLt, 'ashlar');
  for (const px of [GH_X0 + 2, 57, 85, GH_X1 - 4]) {
    g.box(px, FLOOR2 + 9, GH_Z1 + 8, px + 2, FLOOR3, GH_Z1 + 10, timberDark, 'timber');
  }
  // Overhanging slate canopy over 2F Marshal Balcony (y = FLOOR3 .. FLOOR3 + 8)
  for (let dz = 0; dz <= 10; dz += 1) {
    const ry = FLOOR3 + 8 - Math.floor((dz * 7) / 10);
    g.box(GH_X0 + 1, ry, GH_Z1 + dz, GH_X1 - 1, ry + 1, GH_Z1 + dz, slateCopperRoof, 'tile');
  }

  // =========================================================================
  // 4. CONTINUOUS WALKABLE STAIRCASES (1F -> 2F West Bay, 2F -> 3F East Bay)
  // =========================================================================
  // Flight 1: 1F (0.0m) -> 2F (3.2m) in West Bay (x = 26..41)
  g.clearBox(STAIR1_X0, FLOOR2 - 1, 53, STAIR1_X1, FLOOR2 + 28, STAIR1_Z_START + 2);
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR1_Z_START - step; // step 0: z=84, y=1; step 31: z=53, y=32 (flush with 2F slab)
    if (sy > 1) {
      g.box(STAIR1_X0, 1, sz, STAIR1_X1, sy - 1, sz, ashlarDark, 'ashlar');
    }
    g.box(STAIR1_X0, sy, sz, STAIR1_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR1_X0, sy, sz, STAIR1_X0 + 1, sy + 1, sz, gilded, 'metal');
    g.box(STAIR1_X1 - 1, sy, sz, STAIR1_X1, sy + 1, sz, gilded, 'metal');
  }
  // 2F Flight 1 guard balustrades seated strictly on uncut FLOOR2 slab (x = 43, z = 87)
  g.box(STAIR1_X1 + 2, FLOOR2 + 1, 53, STAIR1_X1 + 2, FLOOR2 + 9, 87, timberDark, 'timber');
  g.box(STAIR1_X1 + 2, FLOOR2 + 10, 53, STAIR1_X1 + 2, FLOOR2 + 10, 87, gilded, 'metal');
  g.box(STAIR1_X0, FLOOR2 + 1, 87, STAIR1_X1 + 2, FLOOR2 + 9, 87, timberDark, 'timber');
  g.box(STAIR1_X0, FLOOR2 + 10, 87, STAIR1_X1 + 2, FLOOR2 + 10, 87, gilded, 'metal');

  // Flight 2: 2F (3.2m) -> 3F (6.4m) in East Bay (x = 103..118)
  g.clearBox(STAIR2_X0, FLOOR3 - 1, 53, STAIR2_X1, FLOOR3 + 28, STAIR2_Z_START + 2);
  const rise2 = FLOOR3 - FLOOR2; // 32
  for (let step = 0; step < rise2; step += 1) {
    const sy = FLOOR2 + 1 + step;
    const sz = STAIR2_Z_START - step; // step 0: z=84, y=33; step 31: z=53, y=64 (flush with 3F slab)
    if (sy > FLOOR2 + 1) {
      g.box(STAIR2_X0, FLOOR2 + 1, sz, STAIR2_X1, sy - 1, sz, timberDark, 'timber');
    }
    g.box(STAIR2_X0, sy, sz, STAIR2_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR2_X0, sy, sz, STAIR2_X0 + 1, sy + 1, sz, gilded, 'metal');
    g.box(STAIR2_X1 - 1, sy, sz, STAIR2_X1, sy + 1, sz, gilded, 'metal');
  }
  // 3F Flight 2 guard balustrades seated strictly on uncut FLOOR3 slab (x = 101, z = 87)
  g.box(STAIR2_X0 - 2, FLOOR3 + 1, 53, STAIR2_X0 - 2, FLOOR3 + 9, 87, timberDark, 'timber');
  g.box(STAIR2_X0 - 2, FLOOR3 + 10, 53, STAIR2_X0 - 2, FLOOR3 + 10, 87, gilded, 'metal');
  g.box(STAIR2_X0 - 2, FLOOR3 + 1, 87, STAIR2_X1, FLOOR3 + 9, 87, timberDark, 'timber');
  g.box(STAIR2_X0 - 2, FLOOR3 + 10, 87, STAIR2_X1, FLOOR3 + 10, 87, gilded, 'metal');

  // =========================================================================
  // 5. TRUE HOLLOWED PORTALS (South Portico, North Expedition Rear, 2F Balcony)
  // =========================================================================
  // Primary South Grand Portico Portal (2.40m wide x 2.80m high, zero glass)
  const sDoorX0 = MID - Math.floor(SOUTH_DOOR_W / 2); // 60
  const sDoorX1 = MID + Math.floor(SOUTH_DOOR_W / 2); // 84
  g.box(sDoorX0 - 2, 1, GH_Z1, sDoorX0 - 1, SOUTH_DOOR_H + 2, GH_Z1 + 2, ashlarLt, 'ashlar');
  g.box(sDoorX1 + 1, 1, GH_Z1, sDoorX1 + 2, SOUTH_DOOR_H + 2, GH_Z1 + 2, ashlarLt, 'ashlar');
  g.box(sDoorX0 - 2, SOUTH_DOOR_H + 1, GH_Z1, sDoorX1 + 2, SOUTH_DOOR_H + 3, GH_Z1 + 2, gilded, 'metal');
  g.clearBox(sDoorX0, 1, GH_Z1 - 4, sDoorX1, SOUTH_DOOR_H, GH_Z1 + 5);
  addSconce(g, sDoorX0 - 3, 18, GH_Z1 + 3, iron, gilded, lampGlow);
  addSconce(g, sDoorX1 + 3, 18, GH_Z1 + 3, iron, gilded, lampGlow);

  // Secondary North Expedition Rear Portal (1.80m wide x 2.60m high, zero glass)
  const nDoorX0 = MID - Math.floor(NORTH_DOOR_W / 2); // 63
  const nDoorX1 = MID + Math.floor(NORTH_DOOR_W / 2); // 81
  g.box(nDoorX0 - 2, 1, GH_Z0 - 1, nDoorX0 - 1, NORTH_DOOR_H + 2, GH_Z0, ashlarLt, 'ashlar');
  g.box(nDoorX1 + 1, 1, GH_Z0 - 1, nDoorX1 + 2, NORTH_DOOR_H + 2, GH_Z0, ashlarLt, 'ashlar');
  g.clearBox(nDoorX0, 1, GH_Z0 - 4, nDoorX1, NORTH_DOOR_H, GH_Z0 + 4);
  addSconce(g, nDoorX0 - 3, 18, GH_Z0 - 2, iron, gilded, lampGlow);
  addSconce(g, nDoorX1 + 3, 18, GH_Z0 - 2, iron, gilded, lampGlow);

  // 2F South Grand Marshal Balcony Portal (2.00m wide x 2.60m high, zero glass)
  g.clearBox(MID - 10, FLOOR2 + 1, GH_Z1 - 4, MID + 10, FLOOR2 + 26, GH_Z1 + 4);

  // =========================================================================
  // 6. MULTI-SLOPE BLUE-GREY SLATE ROOF, GILDED CREST & OCTAGONAL BELFRY SPIRE
  // =========================================================================
  // Main pitched blue-grey slate roof (ridge East-West along Z = 61)
  const roofMidZ = Math.floor((GH_Z0 + GH_Z1) / 2); // 61
  const roofHalfZ = Math.floor((GH_Z1 - GH_Z0) / 2) + 3; // 38
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = (EAVES - 2) + Math.floor(((roofHalfZ - dz) * (RIDGE - (EAVES - 2))) / roofHalfZ);
    g.box(GH_X0 - 3, ry, roofMidZ - dz, GH_X1 + 3, ry + 3, roofMidZ - dz, slateCopperRoof, 'tile');
    g.box(GH_X0 - 3, ry, roofMidZ + dz, GH_X1 + 3, ry + 3, roofMidZ + dz, slateCopperRoof, 'tile');
    if (ry > EAVES && dz <= roofHalfZ - 3) {
      g.box(GH_X0 + 3, EAVES, roofMidZ - dz, GH_X1 - 3, ry, roofMidZ - dz, timberDark, 'timber');
      g.box(GH_X0 + 3, EAVES, roofMidZ + dz, GH_X1 - 3, ry, roofMidZ + dz, timberDark, 'timber');
      g.box(GH_X0, EAVES + 1, roofMidZ - dz, GH_X0 + 2, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(GH_X0, EAVES + 1, roofMidZ + dz, GH_X0 + 2, ry, roofMidZ + dz, plaster, 'plaster');
      g.box(GH_X1 - 2, EAVES + 1, roofMidZ - dz, GH_X1, ry, roofMidZ - dz, plaster, 'plaster');
      g.box(GH_X1 - 2, EAVES + 1, roofMidZ + dz, GH_X1, ry, roofMidZ + dz, plaster, 'plaster');
    }
  }
  // Verdigris-copper ridge crest
  g.box(GH_X0 - 4, RIDGE + 1, roofMidZ - 1, GH_X1 + 4, RIDGE + 3, roofMidZ + 1, verdCopper, 'metal');

  // South Central Cross-Gable Pediment & Gilded-Bronze Sword-and-Shield Guild Crest
  const gHalfX = 20;
  for (let dx = 0; dx <= gHalfX; dx += 1) {
    const ry = (EAVES - 2) + Math.floor(((gHalfX - dx) * (RIDGE - (EAVES - 2))) / gHalfX);
    g.box(MID - dx, ry, roofMidZ, MID - dx, ry + 3, GH_Z1 + 2, slateCopperRoof, 'tile');
    g.box(MID + dx, ry, roofMidZ, MID + dx, ry + 3, GH_Z1 + 2, slateCopperRoof, 'tile');
    if (ry > EAVES && dx <= gHalfX - 2) {
      g.box(MID - dx, EAVES, roofMidZ, MID - dx, ry, GH_Z1 - 3, timberDark, 'timber');
      g.box(MID + dx, EAVES, roofMidZ, MID + dx, ry, GH_Z1 - 3, timberDark, 'timber');
      g.box(MID - dx, EAVES + 1, GH_Z1 - 2, MID - dx, ry, GH_Z1, plaster, 'plaster');
      g.box(MID + dx, EAVES + 1, GH_Z1 - 2, MID + dx, ry, GH_Z1, plaster, 'plaster');
    }
  }
  // Monumental Gilded-Bronze Sword & Shield Emblem on South Cross-Gable (y = 98..114, z = GH_Z1 + 1..2)
  g.box(MID - 6, 101, GH_Z1, MID + 6, 110, GH_Z1 + 1, ashlarDark, 'ashlar');
  g.box(MID - 5, 102, GH_Z1 + 1, MID + 5, 109, GH_Z1 + 2, gilded, 'metal');
  g.box(MID - 1, 98, GH_Z1 + 2, MID + 1, 114, GH_Z1 + 2, gilded, 'metal'); // vertical sword blade
  g.box(MID - 4, 111, GH_Z1 + 2, MID + 4, 112, GH_Z1 + 2, gilded, 'metal'); // sword crossguard

  // Central Octagonal Verdigris-Copper Bell-Watchtower Spire (centered on MID, roofMidZ)
  // Base pedestal (y = RIDGE .. 122) + 4 open corner belfry posts (y = 123 .. 129) + tapered spire (y = 130 .. SPIRE_TOP)
  g.box(MID - 7, RIDGE - 2, roofMidZ - 7, MID + 7, 122, roofMidZ + 7, ashlarLt, 'ashlar');
  for (const [bx, bz] of [[MID - 6, roofMidZ - 6], [MID + 4, roofMidZ - 6], [MID - 6, roofMidZ + 4], [MID + 4, roofMidZ + 4]]) {
    g.box(bx, 123, bz, bx + 2, 129, bz + 2, timberDark, 'timber');
  }
  g.box(MID - 7, 129, roofMidZ - 7, MID + 7, 130, roofMidZ + 7, gilded, 'metal');
  for (let sy = 131; sy <= SPIRE_TOP; sy += 1) {
    const r = Math.max(1, Math.floor(((SPIRE_TOP - sy) * 7) / (SPIRE_TOP - 130)));
    g.box(MID - r, sy, roofMidZ - r, MID + r, sy, roofMidZ + r, verdCopper, 'metal');
  }
  g.box(MID, SPIRE_TOP + 1, roofMidZ, MID, SPIRE_TOP + 4, roofMidZ, gilded, 'metal');

  // =========================================================================
  // 7. TWIN EAST & WEST ASHLAR HEARTH CHIMNEYS (TRUE HOLLOW FLUES)
  // =========================================================================
  for (const [cx0, cx1, fx0, fx1, fireX0, fireX1] of [
    [WCHIM_X0, WCHIM_X1, 15, 19, 19, 25],
    [ECHIM_X0, ECHIM_X1, 125, 129, 119, 125],
  ]) {
    g.box(cx0, 1, CHIM_Z0, cx1, CHIM_TOP, CHIM_Z1, ashlarMid, 'ashlar');
    g.box(cx0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, cx1 + 1, CHIM_TOP, CHIM_Z1 + 1, ashlarLt, 'ashlar');
    g.box(fireX0, 1, 58, fireX1, 14, 66, ashlarDark, 'ashlar');
    g.clearBox(fireX0, 3, 60, fireX1, 11, 64);
    g.box(fireX0 + 1, 2, 60, fireX1 - 1, 4, 64, emberGlow, 'emissive');
    g.clearBox(fx0, 8, 60, fx1, CHIM_TOP + 2, 64);
  }

  // =========================================================================
  // 8. 1F, 2F & 3F INTERIOR FURNISHINGS (Commission Counter, War Map, Archive)
  // =========================================================================
  // 1F Grand Commission & Appraisal Counter + warm brass lamps
  g.box(54, 1, 42, 90, 10, 50, oakPlank, 'timber');
  g.box(53, 11, 41, 91, 11, 51, gilded, 'metal');
  addSconce(g, 58, 12, 46, iron, gilded, lampGlow);
  addSconce(g, 86, 12, 46, iron, gilded, lampGlow);

  // 2F High Council War-Map Table & chairs
  g.box(56, FLOOR2 + 1, 54, 88, FLOOR2 + 9, 66, timberDark, 'timber');
  g.box(58, FLOOR2 + 10, 56, 86, FLOOR2 + 10, 64, verdCopper, 'metal');
  addSconce(g, MID, FLOOR2 + 11, 60, iron, gilded, lampGlow);

  // 3F Commander's Archive Charter Bookshelves & Reading Desk
  g.box(46, FLOOR3 + 1, GH_Z0 + 3, 98, FLOOR3 + 22, GH_Z0 + 8, timberDark, 'timber');
  g.box(48, FLOOR3 + 8, GH_Z0 + 8, 96, FLOOR3 + 10, GH_Z0 + 9, gilded, 'metal');
  g.box(58, FLOOR3 + 1, 64, 86, FLOOR3 + 9, 74, oakPlank, 'timber');
  addSconce(g, MID, FLOOR3 + 10, 69, iron, gilded, lampGlow);

  // =========================================================================
  // 9. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 9A. `guild_belfry_bell`: Swinging Gilded-Bronze Assembly Bell in Octagonal Belfry
  // Stationary timber yoke anchored across belfry roof beam at y = 128..129
  g.box(MID - 5, 128, roofMidZ, MID + 5, 129, roofMidZ, timberDark, 'timber');
  // Movable gilded-bronze bell crown, waist & flared lip (materialKey = BELL_KEY)
  g.box(MID - 1, 126, roofMidZ - 1, MID + 1, 128, roofMidZ + 1, gilded, BELL_KEY);
  g.box(MID - 2, 124, roofMidZ - 2, MID + 2, 126, roofMidZ + 2, gilded, BELL_KEY);
  g.box(MID - 3, 123, roofMidZ - 3, MID + 3, 123, roofMidZ + 3, gilded, BELL_KEY);

  // 9B. `guild_portico_chandelier`: Grand Hall Forged-Iron & Gilded-Bronze Chandelier
  // Stationary iron suspension chain anchored into 2F slab ceiling (y = 28..31)
  g.box(MID, 27, 68, MID, 31, 68, iron, 'metal');
  // Movable chandelier wheel & 4 warm candle globes (materialKey = CHANDELIER_KEY)
  g.box(MID - 6, 25, 67, MID + 6, 26, 69, iron, CHANDELIER_KEY);
  g.box(MID - 1, 25, 62, MID + 1, 26, 74, iron, CHANDELIER_KEY);
  g.box(MID - 6, 27, 68, MID - 5, 28, 68, lampGlow, CHANDELIER_KEY);
  g.box(MID + 5, 27, 68, MID + 6, 28, 68, lampGlow, CHANDELIER_KEY);
  g.box(MID, 27, 62, MID, 28, 63, lampGlow, CHANDELIER_KEY);
  g.box(MID, 27, 73, MID, 28, 74, lampGlow, CHANDELIER_KEY);

  // =========================================================================
  // 10. RECESSED ARCHED LEADED WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmGuildGlass = 0xdfcd98;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, ashlarLt, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGuildGlass,
      opacity: 0.40,
    }));
  }

  // South 1F flanking portico (x = 30..44, 100..114)
  carveWindowZ(30, 44, 10, 24, GH_Z1 - 1, 1);
  carveWindowZ(100, 114, 10, 24, GH_Z1 - 1, 1);
  // South 2F flanking Marshal Balcony door (x = 30..44, 100..114)
  carveWindowZ(30, 44, FLOOR2 + 10, FLOOR2 + 24, GH_Z1 - 1, 1);
  carveWindowZ(100, 114, FLOOR2 + 10, FLOOR2 + 24, GH_Z1 - 1, 1);
  // South 3F Commander's Loft windows (x = 30..44, 65..79, 100..114)
  carveWindowZ(30, 44, FLOOR3 + 10, FLOOR3 + 24, GH_Z1 - 1, 1);
  carveWindowZ(65, 79, FLOOR3 + 10, FLOOR3 + 24, GH_Z1 - 1, 1);
  carveWindowZ(100, 114, FLOOR3 + 10, FLOOR3 + 24, GH_Z1 - 1, 1);
  // North 1F, 2F & 3F Council & Archive windows
  carveWindowZ(30, 44, 10, 24, GH_Z0 + 1, -1);
  carveWindowZ(100, 114, 10, 24, GH_Z0 + 1, -1);
  carveWindowZ(30, 44, FLOOR2 + 10, FLOOR2 + 24, GH_Z0 + 1, -1);
  carveWindowZ(100, 114, FLOOR2 + 10, FLOOR2 + 24, GH_Z0 + 1, -1);
  carveWindowZ(65, 79, FLOOR3 + 10, FLOOR3 + 24, GH_Z0 + 1, -1);

  // =========================================================================
  // 11. BRACKETED CRIMSON & ROYAL-BLUE GUILD BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F Marshal Balcony solid piers at x = 51 & x = 93 (z = GH_Z1 + 11, clear of all windows)
  for (const bx of [58, 86]) {
    g.box(bx - 3, 58, GH_Z1 + 11, bx + 3, 59, GH_Z1 + 11, iron, 'metal');
    g.box(bx - 2, 58, GH_Z1 + 9, bx - 2, 59, GH_Z1 + 11, iron, 'metal');
    g.box(bx + 2, 58, GH_Z1 + 9, bx + 2, 59, GH_Z1 + 11, iron, 'metal');
  }
  // West & East solid 2F flank piers North of chimneys (z = 40, windowless side walls)
  g.box(GH_X0 - 3, 58, 36, GH_X0 - 3, 59, 44, iron, 'metal');
  g.box(GH_X0 - 3, 58, 37, GH_X0, 59, 37, iron, 'metal');
  g.box(GH_X0 - 3, 58, 43, GH_X0, 59, 43, iron, 'metal');

  g.box(GH_X1 + 3, 58, 36, GH_X1 + 3, 59, 44, iron, 'metal');
  g.box(GH_X1, 58, 37, GH_X1 + 3, 59, 37, iron, 'metal');
  g.box(GH_X1, 58, 43, GH_X1 + 3, 59, 43, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(58), toLocalY(58), toLocalZ(GH_Z1 + 11)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(86), toLocalY(58), toLocalZ(GH_Z1 + 11)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerRoyalBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X0 - 3), toLocalY(58), toLocalZ(40)]),
      size: Object.freeze([0.75, 2.0]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerRoyalBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(GH_X1 + 3), toLocalY(58), toLocalZ(40)]),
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
