/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/index.js
 * Wave 8 Round C8 Agent 5 (`pack_c8_ranch_livestock_pets_and_coops`):
 *   - 12 Ranch Livestock & Poultry (`fauna` -> `NaturalFaunaSizeTierArchetypeBase`)
 *   - 16 Exotic Domesticated Beasts & Companion Mini-Pets (`pet` -> `TameablePetArchetypeBase`)
 *   - 8 Ranch Troughs, Brood Incubators, Shearing & Apiary Interactive Props (`prop` -> `IsekaiRelicAndGuildArtifactBase`)
 * Total: 36 entries, all declaring `domain: 'fauna'` and stable `i18nKey` / `i18nLoreKey`.
 */

import {
  IsekaiRelicAndGuildArtifactBase,
  NaturalFaunaSizeTierArchetypeBase,
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { RANCH_COMPANION_PETS_SPECS } from './ranchCompanionPetsCatalog.js';
import { RANCH_COOPS_PROPS_SPECS } from './ranchCoopsPropsCatalog.js';
import { RANCH_LIVESTOCK_SPECS } from './ranchLivestockCatalog.js';
import { RANCH_SCULPTORS } from './ranchSculptors.js';
import { upgradeRanchPart1Entry } from './mastercraftPart1.js';
import { upgradeRanchPart2Entry } from './mastercraftPart2.js';
import {
  SHARED_RANCH_MATERIALS,
  buildRanchVisualHandle,
} from './voxelRanchMesher.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_banded_wash_raccoon.js';
import * as _p2Mod1 from './b6_p2_carrier_grey_homing_pigeon.js';
import * as _p2Mod2 from './b6_p2_jade_plume_herald_finch.js';
import * as _p2Mod3 from './b6_p2_mallard_puddle_duck.js';
import * as _p2Mod4 from './cul_p2_mineral_salt_lick_rack.js';
import * as _p2Mod5 from './b6_p2_nocturnal_glider_squirrel.js';
import * as _p2Mod6 from './b6_p2_red_comb_barred_hen.js';
import * as _p2Mod7 from './b6_p2_white_plume_grey_goose.js';
import * as _p2Mod8 from './b6_p2_whitecrest_sun_cockatoo.js';
import * as _p3Mod0 from './p3f_amber_wall_gecko_pet.js';
import * as _p3Mod1 from './p3f_azure_glow_cave_lizard.js';
import * as _p3Mod2 from './p3f_creekside_river_otter.js';
import * as _p3Mod3 from './p3f_curved_horn_goat.js';
import * as _p3Mod4 from './p3f_gentle_fleece_alpaca.js';
import * as _p3Mod5 from './p3f_gentle_plow_draft_ox.js';
import * as _p3Mod6 from './p3f_goldspot_tree_frog_pet.js';
import * as _p3Mod7 from './p3f_hardy_grey_pack_mule.js';
import * as _p3Mod8 from './p3f_holstein_dairy_cow.js';
import * as _p3Mod9 from './p3f_homestead_sheepdog.js';
import * as _p3Mod10 from './p3f_longear_sand_fennec_pet.js';
import * as _p3Mod11 from './p3f_mossback_stone_tortoise.js';
import * as _p3Mod12 from './p3f_nectar_honeybee_cluster.js';
import * as _p3Mod13 from './p3f_pinecone_red_squirrel.js';
import * as _p3Mod14 from './p3f_pink_snout_spotted_pig.js';
import * as _p3Mod15 from './p3f_short_ear_meadow_rabbit.js';
import * as _p3Mod16 from './p3f_shorttail_garden_hedgehog.js';
import * as _p3Mod17 from './p3f_snow_white_longtail_ferret.js';
import * as _p3Mod18 from './p3f_thick_fleece_sheep.js';
import * as _p3Mod19 from './p3f_truffle_black_snout_piglet.js';
import * as _p6aMod0 from './p6a_c8_rnch_double_tier_nesting_coop.js';
import * as _p6aMod1 from './p6a_c8_rnch_dovecote_homing_perch.js';
import * as _p6aMod2 from './p6a_c8_rnch_multi_box_cedar_apiary.js';
import * as _p6aMod3 from './p6a_c8_rnch_slatted_wood_hay_manger.js';
import * as _p6aMod4 from './p6a_c8_rnch_swivel_fleece_shearing_stand.js';
import * as _p6aMod5 from './p6a_c8_rnch_warm_straw_egg_incubator.js';

export const NINE_POLITY_IDS = Object.freeze([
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'NaturalFaunaSizeTierArchetypeBase',
  'TameablePetArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_36_SPECS = Object.freeze([
  ...RANCH_LIVESTOCK_SPECS,
  ...RANCH_COMPANION_PETS_SPECS,
  ...RANCH_COOPS_PROPS_SPECS,
]);

function round3(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function resolveStaticBounds(spec) {
  if (spec.bounds) {
    return {
      min: Object.freeze({ ...spec.bounds.min }),
      max: Object.freeze({ ...spec.bounds.max }),
    };
  }
  const halfX = round3((spec.grid.sx * spec.voxelSizeMeters) * 0.5);
  const halfZ = round3((spec.grid.sz * spec.voxelSizeMeters) * 0.5);
  const maxY = round3(spec.grid.sy * spec.voxelSizeMeters);
  return {
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  };
}

function createPolymorphicRanchInstance(entry, spec) {
  if (spec.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
    const inst = new NaturalFaunaSizeTierArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
    });
    inst.livestockYieldMeta = entry.livestockYieldMeta;
    return inst;
  }

  if (spec.baseClass === 'TameablePetArchetypeBase') {
    const inst = new TameablePetArchetypeBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      rigCategory: spec.rigCategory,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      voxelSize: spec.voxelSizeMeters,
      habitatMedium: spec.habitatMedium,
      dietType: spec.dietType,
      enforcePlainNaming: true,
      petSpeciesKey: entry.id,
      favoriteBaits: spec.favoriteBaits,
      followGaitSpec: {
        gaitStyle: spec.gaitStyle,
        idealFollowDistM: 1.5,
        catchUpSprintDistM: 4.5,
        strideFreqHz: 3.6,
        bobAmplitudeM: 0.04,
      },
      fieldSpecialtySpec: {
        specialtyType: spec.specialtyType,
        detectionRadiusM: 12.0,
        cooldownSec: 28,
        baseSkillCheckBonus: 3,
        cueActionZh: spec.cueActionZh,
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.14,
        pestAndRodentSuppressionPct: 0.7,
        nightBurglaryDeterrenceBonus: 0.22,
        preferredRestSlotType: 'pet_bed',
        idleShopBehaviorZh: spec.idleShopBehaviorZh,
      },
    });
    inst.companionSpecialtyMeta = entry.companionSpecialtyMeta;
    return inst;
  }

  if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
    const tm = spec.toolRoleMeta;
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: tm.requiredGuildPlateRank,
      appraisalDifficultyDc: 8,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: entry.name,
        maskedLoreZh: entry.lore,
        apparentRarity: 'common',
        disguisedStats: { durabilityMax: tm.durabilityMax },
        suspiciousAuraHintZh: '木料厚实榫卯严密的牧场常备设施',
      },
      revealedTrueState: {
        trueNameZh: entry.name,
        trueLoreZh: entry.lore,
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: {
          toolKind: tm.toolKind,
          durabilityMax: tm.durabilityMax,
          skillBonusTag: tm.skillBonusTag,
        },
        passivePowers: [tm.skillBonusTag],
      },
    });
    inst.ranchFacilityMeta = entry.ranchFacilityMeta;
    return inst;
  }

  throw new Error(`Unsupported baseClass "${spec.baseClass}" on "${spec.id}"`);
}

function createRanchEntryDescriptor(spec) {
  const sculptFn = RANCH_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const staticBounds = resolveStaticBounds(spec);
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMaterials = SHARED_RANCH_MATERIALS[spec.category];

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    bounds: Object.freeze({
      min: Object.freeze({
        x: round3(staticBounds.min.x),
        y: 0,
        z: round3(staticBounds.min.z),
      }),
      max: Object.freeze({
        x: round3(staticBounds.max.x),
        y: round3(staticBounds.max.y),
        z: round3(staticBounds.max.z),
      }),
    }),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: sharedMaterials,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const isCreatureOrPet = spec.category === 'fauna' || spec.category === 'pet';
  const creatureMeta = isCreatureOrPet
    ? Object.freeze({
        rigCategory: spec.rigCategory,
        sizeTier: spec.sizeTier,
        voxelSizeMeters: spec.voxelSizeMeters,
        plainNamingVerified: validatePlainNaturalFaunaName(spec.name).valid,
      })
    : undefined;

  const entry = {
    id: spec.id,
    i18nKey: `pack.c8.fauna.${spec.id}.name`,
    i18nLoreKey: `pack.c8.fauna.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'fauna',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze(staticBounds),
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    ...(spec.livestockYieldMeta ? { livestockYieldMeta: spec.livestockYieldMeta } : {}),
    ...(spec.companionSpecialtyMeta ? { companionSpecialtyMeta: spec.companionSpecialtyMeta } : {}),
    ...(spec.ranchFacilityMeta ? { ranchFacilityMeta: spec.ranchFacilityMeta } : {}),
    ...(spec.toolRoleMeta ? { toolRoleMeta: spec.toolRoleMeta } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    createInstance() {
      return createPolymorphicRanchInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildRanchVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

const RANCH_ENTRIES = Object.freeze(ALL_36_SPECS.map((spec) => upgradeRanchPart2Entry(upgradeRanchPart1Entry(createRanchEntryDescriptor(spec)))));

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c8_ranch_livestock_pets_and_coops',
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: RANCH_ENTRIES,

  async load(scope = null) {
    const instances = RANCH_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: 'pack_c8_ranch_livestock_pets_and_coops',
      entries: RANCH_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const sh = scopeHandle;
        scopeHandle = null;
        if (sh && !sh.disposed && typeof sh.dispose === 'function') {
          sh.dispose();
        }
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      if (typeof scope.track === 'function') {
        scopeHandle = scope.track(record, {
          kind: 'other',
          category: 'pack_record',
        });
      } else if (typeof scope.onDispose === 'function') {
        cancelCallback = scope.onDispose(() => {
          cancelCallback = null;
          record.dispose();
        });
      }
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of RANCH_ENTRIES) {
      const instance = entry.createInstance();
      if (entry.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
        registry.registerNaturalFaunaArchetype(instance);
      } else if (entry.baseClass === 'TameablePetArchetypeBase') {
        registry.registerTameablePetArchetype(instance);
      } else if (entry.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
        registry.registerIsekaiRelicOrArtifact(instance);
      } else {
        throw new Error(`Unexpected baseClass "${entry.baseClass}"`);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      rec.dispose();
    }
    activePackRecords.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c8_rnch_banded_wash_raccoon: Object.freeze({ mod: _p2Mod0, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1282, y: 0.0, z: -0.4988 }), max: Object.freeze({ x: 0.1282, y: 0.399, z: 0.4988 }) }) }),
  c8_rnch_carrier_grey_homing_pigeon: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.076, y: 0.0, z: -0.22 }), max: Object.freeze({ x: 0.076, y: 0.256, z: 0.22 }) }) }),
  c8_rnch_jade_plume_herald_finch: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1725, y: 0.0, z: -0.13 }), max: Object.freeze({ x: 0.1725, y: 0.19, z: 0.13 }) }) }),
  c8_rnch_mallard_puddle_duck: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.42275, y: 0.0, z: -0.2992 }), max: Object.freeze({ x: 0.42275, y: 0.3895, z: 0.2992 }) }) }),
  c8_rnch_mineral_salt_lick_rack: Object.freeze({ mod: _p2Mod4, vs: 0.012, span: Object.freeze([68, 88, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.342, y: 0.0, z: -0.222 }), max: Object.freeze({ x: 0.342, y: 1.044, z: 0.222 }) }) }),
  c8_rnch_nocturnal_glider_squirrel: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.18, y: 0.0, z: -0.276 }), max: Object.freeze({ x: 0.18, y: 0.216, z: 0.276 }) }) }),
  c8_rnch_red_comb_barred_hen: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.115, y: 0.0, z: -0.25 }), max: Object.freeze({ x: 0.115, y: 0.43, z: 0.25 }) }) }),
  c8_rnch_white_plume_grey_goose: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.5885, y: 0.0, z: -0.3905 }), max: Object.freeze({ x: 0.5885, y: 0.715, z: 0.3905 }) }) }),
  c8_rnch_whitecrest_sun_cockatoo: Object.freeze({ mod: _p2Mod8, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.34, y: 0.0, z: -0.244 }), max: Object.freeze({ x: 0.34, y: 0.44, z: 0.244 }) }) }),
  c8_rnch_amber_wall_gecko_pet: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.0065, bounds: Object.freeze({ min: Object.freeze({ x: -0.0812, y: 0.0, z: -0.2892 }), max: Object.freeze({ x: 0.0812, y: 0.1625, z: 0.2892 }) }) }),
  c8_rnch_azure_glow_cave_lizard: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.12375, y: 0.0, z: -0.3675 }), max: Object.freeze({ x: 0.12375, y: 0.1725, z: 0.3675 }) }) }),
  c8_rnch_creekside_river_otter: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.0095, bounds: Object.freeze({ min: Object.freeze({ x: -0.09025, y: 0.0, z: -0.456 }), max: Object.freeze({ x: 0.09025, y: 0.228, z: 0.456 }) }) }),
  c8_rnch_curved_horn_goat: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.175, y: 0.0, z: -0.504 }), max: Object.freeze({ x: 0.175, y: 1.064, z: 0.504 }) }) }),
  c8_rnch_gentle_fleece_alpaca: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -0.232, y: 0.0, z: -0.744 }), max: Object.freeze({ x: 0.232, y: 1.472, z: 0.744 }) }) }),
  c8_rnch_gentle_plow_draft_ox: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0.0, z: -0.8 }), max: Object.freeze({ x: 0.43, y: 1.36, z: 0.8 }) }) }),
  c8_rnch_goldspot_tree_frog_pet: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.0065, bounds: Object.freeze({ min: Object.freeze({ x: -0.1365, y: 0.0, z: -0.16575 }), max: Object.freeze({ x: 0.1365, y: 0.182, z: 0.16575 }) }) }),
  c8_rnch_hardy_grey_pack_mule: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.018, bounds: Object.freeze({ min: Object.freeze({ x: -0.351, y: 0.0, z: -0.774 }), max: Object.freeze({ x: 0.351, y: 1.53, z: 0.774 }) }) }),
  c8_rnch_holstein_dairy_cow: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.019, bounds: Object.freeze({ min: Object.freeze({ x: -0.3135, y: 0.0, z: -1.064 }), max: Object.freeze({ x: 0.3135, y: 1.387, z: 1.064 }) }) }),
  c8_rnch_homestead_sheepdog: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.679 }), max: Object.freeze({ x: 0.147, y: 0.742, z: 0.679 }) }) }),
  c8_rnch_longear_sand_fennec_pet: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0095, bounds: Object.freeze({ min: Object.freeze({ x: -0.1377, y: 0.0, z: -0.36105 }), max: Object.freeze({ x: 0.1377, y: 0.456, z: 0.36105 }) }) }),
  c8_rnch_mossback_stone_tortoise: Object.freeze({ mod: _p3Mod11, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.1658, y: 0.0, z: -0.31875 }), max: Object.freeze({ x: 0.1658, y: 0.306, z: 0.31875 }) }) }),
  c8_rnch_nectar_honeybee_cluster: Object.freeze({ mod: _p3Mod12, creature: true, vs: 0.0068, bounds: Object.freeze({ min: Object.freeze({ x: -0.2142, y: 0.0, z: -0.2074 }), max: Object.freeze({ x: 0.2142, y: 0.2176, z: 0.2074 }) }) }),
  c8_rnch_pinecone_red_squirrel: Object.freeze({ mod: _p3Mod13, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.0595, y: 0.0, z: -0.203 }), max: Object.freeze({ x: 0.0595, y: 0.364, z: 0.203 }) }) }),
  c8_rnch_pink_snout_spotted_pig: Object.freeze({ mod: _p3Mod14, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.175, y: 0.0, z: -0.497 }), max: Object.freeze({ x: 0.175, y: 0.532, z: 0.497 }) }) }),
  c8_rnch_short_ear_meadow_rabbit: Object.freeze({ mod: _p3Mod15, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.1, y: 0.0, z: -0.228 }), max: Object.freeze({ x: 0.1, y: 0.408, z: 0.228 }) }) }),
  c8_rnch_shorttail_garden_hedgehog: Object.freeze({ mod: _p3Mod16, creature: true, vs: 0.0062, bounds: Object.freeze({ min: Object.freeze({ x: -0.0899, y: 0.0, z: -0.2077 }), max: Object.freeze({ x: 0.0899, y: 0.2046, z: 0.2077 }) }) }),
  c8_rnch_snow_white_longtail_ferret: Object.freeze({ mod: _p3Mod17, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.05625, y: 0.0, z: -0.4425 }), max: Object.freeze({ x: 0.05625, y: 0.2475, z: 0.4425 }) }) }),
  c8_rnch_thick_fleece_sheep: Object.freeze({ mod: _p3Mod18, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.245, y: 0.0, z: -0.462 }), max: Object.freeze({ x: 0.245, y: 0.714, z: 0.462 }) }) }),
  c8_rnch_truffle_black_snout_piglet: Object.freeze({ mod: _p3Mod19, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.2835 }), max: Object.freeze({ x: 0.1125, y: 0.324, z: 0.2835 }) }) }),
  c8_rnch_double_tier_nesting_coop: Object.freeze({ mod: _p6aMod0, vs: 0.03125, span: Object.freeze([64, 68, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0, z: -0.7188 }), max: Object.freeze({ x: 0.8906, y: 2.0313, z: 0.7188 }) }) }),
  c8_rnch_dovecote_homing_perch: Object.freeze({ mod: _p6aMod1, vs: 0.025, span: Object.freeze([84, 124, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7125, y: 0, z: -0.7125 }), max: Object.freeze({ x: 0.7125, y: 3.075, z: 0.7125 }) }) }),
  c8_rnch_multi_box_cedar_apiary: Object.freeze({ mod: _p6aMod2, vs: 0.018, span: Object.freeze([112, 80, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9, y: 0, z: -0.513 }), max: Object.freeze({ x: 0.9, y: 1.152, z: 0.513 }) }) }),
  c8_rnch_slatted_wood_hay_manger: Object.freeze({ mod: _p6aMod3, vs: 0.02, span: Object.freeze([116, 84, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1, y: 0, z: -0.52 }), max: Object.freeze({ x: 1, y: 1.66, z: 0.52 }) }) }),
  c8_rnch_swivel_fleece_shearing_stand: Object.freeze({ mod: _p6aMod4, vs: 0.03125, span: Object.freeze([68, 60, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0, z: -0.7344 }), max: Object.freeze({ x: 0.8906, y: 1.8125, z: 0.7344 }) }) }),
  c8_rnch_warm_straw_egg_incubator: Object.freeze({ mod: _p6aMod5, vs: 0.03125, span: Object.freeze([56, 52, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6406, y: 0, z: -0.4688 }), max: Object.freeze({ x: 0.6406, y: 1.5, z: 0.4688 }) }) }),
});
import { applyBucket1CloudRepoPack } from '../bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES));

export default pack;
