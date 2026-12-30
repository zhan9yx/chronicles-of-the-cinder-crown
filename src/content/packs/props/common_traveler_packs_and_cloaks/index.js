/**
 * @file src/content/packs/props/common_traveler_packs_and_cloaks/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_traveler_packs_and_cloaks, 25 assets, wave COMMON-14).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './com_bag_burlap_seed_pouch_belt.js';
import * as _m1 from './com_bag_canvas_rucksack.js';
import * as _m2 from './com_bag_child_linen_knapsack.js';
import * as _m3 from './com_bag_herb_wicker_creel.js';
import * as _m4 from './com_bag_leather_frame_pack.js';
import * as _m5 from './com_bag_oilcloth_courier_satchel.js';
import * as _m6 from './com_bag_peddler_box_pack.js';
import * as _m7 from './com_bag_rolled_blanket_sling.js';
import * as _m8 from './com_bag_tattered_messenger_bag.js';
import * as _m9 from './com_blt_hemp_rope_belt.js';
import * as _m10 from './com_blt_patched_utility_belt.js';
import * as _m11 from './com_clk_burlap_rain_shawl.js';
import * as _m12 from './com_clk_child_patchwork_capelet.js';
import * as _m13 from './com_clk_elder_knitted_shawl.js';
import * as _m14 from './com_clk_forest_moss_cape.js';
import * as _m15 from './com_clk_frayed_wool_cloak.js';
import * as _m16 from './com_clk_patched_linen_cape.js';
import * as _m17 from './com_clk_road_scarf_muffler.js';
import * as _m18 from './com_clk_shepherd_mud_poncho.js';
import * as _m19 from './com_clk_weathered_hide_drape.js';
import * as _m20 from './com_hat_straw_sun_brim.js';
import * as _m21 from './com_hat_wool_travel_hood.js';
import * as _m22 from './com_prp_battered_brass_compass.js';
import * as _m23 from './com_prp_bedroll_pack_ground.js';
import * as _m24 from './com_prp_walking_staff_crook.js';

export const PACK_ID = 'pack_props_common_traveler_packs_and_cloaks';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase","PlaceableInteriorFurnishingBase"]);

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
  {"idx":0,"id":"com_bag_burlap_seed_pouch_belt","name":"双联粗麻腰袋","nameEn":"Twin Burlap Forager Belt Pouches","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.2812},"max":{"x":0.5313,"y":0.375,"z":0.2813}},"materialKeys":["fabric","fur","thatch","iron"],"hostSlot":"waist_ornament","requiredBones":["pelvis","spine"]},
  {"idx":1,"id":"com_bag_canvas_rucksack","name":"旧帆布旅行背包","nameEn":"Weathered Canvas Traveler Rucksack","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"cloak_backpiece","vs":0.0625,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.3437},"max":{"x":0.3125,"y":0.75,"z":0.3438}},"materialKeys":["fabric","fur","brass"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":2,"id":"com_bag_child_linen_knapsack","name":"小号补丁儿童麻布袋","nameEn":"Small Patched Child Linen Knapsack","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"cloak_backpiece","vs":0.0625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.2812},"max":{"x":0.1875,"y":0.5,"z":0.2813}},"materialKeys":["fabric","thatch","timber"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":3,"id":"com_bag_herb_wicker_creel","name":"柳编采药背篓","nameEn":"Wicker Herb-Gatherer Back Creel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"cloak_backpiece","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.3437},"max":{"x":0.375,"y":0.75,"z":0.3438}},"materialKeys":["thatch","timber","fabric"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":4,"id":"com_bag_leather_frame_pack","name":"木架皮卷背囊","nameEn":"Timber-Frame Leather Roll Pack","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"cloak_backpiece","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.3125},"max":{"x":0.375,"y":0.9375,"z":0.3125}},"materialKeys":["timber","fur","thatch","iron","fabric"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":5,"id":"com_bag_oilcloth_courier_satchel","name":"油布缝线信使挎包","nameEn":"Stitched Oilcloth Courier Satchel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"waist_ornament","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1875},"max":{"x":0.3438,"y":0.875,"z":0.1875}},"materialKeys":["glaze","fur","brass","fabric"],"hostSlot":"waist_ornament","requiredBones":["pelvis","spine"]},
  {"idx":6,"id":"com_bag_peddler_box_pack","name":"背带松木货郎箱","nameEn":"Strapped Pine Peddler Sample Box","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.4062},"max":{"x":0.375,"y":1.125,"z":0.4063}},"materialKeys":["endgrain","timber","brass","fur"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":7,"id":"com_bag_rolled_blanket_sling","name":"斜挎粗毛毯卷","nameEn":"Twine-Tied Wool Blanket Sling","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.3125},"max":{"x":0.4063,"y":0.9375,"z":0.3125}},"materialKeys":["fur","fabric","iron","thatch"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":8,"id":"com_bag_tattered_messenger_bag","name":"搭扣旧帆布斜包","nameEn":"Buckled Canvas Messenger Bag","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.25},"max":{"x":0.4688,"y":0.875,"z":0.25}},"materialKeys":["fabric","fur","thatch","brass"],"hostSlot":"waist_ornament","requiredBones":["pelvis","spine"]},
  {"idx":9,"id":"com_blt_hemp_rope_belt","name":"打结粗麻绳腰带","nameEn":"Knotted Coarse Hemp Rope Belt","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.3437},"max":{"x":0.4688,"y":0.625,"z":0.3438}},"materialKeys":["thatch","iron"],"hostSlot":"waist_ornament","requiredBones":["pelvis","spine"]},
  {"idx":10,"id":"com_blt_patched_utility_belt","name":"补丁皮质工具腰带","nameEn":"Patched Leather Tool-Loop Belt","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.3437},"max":{"x":0.5313,"y":0.5,"z":0.3438}},"materialKeys":["fur","iron","brass"],"hostSlot":"waist_ornament","requiredBones":["pelvis","spine"]},
  {"idx":11,"id":"com_clk_burlap_rain_shawl","name":"兜帽蜡麻防雨披肩","nameEn":"Hooded Waxed-Burlap Rain Shawl","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.3437},"max":{"x":0.5625,"y":1.1875,"z":0.3438}},"materialKeys":["glaze","thatch","brass"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":12,"id":"com_clk_child_patchwork_capelet","name":"儿童补丁羊毛小斗篷","nameEn":"Child Patched Wool Capelet","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.25},"max":{"x":0.4063,"y":0.5625,"z":0.25}},"materialKeys":["fabric","thatch","timber"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":13,"id":"com_clk_elder_knitted_shawl","name":"长者流苏针织披肩","nameEn":"Elder Fringed Knitted Shoulder Shawl","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.3125},"max":{"x":0.5313,"y":0.8125,"z":0.3125}},"materialKeys":["thatch","fabric","brass"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":14,"id":"com_clk_forest_moss_cape","name":"缝线松绿连帽披肩","nameEn":"Stitched Pine-Green Hooded Mantle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.4062},"max":{"x":0.5,"y":1.375,"z":0.4063}},"materialKeys":["fabric","brass","fur"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":15,"id":"com_clk_frayed_wool_cloak","name":"磨边灰毛旅人披风","nameEn":"Frayed Grey Wool Shoulder Cloak","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.3125},"max":{"x":0.5,"y":1.3125,"z":0.3125}},"materialKeys":["fabric","iron","fur"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":16,"id":"com_clk_patched_linen_cape","name":"补丁本白亚麻短斗篷","nameEn":"Patched Undyed Linen Travel Cape","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.2812},"max":{"x":0.4688,"y":0.9375,"z":0.2813}},"materialKeys":["fabric","thatch","timber"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":17,"id":"com_clk_road_scarf_muffler","name":"粗织手纺旅途围巾","nameEn":"Coarse Homespun Road Muffler Scarf","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.4062},"max":{"x":0.375,"y":1,"z":0.4063}},"materialKeys":["fabric","timber"],"hostSlot":"face_accessory","requiredBones":["neck","head","chest"]},
  {"idx":18,"id":"com_clk_shepherd_mud_poncho","name":"沾泥厚呢牧羊披毡","nameEn":"Mud-Hemmed Heavy Shepherd Poncho","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.4687},"max":{"x":0.6563,"y":1,"z":0.4688}},"materialKeys":["soil","fabric","thatch"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":19,"id":"com_clk_weathered_hide_drape","name":"熟皮边民肩披","nameEn":"Tanned Hide Frontier Shoulder Drape","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.375},"max":{"x":0.5,"y":1.125,"z":0.375}},"materialKeys":["fur","thatch","iron"],"hostSlot":"cloak_backpiece","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":20,"id":"com_hat_straw_sun_brim","name":"编织宽檐草帽","nameEn":"Woven Wide-Brim Straw Work Hat","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.5},"max":{"x":0.5,"y":0.5,"z":0.5}},"materialKeys":["thatch","fabric"],"hostSlot":"headwear_hat","requiredBones":["head"]},
  {"idx":21,"id":"com_hat_wool_travel_hood","name":"亚麻里衬褐呢兜帽","nameEn":"Linen-Lined Brown Wool Cowl Hood","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.4062},"max":{"x":0.375,"y":0.875,"z":0.4063}},"materialKeys":["fabric","brass"],"hostSlot":"headwear_hat","requiredBones":["head"]},
  {"idx":22,"id":"com_prp_battered_brass_compass","name":"磕痕黄铜袖珍罗盘","nameEn":"Battered Pocket Brass Compass","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.25},"max":{"x":0.1875,"y":0.4688,"z":0.25}},"materialKeys":["brass","plaster","iron","glass"]},
  {"idx":23,"id":"com_prp_bedroll_pack_ground","name":"地面倚靠行囊铺盖","nameEn":"Resting Traveler Pack & Bedroll","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.375},"max":{"x":0.5,"y":0.75,"z":0.375}},"materialKeys":["fur","fabric","thatch","metal"]},
  {"idx":24,"id":"com_prp_walking_staff_crook","name":"旧梣木弯曲手杖","nameEn":"Worn Ash-Wood Walking Staff","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"weapon_tool","vs":0.03125,"bounds":{"min":{"x":-0.1562,"y":0,"z":-0.0625},"max":{"x":0.1563,"y":1.4688,"z":0.0625}},"materialKeys":["iron","timber","thatch","fur","endgrain"]},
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
    : "__NAME__（__NAME_EN__），行商与旅人随身携带的耐磨行囊、披风、腰袋与远行装备。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    return new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore: rawLore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'F',
      appraisalDifficultyDc: 6,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: rawLore,
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        suspiciousAuraHintZh: '寻常素制日用器物，无附魔灵光',
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: rawLore,
        alignmentAspect: 'neutral',
        trueRarity: 'common',
        trueStats: {
          equipmentSlot: garmentMeta?.hostSlot ?? (isTwoHand ? 'two_hand' : 'main_hand'),
          handedness: isTwoHand ? 'two_hand' : 'one_hand',
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        passivePowers: [],
        otherworldInscriptionZh: '城镇集市与行旅营地常见素款',
      },
    });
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
    i18nKey: `pack.common_traveler_packs.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_traveler_packs.furnishings.${id}.lore`,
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
