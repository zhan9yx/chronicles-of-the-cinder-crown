/**
 * @file src/content/packs/wardrobe/common_everyday_garments/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_wardrobe_common_everyday_garments, 30 assets, wave COMMON-06).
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
import * as _m0 from './grm_univ_brown_leather_apron.js';
import * as _m1 from './grm_univ_burlap_novice_shirt.js';
import * as _m2 from './grm_univ_canvas_shoulder_satchel.js';
import * as _m3 from './grm_univ_cloth_hand_wraps.js';
import * as _m4 from './grm_univ_coarse_burlap_trousers.js';
import * as _m5 from './grm_univ_coarse_linen_tunic.js';
import * as _m6 from './grm_univ_common_petticoat_skirt.js';
import * as _m7 from './grm_univ_conical_reed_hat.js';
import * as _m8 from './grm_univ_faded_canvas_apron.js';
import * as _m9 from './grm_univ_faded_ochre_tunic.js';
import * as _m10 from './grm_univ_hemp_rope_belt.js';
import * as _m11 from './grm_univ_homespun_wool_cloak.js';
import * as _m12 from './grm_univ_leather_belt_pouch.js';
import * as _m13 from './grm_univ_linen_dust_neckerchief.js';
import * as _m14 from './grm_univ_linen_work_headscarf.js';
import * as _m15 from './grm_univ_patched_drawstring_pants.js';
import * as _m16 from './grm_univ_patched_wool_hose.js';
import * as _m17 from './grm_univ_plain_knit_cap.js';
import * as _m18 from './grm_univ_plain_knit_scarf.js';
import * as _m19 from './grm_univ_plain_padded_vest.js';
import * as _m20 from './grm_univ_plain_wool_smock.js';
import * as _m21 from './grm_univ_quilted_canvas_jerkin.js';
import * as _m22 from './grm_univ_rag_patched_shirt.js';
import * as _m23 from './grm_univ_rain_oilcloth_cape.js';
import * as _m24 from './grm_univ_rolled_hem_breeches.js';
import * as _m25 from './grm_univ_rough_burlap_mantle.js';
import * as _m26 from './grm_univ_simple_felt_hood.js';
import * as _m27 from './grm_univ_sleeveless_linen_shirt.js';
import * as _m28 from './grm_univ_worn_canvas_mitts.js';
import * as _m29 from './grm_univ_woven_straw_sun_hat.js';

export const PACK_ID = 'pack_wardrobe_common_everyday_garments';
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
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
  _m29,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"grm_univ_brown_leather_apron","name":"旧皮工匠长围裙","nameEn":"Plain Leather Craft Apron","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1172},"max":{"x":0.1797,"y":0.875,"z":0.1172}},"materialKeys":["fur","iron"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":3,"requiredBones":["chest","spine"]},
  {"idx":1,"id":"grm_univ_burlap_novice_shirt","name":"粗麻布初学衬衣","nameEn":"Burlap Novice Shirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2813,"y":0,"z":-0.1016},"max":{"x":0.2813,"y":0.5625,"z":0.1016}},"materialKeys":["fabric","thatch"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":2,"id":"grm_univ_canvas_shoulder_satchel","name":"斜挎旧帆布邮包","nameEn":"Canvas Crossbody Satchel","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"back_accessory","vs":0.015625,"bounds":{"min":{"x":-0.1953,"y":0,"z":-0.2109},"max":{"x":0.1953,"y":0.5469,"z":0.2109}},"materialKeys":["fabric","fur","iron"],"hostSlot":"cloak_backpiece","mountSlot":"back_accessory","layer":3,"requiredBones":["chest","spine"]},
  {"idx":3,"id":"grm_univ_cloth_hand_wraps","name":"粗棉绑手护布","nameEn":"Cloth Hand Wraps","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"gloves","vs":0.015625,"bounds":{"min":{"x":-0.1953,"y":0,"z":-0.0469},"max":{"x":0.1953,"y":0.2344,"z":0.0469}},"materialKeys":["fabric"],"hostSlot":"gloves","mountSlot":"glove.L","layer":2,"requiredBones":["chest","spine"]},
  {"idx":4,"id":"grm_univ_coarse_burlap_trousers","name":"麻布宽腿干活裤","nameEn":"Coarse Burlap Work Trousers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lower","vs":0.015625,"bounds":{"min":{"x":-0.2188,"y":0,"z":-0.1172},"max":{"x":0.2188,"y":0.7969,"z":0.1172}},"materialKeys":["fabric","thatch"],"hostSlot":"lower_outfit","mountSlot":"outer_bottom","layer":2,"requiredBones":["pelvis","thigh.L","thigh.R"]},
  {"idx":5,"id":"grm_univ_coarse_linen_tunic","name":"原色粗亚麻短衣","nameEn":"Coarse Linen Tunic","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2734,"y":0,"z":-0.1172},"max":{"x":0.2734,"y":0.625,"z":0.1172}},"materialKeys":["fabric","fur"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":6,"id":"grm_univ_common_petticoat_skirt","name":"粗麻百褶长裙","nameEn":"Coarse Linen Peasant Skirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lower_split","vs":0.015625,"bounds":{"min":{"x":-0.2266,"y":0,"z":-0.1953},"max":{"x":0.2266,"y":0.7656,"z":0.1953}},"materialKeys":["fabric","soil"],"hostSlot":"lower_outfit","mountSlot":"skirt","layer":2,"requiredBones":["pelvis","thigh.L","thigh.R"]},
  {"idx":7,"id":"grm_univ_conical_reed_hat","name":"尖顶防雨芦苇笠","nameEn":"Conical Reed Rain Hat","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"headwear","vs":0.0125,"bounds":{"min":{"x":-0.2313,"y":0,"z":-0.2313},"max":{"x":0.2313,"y":0.2,"z":0.2313}},"materialKeys":["timber"],"hostSlot":"headwear_hat","mountSlot":"hat","layer":2,"requiredBones":["head"]},
  {"idx":8,"id":"grm_univ_faded_canvas_apron","name":"褪色粗帆布围裙","nameEn":"Faded Canvas Apron","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1172},"max":{"x":0.1797,"y":0.8438,"z":0.1172}},"materialKeys":["fabric","soil"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":3,"requiredBones":["chest","spine"]},
  {"idx":9,"id":"grm_univ_faded_ochre_tunic","name":"褪色赭黄麻布衫","nameEn":"Faded Ochre Linen Tunic","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2266,"y":0,"z":-0.1016},"max":{"x":0.2266,"y":0.5938,"z":0.1016}},"materialKeys":["fabric"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":10,"id":"grm_univ_hemp_rope_belt","name":"粗编麻绳束腰带","nameEn":"Hemp Rope Waist Belt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"belt_accessory","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.1875,"z":0.125}},"materialKeys":["timber"],"hostSlot":"waist_ornament","mountSlot":"belt","layer":3,"requiredBones":["pelvis"]},
  {"idx":11,"id":"grm_univ_homespun_wool_cloak","name":"手织灰毛粗斗篷","nameEn":"Homespun Wool Cloak","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cape","vs":0.015625,"bounds":{"min":{"x":-0.2656,"y":0,"z":-0.1641},"max":{"x":0.2656,"y":0.9844,"z":0.1641}},"materialKeys":["fabric","iron"],"hostSlot":"cloak_backpiece","mountSlot":"cape","layer":4,"requiredBones":["chest","spine"]},
  {"idx":12,"id":"grm_univ_leather_belt_pouch","name":"素皮腰带配钱袋","nameEn":"Simple Leather Belt & Pouch","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"belt_accessory","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.125},"max":{"x":0.2109,"y":0.1406,"z":0.125}},"materialKeys":["timber"],"hostSlot":"waist_ornament","mountSlot":"belt","layer":3,"requiredBones":["pelvis"]},
  {"idx":13,"id":"grm_univ_linen_dust_neckerchief","name":"粗麻防汗三角巾","nameEn":"Linen Dust Neckerchief","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_accessory","vs":0.0125,"bounds":{"min":{"x":-0.1063,"y":0,"z":-0.1313},"max":{"x":0.1062,"y":0.225,"z":0.1313}},"materialKeys":["fabric"],"hostSlot":"face_accessory","mountSlot":"mask","layer":2,"requiredBones":["chest","spine"]},
  {"idx":14,"id":"grm_univ_linen_work_headscarf","name":"亚麻绑头防尘巾","nameEn":"Linen Work Headscarf","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"headwear","vs":0.0125,"bounds":{"min":{"x":-0.1187,"y":0,"z":-0.1438},"max":{"x":0.1188,"y":0.1875,"z":0.1437}},"materialKeys":["timber"],"hostSlot":"headwear_hat","mountSlot":"hat","layer":2,"requiredBones":["head"]},
  {"idx":15,"id":"grm_univ_patched_drawstring_pants","name":"补丁抽绳粗布裤","nameEn":"Patched Drawstring Trousers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lower","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1172},"max":{"x":0.1875,"y":0.7969,"z":0.1172}},"materialKeys":["fabric","soil"],"hostSlot":"lower_outfit","mountSlot":"outer_bottom","layer":2,"requiredBones":["pelvis","thigh.L","thigh.R"]},
  {"idx":16,"id":"grm_univ_patched_wool_hose","name":"素织厚羊毛长裤","nameEn":"Plain Wool Work Trousers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lower","vs":0.015625,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1016},"max":{"x":0.1719,"y":0.7969,"z":0.1016}},"materialKeys":["fabric","fur"],"hostSlot":"lower_outfit","mountSlot":"outer_bottom","layer":2,"requiredBones":["pelvis","thigh.L","thigh.R"]},
  {"idx":17,"id":"grm_univ_plain_knit_cap","name":"素针灰毛圆帽","nameEn":"Plain Knit Wool Cap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"headwear","vs":0.0125,"bounds":{"min":{"x":-0.1187,"y":0,"z":-0.1313},"max":{"x":0.1188,"y":0.175,"z":0.1313}},"materialKeys":["timber"],"hostSlot":"headwear_hat","mountSlot":"hat","layer":2,"requiredBones":["head"]},
  {"idx":18,"id":"grm_univ_plain_knit_scarf","name":"素色手织长围巾","nameEn":"Plain Knit Wool Scarf","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_accessory","vs":0.0125,"bounds":{"min":{"x":-0.1188,"y":0,"z":-0.1375},"max":{"x":0.1187,"y":0.3375,"z":0.1375}},"materialKeys":["fabric"],"hostSlot":"face_accessory","mountSlot":"mask","layer":2,"requiredBones":["chest","spine"]},
  {"idx":19,"id":"grm_univ_plain_padded_vest","name":"朴素缝棉布背心","nameEn":"Plain Padded Cloth Vest","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.1406},"max":{"x":0.1641,"y":0.5313,"z":0.1406}},"materialKeys":["fabric"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":3,"requiredBones":["chest","spine"]},
  {"idx":20,"id":"grm_univ_plain_wool_smock","name":"素色粗毛长罩衫","nameEn":"Plain Homespun Smock","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2891,"y":0,"z":-0.1172},"max":{"x":0.2891,"y":0.7188,"z":0.1172}},"materialKeys":["fabric","fur"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":21,"id":"grm_univ_quilted_canvas_jerkin","name":"帆布绗缝短马甲","nameEn":"Quilted Canvas Jerkin","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2188,"y":0,"z":-0.1484},"max":{"x":0.2188,"y":0.5625,"z":0.1484}},"materialKeys":["fabric","fur"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":3,"requiredBones":["chest","spine"]},
  {"idx":22,"id":"grm_univ_rag_patched_shirt","name":"补丁百纳粗布衫","nameEn":"Patched Rag Shirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2578,"y":0,"z":-0.1172},"max":{"x":0.2578,"y":0.5469,"z":0.1172}},"materialKeys":["fabric","soil"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":23,"id":"grm_univ_rain_oilcloth_cape","name":"油布防雨短披肩","nameEn":"Oilcloth Rain Shoulder Cape","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cape","vs":0.015625,"bounds":{"min":{"x":-0.2891,"y":0,"z":-0.1953},"max":{"x":0.2891,"y":0.5313,"z":0.1953}},"materialKeys":["fabric","glaze"],"hostSlot":"cloak_backpiece","mountSlot":"cape","layer":4,"requiredBones":["chest","spine"]},
  {"idx":24,"id":"grm_univ_rolled_hem_breeches","name":"卷边粗棉及膝裤","nameEn":"Rolled-Hem Work Breeches","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lower","vs":0.015625,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1094},"max":{"x":0.1875,"y":0.5469,"z":0.1094}},"materialKeys":["fabric"],"hostSlot":"lower_outfit","mountSlot":"outer_bottom","layer":2,"requiredBones":["pelvis","thigh.L","thigh.R"]},
  {"idx":25,"id":"grm_univ_rough_burlap_mantle","name":"麻织挡风短披风","nameEn":"Rough Burlap Mantle","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cape","vs":0.015625,"bounds":{"min":{"x":-0.2578,"y":0,"z":-0.1797},"max":{"x":0.2578,"y":0.4688,"z":0.1797}},"materialKeys":["fabric","thatch"],"hostSlot":"cloak_backpiece","mountSlot":"cape","layer":4,"requiredBones":["chest","spine"]},
  {"idx":26,"id":"grm_univ_simple_felt_hood","name":"粗毛毡遮雨兜帽","nameEn":"Simple Felt Hood","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"headwear","vs":0.0125,"bounds":{"min":{"x":-0.1563,"y":0,"z":-0.1563},"max":{"x":0.1563,"y":0.2875,"z":0.1563}},"materialKeys":["timber"],"hostSlot":"headwear_hat","mountSlot":"hat","layer":2,"requiredBones":["head"]},
  {"idx":27,"id":"grm_univ_sleeveless_linen_shirt","name":"无袖亚麻农工衫","nameEn":"Sleeveless Linen Work Shirt","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"upper","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1094},"max":{"x":0.2031,"y":0.5781,"z":0.1094}},"materialKeys":["fabric"],"hostSlot":"upper_outfit","mountSlot":"outer_top","layer":2,"requiredBones":["chest","spine"]},
  {"idx":28,"id":"grm_univ_worn_canvas_mitts","name":"耐磨帆布劳作套","nameEn":"Worn Canvas Work Mitts","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"gloves","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.0547},"max":{"x":0.2109,"y":0.2969,"z":0.0547}},"materialKeys":["fabric","fur"],"hostSlot":"gloves","mountSlot":"glove.L","layer":2,"requiredBones":["chest","spine"]},
  {"idx":29,"id":"grm_univ_woven_straw_sun_hat","name":"编织宽檐草帽","nameEn":"Woven Straw Sun Hat","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"headwear","vs":0.0125,"bounds":{"min":{"x":-0.2188,"y":0,"z":-0.2188},"max":{"x":0.2188,"y":0.15,"z":0.2188}},"materialKeys":["thatch","fabric"],"hostSlot":"headwear_hat","mountSlot":"hat","layer":2,"requiredBones":["head"]},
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
    : "__NAME__（__NAME_EN__），城镇与乡野百姓日常穿着的粗亚麻、粗呢与帆布衣物。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.common_garments.wardrobe.${id}.name`,
    i18nLoreKey: `pack.common_garments.wardrobe.${id}.lore`,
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
