/**
 * @file src/content/packs/biomes/random_biome_landmarks/index.js
 * Wave 8 Round C8 Agent 1: `pack_c8_random_biome_landmarks`
 * 32 High-Recognition Wilderness Landmarks and Micro-Geomorphological Wonders across
 * Waterfronts/Hot-Pools/Reefs, Battlefields/Ruins/Quarries, Forests/Badlands/Canyons,
 * and Snowridges/Volcanoes/Highlands (`domain: 'biomes'`).
 */

import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  LANDMARK_BIOME_PALETTES,
  NINE_CANONICAL_POLITY_IDS,
  RANDOM_BIOME_LANDMARK_SPECS,
} from './landmarkSpecs.js';
import {
  PROP_SHARED_MATERIALS,
  PROP_VOXEL_M,
  WONDER_SHARED_MATERIALS,
  WONDER_VOXEL_M,
  greedyMeshLandmarkGrid,
  sampleLandmarkElevationDelta,
  sculptWildernessLandmarkVolume,
  stampLandmarkOntoPainter,
  sweepLandmarkFloatingVoxels,
} from './landmarkVoxelMesher.js';
import { upgradeLandmarkPart1Entry } from './mastercraftPart1.js';
import { upgradeLandmarkPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p6bMod0 from './p6b_c8_lnd_alpine_shepherd_fold.js';
import * as _p6bMod1 from './p6b_c8_lnd_battlefield_stele_grove.js';
import * as _p6bMod2 from './p6b_c8_lnd_cliff_wild_beehive.js';
import * as _p6bMod3 from './p6b_c8_lnd_half_buried_bronze_bell.js';
import * as _p6bMod4 from './p6b_c8_lnd_rotted_siege_frame.js';
import * as _p6bMod5 from './p6b_c8_lnd_snowridge_wayfinder_cairn.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c8_lnd_abandoned_quarry_pit.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c8_lnd_basalt_pillar_cluster.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c8_lnd_boulder_windbreak_hollow.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c8_lnd_broken_bridge_ford.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c8_lnd_broken_pillar_altar_knoll.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c8_lnd_collapsed_beacon_mound.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c8_lnd_crevasse_blue_ice_cave.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c8_lnd_lightning_hollow_camphor.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c8_lnd_megabeast_rib_slope.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c8_lnd_meteor_iron_scorched_pit.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c8_lnd_moss_stone_colossus.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c8_lnd_obsidian_scree_slope.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c8_lnd_overgrown_boundary_kiosk.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c8_lnd_reed_stranded_shoal.js';
import * as _w7bS2Mod14 from './standalone/w7_wonder_c8_lnd_ruined_tower_headland.js';
import * as _w7bS2Mod15 from './standalone/w7_wonder_c8_lnd_saltcrust_dry_pan.js';
import * as _w7bS2Mod16 from './standalone/w7_wonder_c8_lnd_shipwreck_reef_cove.js';
import * as _w7bS2Mod17 from './standalone/w7_wonder_c8_lnd_sulfur_fumarole_vent.js';
import * as _w7bS2Mod18 from './standalone/w7_wonder_c8_lnd_vine_hermit_grotto.js';
import * as _w7bS2Mod19 from './standalone/w7_wonder_c8_lnd_windcarved_natural_arch.js';
import * as _w7bS2Mod20 from './standalone/w7_wonder_c8_lnd_woodland_hunter_lean_to.js';
import * as _w8aMod0 from './standalone/w8_atomic_c8_lnd_deadtree_crow_roost.js';
import * as _w8aMod1 from './standalone/w8_atomic_c8_lnd_frozen_lake_ice_hole.js';
const PACK_ID = 'pack_c8_random_biome_landmarks';
const PACK_DOMAIN = 'biomes';

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

let _landmarkVisualSeq = 0;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function createLandmarkPolymorphicInstance(spec) {
  const pal = LANDMARK_BIOME_PALETTES[spec.paletteKey] || LANDMARK_BIOME_PALETTES.river_moss;

  if (spec.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
    return new OffshoreIslandAndSeaEncounterBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      siteKind: spec.siteKind || 'sea_shoal_wreck',
      minOffshoreDistanceM: spec.landmarkSpawnMeta.minSeedSpacingM,
      anchorageDepthM: 1.85,
      islandFootprintRadiusM: 18,
      freshWaterSpringAvailable: spec.landmarkSpawnMeta.shelterCapable,
    });
  }

  if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
    return new ArchitecturalMassingAndDecayBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      buildingRole: 'wilderness_landmark_ruin',
      voxelSize: spec.category === 'prop' ? PROP_VOXEL_M : WONDER_VOXEL_M,
      stories: 1,
      hasDormers: false,
      hasChimney: false,
      massingTopology: 'lean_to_shed',
      defaultConditionGrade: 'battle_scarred_ruin',
      primaryWidthM: spec.category === 'prop' ? 3.0 : 6.4,
      primaryDepthM: spec.category === 'prop' ? 2.8 : 5.8,
      primaryWallHeightM: spec.category === 'prop' ? 2.4 : 4.2,
    });
  }

  return new BiomeAndLandformBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    icon: `icon_${spec.id}`,
    tags: [...spec.tags],
    biomeKey: spec.id,
    topTurfPalette: [pal.turfDark, pal.turfMid, pal.turfLight],
    subSoilPalette: [pal.soilDark, pal.soilLoam],
    cliffStrataPalette: [pal.bedrockDark, pal.bedrockMid, pal.rockLight],
    sampleElevationFn: (wx, wz, noise) => sampleLandmarkElevationDelta(spec, wx, wz, noise),
    stampWonderFn: (painter, wx, wy, wz, variantSeed) =>
      stampLandmarkOntoPainter(spec, pal, painter, wx, wy, wz, variantSeed),
  });
}

function buildLandmarkVisual(spec, bounds, ctx = {}) {
  const isProp = spec.category === 'prop';
  const voxelSizeMeters = isProp ? PROP_VOXEL_M : WONDER_VOXEL_M;
  const materialKeys = isProp ? PROP_SHARED_MATERIALS : WONDER_SHARED_MATERIALS;
  const variantSeed = Number.isFinite(ctx.variantSeed) ? Math.trunc(ctx.variantSeed) : 13;
  const pal = LANDMARK_BIOME_PALETTES[spec.paletteKey] || LANDMARK_BIOME_PALETTES.river_moss;

  const vol = sculptWildernessLandmarkVolume(spec, pal, variantSeed);
  const prunedFloatingVoxels = sweepLandmarkFloatingVoxels(vol, true);
  const remainingFloatingVoxels = sweepLandmarkFloatingVoxels(vol, false);
  const solidVoxelCount = vol.countSolidVoxels();
  const lodLevel = Number.isInteger(ctx.lodLevel) ? ctx.lodLevel : 0;
  const meshData = greedyMeshLandmarkGrid(vol, voxelSizeMeters, materialKeys, spec.id, lodLevel);
  const craftHandle = meshData.craftHandle;

  let disposed = false;
  let scopedResourceHandle = null;

  const object3D = Object.assign(craftHandle.object3D, {
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    category: spec.category,
    domain: PACK_DOMAIN,
    polityId: spec.polityId,
    position: { x: 0, y: 0, z: 0 },
    bounds,
    landmarkSpawnMeta: spec.landmarkSpawnMeta,
    voxelStats: {
      gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
      voxelSizeMeters,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: remainingFloatingVoxels,
      zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...materialKeys],
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  });

  const handle = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    stats: craftHandle.stats,
    bounds,
    object3D,
    mesh: meshData,
    vertexCount: meshData.vertexCount,
    distinctColors: meshData.distinctColors,
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };

  if (ctx && ctx.scope) {
    _landmarkVisualSeq += 1;
    const handleId = `visual_${spec.id}_${variantSeed}_${_landmarkVisualSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.track === 'function') {
      scopedResourceHandle = ctx.scope.track(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    }
  }

  return handle;
}

function createLandmarkEntry(spec) {
  const isProp = spec.category === 'prop';
  const i18nKey = `pack.c8.biomes.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.biomes.${spec.id}.lore`;

  const halfX = isProp ? 1.56 : 4.08;
  const halfZ = isProp ? 1.56 : 3.84;
  const maxY = isProp ? 2.88 : 6.72;

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_plinth`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(-halfX * 0.84), y: 0, z: round2(-halfZ * 0.84) }),
        max: Object.freeze({ x: round2(halfX * 0.84), y: round2(maxY * 0.24), z: round2(halfZ * 0.84) }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_core`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: round2(-halfX * 0.56), y: round2(maxY * 0.24), z: round2(-halfZ * 0.56) }),
        max: Object.freeze({ x: round2(halfX * 0.56), y: round2(maxY * 0.86), z: round2(halfZ * 0.56) }),
      }),
    }),
  ]);

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_explore`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.landmarkSpawnMeta.interactionHookTag,
      approachLocal: makeSocketTransform(`${spec.id}_approach`, 0, 0, round2(halfZ + 0.7)),
      contactLocal: makeSocketTransform(`${spec.id}_contact`, 0, 0, round2(halfZ * 0.72)),
      exitLocal: makeSocketTransform(`${spec.id}_exit`, 0, 0, round2(halfZ + 0.85)),
      actorAnchor: 'feet',
      approachRadius: 1.5,
      facingTolerance: 0.8,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const budget = isProp
    ? Object.freeze({
        category: 'prop',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 64,
        declaredPrimitives: 52,
        maxVertices: 3200,
        declaredVertices: 2900,
        maxDrawCalls: 2,
        declaredDrawCalls: 2,
        sharedMaterialKeys: PROP_SHARED_MATERIALS,
        instanced: true,
        voxelSizeMeters: PROP_VOXEL_M,
        usesSmoothPrimitives: false,
        geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
      })
    : Object.freeze({
        category: 'biome_wonder',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 240,
        declaredPrimitives: 172,
        maxVertices: 18000,
        declaredVertices: 12000,
        maxDrawCalls: 4,
        declaredDrawCalls: 3,
        sharedMaterialKeys: WONDER_SHARED_MATERIALS,
        instanced: false,
        voxelSizeMeters: WONDER_VOXEL_M,
        usesSmoothPrimitives: false,
        geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
      });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    tags: spec.tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    landmarkSpawnMeta: spec.landmarkSpawnMeta,
    createInstance() {
      return createLandmarkPolymorphicInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildLandmarkVisual(spec, bounds, ctx);
    },
  });
}

const LANDMARK_ENTRIES = Object.freeze(
  RANDOM_BIOME_LANDMARK_SPECS.map((spec) => upgradeLandmarkPart2Entry(upgradeLandmarkPart1Entry(createLandmarkEntry(spec))))
);

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'BiomeAndLandformBase',
    'ArchitecturalMassingAndDecayBase',
    'OffshoreIslandAndSeaEncounterBase',
  ]),
  lazyLoadable: true,
  entries: LANDMARK_ENTRIES,
  async load(scope) {
    const instances = LANDMARK_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: PACK_ID,
      entries: LANDMARK_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry) {
      throw new TypeError('WorldContentRegistry is required');
    }
    let count = 0;
    for (const entry of LANDMARK_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalMassingAndDecayBase') {
        registry.registerArchitecturalMassingArchetype(inst);
      } else if (entry.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
        registry.registerOffshoreIslandOrSeaEncounter(inst);
      } else {
        registry.registerBiome(inst);
      }
      count += 1;
    }
    return count;
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c8_lnd_alpine_shepherd_fold: Object.freeze({ mod: _p6bMod0, vs: 0.022, span: Object.freeze([104, 82, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.957, y: 0, z: -0.825 }), max: Object.freeze({ x: 0.957, y: 1.496, z: 0.825 }) }) }),
  c8_lnd_battlefield_stele_grove: Object.freeze({ mod: _p6bMod1, vs: 0.028, span: Object.freeze([96, 82, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -1.19, y: 0, z: -1.19 }), max: Object.freeze({ x: 1.19, y: 2.1, z: 1.19 }) }) }),
  c8_lnd_cliff_wild_beehive: Object.freeze({ mod: _p6bMod2, vs: 0.016, span: Object.freeze([92, 102, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.552, y: 0, z: -0.464 }), max: Object.freeze({ x: 0.552, y: 1.536, z: 0.464 }) }) }),
  c8_lnd_half_buried_bronze_bell: Object.freeze({ mod: _p6bMod3, vs: 0.026, span: Object.freeze([92, 74, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.053, y: 0, z: -1.053 }), max: Object.freeze({ x: 1.053, y: 1.742, z: 1.053 }) }) }),
  c8_lnd_rotted_siege_frame: Object.freeze({ mod: _p6bMod4, vs: 0.03, span: Object.freeze([104, 84, 118]), bounds: Object.freeze({ min: Object.freeze({ x: -1.335, y: 0, z: -1.575 }), max: Object.freeze({ x: 1.335, y: 2.37, z: 1.575 }) }) }),
  c8_lnd_snowridge_wayfinder_cairn: Object.freeze({ mod: _p6bMod5, vs: 0.016, span: Object.freeze([104, 128, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -0.664, y: 0, z: -0.64 }), max: Object.freeze({ x: 0.664, y: 1.984, z: 0.64 }) }) }),
  c8_lnd_abandoned_quarry_pit: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([107, 92, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.675, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.675, y: 4.6, z: 2.7 }) }) }),
  c8_lnd_basalt_pillar_cluster: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([104, 79, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.575 }), max: Object.freeze({ x: 2.6, y: 3.95, z: 2.575 }) }) }),
  c8_lnd_boulder_windbreak_hollow: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([103, 61, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.575, y: 3.05, z: 2.625 }) }) }),
  c8_lnd_broken_bridge_ford: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([108, 33, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.7, y: 1.65, z: 2.7 }) }) }),
  c8_lnd_broken_pillar_altar_knoll: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([103, 55, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.575 }), max: Object.freeze({ x: 2.575, y: 2.75, z: 2.575 }) }) }),
  c8_lnd_collapsed_beacon_mound: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([135, 136, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -3.375, y: 0, z: -3.5 }), max: Object.freeze({ x: 3.375, y: 6.8, z: 3.5 }) }) }),
  c8_lnd_crevasse_blue_ice_cave: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([138, 126, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -3.45, y: 0, z: -3.3 }), max: Object.freeze({ x: 3.45, y: 6.3, z: 3.3 }) }) }),
  c8_lnd_lightning_hollow_camphor: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([136, 161, 134]), bounds: Object.freeze({ min: Object.freeze({ x: -3.4, y: 0, z: -3.35 }), max: Object.freeze({ x: 3.4, y: 8.05, z: 3.35 }) }) }),
  c8_lnd_megabeast_rib_slope: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([144, 104, 132]), bounds: Object.freeze({ min: Object.freeze({ x: -3.6, y: 0, z: -3.3 }), max: Object.freeze({ x: 3.6, y: 5.2, z: 3.3 }) }) }),
  c8_lnd_meteor_iron_scorched_pit: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([92, 25, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -2.3, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.3, y: 1.25, z: 2.25 }) }) }),
  c8_lnd_moss_stone_colossus: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([89, 65, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -2.225, y: 0, z: -2.05 }), max: Object.freeze({ x: 2.225, y: 3.25, z: 2.05 }) }) }),
  c8_lnd_obsidian_scree_slope: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([88, 72, 86]), bounds: Object.freeze({ min: Object.freeze({ x: -2.2, y: 0, z: -2.15 }), max: Object.freeze({ x: 2.2, y: 3.6, z: 2.15 }) }) }),
  c8_lnd_overgrown_boundary_kiosk: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([57, 83, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -1.425, y: 0, z: -1.425 }), max: Object.freeze({ x: 1.425, y: 4.15, z: 1.425 }) }) }),
  c8_lnd_reed_stranded_shoal: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([105, 52, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.625, y: 2.6, z: 2.625 }) }) }),
  c8_lnd_ruined_tower_headland: Object.freeze({ mod: _w7bS2Mod14, vs: 0.05, span: Object.freeze([99, 123, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.475, y: 0, z: -2.5 }), max: Object.freeze({ x: 2.475, y: 6.15, z: 2.5 }) }) }),
  c8_lnd_saltcrust_dry_pan: Object.freeze({ mod: _w7bS2Mod15, vs: 0.05, span: Object.freeze([108, 29, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.7, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.7, y: 1.45, z: 2.725 }) }) }),
  c8_lnd_shipwreck_reef_cove: Object.freeze({ mod: _w7bS2Mod16, vs: 0.05, span: Object.freeze([112, 60, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.4 }), max: Object.freeze({ x: 2.8, y: 3, z: 2.4 }) }) }),
  c8_lnd_sulfur_fumarole_vent: Object.freeze({ mod: _w7bS2Mod17, vs: 0.05, span: Object.freeze([105, 46, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.625, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.625, y: 2.3, z: 2.625 }) }) }),
  c8_lnd_vine_hermit_grotto: Object.freeze({ mod: _w7bS2Mod18, vs: 0.05, span: Object.freeze([103, 73, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.6 }), max: Object.freeze({ x: 2.575, y: 3.65, z: 2.6 }) }) }),
  c8_lnd_windcarved_natural_arch: Object.freeze({ mod: _w7bS2Mod19, vs: 0.05, span: Object.freeze([107, 82, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -2.675, y: 0, z: -2.7 }), max: Object.freeze({ x: 2.675, y: 4.1, z: 2.7 }) }) }),
  c8_lnd_woodland_hunter_lean_to: Object.freeze({ mod: _w7bS2Mod20, vs: 0.05, span: Object.freeze([104, 47, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.6 }), max: Object.freeze({ x: 2.6, y: 2.35, z: 2.6 }) }) }),
  c8_lnd_deadtree_crow_roost: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([62, 103, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.62, y: 0, z: -0.45 }), max: Object.freeze({ x: 0.62, y: 2.06, z: 0.45 }) }) }),
  c8_lnd_frozen_lake_ice_hole: Object.freeze({ mod: _w8aMod1, vs: 0.028, span: Object.freeze([53, 18, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.742, y: 0, z: -0.728 }), max: Object.freeze({ x: 0.742, y: 0.504, z: 0.728 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
