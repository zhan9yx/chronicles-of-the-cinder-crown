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
import * as _p4Mod0 from './p4d_almond_honey_waffles.js';
import * as _p4Mod1 from './p4d_berry_millefeuille_tart.js';
import * as _p4Mod2 from './p4d_birch_wildmushroom_hotpot.js';
import * as _p4Mod3 from './p4d_birchsap_clear_carafe.js';
import * as _p4Mod4 from './p4d_braised_tofu_claypot.js';
import * as _p4Mod5 from './p4d_candied_hawthorn_sticks.js';
import * as _p4Mod6 from './p4d_caramel_custard_ramekin.js';
import * as _p4Mod7 from './p4d_charcoal_cumin_skewers.js';
import * as _p4Mod8 from './p4d_cheesy_baked_mashbowl.js';
import * as _p4Mod9 from './p4d_claret_braised_oxtail.js';
import * as _p4Mod10 from './p4d_creamy_clam_chowder.js';
import * as _p4Mod11 from './p4d_crispy_onion_meatpie.js';
import * as _p4Mod12 from './p4d_dwarven_rye_hardtack.js';
import * as _p4Mod13 from './p4d_garlic_butter_prawns.js';
import * as _p4Mod14 from './p4d_griddle_oyster_omelet.js';
import * as _p4Mod15 from './p4d_harbor_fish_potatowedge.js';
import * as _p4Mod16 from './p4d_herbroast_whole_poussin.js';
import * as _p4Mod17 from './p4d_honey_oat_trailcake.js';
import * as _p4Mod18 from './p4d_hunter_spiced_sausage.js';
import * as _p4Mod19 from './p4d_ironpot_tundra_lambstew.js';
import * as _p4Mod20 from './p4d_lotusleaf_sticky_rolls.js';
import * as _p4Mod21 from './p4d_mint_lemon_sparkler.js';
import * as _p4Mod22 from './p4d_mulled_claret_cinnamon.js';
import * as _p4Mod23 from './p4d_nut_cranberry_pemmican.js';
import * as _p4Mod24 from './p4d_oilherb_fish_preserve.js';
import * as _p4Mod25 from './p4d_osmanthus_iced_plumtea.js';
import * as _p4Mod26 from './p4d_saffron_seafood_ricepan.js';
import * as _p4Mod27 from './p4d_saltcured_duckleg_pack.js';
import * as _p4Mod28 from './p4d_sauerkraut_sausage_skillet.js';
import * as _p4Mod29 from './p4d_sesame_naan_meatpocket.js';
import * as _p4Mod30 from './p4d_steaming_bamboo_porkbuns.js';
import * as _p4Mod31 from './p4d_stout_roast_porkknuckle.js';
import * as _p4Mod32 from './p4d_toasted_mallow_cocoa.js';
import * as _p4Mod33 from './p4d_waxsealed_smoked_jerky.js';
import * as _p4Mod34 from './p4d_whole_crispy_suckling.js';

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
  c11_snk_almond_honey_waffles: Object.freeze({ mod: _p4Mod0, vs: 0.006, span: Object.freeze([49, 17, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.147, y: 0.102, z: 0.129 }) }) }),
  c11_snk_berry_millefeuille_tart: Object.freeze({ mod: _p4Mod1, vs: 0.006, span: Object.freeze([49, 21, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.147, y: 0.126, z: 0.147 }) }) }),
  c11_snk_birch_wildmushroom_hotpot: Object.freeze({ mod: _p4Mod2, vs: 0.006, span: Object.freeze([48, 34, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.144, y: 0.204, z: 0.126 }) }) }),
  c11_snk_birchsap_clear_carafe: Object.freeze({ mod: _p4Mod3, vs: 0.006, span: Object.freeze([45, 42, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.135, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.135, y: 0.252, z: 0.135 }) }) }),
  c11_snk_braised_tofu_claypot: Object.freeze({ mod: _p4Mod4, vs: 0.006, span: Object.freeze([48, 19, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.144, y: 0.114, z: 0.099 }) }) }),
  c11_snk_candied_hawthorn_sticks: Object.freeze({ mod: _p4Mod5, vs: 0.006, span: Object.freeze([49, 14, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.147, y: 0.084, z: 0.105 }) }) }),
  c11_snk_caramel_custard_ramekin: Object.freeze({ mod: _p4Mod6, vs: 0.005, span: Object.freeze([43, 21, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.1075, y: 0.105, z: 0.1075 }) }) }),
  c11_snk_charcoal_cumin_skewers: Object.freeze({ mod: _p4Mod7, vs: 0.006, span: Object.freeze([54, 9, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.162, y: 0.054, z: 0.108 }) }) }),
  c11_snk_cheesy_baked_mashbowl: Object.freeze({ mod: _p4Mod8, vs: 0.006, span: Object.freeze([47, 17, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.141, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.141, y: 0.102, z: 0.099 }) }) }),
  c11_snk_claret_braised_oxtail: Object.freeze({ mod: _p4Mod9, vs: 0.006, span: Object.freeze([55, 18, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.165, y: 0.108, z: 0.129 }) }) }),
  c11_snk_creamy_clam_chowder: Object.freeze({ mod: _p4Mod10, vs: 0.006, span: Object.freeze([51, 17, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.153, y: 0.102, z: 0.123 }) }) }),
  c11_snk_crispy_onion_meatpie: Object.freeze({ mod: _p4Mod11, vs: 0.006, span: Object.freeze([50, 14, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.15, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.15, y: 0.084, z: 0.123 }) }) }),
  c11_snk_dwarven_rye_hardtack: Object.freeze({ mod: _p4Mod12, vs: 0.006, span: Object.freeze([49, 12, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.147, y: 0.072, z: 0.096 }) }) }),
  c11_snk_garlic_butter_prawns: Object.freeze({ mod: _p4Mod13, vs: 0.006, span: Object.freeze([58, 11, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.174, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.174, y: 0.066, z: 0.111 }) }) }),
  c11_snk_griddle_oyster_omelet: Object.freeze({ mod: _p4Mod14, vs: 0.006, span: Object.freeze([51, 10, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.153, y: 0.06, z: 0.135 }) }) }),
  c11_snk_harbor_fish_potatowedge: Object.freeze({ mod: _p4Mod15, vs: 0.006, span: Object.freeze([54, 13, 37]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.162, y: 0.078, z: 0.111 }) }) }),
  c11_snk_herbroast_whole_poussin: Object.freeze({ mod: _p4Mod16, vs: 0.006, span: Object.freeze([55, 17, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.165, y: 0.102, z: 0.126 }) }) }),
  c11_snk_honey_oat_trailcake: Object.freeze({ mod: _p4Mod17, vs: 0.006, span: Object.freeze([54, 15, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.162, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.162, y: 0.09, z: 0.12 }) }) }),
  c11_snk_hunter_spiced_sausage: Object.freeze({ mod: _p4Mod18, vs: 0.006, span: Object.freeze([56, 9, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.168, y: 0.054, z: 0.099 }) }) }),
  c11_snk_ironpot_tundra_lambstew: Object.freeze({ mod: _p4Mod19, vs: 0.006, span: Object.freeze([41, 29, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.123, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.123, y: 0.174, z: 0.123 }) }) }),
  c11_snk_lotusleaf_sticky_rolls: Object.freeze({ mod: _p4Mod20, vs: 0.006, span: Object.freeze([55, 12, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.141 }), max: Object.freeze({ x: 0.165, y: 0.072, z: 0.141 }) }) }),
  c11_snk_mint_lemon_sparkler: Object.freeze({ mod: _p4Mod21, vs: 0.005, span: Object.freeze([39, 49, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0975, y: 0.0, z: -0.065 }), max: Object.freeze({ x: 0.0975, y: 0.245, z: 0.065 }) }) }),
  c11_snk_mulled_claret_cinnamon: Object.freeze({ mod: _p4Mod22, vs: 0.005, span: Object.freeze([33, 39, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0825, y: 0.0, z: -0.0775 }), max: Object.freeze({ x: 0.0825, y: 0.195, z: 0.0775 }) }) }),
  c11_snk_nut_cranberry_pemmican: Object.freeze({ mod: _p4Mod23, vs: 0.006, span: Object.freeze([49, 14, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.096 }), max: Object.freeze({ x: 0.147, y: 0.084, z: 0.096 }) }) }),
  c11_snk_oilherb_fish_preserve: Object.freeze({ mod: _p4Mod24, vs: 0.006, span: Object.freeze([39, 23, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.117, y: 0.138, z: 0.117 }) }) }),
  c11_snk_osmanthus_iced_plumtea: Object.freeze({ mod: _p4Mod25, vs: 0.005, span: Object.freeze([39, 35, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0975, y: 0.0, z: -0.0725 }), max: Object.freeze({ x: 0.0975, y: 0.175, z: 0.0725 }) }) }),
  c11_snk_saffron_seafood_ricepan: Object.freeze({ mod: _p4Mod26, vs: 0.006, span: Object.freeze([55, 24, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.165, y: 0.144, z: 0.135 }) }) }),
  c11_snk_saltcured_duckleg_pack: Object.freeze({ mod: _p4Mod27, vs: 0.006, span: Object.freeze([51, 13, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.153, y: 0.0, z: -0.102 }), max: Object.freeze({ x: 0.153, y: 0.078, z: 0.102 }) }) }),
  c11_snk_sauerkraut_sausage_skillet: Object.freeze({ mod: _p4Mod28, vs: 0.006, span: Object.freeze([56, 20, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.105 }), max: Object.freeze({ x: 0.168, y: 0.12, z: 0.105 }) }) }),
  c11_snk_sesame_naan_meatpocket: Object.freeze({ mod: _p4Mod29, vs: 0.006, span: Object.freeze([57, 13, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.171, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.171, y: 0.078, z: 0.123 }) }) }),
  c11_snk_steaming_bamboo_porkbuns: Object.freeze({ mod: _p4Mod30, vs: 0.006, span: Object.freeze([55, 30, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.165, y: 0.0, z: -0.126 }), max: Object.freeze({ x: 0.165, y: 0.18, z: 0.126 }) }) }),
  c11_snk_stout_roast_porkknuckle: Object.freeze({ mod: _p4Mod31, vs: 0.006, span: Object.freeze([48, 25, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.108 }), max: Object.freeze({ x: 0.144, y: 0.15, z: 0.108 }) }) }),
  c11_snk_toasted_mallow_cocoa: Object.freeze({ mod: _p4Mod32, vs: 0.006, span: Object.freeze([39, 29, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.117, y: 0.174, z: 0.117 }) }) }),
  c11_snk_waxsealed_smoked_jerky: Object.freeze({ mod: _p4Mod33, vs: 0.006, span: Object.freeze([56, 12, 33]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0.0, z: -0.099 }), max: Object.freeze({ x: 0.168, y: 0.072, z: 0.099 }) }) }),
  c11_snk_whole_crispy_suckling: Object.freeze({ mod: _p4Mod34, vs: 0.008, span: Object.freeze([69, 21, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.276, y: 0.0, z: -0.164 }), max: Object.freeze({ x: 0.276, y: 0.168, z: 0.164 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
