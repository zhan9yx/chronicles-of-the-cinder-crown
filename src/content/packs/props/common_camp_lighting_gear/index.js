/**
 * @file src/content/packs/props/common_camp_lighting_gear/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_common_camp_lighting_gear, 25 assets, wave COMMON-08).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './prop_univ_bindle_cloth_stick.js';
import * as _m1 from './prop_univ_burlap_travel_sack.js';
import * as _m2 from './prop_univ_canteen_strap_rack.js';
import * as _m3 from './prop_univ_canvas_tarp_rolled.js';
import * as _m4 from './prop_univ_charcoal_brazier_pan.js';
import * as _m5 from './prop_univ_clay_oil_lamp_dish.js';
import * as _m6 from './prop_univ_firewood_twigs_bundle.js';
import * as _m7 from './prop_univ_flint_steel_tinderbox.js';
import * as _m8 from './prop_univ_folded_wool_blanket.js';
import * as _m9 from './prop_univ_hemp_rope_coil.js';
import * as _m10 from './prop_univ_humble_wire_lantern.js';
import * as _m11 from './prop_univ_iron_bail_bucket.js';
import * as _m12 from './prop_univ_open_burlap_grain_sack.js';
import * as _m13 from './prop_univ_plain_tin_oil_flask.js';
import * as _m14 from './prop_univ_plain_wooden_pail.js';
import * as _m15 from './prop_univ_rough_wool_blanket_roll.js';
import * as _m16 from './prop_univ_small_leather_satchel.js';
import * as _m17 from './prop_univ_tallow_candle_clay_saucer.js';
import * as _m18 from './prop_univ_tin_candle_holder.js';
import * as _m19 from './prop_univ_tin_mess_pot_lid.js';
import * as _m20 from './prop_univ_tripod_camp_kettle.js';
import * as _m21 from './prop_univ_wooden_tent_pegs.js';
import * as _m22 from './prop_univ_woven_straw_bed_mat.js';
import * as _m23 from './wpn_univ_pitch_wooden_torch.js';
import * as _m24 from './wpn_univ_simple_walking_cane.js';

export const PACK_ID = 'pack_props_common_camp_lighting_gear';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase","PlaceableInteriorFurnishingBase"]);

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
  {"idx":0,"id":"prop_univ_bindle_cloth_stick","name":"挑担花布行囊棒","nameEn":"Traveller Cloth Bindle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.0125,"bounds":{"min":{"x":-0.425,"y":0,"z":-0.1188},"max":{"x":0.425,"y":0.2625,"z":0.1188}},"materialKeys":["timber"]},
  {"idx":1,"id":"prop_univ_burlap_travel_sack","name":"扎口粗麻旅行袋","nameEn":"Burlap Travel Sack","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.0125,"bounds":{"min":{"x":-0.1938,"y":0,"z":-0.1688},"max":{"x":0.1938,"y":0.4375,"z":0.1688}},"materialKeys":["fabric","thatch"],"defaultRecipe":"grain_heap"},
  {"idx":2,"id":"prop_univ_canteen_strap_rack","name":"木钩挂式行囊架","nameEn":"Portable Wooden Gear Peg","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.0125,"bounds":{"min":{"x":-0.2687,"y":0,"z":-0.1313},"max":{"x":0.2688,"y":0.3375,"z":0.1313}},"materialKeys":["timber","iron"]},
  {"idx":3,"id":"prop_univ_canvas_tarp_rolled","name":"卷收粗帆布天幕","nameEn":"Rolled Canvas Tarp","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.0125,"bounds":{"min":{"x":-0.4,"y":0,"z":-0.1125},"max":{"x":0.4,"y":0.2125,"z":0.1125}},"materialKeys":["timber"]},
  {"idx":4,"id":"prop_univ_charcoal_brazier_pan","name":"粗铁便携小炭盆","nameEn":"Portable Iron Charcoal Pan","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting","vs":0.0125,"bounds":{"min":{"x":-0.2062,"y":0,"z":-0.1938},"max":{"x":0.2063,"y":0.2,"z":0.1938}},"materialKeys":["iron","soil"]},
  {"idx":5,"id":"prop_univ_clay_oil_lamp_dish","name":"双嘴素陶豆油灯","nameEn":"Plain Clay Wick Oil Lamp","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting","vs":0.00625,"bounds":{"min":{"x":-0.0938,"y":0,"z":-0.0781},"max":{"x":0.0938,"y":0.0813,"z":0.0781}},"materialKeys":["tile","fabric"],"defaultRecipe":"lamp_oil"},
  {"idx":6,"id":"prop_univ_firewood_twigs_bundle","name":"绑绳干枯引火枝","nameEn":"Tied Kindling Twigs Bundle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.0125,"bounds":{"min":{"x":-0.3,"y":0,"z":-0.0938},"max":{"x":0.3,"y":0.2375,"z":0.0938}},"materialKeys":["timber"]},
  {"idx":7,"id":"prop_univ_flint_steel_tinderbox","name":"打火石铁火镰盒","nameEn":"Flint & Steel Tinderbox","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0656},"max":{"x":0.0813,"y":0.1313,"z":0.0656}},"materialKeys":["iron","stone","thatch"]},
  {"idx":8,"id":"prop_univ_folded_wool_blanket","name":"折叠素灰毛毯","nameEn":"Folded Grey Wool Blanket","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.008,"bounds":{"min":{"x":-0.204,"y":0,"z":-0.148},"max":{"x":0.204,"y":0.096,"z":0.148}},"materialKeys":["fabric"]},
  {"idx":9,"id":"prop_univ_hemp_rope_coil","name":"盘卷粗麻绳索","nameEn":"Coiled Hemp Rope","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.008,"bounds":{"min":{"x":-0.164,"y":0,"z":-0.136},"max":{"x":0.164,"y":0.144,"z":0.136}},"materialKeys":["fabric","thatch"]},
  {"idx":10,"id":"prop_univ_humble_wire_lantern","name":"铁丝护网油灯","nameEn":"Humble Tin Wire Lantern","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.084},"max":{"x":0.084,"y":0.336,"z":0.084}},"materialKeys":["iron","glass"]},
  {"idx":11,"id":"prop_univ_iron_bail_bucket","name":"铁提梁厚木桶","nameEn":"Iron-Bail Water Bucket","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.0125,"bounds":{"min":{"x":-0.1625,"y":0,"z":-0.1625},"max":{"x":0.1625,"y":0.4,"z":0.1625}},"materialKeys":["timber","forged_metal"],"defaultRecipe":"quench_water"},
  {"idx":12,"id":"prop_univ_open_burlap_grain_sack","name":"敞口麻袋空壳","nameEn":"Open Burlap Grain Sack Shell","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.0125,"bounds":{"min":{"x":-0.1938,"y":0,"z":-0.1813},"max":{"x":0.1938,"y":0.375,"z":0.1812}},"materialKeys":["fabric","thatch"],"defaultRecipe":"grain_heap"},
  {"idx":13,"id":"prop_univ_plain_tin_oil_flask","name":"旧铁皮扁灯油壶","nameEn":"Plain Tin Oil Flask","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting_vessel","vs":0.00625,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0469},"max":{"x":0.075,"y":0.2125,"z":0.0469}},"materialKeys":["iron","glaze"],"defaultRecipe":"lamp_oil"},
  {"idx":14,"id":"prop_univ_plain_wooden_pail","name":"铁箍粗木水桶","nameEn":"Plain Wooden Pail","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.0125,"bounds":{"min":{"x":-0.1563,"y":0,"z":-0.1375},"max":{"x":0.1563,"y":0.3625,"z":0.1375}},"materialKeys":["timber","iron"],"defaultRecipe":"well_water"},
  {"idx":15,"id":"prop_univ_rough_wool_blanket_roll","name":"绑带粗毛卷毯","nameEn":"Rolled Rough Wool Blanket","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.008,"bounds":{"min":{"x":-0.224,"y":0,"z":-0.088},"max":{"x":0.224,"y":0.208,"z":0.088}},"materialKeys":["fabric","fur"]},
  {"idx":16,"id":"prop_univ_small_leather_satchel","name":"旧皮单肩药草包","nameEn":"Small Worn Leather Satchel","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.008,"bounds":{"min":{"x":-0.132,"y":0,"z":-0.084},"max":{"x":0.132,"y":0.24,"z":0.084}},"materialKeys":["fur","brass"]},
  {"idx":17,"id":"prop_univ_tallow_candle_clay_saucer","name":"陶碟牛油残蜡烛","nameEn":"Tallow Stub Candle in Clay Saucer","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting","vs":0.00625,"bounds":{"min":{"x":-0.0781,"y":0,"z":-0.075},"max":{"x":0.0781,"y":0.1125,"z":0.075}},"materialKeys":["tile","plaster"]},
  {"idx":18,"id":"prop_univ_tin_candle_holder","name":"旧铁皮单耳烛台","nameEn":"Plain Tin Saucer Candleholder","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"lighting","vs":0.00625,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0688},"max":{"x":0.0875,"y":0.1313,"z":0.0688}},"materialKeys":["iron","plaster"]},
  {"idx":19,"id":"prop_univ_tin_mess_pot_lid","name":"行旅铁皮焖锅","nameEn":"Plain Tin Camp Mess Pot","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.076},"max":{"x":0.1,"y":0.192,"z":0.076}},"materialKeys":["timber"],"defaultRecipe":"plain_oat_porridge"},
  {"idx":20,"id":"prop_univ_tripod_camp_kettle","name":"铁三角架吊空锅","nameEn":"Camp Tripod Iron Kettle","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_vessel","vs":0.0125,"bounds":{"min":{"x":-0.2313,"y":0,"z":-0.2125},"max":{"x":0.2313,"y":0.7,"z":0.2125}},"materialKeys":["timber"],"defaultRecipe":"simmering_herb_stew"},
  {"idx":21,"id":"prop_univ_wooden_tent_pegs","name":"麻绳捆木帐篷钉","nameEn":"Bundle of Wooden Tent Pegs","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.008,"bounds":{"min":{"x":-0.156,"y":0,"z":-0.068},"max":{"x":0.156,"y":0.112,"z":0.068}},"materialKeys":["timber","fabric"]},
  {"idx":22,"id":"prop_univ_woven_straw_bed_mat","name":"捆扎干稻草席","nameEn":"Rolled Woven Straw Mat","category":"prop","baseClass":"PlaceableInteriorFurnishingBase","subKind":"camp_gear","vs":0.0125,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.1125},"max":{"x":0.375,"y":0.225,"z":0.1125}},"materialKeys":["thatch","fabric"]},
  {"idx":23,"id":"wpn_univ_pitch_wooden_torch","name":"浸脂粗木火把","nameEn":"Pitch-Soaked Wooden Torch","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"lighting","vs":0.008,"bounds":{"min":{"x":-0.048,"y":0,"z":-0.052},"max":{"x":0.048,"y":0.544,"z":0.052}},"materialKeys":["timber","fabric","glaze"],"weaponClass":"wand","gripMode":"one_hand"},
  {"idx":24,"id":"wpn_univ_simple_walking_cane","name":"磨光橡木手杖","nameEn":"Simple Wooden Walking Cane","category":"weapon_tool","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"travel_gear","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.02},"max":{"x":0.084,"y":1.144,"z":0.02}},"materialKeys":["timber","endgrain","iron"],"weaponClass":"staff","gripMode":"one_hand"},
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
    : "__NAME__（__NAME_EN__），商队扎营与夜路巡行常备的朴素照明器、行囊与营具。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.common_camp_lighting.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_camp_lighting.furnishings.${id}.lore`,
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
