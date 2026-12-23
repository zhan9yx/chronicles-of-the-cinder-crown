/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p3b_c3_ca_bld_stepped_gable_assay_guildhall.js
 * Phase 3B (Wave P3B11 Seat 1) Reworked Cultural Landmark Module:
 * `c3_ca_bld_stepped_gable_assay_guildhall` - 铜砧阶梯山墙矿石验金公所
 * (Copperanvil Stepped-Gable Ore Assay Guildhall).
 *
 * Phase 3B Repairs & Copperanvil Guildhall Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.60m-wide 38-step walnut-and-basalt guild staircase along the
 *         West hall bay ascending from Floor 1 (0.0m) directly to Floor 2 (3.80m)
 *         with generous stairwell cutout, >= 3.0m clear headroom, solid step risers,
 *         and solidly seated balustrades on uncut 2F slab (`levels: [0, 3.8]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - Primary South basalt arcade portal (2.20m wide x 3.00m high) flanked by
 *         stepped piers, riveted brass arch trim, and warm night-glow lanterns.
 *       - Secondary East guild service entrance (1.80m wide x 2.60m high) opening
 *         into the assay weighing hall.
 *  3. Iconic Copperanvil architecture & night glow:
 *       - T-junction 2-story basalt plinth & granite ashlar massing with multi-tier
 *         stepped granite gables, riveted brass belt courses, verdigris slate roofs,
 *         red-copper ridge caps, monumental South gable balance-scale emblem, rear
 *         geothermal cupellation furnace with continuous hollow vertical flue, and
 *         dry-carved basalt ingot-quenching trough (zero baked water voxels).
 *       - Warm night illumination from furnace firebox embers, portal lanterns,
 *         bullion showcase glow, and 2F ledger desk lamp.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `assay_scale_beam`: monumental brass balance-scale beam mounted on the
 *         South stepped gable fulcrum.
 *       - `assay_vault_cogwheel`: 2F riveted-brass bullion vault locking cogwheel
 *         mounted on the North vault bulkhead.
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_ca_bld_stepped_gable_assay_guildhall';

const OLD_VS = 0.10;
const VS = 0.0625; // 62.5mm unified Variant B dwarven masonry & brasswork craft
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const GRID_W = 140; // 14.00m width
const GRID_H = 126; // 12.60m height
const GRID_D = 128; // 12.80m depth
const FINE_W = Math.round(GRID_W * SCALE); // 224
const FINE_H = Math.round(GRID_H * SCALE); // 202
const FINE_D = Math.round(GRID_D * SCALE); // 205

const GRADE = 0;
const FLOOR2 = 38; // 3.80m second floor deck
const EAVES = 74; // 7.40m eaves / 2F ceiling
const RIDGE = 104; // 10.40m stepped gable peak
const CHIM_TOP = 120; // 12.00m rear furnace chimney cap

const MID = 70; // X centerline (7.00m)
const MID_Z = 64; // Z centerline (6.40m)

// Front Main Assay Hall (X: 16..124, Z: 56..112)
const MH_X0 = 16;
const MH_X1 = 124;
const MH_Z0 = 56;
const MH_Z1 = 112;

// Rear Assay Furnace & Vault Wing (X: 44..96, Z: 18..58)
const RW_X0 = 44;
const RW_X1 = 96;
const RW_Z0 = 18;

// Portals
const SOUTH_DOOR_W = 22; // 2.20m clear width
const SOUTH_DOOR_H = 30; // 3.00m clear height
const EAST_DOOR_Z0 = 75;
const EAST_DOOR_Z1 = 93; // 1.80m clear width
const EAST_DOOR_H = 26; // 2.60m clear height

// West Interior Staircase (1F -> 2F)
const STAIR_X0 = 22;
const STAIR_X1 = 37; // 1.60m clear width
const STAIR_Z_START = 102; // Bottom step at z=102, y=1; top step 37 at z=65, y=38

// Rear Geothermal Furnace & Hollow-Flue Chimney Stack
const CHIM_X0 = 64;
const CHIM_X1 = 76;
const CHIM_Z0 = 12;
const CHIM_Z1 = 22;
const FLUE_X0 = 68;
const FLUE_X1 = 72;
const FLUE_Z0 = 15;
const FLUE_Z1 = 19;

// Dry-Carved Basalt & Copper Ingot-Quenching Trough (Rear Wing East)
const TROUGH_X0 = 82;
const TROUGH_X1 = 92;
const TROUGH_Z0 = 26;
const TROUGH_Z1 = 42;
const TROUGH_FLOOR_Y = 2;
const TROUGH_RIM_Y = 7;

// Movable child submesh keys
const SCALE_BEAM_KEY = 'assay_scale_beam';
const VAULT_COG_KEY = 'assay_vault_cogwheel';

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
  id: 'assay_acid_quench_trough',
  kind: 'ingot_quenching_trough',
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
    x: toLocalX(TROUGH_X1 - 1),
    y: toLocalY(TROUGH_RIM_Y + 2),
    z: toLocalZ(34),
    source: 'copper_quench_supply_valve',
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH_X0 + 1),
    y: toLocalY(TROUGH_FLOOR_Y),
    z: toLocalZ(34),
    target: 'basalt_floor_drain_channel',
  }),
});

const FURNACE_HEARTH_SPEC = Object.freeze({
  id: 'assay_smelting_hearth',
  roomId: 'rear_assay_furnace_wing',
  kind: 'geothermal_cupellation_furnace',
  firebox: Object.freeze({
    x: toLocalX(MID),
    y: toLocalY(5),
    z: toLocalZ(20),
    minX: toLocalX(65),
    maxX: toLocalX(75),
    minY: toLocalY(1),
    maxY: toLocalY(14),
    minZ: toLocalZ(16),
    maxZ: toLocalZ(24),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(10),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧阶梯山墙矿石验金公所',
  nameEn: 'Copperanvil Stepped-Gable Ore Assay Guildhall',
  buildingRole: 'assay_guildhall',
  factionId: 'commonwealth_copperanvil',
  lore: '铜砧炉堡主街核心的T字形双层矿石验金与度量公所，深灰玄武岩阶梯山墙镶嵌黄铜铆钉箍带与巨型天平徽记，后翼直通地热试金高炉烟道与二层黄铜齿轮金库。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.8, 3.6]),
  doorClearWidthM: 2.2,
  doorClearHeightM: 3.0,
  footprintMeters: Object.freeze({ width: 10.8, depth: 9.4 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    basaltDark: 0x43464d,
    graniteMid: 0x5e626b,
    ashlarLight: 0x7d818b,
    trimStone: 0x9ea2ab,
    verdigrisSlate: 0x436a64,
    verdigrisDark: 0x345550,
    redCopper: 0xb5643c,
    rivetedBrass: 0xdca944,
    bullionGold: 0xf2c94c,
    forgedIron: 0x282b32,
    walnut: 0x563928,
    bannerCrimson: 0x8c2e2e,
    furnaceGlow: 0xff6a24,
    lanternGlow: 0xffcc66,
  }),
});

export const facadePlan = Object.freeze({
  style: 'commonwealth_copperanvil_stepped_gable_basalt_brass',
  primaryEntrance: 'south',
  secondaryEntrance: 'east',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'grand_basalt_arcade_portal_with_brass_arch_and_lanterns',
        'monumental_stepped_granite_gable_with_riveted_brass_straps',
        'movable_forged_iron_and_brass_balance_scale_guild_emblem',
        'gold_bullion_showcase_windows_and_bracketed_crimson_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_ridge_assay_chimney_with_brass_collar_and_hollow_flue',
        'rear_furnace_wing_stepped_gable_and_basalt_buttresses',
        'flanking_2f_leaded_vault_windows_and_verdigris_slate_roof',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_stepped_granite_gable_with_brass_anvil_finial',
        'stepped_basalt_buttresses_and_riveted_brass_belt_courses',
        '2f_arched_leaded_windows_and_rear_wing_crimson_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_stepped_granite_gable_with_brass_anvil_finial',
        'secondary_guild_service_doorway_with_brass_sconce_lantern',
        '2f_gallery_leaded_windows_and_rear_wing_crimson_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: "procedural",
  interiorRoomType: "assay_guildhall",
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.8]),
  doorClearanceMeters: Object.freeze({
    width: +(SOUTH_DOOR_W * VS).toFixed(4),
    height: +(SOUTH_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: MH_Z1,
    widthCells: SOUTH_DOOR_W,
    heightCells: SOUTH_DOOR_H,
  }),
  storyHeightsMeters: Object.freeze([3.8, 3.6]),
  waterBasin: WATER_BASIN_SPEC,
  facilities: Object.freeze({
    hearths: Object.freeze([FURNACE_HEARTH_SPEC]),
  }),
  plan: Object.freeze({
    a: MH_X0,
    b: MH_X1,
    c: MH_Z0,
    d: MH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
    floors: Object.freeze([
      Object.freeze({
        level: 0,
        elevationM: 0,
        clearHeightM: 3.6,
        rooms: Object.freeze(['main_assay_weighing_hall', 'rear_assay_furnace_wing']),
      }),
      Object.freeze({
        level: 1,
        elevationM: 3.8,
        clearHeightM: 3.5,
        rooms: Object.freeze(['upper_ledger_gallery', 'bullion_vault_antechamber']),
      }),
    ]),
    entryDoor: Object.freeze({
      face: 'south',
      centerX: toLocalX(MID),
      floorY: 0,
      clearWidthM: 2.2,
      clearHeightM: 3.0,
    }),
    secondaryDoor: Object.freeze({
      face: 'east',
      centerZ: toLocalZ(84),
      floorY: 0,
      clearWidthM: 1.8,
      clearHeightM: 2.6,
    }),
    staircase: Object.freeze({
      fromFloor: 0,
      toFloor: 1,
      minX: toLocalX(STAIR_X0),
      maxX: toLocalX(STAIR_X1),
      minZ: toLocalZ(65),
      maxZ: toLocalZ(STAIR_Z_START),
      riseMeters: 3.8,
      clearWidthM: 1.6,
      headroomM: 3.2,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_assay_weighing_hall',
      name: '一楼矿石度量与金锭陈列厅',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0 + 3),
        maxX: toLocalX(MH_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(MH_Z0 + 3),
        maxZ: toLocalZ(MH_Z1 - 3),
      }),
      features: Object.freeze([
        'walnut_and_brass_weighing_counter',
        'stacked_gold_bullion_display_vitrines',
        'west_walnut_basalt_staircase_to_2f',
      ]),
    }),
    Object.freeze({
      id: 'rear_assay_furnace_wing',
      name: '后翼地热试金熔炼工坊',
      floor: 0,
      floorY: 0,
      ceilingY: toLocalY(FLOOR2 - 1),
      bounds: Object.freeze({
        minX: toLocalX(RW_X0 + 3),
        maxX: toLocalX(RW_X1 - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2 - 1),
        minZ: toLocalZ(RW_Z0 + 3),
        maxZ: toLocalZ(MH_Z0 + 2),
      }),
      features: Object.freeze([
        'geothermal_cupellation_furnace_with_copper_hood',
        'dry_carved_basalt_ingot_quench_trough',
        'assaying_anvil_and_crucible_rack',
      ]),
    }),
    Object.freeze({
      id: 'upper_ledger_gallery',
      name: '二楼账册度量回廊',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(MH_X0 + 3),
        maxX: toLocalX(MH_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(MH_Z0 + 3),
        maxZ: toLocalZ(MH_Z1 - 3),
      }),
      features: Object.freeze([
        'walnut_assay_ledger_drafting_desk',
        'brass_banker_night_lamp',
        'east_wall_archival_sample_shelving',
      ]),
    }),
    Object.freeze({
      id: 'bullion_vault_antechamber',
      name: '二楼黄铜齿轮金库前厅',
      floor: 1,
      floorY: toLocalY(FLOOR2),
      ceilingY: toLocalY(EAVES),
      bounds: Object.freeze({
        minX: toLocalX(RW_X0 + 3),
        maxX: toLocalX(RW_X1 - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(EAVES),
        minZ: toLocalZ(RW_Z0 + 3),
        maxZ: toLocalZ(MH_Z0 + 2),
      }),
      features: Object.freeze([
        'circular_riveted_brass_cogwheel_vault_bulkhead',
        'bullion_strongbox_pedestals',
      ]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SCALE_BEAM_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(90), toLocalZ(MH_Z1 + 2)]),
    speed: 0.42,
    amplitude: 0.08,
    phase: 0.2,
    description: '南立面阶梯山墙黄铜天平徽记摆梁',
  }),
  Object.freeze({
    node: VAULT_COG_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(52), toLocalZ(RW_Z0 + 4)]),
    speed: 0.65,
    amplitude: 0.78,
    phase: 0.0,
    description: '二层北墙黄铜铆接金库锁闭齿轮门盘',
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'civic_assay_guildhall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_main_portal',
      label: '南立面玄武岩拱门主入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.3, z: toLocalZ(MH_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'sock_east_service_door',
      label: '东侧矿石运入次入口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MH_X1 + 8), y: 0, z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MH_X1), y: 1.2, z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MH_X1 - 8), y: 0, z: toLocalZ(84) }) }),
    }),
    Object.freeze({
      id: 'sock_cupellation_furnace',
      label: '后翼地热试金熔炼高炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(32) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 1.0, z: toLocalZ(24) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(34) }) }),
    }),
    Object.freeze({
      id: 'sock_bullion_weighing_counter',
      label: '一楼胡桃木验金称重柜台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 0, z: toLocalZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 1.1, z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 0, z: toLocalZ(90) }) }),
    }),
    Object.freeze({
      id: 'sock_vault_cogwheel_control',
      label: '二楼金库黄铜齿轮转盘',
      part: VAULT_COG_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(RW_Z0 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(52), z: toLocalZ(RW_Z0 + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(RW_Z0 + 14) }) }),
    }),
    Object.freeze({
      id: 'sock_gable_scale_beam',
      label: '山墙黄铜天平徽记校衡机构',
      part: SCALE_BEAM_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MH_Z1 - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(90), z: toLocalZ(MH_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MH_Z1 - 10) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guildhall_main_portal',
      kind: 'door',
      socket: 'sock_south_main_portal',
      at: Object.freeze([toLocalX(MID), 1.3, toLocalZ(MH_Z1)]),
    }),
    Object.freeze({
      id: 'door_guildhall_service_entry',
      kind: 'door',
      socket: 'sock_east_service_door',
      at: Object.freeze([toLocalX(MH_X1), 1.2, toLocalZ(84)]),
    }),
    Object.freeze({
      id: 'station_cupellation_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_cupellation_furnace',
      at: Object.freeze([toLocalX(MID), 1.0, toLocalZ(24)]),
    }),
    Object.freeze({
      id: 'counter_bullion_weighing',
      kind: 'counter',
      socket: 'sock_bullion_weighing_counter',
      at: Object.freeze([toLocalX(77), 1.1, toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'control_vault_cogwheel',
      kind: 'control',
      node: VAULT_COG_KEY,
      socket: 'sock_vault_cogwheel_control',
      at: Object.freeze([toLocalX(MID), toLocalY(52), toLocalZ(RW_Z0 + 5)]),
    }),
    Object.freeze({
      id: 'control_gable_scale_beam',
      kind: 'control',
      node: SCALE_BEAM_KEY,
      socket: 'sock_gable_scale_beam',
      at: Object.freeze([toLocalX(MID), toLocalY(90), toLocalZ(MH_Z1 + 2)]),
    }),
  ]),
});

function buildSteppedGableX(g, x0, x1, zMin, zMax, baseY, peakY, graniteFn, trimFn, brassFn) {
  const steps = 6;
  const halfSpan = Math.floor((zMax - zMin) / 2);
  const zMid = Math.floor((zMin + zMax) / 2);
  const totalH = peakY - baseY;
  for (let s = 0; s < steps; s += 1) {
    const y0 = baseY + Math.floor((s * totalH) / steps);
    const y1 = baseY + Math.floor(((s + 1) * totalH) / steps);
    const inset = Math.floor((s * (halfSpan - 4)) / steps);
    const za = zMin + inset;
    const zb = zMax - inset;
    g.box(x0, y0, za, x1, y1, zb, graniteFn, 'ashlar');
    // Trim stone cap on each stepped shoulder
    g.box(x0 - 1, y1, za - 1, x1 + 1, y1 + 1, zb + 1, trimFn, 'ashlar');
  }
  // Brass anvil finial crown at peak
  g.box(x0, peakY + 1, zMid - 3, x1, peakY + 4, zMid + 3, brassFn, 'metal');
  g.box(x0, peakY + 4, zMid - 5, x1, peakY + 5, zMid + 5, brassFn, 'metal');
}

function buildSteppedGableZ(g, xMin, xMax, z0, z1, baseY, peakY, graniteFn, trimFn, brassFn) {
  const steps = 6;
  const halfSpan = Math.floor((xMax - xMin) / 2);
  const xMid = Math.floor((xMin + xMax) / 2);
  const totalH = peakY - baseY;
  for (let s = 0; s < steps; s += 1) {
    const y0 = baseY + Math.floor((s * totalH) / steps);
    const y1 = baseY + Math.floor(((s + 1) * totalH) / steps);
    const inset = Math.floor((s * (halfSpan - 5)) / steps);
    const xa = xMin + inset;
    const xb = xMax - inset;
    g.box(xa, y0, z0, xb, y1, z1, graniteFn, 'ashlar');
    // Trim stone coping ledge on each step
    g.box(xa - 1, y1, z0 - 1, xb + 1, y1 + 1, z1 + 1, trimFn, 'ashlar');
  }
  // Riveted brass vertical straps along front stepped gable
  g.box(xMid - 12, baseY, z1 + 1, xMid - 11, baseY + Math.floor(totalH * 0.65), z1 + 1, brassFn, 'metal');
  g.box(xMid + 11, baseY, z1 + 1, xMid + 12, baseY + Math.floor(totalH * 0.65), z1 + 1, brassFn, 'metal');
  // Peak brass finial
  g.box(xMid - 3, peakY + 1, z0, xMid + 3, peakY + 4, z1, brassFn, 'metal');
  g.box(xMid - 5, peakY + 4, z0, xMid + 5, peakY + 5, z1, brassFn, 'metal');
}

function addLantern(g, lx, ly, lz, ironFn, brassFn, glowFn) {
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, ironFn, 'metal');
  g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, 'emissive');
  g.box(lx - 1, ly + 5, lz - 1, lx + 1, ly + 6, lz + 1, brassFn, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const P = spec.palette;

  // Material painters (kind first!)
  const basalt = paint('ashlar', P.basaltDark, { grain: 0.08, mortar: 0.06 });
  const granite = paint('ashlar', P.graniteMid, { grain: 0.07, mortar: 0.05 });
  const ashlarLt = paint('ashlar', P.ashlarLight, { grain: 0.06, mortar: 0.05 });
  const trimStone = paint('ashlar', P.trimStone, { grain: 0.04, mortar: 0.03 });
  const slateRoof = paint('tile', P.verdigrisSlate, { grain: 0.06, mortar: 0.05 });
  const slateDark = paint('tile', P.verdigrisDark, { grain: 0.05, mortar: 0.04 });
  const redCopper = paint('metal', P.redCopper, { grain: 0.05 });
  const brass = paint('metal', P.rivetedBrass, { grain: 0.05 });
  const bullion = paint('metal', P.bullionGold, { grain: 0.03 });
  const iron = paint('metal', P.forgedIron, { grain: 0.04 });
  const walnut = paint('timber', P.walnut, { grain: 0.08 });
  const emberGlow = (x, y, z) => shadeColorHex(P.furnaceGlow, (((x + y + z) % 3) - 1) * 0.04);
  const lanternGlow = (x, y, z) => shadeColorHex(P.lanternGlow, (((x + y + z) % 3) - 1) * 0.03);

  // =========================================================================
  // 1. GROUND SLAB (Floor 1 = 0.0m, flush bufMinY === 0)
  // =========================================================================
  // Front Main Hall slab + South entry apron + East service step
  g.box(MH_X0 - 2, GRADE, MH_Z0, MH_X1 + 2, GRADE, MH_Z1 + 4, basalt, 'ashlar');
  // Rear Furnace Wing slab
  g.box(RW_X0 - 2, GRADE, RW_Z0 - 2, RW_X1 + 2, GRADE, MH_Z0, basalt, 'ashlar');
  // Exterior chimney base pad
  g.box(CHIM_X0 - 1, GRADE, CHIM_Z0 - 1, CHIM_X1 + 1, GRADE, CHIM_Z1, basalt, 'ashlar');

  // =========================================================================
  // 2. OUTER MASONRY SHELLS (Basalt plinth + Granite ashlar + Brass belt courses)
  // =========================================================================
  // Front Main Hall walls (3 voxels thick)
  g.box(MH_X0, 1, MH_Z0, MH_X1, 14, MH_Z1, basalt, 'ashlar');
  g.box(MH_X0, 15, MH_Z0, MH_X1, EAVES, MH_Z1, granite, 'ashlar');
  // Clear Front Hall interior (1F + 2F before inserting Floor 2 slab)
  g.clearBox(MH_X0 + 3, 1, MH_Z0 + 3, MH_X1 - 3, EAVES - 1, MH_Z1 - 3);

  // Rear Assay Furnace & Vault Wing walls (3 voxels thick)
  g.box(RW_X0, 1, RW_Z0, RW_X1, 14, MH_Z0 + 2, basalt, 'ashlar');
  g.box(RW_X0, 15, RW_Z0, RW_X1, EAVES, MH_Z0 + 2, granite, 'ashlar');
  // Clear Rear Wing interior
  g.clearBox(RW_X0 + 3, 1, RW_Z0 + 3, RW_X1 - 3, EAVES - 1, MH_Z0 + 2);

  // Riveted brass belt courses & cornice trim around Front Hall & Rear Wing
  for (const by of [14, FLOOR2, EAVES - 2]) {
    g.box(MH_X0 - 1, by, MH_Z0 - 1, MH_X1 + 1, by + 1, MH_Z1 + 1, brass, 'metal');
    g.clearBox(MH_X0 + 2, by, MH_Z0 + 2, MH_X1 - 2, by + 1, MH_Z1 - 2);
    g.box(RW_X0 - 1, by, RW_Z0 - 1, RW_X1 + 1, by + 1, MH_Z0 + 1, brass, 'metal');
    g.clearBox(RW_X0 + 2, by, RW_Z0 + 2, RW_X1 - 2, by + 1, MH_Z0 + 1);
  }

  // Stepped corner & flank basalt buttresses
  const buttressPts = [
    [MH_X0 - 2, MH_Z1 - 2], [MH_X1, MH_Z1 - 2],
    [MH_X0 - 2, MH_Z0], [MH_X1, MH_Z0],
    [RW_X0 - 2, RW_Z0 - 1], [RW_X1, RW_Z0 - 1],
    [RW_X0 - 2, 36], [RW_X1, 36],
  ];
  for (const [bx, bz] of buttressPts) {
    g.box(bx, 1, bz, bx + 2, 22, bz + 3, basalt, 'ashlar');
    g.box(bx, 23, bz, bx + 2, 54, bz + 2, ashlarLt, 'ashlar');
    g.box(bx, 55, bz, bx + 2, 56, bz + 2, trimStone, 'ashlar');
  }

  // =========================================================================
  // 3. SECOND FLOOR SLAB (y = FLOOR2 - 1..FLOOR2) + INTERIOR ARCHWAYS
  // =========================================================================
  // Front Main Hall 2F slab
  g.box(MH_X0 + 2, FLOOR2 - 1, MH_Z0 + 2, MH_X1 - 2, FLOOR2, MH_Z1 - 2, walnut, 'timber');
  // Rear Wing 2F slab
  g.box(RW_X0 + 2, FLOOR2 - 1, RW_Z0 + 2, RW_X1 - 2, FLOOR2, MH_Z0 + 2, walnut, 'timber');

  // Wide open interior archways connecting Front Hall & Rear Wing on 1F & 2F
  g.clearBox(52, 1, MH_Z0 - 1, 88, 34, MH_Z0 + 4);
  g.clearBox(54, FLOOR2 + 1, MH_Z0 - 1, 86, 68, MH_Z0 + 4);
  // Archway stone jambs & brass keystone accents
  g.box(50, 1, MH_Z0, 51, 35, MH_Z0 + 2, ashlarLt, 'ashlar');
  g.box(89, 1, MH_Z0, 90, 35, MH_Z0 + 2, ashlarLt, 'ashlar');
  g.box(50, 35, MH_Z0, 90, 36, MH_Z0 + 2, brass, 'metal');

  // =========================================================================
  // 4. CONTINUOUS WALKABLE 1F -> 2F STAIRCASE (West Bay, Zero levels_disconnected)
  // =========================================================================
  // Carve generous stairwell opening through 2F slab with >= 3.2m clear headroom
  g.clearBox(STAIR_X0, FLOOR2 - 1, 65, STAIR_X1, FLOOR2 + 32, STAIR_Z_START + 2);

  // Build 38 continuous solid-riser steps ascending South (z=102, y=1) -> North (z=65, y=38)
  for (let step = 0; step < FLOOR2; step += 1) {
    const sy = 1 + step;
    const sz = STAIR_Z_START - step;
    // Solid masonry core underneath so zero detached_cells
    if (sy > 1) {
      g.box(STAIR_X0, 1, sz, STAIR_X1, sy - 1, sz, basalt, 'ashlar');
    }
    // Walnut stair tread + brass nosing edge
    g.box(STAIR_X0, sy, sz, STAIR_X1, sy, sz, walnut, 'timber');
    g.box(STAIR_X0, sy, sz, STAIR_X0 + 1, sy + 1, sz, brass, 'metal');
    g.box(STAIR_X1 - 1, sy, sz, STAIR_X1, sy + 1, sz, brass, 'metal');
  }

  // 2F stairwell guard balustrades seated strictly on uncut FLOOR2 slab (x=39, z=105)
  g.box(STAIR_X1 + 2, FLOOR2 + 1, 65, STAIR_X1 + 2, FLOOR2 + 9, 105, walnut, 'timber');
  g.box(STAIR_X1 + 2, FLOOR2 + 10, 65, STAIR_X1 + 2, FLOOR2 + 10, 105, brass, 'metal');
  g.box(STAIR_X0, FLOOR2 + 1, 105, STAIR_X1 + 2, FLOOR2 + 9, 105, walnut, 'timber');
  g.box(STAIR_X0, FLOOR2 + 10, 105, STAIR_X1 + 2, FLOOR2 + 10, 105, brass, 'metal');

  // =========================================================================
  // 5. STEPPED GRANITE GABLES & VERDIGRIS SLATE ROOFS
  // =========================================================================
  // West & East stepped granite gables on Front Main Hall
  buildSteppedGableX(g, MH_X0, MH_X0 + 2, MH_Z0, MH_Z1, EAVES, RIDGE, granite, trimStone, brass);
  buildSteppedGableX(g, MH_X1 - 2, MH_X1, MH_Z0, MH_Z1, EAVES, RIDGE, granite, trimStone, brass);

  // Main Hall pitched verdigris slate roof (East-West ridge at z = 84)
  const mainRoofMidZ = Math.floor((MH_Z0 + MH_Z1) / 2); // 84
  const mainHalfZ = Math.floor((MH_Z1 - MH_Z0) / 2); // 28
  for (let dz = 0; dz <= mainHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((mainHalfZ - dz) * (RIDGE - EAVES)) / mainHalfZ);
    const roofFn = (dz % 2 === 0) ? slateRoof : slateDark;
    g.box(MH_X0 + 1, ry, mainRoofMidZ - dz, MH_X1 - 1, ry + 2, mainRoofMidZ - dz, roofFn, 'tile');
    g.box(MH_X0 + 1, ry, mainRoofMidZ + dz, MH_X1 - 1, ry + 2, mainRoofMidZ + dz, roofFn, 'tile');
  }
  // Red-copper main ridge cap
  g.box(MH_X0, RIDGE + 1, mainRoofMidZ - 1, MH_X1, RIDGE + 3, mainRoofMidZ + 1, redCopper, 'metal');

  // Iconic South Front Stepped Gable Projection (x = 46..94, z = 110..112)
  buildSteppedGableZ(g, 46, 94, MH_Z1 - 2, MH_Z1, EAVES, RIDGE, granite, trimStone, brass);
  // South cross-gable roof connecting projection back to main ridge
  const frontHalfX = 24;
  for (let dx = 0; dx <= frontHalfX; dx += 1) {
    const ry = EAVES + Math.floor(((frontHalfX - dx) * (RIDGE - EAVES)) / frontHalfX);
    const roofFn = (dx % 2 === 0) ? slateRoof : slateDark;
    g.box(MID - dx, ry, mainRoofMidZ, MID - dx, ry + 2, MH_Z1 - 1, roofFn, 'tile');
    g.box(MID + dx, ry, mainRoofMidZ, MID + dx, ry + 2, MH_Z1 - 1, roofFn, 'tile');
  }
  g.box(MID - 1, RIDGE + 1, mainRoofMidZ, MID + 1, RIDGE + 3, MH_Z1, redCopper, 'metal');

  // North Rear Wing stepped gable & pitched slate roof (ridge along X = MID)
  buildSteppedGableZ(g, RW_X0, RW_X1, RW_Z0, RW_Z0 + 2, EAVES, RIDGE - 4, granite, trimStone, brass);
  const rearHalfX = Math.floor((RW_X1 - RW_X0) / 2); // 26
  for (let dx = 0; dx <= rearHalfX; dx += 1) {
    const ry = EAVES + Math.floor(((rearHalfX - dx) * (RIDGE - 4 - EAVES)) / rearHalfX);
    const roofFn = (dx % 2 === 0) ? slateRoof : slateDark;
    g.box(MID - dx, ry, RW_Z0 + 1, MID - dx, ry + 2, mainRoofMidZ, roofFn, 'tile');
    g.box(MID + dx, ry, RW_Z0 + 1, MID + dx, ry + 2, mainRoofMidZ, roofFn, 'tile');
  }
  g.box(MID - 1, RIDGE - 3, RW_Z0, MID + 1, RIDGE - 1, mainRoofMidZ, redCopper, 'metal');

  // =========================================================================
  // 6. PRIMARY SOUTH PORTAL & SECONDARY EAST SERVICE DOOR (True Hollowed, Zero Glass)
  // =========================================================================
  const doorX0 = MID - Math.floor(SOUTH_DOOR_W / 2); // 59
  const doorX1 = MID + Math.floor(SOUTH_DOOR_W / 2); // 81

  // South projecting basalt arcade portal piers & riveted brass arch surround
  g.box(doorX0 - 4, 1, MH_Z1, doorX0 - 1, SOUTH_DOOR_H + 5, MH_Z1 + 3, basalt, 'ashlar');
  g.box(doorX1 + 1, 1, MH_Z1, doorX1 + 4, SOUTH_DOOR_H + 5, MH_Z1 + 3, basalt, 'ashlar');
  g.box(doorX0 - 4, SOUTH_DOOR_H + 1, MH_Z1, doorX1 + 4, SOUTH_DOOR_H + 6, MH_Z1 + 3, ashlarLt, 'ashlar');
  g.box(doorX0 - 2, SOUTH_DOOR_H + 1, MH_Z1 + 2, doorX1 + 2, SOUTH_DOOR_H + 3, MH_Z1 + 4, brass, 'metal');

  // Carve Primary South Portal cleanly (2.20m wide x 3.00m high)
  g.clearBox(doorX0, 1, MH_Z1 - 4, doorX1, SOUTH_DOOR_H, MH_Z1 + 5);

  // Twin warm night-glow brass lanterns flanking South Portal
  addLantern(g, doorX0 - 3, 21, MH_Z1 + 4, iron, brass, lanternGlow);
  addLantern(g, doorX1 + 3, 21, MH_Z1 + 4, iron, brass, lanternGlow);

  // Secondary East Service Door frame & warm sconce lantern
  g.box(MH_X1, 1, EAST_DOOR_Z0 - 2, MH_X1 + 2, EAST_DOOR_H + 3, EAST_DOOR_Z1 + 2, basalt, 'ashlar');
  g.box(MH_X1 + 1, EAST_DOOR_H + 1, EAST_DOOR_Z0 - 1, MH_X1 + 3, EAST_DOOR_H + 3, EAST_DOOR_Z1 + 1, brass, 'metal');
  // Carve Secondary East Service Door cleanly (1.80m wide x 2.60m high)
  g.clearBox(MH_X1 - 4, 1, EAST_DOOR_Z0, MH_X1 + 4, EAST_DOOR_H, EAST_DOOR_Z1);
  addLantern(g, MH_X1 + 3, EAST_DOOR_H + 4, 84, iron, brass, lanternGlow);

  // =========================================================================
  // 7. REAR GEOTHERMAL CUPELLATION FURNACE, HOLLOW CHIMNEY FLUE & QUENCH TROUGH
  // =========================================================================
  // Tall ridge chimney stack on Rear Wing North wall
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, basalt, 'ashlar');
  // Riveted brass chimney collars & copper crown
  g.box(CHIM_X0 - 1, 76, CHIM_Z0 - 1, CHIM_X1 + 1, 78, CHIM_Z1 + 1, brass, 'metal');
  g.box(CHIM_X0 - 1, 114, CHIM_Z0 - 1, CHIM_X1 + 1, 116, CHIM_Z1 + 1, brass, 'metal');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, redCopper, 'metal');

  // Interior 1F cupellation smelting furnace hearth & red-copper fume hood
  g.box(64, 1, 19, 76, 15, 25, basalt, 'ashlar');
  g.box(63, 15, 19, 77, 22, 27, redCopper, 'metal');
  g.box(65, 23, 19, 75, 28, 25, redCopper, 'metal');
  // Carve firebox opening & lay glowing molten ember bed
  g.clearBox(67, 3, 21, 73, 12, 26);
  g.box(67, 2, 20, 73, 4, 24, emberGlow, 'emissive');
  // Carve true continuous hollow vertical smoke flue from firebox to chimney cap
  g.clearBox(FLUE_X0, 10, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // Dry-carved basalt & copper-rimmed ingot-quenching trough (Rear Wing East, zero water voxels)
  g.box(TROUGH_X0, 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, basalt, 'ashlar');
  g.box(TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, redCopper, 'metal');
  g.clearBox(TROUGH_X0 + 1, TROUGH_FLOOR_Y, TROUGH_Z0 + 1, TROUGH_X1 - 1, TROUGH_RIM_Y + 1, TROUGH_Z1 - 1);
  // Copper supply spigot on east wall above trough
  g.box(TROUGH_X1, 1, 33, TROUGH_X1 + 1, TROUGH_RIM_Y + 3, 35, redCopper, 'metal');
  g.box(TROUGH_X1 - 2, TROUGH_RIM_Y + 2, 33, TROUGH_X1, TROUGH_RIM_Y + 3, 35, brass, 'metal');

  // Assaying anvil & crucible rack (Rear Wing West)
  g.box(50, 1, 30, 56, 7, 36, iron, 'metal');
  g.box(49, 8, 29, 57, 10, 37, iron, 'metal');
  g.box(50, 1, 42, 56, 11, 48, walnut, 'timber');
  g.box(51, 12, 43, 55, 13, 47, bullion, 'metal');

  // =========================================================================
  // 8. 1F & 2F INTERIOR FURNISHINGS (Weighing Counter, Bullion Vitrines, Ledger Desk)
  // =========================================================================
  // 1F Walnut & riveted-brass ore-weighing counter
  g.box(56, 1, 74, 98, 10, 82, walnut, 'timber');
  g.box(55, 11, 73, 99, 11, 83, brass, 'metal');
  // Stacked gold bullion ingots on weighing trays
  g.box(62, 12, 76, 68, 14, 80, bullion, 'metal');
  g.box(84, 12, 76, 92, 14, 80, bullion, 'metal');
  // Warm counter desk lantern
  addLantern(g, 77, 12, 78, iron, brass, lanternGlow);

  // 1F Bullion showcase tables near South windows
  g.box(96, 1, 98, 112, 9, 105, walnut, 'timber');
  g.box(98, 10, 100, 110, 12, 103, bullion, 'metal');
  g.box(42, 1, 98, 52, 9, 105, walnut, 'timber');
  g.box(44, 10, 100, 50, 12, 103, bullion, 'metal');

  // 2F Ledger drafting desk & warm banker's lamp
  g.box(84, FLOOR2 + 1, 74, 106, FLOOR2 + 9, 84, walnut, 'timber');
  g.box(84, FLOOR2 + 10, 74, 106, FLOOR2 + 10, 84, ashlarLt, 'ashlar');
  addLantern(g, 95, FLOOR2 + 11, 79, iron, brass, lanternGlow);

  // 2F East archival sample & ledger shelving
  g.box(114, FLOOR2 + 1, 66, 120, FLOOR2 + 24, 98, walnut, 'timber');
  g.clearBox(114, FLOOR2 + 4, 68, 117, FLOOR2 + 10, 96);
  g.clearBox(114, FLOOR2 + 13, 68, 117, FLOOR2 + 19, 96);
  g.box(115, FLOOR2 + 4, 70, 117, FLOOR2 + 6, 78, bullion, 'metal');
  g.box(115, FLOOR2 + 13, 82, 117, FLOOR2 + 15, 92, redCopper, 'metal');

  // 2F North Bullion Vault Bulkhead (framing movable `assay_vault_cogwheel`)
  g.box(56, FLOOR2 + 1, RW_Z0 + 2, 84, FLOOR2 + 26, RW_Z0 + 4, iron, 'metal');
  g.box(58, FLOOR2 + 2, RW_Z0 + 4, 82, FLOOR2 + 25, RW_Z0 + 4, brass, 'metal');
  // Recessed circular backing behind vault cogwheel
  g.box(61, FLOOR2 + 5, RW_Z0 + 3, 79, FLOOR2 + 22, RW_Z0 + 4, basalt, 'ashlar');
  // Flanking strongbox pedestals
  g.box(48, FLOOR2 + 1, 30, 54, FLOOR2 + 9, 40, iron, 'metal');
  g.box(86, FLOOR2 + 1, 30, 92, FLOOR2 + 9, 40, iron, 'metal');
  g.box(49, FLOOR2 + 10, 32, 53, FLOOR2 + 11, 38, brass, 'metal');
  g.box(87, FLOOR2 + 10, 32, 91, FLOOR2 + 11, 38, brass, 'metal');

  // =========================================================================
  // 9. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 9A. `assay_scale_beam`: South Stepped Gable Balance-Scale Guild Emblem
  // Stationary forged-iron fulcrum post anchored into South gable at z = MH_Z1..MH_Z1+2
  g.box(MID - 1, 80, MH_Z1, MID + 1, 95, MH_Z1 + 2, iron, 'metal');
  g.box(MID - 3, 80, MH_Z1, MID + 3, 82, MH_Z1 + 2, brass, 'metal');
  // Movable brass balance beam & hanging scale pans (materialKey = SCALE_BEAM_KEY)
  g.box(MID - 12, 89, MH_Z1 + 2, MID + 12, 91, MH_Z1 + 3, brass, SCALE_BEAM_KEY);
  g.box(MID - 12, 84, MH_Z1 + 2, MID - 11, 89, MH_Z1 + 3, brass, SCALE_BEAM_KEY);
  g.box(MID + 11, 84, MH_Z1 + 2, MID + 12, 89, MH_Z1 + 3, brass, SCALE_BEAM_KEY);
  g.box(MID - 15, 83, MH_Z1 + 2, MID - 9, 84, MH_Z1 + 3, bullion, SCALE_BEAM_KEY);
  g.box(MID + 9, 83, MH_Z1 + 2, MID + 15, 84, MH_Z1 + 3, bullion, SCALE_BEAM_KEY);

  // 9B. `assay_vault_cogwheel`: 2F North Bulkhead Circular Brass Vault Cogwheel
  // Central iron hub spindle anchored into North bulkhead at z = RW_Z0 + 3..5
  g.box(MID - 2, 50, RW_Z0 + 3, MID + 2, 54, RW_Z0 + 6, iron, 'metal');
  // Movable circular riveted-brass cogwheel spokes & toothed rim (materialKey = VAULT_COG_KEY)
  g.box(MID - 7, 51, RW_Z0 + 4, MID + 7, 53, RW_Z0 + 5, brass, VAULT_COG_KEY);
  g.box(MID - 1, 45, RW_Z0 + 4, MID + 1, 59, RW_Z0 + 5, brass, VAULT_COG_KEY);
  // Octagonal toothed brass gear ring connected to spokes
  g.box(MID - 5, 58, RW_Z0 + 4, MID + 5, 59, RW_Z0 + 5, bullion, VAULT_COG_KEY);
  g.box(MID - 5, 45, RW_Z0 + 4, MID + 5, 46, RW_Z0 + 5, bullion, VAULT_COG_KEY);
  g.box(MID - 7, 47, RW_Z0 + 4, MID - 6, 57, RW_Z0 + 5, bullion, VAULT_COG_KEY);
  g.box(MID + 6, 47, RW_Z0 + 4, MID + 7, 57, RW_Z0 + 5, bullion, VAULT_COG_KEY);
  g.box(MID - 6, 56, RW_Z0 + 4, MID - 5, 58, RW_Z0 + 5, brass, VAULT_COG_KEY);
  g.box(MID + 5, 56, RW_Z0 + 4, MID + 6, 58, RW_Z0 + 5, brass, VAULT_COG_KEY);
  g.box(MID - 6, 46, RW_Z0 + 4, MID - 5, 48, RW_Z0 + 5, brass, VAULT_COG_KEY);
  g.box(MID + 5, 46, RW_Z0 + 4, MID + 6, 48, RW_Z0 + 5, brass, VAULT_COG_KEY);

  // =========================================================================
  // 10. RECESSED LEADED WINDOWS (`glassPanes` strictly outside all doorways)
  // =========================================================================
  const glassPanes = [];
  const warmGlassTint = 0xd8c694;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, trimStone, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    // Warm night-glow window sill accent
    g.box(wx0, wy0 - 1, wzWall, wx1, wy0 - 1, wzWall + faceSign, brass, 'metal');
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGlassTint,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, trimStone, 'ashlar');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    g.box(wxWall, wy0 - 1, wz0, wxWall + faceSign, wy0 - 1, wz1, brass, 'metal');
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmGlassTint,
      opacity: 0.42,
    }));
  }

  // South 1F Bullion Showcase Windows (flanking South Portal)
  carveWindowZ(28, 42, 10, 26, MH_Z1 - 1, 1);
  carveWindowZ(98, 112, 10, 26, MH_Z1 - 1, 1);
  // South 2F Guildhall Lancet Windows
  carveWindowZ(28, 42, 46, 62, MH_Z1 - 1, 1);
  carveWindowZ(63, 77, 46, 62, MH_Z1 - 1, 1);
  carveWindowZ(98, 112, 46, 62, MH_Z1 - 1, 1);
  // West & East 2F Gallery Windows
  carveWindowX(MH_X0 + 1, 68, 80, 46, 62, -1);
  carveWindowX(MH_X0 + 1, 88, 100, 46, 62, -1);
  carveWindowX(MH_X1 - 1, 68, 80, 46, 62, 1);
  carveWindowX(MH_X1 - 1, 88, 100, 46, 62, 1);
  // North 2F Vault Antechamber Windows (flanking chimney stack x=64..76)
  carveWindowZ(50, 59, 46, 60, RW_Z0 + 1, -1);
  carveWindowZ(81, 90, 46, 60, RW_Z0 + 1, -1);

  // =========================================================================
  // 11. BRACKETED CRIMSON GUILD BANNERS (`clothParts`, pin: 'top', clear of all windows)
  // =========================================================================
  // South solid piers at x = 51 and x = 89 (strictly between portal 59..81 and windows 28..42 / 98..112)
  for (const bx of [51, 89]) {
    g.box(bx - 4, 66, MH_Z1 + 3, bx + 4, 67, MH_Z1 + 3, iron, 'metal');
    g.box(bx - 3, 66, MH_Z1, bx - 3, 67, MH_Z1 + 3, iron, 'metal');
    g.box(bx + 3, 66, MH_Z1, bx + 3, 67, MH_Z1 + 3, iron, 'metal');
  }
  // Rear Wing West (-X = RW_X0 - 3) & East (+X = RW_X1 + 3) solid piers at z = 34 (windowless rear wing flanks)
  g.box(RW_X0 - 3, 66, 30, RW_X0 - 3, 67, 38, iron, 'metal');
  g.box(RW_X0 - 3, 66, 31, RW_X0, 67, 31, iron, 'metal');
  g.box(RW_X0 - 3, 66, 37, RW_X0, 67, 37, iron, 'metal');

  g.box(RW_X1 + 3, 66, 30, RW_X1 + 3, 67, 38, iron, 'metal');
  g.box(RW_X1, 66, 31, RW_X1 + 3, 67, 31, iron, 'metal');
  g.box(RW_X1, 66, 37, RW_X1 + 3, 67, 37, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(51), toLocalY(66), toLocalZ(MH_Z1 + 3)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.10,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(89), toLocalY(66), toLocalZ(MH_Z1 + 3)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.10,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(RW_X0 - 3), toLocalY(66), toLocalZ(34)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.10,
      phase: 2.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(RW_X1 + 3), toLocalY(66), toLocalZ(34)]),
      size: Object.freeze([0.75, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.10,
      phase: 3.0,
    }),
  ]);

  // =========================================================================
  // NATIVE 6.25CM ARCHITECTURAL RELIEF & FINE MASONRY/BRASS DETAILING
  // =========================================================================
  const fMhX0 = Math.round(MH_X0 * SCALE); // 26
  const fMhX1 = Math.round((MH_X1 + 1) * SCALE) - 1; // 199
  const fMhZ0 = Math.round(MH_Z0 * SCALE); // 90
  const fMhZ1 = Math.round((MH_Z1 + 1) * SCALE) - 1; // 180
  const fRwX0 = Math.round(RW_X0 * SCALE); // 70
  const fRwX1 = Math.round((RW_X1 + 1) * SCALE) - 1; // 154
  const fRwZ0 = Math.round(RW_Z0 * SCALE); // 29
  const fMid = Math.round(MID * SCALE); // 112
  const fEaves = Math.round(EAVES * SCALE); // 118
  const fChimZ0 = Math.round(CHIM_Z0 * SCALE); // 19

  // South Main Hall facade: corner & portal stepped piers + main portal voussoir arch
  const southFrame = wallFrame(fg, 'front', fMhZ1);
  steppedPier(southFrame, { center: fMhX0 + 4, base: 1, spring: fEaves - 6, half: 3, stone: basalt, trim: brass });
  steppedPier(southFrame, { center: fMhX1 - 4, base: 1, spring: fEaves - 6, half: 3, stone: basalt, trim: brass });
  steppedPier(southFrame, { center: fMid - 21, base: 1, spring: 52, half: 2, stone: ashlarLt, trim: brass });
  steppedPier(southFrame, { center: fMid + 21, base: 1, spring: 52, half: 2, stone: ashlarLt, trim: brass });
  archRing(southFrame, { center: fMid, spring: 50, radius: 15, thickness: 3, depth: 3, stone: trimStone, joint: basalt, key: 'ashlar' });

  // North Rear Wing & Furnace Chimney stepped buttress + relief arch
  const northFrame = wallFrame(fg, 'rear', fRwZ0);
  steppedPier(northFrame, { center: fRwX0 + 4, base: 1, spring: fEaves - 6, half: 3, stone: basalt, trim: brass });
  steppedPier(northFrame, { center: fRwX1 - 4, base: 1, spring: fEaves - 6, half: 3, stone: basalt, trim: brass });
  const chimFrame = wallFrame(fg, 'rear', fChimZ0);
  steppedPier(chimFrame, { center: fMid, base: 1, spring: 68, half: 4, stone: basalt, trim: trimStone });
  archRing(chimFrame, { center: fMid, spring: 132, radius: 6, thickness: 2, depth: 2, stone: trimStone, joint: basalt, key: 'ashlar' });

  // East Main Hall facade: cargo doorway arch & flank pilasters
  const eastFrame = wallFrame(fg, 'right', fMhX1);
  steppedPier(eastFrame, { center: fMhZ0 + 10, base: 1, spring: fEaves - 6, half: 2, stone: basalt, trim: brass });
  steppedPier(eastFrame, { center: fMhZ1 - 10, base: 1, spring: fEaves - 6, half: 2, stone: basalt, trim: brass });
  archRing(eastFrame, { center: Math.round(84 * SCALE), spring: 44, radius: 12, thickness: 2, depth: 2, stone: trimStone, joint: basalt, key: 'ashlar' });

  // West Main Hall facade: flank pilasters & relief arch
  const westFrame = wallFrame(fg, 'left', fMhX0);
  steppedPier(westFrame, { center: fMhZ0 + 10, base: 1, spring: fEaves - 6, half: 2, stone: basalt, trim: brass });
  steppedPier(westFrame, { center: fMhZ1 - 10, base: 1, spring: fEaves - 6, half: 2, stone: basalt, trim: brass });
  archRing(westFrame, { center: Math.round(84 * SCALE), spring: 72, radius: 8, thickness: 2, depth: 2, stone: trimStone, joint: basalt, key: 'ashlar' });

  // Re-clear South & East portals and chimney flue to guarantee 100% open passage
  g.clearBox(MID - Math.floor(SOUTH_DOOR_W / 2), 1, MH_Z1 - 4, MID + Math.floor(SOUTH_DOOR_W / 2), SOUTH_DOOR_H, MH_Z1 + 4);
  g.clearBox(MH_X1 - 4, 1, EAST_DOOR_Z0, MH_X1 + 4, EAST_DOOR_H, EAST_DOOR_Z1);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  ctx.inspectGrid?.(fg, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, fg, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.24,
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
      if (buf && (buf.materialKey === SCALE_BEAM_KEY || buf.materialKey === VAULT_COG_KEY)) {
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,12.125,11.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.242,0,-2.509],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.242,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.509],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.242,"z":0,"hx":2.408,"hz":4.4625,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.428,"z":-2.0628,"hx":2.222,"hz":2.3998,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.428,"z":2.4198,"hx":2.222,"hz":2.0428,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.242,"z":0,"hx":2.408,"hz":4.4625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.428,"z":0,"hx":2.222,"hz":4.4625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.7972,0,-2.0628],[1.0948,0,-2.0628]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.428,0,-0.6229],[2.428,0,1.1941]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.7972,4.2,0],[1.0948,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.242,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.428,0,-2.0628]},{"id":"target_f0_goods_vault","kind":"room","at":[2.428,0,2.4198]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.242,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.428,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.509,"hx":4.65,"hz":1.9535,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-2.521,"z":1.9735,"hx":2.129,"hz":2.489,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.149,"z":1.9735,"hx":2.501,"hz":2.489,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.509,"hx":4.65,"hz":1.9535,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":1.9735,"hx":4.65,"hz":2.489,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.521,0,-1.3369],[-2.521,0,0.4801]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.2436,0,1.9735],[0.6484,0,1.9735]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,4.2,-1.3369],[0,4.2,0.4801]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.509]},{"id":"target_f0_ledger_counter","kind":"room","at":[-2.521,0,1.9735]},{"id":"target_f0_goods_vault","kind":"room","at":[2.149,0,1.9735]},{"id":"target_f1_merchant_office","kind":"room","at":[0,4.2,-2.509]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,4.2,1.9735]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c3_ca_bld_stepped_gable_assay_guildhall_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_ca_bld_stepped_gable_assay_guildhall_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
