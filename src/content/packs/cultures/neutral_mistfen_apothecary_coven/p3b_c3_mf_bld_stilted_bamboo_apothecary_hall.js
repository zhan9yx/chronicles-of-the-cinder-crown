/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3b_c3_mf_bld_stilted_bamboo_apothecary_hall.js
 * Phase 3B (Wave P3B12 Seat 1) + Unified Variant B (0.0625m) Cultural Landmark Module:
 * `c3_mf_bld_stilted_bamboo_apothecary_hall` - 雾沼苦竹吊脚百草诊堂
 * (Mistfen Bitter-Bamboo Stilted Apothecary Hall).
 *
 * Architectural & Engineering Guarantees:
 *  1. Ground marsh bluestone pier (0.0m) connects directly to elevated stilted 1F apothecary deck (1.1875m)
 *     via a continuous 2.375m-wide exterior bluestone-and-bamboo staircase, and 1F connects to 2F (4.625m)
 *     via a continuous 1.5625m-wide 55-step interior bamboo-oak staircase (`levels: [0, 1.1875, 4.625]`).
 *  2. True hollowed portals & verandas (`g.clearBox`, zero blocking glass) framed with `ArchitecturalRelief`
 *     stepped piers, South bamboo-and-bluestone voussoir portal arch, lattice mullions, and exposed rafters.
 *  3. Authentic Mistfen craft at 0.0625m (1/16m) with full `paint()` surface variation, double-eave upturned
 *     reed-and-shingle hip-and-gable roof with bronze medicine-gourd finial, East decoction alchemy furnace
 *     with hollow vertical chimney flue, and dry-carved bluestone herb-washing trough.
 *  4. Two real named movable child submeshes (`apothecary_herb_lantern`, `apothecary_distill_wheel`).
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

export const entryId = 'c3_mf_bld_stilted_bamboo_apothecary_hall';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B (S = 1.6 from 0.10m)
const GRID_W = 218; // 13.625m width
const GRID_H = 186; // 11.625m height
const GRID_D = 202; // 12.625m depth

const GRADE = 0; // 0.00m marsh pier ground
const DECK = 19; // 1.1875m elevated stilted apothecary deck
const FLOOR2 = 74; // 4.625m 2F shade-drying loft deck
const EAVES = 128; // 8.00m upper roof eaves
const RIDGE = 166; // 10.375m hip-and-gable ridge
const CHIM_TOP = 154; // 9.625m East annex decoction chimney cap

const MID = 112; // Occupied voxel bbox X centerline ((26 + 197 + 1) / 2)
const MID_Z = 116; // Occupied voxel bbox Z centerline ((37 + 194 + 1) / 2)

// Main Apothecary Hall (X: 38..157, Z: 45..150)
const MH_X0 = 38;
const MH_X1 = 157;
const MH_Z0 = 45;
const MH_Z1 = 150;
const MHCX = 98; // Main hall X center

// East Distillation & Herb-Washing Annex (X: 154..192, Z: 58..138)
const EA_X0 = 154;
const EA_X1 = 192;
const EA_Z0 = 58;
const EA_Z1 = 138;

// Primary South Portal on Main Hall (centered at MHCX = 98)
const DOOR_W = 35; // 2.1875m clear width
const DOOR_H = 45; // 2.8125m clear height

// Interior 1F -> 2F Bamboo-Oak Staircase (West Bay of Main Hall)
const STAIR_X0 = 45;
const STAIR_X1 = 69; // 1.5625m clear width
const STAIR_Z_START = 138; // 55 steps: z=138 (y=20) -> z=84 (y=74)

// East Annex Decoction Furnace & Hollow-Flue Chimney Stack
const CHIM_X0 = 166;
const CHIM_X1 = 182;
const CHIM_Z0 = 62;
const CHIM_Z1 = 78;
const FLUE_X0 = 171;
const FLUE_X1 = 177;
const FLUE_Z0 = 67;
const FLUE_Z1 = 73;

// Dry-Carved Bluestone Herb-Washing & Cooling Trough (East Annex South)
const TROUGH_X0 = 166;
const TROUGH_X1 = 184;
const TROUGH_Z0 = 106;
const TROUGH_Z1 = 128;
const TROUGH_FLOOR_Y = DECK + 3;
const TROUGH_RIM_Y = DECK + 11;

// Movable child submesh keys
const LANTERN_KEY = 'apothecary_herb_lantern';
const DISTILL_KEY = 'apothecary_distill_wheel';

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
  id: 'apothecary_herb_wash_trough',
  kind: 'herb_washing_cooling_trough',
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
    z: toLocalZ(117),
    source: 'bamboo_rainwater_condenser_spout',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 2),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(117),
    target: 'marsh_grate_overflow_drain',
  }),
});

const DECOCTION_HEARTH_SPEC = Object.freeze({
  id: 'apothecary_decoction_hearth',
  roomId: 'east_distillation_annex',
  kind: 'herb_decoction_alchemy_furnace',
  firebox: Object.freeze({
    x: toLocalX(174),
    y: toLocalY(DECK + 6),
    z: toLocalZ(70),
    minX: toLocalX(CHIM_X0),
    maxX: toLocalX(CHIM_X1),
    minY: toLocalY(DECK + 2),
    maxY: toLocalY(DECK + 24),
    minZ: toLocalZ(CHIM_Z0),
    maxZ: toLocalZ(CHIM_Z1 + 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + 13),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼苦竹吊脚百草诊堂',
  nameEn: 'Mistfen Bitter-Bamboo Stilted Apothecary Hall',
  buildingRole: 'apothecary_hall',
  factionId: 'neutral_mistfen_apothecary_coven',
  lore: '专为雾沼潮湿瘴气地带营造的双层吊脚百草诊堂，底层以苍苔青石防潮墩柱与苦竹斜撑架空隔绝地湿，抬高诊堂连东翼蒸馏药坊，二层悬挑晒药问诊廊并覆弧形重檐茅草竹顶。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.4375, 3.375]),
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  footprintMeters: Object.freeze({ width: 10.2, depth: 8.8 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    bluestoneDark: 0x42504a,
    bluestoneMid: 0x596962,
    warmLime: 0xcfcab8,
    warmLimeLight: 0xdfdace,
    bambooGreen: 0x758854,
    bambooAged: 0x5e6c43,
    purpleBamboo: 0x4a3945,
    floorPlank: 0x886c48,
    reedDark: 0x423327,
    reedMid: 0x564333,
    mossGreen: 0x4c6e46,
    bronze: 0xb88e44,
    copper: 0xc47b46,
    indigoCloth: 0x2c476b,
    madderCloth: 0x9c4943,
    jadeVial: 0x58e69a,
    lanternGlow: 0xffc864,
    emberGlow: 0xff7a30,
  }),
});

export const facadePlan = Object.freeze({
  style: 'mistfen_coven_stilted_bamboo_double_eave_apothecary',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'stilted_bluestone_landing_dock_and_exterior_bamboo_stairs',
        'arched_bamboo_portal_with_swaying_herb_lantern_and_paper_lamps',
        'cantilevered_2f_herb_drying_balcony_with_indigo_madder_banners',
        'double_eave_upturned_reed_roof_with_bronze_medicine_gourd_finial',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'mossy_marsh_bluestone_stilts_and_bamboo_cross_braces',
        'warm_lime_plaster_bays_and_lattice_apothecary_windows',
        'double_eave_reed_shingle_roofline',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_covered_bamboo_herb_drying_veranda_and_racks',
        'cantilevered_2f_jetty_brackets_and_dyed_herb_banner',
        'mossy_bluestone_marsh_pilings',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_distillation_and_herb_washing_annex',
        'bluestone_and_bronze_decoction_chimney_with_hollow_flue',
        'rotating_bronze_distillation_condenser_wheel_and_herb_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'stilted_bamboo_apothecary_hall',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 1.1875, 4.625]),
  storyHeightsMeters: Object.freeze([3.4375, 3.375]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([DECOCTION_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(DECK),
  door: Object.freeze({
    cellX: MHCX,
    cellY: DECK,
    cellZ: MH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: MH_X0,
    b: MH_X1,
    c: MH_Z0,
    d: MH_Z1,
    mid: MHCX,
    grade: DECK,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 1.1875,
        rooms: Object.freeze(['marsh_stilt_landing_pier']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 1.1875,
        clearHeightM: 3.3,
        rooms: Object.freeze(['main_apothecary_dispensary', 'east_distillation_annex']),
      }),
      Object.freeze({
        level: 2,
        elevationM: 4.625,
        clearHeightM: 3.3,
        rooms: Object.freeze(['upper_herb_drying_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(MHCX),
      floorY: toLocalY(DECK),
      clearWidthM: +(DOOR_W * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
    }),
    exteriorStaircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(MHCX - 19),
      maxX: toLocalX(MHCX + 19),
      minZ: toLocalZ(169),
      maxZ: toLocalZ(187),
      riseMeters: 1.1875,
      clearWidthM: 2.375,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(84),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.4375,
      clearWidthM: 1.5625,
      headroomM: 3.0,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'marsh_stilt_landing_pier',
      name: '底层青石干栏登岸码头',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(DECK),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0),
        maxX: toLocalX(MH_X1),
        minY: 0,
        maxY: toLocalY(DECK),
        minZ: toLocalZ(168),
        maxZ: toLocalZ(194),
      }),
      features: Object.freeze([
        'mossy_bluestone_stilt_pilings',
        'exterior_bamboo_entry_stairs',
      ]),
    }),
    Object.freeze({
      id: 'main_apothecary_dispensary',
      name: '一楼百草柜与问诊药堂',
      floor: 1,
      floorY: toLocalY(DECK),
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0 + 5),
        maxX: toLocalX(MH_X1 - 5),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(MH_Z0 + 5),
        maxZ: toLocalZ(MH_Z1 - 5),
      }),
      features: Object.freeze([
        'hundred_herb_drawer_cabinet',
        'apothecary_consultation_counter',
        'west_bamboo_oak_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'east_distillation_annex',
      name: '东翼煎药蒸馏与洗药偏坊',
      floor: 1,
      floorY: toLocalY(DECK),
      ceilingY: toLocalY(FLOOR2 - 2),
      bounds: Object.freeze({
        minX: toLocalX(EA_X0 + 3),
        maxX: toLocalX(EA_X1 - 5),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 2),
        minZ: toLocalZ(EA_Z0 + 5),
        maxZ: toLocalZ(EA_Z1 - 5),
      }),
      features: Object.freeze([
        'decoction_alchemy_furnace_with_hollow_flue',
        'dry_carved_bluestone_herb_wash_trough',
        'copper_distillation_still_with_bronze_wheel',
      ]),
    }),
    Object.freeze({
      id: 'upper_herb_drying_loft',
      name: '二楼阴干晒药阁与挑廊',
      floor: 2,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0 + 5),
        maxX: toLocalX(MH_X1 - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(MH_Z0 + 5),
        maxZ: toLocalZ(MH_Z1 + 13),
      }),
      features: Object.freeze([
        'bamboo_herb_drying_racks',
        'herbalist_scroll_study_desk',
        'cantilevered_south_drying_balcony',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LANTERN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MHCX), toLocalY(69), toLocalZ(MH_Z1 + 6)]),
    speed: 1.05,
    amplitude: 0.14,
    phase: 0.4,
    description: '南门挑檐悬吊药香纸灯笼',
  }),
  Object.freeze({
    node: DISTILL_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(173), toLocalY(DECK + 21), toLocalZ(90)]),
    speed: 0.9,
    amplitude: 3.1416,
    phase: 0.0,
    description: '东翼蒸馏器青铜冷凝搅轮',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'cultural_apothecary_hall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_bamboo_portal',
      label: '南面苦竹拱门主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK + 19), z: toLocalZ(MH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_decoction_furnace',
      label: '东翼煎药炼丹药炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(174), y: toLocalY(DECK), z: toLocalZ(86) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(174), y: toLocalY(DECK + 14), z: toLocalZ(77) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(174), y: toLocalY(DECK), z: toLocalZ(90) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_counter',
      label: '一楼百草堂问诊抓药柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: toLocalY(DECK), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: toLocalY(DECK + 16), z: toLocalZ(93) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: toLocalY(DECK), z: toLocalZ(109) }) }),
    }),
    Object.freeze({
      id: 'sock_herb_lantern_control',
      label: '南门药香灯笼悬梁开关',
      part: LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(64), z: toLocalZ(MH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 14) }) }),
    }),
    Object.freeze({
      id: 'sock_distill_wheel_control',
      label: '东翼青铜冷凝搅轮',
      part: DISTILL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: toLocalY(DECK), z: toLocalZ(93) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(173), y: toLocalY(DECK + 21), z: toLocalZ(90) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(163), y: toLocalY(DECK), z: toLocalZ(96) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_apothecary_main_portal',
      kind: 'door',
      socket: 'sock_south_bamboo_portal',
      at: Object.freeze([toLocalX(MHCX), toLocalY(DECK + 19), toLocalZ(MH_Z1)]),
    }),
    Object.freeze({
      id: 'station_decoction_furnace',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_decoction_furnace',
      at: Object.freeze([toLocalX(174), toLocalY(DECK + 14), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'counter_apothecary_dispensary',
      kind: 'counter',
      socket: 'sock_apothecary_counter',
      at: Object.freeze([toLocalX(112), toLocalY(DECK + 16), toLocalZ(93)]),
    }),
    Object.freeze({
      id: 'control_herb_lantern',
      kind: 'control',
      node: LANTERN_KEY,
      socket: 'sock_herb_lantern_control',
      at: Object.freeze([toLocalX(MHCX), toLocalY(64), toLocalZ(MH_Z1 + 6)]),
    }),
    Object.freeze({
      id: 'control_distill_wheel',
      kind: 'control',
      node: DISTILL_KEY,
      socket: 'sock_distill_wheel_control',
      at: Object.freeze([toLocalX(173), toLocalY(DECK + 21), toLocalZ(90)]),
    }),
  ]),
});

function addPaperLantern(g, lx, ly, lz, bambooFn, bronzeFn, glowFn) {
  g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, bronzeFn, 'metal');
  g.box(lx - 2, ly + 2, lz - 2, lx + 2, ly + 6, lz + 2, glowFn, 'emissive');
  g.box(lx - 2, ly + 7, lz - 2, lx + 2, ly + 9, lz + 2, bambooFn, 'timber');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // V3 Surface Craft painters (kind first!)
  const blueDark = paint('ashlar', P.bluestoneDark, { grain: 0.08, mortar: 0.06 });
  const blueMid = paint('ashlar', P.bluestoneMid, { grain: 0.07, mortar: 0.05 });
  const lime = paint('plaster', P.warmLime, { grain: 0.04 });
  const limeLt = paint('plaster', P.warmLimeLight, { grain: 0.04 });
  const limeTrim = paint('ashlar', 0xbab49e, { grain: 0.05 });
  const bamboo = paint('timber', P.bambooGreen, { grain: 0.07 });
  const bambooAged = paint('timber', P.bambooAged, { grain: 0.07 });
  const bambooLight = paint('timber', 0x8b9c64, { grain: 0.06 });
  const purpleBam = paint('timber', P.purpleBamboo, { grain: 0.06 });
  const plank = paint('timber', P.floorPlank, { grain: 0.08 });
  const reedDark = paint('thatch', P.reedDark, { grain: 0.08 });
  const reedMid = paint('thatch', P.reedMid, { grain: 0.08 });
  const reedWarm = paint('thatch', 0x69543e, { grain: 0.08 });
  const moss = paint('plaster', P.mossGreen, { grain: 0.09 });
  const bronze = paint('metal', P.bronze, { grain: 0.05 });
  const copper = paint('metal', P.copper, { grain: 0.05 });
  const jadeGlow = (x, y, z) => shadeColorHex(P.jadeVial, (((x + y + z) % 3) - 1) * 0.04);
  const lanternGlow = (x, y, z) => shadeColorHex(P.lanternGlow, (((x + y + z) % 3) - 1) * 0.03);
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);

  // =========================================================================
  // 1. MARSH BLUESTONE FOUNDATION SLAB (y = 0, bufMinY === 0) & STILT PILINGS
  // =========================================================================
  g.box(26, GRADE, 42, 196, GRADE + 1, 194, blueDark, 'ashlar');
  g.box(26, GRADE, 189, 196, GRADE + 1, 194, moss, 'plaster');

  // Stilted mossy bluestone pilings & bitter-bamboo stilts elevating deck to DECK = 19 (1.1875m)
  const stiltXs = [29, 58, 86, 115, 144, 170, 189];
  const stiltZs = [45, 83, 122, 150, 165];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      if (sx > 160 && (sz < EA_Z0 - 3 || sz > EA_Z1 + 3)) continue;
      g.box(sx, 2, sz, sx + 4, 8, sz + 4, blueMid, 'ashlar');
      g.box(sx, 8, sz, sx + 4, 10, sz + 4, moss, 'plaster');
      g.box(sx, 11, sz, sx + 3, DECK - 1, sz + 3, bambooAged, 'timber');
    }
  }
  // Horizontal bamboo tie-beams bracing stilts
  g.box(29, 12, 150, 160, 14, 152, bambooAged, 'timber');
  g.box(29, 12, 45, 160, 14, 47, bambooAged, 'timber');

  // =========================================================================
  // 2. ELEVATED 1F APOTHECARY PLATFORM (y = 17..19) & EXTERIOR ENTRY STAIRS
  // =========================================================================
  g.box(27, DECK - 2, 43, 160, DECK, 168, plank, 'timber');
  g.box(27, DECK - 2, 166, 160, DECK, 168, bamboo, 'timber');
  g.box(27, DECK - 2, 43, 29, DECK, 168, bamboo, 'timber');
  g.box(154, DECK - 2, 56, 194, DECK, 139, plank, 'timber');

  // Continuous 19-step exterior bamboo-and-bluestone staircase (0.0m -> 1.1875m)
  const extX0 = MHCX - 19; // 79
  const extX1 = MHCX + 19; // 117
  for (let step = 0; step < DECK; step += 1) {
    const sy = 1 + step;
    const sz = 187 - step;
    g.box(extX0, 2, sz, extX1, sy, sz, (step % 2 === 0) ? blueMid : plank, 'ashlar');
    g.box(extX0 - 3, 2, sz, extX0 - 1, sy + 9, sz, bamboo, 'timber');
    g.box(extX1 + 1, 2, sz, extX1 + 3, sy + 9, sz, bamboo, 'timber');
  }
  // Twin warm paper lanterns on marsh pier posts flanking stair foot
  g.box(extX0 - 3, 2, 188, extX0 - 1, 22, 190, purpleBam, 'timber');
  g.box(extX1 + 1, 2, 188, extX1 + 3, 22, 190, purpleBam, 'timber');
  addPaperLantern(g, extX0 - 2, 23, 189, purpleBam, bronze, lanternGlow);
  addPaperLantern(g, extX1 + 2, 23, 189, purpleBam, bronze, lanternGlow);

  // South veranda bamboo balustrades flanking entry stairs
  g.box(29, DECK + 1, 166, extX0 - 3, DECK + 12, 168, bamboo, 'timber');
  g.box(extX1 + 3, DECK + 1, 166, 158, DECK + 12, 168, bamboo, 'timber');

  // =========================================================================
  // 3. MAIN APOTHECARY HALL & EAST ANNEX SHELLS (Warm Lime + Bitter Bamboo)
  // =========================================================================
  const W_T = 5;
  g.box(MH_X0, DECK + 1, MH_Z0, MH_X1, EAVES, MH_Z1, lime, 'plaster');
  g.clearBox(MH_X0 + W_T, DECK + 1, MH_Z0 + W_T, MH_X1 - W_T, EAVES - 2, MH_Z1 - W_T);

  // ArchitecturalRelief: stepped piers on all 4 facades of Main Hall
  const frontStamp = wallFrame(g, 'front', MH_Z1);
  const rearStamp = wallFrame(g, 'rear', MH_Z0);
  const leftStamp = wallFrame(g, 'left', MH_X0);
  const rightStamp = wallFrame(g, 'right', MH_X1);

  for (const fx of [MH_X0 + 2, 68, 128, MH_X1 - 2]) {
    steppedPier(frontStamp, { center: fx, base: DECK + 1, spring: EAVES - 2, half: 3, stone: bamboo, trim: purpleBam });
    steppedPier(rearStamp, { center: fx, base: DECK + 1, spring: EAVES - 2, half: 3, stone: bamboo, trim: purpleBam });
  }
  for (const fz of [MH_Z0 + 2, 77, 112, MH_Z1 - 2]) {
    steppedPier(leftStamp, { center: fz, base: DECK + 1, spring: EAVES - 2, half: 3, stone: bamboo, trim: purpleBam });
    steppedPier(rightStamp, { center: fz, base: DECK + 1, spring: EAVES - 2, half: 3, stone: bamboo, trim: purpleBam });
  }

  // Horizontal purple-bamboo belt beams at 1F/2F transition & eaves
  for (const by of [DECK + 1, FLOOR2 - 1, EAVES - 2]) {
    g.box(MH_X0 - 2, by, MH_Z0 - 2, MH_X1 + 2, by + 2, MH_Z1 + 2, purpleBam, 'timber');
    g.clearBox(MH_X0 + 4, by, MH_Z0 + 4, MH_X1 - 4, by + 2, MH_Z1 - 4);
  }

  // East Distillation & Herb-Washing Annex (1-story, y = DECK + 1 .. FLOOR2)
  g.box(EA_X0, DECK + 1, EA_Z0, EA_X1, FLOOR2, EA_Z1, limeLt, 'plaster');
  g.clearBox(EA_X0 + 3, DECK + 1, EA_Z0 + W_T, EA_X1 - W_T, FLOOR2 - 2, EA_Z1 - W_T);
  g.box(EA_X1 - 3, DECK + 1, EA_Z0, EA_X1 + 1, FLOOR2, EA_Z0 + 3, bamboo, 'timber');
  g.box(EA_X1 - 3, DECK + 1, EA_Z1 - 3, EA_X1 + 1, FLOOR2, EA_Z1, bamboo, 'timber');

  // West Covered Herb-Drying Veranda colonnade posts & bamboo herb racks
  for (const vz of [51, 83, 115, 147]) {
    g.box(29, DECK + 1, vz, 31, FLOOR2, vz + 2, bamboo, 'timber');
  }
  g.box(29, FLOOR2 - 3, 48, 38, FLOOR2, 150, purpleBam, 'timber');
  g.box(30, DECK + 1, 58, 35, DECK + 25, 77, bambooAged, 'timber');
  g.box(30, DECK + 16, 61, 35, DECK + 22, 74, moss, 'plaster');

  // =========================================================================
  // 4. SECOND FLOOR SLAB (y = 72..74) + CANTILEVERED SOUTH BALCONY + ARCHWAYS
  // =========================================================================
  g.box(MH_X0 + 3, FLOOR2 - 2, MH_Z0 + 3, MH_X1 - 3, FLOOR2, MH_Z1 + 14, plank, 'timber');
  for (const bx of [45, 70, 125, 150]) {
    g.box(bx, FLOOR2 - 8, MH_Z1, bx + 3, FLOOR2 - 3, MH_Z1 + 10, purpleBam, 'timber');
    g.box(bx, FLOOR2 - 3, MH_Z1, bx + 3, FLOOR2 - 1, MH_Z1 + 14, purpleBam, 'timber');
  }
  // 2F cantilevered South balcony bamboo railings
  g.box(MH_X0 + 3, FLOOR2 + 1, MH_Z1 + 12, MH_X1 - 3, FLOOR2 + 12, MH_Z1 + 14, bamboo, 'timber');
  g.box(MH_X0 + 3, FLOOR2 + 1, MH_Z1, MH_X0 + 5, FLOOR2 + 12, MH_Z1 + 14, bamboo, 'timber');
  g.box(MH_X1 - 5, FLOOR2 + 1, MH_Z1, MH_X1 - 3, FLOOR2 + 12, MH_Z1 + 14, bamboo, 'timber');
  // 2F balcony corner posts supporting upper eave
  g.box(MH_X0 + 3, FLOOR2 + 13, MH_Z1 + 12, MH_X0 + 5, EAVES, MH_Z1 + 14, purpleBam, 'timber');
  g.box(MH_X1 - 5, FLOOR2 + 13, MH_Z1 + 12, MH_X1 - 3, EAVES, MH_Z1 + 14, purpleBam, 'timber');

  // Wide interior archway: Main Hall -> East Distillation Annex
  g.clearBox(MH_X1 - 6, DECK + 1, 77, EA_X0 + 6, DECK + 42, 118);
  // Open doorway: Main Hall -> West Drying Veranda
  g.clearBox(MH_X0 - 3, DECK + 1, 90, MH_X0 + 6, DECK + 42, 115);
  // Open doorway: 2F Loft -> Cantilevered South Herb-Drying Balcony
  g.clearBox(MHCX - 14, FLOOR2 + 1, MH_Z1 - 5, MHCX + 14, FLOOR2 + 42, MH_Z1 + 5);

  // =========================================================================
  // 5. CONTINUOUS WALKABLE 1F (1.1875m) -> 2F (4.625m) BAMBOO-OAK STAIRCASE
  // =========================================================================
  g.clearBox(STAIR_X0, FLOOR2 - 2, 84, STAIR_X1, FLOOR2 + 48, STAIR_Z_START + 3);

  const riseSteps = FLOOR2 - DECK; // 55
  for (let step = 0; step < riseSteps; step += 1) {
    const sy = DECK + 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > DECK + 1) {
      g.box(STAIR_X0, DECK + 1, sz, STAIR_X1, sy - 1, sz, bambooAged, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, plank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 2, sy + 2, sz, bamboo, 'timber');
    g.box(STAIR_X1 - 2, sy, sz, STAIR_X1, sy + 2, sz, bamboo, 'timber');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab
  g.box(STAIR_X1 + 2, FLOOR2 + 1, 84, STAIR_X1 + 3, FLOOR2 + 14, 142, bamboo, 'timber');
  g.box(STAIR_X1 + 2, FLOOR2 + 15, 84, STAIR_X1 + 3, FLOOR2 + 16, 142, purpleBam, 'timber');
  g.box(STAIR_X0, FLOOR2 + 1, 142, STAIR_X1 + 3, FLOOR2 + 14, 143, bamboo, 'timber');
  g.box(STAIR_X0, FLOOR2 + 15, 142, STAIR_X1 + 3, FLOOR2 + 16, 143, purpleBam, 'timber');

  // =========================================================================
  // 6. PRIMARY SOUTH BAMBOO PORTAL (True Hollowed, Zero Glass) + VOUSSOIR ARCH
  // =========================================================================
  const doorX0 = MHCX - Math.floor(DOOR_W / 2); // 81
  const doorX1 = MHCX + Math.floor(DOOR_W / 2); // 115
  archRing(frontStamp, {
    center: MHCX,
    spring: DECK + DOOR_H - 14,
    radius: 17,
    thickness: 4,
    depth: 4,
    stone: bambooLight,
    joint: purpleBam,
    key: bronze,
  });
  g.box(doorX0 - 4, DECK + 1, MH_Z1, doorX0 - 1, DECK + DOOR_H + 5, MH_Z1 + 3, purpleBam, 'timber');
  g.box(doorX1 + 1, DECK + 1, MH_Z1, doorX1 + 4, DECK + DOOR_H + 5, MH_Z1 + 3, purpleBam, 'timber');
  g.box(doorX0 - 6, DECK + DOOR_H + 2, MH_Z1, doorX1 + 6, DECK + DOOR_H + 6, MH_Z1 + 4, purpleBam, 'timber');
  g.clearBox(doorX0, DECK + 1, MH_Z1 - 6, doorX1, DECK + DOOR_H, MH_Z1 + 7);

  // Twin warm yellow paper lanterns flanking South Portal
  addPaperLantern(g, doorX0 - 3, DECK + 29, MH_Z1 + 5, purpleBam, bronze, lanternGlow);
  addPaperLantern(g, doorX1 + 3, DECK + 29, MH_Z1 + 5, purpleBam, bronze, lanternGlow);

  // =========================================================================
  // 7. DOUBLE-EAVE UPTURNED REED-AND-SHINGLE ROOFS & BRONZE GOURD FINIAL
  // =========================================================================
  for (let dx = 0; dx <= 38; dx += 1) {
    const ry = FLOOR2 + Math.floor(((38 - dx) * 22) / 38);
    const rFn = (dx % 3 === 0) ? reedWarm : ((dx % 2 === 0) ? reedMid : reedDark);
    g.box(EA_X0 + dx, ry, EA_Z0 - 3, EA_X0 + dx, ry + 3, EA_Z1 + 3, rFn, 'thatch');
  }
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = FLOOR2 + Math.floor((dx * 13) / 12);
    g.box(26 + dx, ry, 45, 26 + dx, ry + 3, 154, (dx % 2 === 0) ? reedMid : reedWarm, 'thatch');
  }

  // Upper signature hip-and-gable reed roof over Main Hall (y = EAVES .. RIDGE)
  const roofHalfZ = Math.floor((MH_Z1 + 10 - (MH_Z0 - 6)) / 2); // 60
  const roofMidZ = Math.floor((MH_Z0 - 6 + MH_Z1 + 10) / 2); // 99
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const t = (roofHalfZ - dz) / roofHalfZ;
    const ry = EAVES + Math.floor(Math.pow(t, 1.15) * (RIDGE - EAVES));
    const xInset = Math.max(0, Math.floor((1 - t) * 3));
    const rFn = (dz % 3 === 0) ? reedWarm : ((dz % 2 === 0) ? reedMid : reedDark);
    g.box(MH_X0 - 6 + xInset, ry, roofMidZ - dz, MH_X1 + 6 - xInset, ry + 3, roofMidZ - dz, rFn, 'thatch');
    g.box(MH_X0 - 6 + xInset, ry, roofMidZ + dz, MH_X1 + 6 - xInset, ry + 3, roofMidZ + dz, rFn, 'thatch');
  }
  // Exposed bamboo rafter tails beneath upper eaves
  for (let rx = MH_X0; rx <= MH_X1; rx += 14) {
    g.box(rx, EAVES - 2, MH_Z1 + 2, rx + 2, EAVES, MH_Z1 + 10, bambooAged, 'timber');
    g.box(rx, EAVES - 2, MH_Z0 - 6, rx + 2, EAVES, MH_Z0 - 1, bambooAged, 'timber');
  }
  // Fill West & East gable triangles beneath upper roof
  for (let dz = 0; dz <= 51; dz += 1) {
    const t = (51 - dz) / 51;
    const ry = EAVES + Math.floor(Math.pow(t, 1.15) * (RIDGE - EAVES));
    if (ry > EAVES + 1) {
      g.box(MH_X0, EAVES + 1, roofMidZ - dz, MH_X0 + 3, ry, roofMidZ - dz, bambooAged, 'timber');
      g.box(MH_X0, EAVES + 1, roofMidZ + dz, MH_X0 + 3, ry, roofMidZ + dz, bambooAged, 'timber');
      g.box(MH_X1 - 3, EAVES + 1, roofMidZ - dz, MH_X1, ry, roofMidZ - dz, bambooAged, 'timber');
      g.box(MH_X1 - 3, EAVES + 1, roofMidZ + dz, MH_X1, ry, roofMidZ + dz, bambooAged, 'timber');
    }
  }
  // Purple-bamboo ridge beam & upturned eave corner horns
  g.box(MH_X0 - 8, RIDGE + 2, roofMidZ - 2, MH_X1 + 8, RIDGE + 5, roofMidZ + 2, purpleBam, 'timber');
  for (const [cx, cz] of [[MH_X0 - 6, MH_Z0 - 6], [MH_X1 + 6, MH_Z0 - 6], [MH_X0 - 6, MH_Z1 + 10], [MH_X1 + 6, MH_Z1 + 10]]) {
    g.box(cx - 2, EAVES + 2, cz - 2, cx + 2, EAVES + 6, cz + 2, purpleBam, 'timber');
  }
  // Central Bronze Medicine-Gourd Ridge Finial (y = RIDGE + 5 .. RIDGE + 18)
  g.box(MHCX - 3, RIDGE + 5, roofMidZ - 3, MHCX + 3, RIDGE + 8, roofMidZ + 3, bronze, 'metal');
  g.box(MHCX - 2, RIDGE + 9, roofMidZ - 2, MHCX + 2, RIDGE + 11, roofMidZ + 2, bronze, 'metal');
  g.box(MHCX - 3, RIDGE + 12, roofMidZ - 3, MHCX + 3, RIDGE + 15, roofMidZ + 3, bronze, 'metal');
  g.box(MHCX - 1, RIDGE + 16, roofMidZ - 1, MHCX + 1, RIDGE + 18, roofMidZ + 1, bronze, 'metal');

  // =========================================================================
  // 8. EAST ANNEX DECOCTION FURNACE, HOLLOW CHIMNEY FLUE & HERB WASH TROUGH
  // =========================================================================
  g.box(CHIM_X0, DECK + 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, blueMid, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, blueDark, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, bronze, 'metal');
  g.clearBox(CHIM_X0 + 3, DECK + 5, CHIM_Z0 + 5, CHIM_X1 - 3, DECK + 19, CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, DECK + 3, CHIM_Z0 + 5, CHIM_X1 - 3, DECK + 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.box(CHIM_X0 + 5, DECK + 8, CHIM_Z0 + 6, CHIM_X1 - 5, DECK + 13, CHIM_Z1 - 2, copper, 'metal');
  g.box(CHIM_X0 + 6, DECK + 14, CHIM_Z0 + 8, CHIM_X1 - 6, DECK + 16, CHIM_Z1 - 3, jadeGlow, 'emissive');
  g.clearBox(FLUE_X0, DECK + 16, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // Dry-carved bluestone herb-washing & distillation cooling trough (zero water voxels)
  g.box(TROUGH_X0, DECK + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, blueDark, 'ashlar');
  g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, moss, 'plaster');
  g.clearBox(TROUGH_X0 + 2, TROUGH_FLOOR_Y, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  g.box(TROUGH_X0 - 2, DECK + 1, 115, TROUGH_X0, TROUGH_RIM_Y + 5, 118, bamboo, 'timber');
  g.box(TROUGH_X0, TROUGH_RIM_Y + 3, 115, TROUGH_X0 + 3, TROUGH_RIM_Y + 5, 118, bamboo, 'timber');

  // =========================================================================
  // 9. 1F & 2F APOTHECARY INTERIOR FURNISHINGS (Herb Cabinet, Counter, Drying Loft)
  // =========================================================================
  g.box(77, DECK + 1, MH_Z0 + 5, 147, DECK + 42, MH_Z0 + 13, purpleBam, 'timber');
  g.box(80, DECK + 6, MH_Z0 + 13, 144, DECK + 38, MH_Z0 + 13, plank, 'timber');
  for (let vx = 83; vx <= 141; vx += 10) {
    g.box(vx, DECK + 19, MH_Z0 + 13, vx + 2, DECK + 24, MH_Z0 + 15, jadeGlow, 'emissive');
  }

  g.box(86, DECK + 1, 83, 138, DECK + 16, 93, plank, 'timber');
  g.box(85, DECK + 17, 82, 139, DECK + 18, 94, bamboo, 'timber');
  addPaperLantern(g, 112, DECK + 19, 88, purpleBam, bronze, lanternGlow);

  g.box(90, FLOOR2 + 1, 58, 144, FLOOR2 + 29, 67, bambooAged, 'timber');
  g.clearBox(93, FLOOR2 + 5, 58, 141, FLOOR2 + 24, 67);
  g.box(93, FLOOR2 + 18, 59, 141, FLOOR2 + 22, 66, moss, 'plaster');
  g.box(109, FLOOR2 + 1, 106, 144, FLOOR2 + 14, 122, plank, 'timber');
  addPaperLantern(g, 126, FLOOR2 + 15, 114, purpleBam, bronze, lanternGlow);
  g.box(114, FLOOR2 + 15, 110, 117, FLOOR2 + 20, 114, jadeGlow, 'emissive');

  // =========================================================================
  // 10. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  g.box(MHCX - 2, 69, MH_Z1, MHCX + 2, 71, MH_Z1 + 8, purpleBam, 'timber');
  g.box(MHCX - 1, 62, MH_Z1 + 5, MHCX + 1, 69, MH_Z1 + 7, bronze, LANTERN_KEY);
  g.box(MHCX - 3, 56, MH_Z1 + 3, MHCX + 3, 62, MH_Z1 + 9, lanternGlow, LANTERN_KEY);
  g.box(MHCX - 2, 54, MH_Z1 + 4, MHCX + 2, 55, MH_Z1 + 8, bronze, LANTERN_KEY);

  g.box(171, DECK + 1, 85, 178, DECK + 29, 88, copper, 'metal');
  g.box(173, DECK + 19, 88, 176, DECK + 22, 91, bronze, 'metal');
  g.box(166, DECK + 19, 90, 181, DECK + 22, 91, bronze, DISTILL_KEY);
  g.box(173, DECK + 13, 90, 176, DECK + 29, 91, bronze, DISTILL_KEY);
  g.box(168, DECK + 14, 90, 179, DECK + 16, 91, copper, DISTILL_KEY);
  g.box(168, DECK + 26, 90, 179, DECK + 28, 91, copper, DISTILL_KEY);

  // =========================================================================
  // 11. RECESSED LATTICE APOTHECARY WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const apothecaryTint = 0xc8dfb8;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, bamboo, 'timber');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    // Bamboo sill, drip hood & lattice cross-mullions
    g.box(wx0 - 3, wy0 - 3, Math.min(wzWall, wzWall + faceSign * 3), wx1 + 3, wy0 - 2, Math.max(wzWall, wzWall + faceSign * 3), limeTrim, 'ashlar');
    g.box(wx0 - 3, wy1 + 2, Math.min(wzWall, wzWall + faceSign * 3), wx1 + 3, wy1 + 4, Math.max(wzWall, wzWall + faceSign * 3), purpleBam, 'timber');
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(mx, wy0, wzWall, mx, wy1, wzWall, bamboo, 'timber');
    g.box(wx0, my, wzWall, wx1, my, wzWall, bamboo, 'timber');
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: apothecaryTint,
      opacity: 0.40,
    }));
  }

  carveWindowZ(48, 67, DECK + 16, DECK + 38, MH_Z1 - 2, 1);
  carveWindowZ(128, 147, DECK + 16, DECK + 38, MH_Z1 - 2, 1);
  carveWindowZ(48, 67, FLOOR2 + 13, FLOOR2 + 35, MH_Z1 - 2, 1);
  carveWindowZ(128, 147, FLOOR2 + 13, FLOOR2 + 35, MH_Z1 - 2, 1);
  carveWindowZ(51, 70, DECK + 16, DECK + 38, MH_Z0 + 2, -1);
  carveWindowZ(125, 144, DECK + 16, DECK + 38, MH_Z0 + 2, -1);
  carveWindowZ(51, 70, FLOOR2 + 13, FLOOR2 + 35, MH_Z0 + 2, -1);
  carveWindowZ(125, 144, FLOOR2 + 13, FLOOR2 + 35, MH_Z0 + 2, -1);

  // =========================================================================
  // 12. BRACKETED INDIGO & MADDER HERB BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [45, 150]) {
    g.box(bx - 5, 115, MH_Z1 + 4, bx + 5, 117, MH_Z1 + 5, purpleBam, 'timber');
    g.box(bx - 3, 115, MH_Z1 - 1, bx - 3, 117, MH_Z1 + 5, purpleBam, 'timber');
    g.box(bx + 3, 115, MH_Z1 - 1, bx + 3, 117, MH_Z1 + 5, purpleBam, 'timber');
  }
  g.box(MH_X0 - 5, 115, 93, MH_X0 - 4, 117, 106, purpleBam, 'timber');
  g.box(MH_X0 - 5, 115, 94, MH_X0, 117, 95, purpleBam, 'timber');
  g.box(MH_X0 - 5, 115, 104, MH_X0, 117, 105, purpleBam, 'timber');

  g.box(EA_X1 + 4, 67, 93, EA_X1 + 5, 69, 106, purpleBam, 'timber');
  g.box(EA_X1, 67, 94, EA_X1 + 5, 69, 95, purpleBam, 'timber');
  g.box(EA_X1, 67, 104, EA_X1 + 5, 69, 105, purpleBam, 'timber');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(45.5), +(toLocalY(115.5) - 1.75 * 0.5).toFixed(4), toLocalZ(MH_Z1 + 5)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.indigoCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(150.5), +(toLocalY(115.5) - 1.75 * 0.5).toFixed(4), toLocalZ(MH_Z1 + 5)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.madderCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MH_X0 - 4.5), +(toLocalY(115.5) - 1.80 * 0.5).toFixed(4), toLocalZ(100)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.indigoCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EA_X1 + 5), +(toLocalY(67.5) - 1.65 * 0.5).toFixed(4), toLocalZ(100)]),
      size: Object.freeze([0.70, 1.65]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.madderCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.1,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.16,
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
      if (buf && (buf.materialKey === LANTERN_KEY || buf.materialKey === DISTILL_KEY)) {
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,11.625,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.062,0,-2.194],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.062,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.194],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.062,"z":0,"hx":2.213,"hz":3.9,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.233,"z":-1.804,"hx":2.042,"hz":2.096,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.233,"z":2.116,"hx":2.042,"hz":1.784,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.062,"z":0,"hx":2.213,"hz":3.9,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.233,"z":0,"hx":2.042,"hz":3.9,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.7342,0,-1.804],[1.0078,0,-1.804]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.233,0,-0.5464],[2.233,0,1.0456]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.7342,4.2,0],[1.0078,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.062,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.233,0,-1.804]},{"id":"target_f0_intake_counter","kind":"room","at":[2.233,0,2.116]},{"id":"target_f1_master_loft","kind":"room","at":[-2.062,4.2,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.233,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":0,"z":-2.194,"hx":4.275,"hz":1.706,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":-2.3185,"z":1.726,"hx":1.9565,"hz":2.174,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":1.9765,"z":1.726,"hx":2.2985,"hz":2.174,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":0,"z":-2.194,"hx":4.275,"hz":1.706,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":0,"z":1.726,"hx":4.275,"hz":2.174,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-2.3185,0,-1.1704],[-2.3185,0,0.4216]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[-1.1446,0,1.726],[0.5974,0,1.726]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[0,4.2,-1.1704],[0,4.2,0.4216]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[0,0,-2.194]},{"id":"target_f0_supply_vault","kind":"room","at":[-2.3185,0,1.726]},{"id":"target_f0_intake_counter","kind":"room","at":[1.9765,0,1.726]},{"id":"target_f1_master_loft","kind":"room","at":[0,4.2,-2.194]},{"id":"target_f1_drafting_bay","kind":"room","at":[0,4.2,1.726]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"apothecary_herb_wash_trough","closedShell":true,"initialMass":0,"capacityL":328,"spillRimY":1.3125,"allowedKinds":["water"],"ports":[{"id":"apothecary_herb_wash_trough_top","kind":"open_top","localPos":{"x":4,"y":1.3125,"z":0.4375},"normal":{"x":0,"y":1,"z":0},"radiusM":0.375}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
