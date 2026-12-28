/**
 * @file src/content/packs/labyrinth_structures/boss_arena_setpieces/index.js
 * Lazy zero-Three.js T3 Boss Arena Centerpiece Landmarks pack
 * (`pack_boss_arena_setpieces`, 4 heroic boss-room throne & altar setpieces).
 *
 * Centerpieces:
 * - `boss_cinder_abyss_cracked_throne` (`cinder_charred_thicket`)
 * - `boss_sunken_bell_drowned_belfry_altar` (`mistfen_willow_mire`)
 * - `boss_drow_matron_web_dais` (`underdark_mycelium_cavern`)
 * - `boss_frostspine_mammoth_skull_throne` (`alpine_frost_ridge`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero matte fallback, zero spaced middots, zero Unicode emoji.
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
import * as _m0 from './boss_cinder_abyss_cracked_throne.js';
import * as _m1 from './boss_sunken_bell_drowned_belfry_altar.js';
import * as _m2 from './boss_drow_matron_web_dais.js';
import * as _m3 from './boss_frostspine_mammoth_skull_throne.js';

export const PACK_ID = 'pack_boss_arena_setpieces';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

/**
 * Canonical polity bindings associated with boss-arena stronghold territories.
 */
export const PACK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'neutral_astral_monastic_order',
  'marches_ironthorn',
]);

/**
 * Direct bindings from each T3 boss arena centerpiece to its canonical sub-biome
 * in `godot/data/full_catalog_biome_rules.json` and stronghold sanctum encounter role.
 */
export const BOSS_ARENA_BIOME_LINKS = Object.freeze({
  boss_cinder_abyss_cracked_throne: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    primarySubBiome: 'cinder_charred_thicket',
    polityId: 'commonwealth_copperanvil',
    arenaTier: 'T3',
    centerpieceRole: 'boss_sovereign_throne',
    encounterDomain: 'cinder_abyss_sanctum',
  }),
  boss_sunken_bell_drowned_belfry_altar: Object.freeze({
    biomeId: 'mistfen_willow_mire',
    primarySubBiome: 'mistfen_willow_mire',
    polityId: 'neutral_mistfen_apothecary_coven',
    arenaTier: 'T3',
    centerpieceRole: 'boss_drowned_altar',
    encounterDomain: 'sunken_belfry_nave',
  }),
  boss_drow_matron_web_dais: Object.freeze({
    biomeId: 'underdark_mycelium_cavern',
    primarySubBiome: 'underdark_mycelium_cavern',
    polityId: 'neutral_astral_monastic_order',
    arenaTier: 'T3',
    centerpieceRole: 'boss_ritual_dais',
    encounterDomain: 'underdark_matron_sanctum',
  }),
  boss_frostspine_mammoth_skull_throne: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    primarySubBiome: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    arenaTier: 'T3',
    centerpieceRole: 'boss_warlord_throne',
    encounterDomain: 'frostspine_citadel_hall',
  }),
});

const CATEGORY = 'furnishing';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'boss_cinder_abyss_cracked_throne',
    name: '烬渊裂火王座',
    nameEn: 'Cinder Abyss Cracked Throne',
    role: 'boss_sovereign_throne',
    vs: 0.05,
    bounds: {
      min: { x: -2.475, y: 0, z: -2.2 },
      max: { x: 2.475, y: 5.65, z: 2.2 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal', 'glaze', 'iron', 'stone', 'tile'],
    socketDefs: [
      { id: 'cinder_throne_stairs_trigger', label: 'Cleft Stairs Boss Trigger', x: 0, zOff: 0.65 },
      { id: 'cinder_throne_ember_brazier', label: 'Sovereign Ember Brazier', x: -1.45, zOff: 0.52 },
    ],
  },
  {
    idx: 1,
    id: 'boss_sunken_bell_drowned_belfry_altar',
    name: '沉钟溺水钟楼祭坛',
    nameEn: 'Sunken Bell Drowned Belfry Altar',
    role: 'boss_drowned_altar',
    vs: 0.05,
    bounds: {
      min: { x: -2.6, y: 0, z: -2.45 },
      max: { x: 2.6, y: 4.6, z: 2.45 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage', 'forged_metal', 'iron', 'stone', 'timber'],
    socketDefs: [
      { id: 'sunken_bell_altar_toll', label: 'Cracked Bell Throat Altar', x: 0, zOff: 0.62 },
      { id: 'sunken_bell_spirit_brazier', label: 'Pale-Teal Spirit Brazier', x: 1.55, zOff: 0.55 },
    ],
  },
  {
    idx: 2,
    id: 'boss_drow_matron_web_dais',
    name: '幽暗蛛后织网圣坛',
    nameEn: 'Drow Matron Web Dais',
    role: 'boss_ritual_dais',
    vs: 0.05,
    bounds: {
      min: { x: -2.8, y: 0, z: -2.5 },
      max: { x: 2.8, y: 5.2, z: 2.5 },
    },
    materialKeys: ['ashlar', 'emissive_rune', 'fabric', 'foliage', 'forged_metal', 'glaze', 'iron', 'silk', 'stone'],
    socketDefs: [
      { id: 'matron_dais_runner_approach', label: 'Amethyst Ritual Runner', x: 0, zOff: 0.66 },
      { id: 'matron_dais_crystal_brazier', label: 'Violet Crystal Brazier', x: -1.65, zOff: 0.54 },
    ],
  },
  {
    idx: 3,
    id: 'boss_frostspine_mammoth_skull_throne',
    name: '霜脊猛犸颅骨王座',
    nameEn: 'Frostspine Mammoth Skull Throne',
    role: 'boss_warlord_throne',
    vs: 0.05,
    bounds: {
      min: { x: -2.6, y: 0, z: -2.3 },
      max: { x: 2.6, y: 4.85, z: 2.3 },
    },
    materialKeys: ['ashlar', 'brass', 'emissive_rune', 'forged_metal', 'fur', 'glaze', 'ice', 'iron', 'snow', 'stone'],
    socketDefs: [
      { id: 'frostspine_throne_approach', label: 'Frostgate Rune Stairs', x: 0, zOff: 0.65 },
      { id: 'frostspine_tusk_brazier', label: 'Frostgate Brazier Hearth', x: 1.62, zOff: 0.52 },
    ],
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
  const mod = RAW_MODULES[spec.idx];
  const rawBuild = mod.buildVisual;
  const { id, name, nameEn, role, vs } = spec;
  const biomeLink = BOSS_ARENA_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), T3 boss arena centerpiece landmark for ${biomeLink.biomeId} (${biomeLink.encounterDomain}) sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'boss_arena_setpieces',
    'boss_arena',
    'landmark_centerpiece',
    't3_sanctum',
    biomeLink.biomeId,
    biomeLink.polityId,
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
      tag: 'boss_centerpiece',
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
    declaredVertices: Math.min(4800, cap.maxVertices),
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
    elevationDeg: 24,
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
    footprintRadiusM: +(Math.hypot(widthM, depthM) * 0.5).toFixed(4),
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 6,
    clearanceRadiusM: +(Math.max(3.2, Math.hypot(widthM, depthM) * 0.65)).toFixed(3),
    polityId: biomeLink.polityId,
    preferredBiomes: Object.freeze([biomeLink.primarySubBiome]),
    arenaTier: biomeLink.arenaTier,
    encounterDomain: biomeLink.encounterDomain,
    role,
  });

  const interactionSockets = Object.freeze(
    spec.socketDefs.map((s) => Object.freeze({
      id: s.id,
      label: s.label,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff).toFixed(3) }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + 0.2).toFixed(3) }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: s.x, y: 0, z: +(depthM * 0.5 + s.zOff + 0.35).toFixed(3) }),
        yawRad: Math.PI,
      }),
    }))
  );

  const furnishingMeta = Object.freeze({
    functionalSlotType: 'decor',
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    biomeLink,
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
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: true,
    });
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
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    polityId: biomeLink.polityId,
    biomeId: biomeLink.biomeId,
    biomeLink,
    dimensions,
    placement,
    furnishingMeta,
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
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  bossArenaBiomeLinks: BOSS_ARENA_BIOME_LINKS,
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
