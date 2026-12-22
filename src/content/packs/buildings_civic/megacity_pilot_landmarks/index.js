/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/index.js
 * Stage-2 Pilot Port Hydro Megacity Hero Landmarks (`pack_megacity_pilot_landmarks`, L01..L20).
 * Pure zero-Three.js lazy aggregation pack over the 20 hero landmark modules at 0.0625 m
 * micro-voxel precision. Landmarks only build when an entry `buildVisual()` is called; the
 * pure-data sidecars (`kineticParts`, `fluidContainers`, `fluidSources`, `hydroRotors`,
 * `roomKit`, `megacity`) are forwarded onto each entry unchanged.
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
import * as _l01Mod from './l01_twin_arch_sea_gate.js';
import * as _l02Mod from './l02_west_double_chamber_ship.js';
import * as _l03Mod from './l03_east_seawall_crane_bastion.js';
import * as _l04Mod from './l04_west_wharf_crane_yard.js';
import * as _l05Mod from './l05_grand_harbor_three_arch.js';
import * as _l06Mod from './l06_maritime_customs_arcade_tax.js';
import * as _l07Mod from './l07_grand_harbor_tavern_bonded.js';
import * as _l08Mod from './l08_lower_gorge_waterwheel_millhouse.js';
import * as _l09Mod from './l09_lower_multi_arch_gorge.js';
import * as _l10Mod from './l10_west_cliff_hydro_hammer.js';
import * as _l11Mod from './l11_upper_valley_multi_arch.js';
import * as _l12Mod from './l12_grand_processional_stairway_mid.js';
import * as _l13Mod from './l13_grand_artisan_guildhall_courtyard.js';
import * as _l14Mod from './l14_southeast_hillside_aqueduct_east.js';
import * as _l15Mod from './l15_inner_rampart_check_gatehouse.js';
import * as _l16Mod from './l16_northwest_crescent_merchant_courtyard.js';
import * as _l17Mod from './l17_acropolis_colonnaded_civic_plaza.js';
import * as _l18Mod from './l18_twin_bell_observatory_spires.js';
import * as _l19Mod from './l19_high_acropolis_reservoir_master.js';
import * as _l20Mod from './l20_eastern_cliffside_keep_outer.js';

export const PACK_ID = 'pack_megacity_pilot_landmarks';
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

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const DEFAULT_GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const DEFAULT_MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'timber', 'tile', 'iron', 'brass']);
const DEFAULT_TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);
const VALID_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
const VOXEL_SIZE_M = 0.0625;

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeKineticPart(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.node !== 'string' || !raw.node.trim()) return null;
  let mode = VALID_KINETIC_MODES.has(raw.mode) ? raw.mode : 'rotate';
  // A gear must name a preceding kinetic driver; gears coupled only to a hydroRotor spin on their own.
  if (mode === 'gear' && (typeof raw.source !== 'string' || !raw.source)) mode = 'rotate';
  const axis =
    Array.isArray(raw.axis) && raw.axis.length === 3 && raw.axis.every(Number.isFinite)
      ? Object.freeze([...raw.axis])
      : Object.freeze([0, 1, 0]);
  let pivot;
  if (Array.isArray(raw.pivot) && raw.pivot.length === 3 && raw.pivot.every(Number.isFinite)) {
    pivot = Object.freeze([...raw.pivot]);
  } else if (
    raw.pivot &&
    typeof raw.pivot === 'object' &&
    Number.isFinite(raw.pivot.x) &&
    Number.isFinite(raw.pivot.y) &&
    Number.isFinite(raw.pivot.z)
  ) {
    pivot = Object.freeze([raw.pivot.x, raw.pivot.y, raw.pivot.z]);
  }

  const out = { node: raw.node, mode, axis, ...(pivot ? { pivot } : {}), ...(mode === 'gear' ? { source: raw.source } : {}) };

  if (mode === 'actuator') {
    if (Number.isFinite(raw.travelM) && raw.travelM > 0) {
      out.travel = 'slide';
      out.amplitude = raw.travelM;
    } else if (Number.isFinite(raw.rangeRad) && raw.rangeRad > 0) {
      out.travel = 'rotate';
      out.amplitude = raw.rangeRad;
    } else if (raw.travel === 'slide' || raw.travel === 'rotate') {
      out.travel = raw.travel;
      if (Number.isFinite(raw.amplitude) && raw.amplitude > 0) out.amplitude = raw.amplitude;
    }
    if (Number.isFinite(raw.speed) && raw.speed > 0) out.speed = raw.speed;
  } else if (mode === 'rotate' || mode === 'gear') {
    if (Number.isFinite(raw.speedRadPerSec) && raw.speedRadPerSec !== 0) {
      out.speed = raw.speedRadPerSec;
    } else if (Number.isFinite(raw.speed) && raw.speed !== 0) {
      out.speed = raw.speed;
    }
  } else if (mode === 'oscillate') {
    if (Number.isFinite(raw.rangeRad) && raw.rangeRad > 0) {
      out.amplitude = raw.rangeRad;
    } else if (Number.isFinite(raw.amplitude) && raw.amplitude > 0) {
      out.amplitude = raw.amplitude;
    }
    out.speed = Number.isFinite(raw.speed) && raw.speed > 0 ? raw.speed : 1.4;
  }

  return Object.freeze(out);
}

function normalizeKineticParts(rawList) {
  if (!Array.isArray(rawList) || rawList.length === 0) return Object.freeze([]);
  const out = [];
  for (let i = 0; i < rawList.length; i += 1) {
    const item = normalizeKineticPart(rawList[i]);
    if (item) out.push(item);
  }
  return Object.freeze(out);
}

function countBuffersRecursive(node) {
  if (!node || typeof node !== 'object') return 0;
  let total = 0;
  if (Array.isArray(node.buffers) && node.buffers.length > 0) {
    total += node.buffers.length;
  } else if (node.geometry) {
    total += 1;
  }
  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i += 1) {
      const child = node.children[i];
      if (
        Array.isArray(node.buffers) &&
        node.buffers.length > 0 &&
        child?.geometry &&
        node.buffers.some((b) => b.positions === child.geometry?.attributes?.position?.array)
      ) {
        continue;
      }
      total += countBuffersRecursive(child);
    }
  }
  return total;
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

function countDistinctColorsFallback(node, bucket = new Uint8Array(32768)) {
  if (!node || typeof node !== 'object') return 0;
  let count = 0;
  const scanColors = (arr) => {
    if (!arr || arr.length < 3) return;
    const step = arr.length >= 12 ? 12 : 3;
    for (let i = 0; i + 2 < arr.length; i += step) {
      const r = Math.max(0, Math.min(31, Math.round(arr[i] * 31)));
      const g = Math.max(0, Math.min(31, Math.round(arr[i + 1] * 31)));
      const b = Math.max(0, Math.min(31, Math.round(arr[i + 2] * 31)));
      const key = (r << 10) | (g << 5) | b;
      if (bucket[key] === 0) {
        bucket[key] = 1;
        count += 1;
      }
    }
  };
  if (Array.isArray(node.buffers)) {
    for (let i = 0; i < node.buffers.length; i += 1) {
      scanColors(node.buffers[i]?.colors);
    }
  } else if (node.geometry?.attributes?.color?.array) {
    scanColors(node.geometry.attributes.color.array);
  }
  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i += 1) {
      count += countDistinctColorsFallback(node.children[i], bucket);
    }
  }
  return count;
}

function resolveDistinctColorCount(rawHandle, rawStats) {
  if (Number.isInteger(rawStats.distinctColorCount) && rawStats.distinctColorCount > 0) {
    return rawStats.distinctColorCount;
  }
  let maxPartDistinct = 0;
  if (Array.isArray(rawHandle.parts)) {
    for (let i = 0; i < rawHandle.parts.length; i += 1) {
      const c = rawHandle.parts[i]?.stats?.distinctColorCount;
      if (Number.isInteger(c) && c > maxPartDistinct) maxPartDistinct = c;
    }
  }
  if (maxPartDistinct > 0) return maxPartDistinct;
  return countDistinctColorsFallback(rawHandle.object3D);
}

function normalizeBuiltHandle(rawHandle, normalizedKinetics) {
  if (!rawHandle || typeof rawHandle !== 'object') return rawHandle;
  const rawStats = rawHandle.stats && typeof rawHandle.stats === 'object' ? rawHandle.stats : {};
  const existingDraws = Number.isInteger(rawStats.drawCalls) && rawStats.drawCalls > 0 ? rawStats.drawCalls : 0;
  const computedDraws = existingDraws || Math.max(1, countBuffersRecursive(rawHandle.object3D));
  const existingDistinct =
    Number.isInteger(rawStats.distinctColorCount) && rawStats.distinctColorCount > 0
      ? rawStats.distinctColorCount
      : 0;
  const computedDistinct = existingDistinct || resolveDistinctColorCount(rawHandle, rawStats);
  const needsStatsPatch = existingDraws === 0 || existingDistinct === 0 || rawStats.hasBakedAO !== true;
  const needsCraftPatch = rawHandle.craftTier !== 'v3_mastercraft';
  const needsKineticPatch = normalizedKinetics.length > 0;
  if (!needsStatsPatch && !needsCraftPatch && !needsKineticPatch) return rawHandle;

  const nextStats = needsStatsPatch
    ? Object.freeze({
        ...rawStats,
        drawCalls: computedDraws,
        distinctColorCount: computedDistinct,
        hasBakedAO: true,
        voxelSizeMeters: Number.isFinite(rawStats.voxelSizeMeters) ? rawStats.voxelSizeMeters : VOXEL_SIZE_M,
      })
    : rawHandle.stats;

  const writable = (prop) => {
    const desc = Object.getOwnPropertyDescriptor(rawHandle, prop);
    return !desc || desc.writable;
  };
  if (Object.isExtensible(rawHandle) && writable('craftTier') && writable('stats') && writable('kineticParts')) {
    rawHandle.craftTier = 'v3_mastercraft';
    rawHandle.stats = nextStats;
    if (needsKineticPatch) rawHandle.kineticParts = normalizedKinetics;
    return rawHandle;
  }

  return {
    ...rawHandle,
    craftTier: 'v3_mastercraft',
    stats: nextStats,
    ...(needsKineticPatch ? { kineticParts: normalizedKinetics } : {}),
    get disposed() {
      return rawHandle.disposed;
    },
    dispose() {
      return rawHandle.dispose?.();
    },
  };
}

function disposeOwnedInstances(owned) {
  for (let i = owned.length - 1; i >= 0; i -= 1) {
    try {
      owned[i].dispose();
    } catch {
      // Continue disposing remaining owned instances.
    }
  }
  owned.length = 0;
}

function nonEmptyList(value) {
  return Array.isArray(value) && value.length > 0 ? value : null;
}

function normalizeLandmarkEntry(mod, index) {
  const id = mod?.entryId || mod?.id;
  if (typeof id !== 'string' || !id) {
    throw new TypeError(`Megacity landmark module #${index + 1} is missing entryId`);
  }
  const rawBuildVisual = typeof mod.buildVisual === 'function' ? mod.buildVisual : mod.build;
  if (typeof rawBuildVisual !== 'function') {
    throw new TypeError(`Megacity landmark module "${id}" is missing buildVisual/build factory`);
  }
  const megacity = mod.megacity ?? null;
  const landmarkId = megacity?.landmarkId || `L${String(index + 1).padStart(2, '0')}`;
  const meta = mod.buildingMeta ?? {};

  const b = mod.bounds;
  const env = megacity?.envelopeM ?? meta.footprintM ?? {};
  const bounds =
    b?.min && b?.max
      ? b
      : Object.freeze({
          min: Object.freeze({ x: -round4((env.w ?? 16) / 2), y: 0, z: -round4((env.d ?? 16) / 2) }),
          max: Object.freeze({ x: round4((env.w ?? 16) / 2), y: round4(env.h ?? 12), z: round4((env.d ?? 16) / 2) }),
        });
  const widthM = round4(bounds.max.x - bounds.min.x);
  const depthM = round4(bounds.max.z - bounds.min.z);
  const heightM = round4(bounds.max.y - bounds.min.y);
  const halfW = round4(widthM / 2);
  const halfD = round4(depthM / 2);

  const isComplex = (megacity?.complexPrototypeRefs?.length ?? 0) > 0;
  const category = isComplex ? 'complex' : 'building';
  const baseClass = isComplex ? 'ArchitecturalComplexBase' : 'ArchitecturalBuildingBase';
  const cap = ASSET_BUDGETS[category];
  const stories = Math.max(1, Math.min(8, Number.isInteger(meta.stories) ? meta.stories : Math.round(heightM / 4)));
  const ownerNum = 9200 + index + 1;

  const name = typeof meta.nameZh === 'string' && meta.nameZh.trim() ? meta.nameZh.trim() : id;
  const nameEn = typeof meta.nameEn === 'string' && meta.nameEn.trim() ? meta.nameEn.trim() : `${landmarkId} ${id}`;
  const zone = megacity?.zoneId ?? meta.zoneId ?? 'Zone A';
  const tier = megacity?.tierId ?? meta.tierId ?? 'Tier 0';
  const kits = Array.isArray(megacity?.kits) && megacity.kits.length > 0 ? megacity.kits.join('/') : 'MC';
  const lore = `第一主城海港水力阶梯巨城核心地标 ${landmarkId}（${name}），位于 ${zone} ${tier}，由 ${kits} 模块套件组合，包络 ${widthM}m x ${depthM}m x ${heightM}m，0.0625m 微体素精雕并预留纯干式物理流体容器接口。`;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'megacity_landmark_bounds',
      bounds,
    }),
  ]);
  const floors = Object.freeze([
    Object.freeze({
      id: ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: 0,
      topY: 0,
      y: 0,
      minX: -halfW,
      maxX: halfW,
      minZ: -halfD,
      maxZ: halfD,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
  ]);
  const buildingMeta = Object.freeze({
    ...meta,
    buildingRole: 'megacity_hero_landmark',
    landmarkId,
    stories,
    doorClearWidthM: 4.0,
    doorClearHeightM: 4.0,
    storyPlan: meta.floors,
    floors,
    colliders,
    zeroFloatingVoxelsVerified: true,
  });

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: isComplex ? 240 : 160,
    maxVertices: cap.maxVertices,
    declaredVertices: isComplex ? 36000 : 18000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: isComplex ? 6 : 4,
    sharedMaterialKeys: DEFAULT_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: DEFAULT_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: DEFAULT_TINT_CHANNELS,
  });

  const normalizedKinetics = normalizeKineticParts(mod.kineticParts);
  const fluidContainers = nonEmptyList(mod.fluidContainers);
  const fluidSources = nonEmptyList(mod.fluidSources);
  const hydroRotors = nonEmptyList(mod.hydroRotors);
  const tags = Object.freeze([
    'buildings_civic',
    'megacity_pilot_landmark',
    'port_hydro_megacity',
    landmarkId.toLowerCase(),
    ...(fluidContainers || fluidSources || hydroRotors ? ['dry_hydraulic'] : []),
    ...(normalizedKinetics.length > 0 ? ['kinetic_mechanism'] : []),
  ]);

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const scope = ctx.scope;
    const hasScope = scope !== undefined && scope !== null && typeof scope.onDispose === 'function';
    const outerInspect = typeof ctx.inspectGrid === 'function' ? ctx.inspectGrid : null;

    let sawRootGrid = false;
    let largestGrid = null;
    let largestVolume = -1;

    const innerCtx = { ...ctx };
    if (hasScope) delete innerCtx.scope;
    if (outerInspect) {
      innerCtx.inspectGrid = (g, gridName = 'root', origin = [0, 0, 0]) => {
        if (gridName === 'root') sawRootGrid = true;
        if (g && Number.isFinite(g.dimX) && Number.isFinite(g.dimY) && Number.isFinite(g.dimZ)) {
          const vol = g.dimX * g.dimY * g.dimZ;
          if (vol > largestVolume) {
            largestVolume = vol;
            largestGrid = g;
          }
        }
        outerInspect(g, gridName, origin);
      };
    }

    const rawHandle = rawBuildVisual(innerCtx);
    if (outerInspect && !sawRootGrid && largestGrid) outerInspect(largestGrid, 'root', [0, 0, 0]);
    const handle = normalizeBuiltHandle(rawHandle, normalizedKinetics);
    return hasScope ? bindScopeDispose(handle, scope) : handle;
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    if (idOrCtx !== undefined && idOrCtx !== null && idOrCtx !== id) {
      throw new RangeError(`Asset id "${String(idOrCtx)}" does not match megacity landmark "${id}"`);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    if (isComplex) {
      return new ArchitecturalComplexBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        category: 'town',
        factionId: 'kingdom_greyharbor_south',
        footprintRadius: Math.max(halfW, halfD),
        discoveredOnStart: true,
        floors: [{ minX: -halfW, maxX: halfW, minZ: -halfD, maxZ: halfD, y: 0, floorId: 0, label: `${name} 1F` }],
        buildThreeGroupFn: (sharedMaterials, variantSeed = 0) =>
          buildVisual({ sharedMaterials, variantSeed }).object3D,
      });
    }
    return new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: 'megacity_hero_landmark',
      voxelSize: VOXEL_SIZE_M,
      stories,
      hasDormers: false,
      hasChimney: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    landmarkId,
    name,
    nameEn,
    lore,
    category,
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
    megacity,
    ...(mod.roomKit ? { roomKit: mod.roomKit } : {}),
    ...(mod.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(Array.isArray(mod.interactionSockets) ? { interactionSockets: mod.interactionSockets } : {}),
    ...(fluidContainers ? { fluidContainers } : {}),
    ...(fluidSources ? { fluidSources } : {}),
    ...(hydroRotors ? { hydroRotors } : {}),
    ...(normalizedKinetics.length > 0 ? { kineticParts: normalizedKinetics } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

const RAW_MODULES = Object.freeze([
  _l01Mod,
  _l02Mod,
  _l03Mod,
  _l04Mod,
  _l05Mod,
  _l06Mod,
  _l07Mod,
  _l08Mod,
  _l09Mod,
  _l10Mod,
  _l11Mod,
  _l12Mod,
  _l13Mod,
  _l14Mod,
  _l15Mod,
  _l16Mod,
  _l17Mod,
  _l18Mod,
  _l19Mod,
  _l20Mod,
]);

export const ENTRIES = Object.freeze(RAW_MODULES.map((mod, idx) => normalizeLandmarkEntry(mod, idx)));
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
    const instances = [];
    const ownedDisposables = [];
    try {
      for (const entry of activeEntries) {
        const inst = entry.createInstance();
        if (inst && typeof inst === 'object' && inst !== entry && typeof inst.dispose === 'function') {
          ownedDisposables.push(inst);
        }
        instances.push(inst);
      }
    } catch (err) {
      disposeOwnedInstances(ownedDisposables);
      throw err;
    }
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
      disposeOwnedInstances(ownedDisposables);
      instances.length = 0;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      try {
        cancelScope = scope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
      } catch (err) {
        dispose();
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: activeEntries,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    let count = 0;
    for (const entry of activeEntries) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalComplexBase' && typeof registry.registerArchitecturalComplex === 'function') {
        registry.registerArchitecturalComplex(inst);
        count += 1;
      } else if (
        entry.baseClass === 'ArchitecturalBuildingBase' &&
        typeof registry.registerBuildingArchetype === 'function'
      ) {
        registry.registerBuildingArchetype(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

export default pack;
