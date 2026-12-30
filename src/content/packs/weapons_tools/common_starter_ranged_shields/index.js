/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_weapons_common_starter_ranged_shields, 25 assets, wave COMMON-04).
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
import * as _m0 from './prop_univ_bark_tube_quiver.js';
import * as _m1 from './prop_univ_blunt_practice_arrows.js';
import * as _m2 from './prop_univ_bowstring_wax_coil.js';
import * as _m3 from './prop_univ_canvas_sling_pouch.js';
import * as _m4 from './prop_univ_crude_arrow_bundle.js';
import * as _m5 from './prop_univ_crude_bolt_bundle.js';
import * as _m6 from './prop_univ_plain_leather_quiver.js';
import * as _m7 from './prop_univ_river_sling_stones.js';
import * as _m8 from './prop_univ_straw_archery_target.js';
import * as _m9 from './wpn_univ_barrel_lid_makeshift_shield.js';
import * as _m10 from './wpn_univ_crooked_yew_shortbow.js';
import * as _m11 from './wpn_univ_crude_iron_javelin.js';
import * as _m12 from './wpn_univ_crude_training_bow.js';
import * as _m13 from './wpn_univ_dented_iron_kite_shield.js';
import * as _m14 from './wpn_univ_iron_band_round_shield.js';
import * as _m15 from './wpn_univ_leather_shepherd_sling.js';
import * as _m16 from './wpn_univ_patched_heater_shield.js';
import * as _m17 from './wpn_univ_plain_ash_flatbow.js';
import * as _m18 from './wpn_univ_rough_plank_shield.js';
import * as _m19 from './wpn_univ_simple_leather_buckler.js';
import * as _m20 from './wpn_univ_twine_wrapped_selfbow.js';
import * as _m21 from './wpn_univ_weighted_throwing_stick.js';
import * as _m22 from './wpn_univ_wicker_hide_targe.js';
import * as _m23 from './wpn_univ_wooden_slingshot_fork.js';
import * as _m24 from './wpn_univ_worn_hunting_crossbow.js';

export const PACK_ID = 'pack_weapons_common_starter_ranged_shields';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';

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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"prop_univ_bark_tube_quiver","name":"绑带树皮筒箭袋","nameEn":"Bark-Tube Hunting Quiver","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"quiver","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.06},"max":{"x":0.084,"y":0.52,"z":0.06}},"materialKeys":["timber"]},
  {"idx":1,"id":"prop_univ_blunt_practice_arrows","name":"圆头练箭一束","nameEn":"Blunt Practice Arrow Bundle","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0781},"max":{"x":0.0812,"y":0.6563,"z":0.0781}},"materialKeys":["timber"]},
  {"idx":2,"id":"prop_univ_bowstring_wax_coil","name":"上蜡备用麻弓弦","nameEn":"Spare Waxed Bowstring Coil","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.00625,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0594},"max":{"x":0.075,"y":0.0375,"z":0.0594}},"materialKeys":["fabric","plaster"]},
  {"idx":3,"id":"prop_univ_canvas_sling_pouch","name":"帆布圆石弹丸袋","nameEn":"Canvas Sling-Stone Pouch","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.00625,"bounds":{"min":{"x":-0.0656,"y":0,"z":-0.0688},"max":{"x":0.0656,"y":0.1625,"z":0.0687}},"materialKeys":["timber"]},
  {"idx":4,"id":"prop_univ_crude_arrow_bundle","name":"粗削羽箭捆束","nameEn":"Bundle of Crude Fletched Arrows","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0438},"max":{"x":0.0469,"y":0.6938,"z":0.0438}},"materialKeys":["timber","feather","iron"]},
  {"idx":5,"id":"prop_univ_crude_bolt_bundle","name":"短铁簇弩箭捆","nameEn":"Crude Crossbow Bolt Bundle","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.00625,"bounds":{"min":{"x":-0.0594,"y":0,"z":-0.0594},"max":{"x":0.0594,"y":0.3875,"z":0.0594}},"materialKeys":["timber"]},
  {"idx":6,"id":"prop_univ_plain_leather_quiver","name":"素缝背负皮箭囊","nameEn":"Plain Leather Quiver","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"quiver","vs":0.008,"bounds":{"min":{"x":-0.092,"y":0,"z":-0.06},"max":{"x":0.092,"y":0.56,"z":0.06}},"materialKeys":["timber"]},
  {"idx":7,"id":"prop_univ_river_sling_stones","name":"挑拣鹅卵投石堆","nameEn":"Smooth Sling Stone Pile","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ammo","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.06},"max":{"x":0.072,"y":0.096,"z":0.06}},"materialKeys":["stone"]},
  {"idx":8,"id":"prop_univ_straw_archery_target","name":"粗编稻草靶圆盘","nameEn":"Woven Straw Target Disc","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"training_prop","vs":0.015625,"bounds":{"min":{"x":-0.3281,"y":0,"z":-0.2188},"max":{"x":0.3281,"y":1.0625,"z":0.2188}},"materialKeys":["thatch","fabric","timber"]},
  {"idx":9,"id":"wpn_univ_barrel_lid_makeshift_shield","name":"酒桶盖凑合护盾","nameEn":"Barrel-Lid Makeshift Shield","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.312,"y":0,"z":-0.04},"max":{"x":0.312,"y":0.624,"z":0.04}},"materialKeys":["timber","iron","fabric"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":10,"id":"wpn_univ_crooked_yew_shortbow","name":"微弯紫杉猎短弓","nameEn":"Crooked Yew Hunting Shortbow","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"bow","vs":0.008,"bounds":{"min":{"x":-0.028,"y":0,"z":-0.092},"max":{"x":0.028,"y":1.248,"z":0.092}},"materialKeys":["timber","fabric","fur"],"weaponClass":"bow","gripMode":"bow"},
  {"idx":11,"id":"wpn_univ_crude_iron_javelin","name":"粗铁投掷标枪","nameEn":"Crude Iron Javelin","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"spear","vs":0.008,"bounds":{"min":{"x":-0.024,"y":0,"z":-0.024},"max":{"x":0.024,"y":1.624,"z":0.024}},"materialKeys":["timber","iron"],"weaponClass":"spear","gripMode":"one_hand"},
  {"idx":12,"id":"wpn_univ_crude_training_bow","name":"练习用软木短弓","nameEn":"Crude Training Bow","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"bow","vs":0.008,"bounds":{"min":{"x":-0.02,"y":0,"z":-0.112},"max":{"x":0.02,"y":1.16,"z":0.112}},"materialKeys":["timber","fabric"],"weaponClass":"bow","gripMode":"bow"},
  {"idx":13,"id":"wpn_univ_dented_iron_kite_shield","name":"凹痕铁皮鸢盾","nameEn":"Dented Iron Kite Shield","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.28,"y":0,"z":-0.048},"max":{"x":0.28,"y":1.048,"z":0.048}},"materialKeys":["iron","forged_metal","fur"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":14,"id":"wpn_univ_iron_band_round_shield","name":"铁箍圆木护盾","nameEn":"Iron-Banded Round Shield","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.392,"y":0,"z":-0.044},"max":{"x":0.392,"y":0.784,"z":0.044}},"materialKeys":["timber","forged_metal","fur"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":15,"id":"wpn_univ_leather_shepherd_sling","name":"牧人编绳皮投索","nameEn":"Leather Shepherd Sling","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ranged_misc","vs":0.00625,"bounds":{"min":{"x":-0.0531,"y":0,"z":-0.0344},"max":{"x":0.0531,"y":0.5375,"z":0.0344}},"materialKeys":["fur","fabric"],"weaponClass":"tool_gather","gripMode":"one_hand"},
  {"idx":16,"id":"wpn_univ_patched_heater_shield","name":"修补木面三角盾","nameEn":"Patched Wooden Heater Shield","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.296,"y":0,"z":-0.044},"max":{"x":0.296,"y":0.848,"z":0.044}},"materialKeys":["timber","iron","fabric"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":17,"id":"wpn_univ_plain_ash_flatbow","name":"素面灰木平臂弓","nameEn":"Plain Ash Flatbow","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"bow","vs":0.008,"bounds":{"min":{"x":-0.032,"y":0,"z":-0.12},"max":{"x":0.032,"y":1.384,"z":0.12}},"materialKeys":["timber","fabric"],"weaponClass":"bow","gripMode":"bow"},
  {"idx":18,"id":"wpn_univ_rough_plank_shield","name":"粗拼木板圆盾","nameEn":"Rough Plank Wooden Shield","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.36,"y":0,"z":-0.04},"max":{"x":0.36,"y":0.72,"z":0.04}},"materialKeys":["timber","iron","fur"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":19,"id":"wpn_univ_simple_leather_buckler","name":"蒙皮小圆手盾","nameEn":"Simple Leather Buckler","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.00625,"bounds":{"min":{"x":-0.2594,"y":0,"z":-0.0469},"max":{"x":0.2594,"y":0.5188,"z":0.0469}},"materialKeys":["fur","timber","iron"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":20,"id":"wpn_univ_twine_wrapped_selfbow","name":"麻绳缠把木长弓","nameEn":"Twine-Wrapped Selfbow","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"bow","vs":0.008,"bounds":{"min":{"x":-0.024,"y":0,"z":-0.124},"max":{"x":0.024,"y":1.6,"z":0.124}},"materialKeys":["timber","fabric","fur"],"weaponClass":"bow","gripMode":"bow"},
  {"idx":21,"id":"wpn_univ_weighted_throwing_stick","name":"配重投掷短猎棒","nameEn":"Weighted Throwing Stick","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ranged_misc","vs":0.008,"bounds":{"min":{"x":-0.048,"y":0,"z":-0.024},"max":{"x":0.048,"y":0.68,"z":0.024}},"materialKeys":["timber","iron"],"weaponClass":"axe_1h","gripMode":"one_hand"},
  {"idx":22,"id":"wpn_univ_wicker_hide_targe","name":"柳编蒙皮圆靶盾","nameEn":"Wicker-and-Hide Targe","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"shield","vs":0.008,"bounds":{"min":{"x":-0.336,"y":0,"z":-0.044},"max":{"x":0.336,"y":0.68,"z":0.044}},"materialKeys":["thatch","fur","timber"],"weaponClass":"shield","gripMode":"one_hand"},
  {"idx":23,"id":"wpn_univ_wooden_slingshot_fork","name":"树杈缠皮弹弓","nameEn":"Forked Wood Slingshot","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ranged_misc","vs":0.00625,"bounds":{"min":{"x":-0.0781,"y":0,"z":-0.0531},"max":{"x":0.0781,"y":0.3,"z":0.0531}},"materialKeys":["timber","fur"],"weaponClass":"wand","gripMode":"one_hand"},
  {"idx":24,"id":"wpn_univ_worn_hunting_crossbow","name":"旧木臂铁扣猎弩","nameEn":"Worn Hunting Crossbow","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"crossbow","vs":0.008,"bounds":{"min":{"x":-0.348,"y":0,"z":-0.408},"max":{"x":0.348,"y":0.144,"z":0.408}},"materialKeys":["timber","iron","fabric"],"weaponClass":"crossbow","gripMode":"two_hand"},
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
    : "__NAME__（__NAME_EN__），民兵、猎户与初阶旅者随身配发的素面远程兵器、箭袋与木铁护盾。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.common_ranged_shields.weapons_tools.${id}.name`,
    i18nLoreKey: `pack.common_ranged_shields.weapons_tools.${id}.lore`,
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
