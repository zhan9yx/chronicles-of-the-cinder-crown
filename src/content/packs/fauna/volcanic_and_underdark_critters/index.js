/**
 * @file src/content/packs/fauna/volcanic_and_underdark_critters/index.js
 * Isolated pure-JS zero-Three.js ambient fauna pack:
 * `pack_volcanic_and_underdark_critters` (4 articulated volcanic & underdark critters).
 *
 * Biomes targeted via `CRITTER_BIOME_LINKS`:
 * - `cinder_charred_thicket`: `crit_volc_cinder_moth`, `crit_volc_ember_gecko`
 * - `underdark_mycelium_cavern`: `crit_udk_sporelight_beetle`
 * - `deepwell_salt_karst_darkriver`: `crit_karst_blind_cave_newt`
 *
 * Strict contract notes:
 * - Zero `three` imports, zero `matte_voxel` vertices, zero spaced middots, zero emoji.
 * - Uses canonical `NaturalFaunaSizeTierArchetypeBase` (registered in `POLYMORPHIC_BASE_CLASSES`
 *   in `src/contracts/validators.js` and extending `ArticulatedCreatureSculptBase`; note
 *   `LivingCreatureBase` does not exist in this repository).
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
import * as cinderMoth from './crit_volc_cinder_moth.js';
import * as emberGecko from './crit_volc_ember_gecko.js';
import * as sporelightBeetle from './crit_udk_sporelight_beetle.js';
import * as blindCaveNewt from './crit_karst_blind_cave_newt.js';

export const PACK_ID = 'pack_volcanic_and_underdark_critters';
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
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crit_volc_cinder_moth',
      weight: 1.25,
      habitatMedium: 'arboreal_avian',
      groupSize: Object.freeze([2, 5]),
      activity: 'nocturnal_dusk',
    }),
    Object.freeze({
      assetId: 'crit_volc_ember_gecko',
      weight: 1.0,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 3]),
      activity: 'crepuscular',
    }),
  ]),
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crit_udk_sporelight_beetle',
      weight: 1.35,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 4]),
      activity: 'continuous_subterranean',
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'crit_karst_blind_cave_newt',
      weight: 1.2,
      habitatMedium: 'amphibious',
      groupSize: Object.freeze([1, 3]),
      activity: 'continuous_subterranean',
    }),
  ]),
});

const CRITTER_SPECS = Object.freeze([
  Object.freeze({
    mod: cinderMoth,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 1,
    familyId: 'fam_volc_cinder_moth',
    biomeTags: Object.freeze(['cinder_charred_thicket', 'volcanic_ash']),
    climateTags: Object.freeze(['hot', 'arid', 'ash']),
    sharedMaterialKeys: Object.freeze(['fur', 'silk', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 8,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1625, y: 0.0, z: -0.1075 }),
      max: Object.freeze({ x: 0.1625, y: 0.1, z: 0.1075 }),
    }),
  }),
  Object.freeze({
    mod: emberGecko,
    polityId: 'marches_ironthorn',
    rarityTier: 1,
    familyId: 'fam_volc_ember_gecko',
    biomeTags: Object.freeze(['cinder_charred_thicket', 'volcanic_ash']),
    climateTags: Object.freeze(['hot', 'arid', 'basalt']),
    sharedMaterialKeys: Object.freeze(['scale', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 10,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.08525, y: 0.0, z: -0.165 }),
      max: Object.freeze({ x: 0.08525, y: 0.066, z: 0.165 }),
    }),
  }),
  Object.freeze({
    mod: sporelightBeetle,
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 1,
    familyId: 'fam_udk_sporelight_beetle',
    biomeTags: Object.freeze(['underdark_mycelium_cavern', 'deepwell_subterranean']),
    climateTags: Object.freeze(['cool', 'humid', 'subterranean']),
    sharedMaterialKeys: Object.freeze(['scale', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'arachnid',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.09075, y: 0.0, z: -0.11275 }),
      max: Object.freeze({ x: 0.09075, y: 0.132, z: 0.11275 }),
    }),
  }),
  Object.freeze({
    mod: blindCaveNewt,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 2,
    familyId: 'fam_karst_blind_cave_newt',
    biomeTags: Object.freeze(['deepwell_salt_karst_darkriver', 'deepwell_subterranean']),
    climateTags: Object.freeze(['cool', 'aquatic', 'subterranean']),
    sharedMaterialKeys: Object.freeze(['skin_living', 'feather', 'glass']),
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.06325, y: 0.0, z: -0.17875 }),
      max: Object.freeze({ x: 0.06325, y: 0.0825, z: 0.17875 }),
    }),
  }),
]);

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function makeColliders(id, bounds) {
  const bx = round4(bounds.max.x * 0.88);
  const by = round4(bounds.max.y * 0.92);
  const bz = round4(bounds.max.z * 0.88);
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
        min: Object.freeze({ x: -bx, y: 0, z: -bz }),
        max: Object.freeze({ x: bx, y: by, z: bz }),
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
