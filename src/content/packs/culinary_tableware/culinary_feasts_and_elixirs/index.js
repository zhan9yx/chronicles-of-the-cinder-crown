/**
 * @file src/content/packs/culinary_tableware/culinary_feasts_and_elixirs/index.js
 * Lazy zero-Three.js regional feasts, tavern banquet platters, and guild alchemy
 * elixir flight hero pack (`pack_culinary_feasts_and_elixirs`, domain: 'furnishings',
 * 6 Monster-Hunter / BotW style tabletop centerpieces at 0.01m micro-voxel craft).
 *
 * Exports `CULINARY_BUFF_LINKS` mapping each feast platter / elixir flight to its
 * regional origin, serving style, and RPG buff flavor metadata.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { FEASTS_A_BUILDERS, VOXEL_SIZE } from './feastsA.js';
import { FEASTS_B_BUILDERS } from './feastsB.js';

export const PACK_ID = 'pack_culinary_feasts_and_elixirs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...FEASTS_A_BUILDERS,
  ...FEASTS_B_BUILDERS,
});

/**
 * Regional culinary buff metadata binding each feast platter or elixir flight
 * to its biome/region origin and tabletop RPG buff flavor.
 */
export const CULINARY_BUFF_LINKS = Object.freeze({
  cul_hunter_roast_boar_feast_platter: Object.freeze({
    region: 'ironthorn_highlands',
    venue: 'tavern',
    buffName: 'Boarheart Vigor',
    buffCategory: 'attack_and_max_hp',
    flavor: 'Herb-crusted bone-in roast boar haunch, caramelized roots, and spiced claret that fortify hunters before a hunt.',
    effectSummary: '+25% Max HP, +18 Attack Power, Cold Comfort',
    durationSec: 1800,
    servings: 6,
  }),
  cul_greyharbor_seafood_paella_pan: Object.freeze({
    region: 'greyharbor_coast',
    venue: 'coastal_tavern',
    buffName: 'Tidebreaker Savvy',
    buffCategory: 'stamina_and_swim_speed',
    flavor: 'Saffron-kissed skillet rice crowned with crimson rock-lobsters, clams, and citrus for tireless coastal voyages.',
    effectSummary: '+30% Max Stamina, +20% Swim Speed, Brine Ward',
    durationSec: 1800,
    servings: 5,
  }),
  cul_steppe_nomad_tea_and_dumpling_tray: Object.freeze({
    region: 'ashen_steppe',
    venue: 'caravan_inn',
    buffName: 'Steppe Wind Calm',
    buffCategory: 'stamina_regen_and_heat_ward',
    flavor: 'Aromatic jade samovar tea and plump steamed dumplings restoring steady breath across sunlit plains.',
    effectSummary: '+25% Stamina Regen, +15% Heat Resistance, Focus',
    durationSec: 1500,
    servings: 4,
  }),
  cul_mistfen_mushroom_hotpot_cauldron: Object.freeze({
    region: 'mistfen_marsh',
    venue: 'guildhall',
    buffName: 'Mistfen Ember Ward',
    buffCategory: 'poison_resist_and_hp_regen',
    flavor: 'Simmering chanterelle, shiitake, and lotus stew warmed over brazier coals to chase away bog chill and venom.',
    effectSummary: '+35% Poison Resist, Steady HP Regen, Warmth',
    durationSec: 1800,
    servings: 4,
  }),
  cul_grand_alchemist_elixir_flight: Object.freeze({
    region: 'copperanvil_guild',
    venue: 'apothecary',
    buffName: 'Sovereign Alchemy Flight',
    buffCategory: 'multi_elixir_tasting',
    flavor: 'Six jewel-bright faceted tinctures spanning vitality, arcana, stamina, flame ward, frost guard, and void resilience.',
    effectSummary: 'Select 1 of 6 Elixirs: Ruby HP, Sapphire Mana, Emerald Stamina, Amber Fire, Cyan Frost, Violet Void',
    durationSec: 1200,
    servings: 6,
  }),
  cul_dawncrest_harvest_pie_and_cider_set: Object.freeze({
    region: 'dawncrest_orchards',
    venue: 'player_homestead',
    buffName: 'Golden Harvest Hearth',
    buffCategory: 'well_rested_and_xp_gain',
    flavor: 'Lattice-crusted orchard apple pie paired with warm amber cider and aged wax-rinded cheese for cozy recovery.',
    effectSummary: '+20% Well-Rested XP, +15% Defense, Hearth Cheer',
    durationSec: 2100,
    servings: 4,
  }),
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'cul_hunter_roast_boar_feast_platter',
    name: '猎人香草烤野猪盛宴盘',
    nameEn: 'Hunter Roast Boar Feast Platter',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'feast_platter',
    targetRooms: Object.freeze(['tavern', 'guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.52, y: 0.29, z: 0.34 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'endgrain', 'fabric', 'foliage',
      'forged_metal', 'glaze', 'iron', 'plaster', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_boar_feast_carve',
        label: 'Carve Roast Boar Feast',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.18, z: 0.24 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_boar_feast_toast',
        label: 'Raise Brass Goblet Toast',
        role: 'drink',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.68 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.2, z: 0.2 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.82 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'cul_greyharbor_seafood_paella_pan',
    name: '灰港红铜龙虾海鲜焖饭锅',
    nameEn: 'Greyharbor Seafood Paella Pan',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'seafood_pan',
    targetRooms: Object.freeze(['tavern', 'coastal_tavern', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.495, y: 0, z: -0.375 }),
      max: Object.freeze({ x: 0.495, y: 0.21, z: 0.375 }),
    }),
    materialKeys: Object.freeze([
      'ashlar', 'brass', 'fabric', 'foliage', 'glaze', 'iron', 'plaster', 'tile',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_paella_serve',
        label: 'Scoop Saffron Lobster Paella',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.14, z: 0.24 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_paella_citrus',
        label: 'Squeeze Fresh Lemon Wedge',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.65 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0.15, z: 0.18 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.35, y: 0, z: 0.8 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'cul_steppe_nomad_tea_and_dumpling_tray',
    name: '草原茶壶蒸饺铜盘组',
    nameEn: 'Steppe Nomad Tea and Dumpling Tray',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'tea_tray',
    targetRooms: Object.freeze(['inn', 'caravan_inn', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.455, y: 0, z: -0.405 }),
      max: Object.freeze({ x: 0.455, y: 0.44, z: 0.405 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'endgrain', 'fabric', 'foliage', 'glaze', 'plaster', 'silk', 'thatch', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_steppe_pour_tea',
        label: 'Pour Steaming Samovar Tea',
        role: 'drink',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.22, y: 0, z: 0.72 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0.18, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.22, y: 0, z: 0.86 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_steppe_dumplings',
        label: 'Enjoy Steamed Dumplings',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.7 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0.17, z: 0.14 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.84 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'cul_mistfen_mushroom_hotpot_cauldron',
    name: '雾沼菌菇炭炉火锅釜',
    nameEn: 'Mistfen Mushroom Hotpot Cauldron',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    role: 'hotpot_cauldron',
    targetRooms: Object.freeze(['tavern', 'guildhall', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.385, y: 0, z: -0.385 }),
      max: Object.freeze({ x: 0.385, y: 0.4, z: 0.385 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal',
      'glaze', 'iron', 'plaster', 'stone', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_hotpot_ladle',
        label: 'Ladle Savory Mushroom Hotpot',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.7 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0.28, z: 0.16 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_hotpot_warm',
        label: 'Warm Hands Over Brazier Coals',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.32 }), yawRad: -Math.PI * 0.35 }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.14, z: 0.12 }), yawRad: -Math.PI * 0.35 }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.38 }), yawRad: -Math.PI * 0.35 }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'cul_grand_alchemist_elixir_flight',
    name: '大炼金术士六色魔药试饮架',
    nameEn: 'Grand Alchemist Elixir Flight',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    role: 'alchemy_flight',
    targetRooms: Object.freeze(['guildhall', 'apothecary', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.47, y: 0, z: -0.22 }),
      max: Object.freeze({ x: 0.47, y: 0.45, z: 0.22 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'emissive_rune', 'endgrain', 'glass', 'glaze',
      'ice', 'iron', 'plaster', 'silk', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_elixir_sample_front',
        label: 'Sample Vitality, Mana, or Stamina Elixir',
        role: 'drink',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.18, z: 0.16 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_elixir_inspect_ward',
        label: 'Inspect Fire, Frost, and Void Wards',
        role: 'inspect',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.62 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.3, z: -0.02 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.76 }), yawRad: Math.PI }),
      }),
    ]),
  }),
  Object.freeze({
    id: 'cul_dawncrest_harvest_pie_and_cider_set',
    name: '晨冠丰收苹果派与果酒茶点组',
    nameEn: 'Dawncrest Harvest Pie and Cider Set',
    category: 'furnishing',
    functionalSlotType: 'dining_table',
    role: 'harvest_pie_set',
    targetRooms: Object.freeze(['inn', 'tavern', 'player_homestead']),
    vs: VOXEL_SIZE,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.49, y: 0, z: -0.35 }),
      max: Object.freeze({ x: 0.49, y: 0.36, z: 0.35 }),
    }),
    materialKeys: Object.freeze([
      'brass', 'endgrain', 'fabric', 'foliage', 'glaze',
      'iron', 'plaster', 'silk', 'tile', 'timber',
    ]),
    interactionSockets: Object.freeze([
      Object.freeze({
        id: 'sock_pie_slice',
        label: 'Serve Warm Apple Pie Slice',
        role: 'eat',
        approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.68 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0.12, z: 0.22 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.82 }), yawRad: Math.PI }),
      }),
      Object.freeze({
        id: 'sock_cider_pour',
        label: 'Pour Warm Orchard Cider',
        role: 'drink',
        approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.68 }), yawRad: Math.PI }),
        contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.18, z: 0.12 }), yawRad: Math.PI }),
        exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.82 }), yawRad: Math.PI }),
      }),
    ]),
  }),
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
  const {
    id,
    name,
    nameEn,
    category,
    functionalSlotType,
    role,
    targetRooms,
    vs,
    bounds,
    materialKeys,
    interactionSockets,
  } = spec;
  const rawBuild = BUILDERS[id];
  const buffLink = CULINARY_BUFF_LINKS[id];
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), regional centerpiece from ${buffLink.region} granting ${buffLink.buffName} (${buffLink.effectSummary}), authored at ${vs} m micro-voxel craft.`;
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze([
    'culinary_feasts_and_elixirs',
    'tabletop_hero',
    buffLink.region,
    buffLink.buffCategory,
    role,
    ...targetRooms,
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
  const cap = ASSET_BUDGETS.furnishing;
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(64, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(4800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
    sharedMaterialKeys: materialKeys,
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
    elevationDeg: 32,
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
    maxSlopeDeg: 2,
    clearanceRadiusM: +(footprintRadiusM + 0.35).toFixed(3),
    role,
    surfaceMounted: true,
    preferredRooms: targetRooms,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    targetRooms,
    buffLink,
    interactionSockets,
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
      functionalSlotType,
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
    forbidStaticWater: true,
    targetRooms,
    buffLink,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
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
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  culinaryBuffLinks: CULINARY_BUFF_LINKS,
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
