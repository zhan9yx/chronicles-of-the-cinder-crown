/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/index.js
 * Wave 8 Track C Round C9 Subagent 7/10: `pack_c9_rare_crops_orchards_and_crafts`
 *
 * 40 T2-T4 heirloom/rare slow-life agronomy, secret private-kitchen dishes & aged brews,
 * and mastercraft blueprint finished artisan props (domain: 'flora', ID prefix `c9_har_`,
 * iconRecipe prefix `icon_c9_har_`):
 *   1. 12 three-stage mutant crops & orchard trees (`flora` -> `BiomeAndLandformBase`)
 *   2. 16 secret private-kitchen dishes & aged brews (`dish_tableware` -> `MonsterCulinaryIngredientAndDishBase`)
 *   3. 12 mastercraft blueprint finished props/relics (`relic` | `prop` -> `IsekaiRelicAndGuildArtifactBase`)
 *
 * Strict hygiene:
 * - Only 4-level relative imports to PolymorphicBaseClasses.js and validators.js plus local ./ modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives, zero banned IP/jargon terms,
 *   and zero top-level object3D/geometry allocations.
 */

import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  RARE_CROPS_AND_ORCHARDS_SPECS,
  sculptRareCropOrOrchard,
} from './rareCropsAndOrchardsCatalog.js';
import {
  SECRET_DISHES_AND_BREWS_SPECS,
  sculptSecretDishOrBrew,
} from './secretDishesAndAgedBrewsCatalog.js';
import {
  MASTERCRAFT_BLUEPRINTS_SPECS,
  sculptMastercraftBlueprint,
} from './mastercraftBlueprintsCatalog.js';
import {
  SHARED_RARE_HARVEST_MATERIALS,
  VALID_GROWTH_STAGES,
  buildRareHarvestVisualHandle,
  normalizeGrowthStage,
} from './rareHarvestVoxelMesher.js';
import { upgradePart1RareHarvestEntry } from './mastercraftPart1.js';
import { upgradePart2RareHarvestEntry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_painted_porcelain_rack.js';

export {
  VALID_GROWTH_STAGES,
  RARE_CROPS_AND_ORCHARDS_SPECS,
  SECRET_DISHES_AND_BREWS_SPECS,
  MASTERCRAFT_BLUEPRINTS_SPECS,
};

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
  'BiomeAndLandformBase',
  'MonsterCulinaryIngredientAndDishBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function buildStaticBounds(spec) {
  const halfX = round4(spec.grid.sx * spec.voxelSizeMeters * 0.5);
  const halfZ = round4(spec.grid.sz * spec.voxelSizeMeters * 0.5);
  const maxY = round4(spec.grid.sy * spec.voxelSizeMeters);
  return Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey, isBlueprint) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze([...spec.climateTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    blueprintEligible: Boolean(isBlueprint),
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createPolymorphicInstance(entry, spec) {
  if (spec.baseClass === 'BiomeAndLandformBase') {
    const p = spec.palette;
    const inst = new BiomeAndLandformBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      biomeKey: `rare_flora_${entry.id}`,
      elevationRange: [1.0, 32.0],
      moistureRange: [0.35, 0.85],
      temperatureRange: [0.15, 0.82],
      topTurfPalette: [p.soilLoam, p.leafMain, p.fruitMain],
      subSoilPalette: [p.soilDark, p.soilLoam],
      cliffStrataPalette: [p.curbStone, p.stemBase],
      weatherPreference: 'clear_autumn',
      ambientMood: 'pastoral_bloom',
      floraTypes: [entry.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.2) * Math.cos(wz * 0.2) * 0.06 * 1000) / 1000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.addBox === 'function') {
          painter.addBox(wx - 0.35, wy, wz - 0.35, 0.7, 0.45, 0.7, p.fruitMain);
        }
      },
    });
    inst.cropGrowthMeta = entry.cropGrowthMeta;
    inst.discoveryMeta = entry.discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
    const inst = new MonsterCulinaryIngredientAndDishBase({
      id: entry.id,
      name: entry.name,
      nameEn: entry.nameEn,
      lore: entry.lore,
      icon: entry.iconRecipe.recipeId,
      tags: [...entry.tags],
      entryKind: spec.entryKind,
      sourceMonsterIds: [],
      anatomicalPartId: null,
      prepRequirements: [
        {
          stepId: `${entry.id}_prep_1`,
          method: spec.prepMethod,
          labelZh: spec.prepLabelZh,
          checkSkill: '求生',
          checkDc: 11 + spec.rarityTier,
          mandatoryForEdibility: true,
          failurePenaltyType: 'flavor_loss',
          failureDescZh: '火候稍欠导致香气略减，饱腹效果打折。',
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: spec.cookwareType,
        heatLevel: spec.heatLevel,
        cookDurationSec: spec.cookDurationSec,
        requiredIngredients: [entry.id],
        optionalSeasonings: ['sea_salt', 'wild_honey'],
      },
      nutritionAndBuffs: {
        caloriesKcal: spec.caloriesKcal,
        satietyRestore: 35 + spec.rarityTier * 10,
        hpRestore: spec.hpRestore,
        manaRestore: spec.manaRestore,
        durationMinutes: 30,
        statModifiers: { CON: 1 },
        resistancesGranted: [],
        statusCures: [],
        wellFedBuffId: spec.buffId,
        wellFedBuffNameZh: spec.buffNameZh,
      },
      defaultTastingLineZh: `这道${entry.name}火候地道，香气层次分明，令人回味无穷。`,
    });
    inst.discoveryMeta = entry.discoveryMeta;
    return inst;
  }

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    icon: entry.iconRecipe.recipeId,
    tags: [...entry.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.guildRank,
    appraisalDifficultyDc: 10 + spec.rarityTier,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: entry.name,
      maskedLoreZh: entry.lore,
      apparentRarity: 'uncommon',
      disguisedStats: { craftTier: spec.rarityTier },
      suspiciousAuraHintZh: '选材考究、卯榫严丝合缝的名匠手作器物。',
    },
    revealedTrueState: {
      trueNameZh: entry.name,
      trueLoreZh: entry.lore,
      alignmentAspect: 'blessed',
      trueRarity: spec.rarityTier >= 4 ? 'epic' : 'rare',
      trueStats: { craftTier: spec.rarityTier, blueprintReady: 1 },
      passivePowers: ['homestead_artisan_comfort'],
    },
  });
  inst.discoveryMeta = entry.discoveryMeta;
  return inst;
}

function createRareHarvestEntry(spec, groupKind) {
  const cap = ASSET_BUDGETS[spec.category];
  const sharedMats = SHARED_RARE_HARVEST_MATERIALS[spec.category];
  const isFlora = spec.category === 'flora';
  const isBlueprint = groupKind === 'blueprint';
  const bounds = buildStaticBounds(spec);

  const i18nKey = `pack.c9.flora.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.flora.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey, isBlueprint);

  const collider = Object.freeze({
    id: `col_${spec.id}`,
    kind: 'aabb',
    layerMask: isFlora && !spec.cropGrowthMeta?.isOrchardTree ? 2 : 1,
    isTrigger: Boolean(isFlora && !spec.cropGrowthMeta?.isOrchardTree),
    ownerId: spec.id,
    floorId: 0,
    revision: 1,
    tag: spec.category,
    bounds: Object.freeze({
      min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
      max: Object.freeze({ x: bounds.max.x, y: bounds.max.y, z: bounds.max.z }),
    }),
  });

  const declaredDrawCalls = sharedMats.length;
  const budget = Object.freeze({
    category: spec.category,
    geometryMode: isFlora ? 'instanced_micro_voxel' : 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: sharedMats,
    instanced: isFlora,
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
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[sharedMats.length - 1]]),
    fixedMaterialIds: Object.freeze([sharedMats[sharedMats.length - 1]]),
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'flora',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders: Object.freeze([collider]),
    budget,
    iconRecipe,
    discoveryMeta,
    ...(spec.cropGrowthMeta ? { cropGrowthMeta: spec.cropGrowthMeta } : {}),
    createInstance() {
      return createPolymorphicInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      if (groupKind === 'crop') {
        const growthStage = normalizeGrowthStage(ctx && ctx.growthStage);
        const vol = sculptRareCropOrOrchard(spec, growthStage);
        return buildRareHarvestVisualHandle(entry, vol, ctx, {
          growthStage,
          rarityTier: spec.rarityTier,
        });
      }
      if (groupKind === 'culinary') {
        const vol = sculptSecretDishOrBrew(spec);
        return buildRareHarvestVisualHandle(entry, vol, ctx, {
          entryKind: spec.entryKind,
          rarityTier: spec.rarityTier,
        });
      }
      const vol = sculptMastercraftBlueprint(spec);
      return buildRareHarvestVisualHandle(entry, vol, ctx, {
        blueprintEligible: true,
        rarityTier: spec.rarityTier,
      });
    },
  };

  return Object.freeze(entry);
}

export const RARE_CROP_ENTRIES = Object.freeze(
  RARE_CROPS_AND_ORCHARDS_SPECS.map((s) => upgradePart2RareHarvestEntry(createRareHarvestEntry(s, 'crop')))
);

export const SECRET_CULINARY_ENTRIES = Object.freeze(
  SECRET_DISHES_AND_BREWS_SPECS.map((s) => upgradePart1RareHarvestEntry(createRareHarvestEntry(s, 'culinary')))
);

export const MASTERCRAFT_BLUEPRINT_ENTRIES = Object.freeze(
  MASTERCRAFT_BLUEPRINTS_SPECS.map((s) => upgradePart2RareHarvestEntry(upgradePart1RareHarvestEntry(createRareHarvestEntry(s, 'blueprint'))))
);

export const ALL_RARE_HARVEST_ENTRIES = Object.freeze([
  ...RARE_CROP_ENTRIES,
  ...SECRET_CULINARY_ENTRIES,
  ...MASTERCRAFT_BLUEPRINT_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c9_rare_crops_orchards_and_crafts',
  packVersion: '1.0.0',
  domain: 'flora',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ALL_RARE_HARVEST_ENTRIES,

  async load(resourceScope = null) {
    const instances = ALL_RARE_HARVEST_ENTRIES.map((entry) => {
      const instance = entry.createInstance();
      const visual = entry.buildVisual({ scope: resourceScope, growthStage: 'fruiting' });
      const stats = visual.object3D.userData.voxelStats;
      visual.dispose();
      return Object.freeze({
        id: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        rarityTier: entry.discoveryMeta.rarityTier,
        blueprintEligible: entry.discoveryMeta.blueprintEligible,
        instance,
        verifiedColors: stats.distinctColors,
        verifiedVertices: stats.vertexCount,
      });
    });

    return Object.freeze({
      packId: 'pack_c9_rare_crops_orchards_and_crafts',
      packVersion: '1.0.0',
      domain: 'flora',
      entryCount: ALL_RARE_HARVEST_ENTRIES.length,
      instances: Object.freeze(instances),
    });
  },
});

export function verifyRareHarvestPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c9_har_painted_porcelain_rack: Object.freeze({ mod: _p2Mod0, vs: 0.015, span: Object.freeze([78, 104, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5625, y: 0.0, z: -0.1875 }), max: Object.freeze({ x: 0.5625, y: 1.53, z: 0.1875 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
