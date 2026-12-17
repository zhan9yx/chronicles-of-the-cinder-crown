/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3b_c8_fest_autumn_pumpkin_arcade.js
 * Phase 3B (Wave P3B16 Seat 1) Reworked Seasonal Festival Module:
 * `c8_fest_autumn_pumpkin_arcade` - 秋收南瓜拱廊集市棚
 * (Carved Pumpkin Lantern Pergola Arcade).
 *
 * Phase 3B Repairs & Autumn Harvest Festival Arcade Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.60m-wide 32-step solid-riser dark-oak staircase along the
 *         East arcade bay ascending from Floor 1 harvest promenade (0.0m) directly
 *         to Floor 2 autumn lantern viewing gallery & bunting overbridge (3.20m)
 *         with generous stairwell cutout, >= 2.80m clear headroom, and solidly
 *         seated balustrades on uncut 2F slab (`levels: [0, 3.2]`).
 *  2. True hollowed arcade passages (`g.clearBox`, zero blocking glass):
 *       - South and North central oak pergola arch portals (2.40m wide x 2.80m high)
 *         forming an unobstructed cross-axial harvest promenade flanked by golden
 *         pumpkin stacks, glowing carved jack-o'-lanterns, and market stalls.
 *  3. Authentic autumn festival craft & nocturnal pumpkin glow:
 *       - Deep oak pergola colonnade, warm sandstone plinth, golden-orange pumpkin
 *         clusters, crimson maple & golden oak leaf garlands, wheat sheaves, roasted-
 *         chestnut & spiced-cider hearth with true continuous hollow vertical smoke
 *         flue, dry-carved stone produce-washing trough (zero baked water voxels),
 *         pitched autumn-shingle roof, and glowing ridge lantern cupola.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `pumpkin_arch_lantern`: swaying carved glowing pumpkin lantern suspended
 *         from the South central oak pergola arch.
 *       - `harvest_cupola_vane`: rotating forged-iron & gilded-wheat weathervane
 *         crowning the glowing ridge cupola.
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

export const entryId = 'c8_fest_autumn_pumpkin_arcade';

const VS = 0.10; // 100mm festival timber & sandstone craft
const GRID_W = 132; // 13.20m width
const GRID_H = 112; // 11.20m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 harvest sandstone promenade
const FLOOR2 = 32; // 3.20m Floor 2 autumn lantern viewing gallery
const EAVES = 64; // 6.40m vine-draped pergola eaves plate
const RIDGE = 90; // 9.00m autumn-shingle gable ridge
const CHIM_TOP = 104; // 10.40m Northwest spiced-cider hearth chimney cap

const MID = 66; // X centerline (6.60m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Harvest Arcade Bounds (X: 18..114, Z: 22..98)
const AC_X0 = 18;
const AC_X1 = 114;
const AC_Z0 = 22;
const AC_Z1 = 98;

// South & North Central Pergola Arch Portals
const DOOR_W = 24; // 2.40m clear width
const DOOR_H = 28; // 2.80m clear height

// East Interior Oak Staircase (1F 0.0m -> 2F 3.2m)
const STAIR_X0 = 94;
const STAIR_X1 = 109; // 1.60m clear width
const STAIR_Z_START = 84; // 32 steps: z=84 (y=1) -> z=53 (y=32)

// Northwest Spiced-Cider & Roasted-Chestnut Hearth + Hollow-Flue Chimney
const CHIM_X0 = 20;
const CHIM_X1 = 30;
const CHIM_Z0 = 24;
const CHIM_Z1 = 34;
const FLUE_X0 = 23;
const FLUE_X1 = 27;
const FLUE_Z0 = 27;
const FLUE_Z1 = 31;

// East Dry-Carved Stone Produce-Washing Trough (Zero baked water voxels)
const TROUGH_X0 = 116;
const TROUGH_X1 = 124;
const TROUGH_Z0 = 64;
const TROUGH_Z1 = 80;
const TROUGH_FLOOR_Y = 2;
const TROUGH_RIM_Y = 7;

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
  waterLevelY: toLocalY(TROUGH_RIM_Y - 1),
  bounds: Object.freeze({
    minX: toLocalX(TROUGH_X0 + 1),
    maxX: toLocalX(TROUGH_X1 - 1),
    minY: toLocalY(TROUGH_FLOOR_Y),
    maxY: toLocalY(TROUGH_RIM_Y),
    minZ: toLocalZ(TROUGH_Z0 + 1),
    maxZ: toLocalZ(TROUGH_Z1 - 1),
  }),
  inlet: Object.freeze({
    x: toLocalX(TROUGH_X0 + 1),
    y: toLocalY(TROUGH_RIM_Y + 2),
    z: toLocalZ(72),
    source: 'oak_barrel_gravity_spout',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 1),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(72),
    target: 'sandstone_cobble_drain',
  }),
});

const CIDER_HEARTH_SPEC = Object.freeze({
  id: 'cider_and_chestnut_roasting_hearth',
  roomId: 'harvest_lantern_promenade',
  kind: 'festival_cider_roasting_hearth',
  firebox: Object.freeze({
    x: toLocalX(25),
    y: toLocalY(4),
    z: toLocalZ(30),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(1),
    maxY: toLocalY(13),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 + 2),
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
  floors: Object.freeze([0, 3.2]),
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
        elevationM: 3.2,
        clearHeightM: 3.0,
        rooms: Object.freeze(['autumn_lantern_gallery']),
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
      clearWidthM: 2.4,
      clearHeightM: 2.8,
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(53),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.2,
      clearWidthM: 1.6,
      headroomM: 2.8,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harvest_lantern_promenade',
      name: '一层南瓜灯笼秋收步廊与集市木摊',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(AC_X0 + 3),
        maxX: toLocalX(AC_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(AC_Z0 + 3),
        maxZ: toLocalZ(AC_Z1 - 3),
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
        minX: toLocalX(AC_X0 + 3),
        maxX: toLocalX(AC_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(AC_Z0 + 3),
        maxZ: toLocalZ(AC_Z1 - 3),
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
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(31), toLocalZ(AC_Z1 + 3)]),
    speed: 1.1,
    amplitude: 0.14,
    phase: 0.2,
    description: '南拱廊主入口悬吊雕花暖光南瓜灯',
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(103), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.3, z: toLocalZ(AC_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_harvest_market_stall',
      label: '一层丰收南瓜与果酒木摊',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: 1.0, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'sock_cider_roasting_hearth',
      label: '西北角香料热果酒与烤栗石灶',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: 0, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(28), y: 0.9, z: toLocalZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 0, z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'sock_pumpkin_lantern_control',
      label: '南拱门雕花南瓜灯悬钩',
      part: PUMPKIN_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(26), z: toLocalZ(AC_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(AC_Z1 + 9) }) }),
    }),
    Object.freeze({
      id: 'sock_cupola_vane_control',
      label: '庆典屋脊风向标拉绳',
      part: CUPOLA_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(103), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + 8) }) }),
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
      at: Object.freeze([toLocalX(38), 1.0, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'station_spiced_cider_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cider_roasting_hearth',
      at: Object.freeze([toLocalX(28), 0.9, toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'control_pumpkin_arch_lantern',
      kind: 'control',
      node: PUMPKIN_LANTERN_KEY,
      socket: 'sock_pumpkin_lantern_control',
      at: Object.freeze([toLocalX(MID), toLocalY(26), toLocalZ(AC_Z1 + 3)]),
    }),
    Object.freeze({
      id: 'control_harvest_cupola_vane',
      kind: 'control',
      node: CUPOLA_VANE_KEY,
      socket: 'sock_cupola_vane_control',
      at: Object.freeze([toLocalX(MID), toLocalY(103), toLocalZ(MID_Z)]),
    }),
  ]),
});

function addPumpkinCluster(g, px, py, pz, pumpFn, pumpDkFn, glowFn, stemFn) {
  // Grounded carved glowing pumpkin + smaller companion pumpkin
  g.box(px - 2, py, pz - 2, px + 2, py + 4, pz + 2, pumpFn, 'plaster');
  g.box(px - 1, py + 1, pz - 1, px + 1, py + 3, pz + 2, glowFn, 'emissive');
  g.box(px, py + 5, pz, px, py + 6, pz, stemFn, 'timber');
  g.box(px + 2, py, pz - 1, px + 5, py + 3, pz + 2, pumpDkFn, 'plaster');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (kind first!)
  const sandDark = paint('ashlar', P.sandstoneDark, { grain: 0.06, mortar: 0.05 });
  const sandMid = paint('ashlar', P.sandstoneMid, { grain: 0.06, mortar: 0.05 });
  const oakDark = paint('timber', P.oakDark, { grain: 0.06 });
  const oakPlank = paint('timber', P.oakPlank, { grain: 0.06 });
  const plaster = paint('plaster', P.plasterCream, { grain: 0.03 });
  const pumpOrg = paint('plaster', P.pumpkinOrange, { grain: 0.05 });
  const pumpDk = paint('plaster', P.pumpkinDeep, { grain: 0.05 });
  const maple = paint('plaster', P.mapleCrimson, { grain: 0.08 });
  const oakGold = paint('plaster', P.oakGold, { grain: 0.08 });
  const straw = paint('thatch', P.wheatStraw, { grain: 0.07 });
  const iron = paint('metal', P.forgedIron, { grain: 0.04 });
  const pumpkinGlow = (x, y, z) => shadeColorHex(P.pumpkinGlow, (((x + y + z) % 3) - 1) * 0.03);
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);

  const autumnShingle = (x, y, z) => (((Math.floor((x + z) / 8) + Math.floor(y / 2)) & 1) === 0 ? P.shingleRust : P.shingleDark);
  const autumnGarland = (x, y, z) => (((x + y + z) & 1) === 0 ? P.mapleCrimson : P.oakGold);

  // =========================================================================
  // 1. WARM SANDSTONE HARVEST PROMENADE SLAB (y = 0, flush bufMinY === 0)
  // =========================================================================
  g.box(AC_X0 - 4, GRADE, AC_Z0 - 4, AC_X1 + 12, GRADE, AC_Z1 + 8, sandMid, 'ashlar');
  g.box(AC_X0 - 4, GRADE, AC_Z0 - 4, AC_X1 + 12, GRADE, AC_Z0 - 2, sandDark, 'ashlar');
  g.box(AC_X0 - 4, GRADE, AC_Z1 + 6, AC_X1 + 12, GRADE, AC_Z1 + 8, sandDark, 'ashlar');

  // =========================================================================
  // 2. DEEP OAK PERGOLA COLONNADE (1F) & WARM PLASTER 2F VIEWING GALLERY
  // =========================================================================
  // 1F Sandstone knee-plinth & deep oak arcade walls (open cross-axial colonnade feel)
  g.box(AC_X0, 1, AC_Z0, AC_X1, 8, AC_Z1, sandDark, 'ashlar');
  g.box(AC_X0, 9, AC_Z0, AC_X1, FLOOR2, AC_Z1, oakDark, 'timber');
  // 2F Warm Plaster & half-timbered lantern viewing gallery (y = FLOOR2 + 1..EAVES)
  g.box(AC_X0, FLOOR2 + 1, AC_Z0, AC_X1, EAVES, AC_Z1, plaster, 'plaster');
  // Clear 1F + 2F interior before inserting Floor 2 slab
  g.clearBox(AC_X0 + 3, 1, AC_Z0 + 3, AC_X1 - 3, EAVES - 1, AC_Z1 - 3);

  // Heavy deep-oak corner & arcade pilasters + autumn foliage garland friezes
  for (const px of [AC_X0, 44, 88, AC_X1 - 2]) {
    g.box(px, 1, AC_Z1 - 2, px + 2, EAVES, AC_Z1, oakDark, 'timber');
    g.box(px, 1, AC_Z0, px + 2, EAVES, AC_Z0 + 2, oakDark, 'timber');
  }
  // Open side arcade bays on South & North facades (flanking central portals) for open festival feel
  g.clearBox(24, 9, AC_Z1 - 3, 42, 26, AC_Z1 + 3);
  g.clearBox(90, 9, AC_Z1 - 3, 108, 26, AC_Z1 + 3);
  // Autumn crimson-maple & golden-oak leaf garlands draped along 1F/2F eaves cornice
  g.box(AC_X0 - 1, FLOOR2 - 1, AC_Z1, AC_X1 + 1, FLOOR2 + 1, AC_Z1 + 2, autumnGarland, 'plaster');
  g.box(AC_X0 - 1, FLOOR2 - 1, AC_Z0 - 2, AC_X1 + 1, FLOOR2 + 1, AC_Z0, autumnGarland, 'plaster');
  g.box(AC_X0 - 2, FLOOR2 - 1, AC_Z0, AC_X0, FLOOR2 + 1, AC_Z1, autumnGarland, 'plaster');
  g.box(AC_X1, FLOOR2 - 1, AC_Z0, AC_X1 + 2, FLOOR2 + 1, AC_Z1, autumnGarland, 'plaster');

  // =========================================================================
  // 3. SECOND FLOOR GALLERY SLAB (y = 31..32) & CONTINUOUS OAK STAIRCASE
  // =========================================================================
  g.box(AC_X0 + 2, FLOOR2 - 1, AC_Z0 + 2, AC_X1 - 2, FLOOR2, AC_Z1 - 2, oakPlank, 'timber');

  // Carve generous stairwell opening through 2F slab with >= 2.8m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 1, 53, STAIR_X1, FLOOR2 + 28, STAIR_Z_START + 2);

  // Build 32 continuous solid-riser oak steps ascending South (z=84, y=1) -> North (z=53, y=32)
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > 1) {
      g.box(STAIR_X0, 1, sz, STAIR_X1, sy - 1, sz, oakDark, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, oakPlank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, oakDark, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, oakDark, 'timber');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=92, z=87)
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 53, STAIR_X0 - 2, FLOOR2 + 9, 87, oakPlank, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 53, STAIR_X0 - 2, FLOOR2 + 10, 87, oakDark, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 87, STAIR_X1, FLOOR2 + 9, 87, oakPlank, 'timber');
  g.box(STAIR_X0 - 2, FLOOR2 + 10, 87, STAIR_X1, FLOOR2 + 10, 87, oakDark, 'timber');

  // =========================================================================
  // 4. SOUTH & NORTH CENTRAL PERGOLA ARCH PORTALS (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 54
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 78
  // South & North projecting oak pergola portal piers & lintels
  for (const [pz, pOut] of [[AC_Z1, 3], [AC_Z0, -3]]) {
    const zMin = Math.min(pz, pz + pOut);
    const zMax = Math.max(pz, pz + pOut);
    g.box(doorX0 - 3, 1, zMin, doorX0 - 1, DOOR_H + 3, zMax, oakDark, 'timber');
    g.box(doorX1 + 1, 1, zMin, doorX1 + 3, DOOR_H + 3, zMax, oakDark, 'timber');
    g.box(doorX0 - 4, DOOR_H + 1, zMin, doorX1 + 4, DOOR_H + 4, zMax, oakDark, 'timber');
    g.clearBox(doorX0, 1, pz - 4, doorX1, DOOR_H, pz + 4);
  }
  // Golden-orange pumpkin clusters & glowing jack-o'-lanterns flanking South & North arches
  addPumpkinCluster(g, doorX0 - 5, 1, AC_Z1 + 3, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX1 + 5, 1, AC_Z1 + 3, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX0 - 5, 1, AC_Z0 - 3, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, doorX1 + 5, 1, AC_Z0 - 3, pumpOrg, pumpDk, pumpkinGlow, oakDark);

  // =========================================================================
  // 5. PITCHED AUTUMN-SHINGLE ROOF & GLOWING RIDGE HARVEST CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((AC_Z1 - AC_Z0) / 2) + 3; // 41
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(AC_X0 - 3, ry, MID_Z - dz, AC_X1 + 3, ry + 2, MID_Z - dz, autumnShingle, 'thatch');
    g.box(AC_X0 - 3, ry, MID_Z + dz, AC_X1 + 3, ry + 2, MID_Z + dz, autumnShingle, 'thatch');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 3) {
      g.box(AC_X0, EAVES + 1, MID_Z - dz, AC_X0 + 2, ry, MID_Z - dz, plaster, 'plaster');
      g.box(AC_X0, EAVES + 1, MID_Z + dz, AC_X0 + 2, ry, MID_Z + dz, plaster, 'plaster');
      g.box(AC_X1 - 2, EAVES + 1, MID_Z - dz, AC_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(AC_X1 - 2, EAVES + 1, MID_Z + dz, AC_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  g.box(AC_X0 - 4, RIDGE + 1, MID_Z - 1, AC_X1 + 4, RIDGE + 3, MID_Z + 1, oakDark, 'timber');

  // Glowing Ridge Harvest Lantern Cupola (centered at MID, MID_Z, y = RIDGE - 2 .. 101)
  g.box(MID - 5, RIDGE - 2, MID_Z - 5, MID + 5, RIDGE + 3, MID_Z + 5, oakDark, 'timber');
  g.box(MID - 3, RIDGE + 4, MID_Z - 3, MID + 3, RIDGE + 8, MID_Z + 3, pumpkinGlow, 'emissive');
  for (const [cx, cz] of [[MID - 4, MID_Z - 4], [MID + 4, MID_Z - 4], [MID - 4, MID_Z + 4], [MID + 4, MID_Z + 4]]) {
    g.box(cx, RIDGE + 4, cz, cx, RIDGE + 9, cz, oakDark, 'timber');
  }
  g.box(MID - 5, RIDGE + 9, MID_Z - 5, MID + 5, RIDGE + 11, MID_Z + 5, autumnShingle, 'thatch');
  g.box(MID - 2, RIDGE + 12, MID_Z - 2, MID + 2, RIDGE + 13, MID_Z + 2, oakDark, 'timber');

  // =========================================================================
  // 6. SPICED-CIDER HEARTH (HOLLOW FLUE), PRODUCE TROUGH & MARKET STALLS
  // =========================================================================
  // Northwest Spiced-Cider & Roasted-Chestnut Stone Hearth & Chimney (CHIM_X0..CHIM_X1, CHIM_Z0..CHIM_Z1)
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, sandDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, sandMid, 'ashlar');
  g.clearBox(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 12, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // East Dry-Carved Stone Produce-Washing Trough (zero water voxels)
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, sandMid, 'ashlar');
  g.clearBox(TROUGH_X0 + 1, TROUGH_FLOOR_Y, TROUGH_Z0 + 1, TROUGH_X1 - 1, TROUGH_RIM_Y + 1, TROUGH_Z1 - 1);

  // 1F Harvest Wooden Market Stalls, Wheat Sheaves & Glowing Pumpkin Displays
  g.box(28, 1, 52, 42, 9, 78, oakPlank, 'timber');
  g.box(27, 10, 51, 43, 10, 79, oakDark, 'timber');
  addPumpkinCluster(g, 35, 11, 60, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  addPumpkinCluster(g, 35, 11, 72, pumpOrg, pumpDk, pumpkinGlow, oakDark);
  // Stacked wheat sheaves along West wall
  g.box(22, 1, 40, 27, 12, 48, straw, 'thatch');

  // 2F Autumn Lantern Viewing Gallery Tasting Tables & Warm Pumpkin Lamps
  g.box(42, FLOOR2 + 1, 46, 62, FLOOR2 + 8, 56, oakPlank, 'timber');
  g.box(50, FLOOR2 + 9, 49, 54, FLOOR2 + 12, 53, pumpkinGlow, 'emissive');
  g.box(42, FLOOR2 + 1, 68, 62, FLOOR2 + 8, 78, oakPlank, 'timber');
  g.box(50, FLOOR2 + 9, 71, 54, FLOOR2 + 12, 75, pumpkinGlow, 'emissive');
  // Wall-to-wall oak tie-beam & anchored autumn leaf swag decorations on 2F rafters
  g.box(AC_X0, FLOOR2 + 27, 59, AC_X1, FLOOR2 + 29, 61, oakDark, 'timber');
  g.box(30, FLOOR2 + 25, 58, 86, FLOOR2 + 27, 62, maple, 'plaster');
  g.box(34, FLOOR2 + 24, 59, 82, FLOOR2 + 25, 61, oakGold, 'plaster');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `pumpkin_arch_lantern`: Swaying Carved Glowing Pumpkin Lantern on South Arch
  g.box(MID, 28, AC_Z1 + 3, MID, 31, AC_Z1 + 3, iron, PUMPKIN_LANTERN_KEY);
  g.box(MID - 2, 23, AC_Z1 + 1, MID + 2, 27, AC_Z1 + 5, pumpOrg, PUMPKIN_LANTERN_KEY);
  g.box(MID - 1, 24, AC_Z1 + 1, MID + 1, 26, AC_Z1 + 5, pumpkinGlow, PUMPKIN_LANTERN_KEY);

  // 7B. `harvest_cupola_vane`: Rotating Forged-Iron & Gilded-Wheat Weathervane on Cupola
  g.box(MID, RIDGE + 13, MID_Z, MID, RIDGE + 17, MID_Z, iron, 'metal');
  g.box(MID - 6, RIDGE + 16, MID_Z, MID + 6, RIDGE + 17, MID_Z, iron, CUPOLA_VANE_KEY);
  g.box(MID + 3, RIDGE + 18, MID_Z, MID + 6, RIDGE + 20, MID_Z, oakGold, CUPOLA_VANE_KEY);

  // =========================================================================
  // 8. RECESSED WARM-AMBER FESTIVAL GALLERY WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmHarvestGlass = 0xe8c488;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, oakDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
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
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, oakDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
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
  carveWindowZ(28, 40, FLOOR2 + 10, FLOOR2 + 22, AC_Z1 - 1, 1);
  carveWindowZ(92, 104, FLOOR2 + 10, FLOOR2 + 22, AC_Z1 - 1, 1);
  carveWindowZ(56, 76, FLOOR2 + 10, FLOOR2 + 22, AC_Z0 + 1, -1);
  carveWindowZ(92, 104, FLOOR2 + 10, FLOOR2 + 22, AC_Z0 + 1, -1);
  // West & East 2F Viewing Gallery Windows
  carveWindowX(AC_X0 + 1, 52, 68, FLOOR2 + 10, FLOOR2 + 22, -1);
  carveWindowX(AC_X1 - 1, 52, 68, FLOOR2 + 10, FLOOR2 + 22, 1);

  // =========================================================================
  // 9. BRACKETED AUTUMN HARVEST PENNANTS & AWNINGS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 51 & x = 81 (between South windows 28..40 & 92..104)
  for (const bx of [51, 81]) {
    g.box(bx - 3, 58, AC_Z1 + 3, bx + 3, 59, AC_Z1 + 3, iron, 'metal');
    g.box(bx - 2, 58, AC_Z1, bx - 2, 59, AC_Z1 + 3, iron, 'metal');
    g.box(bx + 2, 58, AC_Z1, bx + 2, 59, AC_Z1 + 3, iron, 'metal');
  }
  // North 2F solid pier at x = 42 (between chimney 20..30 and North window 56..76)
  g.box(39, 58, AC_Z0 - 3, 45, 59, AC_Z0 - 3, iron, 'metal');
  g.box(40, 58, AC_Z0 - 3, 40, 59, AC_Z0, iron, 'metal');
  g.box(44, 58, AC_Z0 - 3, 44, 59, AC_Z0, iron, 'metal');
  // West & East 2F solid piers South of side windows (z = 82)
  g.box(AC_X0 - 3, 58, 78, AC_X0 - 3, 59, 86, iron, 'metal');
  g.box(AC_X0 - 3, 58, 79, AC_X0, 59, 79, iron, 'metal');
  g.box(AC_X0 - 3, 58, 85, AC_X0, 59, 85, iron, 'metal');

  g.box(AC_X1 + 3, 58, 78, AC_X1 + 3, 59, 86, iron, 'metal');
  g.box(AC_X1, 58, 79, AC_X1 + 3, 59, 79, iron, 'metal');
  g.box(AC_X1, 58, 85, AC_X1 + 3, 59, 85, iron, 'metal');
  // East 2F solid pier North of East window (z = 38)
  g.box(AC_X1 + 3, 58, 34, AC_X1 + 3, 59, 42, iron, 'metal');
  g.box(AC_X1, 58, 35, AC_X1 + 3, 59, 35, iron, 'metal');
  g.box(AC_X1, 58, 41, AC_X1 + 3, 59, 41, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(51), toLocalY(58), toLocalZ(AC_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(81), toLocalY(58), toLocalZ(AC_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerMarigold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(42), toLocalY(58), toLocalZ(AC_Z0 - 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X0 - 3), toLocalY(58), toLocalZ(82)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerMarigold,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X1 + 3), toLocalY(58), toLocalZ(82)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(AC_X1 + 3), toLocalY(58), toLocalZ(38)]),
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
