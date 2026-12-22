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
import * as _p45Mod0 from './p5d_har_amber_wildflower_mead.js';
import * as _p45Mod1 from './p5r_beeswax_seal_stamp_kit.js';
import * as _p45Mod2 from './p5d_har_bloodorange_sparkling_fizz.js';
import * as _p45Mod3 from './p5r_brass_siphon_coffeepot.js';
import * as _p45Mod4 from './p5d_har_cedar_herbal_liqueur.js';
import * as _p45Mod5 from './p5r_celadon_wine_decanter.js';
import * as _p45Mod6 from './p5r_cloisonne_tea_set.js';
import * as _p45Mod7 from './p5d_har_crispy_spiced_squab.js';
import * as _p45Mod8 from './p5d_har_fruitwood_smoked_venison.js';
import * as _p45Mod9 from './p5d_har_goldtea_steamed_seabream.js';
import * as _p45Mod10 from './p5d_har_honeyapple_roast_goose.js';
import * as _p45Mod11 from './p5d_har_honeyglazed_roast_ham.js';
import * as _p45Mod12 from './p5r_illustrated_almanac_tome.js';
import * as _p45Mod13 from './p5d_har_moondew_ice_white_wine.js';
import * as _p45Mod14 from './p5d_har_nightglow_cream_pasta.js';
import * as _p45Mod15 from './p5d_har_osmanthus_aged_rice_brew.js';
import * as _p45Mod16 from './p5d_har_peat_oak_aged_malt.js';
import * as _p45Mod17 from './p5d_har_redwine_braised_brisket.js';
import * as _p45Mod18 from './p5d_har_seasalt_broiled_lobster.js';
import * as _p45Mod19 from './p5d_har_starfrost_lotus_rice.js';
import * as _p45Mod20 from './p5d_har_truffle_puff_bisque.js';
import * as _p45Mod21 from './p5r_zisha_charcoal_teastove.js';
import * as _p6fMod0 from './p6f_c9_har_brass_spice_mortar_mill.js';
import * as _p6fMod1 from './p6f_c9_har_thermostat_wine_cask.js';
import * as _p6fMod2 from './p6f_c9_har_walnut_tiered_lunchbox.js';
import * as _w7Flr0 from './standalone/w7_flora_c9_har_oldvine_blood_orange.js';
import * as _w7Flr1 from './standalone/w7_flora_c9_har_snowline_rockcandy_apple.js';
import * as _w7Flr2 from './standalone/w7_flora_c9_har_starfrost_crystal_rice.js';
import * as _w8aMod0 from './standalone/w8_atomic_c9_har_glass_seedling_terrarium.js';
import * as _w8aMod1 from './standalone/w8_atomic_c9_har_rattan_picnic_hamper.js';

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
    // Lazy: no buildVisual() on load; geometry is built on demand per entry.
    const instances = ALL_RARE_HARVEST_ENTRIES.map((entry) =>
      Object.freeze({
        id: entry.id,
        category: entry.category,
        baseClass: entry.baseClass,
        rarityTier: entry.discoveryMeta.rarityTier,
        blueprintEligible: entry.discoveryMeta.blueprintEligible,
        instance: entry.createInstance(),
      })
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (resourceScope && !resourceScope.disposed && typeof resourceScope.onDispose === 'function') {
      resourceScope.onDispose(disposeLoaded);
    }

    return Object.freeze({
      packId: 'pack_c9_rare_crops_orchards_and_crafts',
      packVersion: '1.0.0',
      domain: 'flora',
      entryCount: ALL_RARE_HARVEST_ENTRIES.length,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },
});

export function verifyRareHarvestPackContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  c9_har_painted_porcelain_rack: Object.freeze({ mod: _p2Mod0, vs: 0.015, span: Object.freeze([78, 104, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5625, y: 0.0, z: -0.1875 }), max: Object.freeze({ x: 0.5625, y: 1.53, z: 0.1875 }) }) }),
  c9_har_amber_wildflower_mead: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([52, 40, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.138, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.138, y: 0.222, z: 0.099 }) }) }),
  c9_har_beeswax_seal_stamp_kit: Object.freeze({ mod: _p45Mod1, vs: 0.008333, span: Object.freeze([60, 44, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2083, y: 0.0, z: -0.1458 }), max: Object.freeze({ x: 0.2083, y: 0.2917, z: 0.1458 }) }) }),
  c9_har_bloodorange_sparkling_fizz: Object.freeze({ mod: _p45Mod2, vs: 0.006, span: Object.freeze([58, 48, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.147, y: 0.264, z: 0.117 }) }) }),
  c9_har_brass_siphon_coffeepot: Object.freeze({ mod: _p45Mod3, vs: 0.006, span: Object.freeze([64, 86, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.144, y: 0.504, z: 0.099 }) }) }),
  c9_har_cedar_herbal_liqueur: Object.freeze({ mod: _p45Mod4, vs: 0.006, span: Object.freeze([62, 44, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.156, y: 0.252, z: 0.096 }) }) }),
  c9_har_celadon_wine_decanter: Object.freeze({ mod: _p45Mod5, vs: 0.006, span: Object.freeze([68, 64, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.162, y: 0.366, z: 0.081 }) }) }),
  c9_har_cloisonne_tea_set: Object.freeze({ mod: _p45Mod6, vs: 0.007812, span: Object.freeze([60, 42, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2148, y: 0.0, z: -0.1445 }), max: Object.freeze({ x: 0.2148, y: 0.2969, z: 0.1445 }) }) }),
  c9_har_crispy_spiced_squab: Object.freeze({ mod: _p45Mod7, vs: 0.006, span: Object.freeze([64, 22, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.171, y: 0.066, z: 0.117 }) }) }),
  c9_har_fruitwood_smoked_venison: Object.freeze({ mod: _p45Mod8, vs: 0.006, span: Object.freeze([62, 26, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.165, y: 0.132, z: 0.099 }) }) }),
  c9_har_goldtea_steamed_seabream: Object.freeze({ mod: _p45Mod9, vs: 0.006, span: Object.freeze([74, 28, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.195, y: 0.072, z: 0.117 }) }) }),
  c9_har_honeyapple_roast_goose: Object.freeze({ mod: _p45Mod10, vs: 0.006, span: Object.freeze([64, 28, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.183, y: 0.096, z: 0.117 }) }) }),
  c9_har_honeyglazed_roast_ham: Object.freeze({ mod: _p45Mod11, vs: 0.006, span: Object.freeze([66, 24, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.183, y: 0.102, z: 0.117 }) }) }),
  c9_har_illustrated_almanac_tome: Object.freeze({ mod: _p45Mod12, vs: 0.008333, span: Object.freeze([62, 44, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2208, y: 0.0, z: -0.1292 }), max: Object.freeze({ x: 0.2208, y: 0.225, z: 0.1292 }) }) }),
  c9_har_moondew_ice_white_wine: Object.freeze({ mod: _p45Mod13, vs: 0.006, span: Object.freeze([58, 44, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.159, y: 0.258, z: 0.099 }) }) }),
  c9_har_nightglow_cream_pasta: Object.freeze({ mod: _p45Mod14, vs: 0.006, span: Object.freeze([64, 30, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.153, y: 0.096, z: 0.153 }) }) }),
  c9_har_osmanthus_aged_rice_brew: Object.freeze({ mod: _p45Mod15, vs: 0.006, span: Object.freeze([62, 38, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.156, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.156, y: 0.21, z: 0.096 }) }) }),
  c9_har_peat_oak_aged_malt: Object.freeze({ mod: _p45Mod16, vs: 0.006, span: Object.freeze([62, 32, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.159, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.159, y: 0.18, z: 0.111 }) }) }),
  c9_har_redwine_braised_brisket: Object.freeze({ mod: _p45Mod17, vs: 0.006, span: Object.freeze([58, 30, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.153, y: 0.108, z: 0.105 }) }) }),
  c9_har_seasalt_broiled_lobster: Object.freeze({ mod: _p45Mod18, vs: 0.006, span: Object.freeze([74, 28, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.201, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.201, y: 0.066, z: 0.12 }) }) }),
  c9_har_starfrost_lotus_rice: Object.freeze({ mod: _p45Mod19, vs: 0.006, span: Object.freeze([56, 28, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.129, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.129, y: 0.144, z: 0.129 }) }) }),
  c9_har_truffle_puff_bisque: Object.freeze({ mod: _p45Mod20, vs: 0.006, span: Object.freeze([60, 26, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.129, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.129, y: 0.132, z: 0.129 }) }) }),
  c9_har_zisha_charcoal_teastove: Object.freeze({ mod: _p45Mod21, vs: 0.006, span: Object.freeze([68, 76, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.123, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.123, y: 0.414, z: 0.111 }) }) }),
  c9_har_brass_spice_mortar_mill: Object.freeze({ mod: _p6fMod0, vs: 0.01, span: Object.freeze([62, 52, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.29, y: 0, z: -0.2 }), max: Object.freeze({ x: 0.29, y: 0.4, z: 0.2 }) }) }),
  c9_har_thermostat_wine_cask: Object.freeze({ mod: _p6fMod1, vs: 0.014, span: Object.freeze([69, 78, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -0.343, y: 0, z: -0.476 }), max: Object.freeze({ x: 0.343, y: 1.092, z: 0.476 }) }) }),
  c9_har_walnut_tiered_lunchbox: Object.freeze({ mod: _p6fMod2, vs: 0.009, span: Object.freeze([55, 70, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2205, y: 0, z: -0.1395 }), max: Object.freeze({ x: 0.2205, y: 0.603, z: 0.1395 }) }) }),
  c9_har_oldvine_blood_orange: Object.freeze({ mod: _w7Flr0, vs: 0.05, span: Object.freeze([60, 84, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -1.5, y: 0, z: -1.65 }), max: Object.freeze({ x: 1.5, y: 4.2, z: 1.65 }) }) }),
  c9_har_snowline_rockcandy_apple: Object.freeze({ mod: _w7Flr1, vs: 0.05, span: Object.freeze([73, 82, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.825, y: 0, z: -1.8 }), max: Object.freeze({ x: 1.825, y: 4.1, z: 1.8 }) }) }),
  c9_har_starfrost_crystal_rice: Object.freeze({ mod: _w7Flr2, vs: 0.045, span: Object.freeze([54, 44, 55]), bounds: Object.freeze({ min: Object.freeze({ x: -1.215, y: 0, z: -1.2375 }), max: Object.freeze({ x: 1.215, y: 1.98, z: 1.2375 }) }) }),
  c9_har_glass_seedling_terrarium: Object.freeze({ mod: _w8aMod0, vs: 0.012, span: Object.freeze([64, 92, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.384, y: 0, z: -0.288 }), max: Object.freeze({ x: 0.384, y: 1.104, z: 0.288 }) }) }),
  c9_har_rattan_picnic_hamper: Object.freeze({ mod: _w8aMod1, vs: 0.01, span: Object.freeze([84, 56, 73]), bounds: Object.freeze({ min: Object.freeze({ x: -0.42, y: 0, z: -0.365 }), max: Object.freeze({ x: 0.42, y: 0.56, z: 0.365 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
