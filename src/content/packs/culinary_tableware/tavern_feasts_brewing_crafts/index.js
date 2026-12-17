/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/index.js
 * Wave 7 Round C7 Agent 8 Asset Pack (Resculpt Wave R2 V2 Upgrade):
 * `pack_c7_tavern_feasts_brewing_crafts`
 *
 * Exports 32 regional tavern signature dishes, four-season cask brews, artisan baked pastries,
 * aged cheese/charcuterie boards, and tea/tableware sets (domain: 'culinary_tableware',
 * category: 'dish_tableware', baseClass: 'MonsterCulinaryIngredientAndDishBase').
 */

import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C7_TAVERN_CATALOG_SPECS } from './tavernCatalogSpecs.js';
import { TAVERN_RECIPE_MAP } from './tavernSculptRecipes.js';
import {
  TAVERN_SHARED_MATERIAL_KEYS,
  TAVERN_VOXEL_SIZE_M,
  buildTavernVisualHandle,
} from './tavernVoxelMesher.js';
import { upgradePart1TavernEntry } from './mastercraftPart1.js';
import { upgradePart2TavernEntry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_white_porcelain_tea_service.js';

export const C7_TAVERN_POLITY_IDS = Object.freeze([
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
    primaryMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: TAVERN_SHARED_MATERIAL_KEYS,
  });
}

function createTavernCraftEntry(spec) {
  const recipeFn = TAVERN_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c7_tavern_feasts_brewing_crafts] Missing sculpt recipe for "${spec.id}"`);
  }

  const voxelSizeMeters = Number(spec.voxelSizeMeters) > 0
    ? Number(spec.voxelSizeMeters)
    : TAVERN_VOXEL_SIZE_M;

  const bMin = spec.boundsMin || { x: -0.18, z: -0.16 };
  const bMax = spec.boundsMax || { x: 0.18, y: 0.24, z: 0.16 };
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
    sharedMaterialKeys: TAVERN_SHARED_MATERIAL_KEYS,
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
      failurePenaltyType: 'tavern_prep_blemish',
      failureDescZh: '火候或醒发失准，风味与饱腹增益有所折损',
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
    comp_dwarf_brewmaster: {
      rating: 'love',
      lineZh: `这份${spec.name}手艺地道、成色讲究，在老字号酒馆里也是头等招牌！`,
      dubiousLineZh: `唔，这份${spec.name}火候差了半分，下回可得掌稳炉温。`,
      moraleDelta: 8,
      affinityDelta: 4,
    },
    comp_caravan_quartermaster: {
      rating: 'like',
      lineZh: `奔波一整天能在桌前享受到${spec.name}，这一趟押运值了。`,
      dubiousLineZh: `味道稍显生涩，不过比起路上的冷硬口粮已算难得。`,
      moraleDelta: 5,
      affinityDelta: 2,
    },
  };

  const i18nKey = `pack.c7.culinary_tableware.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.culinary_tableware.${spec.id}.lore`;

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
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
      return buildTavernVisualHandle(spec.id, recipeFn, ctx, voxelSizeMeters);
    },
  });
}

export const C7_TAVERN_FEAST_ENTRIES = Object.freeze(
  C7_TAVERN_CATALOG_SPECS.map((spec) => upgradePart2TavernEntry(upgradePart1TavernEntry(createTavernCraftEntry(spec))))
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_tavern_feasts_brewing_crafts',
  packVersion: '1.0.0',
  domain: 'culinary_tableware',
  polityIds: C7_TAVERN_POLITY_IDS,
  baseClassesUsed: Object.freeze(['MonsterCulinaryIngredientAndDishBase']),
  lazyLoadable: true,
  entries: C7_TAVERN_FEAST_ENTRIES,

  async load(scope = null) {
    const instances = C7_TAVERN_FEAST_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c7_tavern_feasts_brewing_crafts',
      domain: 'culinary_tableware',
      entries: C7_TAVERN_FEAST_ENTRIES,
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

const _PHASE2_OVERRIDES = Object.freeze({
  c7_tav_white_porcelain_tea_service: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([70, 28, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.198, y: 0.0, z: -0.138 }), max: Object.freeze({ x: 0.198, y: 0.156, z: 0.138 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
