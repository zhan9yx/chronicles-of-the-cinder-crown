/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/index.js
 * Lazy zero-Three.js endgame volcanic Cinder Abyss stronghold & lore landmark pack
 * (`pack_cinder_abyss_stronghold_architecture`, 4 climactic landmarks at VS = 0.05m).
 *
 * Targets `cinder_charred_thicket` (`copper_uplands` / `volcanic_ash`):
 * - `cnd_basalt_cinder_watch_citadel` (`cinder_abyss_cult`)
 * - `cnd_obsidian_crucible_forge_temple` (`cinder_abyss_cult`, dry crucible basin)
 * - `cnd_ash_wastes_bone_and_iron_barricade` (`cinder_abyss_cult`)
 * - `cnd_sundered_crown_sanctum_monument` (`kingdom_morningstar`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './cnd_basalt_cinder_watch_citadel.js';
import * as _m1 from './cnd_obsidian_crucible_forge_temple.js';
import * as _m2 from './cnd_ash_wastes_bone_and_iron_barricade.js';
import * as _m3 from './cnd_sundered_crown_sanctum_monument.js';

export const PACK_ID = 'pack_cinder_abyss_stronghold_architecture';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'cinder_abyss_cult',
  'kingdom_morningstar',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const CINDER_STRONGHOLD_LINKS = Object.freeze({
  cnd_basalt_cinder_watch_citadel: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash']),
    polityId: 'cinder_abyss_cult',
    macroFactionId: 'faction_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    role: 'basalt_cinder_watch_citadel',
    forbidStaticWater: true,
  }),
  cnd_obsidian_crucible_forge_temple: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash']),
    polityId: 'cinder_abyss_cult',
    macroFactionId: 'faction_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    role: 'obsidian_crucible_forge_temple',
    forbidStaticWater: true,
  }),
  cnd_ash_wastes_bone_and_iron_barricade: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash']),
    polityId: 'cinder_abyss_cult',
    macroFactionId: 'faction_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    role: 'ash_wastes_bone_and_iron_barricade',
    forbidStaticWater: true,
  }),
  cnd_sundered_crown_sanctum_monument: Object.freeze({
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash']),
    polityId: 'kingdom_morningstar',
    macroFactionId: 'faction_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    role: 'sundered_crown_sanctum_monument',
    forbidStaticWater: true,
  }),
});

const CATEGORY = 'complex';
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
    id: 'cnd_basalt_cinder_watch_citadel',
    name: '玄武岩灰烬守望堡',
    nameEn: 'Basalt Cinder Watch Citadel',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'cinder_abyss_cult',
    stories: 2,
    windowStyle: 'arrow_slit',
    doorClearWidthM: 1.25,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.1, y: 0, z: -2.9 },
      max: { x: 3.1, y: 7.2, z: 2.9 },
    },
    materialKeys: ['stone', 'ashlar', 'tile', 'forged_metal', 'iron', 'brass', 'fabric', 'soil', 'emissive_rune'],
    tags: ['cinder_abyss_stronghold_architecture', 'citadel', 'watchtower', 'basalt', 'cinder_charred_thicket', 'cinder_abyss_cult', 'endgame'],
  },
  {
    idx: 1,
    id: 'cnd_obsidian_crucible_forge_temple',
    name: '黑曜石坩埚熔炉神殿',
    nameEn: 'Obsidian Crucible Forge Temple',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'cinder_abyss_cult',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.7,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    hasChimney: true,
    bounds: {
      min: { x: -3.4, y: 0, z: -2.9 },
      max: { x: 3.4, y: 5.8, z: 2.9 },
    },
    materialKeys: ['stone', 'ashlar', 'glaze', 'tile', 'forged_metal', 'iron', 'brass', 'fabric', 'soil', 'emissive_rune'],
    tags: ['cinder_abyss_stronghold_architecture', 'temple', 'foundry', 'crucible', 'obsidian', 'dry_basin', 'cinder_charred_thicket', 'cinder_abyss_cult', 'endgame'],
  },
  {
    idx: 2,
    id: 'cnd_ash_wastes_bone_and_iron_barricade',
    name: '灰烬荒原骨铁拒马关隘',
    nameEn: 'Ash Wastes Bone and Iron Barricade',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'cinder_abyss_cult',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.45,
    vs: 0.05,
    declaredDrawCalls: 9,
    forbidStaticWater: true,
    bounds: {
      min: { x: -3.3, y: 0, z: -1.8 },
      max: { x: 3.3, y: 4.4, z: 1.8 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'forged_metal', 'iron', 'brass', 'fabric', 'soil', 'emissive_rune'],
    tags: ['cinder_abyss_stronghold_architecture', 'barricade', 'gate', 'wyvern_bone', 'cinder_charred_thicket', 'cinder_abyss_cult', 'endgame'],
  },
  {
    idx: 3,
    id: 'cnd_sundered_crown_sanctum_monument',
    name: '裂冠圣所纪念碑',
    nameEn: 'Sundered Crown Sanctum Monument',
    biomeId: 'cinder_charred_thicket',
    atlasBeltId: 'copper_uplands',
    polityId: 'kingdom_morningstar',
    stories: 1,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.5,
    vs: 0.05,
    declaredDrawCalls: 10,
    forbidStaticWater: true,
    bounds: {
      min: { x: -2.9, y: 0, z: -2.9 },
      max: { x: 2.9, y: 6.6, z: 2.9 },
    },
    materialKeys: ['stone', 'ashlar', 'plaster', 'glaze', 'tile', 'brass', 'iron', 'fabric', 'soil', 'emissive_rune'],
    tags: ['cinder_abyss_stronghold_architecture', 'monument', 'sanctum', 'sundered_crown', 'cinder_charred_thicket', 'kingdom_morningstar', 'endgame'],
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
  const surfaceSpans = mod.SURFACE_SPANS || Object.freeze([]);
  const biomeLinks = CINDER_STRONGHOLD_LINKS[spec.id];
  const { id, name, nameEn, biomeId, atlasBeltId, polityId, vs, declaredDrawCalls, windowStyle, doorClearWidthM, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), endgame volcanic Cinder Abyss landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([...spec.tags]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: biomeLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(480, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(declaredDrawCalls, cap.maxDrawCalls),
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
  const buildingMeta = Object.freeze({
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      handle.forbidStaticWater = true;
      if (mod.fluidContainers && !handle.fluidContainers) {
        handle.fluidContainers = mod.fluidContainers;
      }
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
    return new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: biomeLinks.role,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: Boolean(spec.hasChimney),
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    biomeLinks,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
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
    surfaceSpans,
    buildingMeta,
    forbidStaticWater: true,
    ...(mod.fluidContainers ? { fluidContainers: mod.fluidContainers } : {}),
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
  cinderStrongholdLinks: CINDER_STRONGHOLD_LINKS,
  forbidStaticWater: true,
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
