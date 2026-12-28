/**
 * @file src/content/packs/props_wilds/faction_siege_and_fortifications/index.js
 * Lazy zero-Three.js aggregation pack (`pack_faction_siege_and_fortifications`, 4 iconic
 * faction stronghold war-machines and siege setpieces):
 *   1. sg_orc_redfang_bone_catapult (`orc_rib_palisade_warcamp`, ~2.59m x 3.16m x 3.88m)
 *   2. sg_blacksail_brass_swivel_cannon (`coastal_saltmarsh_harbor`, ~2.20m x 1.95m x 2.78m)
 *   3. sg_copperanvil_steam_drill_bore (`copper_uplands`, ~2.16m x 2.56m x 3.94m)
 *   4. sg_drow_obsidian_web_ballista (`drow_underdark_watch_camp`, ~2.78m x 2.23m x 3.20m)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero matte_voxel,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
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
import * as _m0 from './sg_orc_redfang_bone_catapult.js';
import * as _m1 from './sg_blacksail_brass_swivel_cannon.js';
import * as _m2 from './sg_copperanvil_steam_drill_bore.js';
import * as _m3 from './sg_drow_obsidian_web_ballista.js';

export const PACK_ID = 'pack_faction_siege_and_fortifications';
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

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
]);

/**
 * Direct binding table linking each faction siege setpiece to its stronghold target
 * (`orc_rib_palisade_warcamp`, `coastal_saltmarsh_harbor`, `copper_uplands`,
 * `drow_underdark_watch_camp`), controlling faction, and battlefield role.
 */
export const SIEGE_FACTION_LINKS = Object.freeze({
  sg_orc_redfang_bone_catapult: Object.freeze({
    targetId: 'orc_rib_palisade_warcamp',
    campTemplate: 'orc_rib_palisade_warcamp',
    faction: 'redfang_orc_clan',
    polityIds: Object.freeze(['marches_ironthorn', 'neutral_steppe_nomad_khanate']),
    role: 'siege_catapult',
    placementZone: 'warcamp_palisade_gate',
    recommendedRadiusM: 3.1,
    roleSummary: 'Heavy Redfang Orc wheeled siege catapult with mammoth-bone torsion arches, rope-skein arm, crimson war-banners, and glowing ember-pitch boulder.',
  }),
  sg_blacksail_brass_swivel_cannon: Object.freeze({
    targetId: 'coastal_saltmarsh_harbor',
    biomeId: 'coastal_saltmarsh_harbor',
    faction: 'blacksail_corsair_syndicate',
    polityIds: Object.freeze(['kingdom_greyharbor_south']),
    role: 'naval_swivel_cannon',
    placementZone: 'cove_bastion_quay',
    recommendedRadiusM: 2.6,
    roleSummary: 'Black Sail Pirate cove defense naval gun-carriage with stepped oak cheeks, tarnished-bronze barrel, iron shot pyramid, powder cask, and glowing linstock match.',
  }),
  sg_copperanvil_steam_drill_bore: Object.freeze({
    targetId: 'copper_uplands',
    atlasBeltId: 'copper_uplands',
    faction: 'commonwealth_copperanvil',
    polityIds: Object.freeze(['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition']),
    role: 'subterranean_steam_drill',
    placementZone: 'uplands_tunnel_approach',
    recommendedRadiusM: 3.0,
    roleSummary: 'Dwarven Copperanvil wheeled steam tunneling drill-engine with riveted copper boiler, glowing coal firebox grille, twin brass exhaust stacks, and triple-helix steel auger cone.',
  }),
  sg_drow_obsidian_web_ballista: Object.freeze({
    targetId: 'drow_underdark_watch_camp',
    campTemplate: 'drow_underdark_watch_camp',
    faction: 'drow_underdark_watch',
    polityIds: Object.freeze(['neutral_astral_monastic_order']),
    role: 'snare_ballista',
    placementZone: 'underdark_chokepoint_ledge',
    recommendedRadiusM: 2.8,
    roleSummary: 'Underdark Drow faceted basalt and wrought-silver snare-launcher ballista with swept chitin bow-arms, braided glowing-silk bowstring, barbed grapple bolt, and violet crystal sight.',
  }),
});

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'sg_orc_redfang_bone_catapult',
    name: '红牙兽人巨骨攻城投石车',
    nameEn: 'Redfang Orc Bone Siege Catapult',
    functionalSlotType: 'decor',
    declaredDrawCalls: 12,
    bounds: {
      min: { x: -1.2969, y: 0, z: -1.9375 },
      max: { x: 1.2969, y: 3.1563, z: 1.9375 },
    },
  },
  {
    idx: 1,
    id: 'sg_blacksail_brass_swivel_cannon',
    name: '黑帆青铜回旋海岸舰炮',
    nameEn: 'Black Sail Brass Swivel Cannon',
    functionalSlotType: 'decor',
    declaredDrawCalls: 11,
    bounds: {
      min: { x: -1.1, y: 0, z: -1.3875 },
      max: { x: 1.1, y: 1.95, z: 1.3875 },
    },
  },
  {
    idx: 2,
    id: 'sg_copperanvil_steam_drill_bore',
    name: '铜砧矮人蒸汽螺旋掘进机',
    nameEn: 'Copperanvil Steam Drill Bore',
    functionalSlotType: 'decor',
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -1.0781, y: 0, z: -1.9688 },
      max: { x: 1.0781, y: 2.5625, z: 1.9688 },
    },
  },
  {
    idx: 3,
    id: 'sg_drow_obsidian_web_ballista',
    name: '卓尔黑曜石蛛丝捕网弩炮',
    nameEn: 'Drow Obsidian Web Ballista',
    functionalSlotType: 'decor',
    declaredDrawCalls: 10,
    bounds: {
      min: { x: -1.3875, y: 0, z: -1.6 },
      max: { x: 1.3875, y: 2.225, z: 1.6 },
    },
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
  const vs = mod.VOXEL_SIZE_METERS;
  const interactionSockets = mod.INTERACTION_SOCKETS;
  const factionLink = SIEGE_FACTION_LINKS[spec.id];
  const { id, name, nameEn, functionalSlotType } = spec;
  const category = 'furnishing';
  const baseClass = 'PlaceableInteriorFurnishingBase';
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const footprintRadiusM = +(Math.hypot(widthM, depthM) * 0.5).toFixed(3);
  const lore = `${name} (${nameEn}), ${factionLink.faction} fortification war-machine deployed at ${factionLink.targetId}, sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([
    'faction_siege_and_fortifications',
    'siege_engine',
    'war_machine',
    factionLink.faction,
    factionLink.targetId,
    factionLink.role,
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
      tag: 'siege_engine',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS.furnishing;
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(2, cap.maxDrawCalls),
    sharedMaterialKeys: Object.freeze([...mod.MATERIAL_KEYS]),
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
    maxSlopeDeg: 10,
    clearanceRadiusM: factionLink.recommendedRadiusM,
    targetId: factionLink.targetId,
    faction: factionLink.faction,
    role: factionLink.role,
    placementZone: factionLink.placementZone,
  });
  const furnishingMeta = Object.freeze({
    functionalSlotType,
    footprintW: Math.max(1, Math.ceil(widthM)),
    footprintD: Math.max(1, Math.ceil(depthM)),
    heightM,
    voxelSize: vs,
    forbidStaticWater: true,
    siegeFactionLink: factionLink,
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    forbidStaticWater: true,
    dimensions,
    placement,
    furnishingMeta,
    interactionSockets,
    siegeFactionLink: factionLink,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  forbidStaticWater: true,
  siegeFactionLinks: SIEGE_FACTION_LINKS,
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
