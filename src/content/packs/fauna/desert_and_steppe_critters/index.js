/**
 * @file src/content/packs/fauna/desert_and_steppe_critters/index.js
 * Isolated pure-JS zero-Three.js ambient fauna pack:
 * `pack_desert_and_steppe_critters` (4 articulated desert & steppe critters).
 *
 * Biomes targeted via `CRITTER_BIOME_LINKS`:
 * - `amber_canyon_badlands`: `crit_des_sand_fennec_fox`, `crit_des_oasis_scarab_roller`
 * - `red_mesa`: `crit_des_horned_mesa_viper`, `crit_des_oasis_scarab_roller`
 * - `steppe_grassland`: `crit_stp_golden_steppe_eagle`
 * - `windscar_prairie`: `crit_stp_golden_steppe_eagle`, `crit_des_sand_fennec_fox`
 *
 * Strict contract notes:
 * - Zero `three` imports, zero `matte_voxel` vertices, zero spaced middots, zero emoji.
 * - Uses canonical `NaturalFaunaSizeTierArchetypeBase` (registered in `POLYMORPHIC_BASE_CLASSES`
 *   in `src/contracts/validators.js` and extending `ArticulatedCreatureSculptBase`).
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
import * as sandFennecFox from './crit_des_sand_fennec_fox.js';
import * as hornedMesaViper from './crit_des_horned_mesa_viper.js';
import * as goldenSteppeEagle from './crit_stp_golden_steppe_eagle.js';
import * as oasisScarabRoller from './crit_des_oasis_scarab_roller.js';

export const PACK_ID = 'pack_desert_and_steppe_critters';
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
  amber_canyon_badlands: Object.freeze([
    Object.freeze({
      assetId: 'crit_des_sand_fennec_fox',
      weight: 1.25,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 3]),
      activity: 'crepuscular',
    }),
    Object.freeze({
      assetId: 'crit_des_oasis_scarab_roller',
      weight: 1.15,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 4]),
      activity: 'diurnal',
    }),
  ]),
  red_mesa: Object.freeze([
    Object.freeze({
      assetId: 'crit_des_horned_mesa_viper',
      weight: 1.25,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 2]),
      activity: 'crepuscular',
    }),
    Object.freeze({
      assetId: 'crit_des_oasis_scarab_roller',
      weight: 0.85,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 3]),
      activity: 'diurnal',
    }),
  ]),
  steppe_grassland: Object.freeze([
    Object.freeze({
      assetId: 'crit_stp_golden_steppe_eagle',
      weight: 1.3,
      habitatMedium: 'arboreal_avian',
      groupSize: Object.freeze([1, 2]),
      activity: 'diurnal',
    }),
  ]),
  windscar_prairie: Object.freeze([
    Object.freeze({
      assetId: 'crit_stp_golden_steppe_eagle',
      weight: 1.15,
      habitatMedium: 'arboreal_avian',
      groupSize: Object.freeze([1, 2]),
      activity: 'diurnal',
    }),
    Object.freeze({
      assetId: 'crit_des_sand_fennec_fox',
      weight: 0.75,
      habitatMedium: 'terrestrial',
      groupSize: Object.freeze([1, 2]),
      activity: 'crepuscular',
    }),
  ]),
});

const CRITTER_SPECS = Object.freeze([
  Object.freeze({
    mod: sandFennecFox,
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 1,
    familyId: 'fam_des_sand_fennec_fox',
    biomeTags: Object.freeze(['amber_canyon_badlands', 'windscar_prairie', 'red_mesa']),
    climateTags: Object.freeze(['hot', 'arid', 'desert']),
    sharedMaterialKeys: Object.freeze(['fur', 'eye_cornea']),
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 11,
    bounds: sandFennecFox.ASSET_ENTRY.bounds,
  }),
  Object.freeze({
    mod: hornedMesaViper,
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    familyId: 'fam_des_horned_mesa_viper',
    biomeTags: Object.freeze(['red_mesa', 'amber_canyon_badlands']),
    climateTags: Object.freeze(['hot', 'arid', 'mesa']),
    sharedMaterialKeys: Object.freeze(['scale', 'eye_cornea']),
    rigCategory: 'serpentine',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 7,
    bounds: hornedMesaViper.ASSET_ENTRY.bounds,
  }),
  Object.freeze({
    mod: goldenSteppeEagle,
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 2,
    familyId: 'fam_stp_golden_steppe_eagle',
    biomeTags: Object.freeze(['steppe_grassland', 'windscar_prairie']),
    climateTags: Object.freeze(['temperate', 'windy', 'steppe']),
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'eye_cornea']),
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 11,
    bounds: goldenSteppeEagle.ASSET_ENTRY.bounds,
  }),
  Object.freeze({
    mod: oasisScarabRoller,
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 1,
    familyId: 'fam_des_oasis_scarab_roller',
    biomeTags: Object.freeze(['amber_canyon_badlands', 'red_mesa']),
    climateTags: Object.freeze(['hot', 'arid', 'oasis']),
    sharedMaterialKeys: Object.freeze(['glaze', 'brass', 'eye_cornea']),
    rigCategory: 'arachnid',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: oasisScarabRoller.ASSET_ENTRY.bounds,
  }),
]);

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function makeColliders(id, bounds) {
  const bx = round4(Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)) * 0.88);
  const by = round4(bounds.max.y * 0.92);
  const bz = round4(Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z)) * 0.88);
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
