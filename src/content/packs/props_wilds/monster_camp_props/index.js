/**
 * @file src/content/packs/props_wilds/monster_camp_props/index.js
 * Lazy zero-Three.js aggregation pack (`pack_monster_camp_props`, 8 BotW-style interactive
 * monster camp life & tactical props paired with Rust `ecology_ai.rs` camp intents).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CAMP_PROPS_A_BUILDERS } from './campPropsA.js';
import { CAMP_PROPS_B_BUILDERS } from './campPropsB.js';

export const PACK_ID = 'pack_monster_camp_props';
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
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...CAMP_PROPS_A_BUILDERS,
  ...CAMP_PROPS_B_BUILDERS,
});

/**
 * Exact cross-reference linking each camp prop to Rust `rust/seed_core/src/ecology_ai.rs`
 * intents (`EcologyIntent::as_str`), collective `order_kind` tags, alarm relay mechanisms,
 * camp roles, and `seed_wilderness_composition.gd` monster camp templates.
 */
export const CAMP_INTENT_PROP_LINKS = Object.freeze({
  mprop_goblin_roast_spit_cauldron: Object.freeze({
    primaryIntent: 'roast_food_at_fire',
    secondaryIntents: Object.freeze(['warm_hands_at_fire', 'campfire_banter']),
    orderKinds: Object.freeze(['camp_routine_idle']),
    actionClips: Object.freeze(['roast_food', 'warm_fire']),
    anchorRole: 'campfire',
    campRoles: Object.freeze(['grunt', 'scout', 'chief']),
    collectiveMechanisms: Object.freeze([]),
    campTemplates: Object.freeze([
      'goblin_watchtower_camp',
      'orc_rib_palisade_warcamp',
      'bandit_ruined_watchpost',
      'boarfolk_mud_stockade',
      'kobold_sunken_warren',
      'lizardfolk_fen_shrine_camp',
    ]),
  }),
  mprop_orc_war_horn_gong_stand: Object.freeze({
    primaryIntent: 'blow_alarm_horn',
    secondaryIntents: Object.freeze(['point_and_taunt']),
    orderKinds: Object.freeze(['blow_alarm_horn']),
    actionClips: Object.freeze(['blow_alarm_horn']),
    anchorRole: 'bell',
    campRoles: Object.freeze(['horn_blower', 'lookout', 'drummer']),
    collectiveMechanisms: Object.freeze(['relay_alarm_to_camps', 'cross_lair_alarm_relay']),
    campTemplates: Object.freeze([
      'orc_rib_palisade_warcamp',
      'goblin_watchtower_camp',
      'boarfolk_mud_stockade',
      'bandit_ruined_watchpost',
    ]),
  }),
  mprop_kobold_tallow_candle_minecart: Object.freeze({
    primaryIntent: 'grab_weapon_rack',
    secondaryIntents: Object.freeze(['inspect_bait_food', 'retreat_to_burrow']),
    orderKinds: Object.freeze(['grab_weapon_rack']),
    actionClips: Object.freeze(['grab_weapon']),
    anchorRole: 'weapon_rack',
    campRoles: Object.freeze(['sapper', 'scout', 'grunt']),
    collectiveMechanisms: Object.freeze([]),
    campTemplates: Object.freeze(['kobold_sunken_warren']),
  }),
  mprop_boarfolk_hide_war_drum: Object.freeze({
    primaryIntent: 'point_and_taunt',
    secondaryIntents: Object.freeze(['celebrate_chest_beat', 'blow_alarm_horn']),
    orderKinds: Object.freeze(['drummer_cadence_aura']),
    actionClips: Object.freeze(['celebrate_beat', 'blow_alarm_horn']),
    anchorRole: 'bell',
    campRoles: Object.freeze(['drummer']),
    collectiveMechanisms: Object.freeze(['relay_alarm_to_camps']),
    campTemplates: Object.freeze([
      'boarfolk_mud_stockade',
      'orc_rib_palisade_warcamp',
    ]),
  }),
  mprop_shaman_totem_brazier_rack: Object.freeze({
    primaryIntent: 'greet_ally',
    secondaryIntents: Object.freeze(['point_and_taunt', 'warm_hands_at_fire']),
    orderKinds: Object.freeze(['shaman_heal_tether', 'shaman_buff_tether']),
    actionClips: Object.freeze(['special']),
    anchorRole: 'campfire',
    campRoles: Object.freeze(['shaman']),
    collectiveMechanisms: Object.freeze([]),
    campTemplates: Object.freeze([
      'orc_rib_palisade_warcamp',
      'boarfolk_mud_stockade',
      'kobold_sunken_warren',
      'lizardfolk_fen_shrine_camp',
      'skeleton_sunken_crypt_camp',
      'drow_underdark_watch_camp',
    ]),
  }),
  mprop_raider_loot_cage_and_crates: Object.freeze({
    primaryIntent: 'grab_weapon_rack',
    secondaryIntents: Object.freeze(['sniff_loot', 'haul_cargo']),
    orderKinds: Object.freeze(['grab_weapon_rack']),
    actionClips: Object.freeze(['grab_weapon']),
    anchorRole: 'loot_chest',
    campRoles: Object.freeze(['grunt', 'ambusher', 'chief']),
    collectiveMechanisms: Object.freeze([]),
    campTemplates: Object.freeze([
      'bandit_ruined_watchpost',
      'goblin_watchtower_camp',
      'orc_rib_palisade_warcamp',
      'boarfolk_mud_stockade',
      'kobold_sunken_warren',
      'lizardfolk_fen_shrine_camp',
    ]),
  }),
  mprop_troll_frozen_bone_pile_hearth: Object.freeze({
    primaryIntent: 'warm_hands_at_fire',
    secondaryIntents: Object.freeze(['roast_food_at_fire', 'celebrate_chest_beat']),
    orderKinds: Object.freeze(['camp_routine_idle']),
    actionClips: Object.freeze(['warm_fire', 'roast_food']),
    anchorRole: 'campfire',
    campRoles: Object.freeze(['grunt', 'alpha', 'chief']),
    collectiveMechanisms: Object.freeze([]),
    campTemplates: Object.freeze([
      'troll_slag_roost',
      'wolf_icebone_den',
    ]),
  }),
  mprop_drow_violet_signal_beacon: Object.freeze({
    primaryIntent: 'blow_alarm_horn',
    secondaryIntents: Object.freeze(['sentry_lookout_scan']),
    orderKinds: Object.freeze(['blow_alarm_horn']),
    actionClips: Object.freeze(['blow_alarm_horn']),
    anchorRole: 'bell',
    campRoles: Object.freeze(['lookout', 'horn_blower', 'scout']),
    collectiveMechanisms: Object.freeze(['relay_alarm_to_camps', 'cross_lair_alarm_relay']),
    campTemplates: Object.freeze([
      'drow_underdark_watch_camp',
      'spider_cocoon_hollow',
    ]),
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'mprop_goblin_roast_spit_cauldron',
    name: '哥布林烤肉架炖锅',
    nameEn: 'Goblin Roast Spit and Stew Cauldron',
    race: 'goblin',
    role: 'campfire_hearth',
    vs: 0.025,
    footprintRadiusM: 1.05,
    bounds: { min: { x: -0.925, y: 0, z: -0.8125 }, max: { x: 0.925, y: 1.775, z: 0.8125 } },
    materialKeys: ['stone', 'timber', 'thatch', 'endgrain', 'plaster', 'emissive_rune', 'brass', 'forged_metal', 'iron', 'soil', 'glaze', 'fur'],
  },
  {
    id: 'mprop_orc_war_horn_gong_stand',
    name: '兽人战角铜锣架',
    nameEn: 'Orc War Horn and Raid Gong Stand',
    race: 'orc',
    role: 'alarm_gong',
    vs: 0.025,
    footprintRadiusM: 1.2,
    bounds: { min: { x: -1.0875, y: 0, z: -0.5875 }, max: { x: 1.0875, y: 2.425, z: 0.5875 } },
    materialKeys: ['plaster', 'stone', 'fabric', 'iron', 'timber', 'forged_metal', 'endgrain', 'thatch', 'brass', 'glaze', 'soil'],
  },
  {
    id: 'mprop_kobold_tallow_candle_minecart',
    name: '狗头人油烛矿车',
    nameEn: 'Kobold Tallow Candle Minecart',
    race: 'kobold',
    role: 'sapper_cart',
    vs: 0.02,
    footprintRadiusM: 1.0,
    bounds: { min: { x: -0.89, y: 0, z: -0.58 }, max: { x: 0.89, y: 1.42, z: 0.58 } },
    materialKeys: ['timber', 'iron', 'endgrain', 'stone', 'brass', 'emissive_rune', 'forged_metal', 'plaster', 'soil', 'thatch', 'glaze'],
  },
  {
    id: 'mprop_boarfolk_hide_war_drum',
    name: '猪人獠牙兽皮战鼓',
    nameEn: 'Boarfolk Hide War Drum',
    race: 'boarfolk',
    role: 'war_drum',
    vs: 0.025,
    footprintRadiusM: 0.9,
    bounds: { min: { x: -0.725, y: 0, z: -0.7375 }, max: { x: 0.725, y: 1.5, z: 0.7375 } },
    materialKeys: ['stone', 'fabric', 'plaster', 'timber', 'thatch', 'iron', 'brass', 'fur', 'endgrain', 'soil', 'glaze'],
  },
  {
    id: 'mprop_shaman_totem_brazier_rack',
    name: '萨满骨角火盆图腾',
    nameEn: 'Shaman Totem Brazier Rack',
    race: 'orc',
    role: 'shaman_totem',
    vs: 0.025,
    footprintRadiusM: 0.85,
    bounds: { min: { x: -0.6625, y: 0, z: -0.65 }, max: { x: 0.6625, y: 2.675, z: 0.65 } },
    materialKeys: ['stone', 'plaster', 'timber', 'feather', 'thatch', 'brass', 'emissive_rune', 'fur', 'glaze', 'soil', 'iron', 'endgrain'],
  },
  {
    id: 'mprop_raider_loot_cage_and_crates',
    name: '劫掠者铁笼赃箱架',
    nameEn: 'Raider Loot Cage and Crates',
    race: 'bandit',
    role: 'loot_cache',
    vs: 0.025,
    footprintRadiusM: 1.3,
    bounds: { min: { x: -1.1, y: 0, z: -0.8875 }, max: { x: 1.1, y: 1.9, z: 0.8875 } },
    materialKeys: ['timber', 'stone', 'thatch', 'endgrain', 'iron', 'glaze', 'soil', 'brass', 'forged_metal', 'fur', 'fabric', 'plaster'],
  },
  {
    id: 'mprop_troll_frozen_bone_pile_hearth',
    name: '巨魔冰骨巨石火堆',
    nameEn: 'Troll Frozen Bone Pile Hearth',
    race: 'troll',
    role: 'bone_hearth',
    vs: 0.03125,
    footprintRadiusM: 1.55,
    bounds: { min: { x: -1.4063, y: 0, z: -1.1875 }, max: { x: 1.4063, y: 1.875, z: 1.1875 } },
    materialKeys: ['ice', 'plaster', 'ashlar', 'stone', 'snow', 'timber', 'endgrain', 'emissive_rune', 'fur', 'soil'],
  },
  {
    id: 'mprop_drow_violet_signal_beacon',
    name: '卓尔紫晶警讯信标',
    nameEn: 'Drow Violet Signal Beacon',
    race: 'drow',
    role: 'signal_beacon',
    vs: 0.025,
    footprintRadiusM: 0.8,
    bounds: { min: { x: -0.6375, y: 0, z: -0.6 }, max: { x: 0.6375, y: 2.65, z: 0.6 } },
    materialKeys: ['forged_metal', 'emissive_rune', 'metal', 'ashlar', 'stone', 'silk', 'iron', 'glaze'],
  },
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
  const { id, name, nameEn, race, role, vs, footprintRadiusM } = spec;
  const rawBuild = BUILDERS[id];
  const link = CAMP_INTENT_PROP_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), interactive ${race} monster camp prop linked to ${link.primaryIntent} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'monster_camp_props',
    'wilderness_camp_life',
    race,
    role,
    link.primaryIntent,
    'prop',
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
      tag: 'prop',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS.prop;
  const budget = Object.freeze({
    category: 'prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(48, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(3000, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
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
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 20,
    clearanceRadiusM: footprintRadiusM,
    recommendedCampTemplates: link.campTemplates,
    anchorRole: link.anchorRole,
    primaryIntent: link.primaryIntent,
    race,
    role,
  });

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
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    race,
    role,
    intentLink: link,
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
  campIntentPropLinks: CAMP_INTENT_PROP_LINKS,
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
