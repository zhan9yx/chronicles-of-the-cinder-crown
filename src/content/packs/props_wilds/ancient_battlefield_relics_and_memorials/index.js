/**
 * @file src/content/packs/props_wilds/ancient_battlefield_relics_and_memorials/index.js
 * Lazy zero-Three.js open-world ancient battlefield relics & fallen hero memorials pack
 * (`pack_ancient_battlefield_relics_and_memorials`, 5 landmark props).
 *
 * Folder group: `props_wilds`. Canonical `ASSET_PACK_DOMAINS` contract domain:
 * `'furnishings'` (matching all sibling packs under `src/content/packs/props_wilds/`
 * so `validateAssetPackDescriptor` passes strictly without weakening shared validators).
 *
 * Covers:
 *   1. prop_bfl_morningstar_fallen_banner_cairn  (wildflower_meadow, kingdom_morningstar, T3)
 *   2. prop_bfl_ironthorn_broken_ballista_battery (alpine_frost_ridge, marches_ironthorn, T3)
 *   3. prop_bfl_sunspire_sunken_war_chariot       (amber_canyon_badlands, sunspire_sultanate, T3)
 *   4. prop_bfl_cinder_shattered_titan_gauntlet   (volcanic_ashfall, cinder_abyss, T4)
 *   5. prop_bfl_silverwoods_whispering_sword_glade (whispering_forest, concord_emerald_bough, T4)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPES,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  IRONTHORN_VS,
  MORNINGSTAR_VS,
  RELICS_A_BUILDERS,
  SUNSPIRE_VS,
} from './relicsA.js';
import {
  CINDER_VS,
  RELICS_B_BUILDERS,
  SILVERWOODS_VS,
} from './relicsB.js';

export const PACK_ID = 'pack_ancient_battlefield_relics_and_memorials';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';
export const PACK_FOLDER_GROUP = 'props_wilds';

export const BATTLEFIELD_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'marches_ironthorn',
  'sunspire_sultanate',
  'cinder_abyss',
  'concord_emerald_bough',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const BUILDERS = Object.freeze({
  ...RELICS_A_BUILDERS,
  ...RELICS_B_BUILDERS,
});

/**
 * Direct canonical world-placement & storytelling links for each battlefield relic
 * and fallen hero memorial.
 */
export const BATTLEFIELD_RELIC_LINKS = Object.freeze({
  prop_bfl_morningstar_fallen_banner_cairn: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'dawn_heartlands',
    rarityTier: 3,
    loreRole: 'fallen_knight_memorial',
    footprintMeters: Object.freeze([2.16, 3.48, 1.8]),
  }),
  prop_bfl_ironthorn_broken_ballista_battery: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'northern_marches',
    rarityTier: 3,
    loreRole: 'abandoned_siege_battery',
    footprintMeters: Object.freeze([2.73, 2.24, 2.8]),
  }),
  prop_bfl_sunspire_sunken_war_chariot: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'sunspire_dunes',
    rarityTier: 3,
    loreRole: 'sunken_desert_war_chariot',
    footprintMeters: Object.freeze([2.94, 3.22, 2.45]),
  }),
  prop_bfl_cinder_shattered_titan_gauntlet: Object.freeze({
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'cinder_frontiers',
    rarityTier: 4,
    loreRole: 'colossus_fall_landmark',
    footprintMeters: Object.freeze([3.12, 4.24, 2.72]),
  }),
  prop_bfl_silverwoods_whispering_sword_glade: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    belt: 'sylvan_reaches',
    rarityTier: 4,
    loreRole: 'ancient_runeblade_shrine',
    footprintMeters: Object.freeze([2.8, 3.57, 2.66]),
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    id: 'prop_bfl_morningstar_fallen_banner_cairn',
    name: '晨星残旗石塚纪念碑',
    nameEn: 'Morningstar Fallen Banner Cairn',
    role: 'fallen_knight_memorial',
    rarityTier: 3,
    maxSlopeDeg: 14,
    vs: MORNINGSTAR_VS,
    climateTags: Object.freeze(['temperate_meadow']),
    bounds: {
      min: { x: -1.08, y: 0, z: -0.9 },
      max: { x: 1.08, y: 3.48, z: 0.9 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'foliage', 'iron', 'soil', 'timber'],
    sockets: [
      { id: 'cairn_vigil_inspect', label: 'Knight Memorial Cairn', role: 'inspect', pos: [0, 0.95, 0.72], yawRad: Math.PI },
      { id: 'vigil_lantern_warm', label: 'Vigil Cage Lantern', role: 'light', pos: [0.35, 0.56, 0.45], yawRad: Math.PI },
    ],
  },
  {
    id: 'prop_bfl_ironthorn_broken_ballista_battery',
    name: '铁棘折臂霜覆弩炮阵',
    nameEn: 'Ironthorn Broken Ballista Battery',
    role: 'abandoned_siege_battery',
    rarityTier: 3,
    maxSlopeDeg: 16,
    vs: IRONTHORN_VS,
    climateTags: Object.freeze(['alpine_frost']),
    bounds: {
      min: { x: -1.365, y: 0, z: -1.4 },
      max: { x: 1.365, y: 2.24, z: 1.4 },
    },
    materialKeys: ['brass', 'endgrain', 'ice', 'iron', 'snow', 'stone', 'thatch', 'timber'],
    sockets: [
      { id: 'ballista_winch_inspect', label: 'Broken Torsion Winch', role: 'inspect', pos: [0.55, 1.15, -0.78], yawRad: 0 },
      { id: 'bolt_quiver_search', label: 'Siege Bolt Quiver', role: 'interact', pos: [0.85, 0.85, -0.25], yawRad: Math.PI * 0.5 },
    ],
  },
  {
    id: 'prop_bfl_sunspire_sunken_war_chariot',
    name: '日尖沙埋鎏金战车',
    nameEn: 'Sunspire Sunken War Chariot',
    role: 'sunken_desert_war_chariot',
    rarityTier: 3,
    maxSlopeDeg: 18,
    vs: SUNSPIRE_VS,
    climateTags: Object.freeze(['arid_canyon']),
    bounds: {
      min: { x: -1.47, y: 0, z: -1.225 },
      max: { x: 1.47, y: 3.22, z: 1.225 },
    },
    materialKeys: ['brass', 'endgrain', 'fabric', 'glaze', 'iron', 'sand', 'stone', 'timber'],
    sockets: [
      { id: 'solar_shield_inspect', label: 'Solar Shield Apron', role: 'inspect', pos: [-0.15, 0.9, 0.85], yawRad: Math.PI },
      { id: 'copper_lance_search', label: 'Broken Copper Lance', role: 'interact', pos: [0.62, 0.78, 0.42], yawRad: -0.4 },
    ],
  },
  {
    id: 'prop_bfl_cinder_shattered_titan_gauntlet',
    name: '烬渊崩裂泰坦铁拳',
    nameEn: 'Cinder Shattered Titan Gauntlet',
    role: 'colossus_fall_landmark',
    rarityTier: 4,
    maxSlopeDeg: 20,
    vs: CINDER_VS,
    climateTags: Object.freeze(['volcanic_ash']),
    bounds: {
      min: { x: -1.56, y: 0, z: -1.36 },
      max: { x: 1.56, y: 4.24, z: 1.36 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'iron', 'soil', 'stone'],
    sockets: [
      { id: 'manacle_shackle_inspect', label: 'Titan Iron Manacle', role: 'inspect', pos: [0.05, 1.55, 0.9], yawRad: Math.PI },
      { id: 'ember_rune_commune', label: 'Ember Fissure Runes', role: 'interact', pos: [-0.42, 1.15, 0.35], yawRad: 0.6 },
    ],
  },
  {
    id: 'prop_bfl_silverwoods_whispering_sword_glade',
    name: '银木低语圣剑林龛',
    nameEn: 'Silverwoods Whispering Sword Glade',
    role: 'ancient_runeblade_shrine',
    rarityTier: 4,
    maxSlopeDeg: 14,
    vs: SILVERWOODS_VS,
    climateTags: Object.freeze(['sylvan_mist']),
    bounds: {
      min: { x: -1.4, y: 0, z: -1.33 },
      max: { x: 1.4, y: 3.57, z: 1.33 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'foliage', 'iron', 'soil', 'stone', 'timber'],
    sockets: [
      { id: 'runeblade_altar_pray', label: 'Entwined Runeblade', role: 'interact', pos: [0, 1.15, 0.72], yawRad: Math.PI },
      { id: 'jade_vigil_left', label: 'Carved Jade Vigil Stone', role: 'light', pos: [-0.72, 0.65, 0.76], yawRad: Math.PI },
    ],
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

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
  const { id, name, nameEn, role, rarityTier, maxSlopeDeg, vs, climateTags } = spec;
  const rawBuild = BUILDERS[id];
  const relicLink = BATTLEFIELD_RELIC_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const footprintW = Math.max(1, Math.ceil(widthM));
  const footprintD = Math.max(1, Math.ceil(depthM));
  const footprintRadiusM = round4(Math.hypot(widthM, depthM) * 0.5);
  const lore = `${name} (${nameEn}), ancient battlefield relic and fallen hero memorial in ${relicLink.subBiome} aligned with ${relicLink.polity}, sculpted at ${vs} m micro-voxel precision.`;

  const tags = Object.freeze([
    'ancient_battlefield_relics_and_memorials',
    'battlefield_relic',
    'memorial_landmark',
    'props_wilds',
    relicLink.polity,
    relicLink.subBiome,
    relicLink.belt,
    role,
    CATEGORY,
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
      tag: CATEGORY,
      bounds,
    }),
  ]);

  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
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
    elevationDeg: 26,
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
    maxSlopeDeg,
    clearanceRadiusM: footprintRadiusM,
    polityId: relicLink.polity,
    preferredBiomes: Object.freeze([relicLink.subBiome]),
    belt: relicLink.belt,
    role,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: false,
    familyId: `bfl_${role}`,
    variantId: `var_${id}`,
    appearanceSignature: `appsig_${id}_v1`,
    biomeTags: Object.freeze([relicLink.subBiome]),
    climateTags,
    cultureTags: Object.freeze([relicLink.polity]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.ancient_battlefield_relics_and_memorials.${id}.name`,
    i18nLoreKey: `pack.ancient_battlefield_relics_and_memorials.${id}.lore`,
  });

  const interactionSockets = Object.freeze(spec.sockets.map((s) => Object.freeze({
    id: s.id,
    label: s.label,
    role: s.role,
    approachLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.45 : 0.45)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }),
      yawRad: s.yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({
        x: s.pos[0],
        y: s.pos[1],
        z: +(s.pos[2] + (s.yawRad === 0 ? -0.65 : 0.65)).toFixed(3),
      }),
      yawRad: s.yawRad,
    }),
  })));

  const furnishingMeta = Object.freeze({
    functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
    footprintW,
    footprintD,
    heightM,
    voxelSize: vs,
    voxelSizeMeters: vs,
    requiresFrontAccessClearance: false,
    battlefieldRelicLink: relicLink,
    interactionSockets,
    colliders,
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
    const inst = new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: INTERIOR_FURNISHING_SLOT_TYPES.DECOR,
      footprintW,
      footprintD,
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
    inst.polityId = relicLink.polity;
    inst.loreRole = relicLink.loreRole;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    folderGroup: PACK_FOLDER_GROUP,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    polityId: relicLink.polity,
    biome: relicLink.subBiome,
    battlefieldRelicLink: relicLink,
    discoveryMeta,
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

export function verifyAncientBattlefieldRelicsPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  folderGroup: PACK_FOLDER_GROUP,
  polityIds: BATTLEFIELD_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  battlefieldRelicLinks: BATTLEFIELD_RELIC_LINKS,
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
