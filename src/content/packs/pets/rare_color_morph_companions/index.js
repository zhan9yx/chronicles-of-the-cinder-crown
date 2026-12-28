/**
 * @file src/content/packs/pets/rare_color_morph_companions/index.js
 * Wave 8 Track C Round C9 — Subagent 8/10 (`pack_c9_rare_color_morph_companions`):
 * 28 Rare Color-Morph & Hidden-Encounter Mounts and Companion Critters (`domain: 'pets'`,
 * `category: 'pet'`, `baseClass: 'TameablePetArchetypeBase'`):
 * - 14 Rare Color-Morph & Encounter Mounts (`sizeTier: 'large_beast'`, with `saddle_seat` sockets)
 * - 14 Elusive Hidden-Encounter Companion Critters (`sizeTier: 'tiny_critter' | 'small_fauna'`)
 *
 * Every entry carries stable `i18nKey` / `i18nLoreKey`, complete `creatureMeta` passing
 * `validatePlainNaturalFaunaName`, complete `discoveryMeta` (`companionEligible: true`)
 * passing `validateAssetDiscoveryMeta`, and exposes >= 11 distinct surface shades.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  TameablePetArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  RARE_PET_SHARED_MATERIALS,
  buildRarePetAssetVisual,
  makeRarePetEnvelopeBounds,
} from './rareCompanionVoxelMesher.js';
import { RARE_CRITTER_SPECS } from './rareCritterSpecs.js';
import { RARE_MOUNT_SPECS } from './rareMountSpecs.js';
import { upgradeC9RareCompanionPart1Entry } from './mastercraftPart1.js';
import { upgradeC9RareCompanionPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_amber_glider_beast.js';
import * as _p2Mod1 from './b6_p2_crystalwing_rock_gecko.js';
import * as _p2Mod2 from './b6_p2_goldcrest_dawn_finch.js';
import * as _p2Mod3 from './b6_p2_jadeplume_chickadee.js';
import * as _p2Mod4 from './b6_p2_nightglow_gold_owl.js';
import * as _p2Mod5 from './b6_p2_redplume_swift_strider.js';
import * as _p3Mod0 from './p3f_amberstripe_honey_badger.js';
import * as _p3Mod1 from './p3f_blackhorn_plate_rhino.js';
import * as _p3Mod2 from './p3f_blacknose_truffle_hound.js';
import * as _p3Mod3 from './p3f_celadon_hermit_crab.js';
import * as _p3Mod4 from './p3f_copperplate_gear_steed.js';
import * as _p3Mod5 from './p3f_coral_bay_camel.js';
import * as _p3Mod6 from './p3f_frostblue_mane_wolf.js';
import * as _p3Mod7 from './p3f_frostblue_snow_fox.js';
import * as _p3Mod8 from './p3f_glazemoss_stone_turtle.js';
import * as _p3Mod9 from './p3f_gloomcrystal_cavern_lizard.js';
import * as _p3Mod10 from './p3f_goldstripe_dune_camel.js';
import * as _p3Mod11 from './p3f_greysail_twinsaddle_mule.js';
import * as _p3Mod12 from './p3f_hearth_tabby_cat.js';
import * as _p3Mod13 from './p3f_jadesaddle_grove_elk.js';
import * as _p3Mod14 from './p3f_mapleleaf_tail_squirrel.js';
import * as _p3Mod15 from './p3f_redmane_crag_ram.js';
import * as _p3Mod16 from './p3f_silvermane_plate_steed.js';
import * as _p3Mod17 from './p3f_silverspot_brook_otter.js';
import * as _p3Mod18 from './p3f_snowfluff_lop_rabbit.js';
import * as _p3Mod19 from './p3f_starspot_float_jelly.js';
import * as _p3Mod20 from './p3f_starspot_highland_yak.js';
import * as _p3Mod21 from './p3f_whiteear_snow_stag.js';

export { RARE_MOUNT_SPECS, RARE_CRITTER_SPECS };

export const PACK_ID = 'pack_c9_rare_color_morph_companions';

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

export const CANONICAL_RARE_PET_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'trot_canter',
  'happy_groom',
  'feed_react',
  'rest_curl',
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function makeIdentityQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation: makeIdentityQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
}

function makeColliders(id, bounds, isMount) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: !isMount,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: isMount ? 'rare_mount_hitbox' : 'rare_companion_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);
}

function makeIconRecipe(spec) {
  return Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.companionRole === 'mount' ? 36 : 34,
    elevationDeg: spec.companionRole === 'mount' ? 25 : 28,
    bakeResolutionPx: 256,
    outputSizePx: spec.companionRole === 'mount' ? 128 : 96,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeBudget(spec) {
  const cap = ASSET_BUDGETS.pet;
  return Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: RARE_PET_SHARED_MATERIALS.length,
    sharedMaterialKeys: RARE_PET_SHARED_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

function makeSockets(spec, bounds) {
  if (spec.companionRole === 'mount') {
    const [sx, sy, sz] = spec.saddleOffset;
    return Object.freeze([
      makeSocketTransform('saddle_seat', 'spine', sx, sy, sz),
      makeSocketTransform('rein_grip', 'neck', 0, bounds.max.y * 0.72, bounds.max.z * 0.46),
      makeSocketTransform('saddlebag_hook', 'spine', bounds.max.x * 0.76, bounds.max.y * 0.52, -0.16),
      makeSocketTransform('head_pat', 'head', 0, bounds.max.y * 0.84, bounds.max.z * 0.78),
    ]);
  }
  return Object.freeze([
    makeSocketTransform('head_pat', 'head', 0, bounds.max.y * 0.82, bounds.max.z * 0.62),
    makeSocketTransform('collar_tag', 'neck', 0, bounds.max.y * 0.54, bounds.max.z * 0.44),
    makeSocketTransform('treat_mouth', 'head', 0, bounds.max.y * 0.62, bounds.max.z * 0.86),
  ]);
}

function makeDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const ds = spec.discoverySpec;
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: ds.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'signature_appearance',
    familyId: ds.familyId,
    variantId: ds.variantId,
    appearanceSignature: ds.appearanceSignature,
    biomeTags: Object.freeze([...ds.biomeTags]),
    climateTags: Object.freeze([...ds.climateTags]),
    cultureTags: Object.freeze([...ds.cultureTags]),
    sourceEventTags: Object.freeze([...ds.sourceEventTags]),
    blueprintEligible: false,
    companionEligible: true,
    i18nKey,
    i18nLoreKey,
  });
}

function createRareCompanionEntry(spec) {
  const isMount = spec.companionRole === 'mount';
  const i18nKey = `pack.c9.pets.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.pets.${spec.id}.lore`;
  const bounds = makeRarePetEnvelopeBounds(spec.gridDims, spec.voxelSizeMeters, spec.bounds);
  const colliders = makeColliders(spec.id, bounds, isMount);
  const sockets = makeSockets(spec, bounds);
  const iconRecipe = makeIconRecipe(spec);
  const budget = makeBudget(spec);
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  if (!plainCheck.valid) {
    throw new Error(`Plain naming gate failed for "${spec.id}" (${spec.name}): ${plainCheck.reason}`);
  }

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_RARE_PET_ANIMATE_STATES,
  });

  const discoveryMeta = makeDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'pet',
    domain: 'pets',
    baseClass: 'TameablePetArchetypeBase',
    companionRole: spec.companionRole,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets: sockets,
    budget,
    iconRecipe,
    creatureMeta,
    discoveryMeta,
    createInstance() {
      const inst = new TameablePetArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        petSpeciesKey: spec.id,
        rigCategory: spec.rigCategory,
        sizeTier: spec.sizeTier,
        bodySizeM: spec.bodySizeM,
        voxelSize: spec.voxelSizeMeters,
        habitatMedium: spec.habitatMedium,
        dietType: spec.dietType,
        enforcePlainNaming: true,
        favoriteBaits: spec.favoriteBaits.map((b) => ({ ...b })),
        dislikedBaitIds: [...spec.dislikedBaitIds],
        followGaitSpec: {
          gaitStyle: spec.gaitStyle,
          idealFollowDistM: isMount ? 2.4 : 1.55,
          catchUpSprintDistM: isMount ? 6.8 : 4.6,
          strideFreqHz: isMount ? 2.6 : 3.8,
          bobAmplitudeM: isMount ? 0.065 : 0.038,
          canBoardSeafaringVessel: true,
        },
        fieldSpecialtySpec: {
          specialtyType: spec.specialtyType,
          detectionRadiusM: isMount ? 18.0 : 14.0,
          cooldownSec: 30,
          baseSkillCheckBonus: 3,
          cueActionZh: spec.cueActionZh,
        },
        homePremisesBehaviorSpec: {
          customerFootfallBonusPct: isMount ? 0.18 : 0.15,
          pestAndRodentSuppressionPct: 0.75,
          nightBurglaryDeterrenceBonus: isMount ? 0.36 : 0.28,
          preferredRestSlotType: 'pet_bed',
          idleShopBehaviorZh: spec.idleShopBehaviorZh,
        },
        buildRigFn(materials, _vs, variantSeed = 0) {
          return buildRarePetAssetVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
      inst.discoveryMeta = discoveryMeta;
      inst.companionRole = spec.companionRole;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildRarePetAssetVisual(spec, ctx);
    },
  });
}

export const RARE_MOUNT_ENTRIES = Object.freeze(
  RARE_MOUNT_SPECS.map((spec) => upgradeC9RareCompanionPart1Entry(createRareCompanionEntry(spec)))
);
export const RARE_CRITTER_ENTRIES = Object.freeze(
  RARE_CRITTER_SPECS.map((spec) => upgradeC9RareCompanionPart2Entry(createRareCompanionEntry(spec)))
);

const ALL_ENTRIES = Object.freeze([...RARE_MOUNT_ENTRIES, ...RARE_CRITTER_ENTRIES]);

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'pets',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['TameablePetArchetypeBase']),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelCallback = null;

    const record = {
      packId: PACK_ID,
      entries: ALL_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelCallback = scope.onDispose(() => {
        cancelCallback = null;
        record.dispose();
      });
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const inst = entry.createInstance();
      registry.registerTameablePetArchetype(inst);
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
  c9_pet_amber_glider_beast: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.03, bounds: Object.freeze({ min: Object.freeze({ x: -1.695, y: 0.0, z: -1.2 }), max: Object.freeze({ x: 1.695, y: 1.23, z: 1.2 }) }) }),
  c9_pet_crystalwing_rock_gecko: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.292, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 0.292, y: 0.24, z: 0.3 }) }) }),
  c9_pet_goldcrest_dawn_finch: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.0038, bounds: Object.freeze({ min: Object.freeze({ x: -0.399, y: 0.0, z: -0.378 }), max: Object.freeze({ x: 0.399, y: 0.49, z: 0.378 }) }) }),
  c9_pet_jadeplume_chickadee: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1897, y: 0.0, z: -0.18145 }), max: Object.freeze({ x: 0.1897, y: 0.242, z: 0.18145 }) }) }),
  c9_pet_nightglow_gold_owl: Object.freeze({ mod: _p2Mod4, creature: true, vs: 0.012, bounds: Object.freeze({ min: Object.freeze({ x: -0.678, y: 0.0, z: -0.378 }), max: Object.freeze({ x: 0.678, y: 0.756, z: 0.378 }) }) }),
  c9_pet_redplume_swift_strider: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.032, bounds: Object.freeze({ min: Object.freeze({ x: -0.464, y: 0.0, z: -1.248 }), max: Object.freeze({ x: 0.464, y: 1.984, z: 1.248 }) }) }),
  c9_pet_amberstripe_honey_badger: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.0105, bounds: Object.freeze({ min: Object.freeze({ x: -0.1229, y: 0.0, z: -0.33075 }), max: Object.freeze({ x: 0.1229, y: 0.294, z: 0.33075 }) }) }),
  c9_pet_blackhorn_plate_rhino: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.023, bounds: Object.freeze({ min: Object.freeze({ x: -0.3795, y: 0.0, z: -1.4375 }), max: Object.freeze({ x: 0.3795, y: 1.472, z: 1.4375 }) }) }),
  c9_pet_blacknose_truffle_hound: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.425 }), max: Object.freeze({ x: 0.135, y: 0.48, z: 0.425 }) }) }),
  c9_pet_celadon_hermit_crab: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.1435, y: 0.0, z: -0.168 }), max: Object.freeze({ x: 0.1435, y: 0.231, z: 0.168 }) }) }),
  c9_pet_copperplate_gear_steed: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.269, y: 0.0, z: -0.88 }), max: Object.freeze({ x: 0.269, y: 1.72, z: 0.88 }) }) }),
  c9_pet_coral_bay_camel: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.407, y: 0.0, z: -1.276 }), max: Object.freeze({ x: 0.407, y: 1.716, z: 1.276 }) }) }),
  c9_pet_frostblue_mane_wolf: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.019, bounds: Object.freeze({ min: Object.freeze({ x: -0.2755, y: 0.0, z: -1.159 }), max: Object.freeze({ x: 0.2755, y: 1.349, z: 1.159 }) }) }),
  c9_pet_frostblue_snow_fox: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.0095, bounds: Object.freeze({ min: Object.freeze({ x: -0.0997, y: 0.0, z: -0.3943 }), max: Object.freeze({ x: 0.0997, y: 0.418, z: 0.3943 }) }) }),
  c9_pet_glazemoss_stone_turtle: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.12623, y: 0.0, z: -0.2678 }), max: Object.freeze({ x: 0.12623, y: 0.2465, z: 0.2678 }) }) }),
  c9_pet_gloomcrystal_cavern_lizard: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.41, y: 0.0, z: -1.5 }), max: Object.freeze({ x: 0.41, y: 0.9, z: 1.5 }) }) }),
  c9_pet_goldstripe_dune_camel: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.023, bounds: Object.freeze({ min: Object.freeze({ x: -0.4025, y: 0.0, z: -1.0465 }), max: Object.freeze({ x: 0.4025, y: 1.817, z: 1.0465 }) }) }),
  c9_pet_greysail_twinsaddle_mule: Object.freeze({ mod: _p3Mod11, creature: true, vs: 0.019, bounds: Object.freeze({ min: Object.freeze({ x: -0.3895, y: 0.0, z: -0.7315 }), max: Object.freeze({ x: 0.3895, y: 1.349, z: 0.7315 }) }) }),
  c9_pet_hearth_tabby_cat: Object.freeze({ mod: _p3Mod12, creature: true, vs: 0.0095, bounds: Object.freeze({ min: Object.freeze({ x: -0.08265, y: 0.0, z: -0.30875 }), max: Object.freeze({ x: 0.08265, y: 0.418, z: 0.30875 }) }) }),
  c9_pet_jadesaddle_grove_elk: Object.freeze({ mod: _p3Mod13, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.385, y: 0.0, z: -0.854 }), max: Object.freeze({ x: 0.385, y: 2.31, z: 0.854 }) }) }),
  c9_pet_mapleleaf_tail_squirrel: Object.freeze({ mod: _p3Mod14, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.0665, y: 0.0, z: -0.2275 }), max: Object.freeze({ x: 0.0665, y: 0.371, z: 0.2275 }) }) }),
  c9_pet_redmane_crag_ram: Object.freeze({ mod: _p3Mod15, creature: true, vs: 0.019, bounds: Object.freeze({ min: Object.freeze({ x: -0.3515, y: 0.0, z: -0.665 }), max: Object.freeze({ x: 0.3515, y: 1.235, z: 0.665 }) }) }),
  c9_pet_silvermane_plate_steed: Object.freeze({ mod: _p3Mod16, creature: true, vs: 0.014, bounds: Object.freeze({ min: Object.freeze({ x: -0.273, y: 0.0, z: -0.931 }), max: Object.freeze({ x: 0.273, y: 1.806, z: 0.931 }) }) }),
  c9_pet_silverspot_brook_otter: Object.freeze({ mod: _p3Mod17, creature: true, vs: 0.01, bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.595 }), max: Object.freeze({ x: 0.135, y: 0.34, z: 0.595 }) }) }),
  c9_pet_snowfluff_lop_rabbit: Object.freeze({ mod: _p3Mod18, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.0945, y: 0.0, z: -0.279 }), max: Object.freeze({ x: 0.0945, y: 0.279, z: 0.279 }) }) }),
  c9_pet_starspot_float_jelly: Object.freeze({ mod: _p3Mod19, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.12375, y: 0.0, z: -0.12375 }), max: Object.freeze({ x: 0.12375, y: 0.435, z: 0.12375 }) }) }),
  c9_pet_starspot_highland_yak: Object.freeze({ mod: _p3Mod20, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.451, y: 0.0, z: -0.913 }), max: Object.freeze({ x: 0.451, y: 1.474, z: 0.913 }) }) }),
  c9_pet_whiteear_snow_stag: Object.freeze({ mod: _p3Mod21, creature: true, vs: 0.013, bounds: Object.freeze({ min: Object.freeze({ x: -0.2925, y: 0.0, z: -0.7345 }), max: Object.freeze({ x: 0.2925, y: 2.015, z: 0.7345 }) }) }),
});
const _w26dBasePack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

// Wave-26D eyelessWaiver live metadata forwarding
const _w26dPatchedEntries = Object.freeze(_w26dBasePack.entries.map((e) => (e && e.id === 'c9_pet_starspot_float_jelly' ? Object.freeze({ ...e, eyelessWaiver: true }) : e)));
import { applyBucket1CloudRepoPack } from '../../fauna/bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(Object.freeze({ ..._w26dBasePack, entries: _w26dPatchedEntries }));
export default pack;

