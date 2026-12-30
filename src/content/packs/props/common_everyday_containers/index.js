/**
 * @file src/content/packs/props/common_everyday_containers/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_everyday_containers, 25 assets, wave COMMON-02).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './prop_univ_bamboo_water_tube.js';
import * as _m1 from './prop_univ_canteen_strapped.js';
import * as _m2 from './prop_univ_clay_bowl_deep.js';
import * as _m3 from './prop_univ_clay_cup_plain.js';
import * as _m4 from './prop_univ_clay_jug_handled.js';
import * as _m5 from './prop_univ_clay_mug_unglazed.js';
import * as _m6 from './prop_univ_clay_oil_cruet.js';
import * as _m7 from './prop_univ_clay_pitcher_tall.js';
import * as _m8 from './prop_univ_clay_plate_rough.js';
import * as _m9 from './prop_univ_clay_salt_jar_cork.js';
import * as _m10 from './prop_univ_gourd_water_flask.js';
import * as _m11 from './prop_univ_leather_waterskin.js';
import * as _m12 from './prop_univ_leather_wineskin.js';
import * as _m13 from './prop_univ_linen_food_wrap.js';
import * as _m14 from './prop_univ_oilcloth_ration_roll.js';
import * as _m15 from './prop_univ_pewter_cup_plain.js';
import * as _m16 from './prop_univ_pewter_tankard_lid.js';
import * as _m17 from './prop_univ_plain_glass_bottle.js';
import * as _m18 from './prop_univ_tin_travel_cup.js';
import * as _m19 from './prop_univ_wicker_bread_basket.js';
import * as _m20 from './prop_univ_wood_bowl_rough.js';
import * as _m21 from './prop_univ_wood_butter_tub.js';
import * as _m22 from './prop_univ_wood_mug_turned.js';
import * as _m23 from './prop_univ_wood_platter_round.js';
import * as _m24 from './prop_univ_wood_trencher_flat.js';

export const PACK_ID = 'pack_props_common_everyday_containers';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(["PlaceableInteriorFurnishingBase"]);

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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"prop_univ_bamboo_water_tube","name":"竹节旅行水筒","nameEn":"Bamboo Water Tube","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_water_gear","vs":0.008,"bounds":{"min":{"x":-0.068,"y":0,"z":-0.048},"max":{"x":0.068,"y":0.248,"z":0.048}},"materialKeys":["timber","endgrain"],"defaultRecipe":"well_water"},
  {"idx":1,"id":"prop_univ_canteen_strapped","name":"绑带扁形行军壶","nameEn":"Strapped Travel Canteen","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_water_gear","vs":0.008,"bounds":{"min":{"x":-0.108,"y":0,"z":-0.06},"max":{"x":0.108,"y":0.256,"z":0.06}},"materialKeys":["timber"],"defaultRecipe":"well_water"},
  {"idx":2,"id":"prop_univ_clay_bowl_deep","name":"素陶深腹大碗","nameEn":"Deep Unglazed Clay Bowl","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0938,"y":0,"z":-0.0938},"max":{"x":0.0938,"y":0.1063,"z":0.0938}},"materialKeys":["tile","soil"],"defaultRecipe":"simmering_herb_stew"},
  {"idx":3,"id":"prop_univ_clay_cup_plain","name":"朴素小口陶盅","nameEn":"Plain Clay Cup","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0438},"max":{"x":0.0437,"y":0.1063,"z":0.0437}},"materialKeys":["tile"],"defaultRecipe":"herb_tea_clear"},
  {"idx":4,"id":"prop_univ_clay_jug_handled","name":"单耳素陶水罐","nameEn":"Handled Clay Water Jug","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.088},"max":{"x":0.088,"y":0.264,"z":0.088}},"materialKeys":["tile","soil"],"defaultRecipe":"well_water"},
  {"idx":5,"id":"prop_univ_clay_mug_unglazed","name":"素烧无釉陶杯","nameEn":"Unglazed Clay Mug","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0688,"y":0,"z":-0.0531},"max":{"x":0.0688,"y":0.125,"z":0.0531}},"materialKeys":["timber"],"defaultRecipe":"well_water"},
  {"idx":6,"id":"prop_univ_clay_oil_cruet","name":"素陶窄口油壶","nameEn":"Clay Oil Cruet","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pantry_jar","vs":0.00625,"bounds":{"min":{"x":-0.0563,"y":0,"z":-0.05},"max":{"x":0.0563,"y":0.1813,"z":0.05}},"materialKeys":["tile","endgrain"],"defaultRecipe":"lamp_oil"},
  {"idx":7,"id":"prop_univ_clay_pitcher_tall","name":"高颈陶质斟壶","nameEn":"Tall Clay Pitcher","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.084},"max":{"x":0.072,"y":0.296,"z":0.084}},"materialKeys":["tile","glaze"],"defaultRecipe":"autumn_cider"},
  {"idx":8,"id":"prop_univ_clay_plate_rough","name":"粗坯素陶平盘","nameEn":"Rough Clay Plate","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"clay_tableware","vs":0.00625,"bounds":{"min":{"x":-0.1188,"y":0,"z":-0.1188},"max":{"x":0.1188,"y":0.0375,"z":0.1188}},"materialKeys":["tile"]},
  {"idx":9,"id":"prop_univ_clay_salt_jar_cork","name":"木塞素陶盐罐","nameEn":"Corked Clay Salt Jar","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pantry_jar","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.064},"max":{"x":0.072,"y":0.168,"z":0.064}},"materialKeys":["tile","endgrain"],"defaultRecipe":"salt_heap"},
  {"idx":10,"id":"prop_univ_gourd_water_flask","name":"干葫芦塞水瓶","nameEn":"Dried Gourd Water Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_water_gear","vs":0.008,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.076},"max":{"x":0.08,"y":0.28,"z":0.076}},"materialKeys":["timber"],"defaultRecipe":"well_water"},
  {"idx":11,"id":"prop_univ_leather_waterskin","name":"缝边皮革水袋","nameEn":"Stitched Leather Waterskin","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_water_gear","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.06},"max":{"x":0.1,"y":0.256,"z":0.06}},"materialKeys":["timber"],"defaultRecipe":"well_water"},
  {"idx":12,"id":"prop_univ_leather_wineskin","name":"黑漆酒囊皮袋","nameEn":"Pitch-Lined Wineskin","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_water_gear","vs":0.008,"bounds":{"min":{"x":-0.132,"y":0,"z":-0.06},"max":{"x":0.132,"y":0.24,"z":0.06}},"materialKeys":["timber"],"defaultRecipe":"cheap_table_wine"},
  {"idx":13,"id":"prop_univ_linen_food_wrap","name":"麻布捆包干粮","nameEn":"Linen Food Wrap Parcel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_wrap","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.088},"max":{"x":0.088,"y":0.168,"z":0.088}},"materialKeys":["fabric","thatch"]},
  {"idx":14,"id":"prop_univ_oilcloth_ration_roll","name":"油布干粮卷包","nameEn":"Oilcloth Ration Roll","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"travel_wrap","vs":0.008,"bounds":{"min":{"x":-0.112,"y":0,"z":-0.048},"max":{"x":0.112,"y":0.104,"z":0.048}},"materialKeys":["fabric","glaze"]},
  {"idx":15,"id":"prop_univ_pewter_cup_plain","name":"素面铅锡水杯","nameEn":"Plain Pewter Cup","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"metal_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0469},"max":{"x":0.0469,"y":0.1188,"z":0.0469}},"materialKeys":["metal"],"defaultRecipe":"well_water"},
  {"idx":16,"id":"prop_univ_pewter_tankard_lid","name":"旧锡带盖酒杯","nameEn":"Plain Lidded Pewter Tankard","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"metal_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0719,"y":0,"z":-0.0563},"max":{"x":0.0719,"y":0.2313,"z":0.0562}},"materialKeys":["metal","iron"],"defaultRecipe":"amber_tavern_ale"},
  {"idx":17,"id":"prop_univ_plain_glass_bottle","name":"粗吹绿玻璃空瓶","nameEn":"Plain Green Glass Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bottle_vessel","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0438},"max":{"x":0.0469,"y":0.2438,"z":0.0437}},"materialKeys":["glass","endgrain"],"defaultRecipe":"cheap_table_wine"},
  {"idx":18,"id":"prop_univ_tin_travel_cup","name":"旅行铁皮折耳杯","nameEn":"Tin Travel Cup","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"metal_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0625,"y":0,"z":-0.05},"max":{"x":0.0625,"y":0.1,"z":0.05}},"materialKeys":["iron"],"defaultRecipe":"well_water"},
  {"idx":19,"id":"prop_univ_wicker_bread_basket","name":"柳编圆口面包篮","nameEn":"Wicker Bread Basket","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"kitchen_basket","vs":0.008,"bounds":{"min":{"x":-0.128,"y":0,"z":-0.128},"max":{"x":0.128,"y":0.104,"z":0.128}},"materialKeys":["thatch","timber"]},
  {"idx":20,"id":"prop_univ_wood_bowl_rough","name":"粗刨圆木餐碗","nameEn":"Rough Turned Wooden Bowl","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"wood_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0906,"y":0,"z":-0.0906},"max":{"x":0.0906,"y":0.0875,"z":0.0906}},"materialKeys":["timber","endgrain"],"defaultRecipe":"plain_oat_porridge"},
  {"idx":21,"id":"prop_univ_wood_butter_tub","name":"木箍黄油小桶","nameEn":"Small Wooden Butter Tub","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pantry_jar","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.088},"max":{"x":0.088,"y":0.168,"z":0.088}},"materialKeys":["timber","iron"],"defaultRecipe":"dairy_butter"},
  {"idx":22,"id":"prop_univ_wood_mug_turned","name":"车削粗木酒杯","nameEn":"Turned Wooden Mug","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"wood_tableware","vs":0.00625,"bounds":{"min":{"x":-0.0688,"y":0,"z":-0.0531},"max":{"x":0.0687,"y":0.1313,"z":0.0531}},"materialKeys":["timber","endgrain"],"defaultRecipe":"amber_tavern_ale"},
  {"idx":23,"id":"prop_univ_wood_platter_round","name":"圆边木质分菜盘","nameEn":"Round Wooden Platter","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"wood_tableware","vs":0.008,"bounds":{"min":{"x":-0.148,"y":0,"z":-0.132},"max":{"x":0.148,"y":0.04,"z":0.132}},"materialKeys":["timber","endgrain"]},
  {"idx":24,"id":"prop_univ_wood_trencher_flat","name":"方槽硬木餐盘","nameEn":"Carved Wooden Trencher","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"wood_tableware","vs":0.008,"bounds":{"min":{"x":-0.14,"y":0,"z":-0.1},"max":{"x":0.14,"y":0.048,"z":0.1}},"materialKeys":["timber","endgrain"]},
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
          : Object.freeze(['water', 'beverage', 'broth']);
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
  const ent = mod?.entry ?? mod?.ASSET_ENTRY ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.build ??
    mod?.buildVisual ??
    ent?.build ??
    ent?.buildVisual ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, subKind, category, baseClass } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const defaultRecipe = mod?.defaultRecipe ?? mod?.DEFAULT_RECIPE ?? ent?.defaultRecipe ?? spec.defaultRecipe ?? null;
  const fluidContainers = normalizeFluidContainers(
    mod?.fluidContainers ?? ent?.fluidContainers ?? null,
    defaultRecipe
  );
  const isEmptyVessel = Boolean(fluidContainers && fluidContainers.length > 0);
  const weaponMeta = mod?.weaponMeta ?? ent?.weaponMeta ?? null;
  const garmentMeta = mod?.garmentMeta ?? mod?.GARMENT_DESCRIPTOR ?? ent?.garmentMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? spec.gripMode) === 'two_hand';

  const rawLore = typeof ent?.lore === 'string' && ent.lore.trim().length > 0
    ? ent.lore.replace(/\s*·\s*/g, '、').replace(/\p{Extended_Pictographic}/gu, '').trim()
    : "__NAME__（__NAME_EN__），市井与旅途常见的空腔储液或盛装器皿，默认空壳出厂并支持运行时物质注入。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  const rawAtomicTags = Array.isArray(mod?.atomicSpec?.item?.tags) ? mod.atomicSpec.item.tags : [];
  const rawEntryTags = Array.isArray(ent?.tags) ? ent.tags : (Array.isArray(ent?.worldTags) ? ent.worldTags : []);
  const tagSet = new Set(['common_everyday', category, subKind, ...rawAtomicTags, ...rawEntryTags]);
  if (isEmptyVessel) tagSet.add('empty_vessel');
  const tags = Object.freeze([...tagSet].filter((t) => typeof t === 'string' && t.trim().length > 0));

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);

  const cap = ASSET_BUDGETS[category];
  const sharedMaterialKeys = Object.freeze([...spec.materialKeys]);
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(32, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(1800, cap.maxVertices),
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
    elevationDeg: 30,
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
    const handle = rawBuild(id, innerCtx);
    if (innerCtx.mode === 'wearable') {
      return handle;
    }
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

  function build(idOrCtx = id, maybeOpts = {}, maybeCtx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual({ ...idOrCtx, ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}) });
    }
    const merged = {
      ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}),
      ...(maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {}),
    };
    return buildVisual(merged);
  }

  const sizeX = Math.max(0.01, Number((bounds.max.x - bounds.min.x).toFixed(4)));
  const sizeY = Math.max(0.01, Number((bounds.max.y - bounds.min.y).toFixed(4)));
  const sizeZ = Math.max(0.01, Number((bounds.max.z - bounds.min.z).toFixed(4)));
  const sizeM = Object.freeze([sizeX, sizeY, sizeZ]);

  function createInstance() {
    if (baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        functionalSlotType: category === 'furnishing' ? 'decor' : 'decor',
        footprintW: Math.max(1, Math.ceil(sizeX)),
        footprintD: Math.max(1, Math.ceil(sizeZ)),
        heightM: Math.max(0.25, sizeY),
        voxelSize: vs,
        purchaseCostGp: 4,
      });
    }
  }

  const atomicTagList = [...new Set(tags.filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(t)))];
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze(atomicTagList.length ? atomicTagList : [category]),
      mounts: Object.freeze([
        Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
        Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
      ]),
    }),
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    i18nKey: `pack.common_containers.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_containers.furnishings.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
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
    ...(weaponMeta ? {
      standardId: weaponMeta.standardId ?? 'weapon.melee',
      weaponClass: weaponMeta.weaponClass ?? spec.weaponClass ?? 'sword_1h',
      attackClass: weaponMeta.attackClass ?? weaponMeta.weaponClass ?? spec.weaponClass ?? 'sword_1h',
      gripMode: weaponMeta.gripMode ?? spec.gripMode ?? 'one_hand',
      delivery: weaponMeta.delivery ?? 'physical',
      weaponMeta,
      gripSocket: weaponMeta.gripSocket,
      tipPoint: weaponMeta.tipPoint,
    } : {}),
    ...(garmentMeta ? {
      standardId: garmentMeta.standardId ?? `garment.${subKind}`,
      targetStandard: garmentMeta.targetStandard ?? 'teardown_v7_option3',
      hostSlot: garmentMeta.hostSlot ?? spec.hostSlot,
      mountSlot: garmentMeta.mountSlot ?? spec.mountSlot,
      layer: garmentMeta.layer ?? spec.layer ?? 2,
      rigSchema: garmentMeta.rigSchema ?? 'voxel_v3_wearable',
      cageId: garmentMeta.cageId ?? 'body_cage_8head_v1',
      allowedAgeCohorts: garmentMeta.allowedAgeCohorts,
      allowedSexes: garmentMeta.allowedSexes,
      allowedRaces: garmentMeta.allowedRaces,
      garmentMeta: Object.freeze({
        ...garmentMeta,
        slot: (['headwear_hat','face_accessory','upper_outfit','lower_outfit','footwear_shoes','cloak_backpiece','waist_ornament'].includes(garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) ? (garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) : 'upper_outfit'),
        shellLayer: [1, 2, 3, 4].includes(garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          ? (garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          : 2,
        shellOffsetMeters: garmentMeta.shellOffsetMeters ?? 0.025,
        bodyMask: Object.freeze(Array.isArray(garmentMeta.bodyMask) ? garmentMeta.bodyMask : []),
        requiredBones: Object.freeze(
          Array.isArray(garmentMeta.requiredBones) && garmentMeta.requiredBones.length
            ? garmentMeta.requiredBones
            : (spec.requiredBones ?? ['chest'])
        ),
        iconRecipe,
      }),
    } : {}),
    ...(category === 'furnishing'
      ? {
          furnishingMeta: Object.freeze({
            ...(mod?.furnishingMeta || {}),
            functionalSlotType: 'decor',
            footprintW: Math.max(1, Math.ceil(sizeX)),
            footprintD: Math.max(1, Math.ceil(sizeZ)),
            heightM: Math.max(0.25, sizeY),
            interactionSockets: Object.freeze(
              Array.isArray(mod?.furnishingMeta?.interactionSockets) ? mod.furnishingMeta.interactionSockets : []
            ),
          }),
        }
      : (mod?.furnishingMeta ? { furnishingMeta: mod.furnishingMeta } : {})),
    ...(category === 'building'
      ? {
          buildingMeta: Object.freeze({
            stories: 1,
            doorClearWidthM: 1.2,
            floors: Object.freeze([Object.freeze({ floorId: 0, elevationY: 0, bounds })]),
            zeroFloatingVoxelsVerified: true,
          }),
        }
      : {}),
    ...(mod?.buoyancy ? { buoyancy: mod.buoyancy } : {}),
    ...(mod?.suggestedRecipeTags ? { suggestedRecipeTags: mod.suggestedRecipeTags } : {}),
    ...(mod?.modularKit ? { modularKit: mod.modularKit } : {}),
    ...(mod?.pierMeta ? { pierMeta: mod.pierMeta } : {}),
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
