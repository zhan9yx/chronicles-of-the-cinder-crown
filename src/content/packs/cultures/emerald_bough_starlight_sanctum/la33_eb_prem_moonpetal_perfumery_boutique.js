/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/la33_eb_prem_moonpetal_perfumery_boutique.js
 * Unified Single Gold Version (Batch L2-Arch #28) — Emerald Bough Capital Street Boutique:
 * `c4_eb_prem_moonpetal_perfumery_boutique` (Moonpetal Perfumery Boutique / 月瓣香水精品坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `iron`,
 *   `foliage`, `glaze`, `emissive_lamp`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across slope-ready
 *   mossy-moonstone plinth (`GRADE = 16`, `minY = -1.0m`), dressed moonstone lower ashlar,
 *   alternating corner quoins, ivory lime-plaster 2F, carved heartwood timber framing,
 *   front floral pergola with twin projecting glazed petal-dome perfume showcases, 2F floral
 *   balcony, west trellised dry flower-maceration basin (`fluidContainers` + `fluidSources`,
 *   0 baked water voxels), east copper-and-silver hydrosol distillation terrace with true hollow
 *   through-flue chimney, rear conservatory bay + service door, and emerald scale-tile pitched roof.
 * - Zero occluded glazing (`0` occluded glass panes) and zero floating/shifted cloth (`0.00` vox
 *   pin gap on forged-iron crossbars with brass suspension collars, no post-build bandaid hacks).
 * - Preserves slope-ready `ORIGIN_Y = -1.0m` buffer Y-shift (`groundOffsetY = 0`), reconciled
 *   `interactionSockets` + `atomicSpec.ports` (`storageProfile.slots === 12`), `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c4_eb_prem_moonpetal_perfumery_boutique';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 200;
const DIM_Y = 188;
const DIM_Z = 176;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS); // -1.0m slope-ready foundation skirt

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

// Main boutique shell bounds (voxels)
const A = 36;
const B = 156;
const C = 32;
const D = 122;
const MID_X = 96;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

// Symmetric plinth footprint X: 20..176 (center 98.5 -> 9.8125m), Z: 20..150 (center 85.5 -> 8.1875m)
const PLINTH_X0 = 20;
const PLINTH_X1 = 176;
const PLINTH_Z0 = 20;
const PLINTH_Z1 = 150;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r4((FLOOR2 - FLOOR1) * VS); // 2.8125m
const H2_M = r4((PLATE - FLOOR2) * VS); // 2.375m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// West (-X) dry moonstone & copper flower-maceration / condenser basin (ZERO baked water voxels)
// Cavity voxel bounds: x = 23..33, y = 21..27, z = 61..89
const FLOWER_MACERATION_BASIN = Object.freeze({
  id: 'boutique_flower_maceration_condenser_basin',
  kind: 'dry_moonstone_copper_maceration_basin',
  floorY: 0.3125,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([-4.4063, 0.5, -0.7188]),
  sizeMeters: Object.freeze([0.625, 0.375, 1.75]),
  boundsMeters: Object.freeze({
    minX: -4.7188,
    maxX: -4.0938,
    minY: 0.3125,
    maxY: 0.6875,
    minZ: -1.5938,
    maxZ: 0.1563,
  }),
  inletMeters: Object.freeze({ x: -4.0938, y: 1.0, z: -1.2188, width: 0.1875, direction: '-X' }),
  outletMeters: Object.freeze({ x: -4.4063, y: 0.3125, z: -0.2188, width: 0.1875, direction: '-Y' }),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c4_eb_prem_moonpetal_perfumery_boutique_basin',
    kind: 'dry_moonstone_copper_maceration_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: 0.6875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c4_eb_prem_moonpetal_perfumery_boutique_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -4.4063, y: 0.6875, z: -0.7188 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
      }),
      Object.freeze({
        id: 'c4_eb_prem_moonpetal_perfumery_boutique_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -4.1563, y: 0.9375, z: -1.2813 }),
        normal: Object.freeze({ x: -1, y: -0.35, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_condenser_spout_inlet',
    kind: 'spout_inlet',
    containerId: 'c4_eb_prem_moonpetal_perfumery_boutique_basin',
    flowRateLs: 0.85,
    localPos: Object.freeze({ x: -4.1563, y: 0.9375, z: -1.2813 }),
    normal: Object.freeze({ x: -1, y: -0.35, z: 0 }),
    radiusM: 0.12,
  }),
]);

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'east_distillation_warm_furnace',
      roomId: 'perfumery_display_hall_1f',
      positionMeters: Object.freeze([4.0938, 0.875, -0.7188]),
      flueExitMeters: Object.freeze([4.0938, 8.75, -0.7188]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'porch_petal_windchime_west', kind: 'swaying_petal_windchime', pivotMeters: [-1.5, 2.875, 3.3125], axis: 'z', amplitudeDeg: 6.5 }),
  Object.freeze({ id: 'porch_petal_windchime_east', kind: 'swaying_petal_windchime', pivotMeters: [1.25, 2.875, 3.3125], axis: 'z', amplitudeDeg: 6.5 }),
  Object.freeze({ id: 'boutique_perfumery_signboard', kind: 'swaying_shop_signboard', pivotMeters: [-2.625, 2.625, 3.5], axis: 'z', amplitudeDeg: 5.0 }),
  Object.freeze({ id: 'porch_starlight_lantern', kind: 'swaying_starlight_lantern', pivotMeters: [-0.125, 2.75, 3.25], axis: 'x', amplitudeDeg: 4.5 }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.8125,
  depthM: 8.3125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'floral_pergola_twin_bay_boutique_facade',
      planeCoordM: 4.1563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'moonstone_quoin_and_heartwood_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'conservatory_bay_and_service_alley_facade',
      planeCoordM: -4.1563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'moonstone_quoin_and_heartwood_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'trellised_wisteria_maceration_cloister_side',
      planeCoordM: -4.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'moonstone_quoin_and_trellis_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'copper_hydrosol_distillation_terrace_side',
      planeCoordM: 4.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.3125,
      flushFace: false,
      cornerType: 'moonstone_quoin_and_chimney_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_moonstone_floral_arch_entry',
      at: Object.freeze([0, 0.3125, 3.25]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0.3125,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_moonpetal_perfumery_boutique',
      minX: -4.9063,
      maxX: 4.9063,
      minZ: -4.1563,
      maxZ: 4.1563,
      baseY: -1.0,
      topY: 0.3125,
      profile: 'slope_ready_mossy_moonstone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'moonstone_lower_ashlar_and_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([-1.0, 3.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ivory_moon_plaster_and_heartwood_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_pale_plaster_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.125, 5.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_pergola_starlight_lantern',
      kind: 'hanging_starlight_lantern',
      at: Object.freeze([-0.1563, 2.5, 3.1563]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_boutique_perfumery_signboard',
      kind: 'bracketed_signboard',
      at: Object.freeze([-2.0, 2.5, 3.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_west_condenser_spout',
      kind: 'fluid_spout',
      at: Object.freeze([-4.1563, 0.9375, -1.2813]),
      normal: Object.freeze([-1, -0.35, 0]),
      clearanceM: 0.9375,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '月瓣香水精品坊',
  nameEn: 'Moonpetal Perfumery Boutique',
  lore: '翠枝星光圣所林荫商街上的月白雕木花棚香水精品坊，正立面嵌双座琉璃花瓣穹顶橱窗与雕花招牌，西侧紫丁香月光兰花廊下凿干月白石铜镶鲜花冷浸池，东侧设铜银蒸馏花露台与直通铜烟帽的精油蒸馏温炉。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'concord_emerald_bough',
  buildingRole: 'moonpetal_perfumery_boutique',
  massingTopology: 'gable_pergola_boutique',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  primaryWidthM: 9.8125,
  primaryDepthM: 8.3125,
  primaryWallHeightM: 5.5,
  doorClearWidthM: 1.75,
  doorClearHeightM: 2.375,
  waterBasin: FLOWER_MACERATION_BASIN,
  facilities: FACILITIES,
  frontageSpec,
  tags: Object.freeze([
    'culture_concord_emerald_bough',
    'building',
    'leasable_premises',
    'perfumery_boutique',
    'moonpetal_glass',
    'distillation_still',
    'la33',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  entryId,
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'perfumery_display_hall_1f',
      name: '一层月瓣香氛展陈主厅',
      floor: 1,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.5625, y: 0.3125, z: -3.0 }),
        max: Object.freeze({ x: 3.3125, y: 3.0625, z: 2.0 }),
      }),
    }),
    Object.freeze({
      id: 'essence_blending_loft_2f',
      name: '二层花露调香研习阁',
      floor: 2,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: -3.5625, y: 3.125, z: -3.0 }),
        max: Object.freeze({ x: 3.3125, y: 5.5, z: 2.0 }),
      }),
    }),
  ]),
  portals: Object.freeze([
    Object.freeze({
      id: 'south_moonstone_floral_arch_entry',
      fromRoom: 'exterior',
      toRoom: 'perfumery_display_hall_1f',
      centerMeters: Object.freeze([-0.1563, 1.5, 2.2188]),
      widthM: 1.75,
      heightM: 2.375,
    }),
  ]),
  waterBasins: Object.freeze([FLOWER_MACERATION_BASIN]),
  facilities: FACILITIES,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9063 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0063 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9063 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_site_inscription_clue',
    kind: 'clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.8831, y: 0.9, z: 0.2012 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.8831, y: 0.9, z: -0.4988 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8831, y: 0.9, z: 0.2012 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -0.0481 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -0.7481 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0303, y: 0, z: -0.0481 }), yaw: 6.2832 }),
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
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.4063, y: 0.6, z: 0.55 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.4063, y: 0.6, z: -0.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.4063, y: 0.6, z: 0.55 }), yaw: 6.2832 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'moonpetal_perfumery_boutique',
  storageProfile: Object.freeze({
    kind: 'perfumery_supply_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([0, 0, 4.0063]),
    }),
    Object.freeze({
      id: 'site_inscription_clue',
      kind: 'clue',
      socket: 'sock_site_inscription_clue',
      at: Object.freeze([-0.8831, 0.9, -0.4988]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      at: Object.freeze([1.0303, 0, -0.7481]),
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
      at: Object.freeze([-4.4063, 0.6, -0.25]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

// Orthogonal face-tangent painter helper (eliminates barcode striping on side returns)
function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function createPalette() {
  return {
    mossPlinthXY: orthoPaint('ashlar', 0x5c7468, 'xy', { courseH: 6, blockW: 14 }),
    mossPlinthZY: orthoPaint('ashlar', 0x5c7468, 'zy', { courseH: 6, blockW: 14 }),
    mossPlinthXZ: orthoPaint('ashlar', 0x677f73, 'xz', { blockW: 10, blockD: 10 }),
    mossTrimXY: orthoPaint('ashlar', 0x7c9588, 'xy', { courseH: 5, blockW: 12 }),
    mossTrimZY: orthoPaint('ashlar', 0x7c9588, 'zy', { courseH: 5, blockW: 12 }),
    mossTrimFlat: 0x7c9588,
    moonStoneXY: orthoPaint('ashlar', 0xd6e2dc, 'xy', { courseH: 7, blockW: 16 }),
    moonStoneZY: orthoPaint('ashlar', 0xd6e2dc, 'zy', { courseH: 7, blockW: 16 }),
    moonStoneXZ: orthoPaint('ashlar', 0xdde7e2, 'xz', { blockW: 10, blockD: 10 }),
    moonQuoin: orthoPaint('ashlar', 0xe5eee9, 'xy', { courseH: 5, blockW: 10 }),
    moonPlasterXY: orthoPaint('plaster', 0xf0f6f2, 'xy', { variance: 0.065 }),
    moonPlasterZY: orthoPaint('plaster', 0xf0f6f2, 'zy', { variance: 0.065 }),
    moonPlasterFlat: 0xeef5f1,
    heartwoodXY: orthoPaint('timber', 0x573923, 'xy'),
    heartwoodZY: orthoPaint('timber', 0x573923, 'zy'),
    heartwoodFlat: 0x573923,
    warmOakXZ: orthoPaint('timber', 0x8c633f, 'xz'),
    warmOakFlat: 0x8c633f,
    emeraldTile: orthoPaint('tile', 0x247861, 'xz', { courseH: 4, blockW: 8 }),
    emeraldDark: orthoPaint('tile', 0x1b5c4b, 'xz', { courseH: 4, blockW: 8 }),
    emeraldBright: 0x339377,
    vineLeaf: paint('plaster', 0x3a8a56, { variance: 0.08 }),
    vineDeep: paint('plaster', 0x2b6e44, { variance: 0.07 }),
    lilacBloom: paint('silk', 0xb682f2, { variance: 0.06 }),
    moonOrchid: paint('silk', 0xdcc0ff, { variance: 0.05 }),
    rosePetal: paint('silk', 0xf084b8, { variance: 0.06 }),
    copperMetal: paint('metal', 0xc48546),
    copperDark: 0x996331,
    silverMetal: paint('metal', 0xc8d2da),
    ironDark: 0x2d343d,
    crystalTint: 0x9fd2f0,
    starlightHex: 0xebd6ff,
    warmEmberHex: 0xff9f40,
    warmLanternHex: 0xffe09c,
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Wall support brackets
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironDark, MAT_IRON);
  // Horizontal iron rod across full banner width
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironDark, MAT_IRON);
  // Brass suspension collars at exact cloth pin points (t = -0.4, 0, +0.4)
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.copperMetal, MAT_BRASS);
  }
}

function carveMullionedWindow(g, face, plane, uCenter, vBottom, halfW, height, P, glassSpecs, opts = {}) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const clearIn = opts.clearIn ?? -7;
  const clearOut = opts.clearOut ?? 2;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBottom + height;

  // 1. Frame outer surround first (sill, corbels, jambs, hood lintel)
  wf(u0 - 3, vBottom - 2, -2, u1 + 3, vBottom - 1, 3, P.heartwoodFlat, MAT_TIMBER);
  wf(u0 - 2, vBottom - 4, 1, u0, vBottom - 3, 2, P.mossTrimFlat, MAT_ASHLAR);
  wf(u1, vBottom - 4, 1, u1 + 2, vBottom - 3, 2, P.mossTrimFlat, MAT_ASHLAR);
  wf(u0 - 2, vBottom, -1, u0 - 1, v1, 2, P.moonQuoin, MAT_ASHLAR);
  wf(u1 + 1, vBottom, -1, u1 + 2, v1, 2, P.moonQuoin, MAT_ASHLAR);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 3, P.moonQuoin, MAT_ASHLAR);
  wf(uCenter - 2, v1 + 2, 1, uCenter + 2, v1 + 4, 4, P.copperMetal, MAT_BRASS);

  // Optional floral sill planter strictly <= vBottom - 1 (zero glass occlusion!)
  if (opts.flowerBox) {
    wf(u0 - 1, vBottom - 5, 2, u1 + 1, vBottom - 3, 5, P.warmOakFlat, MAT_TIMBER);
    wf(u0, vBottom - 2, 3, u1, vBottom - 1, 5, P.vineLeaf, MAT_FOLIAGE);
    for (let fu = u0 + 1; fu <= u1 - 1; fu += 3) {
      wf(fu, vBottom - 2, 4, fu + 1, vBottom - 1, 5, fu % 2 === 0 ? P.lilacBloom : P.rosePetal, MAT_FOLIAGE);
    }
  }

  // 2. Carve full unobstructed cavity AFTER frame
  const p0 = side ? [plane + sign * clearIn, vBottom, u0] : [u0, vBottom, plane + sign * clearIn];
  const p1 = side ? [plane + sign * clearOut, v1, u1] : [u1, v1, plane + sign * clearOut];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Outer timber cross-mullions flush at outer wall face (d = 0..1), strictly clear of glass plane at d = -3
  const vMid = Math.round((vBottom + v1) * 0.5);
  wf(uCenter, vBottom, 0, uCenter, v1, 1, P.heartwoodFlat, MAT_TIMBER);
  wf(u0, vMid, 0, u1, vMid, 1, P.heartwoodFlat, MAT_TIMBER);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3
  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBottom + height * 0.5,
    d: -3,
    size: [r4((halfW * 2 - 1) * VS), r4((height - 1) * VS)],
    tint: opts.tint ?? 0xd8e8ff,
  });
}

function buildPlinthAndShell(g, P) {
  // Deep slope-ready mossy-moonstone foundation (y=0..GRADE-1 -> minY = -1.0m)
  clampBox(g, PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE - 1, PLINTH_Z1, P.mossPlinthXZ, MAT_STONE);
  // Orthogonal side facings on the plinth for rich ashlar coursing
  clampBox(g, PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE - 1, PLINTH_Z0 + 1, P.mossPlinthXY, MAT_STONE);
  clampBox(g, PLINTH_X0, 0, PLINTH_Z1 - 1, PLINTH_X1, GRADE - 1, PLINTH_Z1, P.mossPlinthXY, MAT_STONE);
  clampBox(g, PLINTH_X0, 0, PLINTH_Z0, PLINTH_X0 + 1, GRADE - 1, PLINTH_Z1, P.mossPlinthZY, MAT_STONE);
  clampBox(g, PLINTH_X1 - 1, 0, PLINTH_Z0, PLINTH_X1, GRADE - 1, PLINTH_Z1, P.mossPlinthZY, MAT_STONE);

  // Raised mossy-stone terrace & moonstone coping
  clampBox(g, 22, GRADE, 22, 174, FLOOR1 - 2, 148, P.mossTrimXY, MAT_STONE);
  clampBox(g, 24, FLOOR1 - 1, 24, 172, FLOOR1, 144, P.moonStoneXZ, MAT_ASHLAR);
  clampBox(g, A + 1, FLOOR1, C + 1, B - 1, FLOOR1, D - 1, P.warmOakXZ, MAT_TIMBER);

  // Subtle creeping moss accents along plinth step corners (cause-driven weathering)
  for (const [mx, mz] of [[24, 144], [170, 144], [24, 24], [170, 24]]) {
    clampBox(g, mx - 2, GRADE - 2, mz - 2, mx + 2, GRADE + 1, mz + 2, P.vineDeep, MAT_FOLIAGE);
  }

  // Front (+Z) carved moonstone steps up to floral pergola deck
  clampBox(g, MID_X - 24, GRADE, 142, MID_X + 24, GRADE + 1, 150, P.moonStoneXZ, MAT_ASHLAR);
  clampBox(g, MID_X - 20, GRADE + 2, 136, MID_X + 20, GRADE + 3, 143, P.moonStoneXZ, MAT_ASHLAR);
  clampBox(g, MID_X - 22, FLOOR1 - 1, D, MID_X + 22, FLOOR1, 138, P.warmOakXZ, MAT_TIMBER);
  // Step cheek stone curbs
  clampBox(g, MID_X - 26, GRADE, 138, MID_X - 23, FLOOR1 + 1, 150, P.moonStoneZY, MAT_ASHLAR);
  clampBox(g, MID_X + 23, GRADE, 138, MID_X + 26, FLOOR1 + 1, 150, P.moonStoneZY, MAT_ASHLAR);

  // 1F moonstone walls (5-voxel thickness, orthogonal xy/zy painters)
  clampBox(g, A, FLOOR1, C, B, FLOOR2, C + 4, P.moonStoneXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR1, D - 4, B, FLOOR2, D, P.moonStoneXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR1, C, A + 4, FLOOR2, D, P.moonStoneZY, MAT_ASHLAR);
  clampBox(g, B - 4, FLOOR1, C, B, FLOOR2, D, P.moonStoneZY, MAT_ASHLAR);

  // 2F ivory lime-plaster walls (5-voxel thickness, orthogonal xy/zy painters)
  clampBox(g, A, FLOOR2 + 1, C, B, PLATE, C + 4, P.moonPlasterXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, D - 4, B, PLATE, D, P.moonPlasterXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, C, A + 4, PLATE, D, P.moonPlasterZY, MAT_PLASTER);
  clampBox(g, B - 4, FLOOR2 + 1, C, B, PLATE, D, P.moonPlasterZY, MAT_PLASTER);

  // Alternating moonstone corner quoins on 1F & heartwood corner timber posts on 2F
  for (const [qx, qz] of [[A - 2, C - 2], [B - 3, C - 2], [A - 2, D - 3], [B - 3, D - 3]]) {
    for (let y = FLOOR1; y <= FLOOR2 - 3; y += 6) {
      const longQ = ((y - FLOOR1) / 6) % 2 === 0;
      const pad = longQ ? 1 : 0;
      clampBox(g, qx - pad, y, qz - pad, qx + 5 + pad, Math.min(FLOOR2 - 2, y + 4), qz + 5 + pad, P.moonQuoin, MAT_ASHLAR);
    }
    clampBox(g, qx, FLOOR2 - 1, qz, qx + 5, PLATE + 1, qz + 5, P.heartwoodFlat, MAT_TIMBER);
  }

  // Moulded heartwood timber belt courses & corbeled eave brackets
  for (const yBand of [FLOOR2 - 1, PLATE - 2]) {
    clampBox(g, A - 2, yBand, C - 2, B + 2, yBand + 1, C + 1, P.heartwoodXY, MAT_TIMBER);
    clampBox(g, A - 2, yBand, D - 1, B + 2, yBand + 1, D + 2, P.heartwoodXY, MAT_TIMBER);
    clampBox(g, A - 2, yBand, C - 2, A + 1, yBand + 1, D + 2, P.heartwoodZY, MAT_TIMBER);
    clampBox(g, B - 1, yBand, C - 2, B + 2, yBand + 1, D + 2, P.heartwoodZY, MAT_TIMBER);
  }
  // Exposed timber corbel brackets under 2F belt & eave plate
  for (let cx = A + 10; cx <= B - 10; cx += 12) {
    clampBox(g, cx, PLATE - 5, D + 1, cx + 1, PLATE - 3, D + 3, P.heartwoodFlat, MAT_TIMBER);
    clampBox(g, cx, PLATE - 5, C - 3, cx + 1, PLATE - 3, C - 1, P.heartwoodFlat, MAT_TIMBER);
  }

  // 2F oak floor slab + NW interior stair opening
  clampBox(g, A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, P.warmOakXZ, MAT_TIMBER);
  g.clearBox(A + 7, FLOOR2 - 1, C + 7, A + 24, FLOOR2 + 1, C + 40);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + 1 + i * 3;
    const sz = C + 38 - i * 2;
    clampBox(g, A + 8, sy, sz, A + 21, sy + 2, sz + 3, P.heartwoodFlat, MAT_TIMBER);
  }

  // Main South (+Z) entry portal cutout (unobstructed 1.75m x 2.375m)
  g.clearBox(MID_X - 14, FLOOR1 + 1, D - 6, MID_X + 14, FLOOR1 + 38, D + 3);
}

function buildFrontPergolaAndPetalShowcases(g, P, glassSpecs) {
  const front = semanticWallFrame(g, 'front', D, MAT_ASHLAR);

  for (const cx of [A + 12, MID_X - 19, MID_X + 19, B - 12]) {
    steppedPier(front, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStoneXY,
      trim: P.heartwoodFlat,
    });
  }

  // Main floral arch ring with recessed dark timber portal jambs
  clampBox(g, MID_X - 16, FLOOR1 + 1, D - 5, MID_X - 15, FLOOR1 + 36, D + 1, P.heartwoodFlat, MAT_TIMBER);
  clampBox(g, MID_X + 15, FLOOR1 + 1, D - 5, MID_X + 16, FLOOR1 + 36, D + 1, P.heartwoodFlat, MAT_TIMBER);
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + 26,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: P.moonQuoin,
    joint: P.heartwoodFlat,
    key: P.copperMetal,
  });
  // Re-clear portal interior cleanly
  g.clearBox(MID_X - 14, FLOOR1 + 1, D - 6, MID_X + 14, FLOOR1 + 37, D + 4);

  // Carved moonwhite timber floral pergola portico (z = D..D+18)
  const portZ = D + 16;
  for (const px of [MID_X - 18, MID_X + 18]) {
    clampBox(g, px - 2, FLOOR1, portZ - 2, px + 2, FLOOR1 + 5, portZ + 2, P.mossTrimXY, MAT_STONE);
    clampBox(g, px - 2, FLOOR1 + 6, portZ - 2, px + 2, FLOOR2 - 2, portZ + 2, P.moonPlasterFlat, MAT_PLASTER);
    clampBox(g, px - 3, FLOOR2 - 1, portZ - 3, px + 3, FLOOR2 + 1, portZ + 3, P.heartwoodFlat, MAT_TIMBER);
    // Copper capital collar
    clampBox(g, px - 3, FLOOR2 - 3, portZ - 3, px + 3, FLOOR2 - 2, portZ + 3, P.copperMetal, MAT_BRASS);
  }
  // Pergola cross-beams, open lattice rafters & climbing lilac / moon-orchid vines
  clampBox(g, MID_X - 24, FLOOR2 - 2, portZ - 2, MID_X + 24, FLOOR2 + 1, portZ + 4, P.heartwoodXY, MAT_TIMBER);
  clampBox(g, MID_X - 24, FLOOR2 - 2, D, MID_X - 18, FLOOR2 + 1, portZ + 4, P.heartwoodZY, MAT_TIMBER);
  clampBox(g, MID_X + 18, FLOOR2 - 2, D, MID_X + 24, FLOOR2 + 1, portZ + 4, P.heartwoodZY, MAT_TIMBER);
  for (let rx = MID_X - 20; rx <= MID_X + 20; rx += 6) {
    clampBox(g, rx, FLOOR2 - 1, D, rx + 1, FLOOR2 + 1, portZ + 2, P.warmOakFlat, MAT_TIMBER);
  }
  for (let vx = MID_X - 20; vx <= MID_X + 20; vx += 8) {
    clampBox(g, vx - 2, FLOOR2 + 1, portZ + 1, vx + 2, FLOOR2 + 4, portZ + 5, P.vineLeaf, MAT_FOLIAGE);
    clampBox(g, vx - 1, FLOOR2 - 3, portZ + 3, vx + 1, FLOOR2 + 2, portZ + 5, vx % 16 === 0 ? P.lilacBloom : P.moonOrchid, MAT_FOLIAGE);
  }

  // 2F Floral Balcony deck & carved balustrade above pergola
  clampBox(g, MID_X - 22, FLOOR2 + 1, D + 1, MID_X + 22, FLOOR2 + 1, portZ + 2, P.warmOakXZ, MAT_TIMBER);
  clampBox(g, MID_X - 22, FLOOR2 + 2, portZ + 2, MID_X + 22, FLOOR2 + 10, portZ + 4, P.moonPlasterXY, MAT_PLASTER);
  g.clearBox(MID_X - 18, FLOOR2 + 4, portZ + 1, MID_X + 18, FLOOR2 + 8, portZ + 5);
  for (let bx = MID_X - 16; bx <= MID_X + 16; bx += 6) {
    clampBox(g, bx, FLOOR2 + 2, portZ + 2, bx + 1, FLOOR2 + 10, portZ + 4, P.heartwoodFlat, MAT_TIMBER);
  }
  // Side rails of 2F balcony
  clampBox(g, MID_X - 22, FLOOR2 + 2, D + 1, MID_X - 20, FLOOR2 + 10, portZ + 2, P.heartwoodFlat, MAT_TIMBER);
  clampBox(g, MID_X + 20, FLOOR2 + 2, D + 1, MID_X + 22, FLOOR2 + 10, portZ + 2, P.heartwoodFlat, MAT_TIMBER);
  g.clearBox(MID_X - 23, FLOOR2 + 4, D + 3, MID_X - 19, FLOOR2 + 8, portZ);
  g.clearBox(MID_X + 19, FLOOR2 + 4, D + 3, MID_X + 23, FLOOR2 + 8, portZ);

  // Suspended boutique perfumery signboard on west side of pergola (solidly bracketed)
  const sbX = MID_X - 24;
  clampBox(g, sbX - 12, FLOOR2 - 5, portZ + 1, sbX, FLOOR2 - 4, portZ + 2, P.copperMetal, MAT_BRASS);
  clampBox(g, sbX - 11, FLOOR2 - 15, portZ + 1, sbX - 2, FLOOR2 - 6, portZ + 3, P.heartwoodFlat, MAT_TIMBER);
  clampBox(g, sbX - 9, FLOOR2 - 13, portZ + 2, sbX - 4, FLOOR2 - 8, portZ + 4, P.rosePetal, MAT_GLAZE);
  clampBox(g, sbX - 7, FLOOR2 - 11, portZ + 3, sbX - 6, FLOOR2 - 10, portZ + 4, P.starlightHex, MAT_LAMP);

  // Portico central starlight lantern
  clampBox(g, MID_X, FLOOR2 - 7, portZ - 1, MID_X + 1, FLOOR2 - 2, portZ, P.silverMetal, MAT_METAL);
  clampBox(g, MID_X - 2, FLOOR2 - 11, portZ - 2, MID_X + 2, FLOOR2 - 8, portZ + 1, P.starlightHex, MAT_LAMP);
  clampBox(g, MID_X - 2, FLOOR2 - 12, portZ - 2, MID_X + 2, FLOOR2 - 12, portZ + 1, P.copperMetal, MAT_BRASS);

  // Twin projecting Glazed Petal-Dome Display Bay Showcases centered cleanly between front stepped piers
  for (const bx of [A + 27, B - 27]) {
    // Dressed moonstone bay plinth & interior oak shelf
    clampBox(g, bx - 9, FLOOR1, D, bx + 9, FLOOR1 + 8, D + 10, P.moonStoneXY, MAT_ASHLAR);
    clampBox(g, bx - 10, FLOOR1 + 8, D, bx + 10, FLOOR1 + 9, D + 11, P.moonQuoin, MAT_ASHLAR);
    clampBox(g, bx - 8, FLOOR1 + 9, D + 1, bx + 8, FLOOR1 + 10, D + 9, P.warmOakXZ, MAT_TIMBER);
    // Corner copper showcase mullions (outside glass span so 0 occlusion)
    clampBox(g, bx - 9, FLOOR1 + 10, D + 9, bx - 8, FLOOR1 + 29, D + 10, P.copperMetal, MAT_BRASS);
    clampBox(g, bx + 8, FLOOR1 + 10, D + 9, bx + 9, FLOOR1 + 29, D + 10, P.copperMetal, MAT_BRASS);
    // Display perfume crystal bottles strictly inset (z = D+2..D+6, x = bx-5..bx+5) so panoramic glass has 0 occlusion
    clampBox(g, bx - 5, FLOOR1 + 11, D + 2, bx - 3, FLOOR1 + 16, D + 4, P.starlightHex, MAT_LAMP);
    clampBox(g, bx + 3, FLOOR1 + 11, D + 2, bx + 5, FLOOR1 + 16, D + 4, P.rosePetal, MAT_GLAZE);
    clampBox(g, bx - 1, FLOOR1 + 11, D + 3, bx + 1, FLOOR1 + 18, D + 5, P.silverMetal, MAT_METAL);
    // Petal-dome copper-ribbed emerald bay hood
    clampBox(g, bx - 10, FLOOR1 + 29, D, bx + 10, FLOOR1 + 31, D + 11, P.copperMetal, MAT_BRASS);
    clampBox(g, bx - 7, FLOOR1 + 32, D, bx + 7, FLOOR1 + 35, D + 8, P.emeraldTile, MAT_TILE);
    clampBox(g, bx - 4, FLOOR1 + 36, D, bx + 4, FLOOR1 + 38, D + 5, P.lilacBloom, MAT_GLAZE);
    // Clear interior display reveal & back wall opening
    g.clearBox(bx - 7, FLOOR1 + 11, D - 5, bx + 7, FLOOR1 + 28, D + 1);
    // Panoramic display bay glass panes (clean air on front & return faces)
    glassSpecs.push(
      {
        face: 'front',
        plane: D,
        u: bx,
        v: FLOOR1 + 19.5,
        d: 9.5,
        size: [r4(14 * VS), r4(17 * VS)],
        tint: 0xd8e8ff,
      },
      {
        face: 'left',
        plane: bx,
        u: D + 4.5,
        v: FLOOR1 + 19.5,
        d: 8.5,
        size: [r4(6 * VS), r4(17 * VS)],
        tint: 0xd8e8ff,
      },
      {
        face: 'right',
        plane: bx,
        u: D + 4.5,
        v: FLOOR1 + 19.5,
        d: 8.5,
        size: [r4(6 * VS), r4(17 * VS)],
        tint: 0xd8e8ff,
      },
    );
  }

  // Front 2F mullioned windows with floral sill planters
  carveMullionedWindow(g, 'front', D, A + 28, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });
  carveMullionedWindow(g, 'front', D, MID_X, FLOOR2 + 10, 8, 20, P, glassSpecs, { flowerBox: false });
  carveMullionedWindow(g, 'front', D, B - 28, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });
}

function buildWestFloralCloisterAndDryBasin(g, P, glassSpecs) {
  const left = semanticWallFrame(g, 'left', A, MAT_ASHLAR);

  for (const cz of [C + 14, C + 45, D - 14]) {
    steppedPier(left, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStoneZY,
      trim: P.heartwoodFlat,
    });
  }

  // West (-X) Dry Moonstone & Copper Flower-Maceration / Condenser Basin (ZERO baked water voxels)
  // Outer closed-shell basin: x=21..35, y=16..27, z=59..91; watertight bottom y=20; empty dry cavity x=23..33, y=21..27, z=61..89
  clampBox(g, 21, GRADE, 59, 35, 26, 91, P.moonStoneZY, MAT_ASHLAR);
  clampBox(g, 21, 26, 59, 35, 27, 91, P.copperMetal, MAT_BRASS);
  clampBox(g, 23, 20, 61, 33, 20, 89, P.mossTrimFlat, MAT_STONE); // dry stone basin bottom
  g.clearBox(23, 21, 61, 33, 29, 89); // strictly empty dry cavity (0 water voxels)
  // Copper condenser inlet pipe overhanging north end of dry basin
  clampBox(g, 30, 31, 65, 37, 33, 67, P.copperMetal, MAT_BRASS);
  clampBox(g, 30, 28, 65, 32, 31, 67, P.silverMetal, MAT_METAL);

  // Wisteria & Moon-Orchid trellised floral cloister canopy above the dry basin
  clampBox(g, 21, FLOOR2 - 3, 55, A, FLOOR2 - 1, 95, P.heartwoodZY, MAT_TIMBER);
  for (const pz of [58, 92]) {
    clampBox(g, 22, FLOOR1, pz - 1, 25, FLOOR2 - 4, pz + 1, P.moonPlasterFlat, MAT_PLASTER);
    clampBox(g, 21, FLOOR1, pz - 2, 26, FLOOR1 + 4, pz + 2, P.mossTrimFlat, MAT_STONE);
  }
  for (let vz = 58; vz <= 92; vz += 8) {
    clampBox(g, 20, FLOOR2, vz - 2, 26, FLOOR2 + 4, vz + 2, P.vineLeaf, MAT_FOLIAGE);
    clampBox(g, 20, FLOOR2 - 5, vz - 1, 22, FLOOR2, vz + 1, vz % 16 === 0 ? P.lilacBloom : P.moonOrchid, MAT_FOLIAGE);
  }

  // West 2F glazed mullioned windows
  for (const wz of [C + 28, D - 28]) {
    carveMullionedWindow(g, 'left', A, wz, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });
  }
}

function buildEastDistillationTerraceAndHearth(g, P, glassSpecs) {
  const right = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const cz of [C + 14, C + 45, D - 14]) {
    steppedPier(right, {
      center: cz,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStoneZY,
      trim: P.heartwoodFlat,
    });
  }

  // East (+X) Copper & Silver Hydrosol Distillation Terrace & Warm Furnace
  const fx = 164;
  const fz = 75;
  clampBox(g, B, FLOOR1, fz - 10, B + 16, FLOOR1 + 22, fz + 10, P.moonStoneZY, MAT_ASHLAR);
  clampBox(g, B + 1, FLOOR1 + 22, fz - 9, B + 15, FLOOR1 + 24, fz + 9, P.copperMetal, MAT_BRASS);
  // Warm distillation firebox opening & glowing ember bed
  g.clearBox(fx - 4, FLOOR1 + 2, fz - 4, fx + 4, FLOOR1 + 12, fz + 4);
  clampBox(g, fx - 3, FLOOR1 + 2, fz - 3, fx + 3, FLOOR1 + 5, fz + 3, P.warmEmberHex, MAT_LAMP);
  g.clearBox(fx + 4, FLOOR1 + 3, fz - 3, B + 17, FLOOR1 + 10, fz + 3);

  // Sculpted copper alembic still & silver swan-neck condenser coil beside furnace
  clampBox(g, B + 5, FLOOR1 + 25, fz - 17, B + 13, FLOOR1 + 34, fz - 9, P.copperMetal, MAT_BRASS);
  clampBox(g, B + 7, FLOOR1 + 35, fz - 15, B + 11, FLOOR1 + 40, fz - 11, P.silverMetal, MAT_METAL);
  clampBox(g, B + 8, FLOOR1 + 38, fz - 11, B + 10, FLOOR1 + 40, fz - 4, P.silverMetal, MAT_METAL);

  // Tall Moonstone & Copper-Banded Chimney rising above roofline to copper cap (y=156)
  clampBox(g, fx - 5, FLOOR1 + 23, fz - 5, fx + 5, 154, fz + 5, P.moonStoneZY, MAT_ASHLAR);
  for (let cy = FLOOR2; cy <= 150; cy += 18) {
    clampBox(g, fx - 6, cy, fz - 6, fx + 6, cy + 1, fz + 6, P.copperMetal, MAT_BRASS);
  }
  clampBox(g, fx - 6, 153, fz - 6, fx + 6, 156, fz + 6, P.copperMetal, MAT_BRASS);

  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from distillation furnace firebox to open roof copper cap
  g.clearBox(fx - 2, FLOOR1 + 6, fz - 2, fx + 2, 158, fz + 2);

  // East cantilevered pergola roof & support posts
  clampBox(g, B, FLOOR2 - 2, C + 16, B + 16, FLOOR2, D - 16, P.heartwoodZY, MAT_TIMBER);
  for (const pz of [C + 18, D - 18]) {
    clampBox(g, B + 13, FLOOR1, pz - 1, B + 15, FLOOR2 - 3, pz + 1, P.heartwoodFlat, MAT_TIMBER);
  }

  // East 2F mullioned windows
  for (const wz of [C + 28, D - 28]) {
    carveMullionedWindow(g, 'right', B, wz, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });
  }
}

function buildRearConservatoryAndRoof(g, P, glassSpecs) {
  const rear = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);

  for (const cx of [A + 12, MID_X - 24, MID_X + 24, B - 12]) {
    steppedPier(rear, {
      center: cx,
      base: FLOOR1,
      spring: PLATE - 4,
      half: 3,
      stone: P.moonStoneXY,
      trim: P.heartwoodFlat,
    });
  }

  // Rear (-Z) projecting Moonstone Glass Conservatory Bay
  const bayZ = C - 11;
  clampBox(g, MID_X - 20, FLOOR1, bayZ, MID_X + 20, PLATE - 4, C, P.moonStoneXY, MAT_ASHLAR);
  g.clearBox(MID_X - 15, FLOOR1 + 1, bayZ + 4, MID_X + 15, FLOOR2 - 2, C + 5);
  g.clearBox(MID_X - 15, FLOOR2 + 1, bayZ + 4, MID_X + 15, PLATE - 7, C + 5);
  for (let s = 0; s < 5; s += 1) {
    clampBox(g, MID_X - 21 + s * 2, PLATE - 4 + s * 2, bayZ - 1 + s, MID_X + 21 - s * 2, PLATE - 3 + s * 2, C + 1, P.emeraldTile, MAT_TILE);
  }

  // Rear service door on west bay (x = A+19..A+33, y = FLOOR1+1..FLOOR1+32) + step + copper rainwater downspout
  g.clearBox(A + 20, FLOOR1 + 1, C - 3, A + 32, FLOOR1 + 31, C + 6);
  rear(A + 18, FLOOR1 + 1, -1, A + 19, FLOOR1 + 32, 2, P.heartwoodFlat, MAT_TIMBER);
  rear(A + 33, FLOOR1 + 1, -1, A + 34, FLOOR1 + 32, 2, P.heartwoodFlat, MAT_TIMBER);
  rear(A + 18, FLOOR1 + 32, -1, A + 34, FLOOR1 + 34, 3, P.moonQuoin, MAT_ASHLAR);
  clampBox(g, A + 19, GRADE, C - 8, A + 33, FLOOR1 - 1, C - 1, P.moonStoneXZ, MAT_ASHLAR);
  // Copper rainwater downspout on rear-east corner
  clampBox(g, B - 6, FLOOR1, C - 3, B - 5, PLATE - 2, C - 2, P.copperMetal, MAT_BRASS);

  // Rear conservatory & flanking windows
  carveMullionedWindow(g, 'rear', bayZ, MID_X, FLOOR1 + 12, 9, 18, P, glassSpecs);
  carveMullionedWindow(g, 'rear', bayZ, MID_X, FLOOR2 + 10, 9, 18, P, glassSpecs);
  carveMullionedWindow(g, 'rear', C, A + 28, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });
  carveMullionedWindow(g, 'rear', C, B - 28, FLOOR2 + 10, 6, 18, P, glassSpecs, { flowerBox: true });

  // Emerald scale-tile pitched roof with curved ridge crest & silver finials
  const rx0 = A - 6;
  const rx1 = B + 6;
  const midZ = Math.floor((C + D) / 2); // 77
  const halfSpan = Math.floor((D - C) / 2) + 6; // 51
  for (let s = 0; s <= RISE; s += 1) {
    const ry = PLATE + s;
    const span = Math.max(0, Math.round(halfSpan * (1 - s / RISE)));
    const z0 = midZ - span;
    const z1 = midZ + span;
    const tileCol = s % 4 === 0 ? P.emeraldDark : P.emeraldTile;
    clampBox(g, rx0, ry, z0, rx1, ry, Math.min(z0 + 4, midZ), tileCol, MAT_TILE);
    clampBox(g, rx0, ry, Math.max(z1 - 4, midZ), rx1, ry, z1, tileCol, MAT_TILE);
    // Heartwood gable bargeboards at east/west eaves
    clampBox(g, rx0, ry, z0, rx0 + 1, ry, Math.min(z0 + 4, midZ), P.heartwoodFlat, MAT_TIMBER);
    clampBox(g, rx0, ry, Math.max(z1 - 4, midZ), rx0 + 1, ry, z1, P.heartwoodFlat, MAT_TIMBER);
    clampBox(g, rx1 - 1, ry, z0, rx1, ry, Math.min(z0 + 4, midZ), P.heartwoodFlat, MAT_TIMBER);
    clampBox(g, rx1 - 1, ry, Math.max(z1 - 4, midZ), rx1, ry, z1, P.heartwoodFlat, MAT_TIMBER);
    if (span > 2) {
      clampBox(g, A, ry, z0 + 3, A + 3, ry, z1 - 3, P.moonPlasterZY, MAT_PLASTER);
      clampBox(g, B - 3, ry, z0 + 3, B, ry, z1 - 3, P.moonPlasterZY, MAT_PLASTER);
    }
  }
  clampBox(g, rx0 - 2, RIDGE_Y, midZ - 2, rx1 + 2, RIDGE_Y + 3, midZ + 2, P.copperMetal, MAT_BRASS);
  for (const gx of [rx0 - 2, MID_X - 1, rx1]) {
    clampBox(g, gx, RIDGE_Y + 4, midZ - 1, gx + 2, RIDGE_Y + 12, midZ + 1, P.silverMetal, MAT_METAL);
    clampBox(g, gx, RIDGE_Y + 13, midZ - 1, gx + 2, RIDGE_Y + 15, midZ + 1, P.moonOrchid, MAT_GLAZE);
  }

  // Front (+Z) glazed floral dormer (built & cleared strictly AFTER main roof loop!)
  const dormZ = D - 6;
  clampBox(g, MID_X - 11, PLATE + 4, dormZ - 8, MID_X + 11, PLATE + 21, dormZ + 8, P.moonPlasterXY, MAT_PLASTER);
  g.clearBox(MID_X - 7, PLATE + 5, dormZ - 10, MID_X + 7, PLATE + 18, dormZ + 9);
  for (let s = 0; s <= 9; s += 1) {
    clampBox(g, MID_X - 13 + s, PLATE + 20 + s, dormZ - 10, MID_X + 13 - s, PLATE + 21 + s, dormZ + 10, s % 3 === 0 ? P.emeraldDark : P.emeraldTile, MAT_TILE);
  }
  carveMullionedWindow(g, 'front', dormZ + 8, MID_X, PLATE + 6, 7, 11, P, glassSpecs, { clearIn: -12, clearOut: 2 });

  // Interior 1F Perfumery Counter & Essence Showcase Shelves
  clampBox(g, MID_X - 18, FLOOR1 + 1, midZ - 6, MID_X + 18, FLOOR1 + 13, midZ + 4, P.warmOakXZ, MAT_TIMBER);
  clampBox(g, MID_X - 19, FLOOR1 + 14, midZ - 7, MID_X + 19, FLOOR1 + 15, midZ + 5, P.moonStoneXZ, MAT_ASHLAR);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 7) {
    const isLamp = bx % 14 === 0;
    clampBox(g, bx, FLOOR1 + 16, midZ - 2, bx + 2, FLOOR1 + 20, midZ, isLamp ? P.starlightHex : P.rosePetal, isLamp ? MAT_LAMP : MAT_GLAZE);
  }
  // Interior hanging starlight chandelier visible through upper windows
  clampBox(g, MID_X, FLOOR2 - 10, midZ, MID_X + 1, FLOOR2 - 2, midZ + 1, P.silverMetal, MAT_METAL);
  clampBox(g, MID_X - 3, FLOOR2 - 14, midZ - 3, MID_X + 4, FLOOR2 - 11, midZ + 4, P.warmLanternHex, MAT_LAMP);

  // Re-assert clear hollow through-flue & dry basin cavity
  g.clearBox(162, FLOOR1 + 6, 73, 166, 158, 77);
  g.clearBox(23, 21, 61, 33, 29, 89);
}

function buildAnchoredClothParts(g, P, clothSpecs) {
  // 4 Moonpetal silk boutique banners mounted directly onto solid 2F stepped masonry piers
  // with forged-iron crossbars + brass suspension collars (0 dropped, 0 shifted, 0.00 vox pin gap)

  // Front-West & Front-East solid stepped piers (x = A+12 = 48, B-12 = 144, clear of all 2F windows)
  const fRodY = PLATE - 10;
  const fBanH = 1.25; // 20 vox -> bottom at y = 74 (strictly above 1F bay hoods & 2F belt y = 66)
  for (const [bx, tint, phase] of [
    [A + 12, 0xb682f2, 0.0],
    [B - 12, 0xf084b8, 1.5],
  ]) {
    addBannerMount(g, 'front', D, bx, fRodY, 3, 4, P);
    clothSpecs.push({
      pos: [bx, fRodY - (fBanH * 0.5) / VS, D + 4.2],
      size: [0.375, fBanH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.055,
      phase,
    });
  }

  // West solid wall stepped pier banner (z = C + 45 = 77, strictly between west 2F windows)
  const wRodY = PLATE - 10;
  const wBanH = 1.125; // 18 vox
  addBannerMount(g, 'left', A, C + 45, wRodY, 3, 4, P);
  clothSpecs.push({
    pos: [A - 4.2, wRodY - (wBanH * 0.5) / VS, C + 45],
    size: [0.375, wBanH],
    rotation: [0, -Math.PI / 2, 0],
    tint: 0x267862,
    pin: 'top',
    amplitude: 0.05,
    phase: 2.2,
  });

  // Rear solid stepped pier banner (x = A + 12 = 48, strictly clear of rear windows & conservatory bay)
  const rRodY = PLATE - 10;
  const rBanH = 1.25; // 20 vox
  addBannerMount(g, 'rear', C, A + 12, rRodY, 3, 4, P);
  clothSpecs.push({
    pos: [A + 12, rRodY - (rBanH * 0.5) / VS, C - 4.2],
    size: [0.375, rBanH],
    rotation: [0, Math.PI, 0],
    tint: 0xb682f2,
    pin: 'top',
    amplitude: 0.05,
    phase: 0.9,
  });
}

function shiftMeshBuffersY(handle, offsetY) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += offsetY;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += offsetY;
        buf.bounds.max.y += offsetY;
      }
    }
  }
  if (handle.bounds && handle.bounds.min && handle.bounds.max) {
    handle.bounds.min.y += offsetY;
    handle.bounds.max.y += offsetY;
  }
  if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
    handle.object3D.bounds.min.y += offsetY;
    handle.object3D.bounds.max.y += offsetY;
  }
  handle.groundOffsetY = 0;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPlinthAndShell(g, P);
  buildFrontPergolaAndPetalShowcases(g, P, glassSpecs);
  buildWestFloralCloisterAndDryBasin(g, P, glassSpecs);
  buildEastDistillationTerraceAndHearth(g, P, glassSpecs);
  buildRearConservatoryAndRoof(g, P, glassSpecs);
  buildAnchoredClothParts(g, P, clothSpecs);

  ctx.inspectGrid?.(g, 'root');

  // Post-sculpt occupied bounds for exact 0.00-vox alignment of glass & cloth
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - cx) * VS),
      r4((vy - minVY - GRADE) * VS),
      r4((vz - cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const handle = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    kineticMetadata: KINETIC_METADATA,
    fluidContainers,
    fluidSources,
  });

  shiftMeshBuffersY(handle, ORIGIN_Y);
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.875, 8.875, 8.375], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.95, hz: 3.35, floorY: 0, ceiling: 7.5438 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
