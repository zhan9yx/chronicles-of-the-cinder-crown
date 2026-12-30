/**
 * @file src/content/packs/races_classes/v7_face_presets/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_races_classes_v7_face_presets, 36 assets, wave V7-PRESET-02).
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
import * as _m0 from './race_univ_brow_adult_hawk_ridge.js';
import * as _m1 from './race_univ_brow_adult_merchant_even.js';
import * as _m2 from './race_univ_brow_child_innocent_lift.js';
import * as _m3 from './race_univ_brow_child_soft_puff.js';
import * as _m4 from './race_univ_brow_elder_droop_kind.js';
import * as _m5 from './race_univ_brow_elder_sage_swept.js';
import * as _m6 from './race_univ_brow_mature_tufted_thick.js';
import * as _m7 from './race_univ_brow_youth_clean_taper.js';
import * as _m8 from './race_univ_eye_adult_hawk_focused.js';
import * as _m9 from './race_univ_eye_adult_pixel_calm.js';
import * as _m10 from './race_univ_eye_child_pixel_spark.js';
import * as _m11 from './race_univ_eye_child_wide_bright.js';
import * as _m12 from './race_univ_eye_elder_gentle_crinkle.js';
import * as _m13 from './race_univ_eye_elder_squint_wise.js';
import * as _m14 from './race_univ_eye_mature_deep_hooded.js';
import * as _m15 from './race_univ_eye_youth_crescent_warm.js';
import * as _m16 from './race_univ_face_adult_chiseled_cheek.js';
import * as _m17 from './race_univ_face_adult_warm_pear.js';
import * as _m18 from './race_univ_face_child_button_soft.js';
import * as _m19 from './race_univ_face_child_round_full.js';
import * as _m20 from './race_univ_face_elder_gentle_hollow.js';
import * as _m21 from './race_univ_face_elder_jolly_broad.js';
import * as _m22 from './race_univ_face_mature_weathered_jaw.js';
import * as _m23 from './race_univ_face_youth_fresh_oval.js';
import * as _m24 from './race_univ_mouth_adult_firm_set.js';
import * as _m25 from './race_univ_mouth_adult_warm_poise.js';
import * as _m26 from './race_univ_mouth_child_cheer_open.js';
import * as _m27 from './race_univ_mouth_child_small_smile.js';
import * as _m28 from './race_univ_mouth_elder_kind_soft.js';
import * as _m29 from './race_univ_mouth_mature_smile_lines.js';
import * as _m30 from './race_univ_nose_adult_flat_bridge.js';
import * as _m31 from './race_univ_nose_adult_sculpted_straight.js';
import * as _m32 from './race_univ_nose_child_tiny_button.js';
import * as _m33 from './race_univ_nose_elder_broad_gentle.js';
import * as _m34 from './race_univ_nose_mature_prominent_roman.js';
import * as _m35 from './race_univ_nose_youth_perky_slope.js';

export const PACK_ID = 'pack_races_classes_v7_face_presets';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'races_classes';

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
  _m30,
  _m31,
  _m32,
  _m33,
  _m34,
  _m35,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"race_univ_brow_adult_hawk_ridge","name":"成人锐利鹰峰眉","nameEn":"Adult Sharp Ridge Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":1,"id":"race_univ_brow_adult_merchant_even","name":"成人沉稳平直眉","nameEn":"Adult Calm Even Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":2,"id":"race_univ_brow_child_innocent_lift","name":"幼童微扬童眉","nameEn":"Child Bright Raised Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":3,"id":"race_univ_brow_child_soft_puff","name":"幼童浅柔短眉","nameEn":"Child Soft Short Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":4,"id":"race_univ_brow_elder_droop_kind","name":"长者慈祥下垂眉","nameEn":"Elder Kind Drooping Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":5,"id":"race_univ_brow_elder_sage_swept","name":"贤者长飞银眉","nameEn":"Elder Sage Swept Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":6,"id":"race_univ_brow_mature_tufted_thick","name":"中年浓密丰眉","nameEn":"Mature Tufted Thick Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":7,"id":"race_univ_brow_youth_clean_taper","name":"青年利落渐细眉","nameEn":"Youth Clean Taper Brow","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eyebrow","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","fur"]},
  {"idx":8,"id":"race_univ_eye_adult_hawk_focused","name":"成人凝神锐目","nameEn":"Adult Focused Hawk Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":9,"id":"race_univ_eye_adult_pixel_calm","name":"成人像素沉静眼","nameEn":"Adult Pixel Calm Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":10,"id":"race_univ_eye_child_pixel_spark","name":"幼童像素闪亮眼","nameEn":"Child Pixel Spark Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":11,"id":"race_univ_eye_child_wide_bright","name":"幼童清澈圆亮眼","nameEn":"Child Bright Wide Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":12,"id":"race_univ_eye_elder_gentle_crinkle","name":"长者慈和笑纹眼","nameEn":"Elder Gentle Crinkle Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1375,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":13,"id":"race_univ_eye_elder_squint_wise","name":"长者睿智眯笑眼","nameEn":"Elder Wise Squint Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living","eyelid_skin","eye_cornea"]},
  {"idx":14,"id":"race_univ_eye_mature_deep_hooded","name":"中年沉毅微垂眼","nameEn":"Mature Hooded Calm Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1375,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":15,"id":"race_univ_eye_youth_crescent_warm","name":"少年暖笑月牙眼","nameEn":"Youth Warm Crescent Eye","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"eye_style","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.125,"z":0.0438}},"materialKeys":["skin_living","eye_cornea","eyelid_skin"]},
  {"idx":16,"id":"race_univ_face_adult_chiseled_cheek","name":"成人立颧菱颜","nameEn":"Adult Chiseled Cheekbone","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":17,"id":"race_univ_face_adult_warm_pear","name":"成人丰润梨颜","nameEn":"Adult Warm Rounded Jaw","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":18,"id":"race_univ_face_child_button_soft","name":"幼童小巧嫩颜","nameEn":"Child Soft Button Face","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.1125},"max":{"x":0.1,"y":0.275,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":19,"id":"race_univ_face_child_round_full","name":"幼童圆润肉颊","nameEn":"Child Round Full Cheeks","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":20,"id":"race_univ_face_elder_gentle_hollow","name":"长者清癯慈颜","nameEn":"Elder Gentle Tapered Face","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":21,"id":"race_univ_face_elder_jolly_broad","name":"长者福态圆颌","nameEn":"Elder Jolly Broad Cheeks","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":22,"id":"race_univ_face_mature_weathered_jaw","name":"中年坚毅沧桑脸","nameEn":"Mature Weathered Jaw","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":23,"id":"race_univ_face_youth_fresh_oval","name":"少年清朗鹅蛋","nameEn":"Youth Fresh Oval","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"face_shape","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.1125},"max":{"x":0.1125,"y":0.2875,"z":0.1125}},"materialKeys":["skin_living"]},
  {"idx":24,"id":"race_univ_mouth_adult_firm_set","name":"成人坚毅抿唇","nameEn":"Adult Firm Set Mouth","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1,"z":0.0438}},"materialKeys":["skin_living"]},
  {"idx":25,"id":"race_univ_mouth_adult_warm_poise","name":"成人端庄舒唇","nameEn":"Adult Warm Poised Mouth","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1,"z":0.0438}},"materialKeys":["skin_living"]},
  {"idx":26,"id":"race_univ_mouth_child_cheer_open","name":"幼童活泼小口","nameEn":"Child Cheerful Small Mouth","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0375},"max":{"x":0.075,"y":0.0875,"z":0.0375}},"materialKeys":["skin_living"]},
  {"idx":27,"id":"race_univ_mouth_child_small_smile","name":"幼童乖巧小弯唇","nameEn":"Child Small Bright Smile","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0375},"max":{"x":0.075,"y":0.0875,"z":0.0375}},"materialKeys":["skin_living"]},
  {"idx":28,"id":"race_univ_mouth_elder_kind_soft","name":"长者慈祥浅抿唇","nameEn":"Elder Kind Soft Mouth","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0375},"max":{"x":0.075,"y":0.1125,"z":0.0375}},"materialKeys":["skin_living"]},
  {"idx":29,"id":"race_univ_mouth_mature_smile_lines","name":"中年带纹爽笑唇","nameEn":"Mature Lined Warm Smile","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"mouth","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living"]},
  {"idx":30,"id":"race_univ_nose_adult_flat_bridge","name":"成人温厚平梁鼻","nameEn":"Adult Flat Bridge Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0438},"max":{"x":0.0875,"y":0.125,"z":0.0438}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
  {"idx":31,"id":"race_univ_nose_adult_sculpted_straight","name":"成人匀称挺鼻","nameEn":"Adult Sculpted Straight Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.05},"max":{"x":0.075,"y":0.125,"z":0.05}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
  {"idx":32,"id":"race_univ_nose_child_tiny_button","name":"幼童小巧圆点鼻","nameEn":"Child Tiny Button Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.1125,"z":0.0438}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
  {"idx":33,"id":"race_univ_nose_elder_broad_gentle","name":"长者圆润宽鼻","nameEn":"Elder Broad Warm Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.05},"max":{"x":0.0875,"y":0.125,"z":0.05}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
  {"idx":34,"id":"race_univ_nose_mature_prominent_roman","name":"中年隆起鹰梁鼻","nameEn":"Mature Prominent Ridge Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.05},"max":{"x":0.0875,"y":0.125,"z":0.05}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
  {"idx":35,"id":"race_univ_nose_youth_perky_slope","name":"少年俏挺小坡鼻","nameEn":"Youth Subtle Slope Nose","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"nose","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.05},"max":{"x":0.075,"y":0.125,"z":0.05}},"materialKeys":["skin_living"],"hostSlot":"face","mountSlot":"face","requiredBones":["head"]},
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
    : "__NAME__（__NAME_EN__），城镇人类居民通用的面型、眉眼与鼻唇五官预设。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.v7_face_presets.races_classes.${id}.name`,
    i18nLoreKey: `pack.v7_face_presets.races_classes.${id}.lore`,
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
