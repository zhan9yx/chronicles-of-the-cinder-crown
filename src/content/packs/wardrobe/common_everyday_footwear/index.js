/**
 * @file src/content/packs/wardrobe/common_everyday_footwear/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_wardrobe_common_everyday_footwear, 30 assets, wave COMMON-05).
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
import * as _m0 from './grm_univ_baker_flat_loafers.js';
import * as _m1 from './grm_univ_buckled_stable_boots.js';
import * as _m2 from './grm_univ_cloth_wrap_puttees.js';
import * as _m3 from './grm_univ_dark_cloth_flats.js';
import * as _m4 from './grm_univ_folded_cuff_boots.js';
import * as _m5 from './grm_univ_fur_trimmed_moccasins.js';
import * as _m6 from './grm_univ_hobnailed_miner_boots.js';
import * as _m7 from './grm_univ_indoor_felt_slippers.js';
import * as _m8 from './grm_univ_laced_canvas_shoes.js';
import * as _m9 from './grm_univ_laced_worker_boots.js';
import * as _m10 from './grm_univ_leather_strap_sandals.js';
import * as _m11 from './grm_univ_mason_scuffed_boots.js';
import * as _m12 from './grm_univ_muddy_work_boots.js';
import * as _m13 from './grm_univ_painted_farm_clogs.js';
import * as _m14 from './grm_univ_patched_ankle_boots.js';
import * as _m15 from './grm_univ_patched_cloth_shoes.js';
import * as _m16 from './grm_univ_pilgrim_dusty_boots.js';
import * as _m17 from './grm_univ_plain_cloth_shoes.js';
import * as _m18 from './grm_univ_raw_rawhide_shoes.js';
import * as _m19 from './grm_univ_rope_sole_sandals.js';
import * as _m20 from './grm_univ_rough_wooden_clogs.js';
import * as _m21 from './grm_univ_sheepskin_winter_boots.js';
import * as _m22 from './grm_univ_short_turnshoe_boots.js';
import * as _m23 from './grm_univ_simple_hide_moccasins.js';
import * as _m24 from './grm_univ_stitched_canvas_slippers.js';
import * as _m25 from './grm_univ_strapped_wood_clogs.js';
import * as _m26 from './grm_univ_tarred_dock_boots.js';
import * as _m27 from './grm_univ_tied_reed_sandals.js';
import * as _m28 from './grm_univ_worn_villager_boots.js';
import * as _m29 from './grm_univ_woven_straw_sandals.js';

export const PACK_ID = 'pack_wardrobe_common_everyday_footwear';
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
  {"idx":0,"id":"grm_univ_baker_flat_loafers","name":"面粉渍平口便鞋","nameEn":"Dusted Flat Work Loafers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1953,"y":0,"z":-0.125},"max":{"x":0.1953,"y":0.1094,"z":0.125}},"materialKeys":["fur","plaster"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":1,"id":"grm_univ_buckled_stable_boots","name":"铁扣马厩厚靴","nameEn":"Buckled Stable Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1406},"max":{"x":0.1797,"y":0.2813,"z":0.1406}},"materialKeys":["fur","iron"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":2,"id":"grm_univ_cloth_wrap_puttees","name":"布条裹腿农鞋","nameEn":"Cloth-Wrapped Puttee Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.1328},"max":{"x":0.2109,"y":0.2813,"z":0.1328}},"materialKeys":["fabric","fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":3,"id":"grm_univ_dark_cloth_flats","name":"靛染平底布鞋","nameEn":"Indigo Flat Cloth Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.0938,"z":0.125}},"materialKeys":["fabric","soil"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":4,"id":"grm_univ_folded_cuff_boots","name":"翻领软皮中筒靴","nameEn":"Folded-Cuff Peasant Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.2656,"z":0.1328}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":5,"id":"grm_univ_fur_trimmed_moccasins","name":"毛边软皮便靴","nameEn":"Fur-Trimmed Hide Moccasins","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.1719,"z":0.1328}},"materialKeys":["fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":6,"id":"grm_univ_hobnailed_miner_boots","name":"钉铁底矿工厚靴","nameEn":"Hobnailed Miner Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1484},"max":{"x":0.1797,"y":0.25,"z":0.1484}},"materialKeys":["fur","iron"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":7,"id":"grm_univ_indoor_felt_slippers","name":"羊毛毡居家拖鞋","nameEn":"Wool Felt Indoor Slippers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.1094,"z":0.125}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":8,"id":"grm_univ_laced_canvas_shoes","name":"绑带粗帆布鞋","nameEn":"Laced Canvas Work Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.1406,"z":0.1328}},"materialKeys":["fabric","fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":9,"id":"grm_univ_laced_worker_boots","name":"系带粗皮工靴","nameEn":"Laced Worker Ankle Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1406},"max":{"x":0.1797,"y":0.2188,"z":0.1406}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":10,"id":"grm_univ_leather_strap_sandals","name":"粗皮条系带凉鞋","nameEn":"Simple Leather Strap Sandals","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.125},"max":{"x":0.1641,"y":0.1094,"z":0.125}},"materialKeys":["fur","brass"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":11,"id":"grm_univ_mason_scuffed_boots","name":"灰渍石匠短皮靴","nameEn":"Limestone-Dusted Mason Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.1328},"max":{"x":0.2109,"y":0.1875,"z":0.1328}},"materialKeys":["fur","plaster","iron"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":12,"id":"grm_univ_muddy_work_boots","name":"沾泥厚底农工靴","nameEn":"Muddy Work Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1484},"max":{"x":0.1797,"y":0.2344,"z":0.1484}},"materialKeys":["fur","soil"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":13,"id":"grm_univ_painted_farm_clogs","name":"暗红旧漆木鞋","nameEn":"Scuffed Farm Wooden Clogs","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.125,"z":0.125}},"materialKeys":["timber","glaze"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":14,"id":"grm_univ_patched_ankle_boots","name":"补皮及踝短靴","nameEn":"Patched Ankle Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.2031,"z":0.1328}},"materialKeys":["fur","fabric","iron"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":15,"id":"grm_univ_patched_cloth_shoes","name":"打补丁灰布鞋","nameEn":"Patched Grey Cloth Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.1094,"z":0.1328}},"materialKeys":["fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":16,"id":"grm_univ_pilgrim_dusty_boots","name":"风尘行旅绑带靴","nameEn":"Dusty Pilgrim Travel Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.1328},"max":{"x":0.2109,"y":0.2969,"z":0.1328}},"materialKeys":["fur","soil","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":17,"id":"grm_univ_plain_cloth_shoes","name":"素色粗麻布鞋","nameEn":"Plain Linen Cloth Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.1094,"z":0.125}},"materialKeys":["fabric","fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":18,"id":"grm_univ_raw_rawhide_shoes","name":"生牛皮绑带软鞋","nameEn":"Rawhide Tied Shoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1953,"y":0,"z":-0.125},"max":{"x":0.1953,"y":0.125,"z":0.125}},"materialKeys":["fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":19,"id":"grm_univ_rope_sole_sandals","name":"麻绳厚底凉鞋","nameEn":"Rope-Soled Sandals","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.125},"max":{"x":0.1641,"y":0.1094,"z":0.125}},"materialKeys":["fabric","thatch"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":20,"id":"grm_univ_rough_wooden_clogs","name":"整木雕凿木屐","nameEn":"Rough Wooden Clogs","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.125},"max":{"x":0.1641,"y":0.125,"z":0.125}},"materialKeys":["timber","endgrain"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":21,"id":"grm_univ_sheepskin_winter_boots","name":"羊皮毛里粗冬靴","nameEn":"Sheepskin Winter Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.2109,"y":0,"z":-0.1328},"max":{"x":0.2109,"y":0.2656,"z":0.1328}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":22,"id":"grm_univ_short_turnshoe_boots","name":"翻缝短筒皮靴","nameEn":"Simple Leather Turnshoes","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1953,"y":0,"z":-0.125},"max":{"x":0.1953,"y":0.1563,"z":0.125}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":23,"id":"grm_univ_simple_hide_moccasins","name":"素缝软皮莫卡辛","nameEn":"Simple Hide Moccasins","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.1406,"z":0.1328}},"materialKeys":["fur","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":24,"id":"grm_univ_stitched_canvas_slippers","name":"粗线帆布便鞋","nameEn":"Stitched Canvas Slippers","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.0938,"z":0.125}},"materialKeys":["fabric","endgrain"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":25,"id":"grm_univ_strapped_wood_clogs","name":"皮面硬底木鞋","nameEn":"Leather-Strap Wooden Clogs","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.125},"max":{"x":0.1641,"y":0.1094,"z":0.125}},"materialKeys":["timber","fur"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":26,"id":"grm_univ_tarred_dock_boots","name":"涂油防湿渔工靴","nameEn":"Tarred Dockside Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1484},"max":{"x":0.1797,"y":0.3281,"z":0.1484}},"materialKeys":["fur","glaze"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":3,"requiredBones":["foot.L","foot.R"]},
  {"idx":27,"id":"grm_univ_tied_reed_sandals","name":"绑脚芦苇草鞋","nameEn":"Ankle-Tied Reed Sandals","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.125},"max":{"x":0.1797,"y":0.1563,"z":0.125}},"materialKeys":["thatch","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":28,"id":"grm_univ_worn_villager_boots","name":"磨损村民皮靴","nameEn":"Worn Villager Leather Boots","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1797,"y":0,"z":-0.1328},"max":{"x":0.1797,"y":0.1875,"z":0.1328}},"materialKeys":["fur","soil"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
  {"idx":29,"id":"grm_univ_woven_straw_sandals","name":"手工编织草鞋","nameEn":"Woven Straw Sandals","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"footwear","vs":0.015625,"bounds":{"min":{"x":-0.1641,"y":0,"z":-0.125},"max":{"x":0.1641,"y":0.0938,"z":0.125}},"materialKeys":["thatch","fabric"],"hostSlot":"footwear_shoes","mountSlot":"footwear","layer":2,"requiredBones":["foot.L","foot.R"]},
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
    : "__NAME__（__NAME_EN__），面向各阶层平民与行旅匠人制作的素朴日常鞋履。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.common_footwear.wardrobe.${id}.name`,
    i18nLoreKey: `pack.common_footwear.wardrobe.${id}.lore`,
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
