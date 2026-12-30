/**
 * @file src/content/packs/props/common_repair_kits_and_notice_boards/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_repair_kits_and_notice_boards, 25 assets, wave COMMON-12).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './com_qst_chalk_tally_slate_small.js';
import * as _m1 from './com_qst_covered_crossroads_kiosk.js';
import * as _m2 from './com_qst_guild_slate_chalkboard.js';
import * as _m3 from './com_qst_harbor_manifest_board.js';
import * as _m4 from './com_qst_lantern_capped_mile_board.js';
import * as _m5 from './com_qst_market_decree_lectern.js';
import * as _m6 from './com_qst_roadside_bounty_post.js';
import * as _m7 from './com_qst_simple_plank_notice_board.js';
import * as _m8 from './com_qst_village_notice_board_roofed.js';
import * as _m9 from './com_qst_wall_hung_quest_board.js';
import * as _m10 from './com_qst_wax_seal_message_board.js';
import * as _m11 from './com_qst_wooden_suggestion_box.js';
import * as _m12 from './com_rep_armor_patch_crate.js';
import * as _m13 from './com_rep_blade_oil_cloth_set.js';
import * as _m14 from './com_rep_bowstring_wax_box.js';
import * as _m15 from './com_rep_coarse_whetstone_tray.js';
import * as _m16 from './com_rep_cobbler_repair_last.js';
import * as _m17 from './com_rep_crank_whetstone_stand.js';
import * as _m18 from './com_rep_field_anvil_stump.js';
import * as _m19 from './com_rep_hammer_tongs_bundle.js';
import * as _m20 from './com_rep_leather_repair_roll.js';
import * as _m21 from './com_rep_shield_strap_buckles.js';
import * as _m22 from './com_rep_tin_soldering_kit.js';
import * as _m23 from './com_rep_treadle_grindstone_bench.js';
import * as _m24 from './com_rep_wood_glue_pot_bench.js';

export const PACK_ID = 'pack_props_common_repair_kits_and_notice_boards';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["ArchitecturalBuildingBase","IsekaiRelicAndGuildArtifactBase","PlaceableInteriorFurnishingBase"]);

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
  {"idx":0,"id":"com_qst_chalk_tally_slate_small","name":"麻绳挂式记账石板","nameEn":"Hanging Rope-Loop Tally Slate","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.0781},"max":{"x":0.2188,"y":0.75,"z":0.0781}},"materialKeys":["timber","brass","plaster","stone","thatch"]},
  {"idx":1,"id":"com_qst_covered_crossroads_kiosk","name":"四柱十字路口布告亭","nameEn":"Four-Post Crossroads Notice Kiosk","category":"building","baseClass":"ArchitecturalBuildingBase","subKind":"building","vs":0.0625,"bounds":{"min":{"x":-1.125,"y":0,"z":-1.125},"max":{"x":1.125,"y":3,"z":1.125}},"materialKeys":["ashlar","stone","timber","iron","fabric","glaze","tile","brass"]},
  {"idx":2,"id":"com_qst_guild_slate_chalkboard","name":"木框公会粉笔任务板","nameEn":"Timber-Framed Guild Job Chalkboard","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"quest_notice_board","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.375},"max":{"x":0.625,"y":1.875,"z":0.375}},"materialKeys":["timber","iron","plaster","fabric","stone"]},
  {"idx":3,"id":"com_qst_harbor_manifest_board","name":"柏木码头船期布告板","nameEn":"Tarred-Oak Dock Manifest Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.75,"y":0,"z":-0.3125},"max":{"x":0.75,"y":1.75,"z":0.3125}},"materialKeys":["timber","glaze","thatch","fabric","iron","brass"]},
  {"idx":4,"id":"com_qst_lantern_capped_mile_board","name":"顶灯村庄路单牌柱","nameEn":"Lantern-Topped Village Waybill Post","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.2812},"max":{"x":0.4375,"y":2.3125,"z":0.2813}},"materialKeys":["stone","timber","fabric","glaze","brass","iron","glass"]},
  {"idx":5,"id":"com_qst_market_decree_lectern","name":"铁夹城镇公告讲台","nameEn":"Iron-Clipped Town Decree Lectern","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"decree_lectern","vs":0.0625,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.375},"max":{"x":0.4375,"y":1.5,"z":0.375}},"materialKeys":["ashlar","iron","timber","glaze","fabric","endgrain"]},
  {"idx":6,"id":"com_qst_roadside_bounty_post","name":"独柱路旁悬赏牌","nameEn":"Single-Post Roadside Bounty Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"quest_notice_board","vs":0.0625,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.2812},"max":{"x":0.4375,"y":2.1875,"z":0.2813}},"materialKeys":["stone","timber","fabric","iron","glaze","tile"]},
  {"idx":7,"id":"com_qst_simple_plank_notice_board","name":"粗木板村口招工牌","nameEn":"Rough Plank Village Job Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"quest_notice_board","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.375},"max":{"x":0.625,"y":1.875,"z":0.375}},"materialKeys":["timber","fabric","iron","thatch","endgrain"]},
  {"idx":8,"id":"com_qst_village_notice_board_roofed","name":"瓦棚村庄委托告示板","nameEn":"Shingled Village Quest Notice Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"quest_notice_board","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.4687},"max":{"x":1,"y":2.375,"z":0.4688}},"materialKeys":["stone","iron","timber","fabric","glaze","tile"]},
  {"idx":9,"id":"com_qst_wall_hung_quest_board","name":"壁挂旅店羊皮委托板","nameEn":"Wall-Hung Inn Quest Parchment Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"quest_notice_board","vs":0.0625,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.2187},"max":{"x":0.8125,"y":1.375,"z":0.2188}},"materialKeys":["timber","iron","brass","endgrain","fabric","glaze"]},
  {"idx":10,"id":"com_qst_wax_seal_message_board","name":"软木蜡封驿站信板","nameEn":"Cork & Wax-Seal Courier Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.2812},"max":{"x":0.6875,"y":1.875,"z":0.2813}},"materialKeys":["timber","brass","endgrain","fabric","glaze"]},
  {"idx":11,"id":"com_qst_wooden_suggestion_box","name":"加锁村民诉愿投递箱","nameEn":"Padlocked Village Petition Drop-Box","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.3437},"max":{"x":0.375,"y":1.5625,"z":0.3438}},"materialKeys":["stone","timber","brass","iron","fabric","glaze"]},
  {"idx":12,"id":"com_rep_armor_patch_crate","name":"甲片铆钉修补木箱","nameEn":"Riveted Armor-Patch Repair Crate","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.4375},"max":{"x":0.5625,"y":0.625,"z":0.4375}},"materialKeys":["timber","iron","forged_metal","fur","endgrain"]},
  {"idx":13,"id":"com_rep_blade_oil_cloth_set","name":"擦刃油布与钢刷组","nameEn":"Honing Oil Rag & Wire Brush Set","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"repair_kit","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.2812},"max":{"x":0.4063,"y":0.4688,"z":0.2813}},"materialKeys":["timber","endgrain","fabric","glaze","iron"]},
  {"idx":14,"id":"com_rep_bowstring_wax_box","name":"弓弦上蜡修箭盒","nameEn":"Pine Bowstring Waxing & Fletch Box","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.2187},"max":{"x":0.3125,"y":0.4688,"z":0.2188}},"materialKeys":["timber","glaze","feather","fabric","thatch","brass"]},
  {"idx":15,"id":"com_rep_coarse_whetstone_tray","name":"粗石磨刀槽托盘","nameEn":"Oiled Slate Whetstone & Honing Tray","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.1875},"max":{"x":0.4063,"y":0.2188,"z":0.1875}},"materialKeys":["timber","endgrain","stone","brass","ashlar"],"defaultRecipe":"quench_water"},
  {"idx":16,"id":"com_rep_cobbler_repair_last","name":"铁鞋楦修靴架","nameEn":"Iron Shoe-Last & Awl Repair Stand","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"repair_kit","vs":0.03125,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.2812},"max":{"x":0.375,"y":0.625,"z":0.2813}},"materialKeys":["endgrain","timber","iron","brass","fur"]},
  {"idx":17,"id":"com_rep_crank_whetstone_stand","name":"手摇磨刀石架","nameEn":"Hand-Crank Stone Whetstone Stand","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.4687},"max":{"x":0.4375,"y":1.125,"z":0.4688}},"materialKeys":["timber","endgrain","iron","stone"],"defaultRecipe":"quench_water"},
  {"idx":18,"id":"com_rep_field_anvil_stump","name":"便携树桩小铁砧","nameEn":"Compact Camp Anvil-On-Stump Kit","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.4375},"max":{"x":0.5,"y":0.9375,"z":0.4375}},"materialKeys":["timber","iron","endgrain","forged_metal"]},
  {"idx":19,"id":"com_rep_hammer_tongs_bundle","name":"麻绳捆锤钳修工具","nameEn":"Twine-Tied Hammer & Tongs Bundle","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"repair_tool_bundle","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1875},"max":{"x":0.3438,"y":0.2813,"z":0.1875}},"materialKeys":["thatch","iron","forged_metal","timber"]},
  {"idx":20,"id":"com_rep_leather_repair_roll","name":"展开皮质兵器修护卷","nameEn":"Unrolled Leather Weapon Repair Kit","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.25},"max":{"x":0.375,"y":0.1875,"z":0.25}},"materialKeys":["fur","iron","stone","brass"]},
  {"idx":21,"id":"com_rep_shield_strap_buckles","name":"备皮盾带扣具盒","nameEn":"Spare Leather Shield-Strap Kit","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"repair_kit","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.2812},"max":{"x":0.4063,"y":0.2188,"z":0.2813}},"materialKeys":["timber","endgrain","fur","iron","brass","forged_metal"]},
  {"idx":22,"id":"com_rep_tin_soldering_kit","name":"锡匠焊铁修补箱","nameEn":"Tinker Flux & Soldering Iron Box","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"repair_kit","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.2812},"max":{"x":0.4063,"y":0.5625,"z":0.2813}},"materialKeys":["iron","timber","glaze","endgrain","metal","brass"]},
  {"idx":23,"id":"com_rep_treadle_grindstone_bench","name":"脚踏松木砂轮磨刀凳","nameEn":"Foot-Treadle Pine Grindstone Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.375},"max":{"x":0.6875,"y":1.25,"z":0.375}},"materialKeys":["timber","iron","endgrain","stone"],"defaultRecipe":"quench_water"},
  {"idx":24,"id":"com_rep_wood_glue_pot_bench","name":"木工台虎钳修补凳","nameEn":"Carpentry Repair Vice & Glue Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"carpentry_repair_bench","vs":0.0625,"bounds":{"min":{"x":-0.8437,"y":0,"z":-0.5625},"max":{"x":0.8438,"y":1.0625,"z":0.5625}},"materialKeys":["timber","endgrain","iron","brass","forged_metal"],"defaultRecipe":"hide_wood_glue"},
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
    : "__NAME__（__NAME_EN__），城镇铁匠铺、营地与村口常见的整备修缮器具与任务告示牌。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        buildingRole: 'civic_utility',
        polityId: 'kingdom_morningstar',
        stories: 1,
        footprintW: Math.max(2, Math.ceil(sizeX)),
        footprintD: Math.max(2, Math.ceil(sizeZ)),
        heightM: Math.max(2.0, sizeY),
        voxelSize: vs,
      });
    }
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
    i18nKey: `pack.common_repair_notice.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_repair_notice.furnishings.${id}.lore`,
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
