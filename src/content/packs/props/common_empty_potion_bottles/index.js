/**
 * @file src/content/packs/props/common_empty_potion_bottles/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_empty_potion_bottles, 25 assets, wave COMMON-11).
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
import * as _m0 from './com_vsl_amber_tonic_bottle.js';
import * as _m1 from './com_vsl_belt_loop_vial_trio.js';
import * as _m2 from './com_vsl_brass_stoppered_oil_phial.js';
import * as _m3 from './com_vsl_chipped_common_bottle.js';
import * as _m4 from './com_vsl_clay_healing_juglet.js';
import * as _m5 from './com_vsl_clear_round_potion_flask.js';
import * as _m6 from './com_vsl_cobalt_night_phial.js';
import * as _m7 from './com_vsl_dropper_medicine_bottle.js';
import * as _m8 from './com_vsl_fluted_ceramic_ampoule.js';
import * as _m9 from './com_vsl_glazed_stoneware_flask.js';
import * as _m10 from './com_vsl_gourd_travel_canteen.js';
import * as _m11 from './com_vsl_green_apothecary_vial.js';
import * as _m12 from './com_vsl_iron_capped_acid_jar.js';
import * as _m13 from './com_vsl_leather_wrapped_flask.js';
import * as _m14 from './com_vsl_longneck_decant_bottle.js';
import * as _m15 from './com_vsl_square_reagent_bottle.js';
import * as _m16 from './com_vsl_stoppered_ink_bottle.js';
import * as _m17 from './com_vsl_stout_clay_pitcher_small.js';
import * as _m18 from './com_vsl_teardrop_smoked_flask.js';
import * as _m19 from './com_vsl_terracotta_ointment_pot.js';
import * as _m20 from './com_vsl_tin_screw_flask.js';
import * as _m21 from './com_vsl_twin_bulb_reagent_flask.js';
import * as _m22 from './com_vsl_wicker_wrapped_canteen.js';
import * as _m23 from './com_vsl_wide_mouth_salve_jar.js';
import * as _m24 from './com_vsl_wooden_cork_bottle_crate.js';

export const PACK_ID = 'pack_props_common_empty_potion_bottles';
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
  {"idx":0,"id":"com_vsl_amber_tonic_bottle","name":"琥珀玻璃软木药瓶","nameEn":"Amber Glass Corked Tonic Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bottle","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1875},"max":{"x":0.1875,"y":0.6875,"z":0.1875}},"materialKeys":["glass","glaze","endgrain"],"defaultRecipe":"herbal_stamina_brew"},
  {"idx":1,"id":"com_vsl_belt_loop_vial_trio","name":"皮扣三联空药瓶组","nameEn":"Leather Belt Three-Vial Holder Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.3906,"y":0,"z":-0.1406},"max":{"x":0.3906,"y":0.5,"z":0.1406}},"materialKeys":["fur","glass","brass","endgrain"],"defaultRecipe":"red_healing_tonic"},
  {"idx":2,"id":"com_vsl_brass_stoppered_oil_phial","name":"铜塞灯油细瓶","nameEn":"Brass-Stoppered Lamp Oil Phial","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1719},"max":{"x":0.1719,"y":0.7813,"z":0.1719}},"materialKeys":["glass","brass"],"defaultRecipe":"lamp_oil"},
  {"idx":3,"id":"com_vsl_chipped_common_bottle","name":"缺口粗绿平民瓶","nameEn":"Chipped Green Commoner Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.2031},"max":{"x":0.2031,"y":0.6875,"z":0.2031}},"materialKeys":["glass","thatch","endgrain"],"defaultRecipe":"amber_tavern_ale"},
  {"idx":4,"id":"com_vsl_clay_healing_juglet","name":"素陶软木药罐","nameEn":"Unglazed Clay Corked Potion Juglet","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"juglet","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1875},"max":{"x":0.2188,"y":0.6563,"z":0.1875}},"materialKeys":["tile","glaze","endgrain"],"defaultRecipe":"bitter_root_remedy"},
  {"idx":5,"id":"com_vsl_clear_round_potion_flask","name":"透明圆腹药水瓶","nameEn":"Clear Glass Round Potion Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"round_flask","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2187},"max":{"x":0.2188,"y":0.5625,"z":0.2188}},"materialKeys":["glass","thatch","endgrain"],"defaultRecipe":"red_healing_tonic"},
  {"idx":6,"id":"com_vsl_cobalt_night_phial","name":"钴蓝安神玻璃小瓶","nameEn":"Cobalt-Blue Glass Sleep Phial","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1719},"max":{"x":0.1719,"y":0.5938,"z":0.1719}},"materialKeys":["glass","brass","endgrain"],"defaultRecipe":"lavender_tea"},
  {"idx":7,"id":"com_vsl_dropper_medicine_bottle","name":"细颈滴管药瓶","nameEn":"Pinch-Neck Dropper Medicine Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1719},"max":{"x":0.1719,"y":0.7188,"z":0.1719}},"materialKeys":["glass","brass","fur"],"defaultRecipe":"eye_wash_infusion"},
  {"idx":8,"id":"com_vsl_fluted_ceramic_ampoule","name":"蜡封棱纹瓷药安瓿","nameEn":"Wax-Sealed Fluted Ceramic Ampoule","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1719},"max":{"x":0.1719,"y":0.625,"z":0.1719}},"materialKeys":["tile","glaze","fabric"],"defaultRecipe":"iron_tonic"},
  {"idx":9,"id":"com_vsl_glazed_stoneware_flask","name":"釉面粗陶药水壶","nameEn":"Speckled Stoneware Potion Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"flask","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1875},"max":{"x":0.2188,"y":0.6563,"z":0.1875}},"materialKeys":["tile","glaze","fabric","endgrain"],"defaultRecipe":"well_water"},
  {"idx":10,"id":"com_vsl_gourd_travel_canteen","name":"干葫芦旅行水囊","nameEn":"Hollowed Dried-Gourd Travel Canteen","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2187},"max":{"x":0.2188,"y":0.7188,"z":0.2188}},"materialKeys":["timber","glaze","fabric","endgrain"],"defaultRecipe":"well_water"},
  {"idx":11,"id":"com_vsl_green_apothecary_vial","name":"青绿药剂小瓶","nameEn":"Green-Tinted Apothecary Vial","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"slender_vial","vs":0.03125,"bounds":{"min":{"x":-0.1562,"y":0,"z":-0.1562},"max":{"x":0.1563,"y":0.7188,"z":0.1563}},"materialKeys":["glass","fabric","endgrain"],"defaultRecipe":"citrus_mint_infusion"},
  {"idx":12,"id":"com_vsl_iron_capped_acid_jar","name":"重玻璃铅塞酸剂罐","nameEn":"Lead-Corked Heavy Glass Acid Jar","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1875},"max":{"x":0.1875,"y":0.6563,"z":0.1875}},"materialKeys":["glass","iron","endgrain","metal"],"defaultRecipe":"vinegar_brine"},
  {"idx":13,"id":"com_vsl_leather_wrapped_flask","name":"缝皮旅行水壶","nameEn":"Leather-Stitched Travel Water Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2969,"y":0,"z":-0.1719},"max":{"x":0.2969,"y":0.75,"z":0.1719}},"materialKeys":["fur","brass","glass","timber"],"defaultRecipe":"well_water"},
  {"idx":14,"id":"com_vsl_longneck_decant_bottle","name":"长颈清玻璃分装瓶","nameEn":"Long-Neck Clear Decanting Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2344,"y":0,"z":-0.2344},"max":{"x":0.2344,"y":0.8438,"z":0.2344}},"materialKeys":["glass","endgrain"],"defaultRecipe":"apple_cider"},
  {"idx":15,"id":"com_vsl_square_reagent_bottle","name":"方体试剂玻璃瓶","nameEn":"Heavy Square Glass Reagent Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"square_bottle","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1875},"max":{"x":0.1875,"y":0.6563,"z":0.1875}},"materialKeys":["glass","fabric","endgrain"],"defaultRecipe":"clear_alchemy_spirit"},
  {"idx":16,"id":"com_vsl_stoppered_ink_bottle","name":"平底玻璃墨水瓶","nameEn":"Flat-Base Glass Writing Ink Bottle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.2031},"max":{"x":0.1875,"y":0.4688,"z":0.2031}},"materialKeys":["glass","fabric","endgrain","glaze"],"defaultRecipe":"oak_gall_ink"},
  {"idx":17,"id":"com_vsl_stout_clay_pitcher_small","name":"矮肚日常陶水壶","nameEn":"Stout Everyday Clay Drinking Jug","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2812},"max":{"x":0.2188,"y":0.5625,"z":0.2813}},"materialKeys":["endgrain","tile","glaze"],"defaultRecipe":"well_water"},
  {"idx":18,"id":"com_vsl_teardrop_smoked_flask","name":"烟灰玻璃泪滴瓶","nameEn":"Smoked-Glass Teardrop Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.2031},"max":{"x":0.2031,"y":0.625,"z":0.2031}},"materialKeys":["thatch","glass","brass","endgrain"],"defaultRecipe":"ash_antidote"},
  {"idx":19,"id":"com_vsl_terracotta_ointment_pot","name":"赤陶软木油膏小罐","nameEn":"Corked Terracotta Ointment Pot","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2344,"y":0,"z":-0.2344},"max":{"x":0.2344,"y":0.5313,"z":0.2344}},"materialKeys":["tile","glaze","endgrain"],"defaultRecipe":"beeswax_balm"},
  {"idx":20,"id":"com_vsl_tin_screw_flask","name":"凹痕锡皮扁酒壶","nameEn":"Dented Tin Screw-Cap Hip Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1562},"max":{"x":0.1875,"y":0.5938,"z":0.1563}},"materialKeys":["metal","fur","brass"],"defaultRecipe":"spiced_rum"},
  {"idx":21,"id":"com_vsl_twin_bulb_reagent_flask","name":"双球炼金试剂瓶","nameEn":"Twin-Bulb Alchemy Reagent Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.2031},"max":{"x":0.2031,"y":0.8438,"z":0.2031}},"materialKeys":["glass","brass","endgrain"],"defaultRecipe":"distilled_spring_water"},
  {"idx":22,"id":"com_vsl_wicker_wrapped_canteen","name":"柳编护套扁酒瓶","nameEn":"Wicker-Wrapped Glass Hip Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2656,"y":0,"z":-0.1719},"max":{"x":0.2656,"y":0.7188,"z":0.1719}},"materialKeys":["thatch","glass","fabric","endgrain"],"defaultRecipe":"well_water"},
  {"idx":23,"id":"com_vsl_wide_mouth_salve_jar","name":"宽口药膏玻璃罐","nameEn":"Wide-Mouth Glass Salve Jar","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"jar","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2187},"max":{"x":0.2188,"y":0.4375,"z":0.2188}},"materialKeys":["glass","timber","brass"],"defaultRecipe":"soothing_herb_salve"},
  {"idx":24,"id":"com_vsl_wooden_cork_bottle_crate","name":"六格空玻璃瓶木箱","nameEn":"Slatted Crate of Six Empty Bottles","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.4375},"max":{"x":0.5625,"y":0.6875,"z":0.4375}},"materialKeys":["iron","endgrain","timber","glass"],"defaultRecipe":"well_water"},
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
  const garmentMeta = mod?.garmentMeta ?? mod?.GARMENT_DESCRIPTOR ?? ent?.garmentMeta ?? mod?.presetMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? spec.gripMode) === 'two_hand';

  const rawLore = typeof ent?.lore === 'string' && ent.lore.trim().length > 0
    ? ent.lore.replace(/\s*·\s*/g, '、').replace(/\p{Extended_Pictographic}/gu, '').trim()
    : "__NAME__（__NAME_EN__），药房与旅途常见的空腔玻璃或素陶药瓶，默认空壳出厂并支持运行时物质注入。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  // Keep registry tags concise and semantic so full_catalog_registry.json stays comfortably under 2 MB.
  const tagSet = new Set(["common_everyday", category, subKind]);
  if (isEmptyVessel) tagSet.add('empty_vessel');
  if (spec.interiorPlacement?.mountType) tagSet.add(spec.interiorPlacement.mountType);
  if (spec.interiorPlacement?.roomCustomizerKind) tagSet.add('room_customizer');
  const tags = Object.freeze([...tagSet].filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(t)));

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
        functionalSlotType: 'decor',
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
    i18nKey: `pack.common_potion_bottles.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_potion_bottles.furnishings.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    subKind,
    everydayStarterTier: "common_everyday",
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
      weaponClass: weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
      attackClass: weaponMeta.attackClass ?? weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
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
      cageId: garmentMeta.cageId ?? 'teardown_v7_option3',
      allowedAgeCohorts: garmentMeta.allowedAgeCohorts ?? mod?.allowedAgeCohorts ?? mod?.ALLOWED_AGE_COHORTS,
      allowedSexes: garmentMeta.allowedSexes ?? mod?.allowedSexes ?? mod?.ALLOWED_SEXES,
      allowedRaces: Object.freeze(['human']),
      garmentMeta: Object.freeze({
        ...garmentMeta,
        allowedRaces: Object.freeze(['human']),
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
    ...(spec.interiorPlacement ? { interiorPlacement: Object.freeze({ ...spec.interiorPlacement }) } : {}),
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
    ...(mod?.gripSockets ? { gripSockets: mod.gripSockets } : {}),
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
