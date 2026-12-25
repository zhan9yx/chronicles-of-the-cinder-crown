/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc02_module.js
 * MC-02: Outer Harbor Breakwater Seawall Segment (Tier 0, Zone A).
 *
 * Nominal envelope: 16m (W) x 6m (D) x 12m (H) -> exact 256 x 192 x 96 voxels at 0.0625m.
 * Bottom-center origin: x in [-8, +8], y in [0, 12], z in [-3, +3].
 * Pure fortified masonry breakwater structure: zero water voxels, zero kinetic parts.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc02_outer_harbor_seawall_segment';
export const kitId = 'MC-02';

const VS = 0.0625;
const DIM_X = 256; // 16.0m (4 structural bays of 4.0m = 64 voxels each)
const DIM_Y = 192; // 12.0m
const DIM_Z = 96;  // 6.0m

const NAME_ZH = '外港防波石墙段';
const NAME_EN = 'Outer Harbor Breakwater Seawall Segment';

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  dryHydraulic: false,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_signal_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 9.0, z: -1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 11.4375, z: -2.0625 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 9.0, z: -0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_signal_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 9.0, z: -1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 11.4375, z: -2.0625 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 9.0, z: -0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_center',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_rampart_stair_access',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.5, y: 9.0, z: 1.5 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 5.625, y: 9.0, z: 1.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 9.0, z: 1.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 6.0,
  storeyHeightsM: Object.freeze([9.0, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 4.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'left',
      kind: 'breakwater_curtain_seam',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'seawall_buttress_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'breakwater_curtain_seam',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.0,
      flushFace: true,
      cornerType: 'seawall_buttress_join',
    }),
    Object.freeze({
      side: 'front',
      kind: 'harbor_quay_apron',
      planeCoordM: 3.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'quay_arcade_elevation',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'seaward_breakwater_cutwater',
      planeCoordM: -3.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'battered_cutwater_prow',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_rampart_stair_access',
      portId: 'mc02_rampart_stair_access',
      role: 'rampart_patrol_stair',
      at: Object.freeze([5.625, 9.0, 1.5]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 1.125,
      clearHeightM: 2.6,
      thresholdY: 9.0,
    }),
    Object.freeze({
      socketId: 'sock_harbor_mooring_west',
      portId: 'mc02_harbor_mooring_west',
      role: 'harbor_mooring_ring',
      at: Object.freeze([-6.0, 1.5, 2.9375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 0.75,
      clearHeightM: 2.5,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_harbor_mooring_center',
      portId: 'mc02_harbor_mooring_center',
      role: 'harbor_mooring_ring',
      at: Object.freeze([0.0, 1.5, 2.9375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 0.75,
      clearHeightM: 2.5,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_harbor_mooring_east',
      portId: 'mc02_harbor_mooring_east',
      role: 'harbor_mooring_ring',
      at: Object.freeze([6.0, 1.5, 2.9375]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 0.75,
      clearHeightM: 2.5,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_west_signal_brazier',
      portId: 'mc02_west_signal_brazier',
      role: 'harbor_beacon_brazier',
      at: Object.freeze([-7.125, 11.4375, -2.0625]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 9.0,
    }),
    Object.freeze({
      socketId: 'sock_east_signal_brazier',
      portId: 'mc02_east_signal_brazier',
      role: 'harbor_beacon_brazier',
      at: Object.freeze([7.125, 11.4375, -2.0625]),
      normal: Object.freeze([0, 1, 0]),
      clearWidthM: 1.0,
      clearHeightM: 2.5,
      thresholdY: 9.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc02_breakwater_sockle',
      minX: -8.0,
      maxX: 8.0,
      minZ: -3.0,
      maxZ: 3.0,
      baseY: 0.0,
      topY: 3.25,
      profile: 'battered_cyclopean_tidal_sockle',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tidal_basalt_algae_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 3.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'harbor_basalt_curtain_wall',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_harbor_basalt_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([3.25, 9.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'rampart_granite_quay_walk',
      coordMode: 'road_sd',
      facadeKitId: 'road_bridge_deck_masonry',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([9.0, 9.0625]),
      faces: Object.freeze(['top']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'crenellated_granite_battlement',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([9.0, 12.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_mc02_beacon_west', kind: 'beacon_brazier', at: Object.freeze([-7.125, 11.4375, -2.0625]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.4375 }),
    Object.freeze({ id: 'fix_mc02_beacon_east', kind: 'beacon_brazier', at: Object.freeze([7.125, 11.4375, -2.0625]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.4375 }),
    Object.freeze({ id: 'fix_mc02_alcove_lamp_0', kind: 'wall_lantern', at: Object.freeze([-6.0, 4.75, 1.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.75 }),
    Object.freeze({ id: 'fix_mc02_alcove_lamp_1', kind: 'wall_lantern', at: Object.freeze([-2.0, 4.75, 1.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.75 }),
    Object.freeze({ id: 'fix_mc02_alcove_lamp_2', kind: 'wall_lantern', at: Object.freeze([2.0, 4.75, 1.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.75 }),
    Object.freeze({ id: 'fix_mc02_bollard_west', kind: 'quay_bollard', at: Object.freeze([-6.0, 9.5, 1.875]), normal: Object.freeze([0, 1, 0]), clearanceM: 9.5 }),
    Object.freeze({ id: 'fix_mc02_bollard_center', kind: 'quay_bollard', at: Object.freeze([-2.0, 9.5, 1.875]), normal: Object.freeze([0, 1, 0]), clearanceM: 9.5 }),
    Object.freeze({ id: 'fix_mc02_bollard_east', kind: 'quay_bollard', at: Object.freeze([2.0, 9.5, 1.875]), normal: Object.freeze([0, 1, 0]), clearanceM: 9.5 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc02_west_signal_brazier',
      kind: 'light',
      socket: 'sock_west_signal_brazier',
      at: Object.freeze([-7.125, 11.4375, -2.0625]),
    }),
    Object.freeze({
      id: 'mc02_east_signal_brazier',
      kind: 'light',
      socket: 'sock_east_signal_brazier',
      at: Object.freeze([7.125, 11.4375, -2.0625]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_west',
      kind: 'control',
      socket: 'sock_harbor_mooring_west',
      at: Object.freeze([-6.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_center',
      kind: 'control',
      socket: 'sock_harbor_mooring_center',
      at: Object.freeze([0.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_east',
      kind: 'control',
      socket: 'sock_harbor_mooring_east',
      at: Object.freeze([6.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_rampart_stair_access',
      kind: 'door',
      socket: 'sock_rampart_stair_access',
      at: Object.freeze([5.625, 9.0, 1.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 0']),
  nominalSizeM: Object.freeze([16, 6, 12]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: false,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({
      key: 'stone',
      role: 'battered_cyclopean_tidal_basalt_breakwater_masonry',
      paletteHex: Object.freeze([0x323b44, 0x3f5745, 0x5c6672, 0x6f7985]),
    }),
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'dressed_granite_archivolts_coping_quoins_and_quay_walkway',
      paletteHex: Object.freeze([0x848d96, 0x9aa3ac, 0xaab2ba]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'weathered_oak_fender_beams_and_alcove_lintels',
      paletteHex: Object.freeze([0x664b36]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_mooring_rings_bollards_scupper_grates_and_brazier_cradles',
      paletteHex: Object.freeze([0x2b3036]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'harbor_beacon_brazier_bowls_bollard_caps_and_mooring_bosses',
      paletteHex: Object.freeze([0xc49a4c]),
    }),
    emissive_rune: Object.freeze({
      key: 'emissive_rune',
      role: 'harbor_beacon_brazier_embers_and_alcove_lantern_cores',
      paletteHex: Object.freeze([0xffa83c, 0xffd578]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_west_seam',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      spanM: Object.freeze([6.0, 12.0]),
    }),
    Object.freeze({
      id: 'mate_east_seam',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      spanM: Object.freeze([6.0, 12.0]),
    }),
    Object.freeze({
      id: 'mate_rampart_walkway_west',
      axis: '-x',
      at: Object.freeze([-8.0, 9.0, 0.25]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 3.875,
    }),
    Object.freeze({
      id: 'mate_rampart_walkway_east',
      axis: '+x',
      at: Object.freeze([8.0, 9.0, 0.25]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 3.875,
    }),
    Object.freeze({
      id: 'mate_harbor_quay_apron',
      axis: '+z',
      at: Object.freeze([0.0, 0.0, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      widthM: 16.0,
    }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = moduleMeta;

function bindFrameMaterial(frameStamp, defaultMatKey) {
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMatKey) => {
    frameStamp(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function makeTidalBasaltSampler(plane = 'xy') {
  const optsCyclopean = { plane, courseH: 8, blockW: 20, blockD: 16, variance: 0.09 };
  const optsWall = { plane, courseH: 6, blockW: 15, blockD: 14, variance: 0.085 };

  const wetBasalt = paint('ashlar', 0x333c46, optsCyclopean);
  const kelpAlgae = paint('ashlar', 0x3c5844, optsCyclopean);
  const saltBarnacle = paint('ashlar', 0x8e968f, { plane, courseH: 4, blockW: 8, blockD: 8, mortar: false, variance: 0.07 });
  const dampBasalt = paint('ashlar', 0x4b5859, optsWall);
  const midBasalt = paint('ashlar', 0x5c6672, optsWall);
  const upperBasalt = paint('ashlar', 0x6f7985, optsWall);

  return (x, y, z) => {
    const waveOffset = Math.round(
      Math.sin(x * 0.07 + z * 0.03) * 3.5 + Math.cos((x - z) * 0.13) * 2.0
    );
    const tideY = y + waveOffset;
    const seawardBias = z < 36 ? 0.72 : 0.48;

    if (tideY < 14) {
      const kelpPatch = Math.sin(x * 0.21 + y * 0.18 + z * 0.15) * Math.cos(x * 0.09 - z * 0.17);
      const baseWet = wetBasalt(x, y, z);
      return kelpPatch > 0.18
        ? lerpColorHex(baseWet, kelpAlgae(x, y, z), seawardBias * 0.85)
        : baseWet;
    }
    if (tideY < 24) {
      const t = (tideY - 14) / 10;
      const barnacleWave = Math.sin(x * 0.37 + z * 0.29) * Math.cos(y * 0.55 + x * 0.11);
      const mossMix = lerpColorHex(wetBasalt(x, y, z), kelpAlgae(x, y, z), seawardBias * (1 - t * 0.45));
      if (tideY >= 15 && tideY <= 21 && barnacleWave > 0.42) {
        return lerpColorHex(mossMix, saltBarnacle(x, y, z), 0.58);
      }
      return lerpColorHex(mossMix, dampBasalt(x, y, z), t * 0.6);
    }
    if (tideY < 42) {
      const t = (tideY - 24) / 18;
      return lerpColorHex(dampBasalt(x, y, z), midBasalt(x, y, z), t * 0.82);
    }
    if (y < 104) {
      const t = (y - 42) / 62;
      return lerpColorHex(midBasalt(x, y, z), upperBasalt(x, y, z), t * 0.65);
    }
    return upperBasalt(x, y, z);
  };
}

function makeWeepStainSampler(plane = 'xy') {
  const darkMoss = paint('ashlar', 0x3b4d3f, { plane, courseH: 6, blockW: 15, blockD: 14, variance: 0.07 });
  const dampSlate = paint('ashlar', 0x454f57, { plane, courseH: 6, blockW: 15, blockD: 14, variance: 0.07 });
  return (x, y, z) => {
    const m = Math.sin(x * 0.25 + y * 0.14);
    return m > -0.1 ? darkMoss(x, y, z) : dampSlate(x, y, z);
  };
}

function stampCutwaterProw(g, centerX, baseY, topY, baseZ, wallZ, basaltXY, basaltZY, graniteXY) {
  const height = topY - baseY;
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / Math.max(1, height);
    const prowZ = Math.round(baseZ + t * (wallZ - baseZ - 4));
    const maxHalfW = Math.max(2, Math.round(9 - t * 3));
    const isStepCap = y === 50 || y === 51 || y >= topY - 2;
    for (let z = prowZ; z <= wallZ; z += 1) {
      const depthFromTip = z - prowZ;
      const halfW = Math.min(maxHalfW, 1 + Math.floor(depthFromTip * 0.85));
      const x0 = Math.max(0, centerX - halfW);
      const x1 = Math.min(DIM_X - 1, centerX + halfW);
      const fn = isStepCap ? graniteXY : (depthFromTip <= 2 ? basaltXY : basaltZY);
      g.box(x0, y, z, x1, y, z, fn, isStepCap ? 'ashlar' : 'stone');
    }
  }
}

function stampWeepScupper(g, cx, cy, zWall, outDir, graniteFn, ironFn, stainFn, streakDrop = 16) {
  // Carved dressed granite scupper surround & projecting drip sill
  const zIn = Math.max(0, Math.min(DIM_Z - 1, zWall - outDir * 3));
  const zOut = Math.max(0, Math.min(DIM_Z - 1, zWall + outDir * 2));
  const zMin = Math.min(zIn, zOut);
  const zMax = Math.max(zIn, zOut);
  g.box(cx - 3, cy - 2, zMin, cx + 3, cy + 3, zMax, graniteFn, 'ashlar');
  // Recessed dark scupper drainage throat (empty dry opening)
  const throatZ0 = Math.min(zIn, zWall + outDir);
  const throatZ1 = Math.max(zIn, zWall + outDir);
  g.clearBox(cx - 1, cy, throatZ0, cx + 1, cy + 2, throatZ1);
  // Projecting stone drip-lip sill under scupper throat
  const lipZ = Math.max(0, Math.min(DIM_Z - 1, zWall + outDir * 2));
  g.box(cx - 2, cy - 1, Math.min(zWall, lipZ), cx + 2, cy - 1, Math.max(zWall, lipZ), graniteFn, 'ashlar');
  // Wrought-iron security grate bar across scupper throat
  g.box(cx, cy, zWall, cx, cy + 2, zWall, ironFn, 'iron');
  // Mossy damp weathering streak descending down wall face beneath scupper
  for (let dy = 2; dy <= streakDrop; dy += 1) {
    const wy = cy - dy;
    if (wy < 1) break;
    const spread = dy < 6 ? 1 : (dy < 12 ? 2 : 1);
    for (let dx = -spread; dx <= spread; dx += 1) {
      if (dy > 11 && Math.abs(dx) === spread && ((dy + dx) & 1) === 0) continue;
      if (g.get(cx + dx, wy, zWall) !== 0) {
        g.set(cx + dx, wy, zWall, stainFn, 'stone');
      }
    }
  }
}

function stampMooringRing(g, cx, cy, zWall, graniteFn, keystoneFn, ironFn, brassFn, stainFn) {
  // Recessed mooring niche carved into the harbor quay plinth face (zWall = 94, flush to 95)
  const zBack = Math.max(0, zWall - 2);
  const zOut = Math.min(DIM_Z - 1, zWall + 1);
  g.box(cx - 5, cy - 6, zBack - 1, cx + 5, cy + 5, zWall, graniteFn, 'ashlar');
  g.clearBox(cx - 3, cy - 4, zBack + 1, cx + 3, cy + 3, zOut);
  // Bright dressed granite lintel & sill framing the mooring recess
  g.box(cx - 5, cy + 4, zBack, cx + 5, cy + 5, zOut, keystoneFn, 'ashlar');
  g.box(cx - 5, cy - 6, zBack, cx + 5, cy - 5, zOut, keystoneFn, 'ashlar');
  // Wrought-iron anchor plate and cast-brass mooring boss inside recess
  g.box(cx - 2, cy - 1, zBack + 1, cx + 2, cy + 2, zWall - 1, ironFn, 'iron');
  g.box(cx - 1, cy, zWall, cx + 1, cy + 1, zOut, brassFn, 'brass');
  // Heavy hanging wrought-iron mooring ring loop (2-vox thick silhouette proud at zWall..zOut)
  const ringPts = [
    [cx, cy, zWall],
    [cx - 3, cy - 2, zWall],
    [cx - 3, cy - 6, zWall],
    [cx, cy - 8, zWall],
    [cx + 3, cy - 6, zWall],
    [cx + 3, cy - 2, zWall],
    [cx, cy, zWall],
  ];
  strand(g, ringPts, ironFn, 0, 'iron');
  for (let dy = -6; dy <= -2; dy += 1) {
    g.set(cx - 3, cy + dy, zOut, ironFn, 'iron');
    g.set(cx + 3, cy + dy, zOut, ironFn, 'iron');
  }
  g.box(cx - 1, cy - 8, zWall, cx + 1, cy - 7, zOut, ironFn, 'iron');
  // Subtle rust/damp streak below mooring sill
  for (let dy = 7; dy <= 12; dy += 1) {
    if (cy - dy >= 1 && g.get(cx, cy - dy, zWall) !== 0) {
      g.set(cx, cy - dy, zWall, stainFn, 'stone');
    }
  }
}

function stampQuayBollard(g, cx, baseY, cz, graniteFn, ironFn, brassFn) {
  // Dressed granite collar pad
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 1, cz + 4, graniteFn, 'ashlar');
  // Flared cast-iron mooring bollard shaft
  g.box(cx - 2, baseY + 2, cz - 2, cx + 2, baseY + 8, cz + 2, ironFn, 'iron');
  // Twin iron hawser tie horns
  g.box(cx - 4, baseY + 6, cz - 1, cx + 4, baseY + 7, cz + 1, ironFn, 'iron');
  // Flared mushroom cap & weathered brass top ring
  g.box(cx - 3, baseY + 8, cz - 3, cx + 3, baseY + 9, cz + 3, ironFn, 'iron');
  g.box(cx - 2, baseY + 10, cz - 2, cx + 2, baseY + 10, cz + 2, brassFn, 'brass');
}

function stampAlcoveLantern(g, cx, cy, zWall, ironFn, brassFn) {
  // Wall bracket arm projecting into harbor alcove
  g.box(cx - 1, cy + 3, zWall, cx + 1, cy + 4, zWall + 5, ironFn, 'iron');
  g.box(cx, cy + 1, zWall, cx, cy + 3, zWall + 2, ironFn, 'iron');
  // Lantern cage with brass collar & warm emissive glow
  g.box(cx - 2, cy - 3, zWall + 3, cx + 2, cy - 3, zWall + 7, brassFn, 'brass');
  g.box(cx - 2, cy + 2, zWall + 3, cx + 2, cy + 2, zWall + 7, ironFn, 'iron');
  g.box(cx - 1, cy - 2, zWall + 4, cx + 1, cy + 1, zWall + 6, 0xffbe55, 'emissive_rune');
  g.set(cx, cy - 1, zWall + 5, 0xffe494, 'emissive_rune');
  for (const dx of [-2, 2]) {
    for (const dz of [3, 7]) {
      g.box(cx + dx, cy - 2, zWall + dz, cx + dx, cy + 1, zWall + dz, ironFn, 'iron');
    }
  }
}

function stampSignalBrazier(g, cx, baseY, cz, graniteFn, keystoneFn, ironFn, brassFn) {
  // Stepped beveled octagonal-feel granite pedestal atop corner pier
  g.box(cx - 7, baseY, cz - 7, cx + 7, baseY + 3, cz + 7, graniteFn, 'ashlar');
  g.clearBox(cx - 7, baseY + 2, cz - 7, cx - 7, baseY + 3, cz - 7);
  g.clearBox(cx + 7, baseY + 2, cz - 7, cx + 7, baseY + 3, cz - 7);
  g.clearBox(cx - 7, baseY + 2, cz + 7, cx - 7, baseY + 3, cz + 7);
  g.clearBox(cx + 7, baseY + 2, cz + 7, cx + 7, baseY + 3, cz + 7);
  g.box(cx - 6, baseY + 4, cz - 6, cx + 6, baseY + 7, cz + 6, keystoneFn, 'ashlar');

  // Four wrought-iron cradle legs rising from pedestal
  const legY0 = baseY + 8;
  const legY1 = baseY + 14;
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      strand(
        g,
        [
          [cx + sx, legY0, cz + sz],
          [cx + Math.round(sx * 0.75), legY0 + 3, cz + Math.round(sz * 0.75)],
          [cx + sx, legY1, cz + sz],
        ],
        ironFn,
        0,
        'iron'
      );
      g.box(
        cx + sx - 1,
        legY0,
        cz + sz - 1,
        cx + sx,
        legY0 + 1,
        cz + sz,
        ironFn,
        'iron'
      );
    }
  }

  // Central iron tie ring with brass boss
  g.box(cx - 3, legY0 + 2, cz - 3, cx + 3, legY0 + 3, cz + 3, ironFn, 'iron');
  g.box(cx - 1, legY0 + 2, cz - 4, cx + 1, legY0 + 3, cz + 4, brassFn, 'brass');

  // Brass bowl & flared collar (baseY + 14 .. baseY + 21)
  const bowlY = baseY + 14;
  g.box(cx - 4, bowlY, cz - 4, cx + 4, bowlY + 1, cz + 4, ironFn, 'iron');
  g.box(cx - 5, bowlY + 2, cz - 5, cx + 5, bowlY + 4, cz + 5, brassFn, 'brass');
  g.box(cx - 6, bowlY + 5, cz - 6, cx + 6, bowlY + 6, cz + 6, brassFn, 'brass');

  // Hollow interior of fire bowl
  g.clearBox(cx - 4, bowlY + 3, cz - 4, cx + 4, bowlY + 7, cz + 4);

  // Corner iron fire-basket bars and brass corner finials peaking at baseY + 25 (<= 191)
  for (const sx of [-6, 6]) {
    for (const sz of [-6, 6]) {
      g.box(cx + sx, bowlY + 5, cz + sz, cx + sx, bowlY + 9, cz + sz, ironFn, 'iron');
      g.set(cx + sx, bowlY + 10, cz + sz, brassFn, 'brass');
    }
  }
  // Upper wrought-iron grate rim
  g.box(cx - 6, bowlY + 8, cz - 6, cx + 6, bowlY + 8, cz - 6, ironFn, 'iron');
  g.box(cx - 6, bowlY + 8, cz + 6, cx + 6, bowlY + 8, cz + 6, ironFn, 'iron');
  g.box(cx - 6, bowlY + 8, cz - 6, cx - 6, bowlY + 8, cz + 6, ironFn, 'iron');
  g.box(cx + 6, bowlY + 8, cz - 6, cx + 6, bowlY + 8, cz + 6, ironFn, 'iron');

  // Glowing harbor beacon ember bed & flame core (emissive_rune)
  const emberDark = 0xd96b1f;
  const emberMid = 0xffa83c;
  const emberBright = 0xffdf82;
  g.box(cx - 4, bowlY + 3, cz - 4, cx + 4, bowlY + 5, cz + 4, emberDark, 'emissive_rune');
  g.box(cx - 3, bowlY + 6, cz - 3, cx + 3, bowlY + 7, cz + 3, emberMid, 'emissive_rune');
  g.box(cx - 2, bowlY + 8, cz - 2, cx + 2, bowlY + 9, cz + 2, emberBright, 'emissive_rune');
  g.box(cx - 1, bowlY + 10, cz - 1, cx + 1, bowlY + 11, cz + 1, 0xfff0b2, 'emissive_rune');
}

function buildSeawallGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // Orthogonal face-tangent procedural painters (zero diagonal chevrons or flat striping)
  const basaltXY = makeTidalBasaltSampler('xy');
  const basaltZY = makeTidalBasaltSampler('zy');
  const stainXY = makeWeepStainSampler('xy');
  const darkJointXY = paint('ashlar', 0x3b424b, { plane: 'xy', courseH: 6, blockW: 14, mortar: false, variance: 0.06 });
  const graniteXY = paint('ashlar', 0x848d96, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 });
  const graniteZY = paint('ashlar', 0x848d96, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.08 });
  const keystoneXY = paint('ashlar', 0xa2aab2, { plane: 'xy', courseH: 6, blockW: 12, mortar: false, variance: 0.06 });
  const oakXY = paint('timber', 0x664b36, { plane: 'xy', plankW: 4, plankLen: 28, variance: 0.08 });
  const ironFn = paint('metal', 0x2b3036, { variance: 0.07 });
  const brassFn = paint('metal', 0xc49a4c, { variance: 0.07 });
  const walkwayXZ = paint('ashlar', 0x7e8790, { plane: 'xz', blockW: 12, blockD: 8, variance: 0.085 });
  const gutterXZ = paint('ashlar', 0x4f5760, { plane: 'xz', blockW: 10, blockD: 6, variance: 0.07 });

  // -------------------------------------------------------------------------
  // 1. HEAVY BATTERED CYCLOPEAN BASALT BREAKWATER PLINTH (y = 0..51, z = 0..95)
  // Guarantees exact 256 x 96 footprint at y = 0 (minVX=0..maxVX=255, minVZ=0..maxVZ=95).
  // -------------------------------------------------------------------------
  g.box(0, 0, 0, 255, 15, 95, basaltXY, 'stone');
  g.box(0, 16, 4, 255, 27, 94, basaltXY, 'stone');
  g.box(0, 28, 9, 255, 39, 92, basaltXY, 'stone');
  g.box(0, 40, 14, 255, 51, 90, basaltXY, 'stone');

  // Orthogonal ZY side-return masonry on west (x=0..1) and east (x=254..255) seams
  g.box(0, 0, 0, 1, 15, 95, basaltZY, 'stone');
  g.box(254, 0, 0, 255, 15, 95, basaltZY, 'stone');
  g.box(0, 16, 4, 1, 27, 94, basaltZY, 'stone');
  g.box(254, 16, 4, 255, 27, 94, basaltZY, 'stone');
  g.box(0, 28, 9, 1, 39, 92, basaltZY, 'stone');
  g.box(254, 28, 9, 255, 39, 92, basaltZY, 'stone');
  g.box(0, 40, 14, 1, 51, 90, basaltZY, 'stone');
  g.box(254, 40, 14, 255, 51, 90, basaltZY, 'stone');

  // Seaward plinth dressed granite bevel coping & harbor quay edge coping
  g.box(0, 14, 0, 255, 15, 4, graniteXY, 'ashlar');
  g.box(0, 26, 4, 255, 27, 9, graniteXY, 'ashlar');
  g.box(0, 38, 9, 255, 39, 14, graniteXY, 'ashlar');
  g.box(0, 49, 13, 255, 51, 17, keystoneXY, 'ashlar');
  g.box(0, 13, 88, 255, 15, 95, walkwayXZ, 'ashlar');

  // Harbor-side quay timber rub-rail bumper beams bolted with iron brackets
  for (const bx of [32, 96, 160, 224]) {
    g.box(bx - 22, 6, 94, bx + 22, 9, 95, oakXY, 'timber');
    for (const clampX of [bx - 18, bx, bx + 18]) {
      g.box(clampX - 1, 5, 94, clampX + 1, 10, 95, ironFn, 'iron');
    }
  }

  // -------------------------------------------------------------------------
  // 2. MAIN FORTIFIED CURTAIN WALL BODY (y = 52..143, z = 18..86)
  // -------------------------------------------------------------------------
  g.box(0, 52, 18, 255, 143, 86, basaltXY, 'stone');
  g.box(0, 52, 18, 1, 143, 86, basaltZY, 'stone');
  g.box(254, 52, 18, 255, 143, 86, basaltZY, 'stone');

  // Dressed granite horizontal stringcourses along seaward face with shadow undercut
  g.box(0, 88, 16, 255, 91, 19, graniteXY, 'ashlar');
  g.box(0, 90, 15, 255, 91, 16, keystoneXY, 'ashlar');
  g.box(0, 124, 16, 255, 127, 19, graniteXY, 'ashlar');

  // -------------------------------------------------------------------------
  // 3. SEAWARD WAVE-DEFLECTING CUTWATER BUTTRESSES (4.0m structural bays)
  // Uses ArchitecturalRelief.wallFrame('rear') + steppedPier.
  // -------------------------------------------------------------------------
  const seawardStoneFrame = bindFrameMaterial(wallFrame(g, 'rear', 18), 'stone');
  const seawardBayCenters = [10, 64, 128, 192, 245];
  for (const cx of seawardBayCenters) {
    steppedPier(seawardStoneFrame, {
      center: cx,
      base: 16,
      spring: 136,
      half: 7,
      stone: basaltXY,
      trim: graniteXY,
    });
    // Tapered triangular wave-splitting cutwater prow projecting toward z = 1
    stampCutwaterProw(g, cx, 0, 90, 1, 15, basaltXY, basaltZY, graniteXY);
    // Dressed granite buttress weathering cap at y = 124..128
    g.box(Math.max(0, cx - 8), 124, 13, Math.min(255, cx + 8), 127, 18, keystoneXY, 'ashlar');
  }

  // Seaward carved weep-hole drainage scuppers at lower plinth & upper rampart drain levels
  for (const sx of [32, 96, 160, 224]) {
    stampWeepScupper(g, sx, 48, 14, -1, graniteXY, ironFn, stainXY, 16);
    stampWeepScupper(g, sx, 136, 18, -1, graniteXY, ironFn, stainXY, 18);
  }

  // Flush mate-edge dressed granite quoins at x = 0..4 and x = 251..255 (both faces)
  for (let y = 16; y < 140; y += 12) {
    const longCourse = ((y - 16) / 12) % 2 === 0;
    const w = longCourse ? 6 : 4;
    g.box(0, y, 16, w, y + 7, 22, graniteXY, 'ashlar');
    g.box(255 - w, y, 16, 255, y + 7, 22, graniteXY, 'ashlar');
    g.box(0, y, 18, 1, y + 7, 24, graniteZY, 'ashlar');
    g.box(254, y, 18, 255, y + 7, 24, graniteZY, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 4. HARBOR-SIDE BLIND RELIEVING ARCHES, GUARD ALCOVES & MOORING RINGS
  // Uses ArchitecturalRelief.wallFrame('front') + archRing + steppedPier.
  // -------------------------------------------------------------------------
  const harborStoneFrame = bindFrameMaterial(wallFrame(g, 'front', 86), 'stone');
  const harborAshlarFrame = bindFrameMaterial(wallFrame(g, 'front', 86), 'ashlar');

  // Structural bay pilasters on harbor face at exact 4.0m intervals (64, 128, 192) + end piers
  for (const px of [8, 64, 128, 192, 247]) {
    steppedPier(harborStoneFrame, {
      center: px,
      base: 16,
      spring: 132,
      half: 5,
      stone: basaltXY,
      trim: graniteXY,
    });
  }

  // Four blind relieving arches across the 4 structural bays (centers 32, 96, 160, 224)
  // Bay 3 lowered cleanly beneath the embedded rampart stair corbel to avoid any clip.
  const harborBayCenters = [32, 96, 160, 224];
  for (let bi = 0; bi < harborBayCenters.length; bi += 1) {
    const cx = harborBayCenters[bi];
    const springY = bi === 3 ? 70 : 94;
    const archR = bi === 3 ? 15 : 18;
    const recessDepth = bi === 3 ? 14 : 18;

    // Carve deep blind arch alcove recess into harbor wall
    g.clearBox(cx - archR, 16, 86 - recessDepth, cx + archR, springY, 89);
    for (let dx = -archR; dx <= archR; dx += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      g.clearBox(cx + dx, springY, 86 - recessDepth, cx + dx, springY + archH, 89);
    }

    // Stamp dressed granite arch ring voussoirs & bold proud keystone
    archRing(harborAshlarFrame, {
      center: cx,
      spring: springY,
      radius: archR,
      thickness: 5,
      depth: 8,
      stone: graniteXY,
      joint: darkJointXY,
      key: keystoneXY,
    });
    // Proud carved keystone block crowning each harbor relieving arch
    const keyY = springY + archR;
    g.box(cx - 3, keyY - 1, 86, cx + 3, keyY + 6, 90, keystoneXY, 'ashlar');

    // Impost granite blocks at arch springline
    g.box(cx - archR - 5, springY - 3, 82, cx - archR + 1, springY, 90, keystoneXY, 'ashlar');
    g.box(cx + archR - 1, springY - 3, 82, cx + archR + 5, springY, 90, keystoneXY, 'ashlar');

    // Guard alcove interior details (Bays 0 and 1): stone bench, timber lintel, wall lantern
    if (bi === 0 || bi === 1) {
      // Recessed stone guard bench with bevelled seat
      g.box(cx - 12, 16, 70, cx + 12, 22, 78, graniteXY, 'ashlar');
      g.box(cx - 13, 23, 70, cx + 13, 24, 79, keystoneXY, 'ashlar');
      // Heavy oak lintel beam & side posts inside alcove
      g.box(cx - 14, 62, 70, cx + 14, 66, 74, oakXY, 'timber');
      g.box(cx - 14, 24, 70, cx - 11, 61, 73, oakXY, 'timber');
      g.box(cx + 11, 24, 70, cx + 14, 61, 73, oakXY, 'timber');
      // Iron wall-mounted mooring / weapon rack rail inside alcove
      g.box(cx - 8, 44, 69, cx + 8, 45, 70, ironFn, 'iron');
      // Warm iron-and-brass guard alcove wall lantern
      stampAlcoveLantern(g, cx, 76, 68, ironFn, brassFn);
    } else if (bi === 2) {
      // Bay 2: Harbor master mooring & hawser supply alcove with oak bollards & lantern
      g.box(cx - 14, 16, 72, cx + 14, 20, 82, walkwayXZ, 'ashlar');
      g.box(cx - 11, 21, 75, cx - 7, 36, 79, oakXY, 'timber');
      g.box(cx + 7, 21, 75, cx + 11, 36, 79, oakXY, 'timber');
      g.box(cx - 11, 34, 75, cx - 7, 36, 79, ironFn, 'iron');
      g.box(cx + 7, 34, 75, cx + 11, 36, 79, ironFn, 'iron');
      // Timber cross-beam & iron hanging tackle hook
      g.box(cx - 15, 68, 71, cx + 15, 72, 75, oakXY, 'timber');
      g.box(cx - 1, 60, 72, cx + 1, 67, 74, ironFn, 'iron');
      stampAlcoveLantern(g, cx, 80, 68, ironFn, brassFn);
    } else {
      // Bay 3: Lower arched gear storage recess below rampart stair
      g.box(cx - 10, 16, 74, cx + 10, 21, 80, graniteXY, 'ashlar');
      g.box(cx - 10, 48, 73, cx + 10, 51, 76, oakXY, 'timber');
    }
  }

  // Harbor-side drainage weep scuppers on bay piers (between arches)
  for (const hx of [64, 128, 192]) {
    stampWeepScupper(g, hx, 44, 86, 1, graniteXY, ironFn, stainXY, 14);
  }

  // Harbor-side recessed iron mooring rings on quay plinth face (z = 94, flush to 95)
  for (const mx of [32, 96, 128, 160, 224]) {
    stampMooringRing(g, mx, 22, 94, graniteXY, keystoneXY, ironFn, brassFn, stainXY);
  }

  // -------------------------------------------------------------------------
  // 5. EMBEDDED STONE RAMPART STAIR FLIGHT (0.1875m x 0.375m = 3 x 6 voxel steps)
  // Upper parapet access flight embedded in Bay 3 harbor side (y = 108..144)
  // ascending 12 steps (36 voxels rise = 2.25m, 72 voxels run = 4.5m) to walkway.
  // -------------------------------------------------------------------------
  const STAIR_RISE = 3;  // 0.1875m
  const STAIR_TREAD = 6; // 0.375m
  const STAIR_STEPS = 12;
  const stairStartX = 176;
  const stairBaseY = 108;
  const stairZ0 = 66;
  const stairZ1 = 83;

  // Carve recessed stair gallery pocket into upper harbor wall
  g.clearBox(stairStartX, stairBaseY, stairZ0, stairStartX + STAIR_STEPS * STAIR_TREAD + 4, 158, 88);

  // Build granite stair landing at bottom of upper flight
  g.box(stairStartX - 10, stairBaseY - 4, stairZ0, stairStartX, stairBaseY - 1, 88, graniteXY, 'ashlar');
  // Corbel support underneath stair landing
  g.box(stairStartX - 10, stairBaseY - 8, 82, stairStartX + 4, stairBaseY - 5, 87, basaltXY, 'stone');

  // Build exact 3-voxel rise x 6-voxel tread stone steps up to y = 144
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const sx0 = stairStartX + s * STAIR_TREAD;
    const sx1 = sx0 + STAIR_TREAD - 1;
    const stepTopY = stairBaseY + (s + 1) * STAIR_RISE - 1;
    g.box(sx0, stairBaseY - 4, stairZ0, sx1, stepTopY, stairZ1, basaltXY, 'stone');
    g.box(sx0, stepTopY, stairZ0, sx1, stepTopY, stairZ1, walkwayXZ, 'ashlar');
    // Stepped outer stone safety curb along harbor edge of stair
    g.box(sx0, stepTopY + 1, stairZ1 + 1, sx1, stepTopY + 10, stairZ1 + 4, graniteXY, 'ashlar');
  }

  // Harbor quay apron lower access steps (4 steps of exact 3 x 6 voxels at Bay 3 quay edge)
  for (let s = 0; s < 4; s += 1) {
    const sx0 = 228 + s * STAIR_TREAD;
    const sx1 = Math.min(255, sx0 + STAIR_TREAD - 1);
    const syTop = (s + 1) * STAIR_RISE - 1;
    g.clearBox(sx0, syTop + 1, 88, sx1, 15, 95);
    g.box(sx0, 0, 88, sx1, syTop, 95, walkwayXZ, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 6. STONE MACHICOLATION CORBELS & UPPER RAMPART QUAY WALKWAY (y = 128..144)
  // -------------------------------------------------------------------------
  // Seaward stepped stone machicolation corbels every 16 voxels (1.0m)
  for (let cx = 8; cx <= 248; cx += 16) {
    g.box(cx - 2, 128, 14, cx + 2, 132, 18, graniteXY, 'ashlar');
    g.box(cx - 2, 133, 11, cx + 2, 137, 18, graniteXY, 'ashlar');
    g.box(cx - 3, 138, 8, cx + 3, 142, 18, keystoneXY, 'ashlar');
  }

  // Overhanging seaward parapet cornice & machicolation gallery slab
  g.box(0, 141, 7, 255, 144, 21, graniteXY, 'ashlar');
  // Carve real machicolation drop slots between corbels
  for (let cx = 16; cx <= 240; cx += 16) {
    g.clearBox(cx - 3, 138, 10, cx + 3, 144, 14);
  }

  // Harbor-side upper cornice molding with dentil brackets
  for (let cx = 16; cx <= 240; cx += 16) {
    if (cx >= 172 && cx <= 248) continue;
    g.box(cx - 2, 135, 86, cx + 2, 139, 89, graniteXY, 'ashlar');
  }
  g.box(0, 139, 85, 255, 144, 90, graniteXY, 'ashlar');
  // Re-clear stair exit opening through harbor cornice
  g.clearBox(stairStartX + STAIR_STEPS * STAIR_TREAD - 18, 140, stairZ0, stairStartX + STAIR_STEPS * STAIR_TREAD + 4, 158, 90);

  // Orthogonal plane: 'xz' granite quay walkway paving at y = 144 (9.0m)
  g.box(0, 142, 22, 255, 144, 84, walkwayXZ, 'ashlar');
  // Dressed granite border runner slabs along walkway flanks
  g.box(0, 144, 22, 255, 144, 24, keystoneXY, 'ashlar');
  g.box(0, 144, 80, 226, 144, 82, keystoneXY, 'ashlar');
  // Shallow recessed dry stormwater gutter channel feeding seaward weep scuppers
  g.clearBox(0, 144, 25, 255, 144, 27);
  g.box(0, 143, 25, 255, 143, 27, gutterXZ, 'stone');
  for (const sx of [32, 96, 160, 224]) {
    for (let dx = -2; dx <= 2; dx += 2) {
      g.box(sx + dx, 144, 25, sx + dx, 144, 27, ironFn, 'iron');
    }
  }

  // Re-clear stair headroom along the embedded stair flight
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const sx0 = stairStartX + s * STAIR_TREAD;
    const sx1 = sx0 + STAIR_TREAD - 1;
    const stepTopY = stairBaseY + (s + 1) * STAIR_RISE - 1;
    g.clearBox(sx0, stepTopY + 1, stairZ0, sx1, 158, stairZ1);
  }

  // Harbor-side low quay parapet wall with stone coping (y = 145..161, z = 83..88), open at stair exit
  g.box(0, 145, 83, 226, 158, 88, basaltXY, 'stone');
  g.box(0, 159, 82, 226, 161, 89, keystoneXY, 'ashlar');
  // End parapet return after stair exit
  g.box(250, 145, 83, 255, 158, 88, basaltXY, 'stone');
  g.box(250, 159, 82, 255, 161, 89, keystoneXY, 'ashlar');

  // Heavy iron-and-brass harbor mooring bollards lining the quay parapet walk
  for (const bx of [32, 96, 160]) {
    stampQuayBollard(g, bx, 145, 76, graniteXY, ironFn, brassFn);
  }

  // -------------------------------------------------------------------------
  // 7. SEAWARD CRENELLATED BATTLEMENT, MERLONS & ARROW-SLIT EMBRASURES (y = 145..191)
  // -------------------------------------------------------------------------
  // Continuous lower breastwork wall (y = 145..162)
  g.box(0, 145, 9, 255, 162, 21, basaltXY, 'stone');
  // Granite embrasure sill coping across breastwork top
  g.box(0, 161, 8, 255, 163, 22, keystoneXY, 'ashlar');

  // Corner brazier bastion pedestals at x = 0..27 and x = 228..255 (height y = 164..165)
  g.box(0, 164, 8, 27, 165, 22, graniteXY, 'ashlar');
  g.box(228, 164, 8, 255, 165, 22, graniteXY, 'ashlar');

  // Heavy battlement merlons peaking at exact y = 191 (12.0m)
  const merlonSpans = [
    [40, 74],
    [92, 126],
    [144, 178],
    [196, 218],
  ];
  for (const [mx0, mx1] of merlonSpans) {
    // Merlon masonry body with orthogonal ZY cheek caps
    g.box(mx0, 164, 9, mx1, 187, 21, basaltXY, 'stone');
    g.box(mx0, 164, 9, mx0 + 1, 187, 21, basaltZY, 'stone');
    g.box(mx1 - 1, 164, 9, mx1, 187, 21, basaltZY, 'stone');
    // Overhanging beveled granite merlon cap reaching exact y = 191
    g.box(mx0 - 1, 188, 7, mx1 + 1, 189, 23, graniteXY, 'ashlar');
    g.box(mx0, 190, 9, mx1, 191, 21, keystoneXY, 'ashlar');

    // Recessed arrow-slit embrasure carved into center of each merlon
    const midX = Math.floor((mx0 + mx1) / 2);
    // Narrow exterior firing slit on seaward face
    g.clearBox(midX - 1, 155, 9, midX + 1, 181, 13);
    // Crosslet horizontal sighting notch
    g.clearBox(midX - 3, 171, 9, midX + 3, 173, 13);
    // Splayed interior archer's firing niche on walkway side
    g.clearBox(midX - 4, 153, 14, midX + 4, 182, 21);
    g.clearBox(midX - 2, 155, 12, midX + 2, 181, 15);
    // Granite sill & lintel framing the arrow slit
    g.box(midX - 4, 152, 13, midX + 4, 153, 21, keystoneXY, 'ashlar');
    g.box(midX - 4, 182, 13, midX + 4, 183, 21, keystoneXY, 'ashlar');
    // Wrought-iron central defense bar inside arrow slit
    g.box(midX, 156, 12, midX, 180, 12, ironFn, 'iron');
  }

  // -------------------------------------------------------------------------
  // 8. CORNER PIER HARBOR BEACON BRAZIERS (brass, iron, emissive_rune)
  // Peak at y = 191 (12.0m), mounted atop the west and east corner piers.
  // -------------------------------------------------------------------------
  stampSignalBrazier(g, 14, 166, 15, graniteXY, keystoneXY, ironFn, brassFn);
  stampSignalBrazier(g, 241, 166, 15, graniteXY, keystoneXY, ironFn, brassFn);

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = buildSeawallGrid();
  const handle = finish(entryId, g, options, {
    kitId,
    voxelSizeMeters: VS,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: [],
    clothParts: [],
  });

  const object3D = handle.object3D;
  if (object3D) {
    object3D.userData = { ...(object3D.userData || {}), frontageSpec };
  }
  const parts = Object.freeze([
    Object.freeze({
      name: 'seawall_segment_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
    }),
  ]);

  return {
    assetId: entryId,
    kitId,
    craftTier: handle.craftTier,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: handle.bounds,
    stats: handle.stats,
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
      return handle.disposed;
    },
    isDisposed() {
      return handle.isDisposed();
    },
    dispose() {
      handle.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,12,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":2.4,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  }
  return handle;
}
