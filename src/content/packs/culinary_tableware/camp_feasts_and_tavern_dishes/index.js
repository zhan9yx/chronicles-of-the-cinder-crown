/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/index.js
 * Round C6 Agent 7 Asset Pack (Resculpt Wave R2 V2 + Wave 03/05 V3 Mastercraft Full 32/32 Upgrade):
 * `pack_c6_camp_feasts_and_tavern_dishes`
 *
 * Exports 32 camp cookware sets, tavern hard dishes, seafood platters, frontier monster
 * delicacies, hearth breads, tarts, and tavern beverages (domain: 'culinary_tableware',
 * category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase').
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js, validators.js, and VoxelCraftKernel.js.
 * - Single vertex-colored draw call on legacy budgetVariant (maxDrawCalls: 1, declaredDrawCalls: 1).
 * - maxPrimitives: 48, maxVertices: 2400, usesSmoothPrimitives: false.
 * - Grounded feet_bottom_center pivot (0, 0, 0) with bounds.min.y === 0.
 * - 26-neighbor Baked Vertex AO (`hasBakedAO: true`).
 */

import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C6_FEAST_CATALOG_SPECS } from './feastCatalogSpecs.js';
import { FEAST_RECIPE_MAP } from './feastSculptRecipes.js';
import {
  FEAST_SHARED_MATERIAL_KEYS,
  FEAST_VOXEL_SIZE_M,
  buildFeastVisualHandle,
} from './feastVoxelMesher.js';
import { upgradeCampFeastPart1Entry } from './mastercraftPart1.js';
import { upgradeCampFeastPart2Entry } from './mastercraftPart2.js';

export const C6_FEAST_POLITY_IDS = Object.freeze([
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

function makeAabbCollider(entityId, bounds) {
  return Object.freeze({
    id: `col_${entityId}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entityId,
    floorId: 0,
    revision: 1,
    tag: 'dish_tableware',
    bounds: Object.freeze({
      min: Object.freeze({ x: bounds.min.x, y: bounds.min.y, z: bounds.min.z }),
      max: Object.freeze({ x: bounds.max.x, y: bounds.max.y, z: bounds.max.z }),
    }),
  });
}

function makeIconRecipe(entityId) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${entityId}`,
    azimuthDeg: 36,
    elevationDeg: 34,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: FEAST_SHARED_MATERIAL_KEYS,
  });
}

function createCampFeastEntry(spec) {
  const recipeFn = FEAST_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c6_camp_feasts_and_tavern_dishes] Missing sculpt recipe for "${spec.id}"`);
  }

  const voxelSizeMeters = Number(spec.voxelSizeMeters) > 0
    ? Number(spec.voxelSizeMeters)
    : FEAST_VOXEL_SIZE_M;

  const bMin = spec.boundsMin || { x: -0.2, z: -0.2 };
  const bMax = spec.boundsMax || { x: 0.2, y: 0.28, z: 0.2 };
  const bounds = Object.freeze({
    min: Object.freeze({ x: bMin.x, y: 0, z: bMin.z }),
    max: Object.freeze({ x: bMax.x, y: bMax.y, z: bMax.z }),
  });

  const colliders = Object.freeze([makeAabbCollider(spec.id, bounds)]);
  const iconRecipe = makeIconRecipe(spec.id);

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 48,
    declaredPrimitives: spec.declaredPrimitives ?? 16,
    maxVertices: 2400,
    declaredVertices: spec.declaredVertices ?? 1400,
    maxDrawCalls: 1,
    declaredDrawCalls: 1,
    sharedMaterialKeys: FEAST_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const prepRequirements = [
    {
      stepId: `${spec.id}_prep_main`,
      method: spec.prepMethod,
      labelZh: spec.prepLabelZh,
      checkSkill: spec.prepSkill,
      checkDc: spec.prepDc,
      mandatoryForEdibility: true,
      failurePenaltyType: 'camp_cook_undercooked',
      failureDescZh: '火候与去腥失准导致口感发柴，饱腹与增益折损',
    },
  ];

  const cookwareAndHeatSpec = {
    cookwareType: spec.cookwareType,
    heatLevel: spec.heatLevel,
    cookDurationSec: spec.cookDurationSec,
    requiredIngredients: spec.requiredIngredients,
    optionalSeasonings: spec.optionalSeasonings,
  };

  const nutritionAndBuffs = {
    caloriesKcal: spec.caloriesKcal,
    satietyRestore: spec.satietyRestore,
    hpRestore: spec.hpRestore,
    manaRestore: spec.manaRestore,
    durationMinutes: spec.durationMinutes,
    statModifiers: spec.statModifiers,
    resistancesGranted: spec.resistancesGranted,
    statusCures: [],
    wellFedBuffId: spec.buffId,
    wellFedBuffNameZh: spec.buffNameZh,
  };

  const companionTastingHooks = {
    comp_dwarf_chef: {
      rating: 'love',
      lineZh: `这道${spec.name}火候地道、用料实在，正是出征前该有的热乎硬菜！`,
      dubiousLineZh: `咳，这锅${spec.name}火候过了头，下次可得盯紧炭火！`,
      moraleDelta: 8,
      affinityDelta: 4,
    },
    comp_scout_ranger: {
      rating: 'like',
      lineZh: `${spec.name}香气浓郁又顶饱，吃完走上三十里山路也不觉得乏。`,
      dubiousLineZh: `味道有点怪，不过在野外露营总比啃冷干粮强些。`,
      moraleDelta: 5,
      affinityDelta: 2,
    },
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: 'culinary_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        entryKind: spec.entryKind,
        sourceMonsterIds: spec.sourceMonsterIds,
        anatomicalPartId: spec.anatomicalPartId,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        companionTastingHooks,
        defaultTastingLineZh: spec.defaultTastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      return buildFeastVisualHandle(spec.id, recipeFn, ctx, voxelSizeMeters);
    },
  });
}

export const C6_CAMP_FEAST_ENTRIES = Object.freeze(
  C6_FEAST_CATALOG_SPECS.map((spec) =>
    upgradeCampFeastPart2Entry(upgradeCampFeastPart1Entry(createCampFeastEntry(spec)))
  )
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c6_camp_feasts_and_tavern_dishes',
  packVersion: '1.0.0',
  domain: 'culinary_tableware',
  polityIds: C6_FEAST_POLITY_IDS,
  baseClassesUsed: Object.freeze(['MonsterCulinaryIngredientAndDishBase']),
  lazyLoadable: true,
  entries: C6_CAMP_FEAST_ENTRIES,

  async load(scope = null) {
    const instances = C6_CAMP_FEAST_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c6_camp_feasts_and_tavern_dishes',
      domain: 'culinary_tableware',
      entries: C6_CAMP_FEAST_ENTRIES,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    };

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => {
        disposed = true;
      });
    }

    return handle;
  },

  dispose() {},
});

export default pack;
