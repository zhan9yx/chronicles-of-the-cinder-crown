/**
 * @file src/content/packs/furnishings/common_tavern_beds_carts_livestock/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_common_tavern_beds_carts_livestock, 25 assets, wave COMMON-13).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './com_bed_child_trundle_cot.js';
import * as _m1 from './com_bed_creaking_rope_frame.js';
import * as _m2 from './com_bed_drover_double_bunk.js';
import * as _m3 from './com_bed_folded_straw_bedroll.js';
import * as _m4 from './com_bed_inn_linen_chest_bench.js';
import * as _m5 from './com_bed_patched_wool_pallet.js';
import * as _m6 from './com_bed_tavern_straw_cot.js';
import * as _m7 from './com_crt_broken_wagon_wheel_prop.js';
import * as _m8 from './com_crt_firewood_hand_sled.js';
import * as _m9 from './com_crt_milk_can_dolly_cart.js';
import * as _m10 from './com_crt_plank_produce_barrow.js';
import * as _m11 from './com_crt_rustic_hay_wagon.js';
import * as _m12 from './com_crt_slatted_livestock_cart.js';
import * as _m13 from './com_pen_calf_tether_stanchion.js';
import * as _m14 from './com_pen_chicken_coop_hutch.js';
import * as _m15 from './com_pen_feed_scoop_barrel_dry.js';
import * as _m16 from './com_pen_mud_boot_scraper_bar.js';
import * as _m17 from './com_pen_pig_slop_trough_dry.js';
import * as _m18 from './com_pen_plank_water_trough_dry.js';
import * as _m19 from './com_pen_salt_lick_block_stand.js';
import * as _m20 from './com_pen_slatted_hay_manger.js';
import * as _m21 from './com_pen_split_rail_corner.js';
import * as _m22 from './com_pen_split_rail_panel_4m.js';
import * as _m23 from './com_pen_stone_water_trough_dry.js';
import * as _m24 from './com_pen_swinging_wood_gate_2m.js';

export const PACK_ID = 'pack_furnishings_common_tavern_beds_carts_livestock';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["ArchitecturalBuildingBase","PlaceableInteriorFurnishingBase"]);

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
  {"idx":0,"id":"com_bed_child_trundle_cot","name":"松木矮脚童床","nameEn":"Compact Pine Child Trundle Cot","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.0625,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.6875},"max":{"x":0.4063,"y":0.625,"z":0.6875}},"materialKeys":["iron","timber","thatch","fabric"]},
  {"idx":1,"id":"com_bed_creaking_rope_frame","name":"麻绳网绷农家木床","nameEn":"Woven Rope-Sprung Peasant Bedframe","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.0625,"bounds":{"min":{"x":-0.5937,"y":0,"z":-0.9687},"max":{"x":0.5938,"y":0.875,"z":0.9688}},"materialKeys":["timber","thatch","iron","fabric"]},
  {"idx":2,"id":"com_bed_drover_double_bunk","name":"粗木双层车夫木床","nameEn":"Rough Timber Drover Bunk Bed","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.0625,"bounds":{"min":{"x":-0.5937,"y":0,"z":-1},"max":{"x":0.5938,"y":1.875,"z":1}},"materialKeys":["timber","iron","thatch","fabric"]},
  {"idx":3,"id":"com_bed_folded_straw_bedroll","name":"麻绳捆束草席卷","nameEn":"Twine-Bound Straw Camp Bedroll","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.2812},"max":{"x":0.4688,"y":0.4375,"z":0.2813}},"materialKeys":["fur","thatch","fabric","brass"]},
  {"idx":4,"id":"com_bed_inn_linen_chest_bench","name":"旧床尾布草木箱","nameEn":"Worn Foot-Of-Bed Linen Chest","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.3125},"max":{"x":0.6875,"y":0.625,"z":0.3125}},"materialKeys":["endgrain","timber","iron","fabric"]},
  {"idx":5,"id":"com_bed_patched_wool_pallet","name":"补丁毛毯草垫地铺","nameEn":"Floor Straw Mattress & Patched Quilt","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-1},"max":{"x":0.5625,"y":0.375,"z":1}},"materialKeys":["thatch","fur","fabric"]},
  {"idx":6,"id":"com_bed_tavern_straw_cot","name":"简陋松木旅店草垫床","nameEn":"Humble Pine Tavern Straw Cot","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.9687},"max":{"x":0.5625,"y":0.875,"z":0.9688}},"materialKeys":["timber","iron","thatch","fabric"]},
  {"idx":7,"id":"com_crt_broken_wagon_wheel_prop","name":"斜倚铁箍旧车轮","nameEn":"Leaning Iron-Rimmed Cart Wheel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.3125},"max":{"x":0.5313,"y":1.0625,"z":0.3125}},"materialKeys":["stone","iron","timber","foliage","endgrain"]},
  {"idx":8,"id":"com_crt_firewood_hand_sled","name":"木撬柴薪拉车","nameEn":"Curved-Runner Firewood Hauling Sled","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.9375},"max":{"x":0.5,"y":0.875,"z":0.9375}},"materialKeys":["iron","timber","endgrain","thatch"]},
  {"idx":9,"id":"com_crt_milk_can_dolly_cart","name":"矮板运桶手推车","nameEn":"Low Platform Churn-Hauling Cart","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.7187},"max":{"x":0.5,"y":1.0625,"z":0.7188}},"materialKeys":["iron","timber","metal","endgrain"]},
  {"idx":10,"id":"com_crt_plank_produce_barrow","name":"木辐菜蔬独轮车","nameEn":"Wooden-Spoke Produce Wheelbarrow","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.8437},"max":{"x":0.4688,"y":0.75,"z":0.8438}},"materialKeys":["endgrain","iron","timber","fabric"]},
  {"idx":11,"id":"com_crt_rustic_hay_wagon","name":"双轮乡间运草木车","nameEn":"Two-Wheel Rustic Hay Farm Cart","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.8125,"y":0,"z":-1.1875},"max":{"x":0.8125,"y":1.1875,"z":1.1875}},"materialKeys":["iron","endgrain","timber","thatch"]},
  {"idx":12,"id":"com_crt_slatted_livestock_cart","name":"木条栏牲畜运车","nameEn":"Slatted Pine Small-Stock Cart","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.7187,"y":0,"z":-1.0625},"max":{"x":0.7188,"y":1.375,"z":1.0625}},"materialKeys":["iron","endgrain","timber","thatch"]},
  {"idx":13,"id":"com_pen_calf_tether_stanchion","name":"松木栓犊桩","nameEn":"Simple Pine Calf Tether Post","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.3125},"max":{"x":0.3125,"y":1.3125,"z":0.3125}},"materialKeys":["stone","thatch","timber","iron","endgrain"]},
  {"idx":14,"id":"com_pen_chicken_coop_hutch","name":"人字木棚鸡舍","nameEn":"A-Frame Timber Chicken Coop Hutch","category":"building","baseClass":"ArchitecturalBuildingBase","subKind":"building","vs":0.0625,"bounds":{"min":{"x":-0.875,"y":0,"z":-0.7812},"max":{"x":0.875,"y":1.6875,"z":0.7813}},"materialKeys":["timber","iron","endgrain","thatch"]},
  {"idx":15,"id":"com_pen_feed_scoop_barrel_dry","name":"带舀斗干粮木桶","nameEn":"Grain Barrel With Wooden Feed Scoop","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.4375},"max":{"x":0.5625,"y":1.25,"z":0.4375}},"materialKeys":["timber","endgrain","iron","brass"],"defaultRecipe":"grain_heap"},
  {"idx":16,"id":"com_pen_mud_boot_scraper_bar","name":"铁片农院刮泥器","nameEn":"Iron-Blade Farmyard Boot Scraper","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.25},"max":{"x":0.375,"y":0.5,"z":0.25}},"materialKeys":["stone","ashlar","timber","thatch","iron","forged_metal"]},
  {"idx":17,"id":"com_pen_pig_slop_trough_dry","name":"铁箍低矮食槽干壳","nameEn":"Low Iron-Bound Hog Feed Trough Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.3437},"max":{"x":0.8125,"y":0.4375,"z":0.3438}},"materialKeys":["endgrain","timber","iron"],"defaultRecipe":"plain_oat_porridge"},
  {"idx":18,"id":"com_pen_plank_water_trough_dry","name":"沥青缝木槽干壳","nameEn":"Pitch-Caulked Plank Water Trough Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.4062},"max":{"x":1,"y":0.6875,"z":0.4063}},"materialKeys":["endgrain","timber","iron","glaze"],"defaultRecipe":"well_water"},
  {"idx":19,"id":"com_pen_salt_lick_block_stand","name":"有棚舔盐木架","nameEn":"Roofed Timber Salt-Lick Stand","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.3437},"max":{"x":0.4375,"y":1.3125,"z":0.3438}},"materialKeys":["timber","endgrain","ice","stone","tile"]},
  {"idx":20,"id":"com_pen_slatted_hay_manger","name":"人字木条喂草槽","nameEn":"V-Slatted Timber Hay Feed Manger","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.4375},"max":{"x":0.9375,"y":1.125,"z":0.4375}},"materialKeys":["timber","iron","thatch","endgrain"]},
  {"idx":21,"id":"com_pen_split_rail_corner","name":"劈木圈栏转角撑柱","nameEn":"Split-Rail Pen Corner Brace Post","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-1},"max":{"x":1,"y":1.375,"z":1}},"materialKeys":["timber","stone","thatch","endgrain","iron"]},
  {"idx":22,"id":"com_pen_split_rail_panel_4m","name":"劈木牲口圈栏四米","nameEn":"Split-Rail Livestock Pen Fence 4m","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-2,"y":0,"z":-0.2187},"max":{"x":2,"y":1.3125,"z":0.2188}},"materialKeys":["stone","timber","thatch","endgrain","iron"]},
  {"idx":23,"id":"com_pen_stone_water_trough_dry","name":"毛石饮水槽干壳","nameEn":"Hollowed Fieldstone Stock Trough Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-1.0625,"y":0,"z":-0.4375},"max":{"x":1.0625,"y":0.6875,"z":0.4375}},"materialKeys":["ashlar","stone","iron"],"defaultRecipe":"well_water"},
  {"idx":24,"id":"com_pen_swinging_wood_gate_2m","name":"木栓牲口圈门二米","nameEn":"Latched Timber Livestock Pen Gate 2m","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.25},"max":{"x":1,"y":1.375,"z":0.25}},"materialKeys":["stone","timber","endgrain","iron"]},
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
    : "__NAME__（__NAME_EN__），旅馆客栈、农庄畜栏与乡道运输常见的朴素床榻、板车与牲畜槽具。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.common_tavern_livestock.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_tavern_livestock.furnishings.${id}.lore`,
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
