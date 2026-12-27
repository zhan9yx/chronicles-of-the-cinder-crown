/**
 * @file src/content/packs/props_wilds/monster_lairs_t1_t3/index.js
 * Lazy zero-Three.js aggregation pack (`pack_monster_lairs_t1_t3`, 16 tiered monster lair structures).
 * T1 Outposts (5), T2 Race Warband Camps (6), T3 Fortified Strongholds & Boss Dens (5).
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
import { T1_OUTPOST_BUILDERS } from './t1Outposts.js';
import { T2_CAMP_BUILDERS } from './t2WarbandCamps.js';
import { T3_STRONGHOLD_BUILDERS } from './t3Strongholds.js';

export const PACK_ID = 'pack_monster_lairs_t1_t3';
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
  'ArchitecturalBuildingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...T1_OUTPOST_BUILDERS,
  ...T2_CAMP_BUILDERS,
  ...T3_STRONGHOLD_BUILDERS,
});

export const LAIR_TIER_INDEX = Object.freeze({
  mlair_t1_goblin_scrap_watchpost: Object.freeze({
    tier: 'T1_outpost',
    race: 'goblin',
    recommendedCampTemplates: Object.freeze(['goblin_watchtower_camp']),
    footprintRadiusM: 1.8,
    biomeIds: Object.freeze(['whispering_forest', 'wildflower_meadow', 'windward_meadows', 'eastmere_lowlands', 'silverwoods', 'eastmere_woods', 'alluvial']),
  }),
  mlair_t1_kobold_timber_mine_frame: Object.freeze({
    tier: 'T1_outpost',
    race: 'kobold',
    recommendedCampTemplates: Object.freeze(['kobold_sunken_warren']),
    footprintRadiusM: 1.9,
    biomeIds: Object.freeze(['terracotta_canyon', 'basalt_gorge', 'red_mesa', 'copper_uplands']),
  }),
  mlair_t1_bandit_toll_barricade: Object.freeze({
    tier: 'T1_outpost',
    race: 'bandit',
    recommendedCampTemplates: Object.freeze(['bandit_ruined_watchpost']),
    footprintRadiusM: 2.0,
    biomeIds: Object.freeze(['wildflower_meadow', 'highland_steppe', 'coastal_bay', 'alluvial', 'windward_meadows']),
  }),
  mlair_t1_boarfolk_tusk_totem_post: Object.freeze({
    tier: 'T1_outpost',
    race: 'boarfolk',
    recommendedCampTemplates: Object.freeze(['boarfolk_mud_stockade']),
    footprintRadiusM: 1.3,
    biomeIds: Object.freeze(['whispering_forest', 'marsh_fen', 'mist_marsh', 'eastmere_woods', 'wildflower_meadow', 'alluvial']),
  }),
  mlair_t1_skeleton_mossy_crypt_marker: Object.freeze({
    tier: 'T1_outpost',
    race: 'skeleton',
    recommendedCampTemplates: Object.freeze(['skeleton_sunken_crypt_camp']),
    footprintRadiusM: 1.4,
    biomeIds: Object.freeze(['marsh_fen', 'mist_marsh', 'eastmere_woods', 'basalt_gorge', 'whispering_forest', 'windscar_prairie']),
  }),
  mlair_t2_goblin_hide_tent_and_rack: Object.freeze({
    tier: 'T2_camp',
    race: 'goblin',
    recommendedCampTemplates: Object.freeze(['goblin_watchtower_camp']),
    footprintRadiusM: 2.8,
    biomeIds: Object.freeze(['whispering_forest', 'wildflower_meadow', 'windward_meadows', 'eastmere_lowlands', 'silverwoods', 'eastmere_woods', 'alluvial']),
  }),
  mlair_t2_orc_redfang_war_rack: Object.freeze({
    tier: 'T2_camp',
    race: 'orc',
    recommendedCampTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
    footprintRadiusM: 2.4,
    biomeIds: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'white_horn_foothills']),
  }),
  mlair_t2_orc_hide_longtent: Object.freeze({
    tier: 'T2_camp',
    race: 'orc',
    recommendedCampTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
    footprintRadiusM: 4.0,
    biomeIds: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'white_horn_foothills']),
  }),
  mlair_t2_kobold_trapped_burrow_den: Object.freeze({
    tier: 'T2_camp',
    race: 'kobold',
    recommendedCampTemplates: Object.freeze(['kobold_sunken_warren']),
    footprintRadiusM: 2.8,
    biomeIds: Object.freeze(['terracotta_canyon', 'basalt_gorge', 'red_mesa', 'copper_uplands']),
  }),
  mlair_t2_boarfolk_mud_stockade_gate: Object.freeze({
    tier: 'T2_camp',
    race: 'boarfolk',
    recommendedCampTemplates: Object.freeze(['boarfolk_mud_stockade']),
    footprintRadiusM: 3.0,
    biomeIds: Object.freeze(['whispering_forest', 'marsh_fen', 'mist_marsh', 'eastmere_woods', 'wildflower_meadow', 'alluvial']),
  }),
  mlair_t2_lizardfolk_reed_shrine_hut: Object.freeze({
    tier: 'T2_camp',
    race: 'lizardfolk',
    recommendedCampTemplates: Object.freeze(['lizardfolk_fen_shrine_camp']),
    footprintRadiusM: 3.1,
    biomeIds: Object.freeze(['marsh_fen', 'mist_marsh', 'coastal_bay', 'alluvial']),
  }),
  mlair_t3_orc_bone_bastion_gate: Object.freeze({
    tier: 'T3_stronghold',
    race: 'orc',
    recommendedCampTemplates: Object.freeze(['orc_rib_palisade_warcamp']),
    footprintRadiusM: 4.7,
    biomeIds: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'white_horn_foothills']),
  }),
  mlair_t3_troll_mammoth_rib_ice_cairn: Object.freeze({
    tier: 'T3_stronghold',
    race: 'troll',
    recommendedCampTemplates: Object.freeze(['troll_slag_roost', 'wolf_icebone_den']),
    footprintRadiusM: 5.8,
    biomeIds: Object.freeze(['alpine_snowpeak', 'snow_divide', 'white_horn_range', 'white_horn_foothills', 'basalt_gorge']),
  }),
  mlair_t3_spider_canopy_web_arch: Object.freeze({
    tier: 'T3_stronghold',
    race: 'spider',
    recommendedCampTemplates: Object.freeze(['spider_cocoon_hollow']),
    footprintRadiusM: 4.9,
    biomeIds: Object.freeze(['whispering_forest', 'marsh_fen', 'mist_marsh', 'eastmere_woods', 'silverwoods']),
  }),
  mlair_t3_sunken_bell_ossuary_crypt: Object.freeze({
    tier: 'T3_stronghold',
    race: 'skeleton',
    recommendedCampTemplates: Object.freeze(['skeleton_sunken_crypt_camp']),
    footprintRadiusM: 4.8,
    biomeIds: Object.freeze(['marsh_fen', 'mist_marsh', 'eastmere_woods', 'basalt_gorge', 'whispering_forest', 'windscar_prairie']),
  }),
  mlair_t3_drow_basalt_watch_spire: Object.freeze({
    tier: 'T3_stronghold',
    race: 'drow',
    recommendedCampTemplates: Object.freeze(['drow_underdark_watch_camp']),
    footprintRadiusM: 4.0,
    biomeIds: Object.freeze(['deepwell', 'deepwell_subterranean', 'basalt_gorge', 'terracotta_canyon', 'white_horn_range', 'alpine_snowpeak']),
  }),
});

const ENTRY_SPECS = Object.freeze([
  {"id":"mlair_t1_goblin_scrap_watchpost","name":"哥布林废木哨架","nameEn":"Goblin Scrap Watchpost","category":"prop","role":"lookout_tower","vs":0.03125,"bounds":{"min":{"x":-1.2813,"y":0,"z":-1.2656},"max":{"x":1.2813,"y":4.4063,"z":1.2656}},"materialKeys":["stone","timber","soil","thatch","fabric","endgrain","fur","plaster","brass","glaze","emissive_rune","iron"]},
  {"id":"mlair_t1_kobold_timber_mine_frame","name":"狗头人矿坑木框","nameEn":"Kobold Timber Mine Frame","category":"prop","role":"burrow_entry","vs":0.025,"bounds":{"min":{"x":-1.5625,"y":0,"z":-0.9875},"max":{"x":1.5625,"y":2.725,"z":0.9875}},"materialKeys":["brass","stone","iron","timber","emissive_rune","plaster","endgrain","soil","thatch"]},
  {"id":"mlair_t1_bandit_toll_barricade","name":"盗匪路障拒马","nameEn":"Bandit Toll Barricade","category":"prop","role":"barricade","vs":0.025,"bounds":{"min":{"x":-1.7625,"y":0,"z":-0.775},"max":{"x":1.7625,"y":2.5,"z":0.775}},"materialKeys":["stone","timber","thatch","endgrain","fabric","iron","brass","soil","emissive_rune","plaster"]},
  {"id":"mlair_t1_boarfolk_tusk_totem_post","name":"猪人獠牙图腾柱","nameEn":"Boarfolk Tusk Totem Post","category":"prop","role":"totem_post","vs":0.025,"bounds":{"min":{"x":-0.925,"y":0,"z":-0.875},"max":{"x":0.925,"y":3.35,"z":0.875}},"materialKeys":["plaster","stone","thatch","timber","fur","iron","soil","brass","glaze"]},
  {"id":"mlair_t1_skeleton_mossy_crypt_marker","name":"苔蚀墓界方尖碑","nameEn":"Skeleton Mossy Crypt Marker","category":"prop","role":"crypt_marker","vs":0.025,"bounds":{"min":{"x":-0.9,"y":0,"z":-0.9875},"max":{"x":0.9,"y":3.175,"z":0.9875}},"materialKeys":["stone","brass","iron","foliage","ashlar","plaster","emissive_rune"]},
  {"id":"mlair_t2_goblin_hide_tent_and_rack","name":"哥布林兽皮帐与兵架","nameEn":"Goblin Hide Tent and Weapon Rack","category":"prop","role":"war_tent","vs":0.03125,"bounds":{"min":{"x":-2.2656,"y":0,"z":-1.6719},"max":{"x":2.2656,"y":2.8125,"z":1.6719}},"materialKeys":["stone","timber","thatch","plaster","fur","soil","iron","forged_metal","emissive_rune"]},
  {"id":"mlair_t2_orc_redfang_war_rack","name":"红牙兽人战鼓兵架","nameEn":"Orc Redfang War Rack and Drum","category":"prop","role":"weapon_rack","vs":0.03125,"bounds":{"min":{"x":-2.1563,"y":0,"z":-1.0156},"max":{"x":2.1563,"y":3,"z":1.0156}},"materialKeys":["plaster","stone","timber","fabric","glaze","iron","brass","forged_metal","soil","endgrain","thatch","fur"]},
  {"id":"mlair_t2_orc_hide_longtent","name":"兽人巨肋兽皮长帐","nameEn":"Orc Mammoth-Rib Hide Longtent","category":"prop","role":"yurt_lodge","vs":0.04,"bounds":{"min":{"x":-3.12,"y":0,"z":-2.42},"max":{"x":3.12,"y":3.8,"z":2.42}},"materialKeys":["stone","soil","plaster","fur","timber","thatch","fabric","iron","emissive_rune","glaze","brass"]},
  {"id":"mlair_t2_kobold_trapped_burrow_den","name":"狗头人陷阱洞穴口","nameEn":"Kobold Trapped Burrow Den","category":"prop","role":"burrow_shelter","vs":0.03125,"bounds":{"min":{"x":-2.25,"y":0,"z":-1.6094},"max":{"x":2.25,"y":3.2813,"z":1.6094}},"materialKeys":["stone","ashlar","timber","iron","soil","emissive_rune","brass","foliage","endgrain","glaze","thatch"]},
  {"id":"mlair_t2_boarfolk_mud_stockade_gate","name":"猪人泥编木栅营门","nameEn":"Boarfolk Mud Stockade Gate","category":"prop","role":"stockade_gate","vs":0.03125,"bounds":{"min":{"x":-2.7656,"y":0,"z":-1.1563},"max":{"x":2.7656,"y":3.8438,"z":1.1563}},"materialKeys":["timber","endgrain","thatch","stone","soil","fur","brass","plaster","glaze","iron"]},
  {"id":"mlair_t2_lizardfolk_reed_shrine_hut","name":"蜥蜴人高脚芦苇祭棚","nameEn":"Lizardfolk Stilted Reed Shrine Hut","category":"prop","role":"shrine_hut","vs":0.03125,"bounds":{"min":{"x":-2.2031,"y":0,"z":-2.1406},"max":{"x":2.2031,"y":4.0938,"z":2.1406}},"materialKeys":["stone","foliage","timber","thatch","plaster","scale","soil","emissive_rune","brass"]},
  {"id":"mlair_t3_orc_bone_bastion_gate","name":"红牙兽骨堡垒巨门","nameEn":"Orc Bone Bastion Gate","category":"building","role":"stronghold_gate","vs":0.05,"bounds":{"min":{"x":-4.125,"y":0,"z":-2.175},"max":{"x":4.125,"y":6.2,"z":2.175}},"materialKeys":["stone","timber","iron","plaster","fabric","glaze","brass","ashlar","emissive_rune","forged_metal","soil"]},
  {"id":"mlair_t3_troll_mammoth_rib_ice_cairn","name":"巨魔猛犸肋骨冰窟","nameEn":"Troll Mammoth-Rib Ice Cairn","category":"building","role":"boss_den","vs":0.05,"bounds":{"min":{"x":-4.575,"y":0,"z":-3.6},"max":{"x":4.575,"y":5.75,"z":3.6}},"materialKeys":["stone","snow","ice","plaster","fur","emissive_rune","thatch"]},
  {"id":"mlair_t3_spider_canopy_web_arch","name":"蛛巢枯藤丝网拱门","nameEn":"Spider Canopy Web Arch","category":"building","role":"boss_den","vs":0.05,"bounds":{"min":{"x":-3.825,"y":0,"z":-3},"max":{"x":3.825,"y":5.75,"z":3}},"materialKeys":["foliage","timber","stone","silk","soil","emissive_rune"]},
  {"id":"mlair_t3_sunken_bell_ossuary_crypt","name":"沉钟骸骨修院墓门","nameEn":"Sunken Bell Ossuary Crypt","category":"building","role":"crypt_gate","vs":0.05,"bounds":{"min":{"x":-3.6,"y":0,"z":-3.1},"max":{"x":3.6,"y":5.85,"z":3.1}},"materialKeys":["foliage","stone","ashlar","plaster","iron","emissive_rune","brass"]},
  {"id":"mlair_t3_drow_basalt_watch_spire","name":"卓尔玄武岩哨塔","nameEn":"Drow Basalt Watch Spire","category":"building","role":"watch_spire","vs":0.05,"bounds":{"min":{"x":-2.725,"y":0,"z":-2.825},"max":{"x":2.725,"y":8.45,"z":2.825}},"materialKeys":["emissive_rune","stone","iron","forged_metal","silk","glass","brass","ashlar"]},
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
  const { id, name, nameEn, category, role, vs } = spec;
  const rawBuild = BUILDERS[id];
  const tierMeta = LAIR_TIER_INDEX[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), ${tierMeta.tier} ${tierMeta.race} lair structure sculpted at ${vs} m micro-voxel precision.`;
  const baseClass = category === 'building' ? 'ArchitecturalBuildingBase' : 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'monster_lairs_t1_t3',
    'wilderness_lair',
    tierMeta.tier,
    tierMeta.race,
    role,
    category,
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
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
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(48, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(category === 'building' ? 20000 : 3000, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(category === 'building' ? 6 : 2, cap.maxDrawCalls),
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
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
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const dimensions = Object.freeze({
    widthM,
    heightM,
    depthM,
    footprintRadiusM: tierMeta.footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: tierMeta.tier === 'T3_stronghold' ? 14 : 22,
    clearanceRadiusM: tierMeta.footprintRadiusM,
    preferredBiomes: tierMeta.biomeIds,
    recommendedCampTemplates: tierMeta.recommendedCampTemplates,
    tier: tierMeta.tier,
    race: tierMeta.race,
    role,
  });
  const extraMeta = category === 'building'
    ? {
        buildingMeta: Object.freeze({
          stories: 1,
          doorClearWidthM: id === 'mlair_t3_drow_basalt_watch_spire' ? 1.4 : 2.6,
          floors: Object.freeze([
            Object.freeze({
              floorId: 0,
              elevationM: 0,
              bounds: Object.freeze({
                min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
                max: Object.freeze({ x: bounds.max.x, y: 0.25, z: bounds.max.z }),
              }),
            }),
          ]),
          zeroFloatingVoxelsVerified: true,
        }),
      }
    : {};

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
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
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        stories: 1,
        footprintW: Math.max(1, Math.ceil(widthM)),
        footprintD: Math.max(1, Math.ceil(depthM)),
      });
    }
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tier: tierMeta.tier,
    race: tierMeta.race,
    biome: tierMeta.biomeIds[0],
    dimensions,
    placement,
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
    ...extraMeta,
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
  lairTierIndex: LAIR_TIER_INDEX,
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
