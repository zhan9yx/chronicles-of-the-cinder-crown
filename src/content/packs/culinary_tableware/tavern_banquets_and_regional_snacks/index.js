/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/index.js
 * Wave 8 Round C11 Subagent 8 (`pack_c11_tavern_banquets_and_regional_snacks`):
 *   - 10 Regional Street Hot Snacks (`c11_family_regional_street_snacks`)
 *   - 8 March Portable Rations (`c11_family_march_portable_rations`)
 *   - 10 Tavern Signature Mains & Festival Banquets (`c11_family_tavern_banquet_mains`)
 *   - 8 Ethnic Desserts, Fruit Wines & Floral Teas (`c11_family_ethnic_desserts_drinks`)
 * Total: 36 entries (`domain: 'culinary_tableware'`, `category: 'dish_tableware'`,
 * `MonsterCulinaryIngredientAndDishBase`) with valid `discoveryMeta` and `i18nKey`.
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { BANQUET_DISH_SCULPTORS } from './banquetDishSculptors.js';
import { BANQUETS_AND_DESSERTS_CATALOG } from './banquetsAndDessertsCatalog.js';
import { SNACKS_AND_RATIONS_CATALOG } from './snacksAndRationsCatalog.js';
import { upgradePart1SnackEntry } from './mastercraftPart1.js';
import { upgradePart2BanquetEntry } from './mastercraftPart2.js';
import {
  SHARED_BANQUET_MATERIAL_KEYS,
  buildBanquetVisualHandle,
} from './voxelBanquetMesher.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_harvest_eighttreasure_platter.js';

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

export const CULINARY_FAMILY_IDS = Object.freeze([
  'c11_family_regional_street_snacks',
  'c11_family_march_portable_rations',
  'c11_family_tavern_banquet_mains',
  'c11_family_ethnic_desserts_drinks',
]);

export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'culinary_tableware';
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'MonsterCulinaryIngredientAndDishBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_36_CULINARY_SPECS = Object.freeze([
  ...SNACKS_AND_RATIONS_CATALOG,
  ...BANQUETS_AND_DESSERTS_CATALOG,
]);

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return Object.is(r, -0) ? 0 : r;
}

function resolveStaticBounds(spec) {
  if (spec.bounds) {
    return Object.freeze({
      min: Object.freeze({ ...spec.bounds.min }),
      max: Object.freeze({ ...spec.bounds.max }),
    });
  }
  const halfX = round4((spec.grid.sx * spec.voxelSizeMeters) * 0.5);
  const halfZ = round4((spec.grid.sz * spec.voxelSizeMeters) * 0.5);
  const maxY = round4(spec.grid.sy * spec.voxelSizeMeters);
  return Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });
}

function makeDishAabbCollider(entityId, bounds) {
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

function makeDishIconRecipe(entityId) {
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
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: SHARED_BANQUET_MATERIAL_KEYS,
    secondaryMaterialIds: SHARED_BANQUET_MATERIAL_KEYS,
    fixedMaterialIds: SHARED_BANQUET_MATERIAL_KEYS,
  });
}

function createCulinaryEntryDescriptor(spec) {
  const sculptFn = BANQUET_DISH_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing culinary sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const bounds = resolveStaticBounds(spec);
  const colliders = Object.freeze([makeDishAabbCollider(spec.id, bounds)]);
  const iconRecipe = makeDishIconRecipe(spec.id);
  const cap = ASSET_BUDGETS.dish_tableware;
  const i18nKey = `pack.c11.culinary_tableware.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.culinary_tableware.${spec.id}.lore`;

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([spec.polityId, 'tavern_hearth_cuisine']),
    interactionPurpose: 'dine_or_pack_regional_cuisine',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const budget = Object.freeze({
    category: 'dish_tableware',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_BANQUET_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const prepRequirements = [
    {
      stepId: `${spec.id}_prep_1`,
      method: spec.prepMethod,
      labelZh: spec.prepLabelZh,
      checkSkill: '厨艺',
      checkDc: 11 + spec.rarityTier * 2,
      mandatoryForEdibility: true,
      failurePenaltyType: 'culinary_heat_slip',
      failureDescZh: '火候微偏导致酥皮或汤汁风味略减',
    },
  ];

  const cookwareAndHeatSpec = {
    cookwareType: spec.cookwareType,
    heatLevel: spec.heatLevel,
    cookDurationSec: 12 + spec.rarityTier * 4,
    requiredIngredients: [{ ingredientId: `ing_${spec.variantId}_base`, qty: 1 }],
    optionalSeasonings: ['sea_salt', 'mountain_herb'],
  };

  const nutritionAndBuffs = {
    caloriesKcal: spec.caloriesKcal,
    satietyRestore: spec.satietyRestore,
    hpRestore: spec.hpRestore,
    manaRestore: spec.manaRestore,
    durationMinutes: 25 + spec.rarityTier * 10,
    statModifiers: { CON: 1 },
    resistancesGranted: [],
    statusCures: [],
    wellFedBuffId: spec.buffId,
    wellFedBuffNameZh: spec.buffNameZh,
  };

  const companionTastingHooks = {
    comp_tavern_regular: {
      rating: 'love',
      lineZh: `这盘${spec.name}火候正到好处，香气扑鼻！`,
      dubiousLineZh: `这份${spec.name}稍微欠点锅气，不过还能填饱肚子。`,
      moraleDelta: 7,
      affinityDelta: 3,
    },
  };

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    polityId: spec.polityId,
    familyId: spec.familyId,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    discoveryMeta,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new MonsterCulinaryIngredientAndDishBase({
        id: entry.id,
        name: entry.name,
        nameEn: entry.nameEn,
        lore: entry.lore,
        tags: [...entry.tags],
        icon: iconRecipe.recipeId,
        entryKind: spec.entryKind,
        sourceMonsterIds: [],
        anatomicalPartId: null,
        prepRequirements,
        cookwareAndHeatSpec,
        nutritionAndBuffs,
        companionTastingHooks,
        defaultTastingLineZh: `${entry.name}入口鲜香饱满，令人精神一振。`,
      });
      inst.discoveryMeta = discoveryMeta;
      inst.polityId = spec.polityId;
      inst.familyId = spec.familyId;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildBanquetVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

export const entries = Object.freeze(
  ALL_36_CULINARY_SPECS.map(createCulinaryEntryDescriptor).map(upgradePart1SnackEntry).map(upgradePart2BanquetEntry)
);

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    const instances = entries.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: PACK_ID,
      domain: PACK_DOMAIN,
      entries,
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
    for (const entry of entries) {
      registry.registerMonsterCulinaryEntry(entry.createInstance());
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
  c11_snk_harvest_eighttreasure_platter: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([64, 18, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.183 }), max: Object.freeze({ x: 0.183, y: 0.078, z: 0.183 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
