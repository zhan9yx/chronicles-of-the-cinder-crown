/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_deepwell_outpost_stockade.js
 * Unified Single Gold Version (Batch L2-Arch #51) - Deepwell Outpost Palisade Stockade:
 * `c9_blp_deepwell_outpost_stockade` (深井前哨木栅营 / Deepwell Outpost Palisade Stockade).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29), zero `opaque_voxel`, and zero undeclared material keys
 *   (100% canonical semantic keys: `stone`, `ashlar`, `plaster`, `timber`, `tile`,
 *   `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Slope-ready solid 0.875m highland-granite plinth (`GRADE = 14`, `ORIGIN_Y = -0.875m` with
 *   single-shift guard), stepped granite buttresses, sharpened pine log palisade with forged-iron
 *   waling bands, iron-bound double-leaf timber gatehouse, twin elevated corner watchtowers,
 *   continuous even-aligned timber rampart staircases (`rise = 2, run = 3, width = 14`) linking
 *   courtyard -> north firing-step catwalk -> NE watchtower deck, and courtyard expedition command
 *   lodge with true hollow vertical through-flue granite chimney.
 * - DRY WELL & DRY TROUGH CONTRACT (ZERO static water voxels): watertight dry closed-shell
 *   granite deepwell survey shaft (`deepwell_survey_shaft`) straddled by heavy timber A-frame
 *   hoist derrick + adjacent dry closed-shell carved granite watering trough (`deepwell_stone_trough`)
 *   exported in `fluidContainers[]` + `fluidSources[]`.
 * - Separable canonical-material kinetic oak-and-iron windlass drum (`deepwell_winch_windlass`,
 *   `mode: 'rotate'`, no `amplitude`) registered via exact integer voxel offset to `ctx.inspectGrid`.
 * - Zero occluded glass across all watchtower & lodge windows (`+0.5 + sign * (-3.0)`), zero
 *   floating/dropped/shifted/declipped cloth across 2 brass-collared gatehouse banners, 1 lodge
 *   porch valance (`kind: 'awning'`), and 2 watchtower `2x2` flagpole pennants (`kind: 'bunting'`,
 *   `0.00` pin gap, RGB <= 240), reconciled 8-socket / 8-port union (`storageProfile.slots === 12`),
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_deepwell_outpost_stockade';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid highland-granite skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const WINCH_NODE = 'deepwell_winch_windlass';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 204;

const PLAN_A = 18;
const PLAN_B = 198;
const PLAN_C = 18;
const PLAN_D = 182;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 100

const WALL_TOP_Y = 74;
const CATWALK_Y = 46;
const TOWER_DECK_Y = 86;
const SURVEY_PLATE_Y = 112;

const WELL_X = PLAN_B - 48; // 150
const WELL_Z = PLAN_MID_Z + 26; // 126
const TROUGH_X0 = WELL_X + 14; // 164
const TROUGH_X1 = WELL_X + 24; // 174
const TROUGH_Z0 = WELL_Z - 8; // 118
const TROUGH_Z1 = WELL_Z + 8; // 134

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 12..206 (cx = 109.5), Z = 12..193 (cz = 103.0)
const NOM_CX = 109.5;
const NOM_CZ = 103.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

// Pure-data DRY closed-shell deepwell shaft & watering trough (ZERO static water voxels!)
const WELL_BASIN = Object.freeze({
  id: 'deepwell_survey_shaft',
  center: Object.freeze({ x: nomX(WELL_X + 0.5), y: nomY(GRADE + 4), z: nomZ(WELL_Z + 0.5) }),
  floorY: nomY(GRADE - 4),
  rimY: nomY(GRADE + 13),
  waterLevelY: nomY(GRADE + 2),
  bounds: Object.freeze({
    min: Object.freeze({ x: nomX(WELL_X - 8), y: nomY(GRADE - 4), z: nomZ(WELL_Z - 8) }),
    max: Object.freeze({ x: nomX(WELL_X + 9), y: nomY(GRADE + 13), z: nomZ(WELL_Z + 9) }),
  }),
});

const TROUGH_BASIN = Object.freeze({
  id: 'deepwell_stone_trough',
  center: Object.freeze({ x: nomX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5), y: nomY(GRADE + 5), z: nomZ(WELL_Z + 0.5) }),
  floorY: nomY(GRADE + 2),
  rimY: nomY(GRADE + 9),
  waterLevelY: nomY(GRADE + 7.5),
  bounds: Object.freeze({
    min: Object.freeze({ x: nomX(TROUGH_X0 + 2), y: nomY(GRADE + 2), z: nomZ(TROUGH_Z0 + 2) }),
    max: Object.freeze({ x: nomX(TROUGH_X1 - 1), y: nomY(GRADE + 9), z: nomZ(TROUGH_Z1 - 1) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WELL_BASIN.id,
    kind: 'well_shaft',
    shape: 'box',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 1650,
    spillRimY: WELL_BASIN.rimY,
    center: WELL_BASIN.center,
    floorY: WELL_BASIN.floorY,
    rimY: WELL_BASIN.rimY,
    waterLevelY: WELL_BASIN.waterLevelY,
    bounds: WELL_BASIN.bounds,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'deepwell_survey_shaft_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: WELL_BASIN.center.x, y: WELL_BASIN.rimY, z: WELL_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
      Object.freeze({
        id: 'deepwell_survey_shaft_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: WELL_BASIN.center.x, y: nomY(GRADE - 2), z: WELL_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
  Object.freeze({
    id: TROUGH_BASIN.id,
    kind: 'watering_trough',
    shape: 'box',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 380,
    spillRimY: TROUGH_BASIN.rimY,
    center: TROUGH_BASIN.center,
    floorY: TROUGH_BASIN.floorY,
    rimY: TROUGH_BASIN.rimY,
    waterLevelY: TROUGH_BASIN.waterLevelY,
    bounds: TROUGH_BASIN.bounds,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'deepwell_stone_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: TROUGH_BASIN.center.x, y: TROUGH_BASIN.rimY, z: TROUGH_BASIN.center.z }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
      }),
      Object.freeze({
        id: 'deepwell_stone_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nomX(TROUGH_X0 + 1), y: nomY(GRADE + 10.5), z: nomZ(WELL_Z + 0.5) }),
        normal: Object.freeze({ x: 0.707, y: -0.707, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'deepwell_groundwater_spring',
    kind: 'groundwater_spring',
    containerId: WELL_BASIN.id,
    flowRateLs: 1.4,
    localPos: Object.freeze({ x: WELL_BASIN.center.x, y: nomY(GRADE - 2), z: WELL_BASIN.center.z }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    radiusM: 0.25,
  }),
  Object.freeze({
    id: 'deepwell_trough_spout',
    kind: 'spout_inlet',
    containerId: TROUGH_BASIN.id,
    flowRateLs: 0.85,
    localPos: Object.freeze({ x: nomX(TROUGH_X0 + 1), y: nomY(GRADE + 10.5), z: nomZ(WELL_Z + 0.5) }),
    normal: Object.freeze({ x: 0.707, y: -0.707, z: 0 }),
    radiusM: 0.12,
  }),
]);

const CATWALK_M = r4((CATWALK_Y - GRADE) * VS); // 2.0m
const TOWER_M = r4((TOWER_DECK_Y - GRADE) * VS); // 4.5m

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.1875,
  depthM: 11.375,
  storeyHeightsM: Object.freeze([CATWALK_M, r4(TOWER_M - CATWALK_M)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortified_timber_gatehouse_and_sw_watchtower_facade',
      planeCoordM: 5.6875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.1875,
      flushFace: false,
      cornerType: 'battered_granite_watchtower_and_palisade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_palisade_buttress_and_ne_watchtower_facade',
      planeCoordM: -5.6875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.1875,
      flushFace: false,
      cornerType: 'battered_granite_watchtower_and_palisade',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_sharpened_pine_palisade_and_lodge_chimney_facade',
      planeCoordM: -6.0938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'granite_buttress_palisade',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_palisade_firing_catwalk_and_watchtower_facade',
      planeCoordM: 6.0938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'granite_buttress_palisade',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_deepwell_stockade_entry',
      kind: 'main_gate',
      side: 'front',
      clearWidthM: r4(48 * VS),
      clearHeightM: r4(46 * VS),
      localPos: Object.freeze([nomX(PLAN_MID), 0, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'threshold_gate',
      side: 'front',
      clearWidthM: r4(48 * VS),
      clearHeightM: r4(46 * VS),
      localPos: Object.freeze([0, 0, 5.1]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.0938, -5.6875]),
    Object.freeze([6.0938, -5.6875]),
    Object.freeze([6.0938, 5.6875]),
    Object.freeze([-6.0938, 5.6875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'highland_granite_stockade_plinth' }),
    Object.freeze({ zone: 'buttress_and_well', materialKey: MAT_ASHLAR, surfaceKit: 'dressed_granite_bastion_masonry' }),
    Object.freeze({ zone: 'lodge_wall', materialKey: MAT_PLASTER, surfaceKit: 'frontier_lime_plaster' }),
    Object.freeze({ zone: 'palisade_and_catwalk', materialKey: MAT_TIMBER, surfaceKit: 'tarred_and_hewed_pine_palisade' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'dark_highland_slate_shingle' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_deepwell_shaft', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([WELL_BASIN.center.x, WELL_BASIN.rimY, WELL_BASIN.center.z]) }),
    Object.freeze({ id: 'fix_deepwell_trough', kind: 'fluid_container', side: 'interior', localPos: Object.freeze([TROUGH_BASIN.center.x, TROUGH_BASIN.rimY, TROUGH_BASIN.center.z]) }),
    Object.freeze({ id: 'fix_deepwell_winch', kind: 'kinetic_mechanism', side: 'interior', localPos: Object.freeze([nomX(WELL_X + 0.5), nomY(GRADE + 26), nomZ(WELL_Z + 0.5)]) }),
    Object.freeze({ id: 'fix_gatehouse_lantern_l', kind: 'wall_lantern', side: 'front', localPos: Object.freeze([nomX(PLAN_MID - 28), nomY(GRADE + 32), nomZ(PLAN_D + 8)]) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  name: '深井前哨木栅营',
  nameZh: '深井前哨木栅营',
  nameEn: 'Deepwell Outpost Palisade Stockade',
  capitalKey: 'copperanvil',
  buildingRole: 'deepwell_outpost_stockade',
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  wallTopY: WALL_TOP_Y,
  catwalkY: CATWALK_Y,
  towerDeckY: TOWER_DECK_Y,
  plate: SURVEY_PLATE_Y,
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 48 / 16,
  doorH: 46 / 16,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: WINCH_NODE,
    node: WINCH_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(WELL_X + 0.5), nomY(GRADE + 26), nomZ(WELL_Z + 0.5)]),
    speed: 0.65,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deepwell_stockade_entry',
    role: 'entry',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
  Object.freeze({
    id: 'sock_deepwell_stockade_station',
    role: 'station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0969, y: 0.9, z: -0.0125 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0969, y: 0.9, z: -0.7125 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0969, y: 0.9, z: -0.0125 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.2797, y: 0, z: -0.3687 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.2797, y: 0, z: -1.0687 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2797, y: 0, z: -0.3687 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: WELL_BASIN.center.x, y: 0.6, z: WELL_BASIN.center.z + 1.4 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: WELL_BASIN.center.x, y: 0.6, z: WELL_BASIN.center.z + 0.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: WELL_BASIN.center.x, y: 0.6, z: WELL_BASIN.center.z + 1.4 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_deepwell_winch',
    kind: 'control',
    part: WINCH_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(WELL_X + 18), y: 0, z: nomZ(WELL_Z + 8) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(WELL_X + 15), y: 0, z: nomZ(WELL_Z + 4) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(WELL_X + 18), y: 0, z: nomZ(WELL_Z + 8) }), yaw: 0 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    slots: 12,
    accepts: Object.freeze(['goods', 'supplies']),
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deepwell_outpost_stockade_station',
      kind: 'station',
      domain: 'outpost_stockade',
      socket: 'sock_deepwell_stockade_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
    Object.freeze({
      id: 'deepwell_stockade_entry_door',
      kind: 'door',
      socket: 'sock_deepwell_stockade_entry',
      at: Object.freeze([0, 0, 4.5]),
    }),
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 5.0]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-1.0969, 0.9, -0.7125]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.2797, 0, -1.0687]),
      accepts: Object.freeze(['goods', 'supplies']),
      slots: 12,
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([0, 1.4, 0]),
    }),
    Object.freeze({
      id: 'basin_water_draw',
      kind: 'water',
      socket: 'sock_basin_water_draw',
      at: Object.freeze([WELL_BASIN.center.x, 0.6, WELL_BASIN.center.z + 0.85]),
    }),
    Object.freeze({
      id: 'deepwell_winch_control',
      kind: 'control',
      socket: 'sock_deepwell_winch',
      node: WINCH_NODE,
      at: Object.freeze([nomX(WELL_X + 0.5), nomY(GRADE + 26), nomZ(WELL_Z + 0.5)]),
    }),
  ]),
});

function makeOrtho(style, hex, opts = {}, qStep = 2) {
  const fnXY = paint(style, hex, { plane: 'xy', ...opts });
  const fnZY = paint(style, hex, { plane: 'zy', ...opts });
  const fnXZ = paint(style, hex, { plane: 'xz', ...opts });
  const q = (n) => (qStep > 1 ? Math.floor(n / qStep) * qStep : n);
  return {
    xy: (x, y, z) => fnXY(q(x), q(y), z & ~3),
    zy: (x, y, z) => fnZY(x & ~3, q(y), q(z)),
    xz: (x, y, z) => fnXZ(q(x), y & ~3, q(z)),
  };
}

function resolveFn(brush, plane = 'xy') {
  if (typeof brush === 'function') return brush;
  if (brush && typeof brush === 'object') return brush[plane] || brush.xy || brush.xz;
  return () => brush;
}

function makeMaterials(isFar = false) {
  const step = isFar ? 4 : 2;
  return {
    graniteDeep: makeOrtho('ashlar', 0x363e4a, { courseH: 8, blockW: 16, variance: 0.085 }, step),
    graniteMid: makeOrtho('ashlar', 0x4b5565, { courseH: 8, blockW: 16, variance: 0.08 }, step),
    graniteLight: makeOrtho('ashlar', 0x6e7b8c, { courseH: 6, blockW: 14, variance: 0.075 }, step),
    courtyardGravel: makeOrtho('ashlar', 0x6e6a62, { courseH: 8, blockW: 12, variance: 0.08 }, step),
    plasterWarm: makeOrtho('plaster', 0xc9bfad, { variance: 0.07 }, step),
    pineDark: makeOrtho('timber', 0x4b3320, { variance: 0.075 }, step),
    pineMid: makeOrtho('timber', 0x64452b, { variance: 0.075 }, step),
    pineLight: makeOrtho('timber', 0x825d3c, { variance: 0.075 }, step),
    slateRoof: makeOrtho('tile', 0x2c3644, { courseH: 6, blockW: 12, variance: 0.085 }, step),
    slateDark: makeOrtho('tile', 0x1c232d, { courseH: 6, blockW: 12, variance: 0.075 }, step),
    canvasTan: makeOrtho('silk', 0xcfc2a8, { variance: 0.055 }, step),
    ironDark: paint('metal', 0x262b33, { variance: 0.06 }),
    ironSteel: paint('metal', 0x5b6675, { variance: 0.065 }),
    copperBronze: paint('metal', 0xb37c3b, { variance: 0.065 }),
    lanternAmber: () => 0xffc254,
    bannerTeal: 0x3b7288, // RGB <= 0xf0
    bannerCrimson: 0xa4362a, // RGB <= 0xf0
    awningCanvas: 0xd4c7ae, // RGB <= 0xf0
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, brush, mat = MAT_ASHLAR, plane = 'xy') {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  const colFn = resolveFn(brush, plane);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (xa > xb || ya > yb || za > zb) return;
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const orthoPlane = face === 'left' || face === 'right' ? 'zy' : 'xy';
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const a0 = side ? plane + sign * d0 : u0;
      const a1 = side ? plane + sign * d1 : u1;
      const c0 = side ? u0 : plane + sign * d0;
      const c1 = side ? u1 : plane + sign * d1;
      clearRegion(g, a0, v0, c0, a1, v1, c1);
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, resolveFn(col, orthoPlane), mat || defaultMat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampTimberStrut(g, x0, y0, z0, x1, y1, z1, r, brush, mat = MAT_TIMBER) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    fillRegion(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, brush, mat, 'xy');
  }
}

function stampPalisadeRunX(g, x0, x1, zWall, dirZ, m, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  fillRegion(g, x0, GRADE, zIn, x1, GRADE + 20, zOut, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, x0, GRADE + 19, Math.min(zIn, zWall + dirZ), x1, GRADE + 21, Math.max(zOut, zWall + dirZ), m.graniteLight, MAT_ASHLAR, 'xy');
  for (let x = x0; x <= x1 - 3; x += 5) {
    const idx = Math.floor((x - x0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirZ * 2 : 0;
    const logZ0 = Math.min(zWall - 2, zWall + protrude);
    const logZ1 = Math.max(zWall + 2, zWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, x, GRADE + 21, logZ0, x + 3, logTop, logZ1, idx % 2 === 0 ? m.pineMid : m.pineDark, MAT_TIMBER, 'xy');
    fillRegion(g, x + 1, logTop + 1, zWall - 1, x + 2, logTop + 5, zWall + 1, m.pineLight, MAT_TIMBER, 'xy');
  }
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, x0, wy, zWall + dirZ * 2, x1, wy + 2, zWall + dirZ * 3, m.pineDark, MAT_TIMBER, 'xy');
    if (!isFar) {
      fillRegion(g, x0, wy + 1, zWall + dirZ * 3, x1, wy + 1, zWall + dirZ * 3, m.ironDark, MAT_FORGED);
    }
  }
}

function stampPalisadeRunZ(g, z0, z1, xWall, dirX, m, isFar) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  fillRegion(g, xIn, GRADE, z0, xOut, GRADE + 20, z1, m.graniteMid, MAT_ASHLAR, 'zy');
  fillRegion(g, Math.min(xIn, xWall + dirX), GRADE + 19, z0, Math.max(xOut, xWall + dirX), GRADE + 21, z1, m.graniteLight, MAT_ASHLAR, 'zy');
  for (let z = z0; z <= z1 - 3; z += 5) {
    const idx = Math.floor((z - z0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirX * 2 : 0;
    const logX0 = Math.min(xWall - 2, xWall + protrude);
    const logX1 = Math.max(xWall + 2, xWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, logX0, GRADE + 21, z, logX1, logTop, z + 3, idx % 2 === 0 ? m.pineMid : m.pineDark, MAT_TIMBER, 'zy');
    fillRegion(g, xWall - 1, logTop + 1, z + 1, xWall + 1, logTop + 5, z + 2, m.pineLight, MAT_TIMBER, 'zy');
  }
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, xWall + dirX * 2, wy, z0, xWall + dirX * 3, wy + 2, z1, m.pineDark, MAT_TIMBER, 'zy');
    if (!isFar) {
      fillRegion(g, xWall + dirX * 3, wy + 1, z0, xWall + dirX * 3, wy + 1, z1, m.ironDark, MAT_FORGED);
    }
  }
}

function stampCornerWatchtower(g, tx0, tz0, m, panes, clothRaw, phase, openWestDeck = false) {
  const tx1 = tx0 + 34;
  const tz1 = tz0 + 34;
  const tMidX = Math.floor((tx0 + tx1) / 2);
  const tMidZ = Math.floor((tz0 + tz1) / 2);

  fillRegion(g, tx0 - 2, 0, tz0 - 2, tx1 + 2, GRADE + 24, tz1 + 2, m.graniteDeep, MAT_STONE, 'xy');
  fillRegion(g, tx0, GRADE + 25, tz0, tx1, GRADE + 38, tz1, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, tx0 - 1, GRADE + 37, tz0 - 1, tx1 + 1, GRADE + 39, tz1 + 1, m.graniteLight, MAT_ASHLAR, 'xy');
  clearRegion(g, tx0 + 5, GRADE + 1, tz0 + 5, tx1 - 5, GRADE + 38, tz1 - 5);

  const plateY = 126;
  for (const px of [tx0 + 1, tx1 - 3]) {
    for (const pz of [tz0 + 1, tz1 - 3]) {
      fillRegion(g, px, GRADE + 38, pz, px + 2, plateY, pz + 2, m.pineDark, MAT_TIMBER, 'xy');
    }
  }
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz0 + 2, tx1 - 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid, MAT_TIMBER);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz0 + 2, tx0 + 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid, MAT_TIMBER);
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz1 - 2, tx1 - 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid, MAT_TIMBER);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz1 - 2, tx0 + 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid, MAT_TIMBER);

  // Cantilevered wooden sentry deck & timber parapet
  fillRegion(g, tx0 - 4, TOWER_DECK_Y - 2, tz0 - 4, tx1 + 4, TOWER_DECK_Y, tz1 + 4, m.pineLight, MAT_TIMBER, 'xz');
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 13, tz0 - 2, m.pineMid, MAT_TIMBER, 'xy');
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz1 + 2, tx1 + 4, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid, MAT_TIMBER, 'xy');
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz0 - 4, tx0 - 2, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid, MAT_TIMBER, 'zy');
  fillRegion(g, tx1 + 2, TOWER_DECK_Y + 1, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid, MAT_TIMBER, 'zy');

  if (openWestDeck) {
    clearRegion(g, tx0 - 5, TOWER_DECK_Y + 1, tz0 + 6, tx0 + 4, plateY - 2, tz0 + 19);
  }

  // Glazed lookout storm windows seated cleanly inside open sentry window bays
  const paneFaces = [
    [tMidX + 0.5, tz1 + 3.0, 0],
    [tMidX + 0.5, tz0 - 2.0, Math.PI],
    [tx1 + 3.0, tMidZ + 0.5, Math.PI * 0.5],
  ];
  if (!openWestDeck) {
    paneFaces.push([tx0 - 2.0, tMidZ + 0.5, -Math.PI * 0.5]);
  }
  for (const [gx, gz, yaw] of paneFaces) {
    panes.push({
      gx,
      gy: TOWER_DECK_Y + 22.0,
      gz,
      rot: [0, yaw, 0],
      size: [r4(18 * VS), r4(14 * VS)],
      tint: 0xbce2ee,
    });
  }

  for (const px of [tx0 - 4, tx1 + 2]) {
    for (const pz of [tz0 - 4, tz1 + 2]) {
      fillRegion(g, px, TOWER_DECK_Y + 13, pz, px + 2, plateY, pz + 2, m.pineDark, MAT_TIMBER, 'xy');
    }
  }
  fillRegion(g, tx0 - 6, plateY - 1, tz0 - 6, tx1 + 6, plateY + 1, tz1 + 6, m.pineDark, MAT_TIMBER, 'xz');
  for (let s = 0; s <= 22; s += 1) {
    const r = 24 - s;
    const ry = plateY + 2 + Math.round(s * 1.2);
    fillRegion(g, tMidX - r, ry, tMidZ - r, tMidX + r, ry + 1, tMidZ + r, s % 3 === 0 ? m.slateDark : m.slateRoof, MAT_TILE, 'xy');
    if (s > 1 && r > 5) {
      clearRegion(g, tMidX - r + 3, ry, tMidZ - r + 3, tMidX + r - 3, ry, tMidZ + r - 3);
    }
  }
  const peakY = plateY + 29;
  // Beacon lantern + 2x2 flagpole with 3 contrasting 1x1x1 brass halyard rings for 0.00 pin contact!
  fillRegion(g, tMidX - 2, peakY, tMidZ - 2, tMidX + 2, peakY + 5, tMidZ + 2, m.lanternAmber, MAT_LAMP);
  fillRegion(g, tMidX, peakY + 6, tMidZ, tMidX + 1, peakY + 22, tMidZ + 1, m.ironDark, MAT_IRON);
  fillRegion(g, tMidX - 1, peakY + 22, tMidZ - 1, tMidX + 2, peakY + 24, tMidZ + 2, m.copperBronze, MAT_BRASS);
  const penW = 12 * VS; // 0.75m
  const penH = 7 * VS; // 0.4375m
  const penCenterY = peakY + 16;
  for (const dy of [-3, 0, 3]) {
    g.set(tMidX + 2, penCenterY + dy, tMidZ, m.copperBronze(tMidX + 2, penCenterY + dy, tMidZ), MAT_BRASS);
  }
  clothRaw.push({
    kind: 'bunting',
    gx: tMidX + 2.0 + (penW * 0.5) / VS,
    gy: penCenterY,
    gz: tMidZ + 0.5,
    rot: [0, 0, 0],
    size: [r4(penW), r4(penH)],
    tint: m.bannerTeal,
    pin: 'left',
    amplitude: 0.11,
    phase,
  });
}

function stampLodgeWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zClear0 = Math.min(zWall + dirZ * -5, zWall + dirZ * 2);
  const zClear1 = Math.max(zWall + dirZ * -5, zWall + dirZ * 2);
  const zProj = zWall + dirZ * 2;
  const zMullion = zWall - dirZ;
  const zGlass = zWall + 0.5 + dirZ * -3.0;
  clearRegion(g, cx - halfW, yBase, zClear0, cx + halfW, yBase + height - 1, zClear1);
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall + dirZ * -4, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall + dirZ * -4, zProj), m.pineDark, MAT_TIMBER, 'xy');
  fillRegion(g, cx - halfW - 2, yBase + height, Math.min(zWall, zProj), cx + halfW + 2, yBase + height + 1, Math.max(zWall, zProj), m.pineDark, MAT_TIMBER, 'xy');
  if (!isFar) {
    fillRegion(g, cx, yBase, zMullion, cx, yBase + height - 1, zMullion, m.pineDark, MAT_TIMBER, 'xy');
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMullion, cx + halfW, yBase + Math.floor(height * 0.5), zMullion, m.pineDark, MAT_TIMBER, 'xy');
  }
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zGlass,
    rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
    size: [r4((halfW * 2 - 0.6) * VS), r4((height - 0.8) * VS)],
    tint: 0xffe09a,
  });
}

// Separable canonical-material kinetic oak-and-iron windlass drum & hand crank
function buildWinchWindlassSubGrid(m) {
  const wg = new VoxelCraftGrid(31, 9, 9, VS);
  // Central oak drum (x = 2..27, y = 2..6, z = 2..6)
  wg.box(2, 2, 2, 27, 6, 6, m.pineLight.xy, MAT_TIMBER);
  // Coiled hemp rope wraps along middle of drum
  wg.box(9, 2, 2, 20, 6, 6, m.canvasTan.xy, MAT_FABRIC);
  // Forged-iron end flanges & axle stubs
  wg.box(0, 4, 4, 29, 4, 4, m.ironDark, MAT_IRON);
  wg.box(2, 1, 1, 3, 7, 7, m.ironDark, MAT_FORGED);
  wg.box(26, 1, 1, 27, 7, 7, m.ironDark, MAT_FORGED);
  // Brass ratchet collar & crank handle on east end
  wg.box(28, 2, 2, 28, 6, 6, m.copperBronze, MAT_BRASS);
  wg.box(29, 4, 4, 30, 8, 4, m.ironSteel, MAT_IRON);
  wg.box(30, 8, 2, 30, 8, 4, m.pineDark.xy, MAT_TIMBER);
  return wg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  const subOcc = measureOccupied(subGrid);
  if (subOcc.maxX < subOcc.minX) return;
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? 0,
    lodStep: (ctx.lodLevel ?? 0) >= 1 ? 2 : 1,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS - pivotWorld[0];
  const shiftY = (oy + subOcc.minY - GRADE) * VS - pivotWorld[1];
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS - pivotWorld[2];
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = buf.positions[i] + shiftX;
      pos[i + 1] = buf.positions[i + 1] + shiftY;
      pos[i + 2] = buf.positions[i + 2] + shiftZ;
    }
    return { ...buf, positions: pos };
  });
  const childNode = {
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childNode);
  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children.find((ch) => ch?.name === name) ?? null;
}

function buildInteriorMeta(lx, ly, lz) {
  const courtyardY = ly(GRADE); // 0.0m
  const catwalkY = ly(CATWALK_Y); // 2.0m
  const towerY = ly(TOWER_DECK_Y); // 4.5m
  const footW = r4((PLAN_B - PLAN_A) * VS);
  const footD = r4((PLAN_D - PLAN_C) * VS);

  const lX0 = PLAN_A + 28;
  const lX1 = PLAN_A + 108;
  const lZ0 = PLAN_C + 28;
  const lZ1 = PLAN_C + 88;
  const lMidX = Math.floor((lX0 + lX1) / 2);
  const lMidZ = Math.floor((lZ0 + lZ1) / 2);

  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([courtyardY, catwalkY, towerY]),
    storyHeightsMeters: Object.freeze([
      r4(catwalkY - courtyardY),
      r4(towerY - catwalkY),
    ]),
    door: Object.freeze({
      x: lx(PLAN_MID),
      y: courtyardY,
      z: lz(PLAN_D),
      widthMeters: r4(48 * VS),
      widthM: r4(48 * VS),
      heightM: r4(46 * VS),
      axis: 'z',
    }),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 46 / 16 }),
    doorBaseY: courtyardY,
    plan: facadePlan,
    footprintMeters: Object.freeze([footW, footD]),
    fluidContainers,
    fluidSources,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '深井前哨中庭与钻探井台',
        story: 1,
        floorY: courtyardY,
        heightM: 4.5,
        center: Object.freeze({ x: lx(PLAN_MID), y: courtyardY, z: lz(PLAN_MID_Z) }),
        halfExtents: Object.freeze({
          x: r4(((PLAN_B - PLAN_A - 12) * 0.5) * VS),
          y: 2.25,
          z: r4(((PLAN_D - PLAN_C - 12) * 0.5) * VS),
        }),
      }),
      Object.freeze({
        roomId: 2,
        name: '中庭远征勘测指挥木屋',
        story: 1,
        floorY: courtyardY,
        heightM: 3.75,
        center: Object.freeze({ x: lx(lMidX), y: courtyardY, z: lz(lMidZ) }),
        halfExtents: Object.freeze({
          x: r4(((lX1 - lX0 - 8) * 0.5) * VS),
          y: 1.875,
          z: r4(((lZ1 - lZ0 - 8) * 0.5) * VS),
        }),
      }),
      Object.freeze({
        roomId: 3,
        name: '北翼与东翼木寨射击马道',
        story: 2,
        floorY: catwalkY,
        heightM: 2.5,
        center: Object.freeze({ x: lx(90), y: catwalkY, z: lz(31) }),
        halfExtents: Object.freeze({ x: 0.75, y: 1.25, z: 0.4375 }),
      }),
      Object.freeze({
        roomId: 4,
        name: '东北角高架瞭望哨塔平台',
        story: 3,
        floorY: towerY,
        heightM: 2.375,
        center: Object.freeze({ x: lx(PLAN_B - 17), y: towerY, z: lz(PLAN_C + 17) }),
        halfExtents: Object.freeze({ x: r4(17 * VS), y: 1.1875, z: r4(17 * VS) }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta(nomX, nomY, nomZ);

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials(isFar);
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A; // 18
  const b = PLAN_B; // 198
  const c = PLAN_C; // 18
  const d = PLAN_D; // 182
  const mid = PLAN_MID; // 108
  const midZ = PLAN_MID_Z; // 100

  // =========================================================================
  // 1. SOLID GROUNDED HIGHLAND-GRANITE FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 6, 0, c - 6, b + 6, 7, d + 6, m.graniteDeep, MAT_STONE, 'xy');
  fillRegion(g, a - 4, 8, c - 4, b + 4, GRADE, d + 4, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE, d - 4, m.courtyardGravel, MAT_STONE, 'xz');
  // Compact stone entry ramp steps outside front gate (d+4..d+11, staying cleanly inside bounds budget)
  fillRegion(g, mid - 26, 0, d + 4, mid + 26, GRADE - 2, d + 7, m.graniteMid, MAT_ASHLAR, 'xz');
  fillRegion(g, mid - 24, 0, d + 8, mid + 24, GRADE - 6, d + 11, m.graniteDeep, MAT_STONE, 'xz');

  // =========================================================================
  // 2. FOUR-SIDED STONE-BASED SHARPENED PINE PALISADE WALLS & STEPPED BUTTRESSES
  // =========================================================================
  stampPalisadeRunX(g, a + 34, mid - 26, d, 1, m, isFar);
  stampPalisadeRunX(g, mid + 26, b, d, 1, m, isFar);
  stampPalisadeRunX(g, a, b - 34, c, -1, m, isFar);
  stampPalisadeRunZ(g, c, d - 34, a, -1, m, isFar);
  stampPalisadeRunZ(g, c + 34, d, b, 1, m, isFar);

  const frontStamp = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const bx of [a + 52, b - 48, b - 16]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep.xy, trim: m.graniteLight.xy });
  }
  for (const bx of [a + 18, a + 54, mid, b - 54]) {
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep.xy, trim: m.graniteLight.xy });
  }
  for (const bz of [c + 22, c + 58, midZ, d - 56]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep.zy, trim: m.graniteLight.zy });
  }
  for (const bz of [c + 56, midZ, d - 54, d - 18]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep.zy, trim: m.graniteLight.zy });
  }

  // =========================================================================
  // 3. FRONT IRON-BOUND HEAVY TIMBER GATEHOUSE & HANGING LANTERNS (+Z)
  // =========================================================================
  const gateHalf = 24;
  clearRegion(g, mid - gateHalf, GRADE + 1, d - 8, mid + gateHalf, GRADE + 48, d + 8);
  for (const gx of [mid - gateHalf - 8, mid + gateHalf + 1]) {
    fillRegion(g, gx, GRADE, d - 6, gx + 7, GRADE + 30, d + 4, m.graniteMid, MAT_ASHLAR, 'xy');
    // Extend timber gatehouse pylons up to y = 104 so they embed solidly into the pitched slate canopy roof!
    fillRegion(g, gx + 1, GRADE + 31, d - 5, gx + 6, 104, d + 3, m.pineDark, MAT_TIMBER, 'xy');
    fillRegion(g, gx, GRADE + 29, d - 7, gx + 7, GRADE + 31, d + 5, m.graniteLight, MAT_ASHLAR, 'xy');
  }
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 30,
    radius: gateHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.graniteLight.xy,
    joint: shadeColorHex(0x363e4a, 1.0),
  });
  fillRegion(g, mid - gateHalf - 9, 64, d - 8, mid + gateHalf + 9, 68, d + 6, m.pineDark, MAT_TIMBER, 'xy');
  fillRegion(g, mid - gateHalf - 8, 69, d + 4, mid + gateHalf + 8, 82, d + 6, m.pineMid, MAT_TIMBER, 'xy');
  // Gatehouse upper eave tie-beam & ridge posts connecting pylons cleanly to the pitched slate roof
  fillRegion(g, mid - gateHalf - 9, 93, d - 7, mid + gateHalf + 9, 96, d + 5, m.pineDark, MAT_TIMBER, 'xy');
  for (const px of [mid - gateHalf - 5, mid - 10, mid + 10, mid + gateHalf + 5]) {
    fillRegion(g, px - 1, 82, d - 4, px + 1, 95, d + 3, m.pineDark, MAT_TIMBER, 'xy');
  }
  // Open iron-strapped double gate leaves swung inward
  fillRegion(g, mid - gateHalf, GRADE + 1, d - 18, mid - gateHalf + 2, GRADE + 44, d - 5, m.pineDark, MAT_TIMBER, 'zy');
  fillRegion(g, mid + gateHalf - 2, GRADE + 1, d - 18, mid + gateHalf, GRADE + 44, d - 5, m.pineDark, MAT_TIMBER, 'zy');
  if (!isFar) {
    for (const iy of [GRADE + 12, GRADE + 24, GRADE + 36]) {
      fillRegion(g, mid - gateHalf, iy, d - 18, mid - gateHalf + 2, iy + 1, d - 5, m.ironSteel, MAT_FORGED);
      fillRegion(g, mid + gateHalf - 2, iy, d - 18, mid + gateHalf, iy + 1, d - 5, m.ironSteel, MAT_FORGED);
    }
  }
  for (let dz = 0; dz <= 11; dz += 1) {
    const ry = 94 + Math.round((11 - dz) * 1.15);
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 + dz, mid + gateHalf + 11, ry + 1, d - 1 + dz, m.slateRoof, MAT_TILE, 'xy');
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 - dz, mid + gateHalf + 11, ry + 1, d - 1 - dz, m.slateRoof, MAT_TILE, 'xy');
  }
  // Gatehouse storm lanterns + twin brass-collared expedition banners on solid pylon shafts (0 declip, 0.00 pin gap!)
  for (const [lx, phase, tint] of [[mid - gateHalf - 4, 0.3, m.bannerTeal], [mid + gateHalf + 4, 1.5, m.bannerCrimson]]) {
    // 4-vox clear storm lantern at GRADE + 31..34
    fillRegion(g, lx - 1, GRADE + 37, d + 3, lx + 1, GRADE + 38, d + 8, m.ironDark, MAT_IRON);
    fillRegion(g, lx - 1, GRADE + 35, d + 6, lx + 1, GRADE + 36, d + 8, m.copperBronze, MAT_BRASS);
    fillRegion(g, lx - 1, GRADE + 31, d + 6, lx + 1, GRADE + 34, d + 8, m.lanternAmber, MAT_LAMP);
    fillRegion(g, lx - 1, GRADE + 30, d + 6, lx + 1, GRADE + 30, d + 8, m.copperBronze, MAT_BRASS);

    // Solid pylon banner mounted strictly on upper timber pylon face (rodY = 82, barZ = d + 7, h = 18*VS -> y = 64..82)
    const rodY = 82;
    const barZ = d + 7;
    const banW = 6 * VS; // 0.375m (<= pylon width 8 vox)
    const banH = 18 * VS; // 1.125m (bottom at y = 64, strictly above lantern top y = 38)
    fillRegion(g, lx - 3, rodY, d + 3, lx + 3, rodY, barZ, m.ironDark, MAT_IRON);
    for (const dx of [-2, 0, 2]) {
      g.set(lx + dx, rodY, barZ, m.copperBronze(lx + dx, rodY, barZ), MAT_BRASS);
    }
    clothRaw.push({
      kind: 'banner',
      gx: lx + 0.5,
      gy: rodY - (banH * 0.5) / VS,
      gz: barZ + 1.05,
      rot: [0, 0, 0],
      size: [r4(banW), r4(banH)],
      tint,
      pin: 'top',
      amplitude: 0.08,
      phase,
    });
  }

  // =========================================================================
  // 4. TWIN ELEVATED CORNER WATCHTOWERS (FRONT-LEFT & REAR-RIGHT)
  // =========================================================================
  stampCornerWatchtower(g, a, d - 34, m, panes, clothRaw, 0.8, false);
  stampCornerWatchtower(g, b - 34, c, m, panes, clothRaw, 2.2, true);
  clearRegion(g, a + 30, GRADE + 1, d - 24, a + 38, GRADE + 32, d - 10);
  clearRegion(g, b - 38, GRADE + 1, c + 10, b - 30, GRADE + 32, c + 24);

  // =========================================================================
  // 5. CONTINUOUS WIDE RAMPART STAIRCASES & FIRING-STEP CATWALKS
  // =========================================================================
  const stZ0 = c + 6; // 24
  const stZ1 = c + 19; // 37
  clearRegion(g, a + 6, GRADE + 1, stZ0, b - 38, 124, stZ1);

  for (let k = 0; k < 15; k += 1) {
    const yTop = GRADE + 2 * (k + 1);
    const x0 = 38 + k * 3;
    const x1 = x0 + 2;
    fillRegion(g, x0, GRADE + 1, stZ0, x1, yTop - 1, stZ1, m.pineDark, MAT_TIMBER, 'xy');
    fillRegion(g, x0, yTop - 1, stZ0, x1, yTop, stZ1, m.pineLight, MAT_TIMBER, 'xz');
  }
  fillRegion(g, 83, GRADE + 1, stZ0, 99, CATWALK_Y - 2, stZ1, m.pineDark, MAT_TIMBER, 'xy');
  fillRegion(g, 83, CATWALK_Y - 1, stZ0, 99, CATWALK_Y, stZ1, m.pineLight, MAT_TIMBER, 'xz');

  for (let k = 0; k < 19; k += 1) {
    const yTop = CATWALK_Y + 2 * (k + 1);
    const x0 = 100 + k * 3;
    const x1 = x0 + 2;
    fillRegion(g, x0, GRADE + 1, stZ0, x1, yTop - 1, stZ1, m.pineDark, MAT_TIMBER, 'xy');
    fillRegion(g, x0, yTop - 1, stZ0, x1, yTop, stZ1, m.pineLight, MAT_TIMBER, 'xz');
  }
  fillRegion(g, 157, GRADE + 1, stZ0, 163, TOWER_DECK_Y - 2, stZ1, m.pineDark, MAT_TIMBER, 'xy');
  fillRegion(g, 157, TOWER_DECK_Y - 1, stZ0, 164, TOWER_DECK_Y, stZ1, m.pineLight, MAT_TIMBER, 'xz');
  clearRegion(g, 156, TOWER_DECK_Y + 1, stZ0, 166, 124, stZ1);

  // Secondary East Perimeter Firing-Step Catwalk & courtyard stair
  fillRegion(g, b - 18, CATWALK_Y - 2, c + 36, b - 5, CATWALK_Y, d - 6, m.pineLight, MAT_TIMBER, 'xz');
  for (let z = c + 44; z <= d - 14; z += 22) {
    fillRegion(g, b - 18, GRADE + 1, z, b - 16, CATWALK_Y - 3, z + 2, m.pineDark, MAT_TIMBER, 'zy');
  }
  for (let k = 0; k < 15; k += 1) {
    const yTop = GRADE + 2 * (k + 1);
    const z1 = d - 18 - k * 3;
    const z0 = z1 - 3;
    fillRegion(g, b - 30, GRADE + 1, z0, b - 29, yTop - 1, z1, m.pineDark, MAT_TIMBER, 'zy');
    fillRegion(g, b - 19, GRADE + 1, z0, b - 18, yTop - 1, z1, m.pineDark, MAT_TIMBER, 'zy');
    fillRegion(g, b - 30, yTop - 2, z0, b - 18, yTop, z1, m.pineLight, MAT_TIMBER, 'xz');
  }

  // =========================================================================
  // 6. COURTYARD EXPEDITION COMMAND LODGE WITH TRUE THROUGH-FLUE CHIMNEY
  // =========================================================================
  const lX0 = a + 28; // 46
  const lX1 = a + 108; // 126
  const lZ0 = c + 28; // 46
  const lZ1 = c + 88; // 106
  const lMidX = Math.floor((lX0 + lX1) / 2); // 86
  const lMidZ = Math.floor((lZ0 + lZ1) / 2); // 76
  const lPlateY = 78;

  fillRegion(g, lX0, GRADE + 1, lZ0, lX1, GRADE + 16, lZ0 + 3, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, lX0, GRADE + 1, lZ1 - 3, lX1, GRADE + 16, lZ1, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, lX0, GRADE + 1, lZ0, lX0 + 3, GRADE + 16, lZ1, m.graniteMid, MAT_ASHLAR, 'zy');
  fillRegion(g, lX1 - 3, GRADE + 1, lZ0, lX1, GRADE + 16, lZ1, m.graniteMid, MAT_ASHLAR, 'zy');

  fillRegion(g, lX0, GRADE + 17, lZ0, lX1, lPlateY, lZ0 + 3, m.plasterWarm, MAT_PLASTER, 'xy');
  fillRegion(g, lX0, GRADE + 17, lZ1 - 3, lX1, lPlateY, lZ1, m.plasterWarm, MAT_PLASTER, 'xy');
  fillRegion(g, lX0, GRADE + 17, lZ0, lX0 + 3, lPlateY, lZ1, m.plasterWarm, MAT_PLASTER, 'zy');
  fillRegion(g, lX1 - 3, GRADE + 17, lZ0, lX1, lPlateY, lZ1, m.plasterWarm, MAT_PLASTER, 'zy');
  fillRegion(g, lX0 + 4, GRADE, lZ0 + 4, lX1 - 4, GRADE, lZ1 - 4, m.pineLight, MAT_TIMBER, 'xz');
  clearRegion(g, lX0 + 4, GRADE + 1, lZ0 + 4, lX1 - 4, lPlateY - 2, lZ1 - 4);

  // Corner timber framing & belt course on command lodge
  for (const [cx, cz] of [[lX0, lZ0], [lX1 - 3, lZ0], [lX0, lZ1 - 3], [lX1 - 3, lZ1 - 3]]) {
    fillRegion(g, cx, GRADE + 17, cz, cx + 3, lPlateY, cz + 3, m.pineDark, MAT_TIMBER, 'xy');
  }
  fillRegion(g, lX0 - 1, GRADE + 16, lZ0 - 1, lX1 + 1, GRADE + 17, lZ1 + 1, m.graniteLight, MAT_ASHLAR, 'xy');
  clearRegion(g, lX0 + 4, GRADE + 16, lZ0 + 4, lX1 - 4, GRADE + 17, lZ1 - 4);

  // Passable wide front doorway into command lodge (+Z)
  clearRegion(g, lMidX - 14, GRADE + 1, lZ1 - 5, lMidX + 14, GRADE + 42, lZ1 + 3);
  fillRegion(g, lMidX - 16, GRADE + 42, lZ1 - 2, lMidX + 16, GRADE + 45, lZ1 + 2, m.pineDark, MAT_TIMBER, 'xy');

  // Recessed glazed windows on command lodge
  stampLodgeWindowZ(g, lX0 + 16, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lX1 - 16, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lMidX, GRADE + 20, 18, 7, lZ0, -1, m, panes, isFar);

  // Solid sloped canvas-and-timber lodge porch canopy + vertical `kind: 'awning'` valance (0 declip, 0.00 pin gap!)
  const porchZ1 = lZ1 + 12;
  for (let dz = 1; dz <= 12; dz += 1) {
    const cy = GRADE + 50 - Math.floor(dz * 0.35);
    fillRegion(g, lMidX - 17, cy, lZ1 + dz, lMidX + 17, cy + 1, lZ1 + dz, m.canvasTan, MAT_FABRIC, 'xz');
  }
  fillRegion(g, lMidX - 17, GRADE + 45, lZ1 + 1, lMidX - 16, GRADE + 46, porchZ1, m.pineDark, MAT_TIMBER, 'zy');
  fillRegion(g, lMidX + 16, GRADE + 45, lZ1 + 1, lMidX + 17, GRADE + 46, porchZ1, m.pineDark, MAT_TIMBER, 'zy');
  const valRodY = GRADE + 46; // 60 -> bottom at y = 55 -> 2.5625m clearance above GRADE!
  fillRegion(g, lMidX - 16, valRodY, porchZ1, lMidX + 16, valRodY, porchZ1, m.ironDark, MAT_IRON);
  for (const dx of [-12, 0, 12]) {
    g.set(lMidX + dx, valRodY, porchZ1, m.copperBronze(lMidX + dx, valRodY, porchZ1), MAT_BRASS);
  }
  const lodgeValW = 30 * VS; // 1.875m (multiple of 5 vox -> exact t = ±0.4 collar hit at ±12!)
  const lodgeValH = 5 * VS; // 0.3125m
  clothRaw.push({
    kind: 'awning',
    gx: lMidX + 0.5,
    gy: valRodY - (lodgeValH * 0.5) / VS,
    gz: porchZ1 + 1.05,
    rot: [0, 0, 0],
    size: [r4(lodgeValW), r4(lodgeValH)],
    tint: m.awningCanvas,
    pin: 'top',
    amplitude: 0.055,
    phase: 1.1,
  });

  // Steep pitched slate roof over courtyard command lodge
  const lHalfZ = Math.floor((lZ1 - lZ0) / 2) + 4;
  for (let dz = 0; dz <= lHalfZ; dz += 1) {
    const ry = lPlateY + Math.round((lHalfZ - dz) * 0.72);
    fillRegion(g, lX0 - 4, ry - 1, lMidZ + dz, lX1 + 4, ry + 1, lMidZ + dz, m.slateRoof, MAT_TILE, 'xy');
    fillRegion(g, lX0 - 4, ry - 1, lMidZ - dz, lX1 + 4, ry + 1, lMidZ - dz, m.slateRoof, MAT_TILE, 'xy');
    if (dz <= lHalfZ - 4) {
      fillRegion(g, lX0, lPlateY, lMidZ + dz, lX0 + 3, ry - 1, lMidZ + dz, m.plasterWarm, MAT_PLASTER, 'zy');
      fillRegion(g, lX0, lPlateY, lMidZ - dz, lX0 + 3, ry - 1, lMidZ - dz, m.plasterWarm, MAT_PLASTER, 'zy');
      fillRegion(g, lX1 - 3, lPlateY, lMidZ + dz, lX1, ry - 1, lMidZ + dz, m.plasterWarm, MAT_PLASTER, 'zy');
      fillRegion(g, lX1 - 3, lPlateY, lMidZ - dz, lX1, ry - 1, lMidZ - dz, m.plasterWarm, MAT_PLASTER, 'zy');
    }
  }

  // Command Lodge Stone Hearth & True Hollow Vertical Through-Flue Chimney
  fillRegion(g, lX0 - 8, GRADE, lMidZ - 10, lX0 + 4, 134, lMidZ + 10, m.graniteMid, MAT_ASHLAR, 'zy');
  fillRegion(g, lX0 - 9, 133, lMidZ - 11, lX0 + 5, 136, lMidZ + 11, m.graniteLight, MAT_ASHLAR, 'zy');
  clearRegion(g, lX0 - 5, GRADE + 10, lMidZ - 4, lX0 - 1, 138, lMidZ + 4);
  clearRegion(g, lX0 - 5, GRADE + 3, lMidZ - 7, lX0 + 6, GRADE + 24, lMidZ + 7);
  fillRegion(g, lX0 - 4, GRADE + 3, lMidZ - 5, lX0, GRADE + 5, lMidZ + 5, m.lanternAmber, MAT_LAMP);

  // =========================================================================
  // 7. WATERTIGHT DRY DEEPWELL SURVEY SHAFT, DRY TROUGH & A-FRAME WINCH DERRICK
  //    (STRICTLY ZERO STATIC WATER VOXELS!)
  // =========================================================================
  const wX = WELL_X; // 150
  const wZ = WELL_Z; // 126
  // Deep watertight dry granite well shaft (solid floor at GRADE - 5, closed walls GRADE - 4 .. GRADE + 13)
  fillRegion(g, wX - 12, GRADE - 5, wZ - 12, wX + 12, GRADE + 12, wZ + 12, m.graniteMid, MAT_ASHLAR, 'xy');
  fillRegion(g, wX - 13, GRADE + 11, wZ - 13, wX + 13, GRADE + 13, wZ + 13, m.graniteLight, MAT_ASHLAR, 'xz');
  clearRegion(g, wX - 8, GRADE - 3, wZ - 8, wX + 8, GRADE + 14, wZ + 8);
  fillRegion(g, wX - 8, GRADE - 5, wZ - 8, wX + 8, GRADE - 4, wZ + 8, m.graniteDeep, MAT_STONE, 'xz');

  // Adjacent watertight DRY closed-shell carved granite watering trough (east of well curb)
  fillRegion(g, TROUGH_X0, GRADE + 1, TROUGH_Z0, TROUGH_X1, GRADE + 9, TROUGH_Z1, m.graniteMid, MAT_ASHLAR, 'zy');
  fillRegion(g, TROUGH_X0 - 1, GRADE + 8, TROUGH_Z0 - 1, TROUGH_X1 + 1, GRADE + 9, TROUGH_Z1 + 1, m.graniteLight, MAT_ASHLAR, 'xz');
  clearRegion(g, TROUGH_X0 + 2, GRADE + 3, TROUGH_Z0 + 2, TROUGH_X1 - 2, GRADE + 10, TROUGH_Z1 - 2);
  fillRegion(g, TROUGH_X0 + 2, GRADE + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, GRADE + 2, TROUGH_Z1 - 2, m.graniteDeep, MAT_STONE, 'xz');
  // Forged-iron & bronze transfer spout from wellhead lip over trough edge
  fillRegion(g, wX + 12, GRADE + 10, wZ - 1, TROUGH_X0 + 2, GRADE + 11, wZ + 1, m.copperBronze, MAT_BRASS);

  // Heavy Timber A-Frame Wellhead Hoist Derrick (100% 6-connected; windlass drum is separable kinetic child!)
  const derrickTopY = GRADE + 68;
  stampTimberStrut(g, wX - 14, GRADE, wZ - 10, wX - 12, derrickTopY, wZ, 1, m.pineDark, MAT_TIMBER);
  stampTimberStrut(g, wX - 14, GRADE, wZ + 10, wX - 12, derrickTopY, wZ, 1, m.pineDark, MAT_TIMBER);
  stampTimberStrut(g, wX + 14, GRADE, wZ - 10, wX + 12, derrickTopY, wZ, 1, m.pineDark, MAT_TIMBER);
  stampTimberStrut(g, wX + 14, GRADE, wZ + 10, wX + 12, derrickTopY, wZ, 1, m.pineDark, MAT_TIMBER);
  // Axle bearing blocks at y = GRADE + 24..28 supporting kinetic windlass
  fillRegion(g, wX - 16, GRADE + 23, wZ - 3, wX - 13, GRADE + 29, wZ + 3, m.ironDark, MAT_FORGED);
  fillRegion(g, wX + 13, GRADE + 23, wZ - 3, wX + 16, GRADE + 29, wZ + 3, m.ironDark, MAT_FORGED);
  // Overhead headbeam, iron pulley block, taut hoist chain, and survey lantern
  fillRegion(g, wX - 15, derrickTopY - 2, wZ - 2, wX + 15, derrickTopY + 2, wZ + 2, m.pineDark, MAT_TIMBER, 'xy');
  fillRegion(g, wX - 3, derrickTopY - 6, wZ - 2, wX + 3, derrickTopY - 1, wZ + 2, m.ironDark, MAT_FORGED);
  fillRegion(g, wX - 2, derrickTopY - 5, wZ - 3, wX + 2, derrickTopY - 2, wZ + 3, m.copperBronze, MAT_BRASS);
  fillRegion(g, wX, GRADE + 29, wZ, wX + 1, derrickTopY - 6, wZ + 1, m.ironSteel, MAT_IRON);
  fillRegion(g, wX - 9, derrickTopY - 8, wZ - 1, wX - 7, derrickTopY - 3, wZ + 1, m.lanternAmber, MAT_LAMP);
  fillRegion(g, wX - 9, derrickTopY - 2, wZ - 1, wX - 7, derrickTopY - 2, wZ + 1, m.copperBronze, MAT_BRASS);

  // =========================================================================
  // 8. GROUNDING PRUNE, SINGLE inspectGrid, KINETIC WINDLASS & SLOPE-READY SHIFT
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xbce2ee,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        kind: cp.kind,
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze(cp.rot ? [...cp.rot] : [0, 0, 0]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? r3(idx * 0.85),
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(lx, ly, lz);
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: resolvedInteriorMeta.rooms,
  });

  const effectiveCtx = { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 };
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(assetId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: resolvedInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
  });

  // Single-shift slope-ready plinth buffers to ORIGIN_Y = -0.875m
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  const winchPivotWorld = Object.freeze([lx(wX + 0.5), ly(GRADE + 26), lz(wZ + 0.5)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: winchPivotWorld }),
  ]);
  attachKineticChild(h, WINCH_NODE, buildWinchWindlassSubGrid(m), winchPivotWorld, [wX - 14, GRADE + 22, wZ - 4], occ, effectiveCtx);

  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.1875,11.0625,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"deepwell_stockade_courtyard","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwell_stockade_courtyard"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"deepwell_stockade_courtyard","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"deepwell_stockade_courtyard_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_deepwell_stockade_courtyard_alcove","kind":"doorway","from":"deepwell_stockade_courtyard","to":"deepwell_stockade_courtyard_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"deepwell_stockade_courtyard_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwell_stockade_courtyard"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0, CATWALK_M, TOWER_M]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
