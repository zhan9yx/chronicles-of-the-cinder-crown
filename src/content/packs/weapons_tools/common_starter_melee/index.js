/**
 * @file src/content/packs/weapons_tools/common_starter_melee/index.js
 * Lazy zero-Three.js starter wooden and plain iron melee weapon pack
 * (pack_weapons_common_starter_melee, 30 universal starter clubs, daggers,
 * shortswords, hatchets, spears, staves, and militia polearms with weaponMeta).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './wpn_univ_bent_iron_crowbar.js';
import * as _m1 from './wpn_univ_blunt_militia_blade.js';
import * as _m2 from './wpn_univ_chipped_felling_axe.js';
import * as _m3 from './wpn_univ_crude_blacksmith_hammer.js';
import * as _m4 from './wpn_univ_fire_hardened_spear.js';
import * as _m5 from './wpn_univ_gnarled_oak_cudgel.js';
import * as _m6 from './wpn_univ_heavy_butcher_cleaver.js';
import * as _m7 from './wpn_univ_iron_banded_club.js';
import * as _m8 from './wpn_univ_iron_pitchfork_tine.js';
import * as _m9 from './wpn_univ_kitchen_paring_knife.js';
import * as _m10 from './wpn_univ_militia_billhook_pole.js';
import * as _m11 from './wpn_univ_notched_bone_knife.js';
import * as _m12 from './wpn_univ_notched_practice_sword.js';
import * as _m13 from './wpn_univ_plain_iron_dirk.js';
import * as _m14 from './wpn_univ_plain_iron_handaxe.js';
import * as _m15 from './wpn_univ_plain_iron_longsword.js';
import * as _m16 from './wpn_univ_plain_iron_shortsword.js';
import * as _m17 from './wpn_univ_plain_scythe_war_blade.js';
import * as _m18 from './wpn_univ_plain_spiked_club.js';
import * as _m19 from './wpn_univ_plain_splitting_maul.js';
import * as _m20 from './wpn_univ_plain_woodcutter_hatchet.js';
import * as _m21 from './wpn_univ_rough_wood_stick.js';
import * as _m22 from './wpn_univ_rusted_iron_mace.js';
import * as _m23 from './wpn_univ_rustic_boar_spear.js';
import * as _m24 from './wpn_univ_rusty_utility_dagger.js';
import * as _m25 from './wpn_univ_shepherd_crook_staff.js';
import * as _m26 from './wpn_univ_shod_iron_quarterstaff.js';
import * as _m27 from './wpn_univ_simple_ash_quarterstaff.js';
import * as _m28 from './wpn_univ_wooden_flail_thresh.js';
import * as _m29 from './wpn_univ_worn_iron_shortsword.js';

export const PACK_ID = 'pack_weapons_common_starter_melee';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(['IsekaiRelicAndGuildArtifactBase']);

const CATEGORY = 'weapon_tool';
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
  {"idx":0,"id":"wpn_univ_bent_iron_crowbar","name":"旧铁弯头撬棍","nameEn":"Bent Iron Crowbar","subKind":"hammer_1h","vs":0.00625,"bounds":{"min":{"x":-0.0563,"y":0,"z":-0.0219},"max":{"x":0.0562,"y":0.7125,"z":0.0219}},"materialKeys":["iron","soil"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":1,"id":"wpn_univ_blunt_militia_blade","name":"民兵钝口直剑","nameEn":"Blunt Militia Arming Sword","subKind":"sword_1h","vs":0.00625,"bounds":{"min":{"x":-0.0844,"y":0,"z":-0.0156},"max":{"x":0.0844,"y":1.0625,"z":0.0156}},"materialKeys":["fur","iron","timber"],"weaponClass":"sword_1h","gripMode":"one_hand"},
  {"idx":2,"id":"wpn_univ_chipped_felling_axe","name":"缺口长柄伐木斧","nameEn":"Chipped Felling Axe","subKind":"axe_2h","vs":0.008,"bounds":{"min":{"x":-0.108,"y":0,"z":-0.02},"max":{"x":0.108,"y":1.32,"z":0.02}},"materialKeys":["endgrain","iron","timber"],"weaponClass":"axe_2h","gripMode":"two_hand"},
  {"idx":3,"id":"wpn_univ_crude_blacksmith_hammer","name":"磨损铁匠平头锤","nameEn":"Worn Apprentice Hammer","subKind":"hammer_1h","vs":0.00625,"bounds":{"min":{"x":-0.0906,"y":0,"z":-0.0313},"max":{"x":0.0906,"y":0.675,"z":0.0313}},"materialKeys":["forged_metal","fur","timber"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":4,"id":"wpn_univ_fire_hardened_spear","name":"火烤削尖木矛","nameEn":"Fire-Hardened Wooden Spear","subKind":"spear","vs":0.008,"bounds":{"min":{"x":-0.016,"y":0,"z":-0.016},"max":{"x":0.016,"y":1.824,"z":0.016}},"materialKeys":["fabric","soil","timber"],"weaponClass":"spear","gripMode":"two_hand"},
  {"idx":5,"id":"wpn_univ_gnarled_oak_cudgel","name":"节疤橡木短棒","nameEn":"Gnarled Oak Cudgel","subKind":"club","vs":0.008,"bounds":{"min":{"x":-0.06,"y":0,"z":-0.056},"max":{"x":0.06,"y":0.72,"z":0.056}},"materialKeys":["endgrain","fur","timber"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":6,"id":"wpn_univ_heavy_butcher_cleaver","name":"厚背铁质菜刀","nameEn":"Heavy Iron Cleaver","subKind":"axe_1h","vs":0.00625,"bounds":{"min":{"x":-0.0625,"y":0,"z":-0.0156},"max":{"x":0.0625,"y":0.6688,"z":0.0156}},"materialKeys":["forged_metal","iron","timber"],"weaponClass":"axe_1h","gripMode":"one_hand"},
  {"idx":7,"id":"wpn_univ_iron_banded_club","name":"铁箍加固木棒","nameEn":"Iron-Banded Wooden Club","subKind":"club","vs":0.008,"bounds":{"min":{"x":-0.052,"y":0,"z":-0.052},"max":{"x":0.052,"y":0.784,"z":0.052}},"materialKeys":["fur","iron","timber"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":8,"id":"wpn_univ_iron_pitchfork_tine","name":"三齿农用铁草叉","nameEn":"Iron Farm Pitchfork","subKind":"polearm","vs":0.008,"bounds":{"min":{"x":-0.076,"y":0,"z":-0.02},"max":{"x":0.076,"y":1.888,"z":0.02}},"materialKeys":["endgrain","iron","timber"],"weaponClass":"polearm","gripMode":"two_hand"},
  {"idx":9,"id":"wpn_univ_kitchen_paring_knife","name":"磨旧铁柄切肉刀","nameEn":"Worn Kitchen Carving Knife","subKind":"dagger","vs":0.00625,"bounds":{"min":{"x":-0.025,"y":0,"z":-0.0094},"max":{"x":0.025,"y":0.3188,"z":0.0094}},"materialKeys":["iron","timber"],"weaponClass":"dagger","gripMode":"one_hand"},
  {"idx":10,"id":"wpn_univ_militia_billhook_pole","name":"粗打铁钩农兵戟","nameEn":"Crude Militia Billhook","subKind":"polearm","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.016},"max":{"x":0.084,"y":2.048,"z":0.016}},"materialKeys":["iron","timber"],"weaponClass":"polearm","gripMode":"two_hand"},
  {"idx":11,"id":"wpn_univ_notched_bone_knife","name":"磨刃粗骨匕首","nameEn":"Notched Bone Knife","subKind":"dagger","vs":0.00625,"bounds":{"min":{"x":-0.025,"y":0,"z":-0.0156},"max":{"x":0.025,"y":0.3,"z":0.0156}},"materialKeys":["fur","plaster","timber"],"weaponClass":"dagger","gripMode":"one_hand"},
  {"idx":12,"id":"wpn_univ_notched_practice_sword","name":"缺口木制练剑","nameEn":"Notched Wooden Practice Sword","subKind":"sword_1h","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.02},"max":{"x":0.084,"y":1.024,"z":0.02}},"materialKeys":["fabric","timber"],"weaponClass":"sword_1h","gripMode":"one_hand"},
  {"idx":13,"id":"wpn_univ_plain_iron_dirk","name":"素铁护手短刀","nameEn":"Plain Iron Belt Dirk","subKind":"dagger","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0156},"max":{"x":0.0469,"y":0.3813,"z":0.0156}},"materialKeys":["forged_metal","fur","timber"],"weaponClass":"dagger","gripMode":"one_hand"},
  {"idx":14,"id":"wpn_univ_plain_iron_handaxe","name":"粗锻单手铁斧","nameEn":"Plain Forged Handaxe","subKind":"axe_1h","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0188},"max":{"x":0.0813,"y":0.6813,"z":0.0187}},"materialKeys":["forged_metal","timber"],"weaponClass":"axe_1h","gripMode":"one_hand"},
  {"idx":15,"id":"wpn_univ_plain_iron_longsword","name":"制式素面铁长剑","nameEn":"Plain Iron Longsword","subKind":"sword_1h","vs":0.00625,"bounds":{"min":{"x":-0.1031,"y":0,"z":-0.0156},"max":{"x":0.1031,"y":1.1813,"z":0.0156}},"materialKeys":["forged_metal","fur","iron"],"weaponClass":"sword_1h","gripMode":"one_hand"},
  {"idx":16,"id":"wpn_univ_plain_iron_shortsword","name":"朴素铁制短剑","nameEn":"Plain Iron Shortsword","subKind":"sword_1h","vs":0.00625,"bounds":{"min":{"x":-0.0906,"y":0,"z":-0.0156},"max":{"x":0.0906,"y":1,"z":0.0156}},"materialKeys":["forged_metal","fur","iron"],"weaponClass":"sword_1h","gripMode":"one_hand"},
  {"idx":17,"id":"wpn_univ_plain_scythe_war_blade","name":"改直长柄农镰刀","nameEn":"Straightened War Scythe","subKind":"polearm","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.016},"max":{"x":0.072,"y":2,"z":0.016}},"materialKeys":["fur","iron","timber"],"weaponClass":"polearm","gripMode":"two_hand"},
  {"idx":18,"id":"wpn_univ_plain_spiked_club","name":"钉铁木棒狼牙棍","nameEn":"Nail-Studded Plank Club","subKind":"hammer_1h","vs":0.008,"bounds":{"min":{"x":-0.076,"y":0,"z":-0.076},"max":{"x":0.076,"y":0.848,"z":0.076}},"materialKeys":["fabric","iron","timber"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":19,"id":"wpn_univ_plain_splitting_maul","name":"素铁劈柴重槌","nameEn":"Plain Iron Splitting Maul","subKind":"hammer_2h","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.036},"max":{"x":0.1,"y":1.28,"z":0.036}},"materialKeys":["iron","timber"],"weaponClass":"hammer_2h","gripMode":"two_hand"},
  {"idx":20,"id":"wpn_univ_plain_woodcutter_hatchet","name":"樵夫素铁短斧","nameEn":"Plain Woodcutter Hatchet","subKind":"axe_1h","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.02},"max":{"x":0.088,"y":0.704,"z":0.02}},"materialKeys":["forged_metal","fur","timber"],"weaponClass":"axe_1h","gripMode":"one_hand"},
  {"idx":21,"id":"wpn_univ_rough_wood_stick","name":"粗剥木棍短棒","nameEn":"Rough Wooden Stick","subKind":"club","vs":0.008,"bounds":{"min":{"x":-0.028,"y":0,"z":-0.024},"max":{"x":0.028,"y":0.968,"z":0.024}},"materialKeys":["endgrain","timber"],"weaponClass":"sword_1h","gripMode":"one_hand"},
  {"idx":22,"id":"wpn_univ_rusted_iron_mace","name":"斑锈六翼铁锤","nameEn":"Rusted Iron Flanged Mace","subKind":"hammer_1h","vs":0.00625,"bounds":{"min":{"x":-0.0594,"y":0,"z":-0.0375},"max":{"x":0.0594,"y":0.7625,"z":0.0375}},"materialKeys":["fur","iron","soil"],"weaponClass":"hammer_1h","gripMode":"one_hand"},
  {"idx":23,"id":"wpn_univ_rustic_boar_spear","name":"粗铁叶尖短矛","nameEn":"Rustic Leaf-Point Spear","subKind":"spear","vs":0.008,"bounds":{"min":{"x":-0.064,"y":0,"z":-0.024},"max":{"x":0.064,"y":2.048,"z":0.024}},"materialKeys":["forged_metal","fur","timber"],"weaponClass":"spear","gripMode":"two_hand"},
  {"idx":24,"id":"wpn_univ_rusty_utility_dagger","name":"生锈日用短匕","nameEn":"Rusty Utility Dagger","subKind":"dagger","vs":0.00625,"bounds":{"min":{"x":-0.0344,"y":0,"z":-0.0156},"max":{"x":0.0344,"y":0.3438,"z":0.0156}},"materialKeys":["iron","soil","timber"],"weaponClass":"dagger","gripMode":"one_hand"},
  {"idx":25,"id":"wpn_univ_shepherd_crook_staff","name":"牧人弯头橡木杖","nameEn":"Shepherd Crook Staff","subKind":"staff","vs":0.008,"bounds":{"min":{"x":-0.108,"y":0,"z":-0.024},"max":{"x":0.108,"y":1.744,"z":0.024}},"materialKeys":["endgrain","timber"],"weaponClass":"staff","gripMode":"two_hand"},
  {"idx":26,"id":"wpn_univ_shod_iron_quarterstaff","name":"包铁头护行长棍","nameEn":"Iron-Shod Quarterstaff","subKind":"staff","vs":0.008,"bounds":{"min":{"x":-0.024,"y":0,"z":-0.024},"max":{"x":0.024,"y":1.952,"z":0.024}},"materialKeys":["fur","iron","timber"],"weaponClass":"staff","gripMode":"two_hand"},
  {"idx":27,"id":"wpn_univ_simple_ash_quarterstaff","name":"白蜡木素面长棍","nameEn":"Simple Ash Quarterstaff","subKind":"staff","vs":0.008,"bounds":{"min":{"x":-0.016,"y":0,"z":-0.016},"max":{"x":0.016,"y":1.848,"z":0.016}},"materialKeys":["endgrain","fabric","timber"],"weaponClass":"staff","gripMode":"two_hand"},
  {"idx":28,"id":"wpn_univ_wooden_flail_thresh","name":"链绳木打谷连枷","nameEn":"Wooden Threshing Flail","subKind":"hammer_2h","vs":0.008,"bounds":{"min":{"x":-0.12,"y":0,"z":-0.028},"max":{"x":0.12,"y":1.48,"z":0.028}},"materialKeys":["fabric","iron","timber"],"weaponClass":"hammer_2h","gripMode":"two_hand"},
  {"idx":29,"id":"wpn_univ_worn_iron_shortsword","name":"卷刃生锈铁短剑","nameEn":"Worn Chipped Iron Shortsword","subKind":"sword_1h","vs":0.00625,"bounds":{"min":{"x":-0.0844,"y":0,"z":-0.0156},"max":{"x":0.0844,"y":0.9688,"z":0.0156}},"materialKeys":["forged_metal","fur","iron"],"weaponClass":"sword_1h","gripMode":"one_hand"},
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

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, subKind, weaponClass, gripMode } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const weaponMeta = mod?.weaponMeta ?? ent?.weaponMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? gripMode) === 'two_hand';
  const lore = `${name}（${nameEn}），新晋旅人与乡间民兵常用的粗制素铁与硬木近战器物，结构朴实耐用。`;

  const rawAtomicTags = Array.isArray(mod?.atomicSpec?.item?.tags) ? mod.atomicSpec.item.tags : [];
  const tags = Object.freeze(
    [...new Set(['common_everyday', 'starter_melee', 'weapon', subKind, weaponClass, ...rawAtomicTags])].filter(Boolean)
  );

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
    declaredPrimitives: 40,
    maxVertices: cap.maxVertices,
    declaredVertices: 2200,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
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
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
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
      if (weaponMeta && !handle.weaponMeta && Object.isExtensible(handle)) {
        handle.weaponMeta = weaponMeta;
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
    return new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'F',
      appraisalDifficultyDc: 6,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: isTwoHand ? 2.2 : 1.1,
          suggestedRarityTier: 1,
        },
        suspiciousAuraHintZh: '朴素铁木锻制，无附魔灵光',
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect: 'neutral',
        trueRarity: 'common',
        trueStats: {
          equipmentSlot: isTwoHand ? 'two_hand' : 'main_hand',
          handedness: isTwoHand ? 'two_hand' : 'one_hand',
          weightKg: isTwoHand ? 2.2 : 1.1,
          suggestedRarityTier: 1,
        },
        passivePowers: [],
        otherworldInscriptionZh: '寻常铁匠铺日用素款',
      },
    });
  }

  const sizeM = Object.freeze([
    Math.max(0.01, Number((bounds.max.x - bounds.min.x).toFixed(4))),
    Math.max(0.01, Number((bounds.max.y - bounds.min.y).toFixed(4))),
    Math.max(0.01, Number((bounds.max.z - bounds.min.z).toFixed(4))),
  ]);
  const atomicTagList = [...new Set(tags.filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(t)))];
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze(atomicTagList.length ? atomicTagList : ['weapon']),
      mounts: Object.freeze([
        Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
        Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
      ]),
    }),
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    i18nKey: `pack.common_melee.weapons_tools.${id}.name`,
    i18nLoreKey: `pack.common_melee.weapons_tools.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    subKind,
    everydayStarterTier: 'common_everyday',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dryShell: true,
    dryShellOnly: true,
    standardId: weaponMeta?.standardId ?? 'weapon.melee',
    weaponClass: weaponMeta?.weaponClass ?? weaponClass ?? 'sword_1h',
    attackClass: weaponMeta?.attackClass ?? weaponClass ?? 'sword_1h',
    gripMode: weaponMeta?.gripMode ?? gripMode ?? 'one_hand',
    delivery: weaponMeta?.delivery ?? 'physical',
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
    ...(weaponMeta ? { weaponMeta, gripSocket: weaponMeta.gripSocket, tipPoint: weaponMeta.tipPoint } : {}),
    atomicSpec,
    ...(mod?.furnishingMeta ? { furnishingMeta: mod.furnishingMeta } : {}),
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
