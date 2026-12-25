/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc14_module.js
 * MC-14: Inner Rampart Cross-Axis Check Gatehouse (Tier 3, Zone E, L15).
 *
 * Nominal envelope: 24m (W) x 16m (D) x 22m (H) at 0.0625m voxel pitch.
 * Bottom-center origin: x in [-12, +12], y in [0, 22], z in [-8, +8].
 * Multi-part 0.0625m assembly (all grids <= 256 voxels per axis):
 *   1. gatehouse_west_lower     (12m x 12m x 16m, localOffset { x: -6, y: 0, z: 0 })
 *   2. gatehouse_east_lower     (12m x 12m x 16m, localOffset { x: +6, y: 0, z: 0 })
 *   3. gatehouse_west_upper     (12m x 10m x 16m, localOffset { x: -6, y: 12, z: 0 })
 *   4. gatehouse_east_upper     (12m x 10m x 16m, localOffset { x: +6, y: 12, z: 0 })
 *   5. kp_inner_gate_portcullis (kinetic wrought-iron/forged-metal portcullis, pivot { x: 0, y: 4.5, z: 4.5 })
 *
 * Strictly dry hydraulic shell: empty under-threshold stormwater culvert with iron grate cover,
 * zero static water voxels.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const srcMatKeys = Array.isArray(src.materialKeys) && src.materialKeys.length > 0
    ? [...src.materialKeys]
    : ['ashlar'];
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    materialKeys: srcMatKeys,
  });
  const emissiveIds = new Set();
  for (let i = 0; i < srcMatKeys.length; i += 1) {
    if (typeof srcMatKeys[i] === 'string' && srcMatKeys[i].includes('emissive')) {
      emissiveIds.add(i + 1);
    }
  }
  const minFill = Math.max(1, Math.floor((factor * factor * factor) * 0.25));
  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * factor;
    const sy1 = Math.min(src.dimY, sy0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * factor;
      const sz1 = Math.min(src.dimZ, sz0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * factor;
        const sx1 = Math.min(src.dimX, sx0 + factor);
        let best = 0;
        let emissive = 0;
        let emissiveCount = 0;
        let count = 0;
        const counts = new Map();
        let topCount = 0;
        for (let sy = sy0; sy < sy1; sy += 1) {
          const yOff = sy * src._strideY;
          for (let sz = sz0; sz < sz1; sz += 1) {
            const zOff = yOff + sz * src._strideZ;
            for (let sx = sx0; sx < sx1; sx += 1) {
              const v = src.cells[zOff + sx];
              if (!v) continue;
              count += 1;
              const matId = (v >>> 24) & 0xff;
              if (emissiveIds.has(matId)) {
                emissive = v;
                emissiveCount += 1;
              }
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) {
                topCount = c;
                best = v;
              }
            }
          }
        }
        const useEmissive = emissive && emissiveCount >= 2 && emissiveCount >= topCount;
        const chosen = useEmissive ? emissive : (count >= minFill ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

import { paint, finish, windowBay, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc14_inner_rampart_check_gatehouse';
export const kitId = 'MC-14';

const VS = 0.0625;
const HALF_DIM_X = 192;  // 12.0m per half (24.0m total)
const LOWER_DIM_Y = 192; // 12.0m lower tier
const UPPER_DIM_Y = 160; // 10.0m upper tier (22.0m total)
const FULL_DIM_Z = 256;  // 16.0m depth

const NAME_ZH = '内城跨轴检查瓮城关楼';
const NAME_EN = 'Inner Rampart Cross-Axis Check Gatehouse';

const LOWER_MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'emissive_rune',
]);

const UPPER_MATERIAL_KEYS = Object.freeze([
  'tile',
  'ashlar',
  'plaster',
  'timber',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_inner_gate_storm_culvert',
      closedShell: true,
      initialMass: 0,
      capacityL: 12000,
      spillRimY: 0.75,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['upper_terrace_drain_in', 'tier2_cascade_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_inner_gate_portcullis',
    node: 'kp_inner_gate_portcullis',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 5.5,
    pivot: Object.freeze({ x: 0, y: 4.5, z: 4.5 }),
    driveMode: 'winch_actuator',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  moduleId: entryId,
  zones: Object.freeze(['Zone E']),
  landmarkSlots: Object.freeze(['L15']),
  tierRange: Object.freeze(['Tier 3']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 24, depth: 16, height: 22 }),
  origin: 'bottom_center',
  subParts: Object.freeze([
    'gatehouse_west_lower',
    'gatehouse_east_lower',
    'gatehouse_west_upper',
    'gatehouse_east_upper',
    'kp_inner_gate_portcullis',
  ]),
  dryHydraulic: true,
  hasKineticParts: true,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ceremonial_axis_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 9.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 8.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 6.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_ceremonial_axis_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: -9.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: -8.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: -6.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_portcullis_winch_control',
    part: 'kp_inner_gate_portcullis',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 12.25, z: 3.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 12.25, z: 4.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 12.25, z: 3.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_storm_culvert_drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 1.5 }), yaw: Math.PI }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 24.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([12.0, 10.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.75,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_axis_gate',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'barbican_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ceremonial_axis_gate',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'barbican_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'rampart_party_wall',
      planeCoordM: -12.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'rampart_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'rampart_party_wall',
      planeCoordM: 12.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'rampart_join',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_ceremonial_axis_south',
      portId: 'mc14_ceremonial_axis_south_entry',
      role: 'ceremonial_roadway_south',
      at: Object.freeze([0.0, 0.75, 8.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 8.0,
      clearHeightM: 3.75,
      thresholdY: 0.75,
    }),
    Object.freeze({
      socketId: 'sock_ceremonial_axis_north',
      portId: 'mc14_ceremonial_axis_north_exit',
      role: 'ceremonial_roadway_north',
      at: Object.freeze([0.0, 0.75, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 8.0,
      clearHeightM: 6.25,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc14_gatehouse_full',
      minX: -12.0,
      maxX: 12.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 1.5,
      profile: 'battered_rampart_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'battered_plinth_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'lower_barbican_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.5, 12.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_watchtower_gallery',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([12.0, 18.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'watchtower_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([18.5, 22.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_gate_lantern_sw', kind: 'lantern', at: Object.freeze([-4.5, 4.75, 7.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.0 }),
    Object.freeze({ id: 'fix_gate_lantern_se', kind: 'lantern', at: Object.freeze([4.5, 4.75, 7.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.0 }),
    Object.freeze({ id: 'fix_gate_lantern_nw', kind: 'lantern', at: Object.freeze([-4.5, 4.75, -7.875]), normal: Object.freeze([0, 0, -1]), clearanceM: 4.0 }),
    Object.freeze({ id: 'fix_gate_lantern_ne', kind: 'lantern', at: Object.freeze([4.5, 4.75, -7.875]), normal: Object.freeze([0, 0, -1]), clearanceM: 4.0 }),
    Object.freeze({ id: 'fix_gate_crest_south', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.125, 7.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 8.375 }),
    Object.freeze({ id: 'fix_gate_crest_north', kind: 'heraldic_crest', at: Object.freeze([0.0, 9.125, -7.625]), normal: Object.freeze([0, 0, -1]), clearanceM: 8.375 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc14_ceremonial_axis_south_entry',
      kind: 'door',
      socket: 'sock_ceremonial_axis_south',
      at: Object.freeze([0.0, 0.75, 8.0]),
    }),
    Object.freeze({
      id: 'mc14_ceremonial_axis_north_exit',
      kind: 'door',
      socket: 'sock_ceremonial_axis_north',
      at: Object.freeze([0.0, 0.75, -8.0]),
    }),
    Object.freeze({
      id: 'mc14_portcullis_winch_control',
      kind: 'control',
      socket: 'sock_portcullis_winch_control',
      node: 'kp_inner_gate_portcullis',
      at: Object.freeze([0.0, 12.25, 4.5]),
    }),
    Object.freeze({
      id: 'mc14_storm_culvert_drain',
      kind: 'water',
      socket: 'sock_storm_culvert_drain',
      at: Object.freeze([0.0, 0.75, 0.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 3']),
  nominalSizeM: Object.freeze([24, 16, 22]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: true,
  semanticMaterials: Object.freeze({
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'tier3_dressed_limestone_ashlar_barbican_and_arches',
      paletteHex: Object.freeze([0xb0a38e, 0xbcb09a, 0xc8bba4]),
    }),
    stone: Object.freeze({
      key: 'stone',
      role: 'weathered_plinth_roadway_and_dry_storm_culvert_bed',
      paletteHex: Object.freeze([0x6f695f, 0x7d766b]),
    }),
    plaster: Object.freeze({
      key: 'plaster',
      role: 'ivory_plaster_upper_barbican_gallery',
      paletteHex: Object.freeze([0xdfd5c3]),
    }),
    tile: Object.freeze({
      key: 'tile',
      role: 'slate_and_terracotta_hipped_watchtower_roofs',
      paletteHex: Object.freeze([0x5b6472, 0x964b3a]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_guardroom_doors_shutters_and_gallery_framing',
      paletteHex: Object.freeze([0x594230]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_culvert_grates_arrow_slit_bars_and_portcullis',
      paletteHex: Object.freeze([0x2f343a]),
    }),
    forged_metal: Object.freeze({
      key: 'forged_metal',
      role: 'forged_metal_portcullis_spikes_and_cross_lattice',
      paletteHex: Object.freeze([0x3a4048]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'watchtower_finials_winch_hardware_and_rivet_bosses',
      paletteHex: Object.freeze([0xb58d46]),
    }),
    emissive_rune: Object.freeze({
      key: 'emissive_rune',
      role: 'clerestory_window_glow_and_gatehouse_beacons',
      paletteHex: Object.freeze([0xffa83c, 0xffcf6e]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_rampart_west',
      axis: '-x',
      at: Object.freeze([-12.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      spanM: Object.freeze([16.0, 17.0]),
    }),
    Object.freeze({
      id: 'mate_rampart_east',
      axis: '+x',
      at: Object.freeze([12.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      spanM: Object.freeze([16.0, 17.0]),
    }),
    Object.freeze({
      id: 'mate_ceremonial_axis_south',
      axis: '+z',
      at: Object.freeze([0.0, 0.75, 8.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 8.0,
      clearHeightM: 6.25,
    }),
    Object.freeze({
      id: 'mate_ceremonial_axis_north',
      axis: '-z',
      at: Object.freeze([0.0, 0.75, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 8.0,
      clearHeightM: 6.25,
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

function makePainters() {
  const plinthStone = paint('ashlar', 0x6f695f, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.04 });
  const plinthStoneSide = paint('ashlar', 0x6f695f, { plane: 'zy', courseH: 8, blockD: 20, variance: 0.04 });
  const plinthDamp = paint('ashlar', 0x52574b, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.045 });
  const plinthDampSide = paint('ashlar', 0x52574b, { plane: 'zy', courseH: 8, blockD: 20, variance: 0.045 });
  const roadStone = paint('ashlar', 0x676158, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.04 });
  const rampartDeck = paint('ashlar', 0x9b907d, { plane: 'xz', blockW: 16, blockD: 16, variance: 0.04 });
  const rampartBorder = paint('ashlar', 0x777064, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.035 });
  const ashlarLow = paint('ashlar', 0xb0a38e, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.042 });
  const ashlarMid = paint('ashlar', 0xbcb09a, { plane: 'xy', courseH: 8, blockW: 20, variance: 0.04 });
  const ashlarLight = paint('ashlar', 0xc8bba4, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.035 });
  const ashlarTrim = paint('ashlar', 0xd1c5ae, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.03 });
  const ashlarSideLow = paint('ashlar', 0xb0a38e, { plane: 'zy', courseH: 8, blockD: 20, variance: 0.042 });
  const ashlarSideLight = paint('ashlar', 0xc8bba4, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.035 });
  const ashlarSideTrim = paint('ashlar', 0xd1c5ae, { plane: 'zy', courseH: 8, blockD: 18, variance: 0.03 });
  const mortarJoint = paint('ashlar', 0x73695b, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.03 });
  const ivoryPlaster = paint('plaster', 0xdfd5c3, { plane: 'xy', variance: 0.018 });
  const ivoryPlasterSide = paint('plaster', 0xdfd5c3, { plane: 'zy', variance: 0.018 });
  const slateTile = paint('tile', 0x5b6472, { courseH: 8, blockW: 14, variance: 0.035 });
  const terracottaTile = paint('tile', 0x964b3a, { courseH: 8, blockW: 14, variance: 0.035 });
  const oakTimber = paint('timber', 0x594230);
  const shutterWood = paint('timber', 0x4b392c);
  const wroughtIron = paint('metal', 0x2f343a);
  const forgedMetal = paint('metal', 0x3a4048);
  const castBrass = paint('metal', 0xb58d46);
  const lanternGlow = 0xffcf6e;

  const barbicanWallFn = (x, y, z) => {
    if (y < 14) {
      return lerpColorHex(plinthDamp(x, y, z), plinthStone(x, y, z), y / 14);
    }
    if (y < 24) {
      return lerpColorHex(plinthStone(x, y, z), ashlarLow(x, y, z), (y - 14) / 10);
    }
    const t = Math.max(0, Math.min(1, (y - 24) / 168));
    return lerpColorHex(ashlarLow(x, y, z), ashlarLight(x, y, z), t * 0.75);
  };

  const barbicanSideFn = (x, y, z) => {
    if (y < 14) {
      return lerpColorHex(plinthDampSide(x, y, z), plinthStoneSide(x, y, z), y / 14);
    }
    if (y < 24) {
      return lerpColorHex(plinthStoneSide(x, y, z), ashlarSideLow(x, y, z), (y - 14) / 10);
    }
    const t = Math.max(0, Math.min(1, (y - 24) / 168));
    return lerpColorHex(ashlarSideLow(x, y, z), ashlarSideLight(x, y, z), t * 0.75);
  };

  const roofTileFn = (x, y, z) => {
    const isRidgeBand = y >= 146 || y <= 110;
    return isRidgeBand ? terracottaTile(x, y, z) : slateTile(x, y, z);
  };

  return {
    plinthStone,
    plinthStoneSide,
    plinthDamp,
    plinthDampSide,
    roadStone,
    rampartDeck,
    rampartBorder,
    ashlarLow,
    ashlarMid,
    ashlarLight,
    ashlarTrim,
    ashlarSideLow,
    ashlarSideLight,
    ashlarSideTrim,
    mortarJoint,
    ivoryPlaster,
    ivoryPlasterSide,
    slateTile,
    terracottaTile,
    roofTileFn,
    barbicanWallFn,
    barbicanSideFn,
    oakTimber,
    shutterWood,
    wroughtIron,
    forgedMetal,
    castBrass,
    lanternGlow,
  };
}

/**
 * Remap any non-canonical `emissive_glass` material id introduced by `windowBay`
 * into canonical `emissive_rune` so all output buffers strictly follow semantic_material_table.json.
 */
function normalizeEmissiveMaterialKey(g) {
  const legacyId = g._matIndexByKey.get('emissive_glass');
  if (!legacyId) return;
  const canonicalId = g._resolveMatId('emissive_rune');
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v !== 0 && ((v >>> 24) & 0xff) === legacyId) {
      cells[i] = (((canonicalId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  // Remove legacy key if it was appended at the end
  if (g.materialKeys[legacyId - 1] === 'emissive_glass') {
    g.materialKeys[legacyId - 1] = 'emissive_rune';
    g._matIndexByKey.delete('emissive_glass');
  }
}

function buildLowerHalfPart(side, P, options) {
  const isWest = side === 'west';
  const g = new VoxelCraftGrid(HALF_DIM_X, LOWER_DIM_Y, FULL_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...LOWER_MATERIAL_KEYS],
  });

  // u = 0 is the gatehouse centerline (world x = 0), u = 191 is outer bastion wall (world x = +-12m)
  const mapX = (u) => (isWest ? HALF_DIM_X - 1 - u : u);
  const boxU = (u0, y0, z0, u1, y1, z1, col, mat) => {
    const xa = mapX(u0);
    const xb = mapX(u1);
    g.box(Math.min(xa, xb), y0, z0, Math.max(xa, xb), y1, z1, col, mat);
  };
  const clearU = (u0, y0, z0, u1, y1, z1) => {
    const xa = mapX(u0);
    const xb = mapX(u1);
    g.clearBox(Math.min(xa, xb), y0, z0, Math.max(xa, xb), y1, z1);
  };

  // -------------------------------------------------------------------------
  // 1. MASSIVE BARBICAN TOWER BASE & BRIDGE OVER PASSAGE (12m x 12m x 16m)
  // -------------------------------------------------------------------------
  // Full footprint battered weathered stone plinth with subtle damp base patina (y = 0..23)
  boxU(0, 0, 0, 191, 9, 255, P.plinthDamp, 'stone');
  boxU(0, 10, 0, 191, 11, 255, P.plinthStone, 'stone');
  boxU(64, 12, 0, 191, 17, 255, P.plinthStone, 'stone');
  boxU(64, 18, 2, 189, 21, 253, P.plinthStone, 'stone');
  boxU(64, 22, 4, 188, 24, 251, P.ashlarTrim, 'ashlar');

  // Main barbican tower masonry (u = 64..185, z = 8..247, y = 24..183)
  boxU(64, 24, 8, 185, 183, 247, P.barbicanWallFn, 'ashlar');
  // Orthogonal side-face masonry skin on outer flank (u = 183..185) to prevent barcode striping
  boxU(183, 24, 8, 185, 183, 247, P.barbicanSideFn, 'ashlar');
  // Central gatehouse bridge masonry over the 8m passage (u = 0..63, z = 8..247, y = 12..183)
  boxU(0, 12, 8, 63, 183, 247, P.barbicanWallFn, 'ashlar');

  // Plinth drainage scuppers & subtle damp-patina runnels on front, rear & outer flank
  for (const su of [100, 154]) {
    clearU(su - 2, 15, 247, su + 2, 19, 255);
    boxU(su - 3, 14, 248, su + 3, 15, 254, P.ashlarTrim, 'ashlar');
    boxU(su - 2, 15, 249, su + 2, 16, 252, P.wroughtIron, 'iron');
    boxU(su - 3, 0, 252, su + 3, 13, 255, P.plinthDamp, 'stone');

    clearU(su - 2, 15, 0, su + 2, 19, 8);
    boxU(su - 3, 14, 1, su + 3, 15, 7, P.ashlarTrim, 'ashlar');
    boxU(su - 2, 15, 3, su + 2, 16, 6, P.wroughtIron, 'iron');
    boxU(su - 3, 0, 0, su + 3, 13, 3, P.plinthDamp, 'stone');
  }
  for (const sz of [60, 128, 196]) {
    clearU(185, 15, sz - 2, 191, 19, sz + 2);
    boxU(186, 14, sz - 3, 190, 15, sz + 3, P.ashlarSideTrim, 'ashlar');
    boxU(187, 0, sz - 3, 191, 13, sz + 3, P.plinthDampSide, 'stone');
  }

  // -------------------------------------------------------------------------
  // 2. GRAND 8m-WIDE x 7m-TALL CENTRAL VAULTED CEREMONIAL-AXIS PASSAGE
  // u = 0..63 (4.0m half-width -> 8.0m total), springY = 48, radius = 64 -> crown y = 112 (7.0m)
  // -------------------------------------------------------------------------
  const ARCH_R = 64;
  const SPRING_Y = 48;
  const ROAD_TOP_Y = 11; // 0.75m = spillRimY of dry stormwater culvert

  // Carve passage below springline (u = 0..63, y = 12..48)
  clearU(0, ROAD_TOP_Y + 1, 0, ARCH_R - 1, SPRING_Y, FULL_DIM_Z - 1);
  // Carve semicircular barrel vault above springline (y = 48..112)
  for (let u = 0; u < ARCH_R; u += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - u * u)));
    clearU(u, SPRING_Y, 0, u, SPRING_Y + h, FULL_DIM_Z - 1);
  }

  // Coffered stone vault ribs along passage ceiling
  for (const ribZ of [28, 76, 128, 176, 224]) {
    for (let u = 0; u < ARCH_R; u += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - u * u)));
      boxU(u, SPRING_Y + h, ribZ, u, SPRING_Y + h + 2, ribZ + 3, P.ashlarLight, 'ashlar');
    }
  }

  // Stamp projecting front (z = 247) and rear (z = 8) grand central half-arch voussoirs & keystone
  const archOuter = ARCH_R + 10;
  for (let u = 0; u <= archOuter; u += 1) {
    const yBot = u < ARCH_R ? Math.ceil(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - u * u))) : 0;
    const yTop = Math.round(Math.sqrt(Math.max(0, archOuter * archOuter - u * u)));
    for (let dy = yBot; dy <= yTop; dy += 1) {
      const ang = Math.atan2(u, Math.max(1, dy));
      const isCrown = ang < 0.09;
      const isMortar = Math.abs(Math.cos(ang * 12)) < 0.16;
      const proj = isCrown ? 5 : isMortar ? 1 : 3;
      const col = isCrown ? P.ashlarTrim : isMortar ? P.mortarJoint : P.ashlarMid;
      boxU(u, SPRING_Y + dy, 247, u, SPRING_Y + dy, 247 + proj, col, 'ashlar');
      boxU(u, SPRING_Y + dy, 8 - proj, u, SPRING_Y + dy, 8, col, 'ashlar');
    }
  }
  // Stepped springer impost blocks flanking the grand archway
  boxU(ARCH_R, SPRING_Y - 3, 247, ARCH_R + 12, SPRING_Y + 1, 251, P.ashlarTrim, 'ashlar');
  boxU(ARCH_R, SPRING_Y - 3, 4, ARCH_R + 12, SPRING_Y + 1, 8, P.ashlarTrim, 'ashlar');

  // Carved heraldic crest shield relief centered above grand archway keystone (front & rear)
  for (const [zWall, zDir] of [[247, 1], [8, -1]]) {
    const stampZ = (u0, y0, u1, y1, d0, d1, col, mat) => {
      const za = zWall + zDir * d0;
      const zb = zWall + zDir * d1;
      boxU(u0, y0, Math.min(za, zb), u1, y1, Math.max(za, zb), col, mat);
    };
    // Recessed moulded stone surround panel
    stampZ(0, 128, 22, 166, 1, 2, P.ashlarTrim, 'ashlar');
    stampZ(0, 131, 18, 163, 1, 1, P.mortarJoint, 'stone');
    // Shield silhouette tapering downward to point at u=0, y=132
    for (let y = 132; y <= 161; y += 1) {
      const halfW = y >= 146 ? 15 : Math.max(1, Math.round(15 * ((y - 132) / 14)));
      stampZ(0, y, halfW, y, 2, 3, P.ashlarMid, 'ashlar');
      // Brass heraldic rim & embossed crown/chevron bars
      stampZ(Math.max(0, halfW - 1), y, halfW, y, 3, 4, P.castBrass, 'brass');
    }
    stampZ(0, 159, 15, 161, 3, 4, P.castBrass, 'brass');
    stampZ(0, 146, 12, 148, 3, 4, P.castBrass, 'brass');
    stampZ(0, 136, 2, 158, 3, 4, P.castBrass, 'brass');
    // Crown finials above crest
    stampZ(0, 162, 10, 165, 2, 4, P.castBrass, 'brass');
  }

  // Hanging wrought-iron gate lanterns flanking archway piers (u = 70..76, strictly clear of 8m road)
  for (const [zWall, zDir] of [[247, 1], [8, -1]]) {
    const zPos = (d) => zWall + zDir * d;
    const zRng = (d0, d1) => [Math.min(zPos(d0), zPos(d1)), Math.max(zPos(d0), zPos(d1))];
    // Iron wall backplate & cantilevered bracket arm
    const [bp0, bp1] = zRng(1, 2);
    boxU(69, 68, bp0, 73, 86, bp1, P.wroughtIron, 'iron');
    const [arm0, arm1] = zRng(2, 7);
    boxU(70, 82, arm0, 72, 84, arm1, P.wroughtIron, 'iron');
    boxU(70, 74, zRng(2, 4)[0], 72, 82, zRng(2, 4)[1], P.wroughtIron, 'iron');
    // Lantern cap, warm glowing amber core (4x8x4 so 2x downsampling stays vivid), and iron base cage
    const [lc0, lc1] = zRng(4, 7);
    boxU(69, 78, lc0, 73, 80, lc1, P.castBrass, 'brass');
    boxU(69, 68, lc0, 73, 69, lc1, P.wroughtIron, 'iron');
    const [lg0, lg1] = zRng(4, 7);
    boxU(69, 70, lg0, 73, 77, lg1, P.lanternGlow, 'emissive_rune');
    // Corner iron bars framing lantern glass
    boxU(69, 70, zPos(4), 69, 77, zPos(4), P.wroughtIron, 'iron');
    boxU(73, 70, zPos(7), 73, 77, zPos(7), P.wroughtIron, 'iron');
  }

  // Carved vertical portcullis guide groove at z = 196..204 (world z = +4.5m)
  // Extending up through y = 191 so `kp_inner_gate_portcullis` slides smoothly into upper chamber
  clearU(0, ROAD_TOP_Y + 1, 196, ARCH_R + 2, LOWER_DIM_Y - 1, 204);

  // -------------------------------------------------------------------------
  // 3. DRY UNDER-THRESHOLD STORMWATER DRAINAGE CULVERT (fc_inner_gate_storm_culvert)
  // Empty closed-shell channel under road deck (y = 3..10, u = 0..27 -> 3.5m wide),
  // covered by wrought-iron drainage grates at y = 11 (spillRimY = 0.75m). ZERO WATER VOXELS.
  // -------------------------------------------------------------------------
  // Paved road flagstones across passage floor
  boxU(0, ROAD_TOP_Y, 0, ARCH_R - 1, ROAD_TOP_Y, FULL_DIM_Z - 1, P.roadStone, 'stone');
  // Carve empty dry culvert channel running full length z = 0..255
  clearU(0, 3, 0, 27, ROAD_TOP_Y - 1, FULL_DIM_Z - 1);
  // Waterproof stone culvert bed (y = 0..2) and side lining (u = 28..30)
  boxU(0, 0, 0, 27, 2, FULL_DIM_Z - 1, P.plinthStone, 'stone');
  boxU(28, 0, 0, 30, ROAD_TOP_Y, FULL_DIM_Z - 1, P.plinthStone, 'stone');
  // Slotted wrought-iron drainage grates flush with threshold road deck (y = 11)
  clearU(0, ROAD_TOP_Y, 16, 25, ROAD_TOP_Y, 36);
  clearU(0, ROAD_TOP_Y, 118, 25, ROAD_TOP_Y, 138);
  clearU(0, ROAD_TOP_Y, 218, 25, ROAD_TOP_Y, 238);
  for (const [gz0, gz1] of [[16, 36], [118, 138], [218, 238]]) {
    for (let z = gz0; z <= gz1; z += 3) {
      boxU(0, ROAD_TOP_Y, z, 25, ROAD_TOP_Y, z + 1, P.wroughtIron, 'iron');
    }
    boxU(24, ROAD_TOP_Y, gz0, 25, ROAD_TOP_Y, gz1, P.wroughtIron, 'iron');
  }

  // -------------------------------------------------------------------------
  // 4. GUARDROOM BARBICAN INTERIOR & OAK PASSAGE DOORS
  // -------------------------------------------------------------------------
  clearU(84, 16, 40, 166, 108, 215);
  // Guardroom floor slab
  boxU(84, 12, 40, 166, 15, 215, P.plinthStone, 'stone');
  // Guardroom access doorway opening onto central passage (z = 108..148, y = 12..56)
  clearU(64, 12, 112, 84, 54, 144);
  boxU(65, 12, 112, 68, 52, 144, P.oakTimber, 'timber');
  boxU(64, 24, 112, 69, 26, 144, P.wroughtIron, 'iron');
  boxU(64, 42, 112, 69, 44, 144, P.wroughtIron, 'iron');

  // -------------------------------------------------------------------------
  // 5. ARCHITECTURAL RELIEF: archRing & steppedPier ON FRONT, REAR & FLANK FACES
  // -------------------------------------------------------------------------
  const frontAshlar = bindFrameMaterial(wallFrame(g, 'front', 247), 'ashlar');
  const rearAshlar = bindFrameMaterial(wallFrame(g, 'rear', 8), 'ashlar');
  const flankFace = isWest ? 'left' : 'right';
  const flankPlane = isWest ? 6 : 185;
  const flankAshlar = bindFrameMaterial(wallFrame(g, flankFace, flankPlane), 'ashlar');

  // Flanking blind sally-port / guardroom relieving arches on front & rear tower faces
  const towerArchX = mapX(128);
  archRing(frontAshlar, {
    center: towerArchX,
    spring: 54,
    radius: 18,
    thickness: 5,
    depth: 8,
    stone: P.ashlarLight,
    joint: P.mortarJoint,
    key: P.ashlarLight,
  });
  archRing(rearAshlar, {
    center: towerArchX,
    spring: 54,
    radius: 18,
    thickness: 5,
    depth: 8,
    stone: P.ashlarLight,
    joint: P.mortarJoint,
    key: P.ashlarLight,
  });
  // Recessed arch niche & arrow slit inside tower front/rear blind arches
  clearU(118, 26, 236, 138, 66, 246);
  clearU(118, 26, 9, 138, 66, 19);
  clearU(127, 36, 215, 129, 60, 236);
  clearU(127, 36, 19, 129, 60, 40);
  boxU(128, 36, 232, 128, 60, 232, P.wroughtIron, 'iron');
  boxU(128, 36, 23, 128, 60, 23, P.wroughtIron, 'iron');

  // Outer flank wall relieving arch
  archRing(flankAshlar, {
    center: 128,
    spring: 54,
    radius: 22,
    thickness: 5,
    depth: 8,
    stone: P.ashlarLight,
    joint: P.mortarJoint,
    key: P.ashlarLight,
  });

  // Stepped buttress piers on front, rear, and outer flank walls
  for (const pu of [78, 174]) {
    const px = mapX(pu);
    steppedPier(frontAshlar, {
      center: px,
      base: 20,
      spring: 178,
      half: 5,
      stone: P.ashlarMid,
      trim: P.ashlarLight,
    });
    steppedPier(rearAshlar, {
      center: px,
      base: 20,
      spring: 178,
      half: 5,
      stone: P.ashlarMid,
      trim: P.ashlarLight,
    });
  }
  for (const pz of [24, 92, 164, 231]) {
    steppedPier(flankAshlar, {
      center: pz,
      base: 20,
      spring: 178,
      half: 4,
      stone: P.ashlarMid,
      trim: P.ashlarLight,
    });
  }

  // Upper lower-tier recessed guardhouse arrow-slit embrasures (y = 122..162) with subtle interior firelight
  for (const su of [110, 146]) {
    boxU(su - 4, 122, 246, su + 4, 160, 249, P.ashlarTrim, 'ashlar');
    clearU(su - 2, 126, 236, su + 2, 158, 250);
    clearU(su - 4, 141, 242, su + 4, 144, 250);
    boxU(su - 1, 132, 238, su + 1, 152, 239, P.lanternGlow, 'emissive_rune');
    boxU(su, 127, 244, su, 157, 244, P.wroughtIron, 'iron');

    boxU(su - 4, 122, 6, su + 4, 160, 9, P.ashlarTrim, 'ashlar');
    clearU(su - 2, 126, 5, su + 2, 158, 19);
    clearU(su - 4, 141, 5, su + 4, 144, 13);
    boxU(su - 1, 132, 16, su + 1, 152, 17, P.lanternGlow, 'emissive_rune');
    boxU(su, 127, 11, su, 157, 11, P.wroughtIron, 'iron');
  }

  // -------------------------------------------------------------------------
  // 6. PROJECTING MACHICOLATION CORBELS & MOLDED CORNICE BELT AT y = 12.0m (y = 172..191)
  // Full 192 x 256 upper cap ensuring seamless mate to upper tier at y = 12.0m.
  // -------------------------------------------------------------------------
  for (let u = 4; u <= 184; u += 12) {
    boxU(u - 2, 174, 248, u + 2, 181, 251, P.ashlarMid, 'ashlar');
    boxU(u - 2, 178, 250, u + 2, 185, 253, P.ashlarTrim, 'ashlar');
    boxU(u - 2, 174, 4, u + 2, 181, 7, P.ashlarMid, 'ashlar');
    boxU(u - 2, 178, 2, u + 2, 185, 5, P.ashlarTrim, 'ashlar');
  }
  boxU(0, 182, 4, 191, 185, 251, P.ashlarLow, 'ashlar');
  boxU(0, 186, 0, 191, 191, 255, P.ashlarLight, 'ashlar');
  // Re-clear portcullis hoist slot through y = 182..191 so portcullis passes into upper chamber
  clearU(0, 182, 196, ARCH_R + 2, 191, 204);

  options?.inspectGrid?.(g, `gatehouse_${side}_lower`);
  return finish(`${entryId}_${side}_lower`, _pbDownsampleGridSmart(g, 2), options);
}

function buildUpperHalfPart(side, P, options) {
  const isWest = side === 'west';
  const g = new VoxelCraftGrid(HALF_DIM_X, UPPER_DIM_Y, FULL_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...UPPER_MATERIAL_KEYS],
  });

  const mapX = (u) => (isWest ? HALF_DIM_X - 1 - u : u);
  const boxU = (u0, y0, z0, u1, y1, z1, col, mat) => {
    const xa = mapX(u0);
    const xb = mapX(u1);
    g.box(Math.min(xa, xb), y0, z0, Math.max(xa, xb), y1, z1, col, mat);
  };
  const clearU = (u0, y0, z0, u1, y1, z1) => {
    const xa = mapX(u0);
    const xb = mapX(u1);
    g.clearBox(Math.min(xa, xb), y0, z0, Math.max(xa, xb), y1, z1);
  };

  // -------------------------------------------------------------------------
  // 1. BASE CORNICE FOOTING & IVORY PLASTER UPPER BARBICAN GALLERY (local y = 0..104)
  // -------------------------------------------------------------------------
  // Full-extent base collar (y = 0..4, z = 0..255, u = 0..191) locking exact 12m x 16m bounds
  boxU(0, 0, 0, 191, 4, 255, P.ashlarLight, 'ashlar');

  // Central gatehouse bridge gallery (u = 0..71, z = 24..231, y = 5..64 -> world y = 12.3..16.0m)
  boxU(0, 5, 24, 71, 64, 231, P.ivoryPlaster, 'plaster');
  clearU(0, 8, 34, 68, 58, 221); // Hollow portcullis winch chamber inside upper bridge

  // Oak timber horizontal belt courses & pilasters on central gallery
  boxU(0, 5, 23, 71, 8, 232, P.oakTimber, 'timber');
  boxU(0, 58, 23, 71, 61, 232, P.oakTimber, 'timber');
  for (const tu of [0, 32, 64]) {
    boxU(tu, 5, 23, Math.min(71, tu + 3), 61, 26, P.oakTimber, 'timber');
    boxU(tu, 5, 229, Math.min(71, tu + 3), 61, 232, P.oakTimber, 'timber');
  }

  // Portcullis winch axle & brass drum inside central upper gallery above z = 200
  boxU(0, 38, 198, 56, 42, 202, P.oakTimber, 'timber');
  boxU(4, 36, 196, 22, 44, 204, P.castBrass, 'brass');
  boxU(34, 36, 196, 52, 44, 204, P.castBrass, 'brass');

  // Machicolation corbels & crenellated parapet topping central gallery (y = 62..88 -> world 17.5m)
  for (let u = 4; u <= 68; u += 10) {
    boxU(u - 2, 56, 18, u + 2, 64, 24, P.ashlarTrim, 'ashlar');
    boxU(u - 2, 56, 231, u + 2, 64, 237, P.ashlarTrim, 'ashlar');
  }
  boxU(0, 62, 18, 71, 65, 237, P.ashlarLight, 'ashlar');
  // Orthogonal stone flagstone rampart paving across central bridge roof deck (y = 66)
  boxU(0, 66, 27, 71, 66, 228, P.rampartDeck, 'ashlar');
  boxU(0, 66, 27, 71, 66, 33, P.rampartBorder, 'stone');
  boxU(0, 66, 222, 71, 66, 228, P.rampartBorder, 'stone');
  // Raised timber-and-slate portcullis winch house skylight hood over hoist slot (u = 0..26, z = 186..214)
  boxU(0, 67, 186, 26, 79, 214, P.ashlarMid, 'ashlar');
  boxU(0, 67, 185, 27, 79, 188, P.oakTimber, 'timber');
  boxU(0, 67, 212, 27, 79, 215, P.oakTimber, 'timber');
  boxU(24, 67, 185, 27, 79, 215, P.oakTimber, 'timber');
  boxU(8, 71, 184, 18, 76, 186, P.lanternGlow, 'emissive_rune');
  boxU(8, 71, 214, 18, 76, 216, P.lanternGlow, 'emissive_rune');
  for (let dy = 0; dy <= 7; dy += 1) {
    boxU(0, 80 + dy, 184 + dy, 28 - dy, 80 + dy, 216 - dy, dy >= 6 ? P.terracottaTile : P.slateTile, 'tile');
  }
  // Flanking rampart brass-capped iron signal braziers on central deck
  for (const bz of [56, 152]) {
    boxU(50, 67, bz - 5, 62, 73, bz + 5, P.ashlarTrim, 'ashlar');
    boxU(52, 74, bz - 3, 60, 77, bz + 3, P.wroughtIron, 'iron');
    boxU(53, 76, bz - 2, 59, 80, bz + 2, P.lanternGlow, 'emissive_rune');
  }
  // Parapet breastwork & merlons with arrow-slit loopholes along front & rear bridge walls
  boxU(0, 67, 19, 71, 74, 26, P.ashlarMid, 'ashlar');
  boxU(0, 67, 229, 71, 74, 236, P.ashlarMid, 'ashlar');
  for (const [m0, m1] of [[4, 24], [38, 58]]) {
    const mc = Math.floor((m0 + m1) * 0.5);
    boxU(m0, 75, 19, m1, 85, 26, P.ashlarMid, 'ashlar');
    clearU(mc - 1, 77, 19, mc + 1, 83, 26);
    boxU(m0 - 1, 86, 18, m1 + 1, 87, 27, P.ashlarTrim, 'ashlar');
    boxU(m0, 75, 229, m1, 85, 236, P.ashlarMid, 'ashlar');
    clearU(mc - 1, 77, 229, mc + 1, 83, 236);
    boxU(m0 - 1, 86, 228, m1 + 1, 87, 237, P.ashlarTrim, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 2. FLANKING BARBICAN WATCHTOWER UPPER STORIES (u = 72..183, z = 18..237, y = 5..104)
  // -------------------------------------------------------------------------
  boxU(72, 5, 18, 183, 104, 237, P.ivoryPlaster, 'plaster');
  boxU(181, 5, 18, 183, 104, 237, P.ivoryPlasterSide, 'plaster');
  clearU(84, 8, 30, 171, 96, 225); // Hollow watchtower upper chamber

  // Dressed ashlar corner quoins & timber belt framing on watchtower
  for (let y = 8; y < 100; y += 12) {
    const w = ((y - 8) / 12) % 2 === 0 ? 10 : 6;
    boxU(72, y, 17, 72 + w, y + 7, 26, P.ashlarLight, 'ashlar');
    boxU(183 - w, y, 17, 183, y + 7, 26, P.ashlarLight, 'ashlar');
    boxU(72, y, 229, 72 + w, y + 7, 238, P.ashlarLight, 'ashlar');
    boxU(183 - w, y, 229, 183, y + 7, 238, P.ashlarLight, 'ashlar');
  }
  boxU(71, 52, 17, 184, 56, 238, P.ashlarLight, 'ashlar');
  boxU(71, 98, 16, 184, 104, 239, P.ashlarLight, 'ashlar');

  // -------------------------------------------------------------------------
  // 3. GLOWING CLERESTORY WINDOWS (`windowBay` from VoxelV3SurfaceCraft)
  // -------------------------------------------------------------------------
  // Outer flank (+X/-X) pilasters, timber bands & recessed shuttered glowing windows (u = 181..185)
  boxU(181, 5, 22, 185, 9, 233, P.ashlarSideTrim, 'ashlar');
  boxU(181, 52, 22, 185, 56, 233, P.oakTimber, 'timber');
  for (const tz of [40, 126, 212]) boxU(181, 8, tz, 185, 100, tz + 4, P.oakTimber, 'timber');
  for (const wz of [72, 162]) {
    for (const wy of [18, 64]) {
      // Draw outer oak frame & projecting stone sill FIRST
      boxU(180, wy - 2, wz - 2, 186, wy, wz + 22, P.ashlarSideTrim, 'ashlar');
      boxU(181, wy, wz, 185, wy + 24, wz + 20, P.oakTimber, 'timber');
      // Open flanking timber shutters
      boxU(183, wy + 1, wz - 7, 185, wy + 23, wz - 1, P.shutterWood, 'timber');
      boxU(183, wy + 1, wz + 21, 185, wy + 23, wz + 27, P.shutterWood, 'timber');
      // Carve recessed window opening AFTER outer frame
      clearU(178, wy + 3, wz + 3, 186, wy + 21, wz + 17);
      // Place 2-vox luminous backing behind 2-vox mullions so 2x downsampling stays vivid & sharp
      boxU(180, wy + 3, wz + 3, 182, wy + 21, wz + 17, P.lanternGlow, 'emissive_rune');
      boxU(183, wy + 3, wz + 9, 184, wy + 21, wz + 11, P.oakTimber, 'timber');
      boxU(183, wy + 11, wz + 3, 184, wy + 13, wz + 17, P.oakTimber, 'timber');
    }
  }
  // Central bridge clerestory windows (front & rear)
  for (const wu of [20, 50]) {
    const wx = mapX(wu);
    windowBay(g, wx, 20, 231, P.oakTimber, P.shutterWood, 1);
    windowBay(g, wx, 20, 24, P.oakTimber, P.shutterWood, -1);
  }
  // Watchtower upper gallery clerestory windows (lower & upper stories, front & rear)
  for (const wu of [104, 152]) {
    const wx = mapX(wu);
    windowBay(g, wx, 18, 237, P.oakTimber, P.shutterWood, 1);
    windowBay(g, wx, 64, 237, P.oakTimber, P.shutterWood, 1);
    windowBay(g, wx, 18, 18, P.oakTimber, P.shutterWood, -1);
    windowBay(g, wx, 64, 18, P.oakTimber, P.shutterWood, -1);
  }

  // Normalize any `emissive_glass` material cells written by `windowBay` to canonical `emissive_rune`
  normalizeEmissiveMaterialKey(g);

  // -------------------------------------------------------------------------
  // 4. HIPPED SLATE/TERRACOTTA WATCHTOWER ROOF (`lockRoof`, ~41 deg pitch, peak y = 22.0m)
  // -------------------------------------------------------------------------
  const roofXa = mapX(74);
  const roofXb = mapX(181);
  const rx0 = Math.min(roofXa, roofXb);
  const rx1 = Math.max(roofXa, roofXb);
  lockRoof(g, {
    x0: rx0,
    x1: rx1,
    z0: 20,
    z1: 235,
    plate: 103,
    rise: 49,
    hip: true,
    kick: 2,
    sag: 0,
    cover: P.roofTileFn,
    wall: P.ivoryPlaster,
    over: 7,
  });

  // Brass ridge cresting & anchored spire finials peaking at exact local y = 159 (world y = 22.0m)
  const ridgeX = Math.floor((rx0 + rx1) * 0.5);
  g.box(ridgeX - 2, 151, 86, ridgeX + 2, 154, 169, P.castBrass, 'brass');
  for (const fz of [90, 128, 165]) {
    g.box(ridgeX - 2, 150, fz - 2, ridgeX + 2, 155, fz + 2, P.castBrass, 'brass');
    g.box(ridgeX - 1, 156, fz - 1, ridgeX + 1, 159, fz + 1, P.castBrass, 'brass');
  }

  options?.inspectGrid?.(g, `gatehouse_${side}_upper`);
  return finish(`${entryId}_${side}_upper`, _pbDownsampleGridSmart(g, 2), options);
}

function buildPortcullisPart(P, options) {
  // Heavy wrought-iron & forged-metal portcullis lattice spanning the 8m gate throat
  // 124 x 96 x 8 voxels (7.75m W x 6.0m H x 0.5m D) at localOffset { x: 0, y: 4.5, z: 4.5 }
  const pw = 124;
  const ph = 96;
  const pd = 8;
  const g = new VoxelCraftGrid(pw, ph, pd, {
    voxelSizeMeters: VS,
    materialKeys: ['iron', 'forged_metal', 'brass', 'timber'],
  });

  // Heavy oak & iron top header beam and side stiles
  g.box(0, ph - 8, 1, pw - 1, ph - 1, pd - 2, P.oakTimber, 'timber');
  g.box(0, ph - 9, 0, pw - 1, ph - 7, pd - 1, P.wroughtIron, 'iron');
  g.box(0, 6, 0, 4, ph - 1, pd - 1, P.wroughtIron, 'iron');
  g.box(pw - 5, 6, 0, pw - 1, ph - 1, pd - 1, P.wroughtIron, 'iron');

  // Vertical forged-metal portcullis bars spaced every 10 voxels (0.625m) with bottom spikes
  for (let x = 11; x <= pw - 12; x += 10) {
    g.box(x - 1, 8, 1, x + 1, ph - 7, pd - 2, P.forgedMetal, 'forged_metal');
    // Tapered downward iron spikes (y = 0..7)
    g.box(x - 1, 4, 2, x + 1, 7, pd - 3, P.forgedMetal, 'forged_metal');
    g.box(x, 0, 3, x, 3, pd - 4, P.forgedMetal, 'forged_metal');
  }

  // Horizontal wrought-iron lattice cross-rails spaced every 14 voxels (0.875m)
  for (let y = 12; y <= ph - 14; y += 14) {
    g.box(2, y, 0, pw - 3, y + 3, pd - 1, P.wroughtIron, 'iron');
    // Brass rivet bosses at vertical/horizontal lattice intersections
    for (let x = 11; x <= pw - 12; x += 10) {
      g.box(x, y + 1, 0, x, y + 2, 0, P.castBrass, 'brass');
      g.box(x, y + 1, pd - 1, x, y + 2, pd - 1, P.castBrass, 'brass');
    }
  }

  // Dual brass hoisting shackle rings on top header
  for (const sx of [32, pw - 33]) {
    g.box(sx - 3, ph - 6, 0, sx + 3, ph - 1, pd - 1, P.castBrass, 'brass');
  }

  options?.inspectGrid?.(g, 'kp_inner_gate_portcullis');
  return finish(`${entryId}_kp_inner_gate_portcullis`, _pbDownsampleGridSmart(g, 2), options);
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const ox = part.localOffset.x;
    const oy = part.localOffset.y;
    const oz = part.localOffset.z;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }

  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();

  const westLower = buildLowerHalfPart('west', P, options);
  const eastLower = buildLowerHalfPart('east', P, options);
  const westUpper = buildUpperHalfPart('west', P, options);
  const eastUpper = buildUpperHalfPart('east', P, options);
  const portcullis = buildPortcullisPart(P, options);

  const specs = [
    {
      name: 'gatehouse_west_lower',
      localOffset: { x: -6, y: 0, z: 0 },
      handle: westLower,
      isKinetic: false,
    },
    {
      name: 'gatehouse_east_lower',
      localOffset: { x: 6, y: 0, z: 0 },
      handle: eastLower,
      isKinetic: false,
    },
    {
      name: 'gatehouse_west_upper',
      localOffset: { x: -6, y: 12, z: 0 },
      handle: westUpper,
      isKinetic: false,
    },
    {
      name: 'gatehouse_east_upper',
      localOffset: { x: 6, y: 12, z: 0 },
      handle: eastUpper,
      isKinetic: false,
    },
    {
      name: 'kp_inner_gate_portcullis',
      localOffset: { x: 0, y: 4.5, z: 4.5 },
      handle: portcullis,
      isKinetic: true,
    },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: s.isKinetic,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    isObject3D: true,
    type: 'Group',
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds,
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
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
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
    isDisposed() {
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[24,22,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":9.6,"hz":6.4,"floorY":0,"ceiling":18.7}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
