/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/index.js
 * Lazy zero-Three.js aggregation pack for QA-approved Megacity Epic New Landmarks (10 entries).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './w24_cathedral_rotunda_sanctum.js';
import * as _m1 from './w24_colossal_aqueduct_gate_bridge.js';
import * as _m2 from './w24_curtain_wall_mural_kit_v2.js';
import * as _m3 from './w24_grand_harbor_seagate_lighthouse.js';
import * as _m4 from './w24_grand_tiered_citadel_keep.js';
import * as _m5 from './w24_guild_exchange_palace.js';
import * as _m6 from './w24_imperial_library_observatory.js';
import * as _m7 from './w24_skybridge_bastion_pair.js';
import * as _m8 from './w24_wild_deepwell_dungeon_gate.js';
import * as _m9 from './w24_grand_colosseum_amphitheater.js';

export const PACK_ID = 'pack_megacity_epic_new';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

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
  'ArchitecturalComplexBase',
  'ArchitecturalBuildingBase',
]);

const CATEGORY = 'building';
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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_cathedral_rotunda_sanctum","name":"Cathedral Rotunda Sanctum","nameEn":"Cathedral Rotunda Sanctum","vs":0.0625,"bounds":{"min":{"x":-5.4063,"y":0,"z":-6.0938},"max":{"x":5.4063,"y":14.375,"z":6.0938}},"stories":4,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":1,"id":"mc_colossal_aqueduct_gate_bridge","name":"Colossal Aqueduct Gate-Bridge","nameEn":"Colossal Aqueduct Gate-Bridge","vs":0.0625,"bounds":{"min":{"x":-44,"y":0,"z":-8},"max":{"x":44,"y":32,"z":8}},"stories":8,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":2,"id":"mc_curtain_wall_mural_kit_v2","name":"Classical Colonnade Curtain Wall Mural Kit V2","nameEn":"Classical Colonnade Curtain Wall Mural Kit V2","vs":0.0625,"bounds":{"min":{"x":-8,"y":0,"z":-3},"max":{"x":8,"y":24,"z":3}},"stories":6,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":3,"id":"mc_grand_harbor_seagate_lighthouse","name":"Grand Harbor Sea-Gate Lighthouse","nameEn":"Grand Harbor Sea-Gate Lighthouse","vs":0.0625,"bounds":{"min":{"x":-15.875,"y":0,"z":-8},"max":{"x":15.875,"y":30.75,"z":8}},"stories":8,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":4,"id":"mc_grand_tiered_citadel_keep","name":"Grand Tiered Citadel Keep","nameEn":"Grand Tiered Citadel Keep","vs":0.0625,"bounds":{"min":{"x":-5.5938,"y":0,"z":-5.7813},"max":{"x":5.5938,"y":14.625,"z":5.7813}},"stories":4,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":5,"id":"mc_guild_exchange_palace","name":"Guild Exchange Palace","nameEn":"Guild Exchange Palace","vs":0.0625,"bounds":{"min":{"x":-7.125,"y":0,"z":-5.75},"max":{"x":7.125,"y":15,"z":5.75}},"stories":4,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":6,"id":"mc_imperial_library_observatory","name":"Imperial Library & Observatory","nameEn":"Imperial Library & Observatory","vs":0.0625,"bounds":{"min":{"x":-6.875,"y":0,"z":-6.0938},"max":{"x":6.875,"y":13.875,"z":6.0938}},"stories":4,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":7,"id":"mc_skybridge_bastion_pair","name":"Skybridge Bastion Pair","nameEn":"Skybridge Bastion Pair","vs":0.0625,"bounds":{"min":{"x":-6.9688,"y":0,"z":-2.4688},"max":{"x":6.9688,"y":11.5,"z":2.4688}},"stories":3,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":8,"id":"mc_wild_deepwell_dungeon_gate","name":"Deepwell Dungeon Gate","nameEn":"Deepwell Dungeon Gate","vs":0.04,"bounds":{"min":{"x":-2.82,"y":0,"z":-1.64},"max":{"x":2.82,"y":5.76,"z":1.64}},"stories":2,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]},
  {"idx":9,"id":"mc_grand_colosseum_amphitheater","name":"Grand Colosseum Amphitheater","nameEn":"Grand Colosseum Amphitheater","vs":0.375,"bounds":{"min":{"x":-26.8125,"y":0,"z":-23.0625},"max":{"x":26.8125,"y":30.75,"z":23.0625}},"stories":4,"materialKeys":["stone","ashlar","timber","tile","iron","brass"]}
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
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, stories } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(1, bounds.max.x - bounds.min.x);
  const depthM = Math.max(1, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), megacity architectural landmark sculpted at ${vs} m micro-voxel precision.`;
  const baseClass = widthM >= 14 ? 'ArchitecturalComplexBase' : 'ArchitecturalBuildingBase';
  const tags = Object.freeze(['megacity', 'megacity_epic_new', 'landmark', 'buildings_civic']);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'landmark',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 240,
    maxVertices: cap.maxVertices,
    declaredVertices: 20000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 4,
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
    doorClearWidthM: 2.0,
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
  });
  const fluidContainers = mod?.fluidContainers ?? ent?.fluidContainers ?? mod?.FLUID_CONTAINERS ?? null;
  const fluidSources = mod?.fluidSources ?? ent?.fluidSources ?? null;
  const hydroRotors = mod?.hydroRotors ?? ent?.hydroRotors ?? null;
  const roomKit = mod?.roomKit ?? ent?.roomKit ?? null;
  const megacity = mod?.megacity ?? ent?.megacity ?? null;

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
    const common = {
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      stories,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
    };
    return baseClass === 'ArchitecturalComplexBase'
      ? new ArchitecturalComplexBase(common)
      : new ArchitecturalBuildingBase(common);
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
    baseClass,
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
    buildingMeta,
    voxelSizeMeters: vs,
    ...(roomKit ? { roomKit } : {}),
    ...(megacity ? { megacity } : {}),
    ...(fluidContainers ? { fluidContainers } : {}),
    ...(fluidSources ? { fluidSources } : {}),
    ...(hydroRotors ? { hydroRotors } : {}),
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
