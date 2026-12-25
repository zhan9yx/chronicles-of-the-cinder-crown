/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc09_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-09
 * Grand Processional 14m-Wide Stair Spine Module (仪仗主轴十四米宽大阶梯模块).
 *
 * Nominal size: 14m (W) x 16m (D) x 4m (H), Tier 0..4 Civic Processional Spine.
 * Single 0.0625m grid (224 x 64 x 256), bottom-center origin x in [-7, +7],
 * y in [0, 4], z in [-8, +8]. Two sub-flights climbing 2.0m each (10 steps x 0.1875m
 * + 1 transition curb x 0.125m, 0.375m tread) separated by a 2.75m mid-landing
 * and crowned by a 3.75m top landing. 12.0m clear central walkway flanked by 1.0m
 * curb/balustrade strips containing continuous 0.50m x 0.375m dry stepped rainwater
 * drainage gutters (closedShell: true, initialMass: 0, zero static water voxels).
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc09_grand_processional_stair_spine';
export const kitId = 'MC-09';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 0..4 Processional Masonry Palette (honed granite treads, foot-wear relief, damp plinth)
const PAL = Object.freeze({
  plinthStone: 0x4c535b,
  mossPlinth: 0x495b49,
  flankStone: 0x767168,
  ashlarTread: 0xa29682,
  ashlarWorn: 0xb5aa96,
  ashlarRiser: 0x897e6c,
  ashlarTrim: 0xc2b69f,
  ashlarKey: 0xd1c5ae,
  ashlarRunner: 0x7b7469,
  gutterBed: 0x56534d,
  mortarDark: 0x423f39,
  ironDark: 0x2b3036,
  brassGold: 0xc3994c,
  lampGlow: 0xffce6b,
  lampCore: 0xffebb0,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_spine_rain_gutters',
      closedShell: true,
      initialMass: 0,
      capacityL: 4800,
      spillRimY: 3.9,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['upper_runoff_in', 'lower_culvert_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zones: Object.freeze(['Zone D', 'Zone E']),
  landmarkSlot: 'L12',
  tierRange: Object.freeze(['Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 14, depth: 16, height: 4 }),
  origin: 'bottom_center',
  stairGeometry: Object.freeze({
    subFlights: 2,
    risePerFlightM: 2.0,
    stepsPerFlight: 10,
    stepRiseM: 0.1875,
    transitionCurbRiseM: 0.125,
    treadDepthM: 0.375,
    localSlopeDeg: 26.57,
    effectiveSlopeDeg: 14.04,
    midLandingDepthM: 2.75,
    topLandingDepthM: 3.75,
    clearWalkwayWidthM: 12.0,
    sideCurbWidthM: 1.0,
    gutterWidthM: 0.5,
    gutterDepthM: 0.375,
  }),
  subParts: Object.freeze(['processional_stair_spine']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lower_lamp_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.25, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_lower_lamp_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.25, y: 0.0, z: -7.375 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 0.0, z: -7.375 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_mid_lamp_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.25, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.25, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_mid_lamp_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.25, y: 2.0, z: -1.25 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.25, y: 2.0, z: -1.25 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_lower_drain_grate_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.0, y: 0.0, z: -7.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 0.0, z: -7.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.75, y: 0.0, z: -7.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_upper_runoff_in',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.0, y: 4.0, z: 7.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 4.0, z: 7.75 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.75, y: 4.0, z: 7.25 }), yaw: Math.PI / 2 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([2.0, 2.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 4.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'stair_lower_approach_seam',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.0,
      flushFace: true,
      cornerType: 'processional_step_entry',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'stair_upper_terrace_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.0,
      flushFace: true,
      cornerType: 'terrace_retaining_abutment',
    }),
    Object.freeze({
      side: 'left',
      kind: 'undercroft_blind_arcade_flank',
      planeCoordM: -7.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'balustrade_cheek_wall',
    }),
    Object.freeze({
      side: 'right',
      kind: 'undercroft_blind_arcade_flank',
      planeCoordM: 7.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'balustrade_cheek_wall',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_lower_lamp_west',
      portId: 'port_lower_lamp_west',
      role: 'lower_landing_lantern',
      at: Object.freeze([-6.75, 2.375, -7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 12.0,
      clearHeightM: 4.0,
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_lower_lamp_east',
      portId: 'port_lower_lamp_east',
      role: 'lower_landing_lantern',
      at: Object.freeze([6.6875, 2.375, -7.375]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 12.0,
      clearHeightM: 4.0,
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_mid_lamp_west',
      portId: 'port_mid_lamp_west',
      role: 'mid_landing_lantern',
      at: Object.freeze([-6.75, 3.5, -1.25]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 12.0,
      clearHeightM: 4.0,
      thresholdY: 2.0,
    }),
    Object.freeze({
      socketId: 'sock_mid_lamp_east',
      portId: 'port_mid_lamp_east',
      role: 'mid_landing_lantern',
      at: Object.freeze([6.6875, 3.5, -1.25]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 12.0,
      clearHeightM: 4.0,
      thresholdY: 2.0,
    }),
    Object.freeze({
      socketId: 'sock_lower_drain_grate_west',
      portId: 'port_lower_drain_grate_west',
      role: 'rainwater_gutter_outlet',
      at: Object.freeze([-6.25, 0.0625, -7.0]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 0.5,
      clearHeightM: 2.5,
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_upper_runoff_in',
      portId: 'port_upper_runoff_in',
      role: 'rainwater_gutter_inlet',
      at: Object.freeze([-6.25, 3.625, 7.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 0.5,
      clearHeightM: 2.5,
      thresholdY: 4.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc09_stair_undercroft',
      minX: -7.0,
      maxX: 7.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 0.625,
      profile: 'stepped_civic_stair_undercroft_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'stair_undercroft_damp_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.75]),
      faces: Object.freeze(['left', 'right', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'stair_cheek_arcade_masonry',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.75, 4.0]),
      faces: Object.freeze(['left', 'right', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'processional_granite_treads',
      coordMode: 'road_sd',
      facadeKitId: 'road_bridge_deck_masonry',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.0, 4.0]),
      faces: Object.freeze(['top']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc09_lower_lamp_w', kind: 'pedestal_lantern', at: Object.freeze([-6.75, 2.375, -7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_mc09_lower_lamp_e', kind: 'pedestal_lantern', at: Object.freeze([6.6875, 2.375, -7.375]), normal: Object.freeze([0, 1, 0]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_mc09_mid_lamp_w', kind: 'pedestal_lantern', at: Object.freeze([-6.75, 3.5, -1.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_mc09_mid_lamp_e', kind: 'pedestal_lantern', at: Object.freeze([6.6875, 3.5, -1.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_mc09_urn_mid_w', kind: 'carved_urn', at: Object.freeze([-6.75, 3.5, -2.625]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.5 }),
    Object.freeze({ id: 'fix_mc09_urn_mid_e', kind: 'carved_urn', at: Object.freeze([6.6875, 3.5, -2.625]), normal: Object.freeze([0, 1, 0]), clearanceM: 3.5 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_lower_lamp_west',
      kind: 'light',
      socket: 'sock_lower_lamp_west',
      at: Object.freeze([-6.75, 2.375, -7.375]),
    }),
    Object.freeze({
      id: 'port_lower_lamp_east',
      kind: 'light',
      socket: 'sock_lower_lamp_east',
      at: Object.freeze([6.6875, 2.375, -7.375]),
    }),
    Object.freeze({
      id: 'port_mid_lamp_west',
      kind: 'light',
      socket: 'sock_mid_lamp_west',
      at: Object.freeze([-6.75, 3.5, -1.25]),
    }),
    Object.freeze({
      id: 'port_mid_lamp_east',
      kind: 'light',
      socket: 'sock_mid_lamp_east',
      at: Object.freeze([6.6875, 3.5, -1.25]),
    }),
    Object.freeze({
      id: 'port_lower_drain_grate_west',
      kind: 'water',
      socket: 'sock_lower_drain_grate_west',
      at: Object.freeze([-6.25, 0.0625, -7.0]),
    }),
    Object.freeze({
      id: 'port_upper_runoff_in',
      kind: 'water',
      socket: 'sock_upper_runoff_in',
      at: Object.freeze([-6.25, 3.625, 7.75]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '仪仗主轴十四米宽大阶梯模块',
  nameEn: 'Grand Processional 14m-Wide Stair Spine Module',
  tierRange: Object.freeze(['Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4']),
  nominalSizeM: Object.freeze([14, 16, 4]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'undercroft_retaining_flanks_scuppers_and_drainage_gutters', baseHex: '#767168', plinthHex: '#4c535b' }),
    ashlar: Object.freeze({ role: 'coursed_granite_stair_treads_balustrades_urns_and_blind_arches', baseHex: '#a29682', trimHex: '#c2b69f' }),
    iron: Object.freeze({ role: 'drain_grates_scupper_bars_and_streetlamp_cages', baseHex: '#2b3036' }),
    brass: Object.freeze({ role: 'landing_lamp_plinth_collars_urn_rims_and_inlays', baseHex: '#c3994c' }),
    emissive_rune: Object.freeze({ role: 'processional_streetlamp_lantern_cores', baseHex: '#ffce6b' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_south_lower_approach', side: 'south', position: Object.freeze({ x: 0, y: 0, z: -8 }), normal: Object.freeze([0, 0, -1]), spanM: 14 }),
    Object.freeze({ id: 'mate_north_upper_landing', side: 'north', position: Object.freeze({ x: 0, y: 4, z: 8 }), normal: Object.freeze([0, 0, 1]), spanM: 14 }),
    Object.freeze({ id: 'mate_west_flank', side: 'west', position: Object.freeze({ x: -7, y: 0, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 16 }),
    Object.freeze({ id: 'mate_east_flank', side: 'east', position: Object.freeze({ x: 7, y: 0, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 16 }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = moduleMeta;

function makePainters() {
  const plinthZYBase = paint('ashlar', PAL.plinthStone, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.08 });
  const mossZYBase = paint('ashlar', PAL.mossPlinth, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.08 });
  const flankZYBase = paint('ashlar', PAL.flankStone, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.08 });

  const plinthXYBase = paint('ashlar', PAL.plinthStone, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.08 });
  const mossXYBase = paint('ashlar', PAL.mossPlinth, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.08 });
  const flankXYBase = paint('ashlar', PAL.flankStone, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.08 });

  const treadBaseXZ = paint('ashlar', PAL.ashlarTread, { plane: 'xz', blockW: 12, blockD: 6, variance: 0.08 });
  const treadWornXZ = paint('ashlar', PAL.ashlarWorn, { plane: 'xz', blockW: 12, blockD: 6, variance: 0.065 });
  const landingXZ = paint('ashlar', PAL.ashlarTread, { plane: 'xz', blockW: 12, blockD: 10, variance: 0.085 });
  const landingWornXZ = paint('ashlar', PAL.ashlarWorn, { plane: 'xz', blockW: 12, blockD: 10, variance: 0.07 });

  const riserXY = paint('ashlar', PAL.ashlarRiser, { plane: 'xy', courseH: 4, blockW: 12, variance: 0.075 });
  const ashlarTrimXY = paint('ashlar', PAL.ashlarTrim, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.07 });
  const ashlarTrimZY = paint('ashlar', PAL.ashlarTrim, { plane: 'zy', courseH: 5, blockD: 12, variance: 0.07 });
  const ashlarKey = paint('ashlar', PAL.ashlarKey, { plane: 'zy', courseH: 5, blockD: 10, mortar: false, variance: 0.05 });
  const ashlarRunnerXZ = paint('ashlar', PAL.ashlarRunner, { plane: 'xz', blockW: 8, blockD: 6, variance: 0.07 });
  const gutterBedXZ = paint('ashlar', PAL.gutterBed, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const weepStainZY = paint('ashlar', 0x414f43, { plane: 'zy', courseH: 5, blockD: 12, mortar: false, variance: 0.06 });

  const ironDark = paint('metal', PAL.ironDark, { variance: 0.07 });
  const brassGold = paint('metal', PAL.brassGold, { variance: 0.07 });

  // Undulating ground-damp/moss weathering on side & rear retaining walls
  const flankZY = (x, y, z) => {
    const wave = Math.round(Math.sin(z * 0.09) * 2.5 + Math.cos(z * 0.18 + x * 0.07) * 1.2);
    const wy = y + wave;
    if (wy < 8) {
      const m = Math.sin(z * 0.21 + y * 0.15) > 0.05 ? 0.55 : 0.2;
      return lerpColorHex(plinthZYBase(x, y, z), mossZYBase(x, y, z), m);
    }
    if (wy < 15) {
      const t = (wy - 8) / 7;
      return lerpColorHex(plinthZYBase(x, y, z), flankZYBase(x, y, z), t * 0.78);
    }
    return flankZYBase(x, y, z);
  };

  const rearXY = (x, y, z) => {
    const wave = Math.round(Math.sin(x * 0.08) * 2.5 + Math.cos(x * 0.17) * 1.2);
    const wy = y + wave;
    if (wy < 9) {
      const m = Math.sin(x * 0.19 + y * 0.15) > 0.05 ? 0.52 : 0.18;
      return lerpColorHex(plinthXYBase(x, y, z), mossXYBase(x, y, z), m);
    }
    if (wy < 16) {
      const t = (wy - 9) / 7;
      return lerpColorHex(plinthXYBase(x, y, z), flankXYBase(x, y, z), t * 0.8);
    }
    return flankXYBase(x, y, z);
  };

  // Subtle central processional foot-wear relief across twin ceremonial lanes (x~72 and x~152)
  const footWearFactor = (x) => {
    const dLeft = Math.abs(x - 72) / 30;
    const dRight = Math.abs(x - 152) / 30;
    const wL = dLeft < 1 ? Math.cos(dLeft * Math.PI * 0.5) ** 2 : 0;
    const wR = dRight < 1 ? Math.cos(dRight * Math.PI * 0.5) ** 2 : 0;
    return Math.max(wL, wR);
  };

  const stairTreadXZ = (x, y, z) => {
    const w = footWearFactor(x);
    const c = treadBaseXZ(x, y, z);
    return w > 0.05 ? lerpColorHex(c, treadWornXZ(x, y, z), w * 0.72) : c;
  };

  const landingPavingXZ = (x, y, z) => {
    const w = footWearFactor(x);
    const c = landingXZ(x, y, z);
    return w > 0.05 ? lerpColorHex(c, landingWornXZ(x, y, z), w * 0.68) : c;
  };

  return {
    plinthZYBase,
    flankZY,
    rearXY,
    stairTreadXZ,
    landingPavingXZ,
    riserXY,
    ashlarTrimXY,
    ashlarTrimZY,
    ashlarKey,
    ashlarRunnerXZ,
    gutterBedXZ,
    weepStainZY,
    ironDark,
    brassGold,
  };
}

/**
 * Compute the exact walkable surface Y voxel index (0..63) for any Z voxel index (0..255).
 * Low approach at z=0..19 -> Flight 1 (z=20..85, 10x3 + 2 = 32 vox) ->
 * Mid landing (z=86..129, 44 vox = 2.75m) -> Flight 2 (z=130..195, 10x3 + 2 = 32 vox) ->
 * Top landing (z=196..255, 60 vox = 3.75m at y=63 => 4.0m).
 */
function walkwaySurfaceY(z) {
  if (z < 20) return 0;
  if (z < 80) {
    const step = Math.floor((z - 20) / 6); // 0..9
    return (step + 1) * 3 - 1; // 2, 5, 8, ..., 29
  }
  if (z < 86) return 31; // Flight 1 transition curb (+2 vox => 2.0m top)
  if (z < 130) return 31; // Mid-level resting landing (2.75m deep)
  if (z < 190) {
    const step = Math.floor((z - 130) / 6); // 0..9
    return 31 + (step + 1) * 3; // 34, 37, 40, ..., 61
  }
  return 63; // Flight 2 transition curb (z=190..195) + top landing (z=196..255 => 4.0m)
}

/**
 * Build a stately bronze/brass civic lantern pedestal seated solidly on a landing newel.
 */
function placeLandingLamp(g, cx, baseY, cz, topY, P) {
  const capY = Math.min(63, topY);
  const plinthTop = Math.min(capY - 14, baseY + 15);
  // Moulded ashlar pedestal with stepped base & cornice collar
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 2, cz + 4, P.ashlarTrimZY, 'ashlar');
  g.box(cx - 3, baseY + 3, cz - 3, cx + 3, plinthTop - 1, cz + 3, P.ashlarTrimXY, 'ashlar');
  g.box(cx - 4, plinthTop, cz - 4, cx + 4, plinthTop + 1, cz + 4, P.brassGold, 'brass');
  // Tapered wrought-iron lamp column with mid-collar ring
  const lanternBot = Math.max(plinthTop + 3, capY - 10);
  g.box(cx - 1, plinthTop + 2, cz - 1, cx + 1, lanternBot, cz + 1, P.ironDark, 'iron');
  if (lanternBot - plinthTop >= 6) {
    const midY = Math.floor((plinthTop + 2 + lanternBot) * 0.5);
    g.box(cx - 2, midY, cz - 2, cx + 2, midY, cz + 2, P.brassGold, 'brass');
  }
  // Brass lantern cradle & two-tone warm glowing emissive_rune core
  g.box(cx - 3, lanternBot, cz - 3, cx + 3, lanternBot, cz + 3, P.brassGold, 'brass');
  const glassTop = Math.min(capY - 3, lanternBot + 5);
  g.box(cx - 1, lanternBot + 1, cz - 1, cx + 1, glassTop, cz + 1, PAL.lampGlow, 'emissive_rune');
  g.box(cx, lanternBot + 2, cz, cx, Math.max(lanternBot + 2, glassTop - 1), cz, PAL.lampCore, 'emissive_rune');
  // Iron corner cage ribs around lantern
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, lanternBot + 1, cz + dz, cx + dx, glassTop, cz + dz, P.ironDark, 'iron');
    }
  }
  // Tiered wrought-iron pyramid hood & cast-brass finial
  const hoodY = Math.max(lanternBot + 2, capY - 2);
  g.box(cx - 3, hoodY, cz - 3, cx + 3, hoodY, cz + 3, P.ironDark, 'iron');
  g.box(cx - 2, Math.min(capY - 1, hoodY + 1), cz - 2, cx + 2, Math.min(capY - 1, hoodY + 1), cz + 2, P.ironDark, 'iron');
  g.box(cx, capY, cz, cx, capY, cz, P.brassGold, 'brass');
}

/**
 * Build a carved ceremonial stone urn with brass rim collar atop an intermediate newel pier.
 */
function placeCarvedUrn(g, cx, baseY, cz, P) {
  if (baseY + 9 > 63) return;
  // Stepped urn foot
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 1, cz + 2, P.ashlarKey, 'ashlar');
  // Narrow urn stem
  g.box(cx - 1, baseY + 2, cz - 1, cx + 1, baseY + 3, cz + 1, P.ashlarTrimZY, 'ashlar');
  // Swelling fluted urn body
  g.box(cx - 3, baseY + 4, cz - 3, cx + 3, baseY + 6, cz + 3, P.ashlarKey, 'ashlar');
  // Brass decorative rim collar & carved finial lid
  g.box(cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 7, cz + 3, P.brassGold, 'brass');
  g.box(cx - 2, baseY + 8, cz - 2, cx + 2, baseY + 8, cz + 2, P.ashlarTrimXY, 'ashlar');
  g.box(cx, baseY + 9, cz, cx, baseY + 9, cz, P.brassGold, 'brass');
}

/**
 * Stamp an inlaid dark-slate & cast-brass ceremonial medallion centered on a stair landing.
 */
function stampLandingMedallion(g, cx, cz, sy, radius, P) {
  for (let dz = -radius; dz <= radius; dz += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m > radius) continue;
      const x = cx + dx;
      const z = cz + dz;
      if (m <= 2) {
        g.set(x, sy, z, P.brassGold, 'brass');
      } else if (m === radius || m === radius - 1) {
        g.set(x, sy, z, P.ashlarRunnerXZ, 'stone');
      } else if (m === Math.floor(radius * 0.55)) {
        g.set(x, sy, z, P.brassGold, 'brass');
      } else {
        g.set(x, sy, z, P.ashlarKey, 'ashlar');
      }
    }
  }
}

/**
 * Stamp a recessed side-wall drainage scupper with iron grate bar & mossy damp streak.
 */
function stampFlankScupper(g, xWall, outDir, cy, cz, P) {
  const xIn = xWall - outDir * 2;
  const xOut = xWall + outDir;
  const xMin = Math.min(xIn, xOut);
  const xMax = Math.max(xIn, xOut);
  // Dressed ashlar scupper frame
  g.box(xMin, cy - 1, cz - 3, xMax, cy + 3, cz + 3, P.ashlarKey, 'ashlar');
  // Empty dry drainage slot
  g.clearBox(Math.min(xIn, xWall), cy, cz - 1, Math.max(xIn, xWall), cy + 2, cz + 1);
  // Projecting drip sill
  g.box(Math.min(xWall, xOut), cy - 1, cz - 2, Math.max(xWall, xOut), cy - 1, cz + 2, P.ashlarKey, 'ashlar');
  // Wrought-iron drain grate bar
  g.box(xWall, cy, cz, xWall, cy + 2, cz, P.ironDark, 'iron');
  // Subtle damp/mossy stain down to plinth base
  for (let y = 0; y < cy - 1; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (g.get(xWall, y, cz + dz) !== 0) {
        g.set(xWall, y, cz + dz, P.weepStainZY, 'stone');
      }
    }
  }
}

function buildStairSpineGrid(P) {
  const g = new VoxelCraftGrid(224, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Structural Undercroft & Stepped Processional Mass (x: 4..219, z: 0..255)
  for (let z = 0; z < 256; z += 1) {
    const sy = walkwaySurfaceY(z);
    const isLanding = z < 20 || (z >= 86 && z < 130) || z >= 196;
    // Solid interior undercroft core (x: 10..213)
    if (sy >= 4) {
      g.box(10, 0, z, 213, sy - 3, z, PAL.flankStone, 'stone');
    }
    // Outer retaining flank walls with orthogonal ZY masonry + undulating damp plinth
    g.box(4, 0, z, 9, sy, z, P.flankZY, 'stone');
    g.box(214, 0, z, 219, sy, z, P.flankZY, 'stone');

    // 12.0m Clear Central Walkway Treads (x: 16..207) with orthogonal XZ granite + central foot-wear relief
    const treadBot = Math.max(0, sy - 2);
    const treadPainter = isLanding ? P.landingPavingXZ : P.stairTreadXZ;
    g.box(16, treadBot, z, 207, sy - 1, z, P.riserXY, 'ashlar');
    g.box(16, sy, z, 207, sy, z, treadPainter, 'ashlar');

    // Processional side runner borders (x: 18..25 and x: 198..205) & central ceremonial spine (x: 105..118)
    g.box(18, sy, z, 25, sy, z, P.ashlarRunnerXZ, 'ashlar');
    g.box(198, sy, z, 205, sy, z, P.ashlarRunnerXZ, 'ashlar');
    g.box(105, sy, z, 107, sy, z, P.ashlarRunnerXZ, 'ashlar');
    g.box(108, sy, z, 115, sy, z, P.ashlarKey, 'ashlar');
    g.box(116, sy, z, 118, sy, z, P.ashlarRunnerXZ, 'ashlar');

    // Crisp dressed-limestone nosing lip along the leading edge of every step & darker riser recess
    const isStepEdge = (z >= 20 && z < 86 && (z - 20) % 6 === 0) ||
      (z >= 130 && z < 196 && (z - 130) % 6 === 0);
    if (isStepEdge) {
      g.box(16, sy, z, 207, sy, z, P.ashlarTrimXY, 'ashlar');
      if (sy >= 2) {
        g.box(16, sy - 2, z, 207, sy - 1, z, P.riserXY, 'ashlar');
      }
    }

    // 2. Continuous Dry Closed-Shell Stepped Rainwater Drainage Gutters
    // 0.50m wide (8 vox: x 8..15 & x 208..215) x 0.375m deep (6 vox below sy)
    // Solid closed bottom & side walls, strictly empty air inside (zero static water voxels!)
    const gutterFloorY = Math.max(1, sy - 6);
    g.box(8, 0, z, 15, gutterFloorY - 1, z, PAL.flankStone, 'stone');
    g.box(8, gutterFloorY, z, 15, gutterFloorY, z, P.gutterBedXZ, 'stone');
    g.box(208, 0, z, 215, gutterFloorY - 1, z, PAL.flankStone, 'stone');
    g.box(208, gutterFloorY, z, 215, gutterFloorY, z, P.gutterBedXZ, 'stone');
    if (sy > gutterFloorY) {
      g.clearBox(8, gutterFloorY + 1, z, 15, sy, z);
      g.clearBox(208, gutterFloorY + 1, z, 215, sy, z);
    }
    // Inner dressed-ashlar curb lip separating gutter from walkway
    g.box(16, Math.max(0, gutterFloorY), z, 17, sy, z, P.ashlarTrimZY, 'ashlar');
    g.box(206, Math.max(0, gutterFloorY), z, 207, sy, z, P.ashlarTrimZY, 'ashlar');
  }

  // Ceremonial inlaid slate-and-brass medallions on mid landing (z=108) and top landing (z=226)
  stampLandingMedallion(g, 112, 108, 31, 14, P);
  stampLandingMedallion(g, 112, 226, 63, 18, P);

  // Articulated rear vertical retaining wall at z = 250..255 (north seam) with blind relieving bays
  g.box(4, 0, 250, 219, 63, 255, P.rearXY, 'stone');
  g.box(16, 61, 250, 207, 63, 255, P.landingPavingXZ, 'ashlar');
  // Dressed rear plinth bevel & upper cornice coping
  g.box(4, 0, 252, 219, 8, 255, P.rearXY, 'stone');
  g.box(4, 9, 252, 219, 10, 255, P.ashlarTrimXY, 'ashlar');
  g.box(16, 58, 252, 207, 60, 255, P.ashlarTrimXY, 'ashlar');
  // Shallow blind relieving arches & pilasters across rear retaining face (4.0m rhythm)
  const rearFrame = wallFrame(g, 'front', 251);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearFrame(u0, v0, d0, u1, v1, d1, color, key);
  for (const rcx of [48, 112, 176]) {
    const rr = 18;
    const rSpring = 30;
    for (let dx = -rr; dx <= rr; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, rr * rr - dx * dx)));
      g.clearBox(rcx + dx, 11, 252, rcx + dx, rSpring + h, 255);
      g.box(rcx + dx, 11, 251, rcx + dx, rSpring + h, 251, P.rearXY, 'stone');
    }
    archRing(stampRear, {
      center: rcx,
      spring: rSpring,
      radius: rr,
      thickness: 4,
      depth: 2,
      stone: P.ashlarTrimXY,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
  }
  for (const rpx of [18, 80, 144, 205]) {
    g.box(rpx - 3, 11, 252, rpx + 3, 57, 255, P.ashlarTrimXY, 'ashlar');
  }

  // Keep dry gutter channels open to z=255 for modular upper_runoff_in coupling
  g.clearBox(8, 58, 250, 15, 63, 255);
  g.clearBox(208, 58, 250, 215, 63, 255);
  g.box(8, 57, 250, 15, 57, 255, P.gutterBedXZ, 'stone');
  g.box(208, 57, 250, 215, 57, 255, P.gutterBedXZ, 'stone');

  // Wrought-iron gutter drain grates at landing transitions (z = 16, 88, 126, 198, 248)
  for (const gz of [16, 88, 126, 198, 248]) {
    const sy = walkwaySurfaceY(gz);
    const grateY = Math.max(1, sy);
    for (let dz = -2; dz <= 2; dz += 2) {
      g.box(8, grateY, gz + dz, 15, grateY, gz + dz, P.ironDark, 'iron');
      g.box(208, grateY, gz + dz, 215, grateY, gz + dz, P.ironDark, 'iron');
    }
  }

  // 3. Stepped Balustrade Cheek Walls with Turned Balusters & Continuous Handrails (x: 0..7, 216..223)
  // Every handrail step overlaps cleanly with previous rail segment -> zero floating handrails or Z-fighting.
  for (let z = 0; z < 256; z += 1) {
    const sy = walkwaySurfaceY(z);
    const railTop = Math.min(63, sy + 16);
    const plinthTop = Math.min(railTop, sy + 4);
    const prevRailTop = z > 0 ? Math.min(63, walkwaySurfaceY(z - 1) + 16) : railTop;
    const railBot = Math.min(railTop - 2, prevRailTop - 2);

    // Outer retaining curb wall up to plinthTop
    g.box(1, Math.max(0, sy - 6), z, 7, plinthTop, z, P.ashlarTrimZY, 'ashlar');
    g.box(216, Math.max(0, sy - 6), z, 222, plinthTop, z, P.ashlarTrimZY, 'ashlar');
    // Moulded lower rail plinth cap
    g.box(0, plinthTop, z, 7, plinthTop, z, P.ashlarKey, 'ashlar');
    g.box(216, plinthTop, z, 223, plinthTop, z, P.ashlarKey, 'ashlar');

    if (railTop - plinthTop >= 6) {
      // Continuous stepped ashlar handrail coping (overlapping step transitions cleanly)
      g.box(0, railBot, z, 7, railTop, z, P.ashlarTrimZY, 'ashlar');
      g.box(216, railBot, z, 223, railTop, z, P.ashlarTrimZY, 'ashlar');
      g.box(1, railTop, z, 6, railTop, z, P.ashlarKey, 'ashlar');
      g.box(217, railTop, z, 222, railTop, z, P.ashlarKey, 'ashlar');

      // Turned vase-profile stone balusters every 8 voxels in Z (seated solidly into plinth & rail)
      const mod = z % 8;
      if (mod >= 2 && mod <= 4) {
        const midBalY = Math.floor((plinthTop + railBot) * 0.5);
        g.box(2, plinthTop + 1, z, 5, railBot, z, P.ashlarTrimZY, 'ashlar');
        g.box(218, plinthTop + 1, z, 221, railBot, z, P.ashlarTrimZY, 'ashlar');
        if (mod === 3 && railBot - plinthTop >= 5) {
          g.box(1, midBalY - 1, z, 6, midBalY + 1, z, P.ashlarKey, 'ashlar');
          g.box(217, midBalY - 1, z, 222, midBalY + 1, z, P.ashlarKey, 'ashlar');
        }
      }
    } else {
      // Solid low coping parapet along top landing flush at y=63 (4.0m)
      g.box(0, Math.max(0, sy - 2), z, 7, 63, z, P.ashlarTrimZY, 'ashlar');
      g.box(216, Math.max(0, sy - 2), z, 223, 63, z, P.ashlarTrimZY, 'ashlar');
      g.box(1, 63, z, 6, 63, z, P.ashlarKey, 'ashlar');
      g.box(217, 63, z, 222, 63, z, P.ashlarKey, 'ashlar');
    }
  }

  // Solid stepped stone newel piers at flight transitions
  for (const nz of [4, 86, 129, 196, 251]) {
    const sy = walkwaySurfaceY(nz);
    const top = Math.min(63, sy + 18);
    const z0 = Math.max(0, nz - 4);
    const z1 = Math.min(255, nz + 4);
    g.box(0, Math.max(0, sy - 6), z0, 7, top - 1, z1, P.ashlarTrimZY, 'ashlar');
    g.box(216, Math.max(0, sy - 6), z0, 223, top - 1, z1, P.ashlarTrimZY, 'ashlar');
    g.box(0, top, z0, 7, top, z1, P.ashlarKey, 'ashlar');
    g.box(216, top, z0, 223, top, z1, P.ashlarKey, 'ashlar');
  }

  // 4. Decorative Bronze/Brass Streetlamp Pedestals & Carved Ceremonial Urns
  // Lower approach twin lamps (z=10, rising to y=48)
  placeLandingLamp(g, 4, 1, 10, 48, P);
  placeLandingLamp(g, 219, 1, 10, 48, P);
  // Mid-level landing entry carved stone ceremonial urns on newels (z=86, baseY=50 -> peak y=59 <= 63)
  placeCarvedUrn(g, 4, 50, 86, P);
  placeCarvedUrn(g, 219, 50, 86, P);
  // Mid-level resting landing twin tall lamps (z=108, rising to exact y=63 => 4.0m)
  placeLandingLamp(g, 4, 32, 108, 63, P);
  placeLandingLamp(g, 219, 32, 108, 63, P);
  // Mid-level upper exit carved stone urns on newels (z=129, baseY=50 -> peak y=59 <= 63)
  placeCarvedUrn(g, 4, 50, 129, P);
  placeCarvedUrn(g, 219, 50, 129, P);
  // Top landing recessed brass-framed curb beacons (z=226 & z=250, flush at y=63)
  for (const bz of [210, 240]) {
    for (const cx of [3, 220]) {
      g.box(cx - 2, 58, bz - 3, cx + 2, 62, bz + 3, P.brassGold, 'brass');
      g.box(cx - 1, 60, bz - 2, cx + 1, 63, bz + 2, PAL.lampGlow, 'emissive_rune');
      g.box(cx - 2, 63, bz - 3, cx + 2, 63, bz - 3, P.ironDark, 'iron');
      g.box(cx - 2, 63, bz + 3, cx + 2, 63, bz + 3, P.ironDark, 'iron');
    }
  }

  // 5. Undercroft Side Flank ArchitecturalRelief: Deep Blind Arch Niches, Scuppers & Stepped Piers
  const leftRaw = wallFrame(g, 'left', 4);
  const rightRaw = wallFrame(g, 'right', 219);
  const stampLeft = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => leftRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRight = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rightRaw(u0, v0, d0, u1, v1, d1, color, key);

  const blindArches = [
    { center: 108, spring: 10, radius: 11, thickness: 3, depth: 3 },
    { center: 168, spring: 14, radius: 15, thickness: 4, depth: 3 },
    { center: 224, spring: 18, radius: 19, thickness: 5, depth: 3 },
  ];

  for (const ba of blindArches) {
    // Carve 4-voxel deep shadowed arch niche into stair vault flank
    const r2 = ba.radius * ba.radius;
    for (let z = ba.center - ba.radius; z <= ba.center + ba.radius; z += 1) {
      const dz = z - ba.center;
      const topY = ba.spring + Math.floor(Math.sqrt(Math.max(0, r2 - dz * dz)));
      g.clearBox(4, 2, z, 7, topY, z);
      g.clearBox(216, 2, z, 219, topY, z);
      // Dark shadowed inner backing wall & dressed stone sill inside niche
      g.box(8, 2, z, 8, topY, z, P.plinthZYBase, 'stone');
      g.box(215, 2, z, 215, topY, z, P.plinthZYBase, 'stone');
      g.box(4, 1, z, 7, 2, z, P.ashlarTrimZY, 'ashlar');
      g.box(216, 1, z, 219, 2, z, P.ashlarTrimZY, 'ashlar');
    }

    archRing(stampLeft, {
      center: ba.center,
      spring: ba.spring,
      radius: ba.radius,
      thickness: ba.thickness,
      depth: ba.depth,
      stone: P.ashlarTrimZY,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
    archRing(stampRight, {
      center: ba.center,
      spring: ba.spring,
      radius: ba.radius,
      thickness: ba.thickness,
      depth: ba.depth,
      stone: P.ashlarTrimZY,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
    // Proud carved keystone block crowning each side-wall arch niche
    const keyY = ba.spring + ba.radius;
    g.box(1, keyY, ba.center - 2, 4, keyY + ba.thickness + 1, ba.center + 2, P.ashlarKey, 'ashlar');
    g.box(219, keyY, ba.center - 2, 222, keyY + ba.thickness + 1, ba.center + 2, P.ashlarKey, 'ashlar');

    // Carved drainage scupper centered at base of each arched niche
    stampFlankScupper(g, 8, -1, 4, ba.center, P);
    stampFlankScupper(g, 215, 1, 4, ba.center, P);
  }

  // Stepped undercroft pilasters separating the blind arches
  const flankPiers = [
    { center: 88, spring: 26 },
    { center: 136, spring: 30 },
    { center: 194, spring: 46 },
    { center: 250, spring: 54 },
  ];
  for (const fp of flankPiers) {
    steppedPier(stampLeft, {
      center: fp.center,
      base: 0,
      spring: fp.spring,
      half: 2,
      stone: P.flankZY,
      trim: P.ashlarKey,
    });
    steppedPier(stampRight, {
      center: fp.center,
      base: 0,
      spring: fp.spring,
      half: 2,
      stone: P.flankZY,
      trim: P.ashlarKey,
    });
  }

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();
  const grid = buildStairSpineGrid(P);
  options.inspectGrid?.(grid, 'processional_stair_spine');
  const mainHandle = buildCraftAssetHandle(`${entryId}_main`, grid, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });

  const localOffset = { x: 0, y: 0, z: 0 };
  const parts = [
    {
      name: 'processional_stair_spine',
      localOffset,
      isKinetic: false,
      bounds: mainHandle.bounds,
      stats: mainHandle.stats,
      handle: mainHandle,
    },
  ];

  const children = [
    {
      name: 'processional_stair_spine',
      position: localOffset,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      buffers: mainHandle.object3D.buffers || mainHandle.buffers,
      children: mainHandle.object3D.children || [],
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds: mainHandle.bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
      frontageSpec,
    },
    dispose() {
      mainHandle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: mainHandle.bounds,
    stats: mainHandle.stats,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,4,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.6,"hz":6.4,"floorY":0,"ceiling":3.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    // Rotate stair spine 180 deg around Y so ascending steps face +Z (FRONT)
    const rotObj = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node.buffers)) {
        for (const b of node.buffers) {
          if (b?.positions) {
            for (let i = 0; i < b.positions.length; i += 3) {
              b.positions[i] = -b.positions[i];
              b.positions[i + 2] = -b.positions[i + 2];
            }
          }
          if (b?.normals) {
            for (let i = 0; i < b.normals.length; i += 3) {
              b.normals[i] = -b.normals[i];
              b.normals[i + 2] = -b.normals[i + 2];
            }
          }
        }
      }
      if (Array.isArray(node.children)) node.children.forEach(rotObj);
    };
    rotObj(handle.object3D);
    if (Array.isArray(handle.buffers)) rotObj({ buffers: handle.buffers });
  }
  return handle;
}
