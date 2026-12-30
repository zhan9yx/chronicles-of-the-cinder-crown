/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_weapons_tools_common_everyday_tools, 30 assets, wave COMMON-07).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './prop_univ_carved_wooden_spoon.js';
import * as _m1 from './prop_univ_chipped_whetstone_bar.js';
import * as _m2 from './prop_univ_chopping_board_scarred.js';
import * as _m3 from './prop_univ_cobbler_leather_awl.js';
import * as _m4 from './prop_univ_copper_watering_can.js';
import * as _m5 from './prop_univ_hand_grain_scoop.js';
import * as _m6 from './prop_univ_iron_hearth_poker.js';
import * as _m7 from './prop_univ_iron_shears_wool.js';
import * as _m8 from './prop_univ_masonry_trowel.js';
import * as _m9 from './prop_univ_plain_iron_fork.js';
import * as _m10 from './prop_univ_plumb_bob_line.js';
import * as _m11 from './prop_univ_rolled_parchment_kit.js';
import * as _m12 from './prop_univ_rolling_pin_wood.js';
import * as _m13 from './prop_univ_twine_spool_wooden.js';
import * as _m14 from './prop_univ_wooden_nail_box.js';
import * as _m15 from './prop_univ_wooden_soup_ladle.js';
import * as _m16 from './wpn_univ_blacksmith_flat_tongs.js';
import * as _m17 from './wpn_univ_bow_frame_handsaw.js';
import * as _m18 from './wpn_univ_curved_hand_sickle.js';
import * as _m19 from './wpn_univ_heavy_wood_mallet.js';
import * as _m20 from './wpn_univ_iron_garden_hoe.js';
import * as _m21 from './wpn_univ_iron_round_shovel.js';
import * as _m22 from './wpn_univ_iron_soil_rake.js';
import * as _m23 from './wpn_univ_plain_carpenter_hammer.js';
import * as _m24 from './wpn_univ_plain_iron_pickaxe.js';
import * as _m25 from './wpn_univ_rough_wooden_rake.js';
import * as _m26 from './wpn_univ_square_flat_spade.js';
import * as _m27 from './wpn_univ_stiff_bristle_push_broom.js';
import * as _m28 from './wpn_univ_twig_straw_broom.js';
import * as _m29 from './wpn_univ_wood_chisel_plain.js';

export const PACK_ID = 'pack_weapons_tools_common_everyday_tools';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase","MonsterCulinaryIngredientAndDishBase"]);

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
  {"idx":0,"id":"prop_univ_carved_wooden_spoon","name":"粗雕圆木餐勺","nameEn":"Carved Wooden Spoon","category":"dish_tableware","baseClass":"MonsterCulinaryIngredientAndDishBase","subKind":"kitchen_tool","vs":0.005,"bounds":{"min":{"x":-0.11,"y":0,"z":-0.0325},"max":{"x":0.11,"y":0.03,"z":0.0325}},"materialKeys":["timber","endgrain"]},
  {"idx":1,"id":"prop_univ_chipped_whetstone_bar","name":"崩角细砂磨刀石","nameEn":"Chipped Whetstone Block","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_prop","vs":0.00625,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.0438},"max":{"x":0.1125,"y":0.0688,"z":0.0437}},"materialKeys":["stone","soil"]},
  {"idx":2,"id":"prop_univ_chopping_board_scarred","name":"刀痕厚木切菜板","nameEn":"Scarred Wooden Chopping Board","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"kitchen_tool","vs":0.008,"bounds":{"min":{"x":-0.208,"y":0,"z":-0.136},"max":{"x":0.208,"y":0.072,"z":0.136}},"materialKeys":["timber","endgrain"]},
  {"idx":3,"id":"prop_univ_cobbler_leather_awl","name":"木柄皮匠铁锥","nameEn":"Cobbler Leather Awl","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.005,"bounds":{"min":{"x":-0.0825,"y":0,"z":-0.025},"max":{"x":0.0825,"y":0.05,"z":0.025}},"materialKeys":["timber","iron"]},
  {"idx":4,"id":"prop_univ_copper_watering_can","name":"素铜长嘴浇水壶","nameEn":"Plain Copper Watering Can","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"farm_tool","vs":0.008,"bounds":{"min":{"x":-0.212,"y":0,"z":-0.088},"max":{"x":0.212,"y":0.304,"z":0.088}},"materialKeys":["brass","iron"],"defaultRecipe":"well_water"},
  {"idx":5,"id":"prop_univ_hand_grain_scoop","name":"木质铲形量粮斗","nameEn":"Wooden Grain Scoop","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"farm_tool","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.172},"max":{"x":0.072,"y":0.104,"z":0.172}},"materialKeys":["timber","endgrain"]},
  {"idx":6,"id":"prop_univ_iron_hearth_poker","name":"铁匠扭柄拨火棍","nameEn":"Plain Iron Hearth Poker","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.008,"bounds":{"min":{"x":-0.376,"y":0,"z":-0.06},"max":{"x":0.376,"y":0.032,"z":0.06}},"materialKeys":["iron","forged_metal"]},
  {"idx":7,"id":"prop_univ_iron_shears_wool","name":"弹簧剪毛铁剪刀","nameEn":"Plain Iron Wool Shears","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.00625,"bounds":{"min":{"x":-0.1406,"y":0,"z":-0.05},"max":{"x":0.1406,"y":0.0188,"z":0.05}},"materialKeys":["iron","forged_metal"]},
  {"idx":8,"id":"prop_univ_masonry_trowel","name":"泥瓦匠尖铁抹刀","nameEn":"Plain Masonry Trowel","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.00625,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.0563},"max":{"x":0.1375,"y":0.0563,"z":0.0562}},"materialKeys":["iron","timber"]},
  {"idx":9,"id":"prop_univ_plain_iron_fork","name":"双齿铁制餐叉","nameEn":"Plain Two-Prong Iron Fork","category":"dish_tableware","baseClass":"MonsterCulinaryIngredientAndDishBase","subKind":"kitchen_tool","vs":0.005,"bounds":{"min":{"x":-0.0975,"y":0,"z":-0.0175},"max":{"x":0.0975,"y":0.025,"z":0.0175}},"materialKeys":["iron","timber"]},
  {"idx":10,"id":"prop_univ_plumb_bob_line","name":"黄铜绳坠铅垂线","nameEn":"Plumb Bob & Hemp Line","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.005,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.0325},"max":{"x":0.08,"y":0.05,"z":0.0325}},"materialKeys":["brass","fabric"]},
  {"idx":11,"id":"prop_univ_rolled_parchment_kit","name":"粗木尺与墨管","nameEn":"Wood Ruler & Ink Tube","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.00625,"bounds":{"min":{"x":-0.1625,"y":0,"z":-0.0813},"max":{"x":0.1625,"y":0.0938,"z":0.0813}},"materialKeys":["timber","fabric","glass"]},
  {"idx":12,"id":"prop_univ_rolling_pin_wood","name":"粗木双柄擀面杖","nameEn":"Plain Wooden Rolling Pin","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"kitchen_tool","vs":0.00625,"bounds":{"min":{"x":-0.2125,"y":0,"z":-0.0375},"max":{"x":0.2125,"y":0.0813,"z":0.0375}},"materialKeys":["timber","endgrain"]},
  {"idx":13,"id":"prop_univ_twine_spool_wooden","name":"缠麻绳木线轴","nameEn":"Wooden Hemp Twine Spool","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0656},"max":{"x":0.0813,"y":0.175,"z":0.0656}},"materialKeys":["timber","fabric"]},
  {"idx":14,"id":"prop_univ_wooden_nail_box","name":"木盒装散铁钉","nameEn":"Wooden Box of Iron Nails","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"workshop_prop","vs":0.00625,"bounds":{"min":{"x":-0.1313,"y":0,"z":-0.0875},"max":{"x":0.1312,"y":0.1313,"z":0.0875}},"materialKeys":["timber","iron"]},
  {"idx":15,"id":"prop_univ_wooden_soup_ladle","name":"长柄整木汤勺","nameEn":"Carved Wooden Ladle","category":"dish_tableware","baseClass":"MonsterCulinaryIngredientAndDishBase","subKind":"kitchen_tool","vs":0.00625,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.0469},"max":{"x":0.15,"y":0.0875,"z":0.0469}},"materialKeys":["timber","endgrain"]},
  {"idx":16,"id":"wpn_univ_blacksmith_flat_tongs","name":"铁匠扁口长火钳","nameEn":"Blacksmith Flat Tongs","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0219},"max":{"x":0.0469,"y":0.6188,"z":0.0219}},"materialKeys":["forged_metal","iron"],"weaponClass":"tool_craft","gripMode":"one_hand"},
  {"idx":17,"id":"wpn_univ_bow_frame_handsaw","name":"木架拉绳手锯","nameEn":"Bow-Frame Hand Saw","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.008,"bounds":{"min":{"x":-0.12,"y":0,"z":-0.012},"max":{"x":0.12,"y":0.656,"z":0.012}},"materialKeys":["timber","iron","fabric"],"weaponClass":"tool_craft","gripMode":"one_hand"},
  {"idx":18,"id":"wpn_univ_curved_hand_sickle","name":"弯刃收割小镰刀","nameEn":"Curved Iron Hand Sickle","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.00625,"bounds":{"min":{"x":-0.1219,"y":0,"z":-0.0156},"max":{"x":0.1219,"y":0.4125,"z":0.0156}},"materialKeys":["iron","timber"],"weaponClass":"tool_gather","gripMode":"one_hand"},
  {"idx":19,"id":"wpn_univ_heavy_wood_mallet","name":"硬木方头敲锤","nameEn":"Carved Wooden Mallet","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.00625,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0375},"max":{"x":0.075,"y":0.3375,"z":0.0375}},"materialKeys":["timber","endgrain"],"weaponClass":"tool_craft","gripMode":"one_hand"},
  {"idx":20,"id":"wpn_univ_iron_garden_hoe","name":"长柄除草铁锄","nameEn":"Iron Garden Hoe","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.08},"max":{"x":0.088,"y":1.4,"z":0.08}},"materialKeys":["iron","timber"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":21,"id":"wpn_univ_iron_round_shovel","name":"木柄铁头圆锹","nameEn":"Wooden-Handled Iron Shovel","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.104,"y":0,"z":-0.024},"max":{"x":0.104,"y":1.32,"z":0.024}},"materialKeys":["iron","timber","endgrain"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":22,"id":"wpn_univ_iron_soil_rake","name":"铁齿翻土短耙","nameEn":"Iron-Tine Garden Rake","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.172,"y":0,"z":-0.04},"max":{"x":0.172,"y":1.44,"z":0.04}},"materialKeys":["iron","timber"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":23,"id":"wpn_univ_plain_carpenter_hammer","name":"木工羊角铁锤","nameEn":"Plain Iron Claw Hammer","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0219},"max":{"x":0.0813,"y":0.3625,"z":0.0219}},"materialKeys":["forged_metal","timber"],"weaponClass":"tool_craft","gripMode":"one_hand"},
  {"idx":24,"id":"wpn_univ_plain_iron_pickaxe","name":"素铁双尖采掘镐","nameEn":"Plain Iron Pickaxe","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.22,"y":0,"z":-0.048},"max":{"x":0.22,"y":0.92,"z":0.048}},"materialKeys":["forged_metal","timber","endgrain"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":25,"id":"wpn_univ_rough_wooden_rake","name":"粗木齿晒谷长耙","nameEn":"Rough Wooden Hay Rake","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.224,"y":0,"z":-0.056},"max":{"x":0.224,"y":1.496,"z":0.056}},"materialKeys":["timber","endgrain"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":26,"id":"wpn_univ_square_flat_spade","name":"平口挖土铁铲","nameEn":"Flat Square Garden Spade","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.096,"y":0,"z":-0.024},"max":{"x":0.096,"y":1.232,"z":0.024}},"materialKeys":["iron","timber","soil"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":27,"id":"wpn_univ_stiff_bristle_push_broom","name":"硬毛木板推扫","nameEn":"Stiff Bristle Push Broom","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.008,"bounds":{"min":{"x":-0.192,"y":0,"z":-0.032},"max":{"x":0.192,"y":1.424,"z":0.032}},"materialKeys":["timber","thatch","iron"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":28,"id":"wpn_univ_twig_straw_broom","name":"扎枝稻草扫帚","nameEn":"Twig & Straw Broom","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_gather","vs":0.008,"bounds":{"min":{"x":-0.12,"y":0,"z":-0.048},"max":{"x":0.12,"y":1.384,"z":0.048}},"materialKeys":["thatch","timber","fabric"],"weaponClass":"tool_gather","gripMode":"two_hand"},
  {"idx":29,"id":"wpn_univ_wood_chisel_plain","name":"木柄平口凿子","nameEn":"Plain Iron Wood Chisel","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"tool_craft","vs":0.005,"bounds":{"min":{"x":-0.0175,"y":0,"z":-0.0175},"max":{"x":0.0175,"y":0.28,"z":0.0175}},"materialKeys":["iron","timber","brass"],"weaponClass":"tool_craft","gripMode":"one_hand"},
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
    : "__NAME__（__NAME_EN__），农庄、作坊与灶房不可或缺的朴素铁木手工器具。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    if (baseClass === 'MonsterCulinaryIngredientAndDishBase') {
      return new MonsterCulinaryIngredientAndDishBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        tags: [...tags],
        icon: iconRecipe.recipeId,
        entryKind: 'dish',
        sourceMonsterIds: [],
        anatomicalPartId: 'everyday_utensil',
        prepRequirements: [
          {
            stepId: `${id}_prep`,
            method: 'hearth_prep',
            labelZh: '日常备料与餐具清理',
            checkSkill: 'survival',
            checkDc: 6,
            mandatoryForEdibility: false,
            failurePenaltyType: 'plain_flavor',
            failureDescZh: '寻常素朴但实用可靠',
          },
        ],
        cookwareAndHeatSpec: {
          cookwareType: 'tableware_vessel',
          heatLevel: 'ambient',
          cookDurationSec: 5,
          requiredIngredients: [],
          optionalSeasonings: [],
        },
        nutritionAndBuffs: {
          caloriesKcal: 10,
          satietyRestore: 1,
          hpRestore: 0,
          manaRestore: 0,
          durationMinutes: 5,
          statModifiers: {},
          resistancesGranted: [],
          statusCures: [],
          wellFedBuffId: `buff_${id}`,
          wellFedBuffNameZh: '粗茶淡饭',
        },
        companionTastingHooks: {},
        defaultTastingLineZh: `这件${name}是农家灶头最寻常的实用器物。`,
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
    i18nKey: `pack.common_tools.weapons_tools.${id}.name`,
    i18nLoreKey: `pack.common_tools.weapons_tools.${id}.lore`,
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
