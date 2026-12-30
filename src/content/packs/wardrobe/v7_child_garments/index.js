/**
 * @file src/content/packs/wardrobe/v7_child_garments/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_wardrobe_v7_child_garments, 24 assets, wave V7-PRESET-03).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './grm_univ_kid_apprentice_smock.js';
import * as _m1 from './grm_univ_kid_baker_helper_apron.js';
import * as _m2 from './grm_univ_kid_canvas_flat_cap.js';
import * as _m3 from './grm_univ_kid_canvas_school_bag.js';
import * as _m4 from './grm_univ_kid_checkered_pinafore.js';
import * as _m5 from './grm_univ_kid_cloth_sun_bonnet.js';
import * as _m6 from './grm_univ_kid_cloth_tie_shoes.js';
import * as _m7 from './grm_univ_kid_cotton_nightshirt.js';
import * as _m8 from './grm_univ_kid_embroidered_pinafore.js';
import * as _m9 from './grm_univ_kid_hooded_rain_cape.js';
import * as _m10 from './grm_univ_kid_lined_winter_booties.js';
import * as _m11 from './grm_univ_kid_linen_play_tunic.js';
import * as _m12 from './grm_univ_kid_mary_jane_flats.js';
import * as _m13 from './grm_univ_kid_patched_shorts.js';
import * as _m14 from './grm_univ_kid_patched_trousers.js';
import * as _m15 from './grm_univ_kid_pleated_skirt.js';
import * as _m16 from './grm_univ_kid_quilted_play_vest.js';
import * as _m17 from './grm_univ_kid_sailor_collar_top.js';
import * as _m18 from './grm_univ_kid_short_rain_boots.js';
import * as _m19 from './grm_univ_kid_soft_knit_beanie.js';
import * as _m20 from './grm_univ_kid_striped_knit_shirt.js';
import * as _m21 from './grm_univ_kid_suspenders_shorts.js';
import * as _m22 from './grm_univ_kid_wool_winter_cape.js';
import * as _m23 from './grm_univ_kid_woven_summer_sandals.js';

export const PACK_ID = 'pack_wardrobe_v7_child_garments';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase"]);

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
  {"idx":0,"id":"grm_univ_kid_apprentice_smock","name":"童装学徒粗布罩衫","nameEn":"Child Apprentice Work Smock","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1875},"max":{"x":0.3438,"y":0.5938,"z":0.1875}},"materialKeys":["fabric","fur"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":1,"id":"grm_univ_kid_baker_helper_apron","name":"童装帮厨小围裙","nameEn":"Child Kitchen Helper Apron","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1875},"max":{"x":0.2188,"y":0.5,"z":0.1875}},"materialKeys":["fabric"],"hostSlot":"outer","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":2,"id":"grm_univ_kid_canvas_flat_cap","name":"童装小报童鸭舌帽","nameEn":"Child Canvas Flat Cap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1562,"y":0,"z":-0.2187},"max":{"x":0.1563,"y":0.2813,"z":0.2188}},"materialKeys":["fabric","brass"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":3,"id":"grm_univ_kid_canvas_school_bag","name":"童装斜挎小布包","nameEn":"Child Canvas Satchel Bag","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1484,"y":0,"z":-0.0781},"max":{"x":0.1484,"y":0.4063,"z":0.0781}},"materialKeys":["fabric","fur","brass"],"hostSlot":"accessory","requiredBones":["pelvis","chest"]},
  {"idx":4,"id":"grm_univ_kid_checkered_pinafore","name":"童装格纹背带裙","nameEn":"Child Checkered Pinafore","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1562},"max":{"x":0.2188,"y":0.6875,"z":0.1563}},"materialKeys":["fabric"],"hostSlot":"outfit","requiredBones":["pelvis","spine","chest","thigh_l","thigh_r"]},
  {"idx":5,"id":"grm_univ_kid_cloth_sun_bonnet","name":"童装束带布遮阳帽","nameEn":"Child Cloth Sun Bonnet","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2031},"max":{"x":0.2188,"y":0.3438,"z":0.2031}},"materialKeys":["fabric","silk"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":6,"id":"grm_univ_kid_cloth_tie_shoes","name":"童装软布系带鞋","nameEn":"Child Cloth Tie Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1094},"max":{"x":0.1719,"y":0.1094,"z":0.1094}},"materialKeys":["fur","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":7,"id":"grm_univ_kid_cotton_nightshirt","name":"童装软棉居家衫","nameEn":"Child Soft Nightshirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3281,"y":0,"z":-0.1719},"max":{"x":0.3281,"y":0.6563,"z":0.1719}},"materialKeys":["fabric"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":8,"id":"grm_univ_kid_embroidered_pinafore","name":"童装刺绣围裙连衣裙","nameEn":"Child Embroidered Pinafore Dress","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.25,"y":0,"z":-0.1875},"max":{"x":0.25,"y":0.7188,"z":0.1875}},"materialKeys":["fabric","silk"],"hostSlot":"outfit","requiredBones":["pelvis","spine","chest","thigh_l","thigh_r"]},
  {"idx":9,"id":"grm_univ_kid_hooded_rain_cape","name":"童装兜帽防雨短披","nameEn":"Child Hooded Rain Cape","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2812,"y":0,"z":-0.1875},"max":{"x":0.2813,"y":0.7813,"z":0.1875}},"materialKeys":["fabric","fur"],"hostSlot":"cloak","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":10,"id":"grm_univ_kid_lined_winter_booties","name":"童装毛边暖冬靴","nameEn":"Child Fur-Trim Winter Booties","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1094},"max":{"x":0.2031,"y":0.1719,"z":0.1094}},"materialKeys":["fur","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":11,"id":"grm_univ_kid_linen_play_tunic","name":"童装麻布日常短袍","nameEn":"Child Linen Play Tunic","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1562},"max":{"x":0.3438,"y":0.5625,"z":0.1563}},"materialKeys":["fabric","timber"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":12,"id":"grm_univ_kid_mary_jane_flats","name":"童装圆头搭扣鞋","nameEn":"Child Buckled Strap Flats","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1016},"max":{"x":0.1875,"y":0.0781,"z":0.1016}},"materialKeys":["fur","brass"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":13,"id":"grm_univ_kid_patched_shorts","name":"童装补丁短裤","nameEn":"Child Patched Play Shorts","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1562},"max":{"x":0.1875,"y":0.4063,"z":0.1563}},"materialKeys":["fabric","fur"],"hostSlot":"legs","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":14,"id":"grm_univ_kid_patched_trousers","name":"童装耐磨补丁长裤","nameEn":"Child Patched Everyday Trousers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.1562},"max":{"x":0.2188,"y":0.625,"z":0.1563}},"materialKeys":["fabric"],"hostSlot":"legs","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":15,"id":"grm_univ_kid_pleated_skirt","name":"童装百褶素布裙","nameEn":"Child Pleated Cloth Skirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2656,"y":0,"z":-0.2656},"max":{"x":0.2656,"y":0.4063,"z":0.2656}},"materialKeys":["fabric"],"hostSlot":"legs","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":16,"id":"grm_univ_kid_quilted_play_vest","name":"童装夹棉小马甲","nameEn":"Child Quilted Wool Vest","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1719},"max":{"x":0.2031,"y":0.4688,"z":0.1719}},"materialKeys":["fabric","timber"],"hostSlot":"outer","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":17,"id":"grm_univ_kid_sailor_collar_top","name":"童装方领短上衣","nameEn":"Child Harbor Collar Tunic","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2969,"y":0,"z":-0.1562},"max":{"x":0.2969,"y":0.4688,"z":0.1563}},"materialKeys":["fabric","silk"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":18,"id":"grm_univ_kid_short_rain_boots","name":"童装齐踝小短靴","nameEn":"Child Short Ankle Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1094},"max":{"x":0.1875,"y":0.2031,"z":0.1094}},"materialKeys":["fur","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
  {"idx":19,"id":"grm_univ_kid_soft_knit_beanie","name":"童装绒球针织帽","nameEn":"Child Pom Knit Cap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1562,"y":0,"z":-0.1562},"max":{"x":0.1563,"y":0.375,"z":0.1563}},"materialKeys":["fabric","fur"],"hostSlot":"headwear","requiredBones":["head"]},
  {"idx":20,"id":"grm_univ_kid_striped_knit_shirt","name":"童装条纹针织衫","nameEn":"Child Striped Knit Shirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.125},"max":{"x":0.3438,"y":0.5313,"z":0.125}},"materialKeys":["fabric"],"hostSlot":"torso","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":21,"id":"grm_univ_kid_suspenders_shorts","name":"童装背带短裤","nameEn":"Child Button Suspender Shorts","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1562},"max":{"x":0.1875,"y":0.6563,"z":0.1563}},"materialKeys":["fabric","brass"],"hostSlot":"legs","requiredBones":["pelvis","spine","thigh_l","thigh_r"]},
  {"idx":22,"id":"grm_univ_kid_wool_winter_cape","name":"童装暖绒小斗篷","nameEn":"Child Warm Wool Capelet","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.03125,"bounds":{"min":{"x":-0.2812,"y":0,"z":-0.1875},"max":{"x":0.2813,"y":0.5313,"z":0.1875}},"materialKeys":["fur","fabric"],"hostSlot":"cloak","requiredBones":["chest","spine","shoulder_l","shoulder_r"]},
  {"idx":23,"id":"grm_univ_kid_woven_summer_sandals","name":"童装轻便编绳凉鞋","nameEn":"Child Woven Cord Sandals","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"garment","vs":0.015625,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1094},"max":{"x":0.1719,"y":0.0781,"z":0.1094}},"materialKeys":["timber","fabric"],"hostSlot":"footwear","requiredBones":["foot_l","foot_r","toe_l","toe_r"]},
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
    : "__NAME__（__NAME_EN__），城镇学童与孩童日常穿着的棉麻服饰与鞋帽。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.v7_child_garments.wardrobe.${id}.name`,
    i18nLoreKey: `pack.v7_child_garments.wardrobe.${id}.lore`,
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
