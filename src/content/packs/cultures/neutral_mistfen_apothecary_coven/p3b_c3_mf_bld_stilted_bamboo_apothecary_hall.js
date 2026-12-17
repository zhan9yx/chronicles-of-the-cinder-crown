/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3b_c3_mf_bld_stilted_bamboo_apothecary_hall.js
 * Phase 3B (Wave P3B12 Seat 1) Reworked Cultural Landmark Module:
 * `c3_mf_bld_stilted_bamboo_apothecary_hall` - 雾沼苦竹吊脚百草诊堂
 * (Mistfen Bitter-Bamboo Stilted Apothecary Hall).
 *
 * Phase 3B Repairs & Mistfen Stilted Bamboo Heritage Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Ground marsh bluestone pier (0.0m) connects directly to the elevated stilted
 *         1F apothecary deck (1.20m) via a continuous 2.40m-wide 12-step exterior
 *         bluestone-and-bamboo entry staircase.
 *       - Elevated 1F apothecary hall (1.20m) connects directly to the 2F shade-drying
 *         loft & cantilevered herb balcony (4.60m) via a continuous 1.60m-wide 34-step
 *         interior bamboo-oak staircase with generous stairwell cutout, >= 3.0m clear
 *         headroom, solid risers, and solidly seated balustrades (`levels: [0, 1.2, 4.6]`).
 *  2. True hollowed portals & verandas (`g.clearBox`, zero blocking glass):
 *       - Primary South arched bamboo portal (2.20m wide x 2.80m high) flanked by
 *         warm yellow paper lanterns.
 *       - Open West covered herb-drying veranda doorway, East distillation annex archway,
 *         and 2F cantilevered herb-drying balcony doorway.
 *  3. Authentic Mistfen craft & nocturnal herbal glow:
 *       - Stilted mossy bluestone pilings, bitter-bamboo framing, warm-lime plaster walls,
 *         double-eave upturned reed-and-shingle hip-and-gable roof with bronze medicine-gourd
 *         ridge finial, East decoction alchemy furnace with eerie-green herbal glow & true
 *         continuous hollow vertical chimney flue, and dry-carved bluestone herb-washing
 *         trough (strictly zero baked water voxels).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `apothecary_herb_lantern`: swaying bronze-and-paper herb lantern suspended over
 *         the South portal bracket beam.
 *       - `apothecary_distill_wheel`: rotating bronze distillation condenser wheel in the
 *         East alchemy annex.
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

export const entryId = 'c3_mf_bld_stilted_bamboo_apothecary_hall';

const VS = 0.10; // 100mm Mistfen bamboo & bluestone stilt craft
const GRID_W = 136; // 13.60m width
const GRID_H = 116; // 11.60m height
const GRID_D = 126; // 12.60m depth

const GRADE = 0; // 0.00m marsh pier ground
const DECK = 12; // 1.20m elevated stilted apothecary deck
const FLOOR2 = 46; // 4.60m 2F shade-drying loft deck
const EAVES = 80; // 8.00m upper roof eaves
const RIDGE = 104; // 10.40m hip-and-gable ridge
const CHIM_TOP = 96; // 9.60m East annex decoction chimney cap

const MID = 68; // X centerline (6.80m)
const MID_Z = 63; // Z centerline (6.30m)

// Main Apothecary Hall (X: 24..98, Z: 28..94)
const MH_X0 = 24;
const MH_X1 = 98;
const MH_Z0 = 28;
const MH_Z1 = 94;
const MHCX = 61; // Main hall X center

// East Distillation & Herb-Washing Annex (X: 96..120, Z: 36..86)
const EA_X0 = 96;
const EA_X1 = 120;
const EA_Z0 = 36;
const EA_Z1 = 86;

// Primary South Portal on Main Hall (centered at MHCX = 61)
const DOOR_W = 22; // 2.20m clear width
const DOOR_H = 28; // 2.80m clear height

// Interior 1F -> 2F Bamboo-Oak Staircase (West Bay of Main Hall)
const STAIR_X0 = 28;
const STAIR_X1 = 43; // 1.60m clear width
const STAIR_Z_START = 86; // 34 steps: z=86 (y=13) -> z=53 (y=46)

// East Annex Decoction Furnace & Hollow-Flue Chimney Stack
const CHIM_X0 = 104;
const CHIM_X1 = 114;
const CHIM_Z0 = 39;
const CHIM_Z1 = 49;
const FLUE_X0 = 107;
const FLUE_X1 = 111;
const FLUE_Z0 = 42;
const FLUE_Z1 = 46;

// Dry-Carved Bluestone Herb-Washing & Cooling Trough (East Annex South)
const TROUGH_X0 = 104;
const TROUGH_X1 = 115;
const TROUGH_Z0 = 66;
const TROUGH_Z1 = 80;
const TROUGH_FLOOR_Y = DECK + 2;
const TROUGH_RIM_Y = DECK + 7;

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
    z: toLocalZ(73),
    source: 'bamboo_rainwater_condenser_spout',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X1 - 1),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(73),
    target: 'marsh_grate_overflow_drain',
  }),
});

const DECOCTION_HEARTH_SPEC = Object.freeze({
  id: 'apothecary_decoction_hearth',
  roomId: 'east_distillation_annex',
  kind: 'herb_decoction_alchemy_furnace',
  firebox: Object.freeze({
    x: toLocalX(109),
    y: toLocalY(DECK + 4),
    z: toLocalZ(44),
    minX: toLocalX(CHIM_X0),
    maxX: toLocalX(CHIM_X1),
    minY: toLocalY(DECK + 1),
    maxY: toLocalY(DECK + 15),
    minZ: toLocalZ(CHIM_Z0),
    maxZ: toLocalZ(CHIM_Z1 + 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(DECK + 8),
    topY: toLocalY(CHIM_TOP + 1),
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
  storyHeightsMeters: Object.freeze([3.4, 3.4]),
  doorClearWidthM: 2.2,
  doorClearHeightM: 2.8,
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
  floors: Object.freeze([0, 1.2, 4.6]),
  storyHeightsMeters: Object.freeze([3.4, 3.4]),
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
        clearHeightM: 1.2,
        rooms: Object.freeze(['marsh_stilt_landing_pier']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 1.2,
        clearHeightM: 3.3,
        rooms: Object.freeze(['main_apothecary_dispensary', 'east_distillation_annex']),
      }),
      Object.freeze({
        level: 2,
        elevationM: 4.6,
        clearHeightM: 3.3,
        rooms: Object.freeze(['upper_herb_drying_loft']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(MHCX),
      floorY: toLocalY(DECK),
      clearWidthM: 2.2,
      clearHeightM: 2.8,
    }),
    exteriorStaircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(MHCX - 12),
      maxX: toLocalX(MHCX + 12),
      minZ: toLocalZ(106),
      maxZ: toLocalZ(117),
      riseMeters: 1.2,
      clearWidthM: 2.4,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(53),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.4,
      clearWidthM: 1.6,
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
        minZ: toLocalZ(105),
        maxZ: toLocalZ(121),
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
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0 + 3),
        maxX: toLocalX(MH_X1 - 3),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(MH_Z0 + 3),
        maxZ: toLocalZ(MH_Z1 - 3),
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
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(EA_X0 + 2),
        maxX: toLocalX(EA_X1 - 3),
        minY: toLocalY(DECK),
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(EA_Z0 + 3),
        maxZ: toLocalZ(EA_Z1 - 3),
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
        minX: toLocalX(MH_X0 + 3),
        maxX: toLocalX(MH_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(MH_Z0 + 3),
        maxZ: toLocalZ(MH_Z1 + 8),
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
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MHCX), toLocalY(43), toLocalZ(MH_Z1 + 4)]),
    speed: 1.05,
    amplitude: 0.14,
    phase: 0.4,
    description: '南门挑檐悬吊药香纸灯笼',
  }),
  Object.freeze({
    node: DISTILL_KEY,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(108), toLocalY(DECK + 13), toLocalZ(56)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK + 12), z: toLocalZ(MH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_decoction_furnace',
      label: '东翼煎药炼丹药炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(109), y: toLocalY(DECK), z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(109), y: toLocalY(DECK + 9), z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(109), y: toLocalY(DECK), z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'sock_apothecary_counter',
      label: '一楼百草堂问诊抓药柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(70), y: toLocalY(DECK), z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(70), y: toLocalY(DECK + 10), z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(70), y: toLocalY(DECK), z: toLocalZ(68) }) }),
    }),
    Object.freeze({
      id: 'sock_herb_lantern_control',
      label: '南门药香灯笼悬梁开关',
      part: LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(40), z: toLocalZ(MH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MHCX), y: toLocalY(DECK), z: toLocalZ(MH_Z1 + 9) }) }),
    }),
    Object.freeze({
      id: 'sock_distill_wheel_control',
      label: '东翼青铜冷凝搅轮',
      part: DISTILL_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(DECK), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(DECK + 13), z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(DECK), z: toLocalZ(60) }) }),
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
      at: Object.freeze([toLocalX(MHCX), toLocalY(DECK + 12), toLocalZ(MH_Z1)]),
    }),
    Object.freeze({
      id: 'station_decoction_furnace',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_decoction_furnace',
      at: Object.freeze([toLocalX(109), toLocalY(DECK + 9), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'counter_apothecary_dispensary',
      kind: 'counter',
      socket: 'sock_apothecary_counter',
      at: Object.freeze([toLocalX(70), toLocalY(DECK + 10), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'control_herb_lantern',
      kind: 'control',
      node: LANTERN_KEY,
      socket: 'sock_herb_lantern_control',
      at: Object.freeze([toLocalX(MHCX), toLocalY(40), toLocalZ(MH_Z1 + 4)]),
    }),
    Object.freeze({
      id: 'control_distill_wheel',
      kind: 'control',
      node: DISTILL_KEY,
      socket: 'sock_distill_wheel_control',
      at: Object.freeze([toLocalX(108), toLocalY(DECK + 13), toLocalZ(56)]),
    }),
  ]),
});

function addPaperLantern(g, lx, ly, lz, bambooFn, bronzeFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, bronzeFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 6, lz + 1, bambooFn, 'timber');
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Material painters (kind first!)
  const blueDark = paint('ashlar', P.bluestoneDark, { grain: 0.08, mortar: 0.06 });
  const blueMid = paint('ashlar', P.bluestoneMid, { grain: 0.07, mortar: 0.05 });
  const lime = paint('plaster', P.warmLime, { grain: 0.04 });
  const limeLt = paint('plaster', P.warmLimeLight, { grain: 0.03 });
  const bamboo = paint('timber', P.bambooGreen, { grain: 0.07 });
  const bambooAged = paint('timber', P.bambooAged, { grain: 0.07 });
  const purpleBam = paint('timber', P.purpleBamboo, { grain: 0.06 });
  const plank = paint('timber', P.floorPlank, { grain: 0.08 });
  const reedDark = paint('thatch', P.reedDark, { grain: 0.08 });
  const reedMid = paint('thatch', P.reedMid, { grain: 0.08 });
  const moss = paint('plaster', P.mossGreen, { grain: 0.09 });
  const bronze = paint('metal', P.bronze, { grain: 0.05 });
  const copper = paint('metal', P.copper, { grain: 0.05 });
  const jadeGlow = (x, y, z) => shadeColorHex(P.jadeVial, (((x + y + z) % 3) - 1) * 0.04);
  const lanternGlow = (x, y, z) => shadeColorHex(P.lanternGlow, (((x + y + z) % 3) - 1) * 0.03);
  const emberGlow = (x, y, z) => shadeColorHex(P.emberGlow, (((x + y + z) % 3) - 1) * 0.04);

  // =========================================================================
  // 1. MARSH BLUESTONE FOUNDATION SLAB (y = 0, bufMinY === 0) & STILT PILINGS
  // =========================================================================
  g.box(16, GRADE, 26, 122, GRADE, 121, blueDark, 'ashlar');
  // Mossy stone trim edging along marsh pier
  g.box(16, GRADE, 118, 122, GRADE, 121, moss, 'plaster');

  // Stilted mossy bluestone pilings & bitter-bamboo stilts elevating deck to DECK = 12 (1.20m)
  const stiltXs = [18, 36, 54, 72, 90, 106, 118];
  const stiltZs = [28, 52, 76, 94, 103];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      if (sx > 100 && (sz < EA_Z0 - 2 || sz > EA_Z1 + 2)) continue;
      // Stone footing base (y = 1..5) + moss collar (y = 6) + bitter-bamboo stilt (y = 7..11)
      g.box(sx, 1, sz, sx + 2, 5, sz + 2, blueMid, 'ashlar');
      g.box(sx, 5, sz, sx + 2, 6, sz + 2, moss, 'plaster');
      g.box(sx, 7, sz, sx + 2, DECK - 1, sz + 2, bambooAged, 'timber');
    }
  }
  // Horizontal bamboo tie-beams bracing stilts at y = 8..9
  g.box(18, 8, 94, 100, 9, 95, bambooAged, 'timber');
  g.box(18, 8, 28, 100, 9, 29, bambooAged, 'timber');

  // =========================================================================
  // 2. ELEVATED 1F APOTHECARY PLATFORM (y = 11..12) & EXTERIOR ENTRY STAIRS
  // =========================================================================
  // Main Hall + West Veranda + South Entry Veranda Deck (X: 17..100, Z: 27..105)
  g.box(17, DECK - 1, 27, 100, DECK, 105, plank, 'timber');
  // Mossy bamboo rim beams around deck edge
  g.box(17, DECK - 1, 104, 100, DECK, 105, bamboo, 'timber');
  g.box(17, DECK - 1, 27, 18, DECK, 105, bamboo, 'timber');
  // East Distillation Annex Deck (X: 96..121, Z: 35..87)
  g.box(96, DECK - 1, 35, 121, DECK, 87, plank, 'timber');

  // Continuous 12-step exterior bamboo-and-bluestone staircase (0.0m -> 1.20m)
  // Centered on MHCX = 61, width 24 voxels (2.40m: x = 49..73)
  const extX0 = MHCX - 12; // 49
  const extX1 = MHCX + 12; // 73
  for (let step = 0; step < DECK; step += 1) {
    const sy = 1 + step;
    const sz = 117 - step; // step 0: z=117, y=1; step 11: z=106, y=12 (flush with deck z=105)
    g.box(extX0, 1, sz, extX1, sy, sz, (step % 2 === 0) ? blueMid : plank, 'ashlar');
    // Bamboo stair side stringers
    g.box(extX0 - 2, 1, sz, extX0 - 1, sy + 6, sz, bamboo, 'timber');
    g.box(extX1 + 1, 1, sz, extX1 + 2, sy + 6, sz, bamboo, 'timber');
  }
  // Twin warm paper lanterns on marsh pier posts flanking stair foot
  g.box(extX0 - 2, 1, 118, extX0 - 1, 14, 119, purpleBam, 'timber');
  g.box(extX1 + 1, 1, 118, extX1 + 2, 14, 119, purpleBam, 'timber');
  addPaperLantern(g, extX0 - 2, 15, 119, purpleBam, bronze, lanternGlow);
  addPaperLantern(g, extX1 + 2, 15, 119, purpleBam, bronze, lanternGlow);

  // South veranda bamboo balustrades flanking entry stairs
  g.box(18, DECK + 1, 104, extX0 - 2, DECK + 8, 105, bamboo, 'timber');
  g.box(extX1 + 2, DECK + 1, 104, 99, DECK + 8, 105, bamboo, 'timber');

  // =========================================================================
  // 3. MAIN APOTHECARY HALL & EAST ANNEX SHELLS (Warm Lime + Bitter Bamboo)
  // =========================================================================
  // Main Hall 1F + 2F outer walls (3 voxels thick)
  g.box(MH_X0, DECK + 1, MH_Z0, MH_X1, EAVES, MH_Z1, lime, 'plaster');
  g.clearBox(MH_X0 + 3, DECK + 1, MH_Z0 + 3, MH_X1 - 3, EAVES - 1, MH_Z1 - 3);

  // Bitter-bamboo corner pilasters & horizontal timber framing bands
  for (const px of [MH_X0, 42, 61, 80, MH_X1 - 2]) {
    g.box(px, DECK + 1, MH_Z1 - 1, px + 2, EAVES, MH_Z1, bamboo, 'timber');
    g.box(px, DECK + 1, MH_Z0, px + 2, EAVES, MH_Z0 + 1, bamboo, 'timber');
  }
  for (const pz of [MH_Z0, 48, 70, MH_Z1 - 2]) {
    g.box(MH_X0, DECK + 1, pz, MH_X0 + 1, EAVES, pz + 2, bamboo, 'timber');
    g.box(MH_X1 - 1, DECK + 1, pz, MH_X1, EAVES, pz + 2, bamboo, 'timber');
  }
  // Horizontal purple-bamboo belt beams at 1F/2F transition & eaves
  for (const by of [DECK + 1, FLOOR2, EAVES - 1]) {
    g.box(MH_X0 - 1, by, MH_Z0 - 1, MH_X1 + 1, by + 1, MH_Z1 + 1, purpleBam, 'timber');
    g.clearBox(MH_X0 + 2, by, MH_Z0 + 2, MH_X1 - 2, by + 1, MH_Z1 - 2);
  }

  // East Distillation & Herb-Washing Annex (1-story, y = DECK + 1 .. FLOOR2)
  g.box(EA_X0, DECK + 1, EA_Z0, EA_X1, FLOOR2, EA_Z1, limeLt, 'plaster');
  g.clearBox(EA_X0 + 2, DECK + 1, EA_Z0 + 3, EA_X1 - 3, FLOOR2 - 1, EA_Z1 - 3);
  // Bamboo corner posts on East Annex
  g.box(EA_X1 - 2, DECK + 1, EA_Z0, EA_X1, FLOOR2, EA_Z0 + 2, bamboo, 'timber');
  g.box(EA_X1 - 2, DECK + 1, EA_Z1 - 2, EA_X1, FLOOR2, EA_Z1, bamboo, 'timber');

  // West Covered Herb-Drying Veranda colonnade posts & bamboo herb racks
  for (const vz of [32, 52, 72, 92]) {
    g.box(18, DECK + 1, vz, 19, FLOOR2, vz + 1, bamboo, 'timber');
  }
  g.box(18, FLOOR2 - 2, 30, 24, FLOOR2, 94, purpleBam, 'timber');
  // Drying herb racks on West Veranda
  g.box(19, DECK + 1, 36, 22, DECK + 16, 48, bambooAged, 'timber');
  g.box(19, DECK + 10, 38, 22, DECK + 14, 46, moss, 'plaster');

  // =========================================================================
  // 4. SECOND FLOOR SLAB (y = 45..46) + CANTILEVERED SOUTH BALCONY + ARCHWAYS
  // =========================================================================
  // Main Hall 2F floor slab + cantilevered South herb-drying balcony (z = 94..103)
  g.box(MH_X0 + 2, FLOOR2 - 1, MH_Z0 + 2, MH_X1 - 2, FLOOR2, MH_Z1 + 9, plank, 'timber');
  // Purple-bamboo corbel brackets supporting cantilevered South balcony
  for (const bx of [28, 44, 78, 94]) {
    g.box(bx, FLOOR2 - 5, MH_Z1, bx + 2, FLOOR2 - 2, MH_Z1 + 6, purpleBam, 'timber');
    g.box(bx, FLOOR2 - 2, MH_Z1, bx + 2, FLOOR2 - 1, MH_Z1 + 9, purpleBam, 'timber');
  }
  // 2F cantilevered South balcony bamboo railings
  g.box(MH_X0 + 2, FLOOR2 + 1, MH_Z1 + 8, MH_X1 - 2, FLOOR2 + 8, MH_Z1 + 9, bamboo, 'timber');
  g.box(MH_X0 + 2, FLOOR2 + 1, MH_Z1, MH_X0 + 3, FLOOR2 + 8, MH_Z1 + 9, bamboo, 'timber');
  g.box(MH_X1 - 3, FLOOR2 + 1, MH_Z1, MH_X1 - 2, FLOOR2 + 8, MH_Z1 + 9, bamboo, 'timber');
  // 2F balcony corner posts supporting upper eave
  g.box(MH_X0 + 2, FLOOR2 + 9, MH_Z1 + 8, MH_X0 + 3, EAVES, MH_Z1 + 9, purpleBam, 'timber');
  g.box(MH_X1 - 3, FLOOR2 + 9, MH_Z1 + 8, MH_X1 - 2, EAVES, MH_Z1 + 9, purpleBam, 'timber');

  // Wide interior archway: Main Hall -> East Distillation Annex
  g.clearBox(MH_X1 - 4, DECK + 1, 48, EA_X0 + 4, DECK + 26, 74);
  // Open doorway: Main Hall -> West Drying Veranda
  g.clearBox(MH_X0 - 2, DECK + 1, 56, MH_X0 + 4, DECK + 26, 72);
  // Open doorway: 2F Loft -> Cantilevered South Herb-Drying Balcony
  g.clearBox(MHCX - 9, FLOOR2 + 1, MH_Z1 - 3, MHCX + 9, FLOOR2 + 26, MH_Z1 + 3);

  // =========================================================================
  // 5. CONTINUOUS WALKABLE 1F (1.2m) -> 2F (4.6m) BAMBOO-OAK STAIRCASE
  // =========================================================================
  // Carve generous stairwell opening through 2F slab with >= 3.0m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 1, 53, STAIR_X1, FLOOR2 + 30, STAIR_Z_START + 2);

  // Build 34 continuous solid-riser steps ascending South (z=86, y=13) -> North (z=53, y=46)
  const riseSteps = FLOOR2 - DECK; // 34
  for (let step = 0; step < riseSteps; step += 1) {
    const sy = DECK + 1 + step;
    const sz = STAIR_Z_START - step;
    if (sy > DECK + 1) {
      g.box(STAIR_X0, DECK + 1, sz, STAIR_X1, sy - 1, sz, bambooAged, 'timber');
    }
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, plank, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, bamboo, 'timber');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, bamboo, 'timber');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=45, z=89)
  g.box(STAIR_X1 + 2, FLOOR2 + 1, 53, STAIR_X1 + 2, FLOOR2 + 9, 89, bamboo, 'timber');
  g.box(STAIR_X1 + 2, FLOOR2 + 10, 53, STAIR_X1 + 2, FLOOR2 + 10, 89, purpleBam, 'timber');
  g.box(STAIR_X0, FLOOR2 + 1, 89, STAIR_X1 + 2, FLOOR2 + 9, 89, bamboo, 'timber');
  g.box(STAIR_X0, FLOOR2 + 10, 89, STAIR_X1 + 2, FLOOR2 + 10, 89, purpleBam, 'timber');

  // =========================================================================
  // 6. PRIMARY SOUTH BAMBOO PORTAL (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = MHCX - Math.floor(DOOR_W / 2); // 50
  const doorX1 = MHCX + Math.floor(DOOR_W / 2); // 72
  // Purple-bamboo portal jambs & upturned lintel
  g.box(doorX0 - 3, DECK + 1, MH_Z1, doorX0 - 1, DECK + DOOR_H + 3, MH_Z1 + 2, purpleBam, 'timber');
  g.box(doorX1 + 1, DECK + 1, MH_Z1, doorX1 + 3, DECK + DOOR_H + 3, MH_Z1 + 2, purpleBam, 'timber');
  g.box(doorX0 - 4, DECK + DOOR_H + 1, MH_Z1, doorX1 + 4, DECK + DOOR_H + 4, MH_Z1 + 3, purpleBam, 'timber');
  // Carve Primary South Portal cleanly (2.20m wide x 2.80m high)
  g.clearBox(doorX0, DECK + 1, MH_Z1 - 4, doorX1, DECK + DOOR_H, MH_Z1 + 5);

  // Twin warm yellow paper lanterns flanking South Portal
  addPaperLantern(g, doorX0 - 2, DECK + 18, MH_Z1 + 3, purpleBam, bronze, lanternGlow);
  addPaperLantern(g, doorX1 + 2, DECK + 18, MH_Z1 + 3, purpleBam, bronze, lanternGlow);

  // =========================================================================
  // 7. DOUBLE-EAVE UPTURNED REED-AND-SHINGLE ROOFS & BRONZE GOURD FINIAL
  // =========================================================================
  // Lower upturned skirt roof over East Annex & West Veranda (y = FLOOR2 .. FLOOR2 + 14)
  for (let dx = 0; dx <= 24; dx += 1) {
    const ry = FLOOR2 + Math.floor(((24 - dx) * 14) / 24);
    const rFn = (dx % 2 === 0) ? reedMid : reedDark;
    g.box(EA_X0 + dx, ry, EA_Z0 - 2, EA_X0 + dx, ry + 2, EA_Z1 + 2, rFn, 'thatch');
  }
  // West veranda lean-to reed eave
  for (let dx = 0; dx <= 8; dx += 1) {
    const ry = FLOOR2 + Math.floor((dx * 8) / 8);
    g.box(16 + dx, ry, 28, 16 + dx, ry + 2, 96, reedMid, 'thatch');
  }

  // Upper signature hip-and-gable reed roof over Main Hall (y = EAVES .. RIDGE)
  const roofHalfZ = Math.floor((MH_Z1 + 6 - (MH_Z0 - 4)) / 2); // 38
  const roofMidZ = Math.floor((MH_Z0 - 4 + MH_Z1 + 6) / 2); // 62
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    // Subtle concave sweep toward upturned bamboo eaves
    const t = (roofHalfZ - dz) / roofHalfZ;
    const ry = EAVES + Math.floor(Math.pow(t, 1.15) * (RIDGE - EAVES));
    const xInset = Math.max(0, Math.floor((1 - t) * 2));
    const rFn = (dz % 2 === 0) ? reedMid : reedDark;
    g.box(MH_X0 - 4 + xInset, ry, roofMidZ - dz, MH_X1 + 4 - xInset, ry + 2, roofMidZ - dz, rFn, 'thatch');
    g.box(MH_X0 - 4 + xInset, ry, roofMidZ + dz, MH_X1 + 4 - xInset, ry + 2, roofMidZ + dz, rFn, 'thatch');
  }
  // Fill West & East gable triangles beneath upper roof
  for (let dz = 0; dz <= 32; dz += 1) {
    const t = (32 - dz) / 32;
    const ry = EAVES + Math.floor(Math.pow(t, 1.15) * (RIDGE - EAVES));
    if (ry > EAVES + 1) {
      g.box(MH_X0, EAVES + 1, roofMidZ - dz, MH_X0 + 2, ry, roofMidZ - dz, bambooAged, 'timber');
      g.box(MH_X0, EAVES + 1, roofMidZ + dz, MH_X0 + 2, ry, roofMidZ + dz, bambooAged, 'timber');
      g.box(MH_X1 - 2, EAVES + 1, roofMidZ - dz, MH_X1, ry, roofMidZ - dz, bambooAged, 'timber');
      g.box(MH_X1 - 2, EAVES + 1, roofMidZ + dz, MH_X1, ry, roofMidZ + dz, bambooAged, 'timber');
    }
  }
  // Purple-bamboo ridge beam & upturned eave corner horns
  g.box(MH_X0 - 5, RIDGE + 1, roofMidZ - 1, MH_X1 + 5, RIDGE + 3, roofMidZ + 1, purpleBam, 'timber');
  for (const [cx, cz] of [[MH_X0 - 4, MH_Z0 - 4], [MH_X1 + 4, MH_Z0 - 4], [MH_X0 - 4, MH_Z1 + 6], [MH_X1 + 4, MH_Z1 + 6]]) {
    g.box(cx - 1, EAVES + 1, cz - 1, cx + 1, EAVES + 4, cz + 1, purpleBam, 'timber');
  }
  // Central Bronze Medicine-Gourd Ridge Finial (y = RIDGE + 3 .. RIDGE + 9)
  g.box(MHCX - 2, RIDGE + 3, roofMidZ - 2, MHCX + 2, RIDGE + 5, roofMidZ + 2, bronze, 'metal');
  g.box(MHCX - 1, RIDGE + 6, roofMidZ - 1, MHCX + 1, RIDGE + 7, roofMidZ + 1, bronze, 'metal');
  g.box(MHCX - 2, RIDGE + 8, roofMidZ - 2, MHCX + 2, RIDGE + 9, roofMidZ + 2, bronze, 'metal');
  g.box(MHCX, RIDGE + 10, roofMidZ, MHCX, RIDGE + 11, roofMidZ, bronze, 'metal');

  // =========================================================================
  // 8. EAST ANNEX DECOCTION FURNACE, HOLLOW CHIMNEY FLUE & HERB WASH TROUGH
  // =========================================================================
  // Bluestone & bronze chimney stack rising unobstructed through East Annex roof
  g.box(CHIM_X0, DECK + 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, blueMid, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, bronze, 'metal');
  // Carve furnace firebox facing South & lay glowing eerie-green + amber alchemy embers
  g.clearBox(CHIM_X0 + 2, DECK + 3, CHIM_Z0 + 3, CHIM_X1 - 2, DECK + 12, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, DECK + 2, CHIM_Z0 + 3, CHIM_X1 - 2, DECK + 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  // Glowing green herbal decoction cauldron atop furnace hearth
  g.box(CHIM_X0 + 3, DECK + 5, CHIM_Z0 + 4, CHIM_X1 - 3, DECK + 8, CHIM_Z1 - 1, copper, 'metal');
  g.box(CHIM_X0 + 4, DECK + 9, CHIM_Z0 + 5, CHIM_X1 - 4, DECK + 10, CHIM_Z1 - 2, jadeGlow, 'emissive');
  // Carve continuous hollow vertical chimney flue from firebox to cap
  g.clearBox(FLUE_X0, DECK + 10, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // Dry-carved bluestone herb-washing & distillation cooling trough (zero water voxels)
  g.box(TROUGH_X0, DECK + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, blueDark, 'ashlar');
  g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, moss, 'plaster');
  g.clearBox(TROUGH_X0 + 1, TROUGH_FLOOR_Y, TROUGH_Z0 + 1, TROUGH_X1 - 1, TROUGH_RIM_Y + 1, TROUGH_Z1 - 1);
  // Bamboo rainwater condenser spout feeding trough
  g.box(TROUGH_X0 - 1, DECK + 1, 72, TROUGH_X0, TROUGH_RIM_Y + 3, 74, bamboo, 'timber');
  g.box(TROUGH_X0, TROUGH_RIM_Y + 2, 72, TROUGH_X0 + 2, TROUGH_RIM_Y + 3, 74, bamboo, 'timber');

  // =========================================================================
  // 9. 1F & 2F APOTHECARY INTERIOR FURNISHINGS (Herb Cabinet, Counter, Drying Loft)
  // =========================================================================
  // 1F Full-wall Hundred-Herb Drawer Cabinet along North Wall
  g.box(48, DECK + 1, MH_Z0 + 3, 92, DECK + 26, MH_Z0 + 8, purpleBam, 'timber');
  g.box(50, DECK + 4, MH_Z0 + 8, 90, DECK + 24, MH_Z0 + 8, plank, 'timber');
  // Glowing jade elixir vials displayed along middle cabinet shelf
  for (let vx = 52; vx <= 88; vx += 6) {
    g.box(vx, DECK + 12, MH_Z0 + 8, vx + 1, DECK + 15, MH_Z0 + 9, jadeGlow, 'emissive');
  }

  // 1F Apothecary consultation & herbal weighing counter
  g.box(54, DECK + 1, 52, 86, DECK + 10, 58, plank, 'timber');
  g.box(53, DECK + 11, 51, 87, DECK + 11, 59, bamboo, 'timber');
  addPaperLantern(g, 70, DECK + 12, 55, purpleBam, bronze, lanternGlow);

  // 2F Shade-Drying Loft herb racks & herbalist scroll desk
  g.box(56, FLOOR2 + 1, 36, 90, FLOOR2 + 18, 42, bambooAged, 'timber');
  g.clearBox(58, FLOOR2 + 3, 36, 88, FLOOR2 + 15, 42);
  g.box(58, FLOOR2 + 11, 37, 88, FLOOR2 + 14, 41, moss, 'plaster');
  // 2F Herbalist scroll study desk & warm jade-and-amber lamp
  g.box(68, FLOOR2 + 1, 66, 90, FLOOR2 + 9, 76, plank, 'timber');
  addPaperLantern(g, 79, FLOOR2 + 10, 71, purpleBam, bronze, lanternGlow);
  g.box(71, FLOOR2 + 10, 69, 73, FLOOR2 + 13, 71, jadeGlow, 'emissive');

  // =========================================================================
  // 10. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 10A. `apothecary_herb_lantern`: Swaying herb lantern suspended from South portal beam
  // Stationary purple-bamboo cantilever arm projecting from South portal lintel
  g.box(MHCX - 1, 43, MH_Z1, MHCX + 1, 44, MH_Z1 + 5, purpleBam, 'timber');
  // Movable bronze chain + paper lantern body (materialKey = LANTERN_KEY)
  g.box(MHCX, 39, MH_Z1 + 4, MHCX, 43, MH_Z1 + 4, bronze, LANTERN_KEY);
  g.box(MHCX - 2, 35, MH_Z1 + 2, MHCX + 2, 39, MH_Z1 + 6, lanternGlow, LANTERN_KEY);
  g.box(MHCX - 1, 34, MH_Z1 + 3, MHCX + 1, 34, MH_Z1 + 5, bronze, LANTERN_KEY);

  // 10B. `apothecary_distill_wheel`: Bronze condenser agitator wheel in East Annex
  // Stationary copper distillation column rising from floor at x = 107..111, z = 53..55
  g.box(107, DECK + 1, 53, 111, DECK + 18, 55, copper, 'metal');
  g.box(108, DECK + 12, 55, 110, DECK + 14, 57, bronze, 'metal');
  // Movable bronze condenser wheel spokes & rim (materialKey = DISTILL_KEY)
  g.box(104, DECK + 12, 56, 113, DECK + 14, 57, bronze, DISTILL_KEY);
  g.box(108, DECK + 8, 56, 110, DECK + 18, 57, bronze, DISTILL_KEY);
  g.box(105, DECK + 9, 56, 112, DECK + 10, 57, copper, DISTILL_KEY);
  g.box(105, DECK + 16, 56, 112, DECK + 17, 57, copper, DISTILL_KEY);

  // =========================================================================
  // 11. RECESSED LATTICE APOTHECARY WINDOWS (`glassPanes` strictly outside doorways)
  // =========================================================================
  const glassPanes = [];
  const apothecaryTint = 0xc8dfb8;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, bamboo, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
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

  // South 1F Vial Showcase Windows (flanking South Portal 50..72)
  carveWindowZ(30, 42, DECK + 10, DECK + 24, MH_Z1 - 1, 1);
  carveWindowZ(80, 92, DECK + 10, DECK + 24, MH_Z1 - 1, 1);
  // South 2F Loft Lattice Windows (flanking Balcony Door 52..70)
  carveWindowZ(30, 42, FLOOR2 + 8, FLOOR2 + 22, MH_Z1 - 1, 1);
  carveWindowZ(80, 92, FLOOR2 + 8, FLOOR2 + 22, MH_Z1 - 1, 1);
  // North 1F & 2F Lattice Windows
  carveWindowZ(32, 44, DECK + 10, DECK + 24, MH_Z0 + 1, -1);
  carveWindowZ(78, 90, DECK + 10, DECK + 24, MH_Z0 + 1, -1);
  carveWindowZ(32, 44, FLOOR2 + 8, FLOOR2 + 22, MH_Z0 + 1, -1);
  carveWindowZ(78, 90, FLOOR2 + 8, FLOOR2 + 22, MH_Z0 + 1, -1);

  // =========================================================================
  // 12. BRACKETED INDIGO & MADDER HERB BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F balcony outer piers at x = 28 and x = 94 (z = MH_Z1 + 10 = 104, clear of all windows)
  for (const bx of [28, 94]) {
    g.box(bx - 3, 72, MH_Z1 + 11, bx + 3, 73, MH_Z1 + 11, purpleBam, 'timber');
    g.box(bx - 2, 72, MH_Z1 + 8, bx - 2, 73, MH_Z1 + 11, purpleBam, 'timber');
    g.box(bx + 2, 72, MH_Z1 + 8, bx + 2, 73, MH_Z1 + 11, purpleBam, 'timber');
  }
  // West 2F solid pier (x = MH_X0 - 3 = 21, z = 62) & East Annex solid South flank (x = EA_X1 + 3 = 123, z = 62)
  g.box(MH_X0 - 3, 72, 58, MH_X0 - 3, 73, 66, purpleBam, 'timber');
  g.box(MH_X0 - 3, 72, 59, MH_X0, 73, 59, purpleBam, 'timber');
  g.box(MH_X0 - 3, 72, 65, MH_X0, 73, 65, purpleBam, 'timber');

  g.box(EA_X1 + 3, 42, 58, EA_X1 + 3, 43, 66, purpleBam, 'timber');
  g.box(EA_X1, 42, 59, EA_X1 + 3, 43, 59, purpleBam, 'timber');
  g.box(EA_X1, 42, 65, EA_X1 + 3, 43, 65, purpleBam, 'timber');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(28), toLocalY(72), toLocalZ(MH_Z1 + 11)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.indigoCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(72), toLocalZ(MH_Z1 + 11)]),
      size: Object.freeze([0.65, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.madderCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MH_X0 - 3), toLocalY(72), toLocalZ(62)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.indigoCloth,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(EA_X1 + 3), toLocalY(42), toLocalZ(62)]),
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
