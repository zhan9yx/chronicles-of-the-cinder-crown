/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_forester_antler_trophy_cabin.js
 * Phase 3B (Wave P3B13 Seat 3) Reworked Rural Building Module:
 * `c5_rur_forester_antler_trophy_cabin` - 护林人鹿角木屋
 * (Woodland Antler-Trophy Forester Log Cabin).
 *
 * Phase 3B Repairs & Woodland Forester Cabin Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.60m-wide 34-step solid-riser pine staircase along the East
 *         cabin bay ascending from Floor 1 hearth & hunting hall (0.0m) directly to
 *         Floor 2 antler-trophy & pelt loft (3.40m) with generous stairwell cutout,
 *         >= 3.0m clear headroom, and solidly seated timber balustrades on uncut 2F
 *         slab (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - Primary South log cabin entrance (2.00m wide x 2.60m high) opening onto
 *         the covered timber porch, plus open interior doorway into the West stone
 *         smokehouse annex.
 *  3. Authentic woodland log cabin craft & warm nocturnal hearth glow:
 *       - Saddle-notched pine log walls with protruding corner log ends, mossy
 *         fieldstone plinth, monumental branching ivory snow-stag antler trophy
 *         crest over the South gable, tapered North fieldstone hearth chimney with
 *         glowing log fire & true continuous hollow vertical smoke flue, mossy
 *         pine-shingle pitched roof, East pelt-tanning frame, firewood rack, and
 *         dry-carved granite hound drinking trough (zero baked water voxels).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `forester_porch_lantern`: swaying forged-iron porch lantern suspended over
 *         the South cabin steps.
 *       - `forester_weathervane_stag`: rotating forged-iron stag weathervane crowning
 *         the South gable ridge.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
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

export const entryId = 'c5_rur_forester_antler_trophy_cabin';

const OLD_VS = 0.10;
const VS = 0.0625; // 62.5mm unified Variant B rural log & fieldstone craft
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const GRID_W = 132; // 13.20m width (coarse blueprint coords)
const GRID_H = 112; // 11.20m height
const GRID_D = 120; // 12.00m depth
const FINE_W = Math.round(GRID_W * SCALE); // 211
const FINE_H = Math.round(GRID_H * SCALE); // 179
const FINE_D = Math.round(GRID_D * SCALE); // 192

const GRADE = 0; // 0.00m grounded fieldstone slab
const FLOOR2 = 34; // 3.40m 2F antler-trophy & ranger loft deck
const EAVES = 66; // 6.60m cabin eave plate
const RIDGE = 94; // 9.40m steep mossy shingle roof ridge
const CHIM_TOP = 104; // 10.40m North fieldstone chimney cap

const MID = 66; // X centerline (6.60m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Log Cabin Bounds (X: 34..106, Z: 28..92)
const CB_X0 = 34;
const CB_X1 = 106;
const CB_Z0 = 28;
const CB_Z1 = 92;
const CBCX = 70; // Main cabin X center

// West Stone Smokehouse Curing Annex (X: 14..36, Z: 38..80)
const SM_X0 = 14;
const SM_X1 = 36;
const SM_Z0 = 38;
const SM_Z1 = 80;

// Primary South Cabin Portal (centered at CBCX = 70)
const DOOR_W = 20; // 2.00m clear width
const DOOR_H = 26; // 2.60m clear height

// East Interior Pine Staircase (1F -> 2F)
const STAIR_X0 = 86;
const STAIR_X1 = 101; // 1.60m clear width
const STAIR_Z_START = 84; // 34 steps: z=84 (y=1) -> z=51 (y=34)

// North Fieldstone Hearth & Hollow-Flue Chimney Stack
const CHIM_X0 = 64;
const CHIM_X1 = 76;
const CHIM_Z0 = 18;
const CHIM_Z1 = 29;
const FLUE_X0 = 68;
const FLUE_X1 = 72;
const FLUE_Z0 = 21;
const FLUE_Z1 = 25;

// Dry-Carved Granite Hound Drinking Trough (East Yard)
const TROUGH_X0 = 109;
const TROUGH_X1 = 117;
const TROUGH_Z0 = 70;
const TROUGH_Z1 = 84;
const TROUGH_FLOOR_Y = 2;
const TROUGH_RIM_Y = 6;

// Movable child submesh keys
const PORCH_LANTERN_KEY = 'forester_porch_lantern';
const WEATHERVANE_KEY = 'forester_weathervane_stag';

function toLocalX(gx) {
  return +((gx - MID) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * OLD_VS).toFixed(4);
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'forester_hound_drinking_trough',
  kind: 'granite_hound_trough',
  dryCarved: true,
  floorY: toLocalY(TROUGH_FLOOR_Y),
  rimY: toLocalY(TROUGH_RIM_Y),
  waterLevelY: toLocalY(TROUGH_RIM_Y - 1),
  bounds: Object.freeze({
    minX: toLocalX(TROUGH_X0 + 1),
    maxX: toLocalX(TROUGH_X1 - 1),
    minY: toLocalY(TROUGH_FLOOR_Y),
    maxY: toLocalY(TROUGH_RIM_Y),
    minZ: toLocalZ(TROUGH_Z0 + 1),
    maxZ: toLocalZ(TROUGH_Z1 - 1),
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 1),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(77),
    target: 'yard_gravel_drain',
  }),
});

const CABIN_HEARTH_SPEC = Object.freeze({
  id: 'north_fieldstone_cabin_hearth',
  roomId: 'forester_hearth_main_hall',
  kind: 'fieldstone_wood_hearth',
  firebox: Object.freeze({
    x: toLocalX(CBCX),
    y: toLocalY(4),
    z: toLocalZ(28),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(1),
    maxY: toLocalY(14),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(8),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '护林人鹿角木屋',
  nameEn: 'Woodland Antler-Trophy Forester Log Cabin',
  buildingRole: 'forester_antler_cabin',
  polityId: 'marches_ironthorn',
  lore: '林缘巡林人以马鞍榫原木叠垒而成的双层鹿角木屋，南向木廊山墙高悬雪鹿巨角徽饰，北墙青石壁炉烟道直贯覆苔木瓦坡顶，西接石砌熏肉偏坊，东置鞣皮架与犬饮石槽。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 9.2, depth: 7.8 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    stoneDark: 0x585c62,
    stoneMid: 0x72777e,
    stoneLight: 0x8d9298,
    logPine: 0x7b5638,
    logDark: 0x5c3e26,
    chinkCream: 0xc8bca6,
    plankFloor: 0x8c6844,
    shingleDark: 0x443931,
    shingleMid: 0x594a3f,
    mossGreen: 0x4c6b42,
    antlerIvory: 0xe8e0d0,
    forgedIron: 0x30333a,
    rangerGreen: 0x2f5a3c,
    peltTan: 0x9b7048,
    emberGlow: 0xff6e28,
    lanternGlow: 0xffc864,
  }),
});

export const facadePlan = Object.freeze({
  style: 'woodland_saddle_notched_pine_log_cabin_with_antler_crest',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'covered_timber_front_porch_with_swaying_iron_lantern',
        'monumental_branching_white_snow_stag_antler_gable_crest',
        'hollowed_log_cabin_portal_and_warm_recessed_windows',
        'rotating_forged_iron_stag_weathervane_on_ridge',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'broad_tapered_fieldstone_hearth_chimney_with_hollow_flue',
        'saddle_notched_pine_log_courses_and_mossy_plinth',
        'flanking_1f_and_2f_leaded_cabin_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'stone_game_curing_smokehouse_annex_with_shingle_roof',
        'ranger_green_pennant_banner_on_iron_bracket',
        'mossy_fieldstone_foundation',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'exterior_pelt_tanning_frame_and_covered_firewood_stack',
        'dry_carved_granite_hound_drinking_trough',
        '2f_loft_windows_and_tanned_pelt_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'forester_antler_trophy_cabin',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([CABIN_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: CBCX,
    cellY: GRADE,
    cellZ: CB_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: CB_X0,
    b: CB_X1,
    c: CB_Z0,
    d: CB_Z1,
    mid: CBCX,
    grade: GRADE,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 3.2,
        rooms: Object.freeze(['forester_hearth_main_hall', 'west_smokehouse_curing_annex']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 3.4,
        clearHeightM: 3.1,
        rooms: Object.freeze(['upper_antler_trophy_and_pelt_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(CBCX),
      floorY: 0,
      clearWidthM: 2.0,
      clearHeightM: 2.6,
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(51),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.4,
      clearWidthM: 1.6,
      headroomM: 3.0,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'forester_hearth_main_hall',
      name: '一楼壁炉起居与猎具陈列厅',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(CB_X0 + 3),
        maxX: toLocalX(CB_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(CB_Z0 + 3),
        maxZ: toLocalZ(CB_Z1 - 3),
      }),
      features: Object.freeze([
        'north_fieldstone_log_hearth_with_hollow_flue',
        'pine_hunting_gear_table_and_bow_rack',
        'east_pine_log_staircase_to_2f_loft',
      ]),
    }),
    Object.freeze({
      id: 'west_smokehouse_curing_annex',
      name: '西翼石砌野味熏制偏坊',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(SM_X0 + 3),
        maxX: toLocalX(SM_X1 - 2),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(SM_Z0 + 3),
        maxZ: toLocalZ(SM_Z1 - 3),
      }),
      features: Object.freeze([
        'stone_game_curing_racks',
        'salting_barrels',
      ]),
    }),
    Object.freeze({
      id: 'upper_antler_trophy_and_pelt_loft',
      name: '二楼鹿角战利品与巡林卧阁',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(CB_X0 + 3),
        maxX: toLocalX(CB_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(CB_Z0 + 3),
        maxZ: toLocalZ(CB_Z1 - 3),
      }),
      features: Object.freeze([
        'mounted_interior_antler_trophy_wall',
        'ranger_bunk_and_pelt_chests',
        'warm_desk_oil_lamp',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORCH_LANTERN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(CBCX), toLocalY(31), toLocalZ(CB_Z1 + 10)]),
    speed: 1.1,
    amplitude: 0.14,
    phase: 0.3,
    description: '南向木廊悬吊锻铁油灯笼',
  }),
  Object.freeze({
    node: WEATHERVANE_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(CBCX), toLocalY(RIDGE + 6), toLocalZ(CB_Z1 - 2)]),
    speed: 0.45,
    amplitude: 0.52,
    phase: 0.8,
    description: '南山墙屋脊锻铁雄鹿风向标',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'rural_forester_cabin',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cabin_south_portal',
      label: '南廊原木主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(CB_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 1.2, z: toLocalZ(CB_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(CB_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_north_cabin_hearth',
      label: '北墙青石壁炉暖火灶台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0.8, z: toLocalZ(31) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'sock_loft_ranger_bunk',
      label: '二楼巡林人木榻休整处',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR2), z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR2 + 6), z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(FLOOR2), z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'sock_porch_lantern_control',
      label: '南廊锻铁灯笼悬钩',
      part: PORCH_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(CB_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: toLocalY(26), z: toLocalZ(CB_Z1 + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: 0, z: toLocalZ(CB_Z1 + 13) }) }),
    }),
    Object.freeze({
      id: 'sock_weathervane_stag_control',
      label: '屋脊雄鹿风向标校向杆',
      part: WEATHERVANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: toLocalY(FLOOR2), z: toLocalZ(CB_Z1 - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: toLocalY(RIDGE + 6), z: toLocalZ(CB_Z1 - 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CBCX), y: toLocalY(FLOOR2), z: toLocalZ(CB_Z1 - 9) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_forester_cabin_portal',
      kind: 'door',
      socket: 'sock_cabin_south_portal',
      at: Object.freeze([toLocalX(CBCX), 1.2, toLocalZ(CB_Z1)]),
    }),
    Object.freeze({
      id: 'station_cabin_hearth_cook',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_north_cabin_hearth',
      at: Object.freeze([toLocalX(CBCX), 0.8, toLocalZ(31)]),
    }),
    Object.freeze({
      id: 'rest_ranger_loft_bunk',
      kind: 'rest',
      socket: 'sock_loft_ranger_bunk',
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR2 + 6), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'control_porch_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'sock_porch_lantern_control',
      at: Object.freeze([toLocalX(CBCX), toLocalY(26), toLocalZ(CB_Z1 + 10)]),
    }),
    Object.freeze({
      id: 'control_weathervane_stag',
      kind: 'control',
      node: WEATHERVANE_KEY,
      socket: 'sock_weathervane_stag_control',
      at: Object.freeze([toLocalX(CBCX), toLocalY(RIDGE + 6), toLocalZ(CB_Z1 - 2)]),
    }),
  ]),
});

function addCabinLantern(g, lx, ly, lz, ironFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 6, lz + 1, ironFn, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const P = spec.palette;

  // Material painters (kind first!)
  const stoneDark = paint('ashlar', P.stoneDark, { grain: 0.08, mortar: 0.06 });
  const stoneMid = paint('ashlar', P.stoneMid, { grain: 0.07, mortar: 0.05 });
  const stoneLt = paint('ashlar', P.stoneLight, { grain: 0.06, mortar: 0.05 });
  const logPine = paint('timber', P.logPine, { grain: 0.08 });
  const logDark = paint('timber', P.logDark, { grain: 0.08 });
  const plank = paint('timber', P.plankFloor, { grain: 0.07 });
  const shingleDk = paint('thatch', P.shingleDark, { grain: 0.07 });
  const shingleMd = paint('thatch', P.shingleMid, { grain: 0.07 });
  const moss = paint('plaster', P.mossGreen, { grain: 0.09 });
  const antler = paint('plaster', P.antlerIvory, { grain: 0.03 });
  const iron = paint('metal', P.forgedIron, { grain: 0.04 });
  const pelt = paint('plaster', P.peltTan, { grain: 0.06 });
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lanternGlow = (x, y, z) => shadeColorHex(P.lanternGlow, (((x + y + z) % 3) - 1) * 0.03);

  const chinkPaint = paint('plaster', P.chinkCream, { grain: 0.05 });
  // Horizontal saddle-notched log wall painter (native 6.25cm timber & plaster chinking)
  const logWall = (x, y, z) => {
    const r = y % 6;
    if (r === 0) return chinkPaint(x, y, z);
    const course = Math.floor(y / 6);
    const seg = Math.floor((x + z) / 24);
    return (((course + seg) & 1) === 0) ? logPine(x, y, z) : logDark(x, y, z);
  };

  // =========================================================================
  // 1. GROUNDED FIELDSTONE SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(CB_X0 - 2, GRADE, CB_Z0 - 2, CB_X1 + 14, GRADE, CB_Z1 + 16, stoneDark, 'ashlar');
  g.box(SM_X0 - 2, GRADE, SM_Z0 - 2, CB_X0, GRADE, SM_Z1 + 2, stoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, GRADE, CHIM_Z0 - 1, CHIM_X1 + 1, GRADE, CB_Z0, stoneDark, 'ashlar');

  // =========================================================================
  // 2. MAIN SADDLE-NOTCHED LOG CABIN & WEST STONE SMOKEHOUSE SHELLS
  // =========================================================================
  // Fieldstone plinth base (y = 1..7) + Saddle-notched pine log walls (y = 8..EAVES)
  g.box(CB_X0, 1, CB_Z0, CB_X1, 7, CB_Z1, stoneMid, 'ashlar');
  g.box(CB_X0, 8, CB_Z0, CB_X1, EAVES, CB_Z1, logWall, 'timber');
  g.clearBox(CB_X0 + 3, 1, CB_Z0 + 3, CB_X1 - 3, EAVES - 1, CB_Z1 - 3);

  // Protruding saddle-notched corner log ends at all 4 cabin corners
  for (let ly = 9; ly <= EAVES - 2; ly += 4) {
    for (const [cx, cz] of [[CB_X0, CB_Z0], [CB_X1, CB_Z0], [CB_X0, CB_Z1], [CB_X1, CB_Z1]]) {
      const dx = cx === CB_X0 ? -3 : 1;
      const dz = cz === CB_Z0 ? -3 : 1;
      g.box(cx + dx, ly, cz - 1, cx + dx + 2, ly + 2, cz + 1, logDark, 'timber');
      g.box(cx - 1, ly + 2, cz + dz, cx + 1, ly + 3, cz + dz + 2, logPine, 'timber');
    }
  }

  // West Stone Game-Curing Smokehouse Annex (1-story, y = 1..FLOOR2)
  g.box(SM_X0, 1, SM_Z0, SM_X1, FLOOR2, SM_Z1, stoneMid, 'ashlar');
  g.clearBox(SM_X0 + 3, 1, SM_Z0 + 3, SM_X1 - 2, FLOOR2 - 1, SM_Z1 - 3);
  // Wide interior doorway from Main Cabin -> West Smokehouse Annex
  g.clearBox(CB_X0 - 3, 1, 50, CB_X0 + 4, 24, 68);
  // Smokehouse pitched mossy shingle roof (y = FLOOR2 .. FLOOR2 + 12)
  for (let dx = 0; dx <= (SM_X1 - SM_X0); dx += 1) {
    const ry = FLOOR2 + Math.floor((dx * 12) / (SM_X1 - SM_X0));
    const rFn = (dx % 3 === 0) ? moss : ((dx % 2 === 0) ? shingleMd : shingleDk);
    g.box(SM_X0 - 2 + dx, ry, SM_Z0 - 2, SM_X0 - 2 + dx, ry + 2, SM_Z1 + 2, rFn, 'thatch');
  }

  // =========================================================================
  // 3. SECOND FLOOR SLAB (y = 33..34) & CONTINUOUS PINE STAIRCASE (1F -> 2F)
  // =========================================================================
  g.box(CB_X0 + 2, FLOOR2 - 1, CB_Z0 + 2, CB_X1 - 2, FLOOR2, CB_Z1 - 2, plank, 'timber');

  // Carve generous stairwell opening through 2F slab with >= 3.0m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 1, 51, STAIR_X1, FLOOR2 + 30, STAIR_Z_START + 2);

  // Build 34 continuous solid-riser pine steps ascending South (z=84, y=1) -> North (z=51, y=34)
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > 1) {
      g.box(STAIR_X0, 1, sz, STAIR_X1, sy - 1, sz, logDark, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, plank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, logPine, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, logPine, 'timber');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=84, z=87)
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 51, STAIR_X0 - 2, FLOOR2 + 9, 87, logPine, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 51, STAIR_X0 - 2, FLOOR2 + 10, 87, logDark, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 87, STAIR_X1, FLOOR2 + 9, 87, logPine, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 87, STAIR_X1, FLOOR2 + 10, 87, logDark, 'timber');

  // =========================================================================
  // 4. STEEP MOSSY PINE-SHINGLE PITCHED ROOF & MONUMENTAL ANTLER GABLE CREST
  // =========================================================================
  // Pitched roof running North-South (ridge along X = CBCX = 70)
  const roofHalfX = Math.floor((CB_X1 - CB_X0) / 2) + 4; // 40
  for (let dx = 0; dx <= roofHalfX; dx += 1) {
    const ry = EAVES + Math.floor(((roofHalfX - dx) * (RIDGE - EAVES)) / roofHalfX);
    const rFn = ((dx % 5 === 0) ? moss : ((dx % 2 === 0) ? shingleMd : shingleDk));
    g.box(CBCX - dx, ry, CB_Z0 - 3, CBCX - dx, ry + 2, CB_Z1 + 4, rFn, 'thatch');
    g.box(CBCX + dx, ry, CB_Z0 - 3, CBCX + dx, ry + 2, CB_Z1 + 4, rFn, 'thatch');
    // Fill South & North triangular log gable ends cleanly under roof
    if (ry > EAVES + 1 && dx <= roofHalfX - 4) {
      g.box(CBCX - dx, EAVES + 1, CB_Z0, CBCX - dx, ry, CB_Z0 + 2, logWall, 'timber');
      g.box(CBCX + dx, EAVES + 1, CB_Z0, CBCX + dx, ry, CB_Z0 + 2, logWall, 'timber');
      g.box(CBCX - dx, EAVES + 1, CB_Z1 - 2, CBCX - dx, ry, CB_Z1, logWall, 'timber');
      g.box(CBCX + dx, EAVES + 1, CB_Z1 - 2, CBCX + dx, ry, CB_Z1, logWall, 'timber');
    }
  }
  // Heavy pine ridge log cap
  g.box(CBCX - 1, RIDGE + 1, CB_Z0 - 4, CBCX + 1, RIDGE + 3, CB_Z1 + 5, logDark, 'timber');

  // Monumental Branching White Snow-Stag Antler Trophy Crest on South Gable (z = CB_Z1 + 1..3, y = 70..86)
  // Dark timber shield plaque anchored to South gable
  g.box(CBCX - 5, 70, CB_Z1, CBCX + 5, 78, CB_Z1 + 2, logDark, 'timber');
  g.box(CBCX - 2, 72, CB_Z1 + 2, CBCX + 2, 76, CB_Z1 + 3, antler, 'plaster'); // stag skull
  // Left & Right sweeping multi-tine ivory antlers
  for (const dir of [-1, 1]) {
    g.box(CBCX + dir * 2, 76, CB_Z1 + 2, CBCX + dir * 8, 78, CB_Z1 + 3, antler, 'plaster');
    g.box(CBCX + dir * 7, 78, CB_Z1 + 2, CBCX + dir * 14, 80, CB_Z1 + 3, antler, 'plaster');
    g.box(CBCX + dir * 13, 80, CB_Z1 + 2, CBCX + dir * 18, 83, CB_Z1 + 3, antler, 'plaster');
    // Upward branching antler tines
    g.box(CBCX + dir * 6, 78, CB_Z1 + 2, CBCX + dir * 7, 83, CB_Z1 + 3, antler, 'plaster');
    g.box(CBCX + dir * 11, 80, CB_Z1 + 2, CBCX + dir * 12, 86, CB_Z1 + 3, antler, 'plaster');
    g.box(CBCX + dir * 16, 83, CB_Z1 + 2, CBCX + dir * 18, 88, CB_Z1 + 3, antler, 'plaster');
  }

  // =========================================================================
  // 5. SOUTH COVERED TIMBER PORCH & PRIMARY CABIN PORTAL (Zero Glass)
  // =========================================================================
  // Porch timber deck (y = 1) + 4 stout pine porch posts + lean-to shingle porch roof
  g.box(CB_X0, 1, CB_Z1, CB_X1, 1, CB_Z1 + 13, plank, 'timber');
  for (const px of [CB_X0 + 2, CBCX - 14, CBCX + 13, CB_X1 - 3]) {
    g.box(px, 1, CB_Z1 + 11, px + 2, 31, CB_Z1 + 13, logDark, 'timber');
  }
  g.box(CB_X0, 30, CB_Z1 + 11, CB_X1, 32, CB_Z1 + 13, logPine, 'timber');
  // Porch lean-to roof sloping from wall (y=38) down to porch eaves (y=31)
  for (let dz = 0; dz <= 14; dz += 1) {
    const ry = 38 - Math.floor((dz * 7) / 14);
    g.box(CB_X0 - 1, ry, CB_Z1 + dz, CB_X1 + 1, ry + 1, CB_Z1 + dz, (dz % 2 === 0) ? shingleMd : shingleDk, 'thatch');
  }
  // Porch side log railings flanking central entry walkway
  g.box(CB_X0 + 2, 2, CB_Z1 + 11, CBCX - 14, 9, CB_Z1 + 12, logPine, 'timber');
  g.box(CBCX + 14, 2, CB_Z1 + 11, CB_X1 - 2, 9, CB_Z1 + 12, logPine, 'timber');

  // Primary South Cabin Portal (2.00m wide x 2.60m high, carved cleanly via g.clearBox)
  const doorX0 = CBCX - Math.floor(DOOR_W / 2); // 60
  const doorX1 = CBCX + Math.floor(DOOR_W / 2); // 80
  g.box(doorX0 - 2, 1, CB_Z1, doorX0 - 1, DOOR_H + 2, CB_Z1 + 1, logDark, 'timber');
  g.box(doorX1 + 1, 1, CB_Z1, doorX1 + 2, DOOR_H + 2, CB_Z1 + 1, logDark, 'timber');
  g.box(doorX0 - 3, DOOR_H + 1, CB_Z1, doorX1 + 3, DOOR_H + 3, CB_Z1 + 2, logDark, 'timber');
  g.clearBox(doorX0, 1, CB_Z1 - 4, doorX1, DOOR_H, CB_Z1 + 4);
  // Warm night-glow iron lanterns flanking South doorway
  addCabinLantern(g, doorX0 - 3, 18, CB_Z1 + 2, iron, lanternGlow);
  addCabinLantern(g, doorX1 + 3, 18, CB_Z1 + 2, iron, lanternGlow);

  // =========================================================================
  // 6. NORTH FIELDSTONE HEARTH CHIMNEY (HOLLOW FLUE) & EAST RANGER YARD
  // =========================================================================
  // Broad tapered North fieldstone chimney stack (CHIM_X0..CHIM_X1, CHIM_Z0..CHIM_Z1)
  g.box(CHIM_X0 - 2, 1, CHIM_Z0, CHIM_X1 + 2, 34, CHIM_Z1 + 2, stoneMid, 'ashlar');
  g.box(CHIM_X0, 35, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, stoneLt, 'ashlar');
  // Interior 1F hearth firebox & glowing log fire embers
  g.clearBox(CBCX - 4, 2, CHIM_Z0 + 4, CBCX + 4, 13, CHIM_Z1 + 4);
  g.box(CBCX - 3, 2, CHIM_Z0 + 5, CBCX + 3, 4, CHIM_Z1 + 1, emberGlow, 'emissive');
  g.box(CBCX - 6, 14, CHIM_Z1 + 1, CBCX + 6, 16, CHIM_Z1 + 4, logDark, 'timber'); // timber hearth mantel
  // True continuous hollow vertical chimney flue from firebox to cap
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // East Exterior Yard: Covered split-firewood stack, pelt tanning frame & dry granite hound trough
  // Split firewood lean-to rack (East wall North bay)
  g.box(CB_X1 + 1, 1, 34, CB_X1 + 8, 12, 54, logDark, 'timber');
  g.box(CB_X1 + 1, 13, 33, CB_X1 + 10, 14, 55, shingleDk, 'thatch');
  // Pelt tanning frame (East wall Mid bay)
  g.box(CB_X1 + 4, 1, 58, CB_X1 + 5, 20, 59, logPine, 'timber');
  g.box(CB_X1 + 4, 1, 66, CB_X1 + 5, 20, 67, logPine, 'timber');
  g.box(CB_X1 + 4, 18, 58, CB_X1 + 5, 19, 67, logPine, 'timber');
  g.box(CB_X1 + 4, 6, 60, CB_X1 + 5, 17, 65, pelt, 'plaster');
  // Dry-carved granite hound drinking trough (East Yard South, zero water voxels)
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, stoneLt, 'ashlar');
  g.clearBox(TROUGH_X0 + 1, TROUGH_FLOOR_Y, TROUGH_Z0 + 1, TROUGH_X1 - 1, TROUGH_RIM_Y + 1, TROUGH_Z1 - 1);

  // =========================================================================
  // 7. 1F & 2F INTERIOR FURNISHINGS (Hunting Table, Smokehouse, Antler Loft)
  // =========================================================================
  // 1F Pine hunting gear table & warm oil lamp
  g.box(46, 1, 56, 68, 9, 68, plank, 'timber');
  addCabinLantern(g, 57, 10, 62, iron, lanternGlow);
  // 1F West Smokehouse curing racks
  g.box(SM_X0 + 4, 1, 44, SM_X0 + 10, 18, 52, logDark, 'timber');
  g.box(SM_X0 + 5, 12, 45, SM_X0 + 9, 15, 51, pelt, 'plaster');

  // 2F Ranger bunk, pelt chest & interior mounted antler trophy
  g.box(40, FLOOR2 + 1, 48, 54, FLOOR2 + 7, 64, logPine, 'timber');
  g.box(42, FLOOR2 + 7, 50, 52, FLOOR2 + 8, 62, pelt, 'plaster');
  // 2F Desk & warm window-visible oil lamp
  g.box(60, FLOOR2 + 1, 74, 78, FLOOR2 + 9, 82, plank, 'timber');
  addCabinLantern(g, 69, FLOOR2 + 10, 78, iron, lanternGlow);

  // =========================================================================
  // 8. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 8A. `forester_porch_lantern`: Swaying forged-iron lantern suspended from South porch beam
  g.box(CBCX, 27, CB_Z1 + 11, CBCX, 31, CB_Z1 + 11, iron, PORCH_LANTERN_KEY);
  g.box(CBCX - 2, 23, CB_Z1 + 9, CBCX + 2, 27, CB_Z1 + 13, lanternGlow, PORCH_LANTERN_KEY);
  g.box(CBCX - 1, 22, CB_Z1 + 10, CBCX + 1, 22, CB_Z1 + 12, iron, PORCH_LANTERN_KEY);

  // 8B. `forester_weathervane_stag`: Rotating forged-iron stag weathervane atop South gable ridge
  // Stationary iron mast anchored into ridge beam
  g.box(CBCX, RIDGE + 2, CB_Z1 - 2, CBCX, RIDGE + 7, CB_Z1 - 2, iron, 'metal');
  // Movable iron directional arrow & stag silhouette (materialKey = WEATHERVANE_KEY)
  g.box(CBCX - 6, RIDGE + 6, CB_Z1 - 2, CBCX + 6, RIDGE + 7, CB_Z1 - 2, iron, WEATHERVANE_KEY);
  g.box(CBCX - 2, RIDGE + 8, CB_Z1 - 2, CBCX + 3, RIDGE + 10, CB_Z1 - 2, iron, WEATHERVANE_KEY);
  g.box(CBCX + 2, RIDGE + 10, CB_Z1 - 2, CBCX + 4, RIDGE + 13, CB_Z1 - 2, iron, WEATHERVANE_KEY);

  // =========================================================================
  // 9. RECESSED LEADED CABIN WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const warmCabinGlass = 0xdccaa0;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, logDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmCabinGlass,
      opacity: 0.40,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, logDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmCabinGlass,
      opacity: 0.40,
    }));
  }

  // South 1F Cabin Windows flanking South Portal (60..80)
  carveWindowZ(42, 52, 12, 24, CB_Z1 - 1, 1);
  carveWindowZ(88, 98, 12, 24, CB_Z1 - 1, 1);
  // South 2F Loft Windows
  carveWindowZ(44, 56, FLOOR2 + 10, FLOOR2 + 22, CB_Z1 - 1, 1);
  carveWindowZ(84, 96, FLOOR2 + 10, FLOOR2 + 22, CB_Z1 - 1, 1);
  // North 1F & 2F Windows flanking Chimney (64..76)
  carveWindowZ(44, 56, 12, 24, CB_Z0 + 1, -1);
  carveWindowZ(84, 96, 12, 24, CB_Z0 + 1, -1);
  carveWindowZ(44, 56, FLOOR2 + 10, FLOOR2 + 22, CB_Z0 + 1, -1);
  // East 2F Loft Window
  carveWindowX(CB_X1 - 1, 44, 58, FLOOR2 + 10, FLOOR2 + 22, 1);

  // =========================================================================
  // 10. BRACKETED RANGER PENNANTS & PELT BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid center pier below antler crest (x = CBCX, y = 58, z = CB_Z1 + 3, between windows 44..56 & 84..96)
  g.box(CBCX - 3, 58, CB_Z1 + 3, CBCX + 3, 59, CB_Z1 + 3, iron, 'metal');
  g.box(CBCX - 2, 58, CB_Z1, CBCX - 2, 59, CB_Z1 + 3, iron, 'metal');
  g.box(CBCX + 2, 58, CB_Z1, CBCX + 2, 59, CB_Z1 + 3, iron, 'metal');

  // West 2F solid cabin wall (x = CB_X0 - 3, z = 60, windowless 2F west wall)
  g.box(CB_X0 - 3, 58, 56, CB_X0 - 3, 59, 64, iron, 'metal');
  g.box(CB_X0 - 3, 58, 57, CB_X0, 59, 57, iron, 'metal');
  g.box(CB_X0 - 3, 58, 63, CB_X0, 59, 63, iron, 'metal');

  // East 2F solid cabin pier South of East window (x = CB_X1 + 3, z = 74)
  g.box(CB_X1 + 3, 58, 70, CB_X1 + 3, 59, 78, iron, 'metal');
  g.box(CB_X1, 58, 71, CB_X1 + 3, 59, 71, iron, 'metal');
  g.box(CB_X1, 58, 77, CB_X1 + 3, 59, 77, iron, 'metal');

  // West Smokehouse solid West wall (x = SM_X0 - 3, z = 59)
  g.box(SM_X0 - 3, 28, 55, SM_X0 - 3, 29, 63, iron, 'metal');
  g.box(SM_X0 - 3, 28, 56, SM_X0, 29, 56, iron, 'metal');
  g.box(SM_X0 - 3, 28, 62, SM_X0, 29, 62, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(CBCX), toLocalY(58), toLocalZ(CB_Z1 + 3)]),
      size: Object.freeze([0.65, 1.65]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.rangerGreen,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CB_X0 - 3), toLocalY(58), toLocalZ(60)]),
      size: Object.freeze([0.70, 1.70]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.rangerGreen,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(CB_X1 + 3), toLocalY(58), toLocalZ(74)]),
      size: Object.freeze([0.70, 1.70]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.peltTan,
      pin: 'top',
      amplitude: 0.11,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(SM_X0 - 3), toLocalY(28), toLocalZ(59)]),
      size: Object.freeze([0.65, 1.50]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.peltTan,
      pin: 'top',
      amplitude: 0.11,
      phase: 3.1,
    }),
  ]);

  // =========================================================================
  // 9. NATIVE 6.25CM ARCHITECTURAL RELIEF & FINE TIMBER/STONE DETAILING
  // =========================================================================
  const fCbX0 = Math.round(CB_X0 * SCALE); // 54
  const fCbX1 = Math.round((CB_X1 + 1) * SCALE) - 1; // 170
  const fCbZ0 = Math.round(CB_Z0 * SCALE); // 45
  const fCbZ1 = Math.round((CB_Z1 + 1) * SCALE) - 1; // 147
  const fCbCx = Math.round(CBCX * SCALE); // 112
  const fSmX0 = Math.round(SM_X0 * SCALE); // 22
  const fSmZ0 = Math.round(SM_Z0 * SCALE); // 61
  const fSmZ1 = Math.round((SM_Z1 + 1) * SCALE) - 1; // 128
  const fFloor2 = Math.round(FLOOR2 * SCALE); // 54
  const fEaves = Math.round(EAVES * SCALE); // 106
  const fChimZ0 = Math.round(CHIM_Z0 * SCALE); // 29
  const fChimTop = Math.round((CHIM_TOP + 1) * SCALE) - 1; // 167

  // South cabin facade: stepped corner fieldstone piers + portal voussoir arch
  const southFrame = wallFrame(fg, 'front', fCbZ1);
  steppedPier(southFrame, { center: fCbX0 + 3, base: 1, spring: fEaves - 6, half: 3, stone: stoneMid, trim: stoneLt });
  steppedPier(southFrame, { center: fCbX1 - 3, base: 1, spring: fEaves - 6, half: 3, stone: stoneMid, trim: stoneLt });
  steppedPier(southFrame, { center: fCbCx - 19, base: 1, spring: 44, half: 2, stone: stoneDark, trim: logDark });
  steppedPier(southFrame, { center: fCbCx + 19, base: 1, spring: 44, half: 2, stone: stoneDark, trim: logDark });
  archRing(southFrame, { center: fCbCx, spring: 43, radius: 13, thickness: 3, depth: 3, stone: stoneLt, joint: stoneDark, key: 'ashlar' });

  // North cabin facade & broad fieldstone chimney stepped buttress + relief arch
  const northFrame = wallFrame(fg, 'rear', fCbZ0);
  steppedPier(northFrame, { center: fCbX0 + 3, base: 1, spring: fEaves - 6, half: 3, stone: stoneMid, trim: stoneLt });
  steppedPier(northFrame, { center: fCbX1 - 3, base: 1, spring: fEaves - 6, half: 3, stone: stoneMid, trim: stoneLt });
  const chimFrame = wallFrame(fg, 'rear', fChimZ0);
  steppedPier(chimFrame, { center: fCbCx, base: 1, spring: 54, half: 5, stone: stoneMid, trim: stoneLt });
  archRing(chimFrame, { center: fCbCx, spring: 118, radius: 6, thickness: 2, depth: 2, stone: stoneLt, joint: stoneDark, key: 'ashlar' });

  // East cabin facade: corner pilasters & 2F trophy loft hood arch
  const eastFrame = wallFrame(fg, 'right', fCbX1);
  steppedPier(eastFrame, { center: fCbZ0 + 16, base: 1, spring: fEaves - 6, half: 2, stone: stoneMid, trim: stoneLt });
  steppedPier(eastFrame, { center: fCbZ1 - 16, base: 1, spring: fEaves - 6, half: 2, stone: stoneMid, trim: stoneLt });
  archRing(eastFrame, { center: Math.round((fCbZ0 + fCbZ1) * 0.5), spring: 70, radius: 7, thickness: 2, depth: 2, stone: logDark, joint: stoneDark, key: 'timber' });

  // West smokehouse facade: fieldstone corner piers & stone curing-vent arch
  const westFrame = wallFrame(fg, 'left', fSmX0);
  steppedPier(westFrame, { center: fSmZ0 + 4, base: 1, spring: fFloor2 - 2, half: 2, stone: stoneMid, trim: stoneLt });
  steppedPier(westFrame, { center: fSmZ1 - 4, base: 1, spring: fFloor2 - 2, half: 2, stone: stoneMid, trim: stoneLt });
  archRing(westFrame, { center: Math.round((fSmZ0 + fSmZ1) * 0.5), spring: 30, radius: 7, thickness: 2, depth: 2, stone: stoneLt, joint: stoneDark, key: 'ashlar' });

  // Stepped fieldstone water-table plinth ledge & 2F timber stringcourse belt
  fg.box(fCbX0 - 1, 11, fCbZ0 - 1, fCbX1 + 1, 12, fCbZ0, stoneLt, 'ashlar');
  fg.box(fCbX0 - 1, 11, fCbZ1, fCbX1 + 1, 12, fCbZ1 + 1, stoneLt, 'ashlar');
  fg.box(fCbX1, 11, fCbZ0 - 1, fCbX1 + 1, 12, fCbZ1 + 1, stoneLt, 'ashlar');
  fg.box(fCbX0 - 1, fFloor2 - 1, fCbZ0 - 1, fCbX1 + 1, fFloor2 + 1, fCbZ0, logDark, 'timber');
  fg.box(fCbX1, fFloor2 - 1, fCbZ0 - 1, fCbX1 + 1, fFloor2 + 1, fCbZ1 + 1, logDark, 'timber');

  // Exposed pine rafter tails & eave corbel brackets along East & West eaves
  for (let fz = fCbZ0 - 2; fz <= fCbZ1 + 2; fz += 9) {
    fg.box(fCbX1 + 1, fEaves - 3, fz, fCbX1 + 5, fEaves - 1, fz + 1, logDark, 'timber');
    fg.box(fCbX0 - 5, fEaves - 3, fz, fCbX0 - 1, fEaves - 1, fz + 1, logDark, 'timber');
  }
  // Stepped corbelled North chimney crown & forged-iron spark arrestor
  fg.box(fCbCx - 11, fChimTop - 5, fChimZ0 - 1, fCbCx + 11, fChimTop - 3, fChimZ0 + 18, stoneLt, 'ashlar');
  fg.box(fCbCx - 12, fChimTop - 2, fChimZ0 - 2, fCbCx + 12, fChimTop, fChimZ0 + 19, stoneMid, 'ashlar');
  fg.clearBox(Math.round(FLUE_X0 * SCALE), 12, Math.round(FLUE_Z0 * SCALE), Math.round((FLUE_X1 + 1) * SCALE) - 1, Math.min(FINE_H - 1, fChimTop + 3), Math.round((FLUE_Z1 + 1) * SCALE) - 1);
  // Ensure primary South portal remains 100% open & walkable
  fg.clearBox(Math.round(doorX0 * SCALE), 2, fCbZ1 - 6, Math.round((doorX1 + 1) * SCALE) - 1, Math.round((DOOR_H + 1) * SCALE) - 1, fCbZ1 + 6);

  ctx.inspectGrid?.(fg, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, fg, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.14,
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
      if (buf && (buf.materialKey === PORCH_LANTERN_KEY || buf.materialKey === WEATHERVANE_KEY)) {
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
const _ROOMKIT_FLOORS = Object.freeze([0,3.4]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,10.875,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.8,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c5_rur_forester_antler_trophy_cabin_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_forester_antler_trophy_cabin_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
