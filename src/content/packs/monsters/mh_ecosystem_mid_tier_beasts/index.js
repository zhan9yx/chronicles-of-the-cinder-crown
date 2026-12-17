/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/index.js
 * Wave 8 Track C Round C11 Subagent 6 Isolated Polymorphic Asset Pack:
 * pack_c11_mh_ecosystem_mid_tier_beasts (32 original mid-tier ecosystem hunting beasts
 * across 8 biomes + 8 field tracking traces/nests + 8 carveable monster part relics
 * = 48 grounded micro-voxel assets, upgraded 48/48 to V3 Mastercraft via Part 1 + Part 2).
 *
 * Strict 4-level relative imports only; zero middle-dots, zero emoji, zero dynamic import().
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  BiomeAndLandformBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  EIGHT_ECOSYSTEM_BIOMES,
  MID_TIER_HUNTING_BEAST_SPECS,
  computeExactC11Bounds,
} from './midTierBeastSpecs.js';
import {
  SHARED_C11_BEAST_MATERIAL_KEYS,
  buildC11MidTierAssetVisual,
  computeExactC11CraftBounds,
} from './midTierBeastVoxelEngine.js';
import {
  MID_TIER_CARVED_PART_SPECS,
  MID_TIER_FIELD_TRACK_SPECS,
} from './midTierTrackAndPartSpecs.js';
import { upgradeMidTierBeastPart1Entry } from './mastercraftPart1.js';
import { upgradeMidTierBeastPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_ashthroat_firejet_salamander.js';
import * as _p2Mod1 from './b6_p2_biolume_venomsilk_spider.js';
import * as _p2Mod2 from './b6_p2_blind_hookclaw_olm.js';
import * as _p2Mod3 from './b6_p2_chillcrest_white_ape.js';
import * as _p2Mod4 from './b6_p2_coral_thornback_turtle.js';
import * as _p2Mod5 from './b6_p2_crimsonmane_crag_lion.js';
import * as _p2Mod6 from './b6_p2_crystalback_burrow_beetle.js';
import * as _p2Mod7 from './b6_p2_frostfang_tundra_wolf.js';
import * as _p2Mod8 from './b6_p2_goldscale_rattle_python.js';
import * as _p2Mod9 from './b6_p2_ironmane_splitwood_boar.js';
import * as _p2Mod10 from './b6_p2_ironplume_strike_eagle.js';
import * as _p2Mod11 from './b6_p2_lodestone_rockplate_beast.js';
import * as _p2Mod12 from './b6_p2_magmashell_rollrock_beast.js';
import * as _p2Mod13 from './b6_p2_miasma_bonespike_newt.js';
import * as _p2Mod14 from './b6_p2_mistwood_mimic_mantis.js';
import * as _p2Mod15 from './b6_p2_mossback_maul_bear.js';
import * as _p2Mod16 from './b6_p2_mudarmor_gator_tortoise.js';
import * as _p2Mod17 from './b6_p2_obsidian_bonecrush_hound.js';
import * as _p2Mod18 from './b6_p2_redrock_ramhorn_drake.js';
import * as _p2Mod19 from './b6_p2_rimeplate_boulder_armadillo.js';
import * as _p2Mod20 from './b6_p2_saltcrust_waterjet_beast.js';
import * as _p2Mod21 from './b6_p2_sanddive_sickle_scorpion.js';
import * as _p2Mod22 from './b6_p2_sawclaw_reef_giantcrab.js';
import * as _p2Mod23 from './b6_p2_snowpeak_hooktalon_vulture.js';
import * as _p2Mod24 from './b6_p2_sulfur_twinhorn_bull.js';
import * as _p2Mod25 from './b6_p2_thermgale_wingsand_ray.js';
import * as _p2Mod26 from './b6_p2_thunderhoof_gallop_beast.js';
import * as _p2Mod27 from './b6_p2_twintail_gale_weasel.js';
import * as _p2Mod28 from './b6_p2_venomsac_bellow_toad.js';
import * as _p2Mod29 from './b6_p2_venomthorn_crest_lizard.js';
import * as _p2Mod30 from './b6_p2_voltfin_tiger_landshark.js';
import * as _p2Mod31 from './b6_p2_windblade_horned_drake.js';
import * as _p45Mod0 from './p5r_mhb_prt_boulder_armadillo_rimeshell.js';
import * as _p45Mod1 from './p5r_mhb_prt_burrow_beetle_amethystback.js';
import * as _p45Mod2 from './p5r_mhb_prt_firejet_lizard_flamesac.js';
import * as _p45Mod3 from './p5r_mhb_prt_gallop_beast_thunderhorn.js';
import * as _p45Mod4 from './p5r_mhb_prt_maul_bear_padhide.js';
import * as _p45Mod5 from './p5r_mhb_prt_mimic_mantis_jadeblade.js';
import * as _p45Mod6 from './p5r_mhb_prt_ramhorn_drake_redhorn.js';
import * as _p45Mod7 from './p5r_mhb_prt_sawclaw_crab_pincerplate.js';

export {
  EIGHT_ECOSYSTEM_BIOMES,
  MID_TIER_HUNTING_BEAST_SPECS,
  MID_TIER_FIELD_TRACK_SPECS,
  MID_TIER_CARVED_PART_SPECS,
};

export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'monsters';

export const PACK_POLITY_IDS = Object.freeze([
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
  'IsekaiMonsterEcologyArchetypeBase',
  'BiomeAndLandformBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const CANONICAL_MID_TIER_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'attack',
  'enrage',
  'part_break_stagger',
  'defeat',
]);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function makeSocketTransform(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function makeIconRecipe(id, azimuthDeg = 36, elevationDeg = 26) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C11_BEAST_MATERIAL_KEYS[1]]),
  });
}

function makeColliders(id, bounds, tag, layerMask = 4) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);
}

function makeBudget(category, declaredPrimitives, declaredVertices, voxelSizeMeters) {
  const cap = ASSET_BUDGETS[category];
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function buildDiscoveryMeta({
  id,
  rarityTier,
  provenanceEligible,
  rewardCategory,
  familyId,
  ecosystemBiome,
  climateTags,
  polityId,
  i18nKey,
  i18nLoreKey,
}) {
  const meta = {
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: Boolean(provenanceEligible),
    familyId,
    variantId: id,
    appearanceSignature: `sig_${id}_c11`,
    biomeTags: Object.freeze([ecosystemBiome]),
    climateTags: Object.freeze([...climateTags]),
    cultureTags: Object.freeze([polityId]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  };
  if (rewardCategory) {
    meta.rewardCategory = rewardCategory;
  }
  return Object.freeze(meta);
}

function materializeMidTierBeastEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const bounds = computeExactC11CraftBounds({ ...spec, category: 'creature' });
  const colliders = makeColliders(spec.id, bounds, 'mid_tier_beast_hitbox', 4);
  const iconRecipe = makeIconRecipe(spec.id, 38, 25);
  const budget = makeBudget('creature', 148, 7200, spec.voxelSizeMeters);

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: Object.freeze([
      makeSocketTransform('head', 'head', 0, bounds.max.y * 0.76, bounds.max.z * 0.65),
      makeSocketTransform('chest', 'chest', 0, bounds.max.y * 0.5, 0),
    ]),
    colliders,
    plainNamingVerified: true,
    animateStates: CANONICAL_MID_TIER_ANIMATE_STATES,
  });

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: `fam_c11_${spec.ecosystemBiome}_beast`,
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    polityId: spec.polityId,
    ecosystemBiome: spec.ecosystemBiome,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    creatureMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new IsekaiMonsterEcologyArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        rigCategory: spec.rigCategory,
        voxelSize: spec.voxelSizeMeters,
        primaryStratumIndex: spec.primaryStratumIndex,
        dietCategory: spec.dietCategory,
        trophicTier: spec.trophicTier,
        circadianHabit: spec.circadianHabit,
        magicStoneTier: spec.magicStoneTier,
        ecologicalWeaknesses: [
          {
            id: `${spec.id}_part_counter`,
            mechanismType: 'mid_tier_part_break_counter',
            triggerTags: [spec.weaknessTag],
            requiredToolOrElement: spec.weaknessTag,
            damageMultiplier: 1.5,
            preservesIntactIngredients: true,
            effectSummaryZh: spec.lore,
          },
        ],
        culinaryAnatomyParts: [
          {
            partId: `${spec.id}_carve_material`,
            nameZh: spec.name,
            ingredientId: `${spec.id}_carve_material`,
            anatomicalRegion: 'dorsal',
            baseYield: 1,
            maxYield: 2,
            minDissectionDc: 12,
          },
        ],
        buildRigFn(materials) {
          return buildC11MidTierAssetVisual(
            { ...spec, category: 'creature' },
            { sharedMaterials: materials || undefined }
          );
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.ecosystemBiome = spec.ecosystemBiome;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual({ ...spec, category: 'creature' }, ctx);
    },
  });
}

function materializeFieldTrackEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const bounds = computeExactC11CraftBounds(spec);
  const colliders = makeColliders(spec.id, bounds, 'monster_field_track', 2);
  const iconRecipe = makeIconRecipe(spec.id, 34, 30);
  const isWonder = spec.category === 'biome_wonder';
  const budget = makeBudget(
    spec.category,
    isWonder ? 120 : 62,
    isWonder ? 3600 : 3100,
    spec.voxelSizeMeters
  );

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: 'fam_c11_monster_field_trace',
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const trackingTraceMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
    ecosystemBiome: spec.ecosystemBiome,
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
    baseClass: 'BiomeAndLandformBase',
    polityId: spec.polityId,
    ecosystemBiome: spec.ecosystemBiome,
    sourceMonsterId: spec.sourceMonsterId,
    trackingTraceMeta,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new BiomeAndLandformBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        biomeKey: spec.ecosystemBiome,
        topTurfPalette: spec.palette.slice(0, 3),
        subSoilPalette: spec.palette.slice(3, 5),
        cliffStrataPalette: spec.palette.slice(5, 8),
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.trackingTraceMeta = trackingTraceMeta;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual(spec, ctx);
    },
  });
}

function materializeCarvedPartEntry(spec) {
  const i18nKey = `pack.c11.monsters.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.monsters.${spec.id}.lore`;
  const bounds = computeExactC11CraftBounds({ ...spec, category: 'relic', sculptMode: 'carved_monster_part' });
  const colliders = makeColliders(spec.id, bounds, 'carved_monster_part_hitbox', 2);
  const iconRecipe = makeIconRecipe(spec.id, 35, 27);
  const budget = makeBudget('relic', 70, 3400, spec.voxelSizeMeters);

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'armor_relic',
    familyId: 'fam_c11_carved_monster_trophy',
    ecosystemBiome: spec.ecosystemBiome,
    climateTags: spec.climateTags,
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const carvedPartMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
    ecosystemBiome: spec.ecosystemBiome,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    ecosystemBiome: spec.ecosystemBiome,
    sourceMonsterId: spec.sourceMonsterId,
    carvedPartMeta,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.rarityTier >= 3 ? 'C' : 'D',
        appraisalDifficultyDc: 13,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity: spec.rarityTier >= 3 ? 'rare' : 'uncommon',
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.carvedPartMeta = carvedPartMeta;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC11MidTierAssetVisual(
        { ...spec, category: 'relic', sculptMode: 'carved_monster_part' },
        ctx
      );
    },
  });
}

function upgradeMidTierBeastFullEntry(entry) {
  return upgradeMidTierBeastPart2Entry(upgradeMidTierBeastPart1Entry(entry));
}

export const MID_TIER_BEAST_ENTRIES = Object.freeze(
  MID_TIER_HUNTING_BEAST_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeMidTierBeastEntry(spec))
  )
);

export const MID_TIER_TRACK_ENTRIES = Object.freeze(
  MID_TIER_FIELD_TRACK_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeFieldTrackEntry(spec))
  )
);

export const MID_TIER_CARVED_PART_ENTRIES = Object.freeze(
  MID_TIER_CARVED_PART_SPECS.map((spec) =>
    upgradeMidTierBeastFullEntry(materializeCarvedPartEntry(spec))
  )
);

export const entries = Object.freeze([
  ...MID_TIER_BEAST_ENTRIES,
  ...MID_TIER_TRACK_ENTRIES,
  ...MID_TIER_CARVED_PART_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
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

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c11_mhb_mon_ashthroat_firejet_salamander: Object.freeze({ mod: _p2Mod0, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.455, y: 0.0, z: -1.378 }), max: Object.freeze({ x: 0.455, y: 0.728, z: 1.378 }) }) }),
  c11_mhb_mon_biolume_venomsilk_spider: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.99, y: 0.0, z: -0.87 }), max: Object.freeze({ x: 0.99, y: 0.82, z: 0.87 }) }) }),
  c11_mhb_mon_blind_hookclaw_olm: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.588, y: 0.0, z: -1.308 }), max: Object.freeze({ x: 0.588, y: 0.864, z: 1.308 }) }) }),
  c11_mhb_mon_chillcrest_white_ape: Object.freeze({ mod: _p2Mod3, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.5875, y: 0.0, z: -0.7125 }), max: Object.freeze({ x: 0.5875, y: 1.525, z: 0.7125 }) }) }),
  c11_mhb_mon_coral_thornback_turtle: Object.freeze({ mod: _p2Mod4, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.546, y: 0.0, z: -1.05 }), max: Object.freeze({ x: 0.546, y: 1.064, z: 1.05 }) }) }),
  c11_mhb_mon_crimsonmane_crag_lion: Object.freeze({ mod: _p2Mod5, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.429, y: 0.0, z: -1.331 }), max: Object.freeze({ x: 0.429, y: 1.21, z: 1.331 }) }) }),
  c11_mhb_mon_crystalback_burrow_beetle: Object.freeze({ mod: _p2Mod6, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.871, y: 0.0, z: -0.949 }), max: Object.freeze({ x: 0.871, y: 1.248, z: 0.949 }) }) }),
  c11_mhb_mon_frostfang_tundra_wolf: Object.freeze({ mod: _p2Mod7, creature: true, vs: 0.023, bounds: Object.freeze({ min: Object.freeze({ x: -0.2645, y: 0.0, z: -1.104 }), max: Object.freeze({ x: 0.2645, y: 1.196, z: 1.104 }) }) }),
  c11_mhb_mon_goldscale_rattle_python: Object.freeze({ mod: _p2Mod8, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.325, y: 0.0, z: -1.664 }), max: Object.freeze({ x: 0.325, y: 0.624, z: 1.664 }) }) }),
  c11_mhb_mon_ironmane_splitwood_boar: Object.freeze({ mod: _p2Mod9, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.319, y: 0.0, z: -1.012 }), max: Object.freeze({ x: 0.319, y: 1.21, z: 1.012 }) }) }),
  c11_mhb_mon_ironplume_strike_eagle: Object.freeze({ mod: _p2Mod10, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.764, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.764, y: 1.728, z: 0.888 }) }) }),
  c11_mhb_mon_lodestone_rockplate_beast: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4375, y: 0.0, z: -1.15 }), max: Object.freeze({ x: 0.4375, y: 1.15, z: 1.15 }) }) }),
  c11_mhb_mon_magmashell_rollrock_beast: Object.freeze({ mod: _p2Mod12, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.462, y: 0.0, z: -1.176 }), max: Object.freeze({ x: 0.462, y: 0.868, z: 1.176 }) }) }),
  c11_mhb_mon_miasma_bonespike_newt: Object.freeze({ mod: _p2Mod13, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.539, y: 0.0, z: -1.584 }), max: Object.freeze({ x: 0.539, y: 0.77, z: 1.584 }) }) }),
  c11_mhb_mon_mistwood_mimic_mantis: Object.freeze({ mod: _p2Mod14, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.548, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.548, y: 1.776, z: 0.888 }) }) }),
  c11_mhb_mon_mossback_maul_bear: Object.freeze({ mod: _p2Mod15, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4875, y: 0.0, z: -0.825 }), max: Object.freeze({ x: 0.4875, y: 1.3, z: 0.825 }) }) }),
  c11_mhb_mon_mudarmor_gator_tortoise: Object.freeze({ mod: _p2Mod16, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.518, y: 0.0, z: -1.414 }), max: Object.freeze({ x: 0.518, y: 0.84, z: 1.414 }) }) }),
  c11_mhb_mon_obsidian_bonecrush_hound: Object.freeze({ mod: _p2Mod17, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.25, y: 0.0, z: -1.16 }), max: Object.freeze({ x: 0.25, y: 1.02, z: 1.16 }) }) }),
  c11_mhb_mon_redrock_ramhorn_drake: Object.freeze({ mod: _p2Mod18, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.688, y: 0.0, z: -1.44 }), max: Object.freeze({ x: 0.688, y: 1.6, z: 1.44 }) }) }),
  c11_mhb_mon_rimeplate_boulder_armadillo: Object.freeze({ mod: _p2Mod19, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -0.4625, y: 0.0, z: -0.9625 }), max: Object.freeze({ x: 0.4625, y: 0.925, z: 0.9625 }) }) }),
  c11_mhb_mon_saltcrust_waterjet_beast: Object.freeze({ mod: _p2Mod20, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.455, y: 0.0, z: -1.378 }), max: Object.freeze({ x: 0.455, y: 0.806, z: 1.378 }) }) }),
  c11_mhb_mon_sanddive_sickle_scorpion: Object.freeze({ mod: _p2Mod21, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0.0, z: -1.07 }), max: Object.freeze({ x: 0.91, y: 1.28, z: 1.07 }) }) }),
  c11_mhb_mon_sawclaw_reef_giantcrab: Object.freeze({ mod: _p2Mod22, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.302, y: 0.0, z: -0.994 }), max: Object.freeze({ x: 1.302, y: 1.232, z: 0.994 }) }) }),
  c11_mhb_mon_snowpeak_hooktalon_vulture: Object.freeze({ mod: _p2Mod23, creature: true, vs: 0.024, bounds: Object.freeze({ min: Object.freeze({ x: -1.38, y: 0.0, z: -0.888 }), max: Object.freeze({ x: 1.38, y: 0.96, z: 0.888 }) }) }),
  c11_mhb_mon_sulfur_twinhorn_bull: Object.freeze({ mod: _p2Mod24, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.518, y: 0.0, z: -1.036 }), max: Object.freeze({ x: 0.518, y: 1.316, z: 1.036 }) }) }),
  c11_mhb_mon_thermgale_wingsand_ray: Object.freeze({ mod: _p2Mod25, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -1.419, y: 0.0, z: -1.43 }), max: Object.freeze({ x: 1.419, y: 0.374, z: 1.43 }) }) }),
  c11_mhb_mon_thunderhoof_gallop_beast: Object.freeze({ mod: _p2Mod26, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.35, y: 0.0, z: -1.358 }), max: Object.freeze({ x: 0.35, y: 2.184, z: 1.358 }) }) }),
  c11_mhb_mon_twintail_gale_weasel: Object.freeze({ mod: _p2Mod27, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.473, y: 0.0, z: -0.99 }), max: Object.freeze({ x: 0.473, y: 0.704, z: 0.99 }) }) }),
  c11_mhb_mon_venomsac_bellow_toad: Object.freeze({ mod: _p2Mod28, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.507, y: 0.0, z: -0.793 }), max: Object.freeze({ x: 0.507, y: 0.728, z: 0.793 }) }) }),
  c11_mhb_mon_venomthorn_crest_lizard: Object.freeze({ mod: _p2Mod29, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.43, y: 0.0, z: -1.4 }), max: Object.freeze({ x: 0.43, y: 0.72, z: 1.4 }) }) }),
  c11_mhb_mon_voltfin_tiger_landshark: Object.freeze({ mod: _p2Mod30, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.592, y: 0.0, z: -1.68 }), max: Object.freeze({ x: 0.592, y: 1.504, z: 1.68 }) }) }),
  c11_mhb_mon_windblade_horned_drake: Object.freeze({ mod: _p2Mod31, creature: true, vs: 0.025, bounds: Object.freeze({ min: Object.freeze({ x: -1.5125, y: 0.0, z: -1.1875 }), max: Object.freeze({ x: 1.5125, y: 1.025, z: 1.1875 }) }) }),
  c11_mhb_prt_boulder_armadillo_rimeshell: Object.freeze({ mod: _p45Mod0, vs: 0.012, span: Object.freeze([54, 38, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.222, y: 0.0, z: -0.168 }), max: Object.freeze({ x: 0.222, y: 0.384, z: 0.168 }) }) }),
  c11_mhb_prt_burrow_beetle_amethystback: Object.freeze({ mod: _p45Mod1, vs: 0.015, span: Object.freeze([44, 40, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.2175, y: 0.555, z: 0.24 }) }) }),
  c11_mhb_prt_firejet_lizard_flamesac: Object.freeze({ mod: _p45Mod2, vs: 0.005, span: Object.freeze([56, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1175, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.1175, y: 0.215, z: 0.0975 }) }) }),
  c11_mhb_prt_gallop_beast_thunderhorn: Object.freeze({ mod: _p45Mod3, vs: 0.008, span: Object.freeze([64, 44, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.2, y: 0.312, z: 0.108 }) }) }),
  c11_mhb_prt_maul_bear_padhide: Object.freeze({ mod: _p45Mod4, vs: 0.012, span: Object.freeze([54, 44, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.24, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.24, y: 0.504, z: 0.126 }) }) }),
  c11_mhb_prt_mimic_mantis_jadeblade: Object.freeze({ mod: _p45Mod5, vs: 0.015, span: Object.freeze([54, 34, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3225, y: 0.0, z: -0.0975 }), max: Object.freeze({ x: 0.3225, y: 0.45, z: 0.0975 }) }) }),
  c11_mhb_prt_ramhorn_drake_redhorn: Object.freeze({ mod: _p45Mod6, vs: 0.005, span: Object.freeze([64, 44, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.12, y: 0.0, z: -0.0625 }), max: Object.freeze({ x: 0.12, y: 0.19, z: 0.0625 }) }) }),
  c11_mhb_prt_sawclaw_crab_pincerplate: Object.freeze({ mod: _p45Mod7, vs: 0.008, span: Object.freeze([66, 44, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0.0, z: -0.092 }), max: Object.freeze({ x: 0.212, y: 0.328, z: 0.092 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
