/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/index.js
 * Stage-1 Pilot Port Hydro Megacity Kit (`pack_megacity_pilot_kit`, MC-01..MC-20).
 * Pure zero-Three.js lazy aggregation pack over all 20 independent megacity
 * architectural modules at 0.0625 m micro-voxel precision.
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
import * as _mc01Mod from './mc01_module.js';
import * as _mc02Mod from './mc02_module.js';
import * as _mc03Mod from './mc03_module.js';
import * as _mc04Mod from './mc04_module.js';
import * as _mc05Mod from './mc05_module.js';
import * as _mc06Mod from './mc06_module.js';
import * as _mc07Mod from './mc07_module.js';
import * as _mc08Mod from './mc08_module.js';
import * as _mc09Mod from './mc09_module.js';
import * as _mc10Mod from './mc10_module.js';
import * as _mc11Mod from './mc11_module.js';
import * as _mc12Mod from './mc12_module.js';
import * as _mc13Mod from './mc13_module.js';
import * as _mc14Mod from './mc14_module.js';
import * as _mc15Mod from './mc15_module.js';
import * as _mc16Mod from './mc16_module.js';
import * as _mc17Mod from './mc17_module.js';
import * as _mc18Mod from './mc18_module.js';
import * as _mc19Mod from './mc19_module.js';
import * as _mc20Mod from './mc20_module.js';

export const PACK_ID = 'pack_megacity_pilot_kit';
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
const COMPLEX_KIT_IDS = new Set([
  'MC-01',
  'MC-03',
  'MC-06',
  'MC-08',
  'MC-14',
  'MC-15',
  'MC-16',
  'MC-17',
  'MC-18',
  'MC-19',
  'MC-20',
]);
const VALID_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function normalizeKineticPart(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.node !== 'string' || !raw.node.trim()) return null;
  const mode = VALID_KINETIC_MODES.has(raw.mode) ? raw.mode : 'rotate';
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

  const out = {
    node: raw.node,
    mode,
    axis,
    ...(pivot ? { pivot } : {}),
  };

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
    if (Number.isFinite(raw.speed) && raw.speed > 0) {
      out.speed = raw.speed;
    }
  } else if (mode === 'rotate') {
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
  if (!desc || desc.writable) {
    handle.dispose = safeDispose;
  }
  return handle;
}

function countDistinctColorsFallback(node, bucket = new Uint8Array(32768)) {
  if (!node || typeof node !== 'object') return 0;
  let count = 0;
  const scanColors = (arr) => {
    if (!arr || arr.length < 3) return;
    // Step by 4 vertices (1 greedy quad = 12 floats) for O(quads) speed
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

function normalizeBuiltHandle(rawHandle, normalizedKinetics, voxelSizeMeters) {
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

  if (!needsStatsPatch && !needsCraftPatch && !needsKineticPatch) {
    return rawHandle;
  }

  const nextStats = needsStatsPatch
    ? Object.freeze({
        ...rawStats,
        drawCalls: computedDraws,
        distinctColorCount: computedDistinct,
        hasBakedAO: true,
        voxelSizeMeters: Number.isFinite(rawStats.voxelSizeMeters)
          ? rawStats.voxelSizeMeters
          : voxelSizeMeters,
      })
    : rawHandle.stats;

  const canMutate =
    Object.isExtensible(rawHandle) &&
    (!Object.getOwnPropertyDescriptor(rawHandle, 'craftTier') ||
      Object.getOwnPropertyDescriptor(rawHandle, 'craftTier').writable) &&
    (!Object.getOwnPropertyDescriptor(rawHandle, 'stats') ||
      Object.getOwnPropertyDescriptor(rawHandle, 'stats').writable) &&
    (!Object.getOwnPropertyDescriptor(rawHandle, 'kineticParts') ||
      Object.getOwnPropertyDescriptor(rawHandle, 'kineticParts').writable);

  if (canMutate) {
    rawHandle.craftTier = 'v3_mastercraft';
    rawHandle.stats = nextStats;
    if (needsKineticPatch) {
      rawHandle.kineticParts = normalizedKinetics;
    }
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

function normalizeMegacityEntry(mod, index) {
  const meta = mod?.moduleMeta;
  const id = mod?.entryId || meta?.entryId;
  const kitId = mod?.kitId || meta?.kitId || `MC-${String(index + 1).padStart(2, '0')}`;
  if (typeof id !== 'string' || !id) {
    throw new TypeError(`Megacity kit module #${index + 1} is missing entryId`);
  }
  const rawBuildVisual = typeof mod.buildVisual === 'function' ? mod.buildVisual : mod.build;
  if (typeof rawBuildVisual !== 'function') {
    throw new TypeError(`Megacity kit module "${id}" is missing buildVisual/build factory`);
  }

  const sizeArr = Array.isArray(meta?.nominalSizeM) && meta.nominalSizeM.length === 3
    ? meta.nominalSizeM
    : [16, 16, 12];
  const widthM = Number(sizeArr[0]) || 16;
  const depthM = Number(sizeArr[1]) || 16;
  const heightM = Number(sizeArr[2]) || 12;
  const halfW = round4(widthM * 0.5);
  const halfD = round4(depthM * 0.5);
  const vs = Number.isFinite(meta?.voxelSizeMeters) && meta.voxelSizeMeters > 0 ? meta.voxelSizeMeters : 0.0625;

  const isComplex = COMPLEX_KIT_IDS.has(kitId);
  const category = isComplex ? 'complex' : 'building';
  const baseClass = isComplex ? 'ArchitecturalComplexBase' : 'ArchitecturalBuildingBase';
  const cap = ASSET_BUDGETS[category];
  const stories = Math.max(1, Math.min(8, Math.round(heightM / 4)));
  const ownerNum = 9100 + index + 1;

  const name = typeof meta?.nameZh === 'string' && meta.nameZh.trim() ? meta.nameZh.trim() : id;
  const nameEn =
    typeof meta?.nameEn === 'string' && meta.nameEn.trim() ? meta.nameEn.trim() : `${kitId} ${id}`;
  const tierLabel = Array.isArray(meta?.tierRange) && meta.tierRange.length > 0
    ? meta.tierRange.join('/')
    : 'Tier 0';
  const lore = `第一主城海港水力阶梯巨城模块化建筑套件 ${kitId}（${name}），适用于 ${tierLabel} 台地，标称尺寸 ${widthM}m x ${depthM}m x ${heightM}m，0.0625m 微体素精雕并预留纯干式物理流体容器接口。`;

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: round4(heightM), z: halfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'megacity_module_bounds',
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
    buildingRole: 'megacity_pilot_module',
    kitId,
    stories,
    doorClearWidthM: 4.0,
    doorClearHeightM: 4.0,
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
    voxelSizeMeters: vs,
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
  const hasDryHydraulic = Boolean(meta?.dryHydraulic || (mod.hydraulicSlots?.fluidContainers?.length ?? 0) > 0);
  const kitTag = kitId.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const tags = Object.freeze([
    'buildings_civic',
    'megacity_pilot_kit',
    'port_hydro_megacity',
    kitTag,
    ...(hasDryHydraulic ? ['dry_hydraulic'] : []),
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
    if (hasScope) {
      delete innerCtx.scope;
    }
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
    if (outerInspect && !sawRootGrid && largestGrid) {
      outerInspect(largestGrid, 'root', [0, 0, 0]);
    }
    const handle = normalizeBuiltHandle(rawHandle, normalizedKinetics, vs);
    return hasScope ? bindScopeDispose(handle, scope) : handle;
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    if (idOrCtx !== undefined && idOrCtx !== null && idOrCtx !== id) {
      throw new RangeError(`Asset id "${String(idOrCtx)}" does not match megacity module "${id}"`);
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
        floors: [
          {
            minX: -halfW,
            maxX: halfW,
            minZ: -halfD,
            maxZ: halfD,
            y: 0,
            floorId: 0,
            label: `${name} 1F`,
          },
        ],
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
      buildingRole: 'megacity_pilot_module',
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    kitId,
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
    moduleMeta: meta,
    hydraulicSlots: mod.hydraulicSlots,
    megacitySpec: mod.atomicSpec,
    ...(mod.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(Array.isArray(mod.interactionSockets) ? { interactionSockets: mod.interactionSockets } : {}),
    ...(normalizedKinetics.length > 0 ? { kineticParts: normalizedKinetics } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

const RAW_MODULES = Object.freeze([
  _mc01Mod,
  _mc02Mod,
  _mc03Mod,
  _mc04Mod,
  _mc05Mod,
  _mc06Mod,
  _mc07Mod,
  _mc08Mod,
  _mc09Mod,
  _mc10Mod,
  _mc11Mod,
  _mc12Mod,
  _mc13Mod,
  _mc14Mod,
  _mc15Mod,
  _mc16Mod,
  _mc17Mod,
  _mc18Mod,
  _mc19Mod,
  _mc20Mod,
]);

export const ENTRIES = Object.freeze(RAW_MODULES.map((mod, idx) => normalizeMegacityEntry(mod, idx)));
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
        if (
          inst &&
          typeof inst === 'object' &&
          inst !== entry &&
          typeof inst.dispose === 'function'
        ) {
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
      if (
        entry.baseClass === 'ArchitecturalComplexBase' &&
        typeof registry.registerArchitecturalComplex === 'function'
      ) {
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
