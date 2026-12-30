/**
 * @file src/content/packs/wardrobe/v7_elder_garments/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_wardrobe_v7_elder_garments, 24 assets, wave V7-PRESET-04).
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
import * as _m0 from './grm_univ_elder_artisan_wool_coat.js';
import * as _m1 from './grm_univ_elder_buttoned_cardigan.js';
import * as _m2 from './grm_univ_elder_embroidered_house_robe.js';
import * as _m3 from './grm_univ_elder_felt_scholar_beret.js';
import * as _m4 from './grm_univ_elder_folded_linen_kerchief.js';
import * as _m5 from './grm_univ_elder_fringed_hearth_shawl.js';
import * as _m6 from './grm_univ_elder_fur_lined_slippers.js';
import * as _m7 from './grm_univ_elder_high_neck_tunic.js';
import * as _m8 from './grm_univ_elder_knit_wrist_warmers.js';
import * as _m9 from './grm_univ_elder_knitted_watch_cap.js';
import * as _m10 from './grm_univ_elder_layered_linen_robe.js';
import * as _m11 from './grm_univ_elder_long_scholar_coat.js';
import * as _m12 from './grm_univ_elder_loose_flannel_trousers.js';
import * as _m13 from './grm_univ_elder_matron_apron_dress.js';
import * as _m14 from './grm_univ_elder_pleated_wool_waistcoat.js';
import * as _m15 from './grm_univ_elder_quilted_winter_hood.js';
import * as _m16 from './grm_univ_elder_quilted_wool_shawl.js';
import * as _m17 from './grm_univ_elder_sage_travel_cloak.js';
import * as _m18 from './grm_univ_elder_soft_ankle_boots.js';
import * as _m19 from './grm_univ_elder_wide_support_shoes.js';
import * as _m20 from './grm_univ_elder_woven_lap_scarf.js';
import * as _m21 from './prop_univ_elder_carved_walking_cane.js';
import * as _m22 from './prop_univ_elder_halfmoon_readers.js';
import * as _m23 from './prop_univ_elder_round_spectacles.js';

export const PACK_ID = 'pack_wardrobe_v7_elder_garments';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'wardrobe';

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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"grm_univ_elder_artisan_wool_coat","name":"长者厚呢匠人长外套","nameEn":"Elder Craftsman Heavy Wool Coat","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4531,"y":0,"z":-0.2344},"max":{"x":0.4531,"y":0.9688,"z":0.2344}},"materialKeys":["fabric","fur","brass"],"hostSlot":"outer","requiredBones":["chest","spine","pelvis","shoulder_l","shoulder_r","upper_arm_l","upper_arm_r"]},
  {"idx":1,"id":"grm_univ_elder_buttoned_cardigan","name":"长者排扣针织开衫","nameEn":"Elder Buttoned Wool Cardigan","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4531,"y":0,"z":-0.2187},"max":{"x":0.4531,"y":0.6875,"z":0.2188}},"materialKeys":["fabric","timber"],"hostSlot":"outer","requiredBones":["chest","spine","pelvis","shoulder_l","shoulder_r","upper_arm_l","upper_arm_r"]},
  {"idx":2,"id":"grm_univ_elder_embroidered_house_robe","name":"长者暖绣居家袍","nameEn":"Elder Embroidered House Robe","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4531,"y":0,"z":-0.25},"max":{"x":0.4531,"y":1.2813,"z":0.25}},"materialKeys":["fur","fabric","silk"],"hostSlot":"outfit","requiredBones":["chest","spine","pelvis","shoulder_l","shoulder_r","upper_arm_l","upper_arm_r","thigh_l","thigh_r"]},
  {"idx":3,"id":"grm_univ_elder_felt_scholar_beret","name":"长者呢毡学者贝雷帽","nameEn":"Elder Felt Scholar Cap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.2031},"max":{"x":0.2031,"y":0.25,"z":0.2031}},"materialKeys":["silk","fabric"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":4,"id":"grm_univ_elder_folded_linen_kerchief","name":"长者素雅头巾","nameEn":"Elder Folded Linen Kerchief","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.2031},"max":{"x":0.1875,"y":0.4688,"z":0.2031}},"materialKeys":["silk","fabric"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":5,"id":"grm_univ_elder_fringed_hearth_shawl","name":"长者流苏暖绒披肩","nameEn":"Elder Fringed Hearth Shawl","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3906,"y":0,"z":-0.2812},"max":{"x":0.3906,"y":0.5938,"z":0.2813}},"materialKeys":["fabric"],"hostSlot":"outer","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":6,"id":"grm_univ_elder_fur_lined_slippers","name":"长者绒衬保暖便鞋","nameEn":"Elder Fur-Lined Indoor Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.125},"max":{"x":0.2031,"y":0.0938,"z":0.125}},"materialKeys":["fabric","fur"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":7,"id":"grm_univ_elder_high_neck_tunic","name":"长者护颈棉麻衫","nameEn":"Elder High-Neck Linen Tunic","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.2031},"max":{"x":0.4375,"y":0.7813,"z":0.2031}},"materialKeys":["fabric"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":8,"id":"grm_univ_elder_knit_wrist_warmers","name":"长者露指保暖护腕","nameEn":"Elder Knit Wrist Warmers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.0547},"max":{"x":0.1719,"y":0.2188,"z":0.0547}},"materialKeys":["fabric"],"hostSlot":"accessory","requiredBones":["wrist_l","wrist_r","hand_l","hand_r"]},
  {"idx":9,"id":"grm_univ_elder_knitted_watch_cap","name":"长者厚织保暖绒帽","nameEn":"Elder Thick Knit Cap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1875},"max":{"x":0.1875,"y":0.3125,"z":0.1875}},"materialKeys":["fabric"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":10,"id":"grm_univ_elder_layered_linen_robe","name":"长者叠领亚麻长袍","nameEn":"Elder Layered Linen Robe","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4844,"y":0,"z":-0.25},"max":{"x":0.4844,"y":1.2813,"z":0.25}},"materialKeys":["silk","fabric"],"hostSlot":"outfit","requiredBones":["chest","spine","pelvis","shoulder_l","shoulder_r","upper_arm_l","upper_arm_r","thigh_l","thigh_r"]},
  {"idx":11,"id":"grm_univ_elder_long_scholar_coat","name":"长者垂膝学者大衣","nameEn":"Elder Long Scholar Coat","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4531,"y":0,"z":-0.2187},"max":{"x":0.4531,"y":1.0313,"z":0.2188}},"materialKeys":["fabric","silk","brass"],"hostSlot":"outer","requiredBones":["chest","spine","pelvis","shoulder_l","shoulder_r","upper_arm_l","upper_arm_r"]},
  {"idx":12,"id":"grm_univ_elder_loose_flannel_trousers","name":"长者宽松暖绒长裤","nameEn":"Elder Relaxed Flannel Trousers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.25,"y":0,"z":-0.1562},"max":{"x":0.25,"y":0.9063,"z":0.1563}},"materialKeys":["fabric"],"hostSlot":"legs","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":13,"id":"grm_univ_elder_matron_apron_dress","name":"祖母素纹围裙长裙","nameEn":"Elder Matron Apron Gown","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.2812},"max":{"x":0.4375,"y":1.2188,"z":0.2813}},"materialKeys":["fabric"],"hostSlot":"outfit","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":14,"id":"grm_univ_elder_pleated_wool_waistcoat","name":"长者暖呢长马甲","nameEn":"Elder Tailored Wool Waistcoat","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2656,"y":0,"z":-0.2187},"max":{"x":0.2656,"y":0.6563,"z":0.2188}},"materialKeys":["fabric","brass"],"hostSlot":"outer","requiredBones":["chest","spine","pelvis"]},
  {"idx":15,"id":"grm_univ_elder_quilted_winter_hood","name":"长者棉衬防风头兜","nameEn":"Elder Quilted Winter Hood","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2187},"max":{"x":0.2188,"y":0.5313,"z":0.2188}},"materialKeys":["fur","fabric"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":16,"id":"grm_univ_elder_quilted_wool_shawl","name":"长者夹棉羊毛披肩","nameEn":"Elder Quilted Wool Shawl","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.2656},"max":{"x":0.3125,"y":0.5938,"z":0.2656}},"materialKeys":["fur","fabric","brass"],"hostSlot":"outer","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":17,"id":"grm_univ_elder_sage_travel_cloak","name":"贤者厚织长斗篷","nameEn":"Elder Sage Heavy Cloak","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.2812},"max":{"x":0.4063,"y":1.5,"z":0.2813}},"materialKeys":["fabric","fur","brass"],"hostSlot":"cloak","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":18,"id":"grm_univ_elder_soft_ankle_boots","name":"长者低跟护踝软靴","nameEn":"Elder Low-Heel Support Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1328},"max":{"x":0.2188,"y":0.2031,"z":0.1328}},"materialKeys":["fur","brass","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":19,"id":"grm_univ_elder_wide_support_shoes","name":"长者稳底宽楦皮鞋","nameEn":"Elder Wide-Sole Walking Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1328},"max":{"x":0.2031,"y":0.125,"z":0.1328}},"materialKeys":["fur","iron","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":20,"id":"grm_univ_elder_woven_lap_scarf","name":"长者加厚长围巾","nameEn":"Elder Thick Woven Scarf","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.125},"max":{"x":0.125,"y":0.4219,"z":0.125}},"materialKeys":["fabric"],"hostSlot":"accessory","requiredBones":["neck","chest","spine"]},
  {"idx":21,"id":"prop_univ_elder_carved_walking_cane","name":"长者雕木曲柄手杖","nameEn":"Elder Carved Walking Cane","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.015625,"bounds":{"min":{"x":-0.0234,"y":0,"z":-0.1172},"max":{"x":0.0234,"y":0.8906,"z":0.1172}},"materialKeys":["iron","timber","brass"],"hostSlot":"accessory"},
  {"idx":22,"id":"prop_univ_elder_halfmoon_readers","name":"长者半框老花镜","nameEn":"Elder Half-Moon Reading Glasses","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1328},"max":{"x":0.1875,"y":0.1094,"z":0.1328}},"materialKeys":["brass","glass"],"hostSlot":"accessory"},
  {"idx":23,"id":"prop_univ_elder_round_spectacles","name":"长者圆框黄铜眼镜","nameEn":"Elder Round Brass Spectacles","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1328},"max":{"x":0.1875,"y":0.1719,"z":0.1328}},"materialKeys":["brass","glass"],"hostSlot":"accessory"},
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
    : "__NAME__（__NAME_EN__），城镇长者与中老年居民日常穿着的厚实毛呢、披肩与配饰。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  // Keep registry tags concise and semantic so full_catalog_registry.json stays comfortably under 2 MB.
  const tagSet = new Set(["v7_town_preset", category, subKind]);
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
    i18nKey: `pack.v7_elder_garments.wardrobe.${id}.name`,
    i18nLoreKey: `pack.v7_elder_garments.wardrobe.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    subKind,
    everydayStarterTier: "v7_town_preset",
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
