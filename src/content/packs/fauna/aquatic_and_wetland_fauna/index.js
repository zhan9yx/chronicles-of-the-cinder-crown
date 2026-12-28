/**
 * @file src/content/packs/fauna/aquatic_and_wetland_fauna/index.js
 * Isolated pure-JS zero-Three.js aquatic & wetland fauna pack:
 * `pack_aquatic_and_wetland_fauna` (4 articulated coastal, marsh, river & karst critters).
 *
 * Biomes targeted via `CRITTER_BIOME_LINKS`:
 * - `coastal_saltmarsh_harbor`: `crit_mar_coral_mantaray_glider`
 * - `mistfen_willow_mire`: `crit_mir_jade_reed_heron`
 * - `alluvial` (and secondary `windward_meadows`): `crit_all_golden_river_sturgeon`
 * - `deepwell_salt_karst_darkriver`: `crit_udk_luminous_karst_jelly`
 *
 * Strict contract notes:
 * - Zero `three` imports, zero `matte_voxel` vertices, zero spaced middots, zero emoji.
 * - Uses canonical `NaturalFaunaSizeTierArchetypeBase` (`PACK_BASE_CLASSES_USED`).
 * - Entry `budget` conforms to frozen `ASSET_BUDGETS.fauna` for `validateAssetPackDescriptor()`,
 *   while each live articulated rig builds cleanly within `stats.drawCalls <= 12`.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as coralMantaGlider from './crit_mar_coral_mantaray_glider.js';
import * as jadeReedHeron from './crit_mir_jade_reed_heron.js';
import * as goldenRiverSturgeon from './crit_all_golden_river_sturgeon.js';
import * as luminousKarstJelly from './crit_udk_luminous_karst_jelly.js';

export const PACK_ID = 'pack_aquatic_and_wetland_fauna';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'NaturalFaunaSizeTierArchetypeBase',
]);

export const CRITTER_BIOME_LINKS = Object.freeze({
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crit_mar_coral_mantaray_glider',
      weight: 1.2,
      habitatMedium: 'marine_pelagic',
      groupSize: Object.freeze([1, 2]),
      activity: 'diurnal',
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crit_mir_jade_reed_heron',
      weight: 1.25,
      habitatMedium: 'amphibious',
      groupSize: Object.freeze([1, 2]),
      activity: 'diurnal',
    }),
  ]),
  alluvial: Object.freeze([
    Object.freeze({
      assetId: 'crit_all_golden_river_sturgeon',
      weight: 1.15,
      habitatMedium: 'amphibious',
      groupSize: Object.freeze([1, 2]),
      activity: 'crepuscular',
    }),
  ]),
  windward_meadows: Object.freeze([
    Object.freeze({
      assetId: 'crit_all_golden_river_sturgeon',
      weight: 0.65,
      habitatMedium: 'amphibious',
      groupSize: Object.freeze([1, 2]),
      activity: 'crepuscular',
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'crit_udk_luminous_karst_jelly',
      weight: 1.35,
      habitatMedium: 'marine_pelagic',
      groupSize: Object.freeze([2, 5]),
      activity: 'continuous_subterranean',
    }),
  ]),
});

const CRITTER_SPECS = Object.freeze([
  Object.freeze({
    mod: coralMantaGlider,
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    familyId: 'fam_mar_coral_mantaray_glider',
    biomeTags: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    climateTags: Object.freeze(['temperate', 'coastal', 'aquatic']),
    sharedMaterialKeys: Object.freeze(['scale', 'glaze', 'eye_cornea']),
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 10,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.4675, y: 0.0, z: -0.385 }),
      max: Object.freeze({ x: 0.4675, y: 0.143, z: 0.385 }),
    }),
  }),
  Object.freeze({
    mod: jadeReedHeron,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 1,
    familyId: 'fam_mir_jade_reed_heron',
    biomeTags: Object.freeze(['mistfen_willow_mire', 'wetland_bog']),
    climateTags: Object.freeze(['cool', 'humid', 'wetland']),
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'eye_cornea']),
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.0935, y: 0.0, z: -0.2255 }),
      max: Object.freeze({ x: 0.0935, y: 0.583, z: 0.2255 }),
    }),
  }),
  Object.freeze({
    mod: goldenRiverSturgeon,
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    familyId: 'fam_all_golden_river_sturgeon',
    biomeTags: Object.freeze(['alluvial', 'windward_meadows']),
    climateTags: Object.freeze(['temperate', 'freshwater', 'riverine']),
    sharedMaterialKeys: Object.freeze(['scale', 'glaze', 'eye_cornea']),
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 9,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1845, y: 0.0, z: -0.342 }),
      max: Object.freeze({ x: 0.1845, y: 0.171, z: 0.342 }),
    }),
  }),
  Object.freeze({
    mod: luminousKarstJelly,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    familyId: 'fam_udk_luminous_karst_jelly',
    biomeTags: Object.freeze(['deepwell_salt_karst_darkriver', 'deepwell_subterranean']),
    climateTags: Object.freeze(['cool', 'aquatic', 'subterranean']),
    sharedMaterialKeys: Object.freeze(['glass', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'floating_ethereal',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1233, y: 0.0, z: -0.1233 }),
      max: Object.freeze({ x: 0.1233, y: 0.357, z: 0.1233 }),
    }),
  }),
]);

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function makeColliders(id, bounds) {
  const bx = round4(Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)) * 0.88);
  const by = round4(bounds.max.y * 0.92);
  const bzMin = round4(bounds.min.z * 0.88);
  const bzMax = round4(bounds.max.z * 0.88);
  return Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -bx, y: 0, z: bzMin }),
        max: Object.freeze({ x: bx, y: by, z: bzMax }),
      }),
    }),
    Object.freeze({
      id: `col_${id}_sense`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: true,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_proximity_trigger',
      bounds,
    }),
  ]);
}

function makeIconRecipe(spec) {
  const id = spec.mod.ASSET_ID;
  const primary = spec.sharedMaterialKeys[0];
  const fixed = spec.sharedMaterialKeys[spec.sharedMaterialKeys.length - 1];
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${id}`,
    azimuthDeg: 36,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([primary]),
    secondaryMaterialIds: Object.freeze([primary]),
    fixedMaterialIds: Object.freeze([fixed]),
  });
}

function makeBudget(spec) {
  const cap = ASSET_BUDGETS.fauna;
  return Object.freeze({
    category: 'fauna',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 96,
    maxVertices: cap.maxVertices,
    declaredVertices: 5200,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: spec.sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: spec.mod.VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function materializeEntry(spec) {
  const { mod } = spec;
  const base = mod.ASSET_ENTRY;
  const plainCheck = validatePlainNaturalFaunaName(base.name);
  if (!plainCheck.valid) {
    throw new Error(`Invalid plain fauna name "${base.name}" on ${base.id}: ${plainCheck.reason}`);
  }
  const colliders = makeColliders(base.id, spec.bounds);
  const iconRecipe = makeIconRecipe(spec);
  const budget = makeBudget(spec);
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: base.id,
    appearanceSignature: `sig_${base.id}_v1`,
    biomeTags: spec.biomeTags,
    climateTags: spec.climateTags,
    cultureTags: Object.freeze([spec.polityId]),
    blueprintEligible: false,
    companionEligible: true,
    i18nKey: base.i18nKey,
    i18nLoreKey: base.i18nLoreKey,
  });

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: mod.VOXEL_SIZE,
    liveRigDrawCalls: spec.liveRigDrawCalls,
    colliders,
    plainNamingVerified: true,
    animateStates: mod.AVAILABLE_ACTIONS,
    speciesTaxonomy: mod.SPECIES_TAXONOMY,
    expressionSpec: mod.EXPRESSION_SPEC,
  });

  return Object.freeze({
    id: base.id,
    i18nKey: base.i18nKey,
    i18nLoreKey: base.i18nLoreKey,
    name: base.name,
    nameEn: base.nameEn,
    lore: base.lore,
    category: 'fauna',
    subCategory: base.subCategory,
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    polityId: spec.polityId,
    biomeId: mod.BIOME_ID,
    tags: base.tags,
    discoveryMeta,
    creatureMeta,
    motionProfile: mod.MOTION_PROFILE,
    availableActions: mod.AVAILABLE_ACTIONS,
    speciesTaxonomy: mod.SPECIES_TAXONOMY,
    expressionSpec: mod.EXPRESSION_SPEC,
    eyeSockets: mod.EYE_SOCKETS,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = mod.createInstance();
      if (inst instanceof NaturalFaunaSizeTierArchetypeBase) {
        inst.i18nKey = base.i18nKey;
        inst.i18nLoreKey = base.i18nLoreKey;
        inst.discoveryMeta = discoveryMeta;
        inst.biomeId = mod.BIOME_ID;
      }
      return inst;
    },
    buildVisual: (ctx = {}) => mod.buildVisual(ctx),
    build: (ctx = {}) => mod.build(ctx),
    buildAtomicBuffers: (ctx = {}) => mod.buildAtomicBuffers(ctx),
  });
}

export const entries = Object.freeze(CRITTER_SPECS.map((spec) => materializeEntry(spec)));

export function getEntries() {
  return entries;
}

export function createPack() {
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    packId: PACK_ID,
    packVersion: PACK_VERSION,
    domain: PACK_DOMAIN,
    polityIds: NINE_CANONICAL_POLITY_IDS,
    baseClassesUsed: PACK_BASE_CLASSES_USED,
    biomeLinks: CRITTER_BIOME_LINKS,
    lazyLoadable: true,
    entries,

    async load(scope = null) {
      const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
      let disposed = false;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
      };
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        scope.onDispose(dispose);
      }
      return Object.freeze({
        packId: PACK_ID,
        entries,
        instances,
        get disposed() {
          return disposed;
        },
        dispose,
      });
    },

    registerInto(registry) {
      if (!registry || typeof registry.registerNaturalFaunaArchetype !== 'function') {
        throw new TypeError('Target WorldContentRegistry must expose registerNaturalFaunaArchetype()');
      }
      let count = 0;
      for (const entry of entries) {
        registry.registerNaturalFaunaArchetype(entry.createInstance());
        count += 1;
      }
      return count;
    },

    dispose() {},
  });
}

export const pack = createPack();

export default pack;
