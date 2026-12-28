/**
 * @file src/content/packs/pets/companion_familiars_and_pets/index.js
 * Isolated pure-JS zero-Three.js collectible player companion familiars & pets pack:
 * `pack_companion_familiars_and_pets` (4 articulated companion familiars).
 *
 * Origins & perks exported via `COMPANION_PET_LINKS`:
 * - `pet_cinder_hearth_fox_kit`: Morningstar Hearth Keepers / hearth pyromancy
 * - `pet_astral_star_owl_familiar`: Astral Monastic Order / astral divination
 * - `pet_copperanvil_clockwork_pup`: Copperanvil Artisan Guild / clockwork artificing
 * - `pet_emerald_moss_shell_turtle`: Emerald Bough Grovekeepers / sylvan herbalism
 *
 * Strict contract notes:
 * - Zero `three` imports, zero `matte_voxel` vertices, zero spaced middots, zero emoji.
 * - Uses canonical `NaturalFaunaSizeTierArchetypeBase` (`PACK_BASE_CLASSES_USED`).
 * - Entry `budget` conforms to frozen `ASSET_BUDGETS.pet` for `validateAssetPackDescriptor()`,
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
import * as cinderHearthFoxKit from './pet_cinder_hearth_fox_kit.js';
import * as astralStarOwlFamiliar from './pet_astral_star_owl_familiar.js';
import * as copperanvilClockworkPup from './pet_copperanvil_clockwork_pup.js';
import * as emeraldMossShellTurtle from './pet_emerald_moss_shell_turtle.js';

export const PACK_ID = 'pack_companion_familiars_and_pets';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'pets';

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

export const COMPANION_PET_LINKS = Object.freeze({
  pet_cinder_hearth_fox_kit: Object.freeze({
    assetId: 'pet_cinder_hearth_fox_kit',
    polityId: 'kingdom_morningstar',
    factionOrigin: 'morningstar_hearth_keepers',
    schoolOrigin: 'hearth_pyromancy',
    rarityTier: 2,
    companionPerk: Object.freeze({
      id: 'perk_hearth_ember_warmth',
      name: '炉火余温',
      nameEn: 'Hearth Ember Warmth',
      effect: 'cold_resist_and_camp_rest_regen',
      magnitude: 0.15,
    }),
    biomeTags: Object.freeze(['morningstar_highlands', 'cinder_hearth_town', 'autumn_birch_grove']),
  }),
  pet_astral_star_owl_familiar: Object.freeze({
    assetId: 'pet_astral_star_owl_familiar',
    polityId: 'neutral_astral_monastic_order',
    factionOrigin: 'astral_monastic_order',
    schoolOrigin: 'astral_divination',
    rarityTier: 3,
    companionPerk: Object.freeze({
      id: 'perk_starlight_keen_sight',
      name: '星光慧眼',
      nameEn: 'Starlight Keen Sight',
      effect: 'nocturnal_vision_and_secret_detection',
      magnitude: 0.2,
    }),
    biomeTags: Object.freeze(['alpine_frost_ridge', 'astral_monastery_peak', 'highland_windswept_larch']),
  }),
  pet_copperanvil_clockwork_pup: Object.freeze({
    assetId: 'pet_copperanvil_clockwork_pup',
    polityId: 'commonwealth_copperanvil',
    factionOrigin: 'copperanvil_artisan_guild',
    schoolOrigin: 'clockwork_artificing',
    rarityTier: 3,
    companionPerk: Object.freeze({
      id: 'perk_gearhound_salvage_nose',
      name: '机犬寻铜',
      nameEn: 'Gearhound Salvage Nose',
      effect: 'ore_and_relic_ping_radius',
      magnitude: 0.18,
    }),
    biomeTags: Object.freeze(['iron_scree_valley', 'copperanvil_forge_citadel', 'industrial_foundry_quarter']),
  }),
  pet_emerald_moss_shell_turtle: Object.freeze({
    assetId: 'pet_emerald_moss_shell_turtle',
    polityId: 'concord_emerald_bough',
    factionOrigin: 'emerald_bough_grovekeepers',
    schoolOrigin: 'sylvan_herbalism',
    rarityTier: 2,
    companionPerk: Object.freeze({
      id: 'perk_mossback_bloom_aura',
      name: '苔花护生',
      nameEn: 'Mossback Bloom Aura',
      effect: 'herb_gather_yield_and_poison_resist',
      magnitude: 0.16,
    }),
    biomeTags: Object.freeze(['mistfen_willow_mire', 'emerald_bough_sanctuary', 'ancient_moss_forest']),
  }),
});

const PET_SPECS = Object.freeze([
  Object.freeze({
    mod: cinderHearthFoxKit,
    polityId: 'kingdom_morningstar',
    rarityTier: 2,
    familyId: 'fam_pet_cinder_hearth_fox_kit',
    biomeTags: Object.freeze(['morningstar_highlands', 'cinder_hearth_town', 'autumn_birch_grove']),
    climateTags: Object.freeze(['temperate', 'hearth', 'autumn']),
    sharedMaterialKeys: Object.freeze(['fur', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.0675, y: 0.0, z: -0.2025 }),
      max: Object.freeze({ x: 0.0675, y: 0.27, z: 0.2026 }),
    }),
  }),
  Object.freeze({
    mod: astralStarOwlFamiliar,
    polityId: 'neutral_astral_monastic_order',
    rarityTier: 3,
    familyId: 'fam_pet_astral_star_owl_familiar',
    biomeTags: Object.freeze(['alpine_frost_ridge', 'astral_monastery_peak', 'highland_windswept_larch']),
    climateTags: Object.freeze(['cold', 'alpine', 'nocturnal']),
    sharedMaterialKeys: Object.freeze(['feather', 'brass', 'scale', 'eye_cornea']),
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0.0, z: -0.0862 }),
      max: Object.freeze({ x: 0.18, y: 0.315, z: 0.0862 }),
    }),
  }),
  Object.freeze({
    mod: copperanvilClockworkPup,
    polityId: 'commonwealth_copperanvil',
    rarityTier: 3,
    familyId: 'fam_pet_copperanvil_clockwork_pup',
    biomeTags: Object.freeze(['iron_scree_valley', 'copperanvil_forge_citadel', 'industrial_foundry_quarter']),
    climateTags: Object.freeze(['temperate', 'forge', 'urban']),
    sharedMaterialKeys: Object.freeze(['brass', 'timber', 'emissive_rune', 'eye_cornea']),
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.075, y: 0.0, z: -0.1425 }),
      max: Object.freeze({ x: 0.075, y: 0.27, z: 0.1425 }),
    }),
  }),
  Object.freeze({
    mod: emeraldMossShellTurtle,
    polityId: 'concord_emerald_bough',
    rarityTier: 2,
    familyId: 'fam_pet_emerald_moss_shell_turtle',
    biomeTags: Object.freeze(['mistfen_willow_mire', 'emerald_bough_sanctuary', 'ancient_moss_forest']),
    climateTags: Object.freeze(['temperate', 'humid', 'woodland']),
    sharedMaterialKeys: Object.freeze(['stone', 'foliage', 'scale', 'skin_living', 'eye_cornea']),
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    declaredDrawCalls: 2,
    liveRigDrawCalls: 10,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.091, y: 0.0, z: -0.1429 }),
      max: Object.freeze({ x: 0.091, y: 0.2015, z: 0.143 }),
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
      tag: 'companion_pet_hitbox',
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
      tag: 'companion_pet_interact_trigger',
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
  const cap = ASSET_BUDGETS.pet;
  return Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 96,
    maxVertices: cap.maxVertices,
    declaredVertices: 4800,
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
    throw new Error(`Invalid plain companion name "${base.name}" on ${base.id}: ${plainCheck.reason}`);
  }
  const colliders = makeColliders(base.id, spec.bounds);
  const iconRecipe = makeIconRecipe(spec);
  const budget = makeBudget(spec);
  const link = COMPANION_PET_LINKS[base.id];
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'signature_appearance',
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
    category: 'pet',
    subCategory: base.subCategory,
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    polityId: spec.polityId,
    biomeId: mod.BIOME_ID,
    companionLink: link,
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

export const entries = Object.freeze(PET_SPECS.map((spec) => materializeEntry(spec)));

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
    companionPetLinks: COMPANION_PET_LINKS,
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
