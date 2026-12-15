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

export const pack = Object.freeze({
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

export default pack;
