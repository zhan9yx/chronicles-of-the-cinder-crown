/**
 * @file src/content/packs/props/common_street_yard_clutter/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_street_yard_clutter, 26 assets, wave COMMON-10).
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
import * as _m0 from './bld_univ_slim_stone_bridge_pier.js';
import * as _m1 from './bld_univ_timber_mud_lean_to.js';
import * as _m2 from './prop_univ_chopping_stump_axe_block.js';
import * as _m3 from './prop_univ_covered_log_stack.js';
import * as _m4 from './prop_univ_empty_wooden_barrel_pair.js';
import * as _m5 from './prop_univ_firewood_log_pile.js';
import * as _m6 from './prop_univ_hanging_laundry_line.js';
import * as _m7 from './prop_univ_hitching_post_rail.js';
import * as _m8 from './prop_univ_laundry_wash_tub.js';
import * as _m9 from './prop_univ_lean_fence_gate_rough.js';
import * as _m10 from './prop_univ_leaning_wood_ladder.js';
import * as _m11 from './prop_univ_muddy_wood_wheelbarrow.js';
import * as _m12 from './prop_univ_plain_grain_bin.js';
import * as _m13 from './prop_univ_plain_notice_board.js';
import * as _m14 from './prop_univ_rough_hay_bale_stack.js';
import * as _m15 from './prop_univ_split_rail_fence_patch.js';
import * as _m16 from './prop_univ_stacked_burlap_sacks.js';
import * as _m17 from './prop_univ_stacked_roof_shingles.js';
import * as _m18 from './prop_univ_stone_drinking_trough.js';
import * as _m19 from './prop_univ_stone_well_curb_shell.js';
import * as _m20 from './prop_univ_weathered_stone_milestone.js';
import * as _m21 from './prop_univ_weathered_timber_cart_wheel.js';
import * as _m22 from './prop_univ_weathered_wood_signpost.js';
import * as _m23 from './prop_univ_wooden_sawhorse_pair.js';
import * as _m24 from './prop_univ_wooden_water_trough.js';
import * as _m25 from './prop_univ_yard_compost_frame.js';

export const PACK_ID = 'pack_props_common_street_yard_clutter';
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
  _m25,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"bld_univ_slim_stone_bridge_pier","name":"素石修长河心桥墩","nameEn":"Slim Sculpted Stone Mid-Stream Bridge Pier","category":"building","baseClass":"ArchitecturalBuildingBase","subKind":"modular_bridge_pier","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-2.625},"max":{"x":1,"y":4,"z":2.625}},"materialKeys":["ashlar","stone","iron"]},
  {"idx":1,"id":"bld_univ_timber_mud_lean_to","name":"泥木简易偏厦棚","nameEn":"Simple Timber-and-Mud Lean-To Shed","category":"building","baseClass":"ArchitecturalBuildingBase","subKind":"building","vs":0.0625,"bounds":{"min":{"x":-1.8125,"y":0,"z":-1.4063},"max":{"x":1.8125,"y":3.1875,"z":1.4063}},"materialKeys":["timber"]},
  {"idx":2,"id":"prop_univ_chopping_stump_axe_block","name":"劈柴厚树桩砧墩","nameEn":"Firewood Chopping Stump","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.33,"y":0,"z":-0.32},"max":{"x":0.33,"y":0.62,"z":0.32}},"materialKeys":["timber","endgrain","soil"]},
  {"idx":3,"id":"prop_univ_covered_log_stack","name":"油布盖棚劈柴垛","nameEn":"Tarp-Covered Log Stack","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.375},"max":{"x":0.8125,"y":1,"z":0.375}},"materialKeys":["timber","endgrain","fabric"]},
  {"idx":4,"id":"prop_univ_empty_wooden_barrel_pair","name":"旧铁箍空木桶对","nameEn":"Pair of Plain Empty Barrels","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.47,"y":0,"z":-0.28},"max":{"x":0.47,"y":0.86,"z":0.28}},"materialKeys":["timber","iron"],"defaultRecipe":"rain_water"},
  {"idx":5,"id":"prop_univ_firewood_log_pile","name":"码放劈柴圆木堆","nameEn":"Stacked Firewood Log Pile","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.3281},"max":{"x":0.625,"y":0.5313,"z":0.3281}},"materialKeys":["timber","endgrain"]},
  {"idx":6,"id":"prop_univ_hanging_laundry_line","name":"双杆晾晒粗麻绳","nameEn":"Hanging Laundry Line","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.02,"bounds":{"min":{"x":-1.04,"y":0,"z":-0.23},"max":{"x":1.04,"y":1.7,"z":0.23}},"materialKeys":["timber"]},
  {"idx":7,"id":"prop_univ_hitching_post_rail","name":"粗木系马铁环桩","nameEn":"Wooden Hitching Post & Rail","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.25},"max":{"x":0.9375,"y":1.125,"z":0.25}},"materialKeys":["timber","iron"]},
  {"idx":8,"id":"prop_univ_laundry_wash_tub","name":"木箍大号洗衣盆","nameEn":"Wooden Laundry Wash Tub","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.02,"bounds":{"min":{"x":-0.34,"y":0,"z":-0.34},"max":{"x":0.34,"y":0.46,"z":0.34}},"materialKeys":["timber"],"defaultRecipe":"wash_water"},
  {"idx":9,"id":"prop_univ_lean_fence_gate_rough","name":"歪斜木板矮院门","nameEn":"Rough Wooden Yard Gate","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.2188,"z":0.1875}},"materialKeys":["timber","iron"]},
  {"idx":10,"id":"prop_univ_leaning_wood_ladder","name":"靠墙粗木长梯","nameEn":"Plain Leaning Wooden Ladder","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.28,"y":0,"z":-0.27},"max":{"x":0.28,"y":2.16,"z":0.27}},"materialKeys":["timber","endgrain"]},
  {"idx":11,"id":"prop_univ_muddy_wood_wheelbarrow","name":"沾泥单轮木推车","nameEn":"Muddy Wooden Wheelbarrow","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.29,"y":0,"z":-0.68},"max":{"x":0.29,"y":0.58,"z":0.68}},"materialKeys":["timber","iron","soil"]},
  {"idx":12,"id":"prop_univ_plain_grain_bin","name":"带盖粗木粮囤箱","nameEn":"Plain Wooden Grain Bin","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.3906},"max":{"x":0.5625,"y":1.1875,"z":0.3906}},"materialKeys":["timber"],"defaultRecipe":"grain_heap"},
  {"idx":13,"id":"prop_univ_plain_notice_board","name":"粗木檐顶公告牌","nameEn":"Simple Wooden Notice Board","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.6563,"y":0,"z":-0.25},"max":{"x":0.6563,"y":1.9063,"z":0.25}},"materialKeys":["timber","tile","fabric"]},
  {"idx":14,"id":"prop_univ_rough_hay_bale_stack","name":"捆绳干草方垛堆","nameEn":"Stacked Bound Hay Bales","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.75,"y":0,"z":-0.5},"max":{"x":0.75,"y":1,"z":0.5}},"materialKeys":["thatch","fabric"]},
  {"idx":15,"id":"prop_univ_split_rail_fence_patch","name":"修补双杆裂木篱","nameEn":"Patched Split-Rail Wooden Fence","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-1.0625,"y":0,"z":-0.1719},"max":{"x":1.0625,"y":1.1563,"z":0.1719}},"materialKeys":["timber","endgrain","soil"]},
  {"idx":16,"id":"prop_univ_stacked_burlap_sacks","name":"码叠空粗麻袋堆","nameEn":"Stacked Burlap Sacks","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.02,"bounds":{"min":{"x":-0.42,"y":0,"z":-0.33},"max":{"x":0.42,"y":0.68,"z":0.33}},"materialKeys":["timber"]},
  {"idx":17,"id":"prop_univ_stacked_roof_shingles","name":"备用木瓦叠放垛","nameEn":"Stacked Spare Roof Shingles","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.44,"y":0,"z":-0.34},"max":{"x":0.44,"y":0.58,"z":0.34}},"materialKeys":["tile","timber"]},
  {"idx":18,"id":"prop_univ_stone_drinking_trough","name":"凿面石砌饮水槽","nameEn":"Hewn Stone Drinking Trough","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_vessel","vs":0.03125,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.3906},"max":{"x":0.8125,"y":0.6875,"z":0.3906}},"materialKeys":["stone","ashlar"],"defaultRecipe":"well_water"},
  {"idx":19,"id":"prop_univ_stone_well_curb_shell","name":"干石井圈无水壳","nameEn":"Dry Stone Well Curb Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_vessel","vs":0.0625,"bounds":{"min":{"x":-0.9688,"y":0,"z":-0.875},"max":{"x":0.9688,"y":2.3125,"z":0.875}},"materialKeys":["stone","ashlar","timber"],"defaultRecipe":"well_water"},
  {"idx":20,"id":"prop_univ_weathered_stone_milestone","name":"青苔风化界碑石","nameEn":"Weathered Stone Milestone","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"prop","vs":0.03125,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.25},"max":{"x":0.3125,"y":1.1563,"z":0.25}},"materialKeys":["timber"]},
  {"idx":21,"id":"prop_univ_weathered_timber_cart_wheel","name":"靠墙破旧木车轮","nameEn":"Weathered Wooden Cart Wheel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.48,"y":0,"z":-0.17},"max":{"x":0.48,"y":0.98,"z":0.17}},"materialKeys":["timber","iron"]},
  {"idx":22,"id":"prop_univ_weathered_wood_signpost","name":"风化双箭木路标","nameEn":"Weathered Wooden Signpost","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.4063},"max":{"x":0.4375,"y":2.125,"z":0.4063}},"materialKeys":["timber","iron","soil"]},
  {"idx":23,"id":"prop_univ_wooden_sawhorse_pair","name":"粗木双架锯马凳","nameEn":"Wooden Sawhorse Pair","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.02,"bounds":{"min":{"x":-0.52,"y":0,"z":-0.47},"max":{"x":0.52,"y":0.76,"z":0.47}},"materialKeys":["timber","endgrain"]},
  {"idx":24,"id":"prop_univ_wooden_water_trough","name":"挖空原木牲畜槽","nameEn":"Hollowed Timber Water Trough","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_vessel","vs":0.03125,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.3125},"max":{"x":0.8125,"y":0.625,"z":0.3125}},"materialKeys":["timber","endgrain","iron"],"defaultRecipe":"quench_water"},
  {"idx":25,"id":"prop_univ_yard_compost_frame","name":"粗木条堆肥框箱","nameEn":"Slatted Compost Frame","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"yard_clutter","vs":0.03125,"bounds":{"min":{"x":-0.6563,"y":0,"z":-0.625},"max":{"x":0.6563,"y":0.875,"z":0.625}},"materialKeys":["timber","soil","foliage"]},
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
    : "__NAME__（__NAME_EN__），村镇街角、农家院坝与渡口道旁常见的原木篱笆、柴堆与户外杂件。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    if (baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        functionalSlotType: category === 'furnishing' ? 'decor' : 'decor',
        footprintW: Math.max(1, Math.ceil(sizeX)),
        footprintD: Math.max(1, Math.ceil(sizeZ)),
        heightM: Math.max(0.25, sizeY),
        voxelSize: vs,
        purchaseCostGp: 4,
      });
    }
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        buildingRole: 'outbuilding',
        voxelSize: vs,
        stories: 1,
        hasDormers: false,
        hasChimney: false,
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
    i18nKey: `pack.common_street_yard.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_street_yard.furnishings.${id}.lore`,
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
