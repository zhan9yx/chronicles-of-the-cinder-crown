/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/index.js
 * Lazy zero-Three.js everyday staples and dry hollow tavern vessel pack
 * (pack_culinary_common_everyday_staples, 30 universal everyday foods,
 * raw produce, preserved staples, and composable empty vessels with
 * fluidContainers + defaultRecipe).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MonsterCulinaryIngredientAndDishBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './dish_univ_black_rye_loaf.js';
import * as _m1 from './dish_univ_braided_garlic_string.js';
import * as _m2 from './dish_univ_brown_hen_egg.js';
import * as _m3 from './dish_univ_cheap_ale_tankard.js';
import * as _m4 from './dish_univ_dried_salt_fish.js';
import * as _m5 from './dish_univ_eggs_straw_nest.js';
import * as _m6 from './dish_univ_farm_cheese_wedge.js';
import * as _m7 from './dish_univ_green_cabbage_head.js';
import * as _m8 from './dish_univ_hearth_flatbread.js';
import * as _m9 from './dish_univ_leek_stalk_pair.js';
import * as _m10 from './dish_univ_oats_hard_biscuit.js';
import * as _m11 from './dish_univ_plain_porridge_bowl.js';
import * as _m12 from './dish_univ_plain_wheat_loaf.js';
import * as _m13 from './dish_univ_raw_carrot_bundle.js';
import * as _m14 from './dish_univ_raw_carrot_single.js';
import * as _m15 from './dish_univ_raw_onion_bulb.js';
import * as _m16 from './dish_univ_raw_potato_cluster.js';
import * as _m17 from './dish_univ_raw_radish_pair.js';
import * as _m18 from './dish_univ_raw_turnip_root.js';
import * as _m19 from './dish_univ_rye_bread_heel.js';
import * as _m20 from './dish_univ_salt_pinch_dish.js';
import * as _m21 from './dish_univ_salt_pork_slab.js';
import * as _m22 from './dish_univ_salted_jerky_bundle.js';
import * as _m23 from './dish_univ_salted_jerky_strip.js';
import * as _m24 from './dish_univ_smoked_cheese_wheel.js';
import * as _m25 from './dish_univ_smoked_sausage_link.js';
import * as _m26 from './dish_univ_stale_bread_crust.js';
import * as _m27 from './dish_univ_thin_broth_crock.js';
import * as _m28 from './dish_univ_watered_cider_mug.js';
import * as _m29 from './dish_univ_wild_apple_plain.js';

export const PACK_ID = 'pack_culinary_common_everyday_staples';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'culinary_tableware';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(['MonsterCulinaryIngredientAndDishBase']);

const CATEGORY = 'dish_tableware';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
  _m4,
  _m5,
  _m6,
  _m7,
  _m8,
  _m9,
  _m10,
  _m11,
  _m12,
  _m13,
  _m14,
  _m15,
  _m16,
  _m17,
  _m18,
  _m19,
  _m20,
  _m21,
  _m22,
  _m23,
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
  _m29,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"dish_univ_black_rye_loaf","name":"黑麦粗面圆包","nameEn":"Black Rye Loaf","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.084},"max":{"x":0.088,"y":0.096,"z":0.084}},"materialKeys":["plaster","soil"]},
  {"idx":1,"id":"dish_univ_braided_garlic_string","name":"编绳干蒜串","nameEn":"Braided Garlic String","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.116,"y":0,"z":-0.068},"max":{"x":0.116,"y":0.064,"z":0.068}},"materialKeys":["plaster","thatch"]},
  {"idx":2,"id":"dish_univ_brown_hen_egg","name":"单枚褐壳鸡蛋","nameEn":"Single Brown Egg","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.036,"y":0,"z":-0.028},"max":{"x":0.036,"y":0.056,"z":0.028}},"materialKeys":["glaze","plaster"]},
  {"idx":3,"id":"dish_univ_cheap_ale_tankard","name":"粗木箍麦酒杯","nameEn":"Cheap Ale Tankard","subKind":"empty_vessel_dish","vs":0.00625,"bounds":{"min":{"x":-0.0781,"y":0,"z":-0.0625},"max":{"x":0.0781,"y":0.1375,"z":0.0625}},"materialKeys":["iron","timber"],"defaultRecipe":"amber_tavern_ale"},
  {"idx":4,"id":"dish_univ_dried_salt_fish","name":"盐腌风干咸鱼","nameEn":"Dried Salted Fish","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.12,"y":0,"z":-0.064},"max":{"x":0.12,"y":0.04,"z":0.064}},"materialKeys":["plaster","scale"]},
  {"idx":5,"id":"dish_univ_eggs_straw_nest","name":"草窝三枚土蛋","nameEn":"Three Eggs in Straw Nest","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.112,"y":0,"z":-0.116},"max":{"x":0.112,"y":0.064,"z":0.116}},"materialKeys":["plaster","thatch"]},
  {"idx":6,"id":"dish_univ_farm_cheese_wedge","name":"粗皮农家奶酪块","nameEn":"Farm Cheese Wedge","subKind":"staple_dairy","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.088},"max":{"x":0.084,"y":0.096,"z":0.088}},"materialKeys":["glaze","plaster"]},
  {"idx":7,"id":"dish_univ_green_cabbage_head","name":"脆叶圆卷心菜","nameEn":"Green Cabbage Head","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.092},"max":{"x":0.1,"y":0.144,"z":0.092}},"materialKeys":["foliage"]},
  {"idx":8,"id":"dish_univ_hearth_flatbread","name":"炉烤粗面薄饼","nameEn":"Hearth Flatbread","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.088},"max":{"x":0.1,"y":0.04,"z":0.088}},"materialKeys":["plaster","soil"]},
  {"idx":9,"id":"dish_univ_leek_stalk_pair","name":"泥根大葱双茎","nameEn":"Fresh Leek Stalk Pair","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.124,"y":0,"z":-0.092},"max":{"x":0.124,"y":0.088,"z":0.092}},"materialKeys":["foliage","plaster"]},
  {"idx":10,"id":"dish_univ_oats_hard_biscuit","name":"行旅燕麦硬饼","nameEn":"Dry Oat Hardtack Biscuit","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.064,"y":0,"z":-0.052},"max":{"x":0.064,"y":0.072,"z":0.052}},"materialKeys":["plaster","thatch"]},
  {"idx":11,"id":"dish_univ_plain_porridge_bowl","name":"粗陶燕麦粥碗","nameEn":"Plain Porridge Bowl","subKind":"empty_vessel_dish","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0813},"max":{"x":0.0812,"y":0.0813,"z":0.0812}},"materialKeys":["glaze","tile"],"defaultRecipe":"plain_oat_porridge"},
  {"idx":12,"id":"dish_univ_plain_wheat_loaf","name":"家常麦面长包","nameEn":"Plain Wheat Loaf","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.112,"y":0,"z":-0.064},"max":{"x":0.112,"y":0.088,"z":0.064}},"materialKeys":["plaster","soil"]},
  {"idx":13,"id":"dish_univ_raw_carrot_bundle","name":"泥沾胡萝卜束","nameEn":"Tied Carrot Bundle","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.06},"max":{"x":0.1,"y":0.088,"z":0.06}},"materialKeys":["fabric","foliage"]},
  {"idx":14,"id":"dish_univ_raw_carrot_single","name":"生鲜胡萝卜根","nameEn":"Raw Carrot","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.104,"y":0,"z":-0.044},"max":{"x":0.104,"y":0.048,"z":0.044}},"materialKeys":["foliage"]},
  {"idx":15,"id":"dish_univ_raw_onion_bulb","name":"干皮黄洋葱头","nameEn":"Raw Yellow Onion","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.056,"y":0,"z":-0.056},"max":{"x":0.056,"y":0.136,"z":0.056}},"materialKeys":["plaster","soil"]},
  {"idx":16,"id":"dish_univ_raw_potato_cluster","name":"带土土豆三枚","nameEn":"Earthy Potato Trio","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.076,"y":0,"z":-0.06},"max":{"x":0.076,"y":0.064,"z":0.06}},"materialKeys":["plaster","soil"]},
  {"idx":17,"id":"dish_univ_raw_radish_pair","name":"红皮水萝卜对","nameEn":"Raw Red Radish Pair","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.076,"y":0,"z":-0.048},"max":{"x":0.076,"y":0.152,"z":0.048}},"materialKeys":["foliage","plaster"]},
  {"idx":18,"id":"dish_univ_raw_turnip_root","name":"白皮芜菁块根","nameEn":"Raw Turnip","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.056,"y":0,"z":-0.056},"max":{"x":0.056,"y":0.16,"z":0.056}},"materialKeys":["foliage","plaster"]},
  {"idx":19,"id":"dish_univ_rye_bread_heel","name":"切剩黑麦包头","nameEn":"Rye Bread Heel","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.048,"y":0,"z":-0.072},"max":{"x":0.048,"y":0.088,"z":0.072}},"materialKeys":["plaster","soil"]},
  {"idx":20,"id":"dish_univ_salt_pinch_dish","name":"小碟粗粒海盐","nameEn":"Coarse Salt Pinch Dish","subKind":"staple_condiment","vs":0.008,"bounds":{"min":{"x":-0.056,"y":0,"z":-0.056},"max":{"x":0.056,"y":0.064,"z":0.056}},"materialKeys":["plaster","tile"]},
  {"idx":21,"id":"dish_univ_salt_pork_slab","name":"粗盐腌猪肉块","nameEn":"Salt Pork Slab","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.056},"max":{"x":0.08,"y":0.08,"z":0.056}},"materialKeys":["plaster","skin_living"]},
  {"idx":22,"id":"dish_univ_salted_jerky_bundle","name":"麻绳捆肉干束","nameEn":"Twine-Bound Jerky Bundle","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.108,"y":0,"z":-0.052},"max":{"x":0.108,"y":0.072,"z":0.052}},"materialKeys":["fabric","skin_living"]},
  {"idx":23,"id":"dish_univ_salted_jerky_strip","name":"风干咸肉干条","nameEn":"Salted Jerky Strip","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.104,"y":0,"z":-0.064},"max":{"x":0.104,"y":0.048,"z":0.064}},"materialKeys":["skin_living","soil"]},
  {"idx":24,"id":"dish_univ_smoked_cheese_wheel","name":"熏皮硬奶酪轮","nameEn":"Smoked Cheese Wheel","subKind":"staple_dairy","vs":0.008,"bounds":{"min":{"x":-0.104,"y":0,"z":-0.104},"max":{"x":0.104,"y":0.096,"z":0.104}},"materialKeys":["plaster","soil"]},
  {"idx":25,"id":"dish_univ_smoked_sausage_link","name":"熏制粗肠双节","nameEn":"Smoked Sausage Links","subKind":"staple_protein","vs":0.008,"bounds":{"min":{"x":-0.104,"y":0,"z":-0.064},"max":{"x":0.104,"y":0.056,"z":0.064}},"materialKeys":["skin_living","soil"]},
  {"idx":26,"id":"dish_univ_stale_bread_crust","name":"干硬面包残皮","nameEn":"Stale Bread Crust","subKind":"staple_bread","vs":0.008,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.052},"max":{"x":0.08,"y":0.072,"z":0.052}},"materialKeys":["endgrain","soil"]},
  {"idx":27,"id":"dish_univ_thin_broth_crock","name":"农家清汤陶盅","nameEn":"Thin Broth Clay Crock","subKind":"empty_vessel_dish","vs":0.00625,"bounds":{"min":{"x":-0.0906,"y":0,"z":-0.075},"max":{"x":0.0906,"y":0.1063,"z":0.075}},"materialKeys":["glaze","tile"],"defaultRecipe":"simmering_herb_stew"},
  {"idx":28,"id":"dish_univ_watered_cider_mug","name":"粗陶淡果酒杯","nameEn":"Watered Cider Mug","subKind":"empty_vessel_dish","vs":0.00625,"bounds":{"min":{"x":-0.0656,"y":0,"z":-0.05},"max":{"x":0.0656,"y":0.1188,"z":0.05}},"materialKeys":["tile"],"defaultRecipe":"autumn_cider"},
  {"idx":29,"id":"dish_univ_wild_apple_plain","name":"乡间青红苹果","nameEn":"Plain Orchard Apple","subKind":"produce_raw","vs":0.008,"bounds":{"min":{"x":-0.048,"y":0,"z":-0.044},"max":{"x":0.048,"y":0.104,"z":0.044}},"materialKeys":["foliage","timber"]},
]);

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function normalizeFluidContainers(rawList, fallbackRecipe) {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  return Object.freeze(
    rawList.map((fc) => {
      const recipe = fc.defaultRecipe ?? fallbackRecipe ?? null;
      const rimY = fc.rimY ?? fc.rim_y ?? (Array.isArray(fc.max) ? fc.max[1] : null);
      const bottomY = fc.bottomY ?? (Array.isArray(fc.min) ? fc.min[1] : null);
      const capacityL = Number.isFinite(fc.capacityL)
        ? fc.capacityL
        : Number.isFinite(fc.capacity_ml)
          ? Number((fc.capacity_ml / 1000).toFixed(4))
          : null;
      const cavityShape = fc.cavityShape ?? fc.shape ?? null;
      const allowedKinds =
        Array.isArray(fc.allowedKinds) && fc.allowedKinds.length > 0
          ? Object.freeze([...fc.allowedKinds])
          : Object.freeze(['beverage', 'broth', 'water']);
      return Object.freeze({
        ...fc,
        closedShell: fc.closedShell === true,
        initialMass: 0,
        initialVolumeLiters: 0,
        ...(rimY !== null ? { rimY, rim_y: rimY } : {}),
        ...(bottomY !== null ? { bottomY } : {}),
        ...(capacityL !== null ? { capacityL } : {}),
        ...(cavityShape ? { cavityShape } : {}),
        ...(recipe ? { defaultRecipe: recipe } : {}),
        allowedKinds,
      });
    })
  );
}

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, subKind } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const defaultRecipe = mod?.defaultRecipe ?? ent?.defaultRecipe ?? spec.defaultRecipe ?? null;
  const fluidContainers = normalizeFluidContainers(
    mod?.fluidContainers ?? ent?.fluidContainers ?? null,
    defaultRecipe
  );
  const isEmptyVessel = Boolean(fluidContainers && fluidContainers.length > 0);
  const lore = isEmptyVessel
    ? `${name}（${nameEn}），寻常酒馆与农家常见的空腔饮食器皿，支持运行时注入热汤、麦酒或果酒。`
    : `${name}（${nameEn}），大陆城镇集市与行旅营地随处可见的日常基础口粮与鲜材。`;

  const rawAtomicTags = Array.isArray(mod?.atomicSpec?.item?.tags) ? mod.atomicSpec.item.tags : [];
  const tagSet = new Set(['common_everyday', 'culinary', subKind, ...rawAtomicTags]);
  if (isEmptyVessel) {
    tagSet.add('tableware');
    tagSet.add('empty_vessel');
  } else {
    tagSet.add('food');
  }
  const tags = Object.freeze([...tagSet].filter(Boolean));

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: CATEGORY,
      bounds,
    }),
  ]);

  const cap = ASSET_BUDGETS[CATEGORY];
  const sharedMaterialKeys = Object.freeze([...spec.materialKeys]);
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 32,
    maxVertices: cap.maxVertices,
    declaredVertices: 1800,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 36,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
    primaryMaterialIds: sharedMaterialKeys,
    secondaryMaterialIds: sharedMaterialKeys,
    fixedMaterialIds: sharedMaterialKeys,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (fluidContainers && Object.isExtensible(handle)) {
        handle.fluidContainers = fluidContainers;
        if (defaultRecipe) handle.defaultRecipe = defaultRecipe;
      }
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    return new MonsterCulinaryIngredientAndDishBase({
      id,
      name,
      nameEn,
      lore,
      tags: [...tags],
      icon: iconRecipe.recipeId,
      entryKind: subKind === 'produce_raw' ? 'ingredient' : 'dish',
      sourceMonsterIds: [],
      anatomicalPartId: 'everyday_staple',
      prepRequirements: [
        {
          stepId: `${id}_prep`,
          method: isEmptyVessel ? 'pour_and_serve' : 'hearth_prep',
          labelZh: isEmptyVessel ? '清洗器皿并斟满饮汤' : '日常备料与炉火处理',
          checkSkill: 'survival',
          checkDc: 8,
          mandatoryForEdibility: false,
          failurePenaltyType: 'plain_flavor',
          failureDescZh: '口味寡淡但仍可充饥',
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: isEmptyVessel ? 'tableware_vessel' : 'hearth_pan',
        heatLevel: isEmptyVessel ? 'ambient' : 'low_ember',
        cookDurationSec: isEmptyVessel ? 5 : 30,
        requiredIngredients: [],
        optionalSeasonings: ['coarse_salt'],
      },
      nutritionAndBuffs: {
        caloriesKcal: isEmptyVessel ? 140 : 220,
        satietyRestore: isEmptyVessel ? 14 : 24,
        hpRestore: 6,
        manaRestore: 0,
        durationMinutes: 15,
        statModifiers: {},
        resistancesGranted: [],
        statusCures: [],
        wellFedBuffId: `buff_${id}`,
        wellFedBuffNameZh: '粗茶淡饭',
      },
      companionTastingHooks: {},
      defaultTastingLineZh: `这份${name}虽不奢华，却足够实在顶饱。`,
    });
  }

  const sizeM = Object.freeze([
    Math.max(0.01, Number((bounds.max.x - bounds.min.x).toFixed(4))),
    Math.max(0.01, Number((bounds.max.y - bounds.min.y).toFixed(4))),
    Math.max(0.01, Number((bounds.max.z - bounds.min.z).toFixed(4))),
  ]);
  const atomicTagList = [...new Set([...tagSet].filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(t)))];
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze(atomicTagList.length ? atomicTagList : ['food']),
      mounts: Object.freeze([
        Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
        Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
      ]),
    }),
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    i18nKey: `pack.common_staples.culinary_tableware.${id}.name`,
    i18nLoreKey: `pack.common_staples.culinary_tableware.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    subKind,
    everydayStarterTier: 'common_everyday',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dryShell: true,
    dryShellOnly: true,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    atomicSpec,
    ...(mod?.furnishingMeta ? { furnishingMeta: mod.furnishingMeta } : {}),
    ...(fluidContainers ? { fluidContainers, initialVolumeLiters: 0 } : {}),
    ...(defaultRecipe ? { defaultRecipe } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      domain: PACK_DOMAIN,
      entries: activeEntries,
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
