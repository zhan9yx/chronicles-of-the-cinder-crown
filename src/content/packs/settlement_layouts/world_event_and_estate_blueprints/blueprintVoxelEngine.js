/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/blueprintVoxelEngine.js
 * Wave R4 V2 Sculpted Architectural Micro-Voxel Engine (`0.115m`, zero speckle noise,
 * 26-neighbor 4-corner Baked Vertex AO + AO-aware 2D Greedy Meshing via `VoxelCraftKernel.js`),
 * plot-local PortableBlueprint factory, AssetDiscoveryMeta builder, and 6-connected BFS
 * anti-floating verifier for `pack_c9_world_event_and_estate_blueprints`.
 *
 * Strict hygiene & isolation compliance:
 * - Only imports PolymorphicBaseClasses.js, contracts/validators.js, and core/VoxelCraftKernel.js
 * - Zero top-level Three.js instantiation
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero random wall/roof/plinth speckle noise (clean plaster/masonry planes + Baked AO)
 * - Zero hardcoded world coordinates or live-asset fields in plot_local blueprints
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  LeasablePremisesArchetypeBase,
  PROSPERITY_STATES,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validatePlotLocalDocument,
} from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

const BLUEPRINT_PACK_ID = 'pack_c9_world_event_and_estate_blueprints';
const BLUEPRINT_METRICS_SHA256_RE = /^[0-9a-f]{64}$/;
const BLUEPRINT_METRICS_TOP_KEYS = new Set(['version', 'packId', 'rows']);
const BLUEPRINT_METRICS_ROW_KEYS = new Set(['id', 'inputDigest', 'metrics']);
const BLUEPRINT_METRICS_BOUNDS_KEYS = new Set(['min', 'max']);
const BLUEPRINT_METRICS_AXES = Object.freeze(['x', 'y', 'z']);
const BLUEPRINT_METRICS_AXIS_KEYS = new Set(BLUEPRINT_METRICS_AXES);
const BLUEPRINT_METRICS_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const BLUEPRINT_LOD_INT_KEYS = Object.freeze([
  'vertexCount',
  'triangleCount',
  'quadCount',
  'primitiveCount',
  'drawCalls',
  'solidVoxels',
  'distinctColorCount',
  'distinctColors',
  'exposedColorCount',
]);
const BLUEPRINT_MASTERCRAFT_META_KEYS = new Set([
  'shellSpec',
  'foundationMeta',
  'interiorMode',
  'glassPanes',
  'clothParts',
  'waterFeatures',
  'waterLayout',
  'kineticParts',
]);
const BLUEPRINT_MASTERCRAFT_ARRAY_KEYS = new Set([
  'glassPanes',
  'clothParts',
  'waterFeatures',
  'kineticParts',
]);
const BLUEPRINT_MASTERCRAFT_OBJECT_KEYS = new Set([
  'shellSpec',
  'foundationMeta',
  'waterLayout',
]);

function isPlainMetricsObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnMetricsData(obj, key, label) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) {
    throw new Error(`Missing required property "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  if (typeof desc.get === 'function' || typeof desc.set === 'function') {
    throw new TypeError(`Accessor property "${label}" is forbidden in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  return desc.value;
}

function assertCleanMetricsKeys(obj, allowedKeys, label) {
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    throw new TypeError(`Symbol key is forbidden in "${label}" of ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (BLUEPRINT_METRICS_FORBIDDEN_KEYS.has(key)) {
      throw new TypeError(`Forbidden key "${label}.${key}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      throw new TypeError(`Unexpected key "${label}.${key}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || typeof desc.get === 'function' || typeof desc.set === 'function') {
      throw new TypeError(`Accessor property "${label}.${key}" is forbidden in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
  }
}

function cloneAndFreezePureJson(value, label, seen = new WeakSet()) {
  if (value === null) return null;
  const t = typeof value;
  if (t === 'boolean' || t === 'string') return value;
  if (t === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(`Non-finite number at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    return value === 0 ? 0 : value;
  }
  if (t !== 'object') {
    throw new TypeError(`Non-JSON value (${t}) at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  if (seen.has(value)) {
    throw new TypeError(`Cyclic reference at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  seen.add(value);
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      const item = readOwnMetricsData(value, String(i), `${label}[${i}]`);
      out[i] = cloneAndFreezePureJson(item, `${label}[${i}]`, seen);
    }
    seen.delete(value);
    return Object.freeze(out);
  }
  if (!isPlainMetricsObject(value)) {
    throw new TypeError(`Non-plain object at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(value, null, label);
  const out = {};
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    out[key] = cloneAndFreezePureJson(value[key], `${label}.${key}`, seen);
  }
  seen.delete(value);
  return Object.freeze(out);
}

function freezeMeasuredVec3(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid vector "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, BLUEPRINT_METRICS_AXIS_KEYS, label);
  const out = {};
  for (let i = 0; i < BLUEPRINT_METRICS_AXES.length; i += 1) {
    const axis = BLUEPRINT_METRICS_AXES[i];
    const val = readOwnMetricsData(raw, axis, `${label}.${axis}`);
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new TypeError(`Non-finite coordinate "${label}.${axis}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    out[axis] = val === 0 ? 0 : val;
  }
  return Object.freeze(out);
}

function freezeMeasuredBounds(raw, label, entryId) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid bounds "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, BLUEPRINT_METRICS_BOUNDS_KEYS, label);
  const min = freezeMeasuredVec3(readOwnMetricsData(raw, 'min', `${label}.min`), `${label}.min`);
  const max = freezeMeasuredVec3(readOwnMetricsData(raw, 'max', `${label}.max`), `${label}.max`);
  for (let i = 0; i < BLUEPRINT_METRICS_AXES.length; i += 1) {
    const axis = BLUEPRINT_METRICS_AXES[i];
    if (min[axis] > max[axis]) {
      throw new RangeError(
        `Inverted bounds for "${entryId}" on axis "${axis}" at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`
      );
    }
  }
  return Object.freeze({ min, max });
}

function readNonNegativeMetricsInt(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < 0) {
    throw new TypeError(`Invalid integer "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  return val === 0 ? 0 : val;
}

function readPositiveMetricsNumber(obj, key, label) {
  const val = readOwnMetricsData(obj, key, label);
  if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
    throw new TypeError(`Invalid ${key} at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  return val;
}

function freezeMeasuredLod(raw, label, entryId) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid LOD payload "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, null, label);
  const bounds = freezeMeasuredBounds(readOwnMetricsData(raw, 'bounds', `${label}.bounds`), `${label}.bounds`, entryId);
  const buildHash = readOwnMetricsData(raw, 'buildHash', `${label}.buildHash`);
  if (typeof buildHash !== 'string' || !BLUEPRINT_METRICS_SHA256_RE.test(buildHash)) {
    throw new TypeError(`Invalid buildHash at "${label}.buildHash" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  const out = { bounds, buildHash };
  for (let i = 0; i < BLUEPRINT_LOD_INT_KEYS.length; i += 1) {
    const key = BLUEPRINT_LOD_INT_KEYS[i];
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      out[key] = readNonNegativeMetricsInt(raw, key, `${label}.${key}`);
    }
  }
  if (Object.prototype.hasOwnProperty.call(raw, 'voxelSizeMeters')) {
    out.voxelSizeMeters = readPositiveMetricsNumber(raw, 'voxelSizeMeters', `${label}.voxelSizeMeters`);
  }
  return Object.freeze(out);
}

function freezeMastercraftMeta(raw, label) {
  if (!isPlainMetricsObject(raw)) {
    throw new TypeError(`Invalid mastercraftMeta at "${label}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
  }
  assertCleanMetricsKeys(raw, BLUEPRINT_MASTERCRAFT_META_KEYS, label);
  const out = {};
  const keys = Object.getOwnPropertyNames(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const val = raw[key];
    if (key === 'interiorMode') {
      if (typeof val !== 'string' || val.length === 0) {
        throw new TypeError(`Invalid interiorMode at "${label}.${key}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
      }
      out[key] = val;
    } else if (BLUEPRINT_MASTERCRAFT_ARRAY_KEYS.has(key)) {
      if (!Array.isArray(val)) {
        throw new TypeError(`Expected array at "${label}.${key}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
      }
      out[key] = cloneAndFreezePureJson(val, `${label}.${key}`);
    } else if (BLUEPRINT_MASTERCRAFT_OBJECT_KEYS.has(key)) {
      if (!isPlainMetricsObject(val)) {
        throw new TypeError(`Expected plain object at "${label}.${key}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
      }
      out[key] = cloneAndFreezePureJson(val, `${label}.${key}`);
    }
  }
  return Object.freeze(out);
}

export function buildBlueprintDescriptorMetricsIndex(doc) {
  if (!isPlainMetricsObject(doc)) {
    throw new TypeError(`${BLUEPRINT_PACK_ID} descriptorMetrics.json root must be a plain object`);
  }
  assertCleanMetricsKeys(doc, BLUEPRINT_METRICS_TOP_KEYS, '$');
  const version = readOwnMetricsData(doc, 'version', '$.version');
  if (version !== 1) {
    throw new Error(`Unsupported ${BLUEPRINT_PACK_ID} descriptorMetrics.json version: ${JSON.stringify(version)}`);
  }
  const packId = readOwnMetricsData(doc, 'packId', '$.packId');
  if (packId !== BLUEPRINT_PACK_ID) {
    throw new Error(
      `Mismatched descriptorMetrics.json packId: expected "${BLUEPRINT_PACK_ID}", got ${JSON.stringify(packId)}`
    );
  }
  const rows = readOwnMetricsData(doc, 'rows', '$.rows');
  if (!Array.isArray(rows)) {
    throw new TypeError(`${BLUEPRINT_PACK_ID} descriptorMetrics.json rows must be an array`);
  }
  const metricsById = new Map();
  let prevId = null;
  for (let i = 0; i < rows.length; i += 1) {
    const rowPath = `$.rows[${i}]`;
    const row = readOwnMetricsData(rows, String(i), rowPath);
    if (!isPlainMetricsObject(row)) {
      throw new TypeError(`${BLUEPRINT_PACK_ID} descriptorMetrics.json ${rowPath} must be a plain object`);
    }
    assertCleanMetricsKeys(row, BLUEPRINT_METRICS_ROW_KEYS, rowPath);
    const id = readOwnMetricsData(row, 'id', `${rowPath}.id`);
    if (typeof id !== 'string' || id.length === 0 || id !== id.trim() || /\s/.test(id)) {
      throw new TypeError(`Invalid entry id at ${rowPath}.id in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    if (metricsById.has(id)) {
      throw new Error(`Duplicate descriptorMetrics.json row id "${id}" in ${BLUEPRINT_PACK_ID}`);
    }
    if (prevId !== null && prevId > id) {
      throw new Error(`Unsorted descriptorMetrics.json rows in ${BLUEPRINT_PACK_ID}: "${id}" after "${prevId}"`);
    }
    prevId = id;
    const inputDigest = readOwnMetricsData(row, 'inputDigest', `${rowPath}.inputDigest`);
    if (typeof inputDigest !== 'string' || !BLUEPRINT_METRICS_SHA256_RE.test(inputDigest)) {
      throw new TypeError(`Invalid inputDigest for "${id}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    const metrics = readOwnMetricsData(row, 'metrics', `${rowPath}.metrics`);
    if (!isPlainMetricsObject(metrics)) {
      throw new TypeError(`Invalid metrics payload for "${id}" in ${BLUEPRINT_PACK_ID} descriptorMetrics.json`);
    }
    assertCleanMetricsKeys(metrics, null, `${rowPath}.metrics`);
    const bounds = Object.prototype.hasOwnProperty.call(metrics, 'bounds')
      ? freezeMeasuredBounds(metrics.bounds, `${rowPath}.metrics.bounds`, id)
      : null;
    const declaredVertices = readNonNegativeMetricsInt(
      metrics,
      'declaredVertices',
      `${rowPath}.metrics.declaredVertices`
    );
    const declaredPrimitives = readNonNegativeMetricsInt(
      metrics,
      'declaredPrimitives',
      `${rowPath}.metrics.declaredPrimitives`
    );
    const declaredDrawCalls = readNonNegativeMetricsInt(
      metrics,
      'declaredDrawCalls',
      `${rowPath}.metrics.declaredDrawCalls`
    );
    const voxelSizeMeters = readPositiveMetricsNumber(
      metrics,
      'voxelSizeMeters',
      `${rowPath}.metrics.voxelSizeMeters`
    );
    const lod0 = freezeMeasuredLod(readOwnMetricsData(metrics, 'lod0', `${rowPath}.metrics.lod0`), `${rowPath}.metrics.lod0`, id);
    const lod1 = freezeMeasuredLod(readOwnMetricsData(metrics, 'lod1', `${rowPath}.metrics.lod1`), `${rowPath}.metrics.lod1`, id);
    const mastercraftMeta = Object.prototype.hasOwnProperty.call(metrics, 'mastercraftMeta')
      ? freezeMastercraftMeta(metrics.mastercraftMeta, `${rowPath}.metrics.mastercraftMeta`)
      : null;
    metricsById.set(
      id,
      Object.freeze({
        id,
        inputDigest,
        bounds,
        declaredVertices,
        declaredPrimitives,
        declaredDrawCalls,
        voxelSizeMeters,
        lod0,
        lod1,
        mastercraftMeta,
      })
    );
  }
  return metricsById;
}

export const BLUEPRINT_VOXEL_SIZE = 0.115; // <= 0.120m V2 architectural micro-voxel precision
export const BLUEPRINT_FOUNDATION_VOXELS = 21; // -2.415m smooth submerged foundation skirt (in [-2.50m, -2.25m])
export const BLUEPRINT_MIN_Y = Math.round(-(BLUEPRINT_FOUNDATION_VOXELS * BLUEPRINT_VOXEL_SIZE) * 1000) / 1000;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const BLUEPRINT_SHARED_MATERIAL_KEYS = Object.freeze([
  'c9_blueprint_masonry_matte',
  'c9_blueprint_forged_metal',
  'c9_blueprint_lantern_emissive',
]);

export function encodeCell(rgbHex, bucket = MAT_MATTE) {
  return (((bucket + 1) << 24) | (rgbHex & 0xffffff)) >>> 0;
}

export function decodeBucket(cell) {
  return ((cell >>> 24) & 0xff) - 1;
}

export function decodeHex(cell) {
  return cell & 0xffffff;
}

export function matKeyOfCell(cell) {
  const b = decodeBucket(cell);
  return BLUEPRINT_SHARED_MATERIAL_KEYS[b] || BLUEPRINT_SHARED_MATERIAL_KEYS[0];
}

/**
 * V2 Micro-Voxel Architectural Canvas extending `VoxelCraftGrid` so all V2 sculpting
 * operators (`sculptPitchedGableRoof`, `sculptRecessedWindow`, `sculptThinMembrane`,
 * `sculptTaperedSpine`, `ellipsoid`, `meshWithBakedAO`) and packed material-cell helpers
 * operate seamlessly on the exact same 32-bit cell buffer.
 */
export class BlueprintVoxelVolume extends VoxelCraftGrid {
  constructor(nx, ny, nz, voxelSize = BLUEPRINT_VOXEL_SIZE) {
    super(nx, ny, nz, {
      voxelSizeMeters: voxelSize,
      materialKeys: BLUEPRINT_SHARED_MATERIAL_KEYS,
    });
    this.nx = this.dimX;
    this.ny = this.dimY;
    this.nz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
  }

  idx(x, y, z) {
    return (y * this.nz + z) * this.nx + x;
  }

  set(x, y, z, cellOrHex, matKey) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.inBounds(ix, iy, iz)) return;
    if (matKey === undefined && typeof cellOrHex === 'number') {
      if (cellOrHex === 0) {
        this.cells[this._idx(ix, iy, iz)] = 0;
        return;
      }
      if (((cellOrHex >>> 24) & 0xff) > 0) {
        this.cells[this._idx(ix, iy, iz)] = cellOrHex >>> 0;
        return;
      }
    }
    super.set(ix, iy, iz, cellOrHex, matKey ?? 1);
  }

  box(x0, y0, z0, x1, y1, z1, cellOrHex, matKey) {
    if (matKey === undefined && typeof cellOrHex === 'number') {
      if (cellOrHex === 0) {
        this.clearBox(x0, y0, z0, x1, y1, z1);
        return;
      }
      if (((cellOrHex >>> 24) & 0xff) > 0) {
        const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
        const ax1 = Math.min(this.nx - 1, Math.max(Math.round(x0), Math.round(x1)));
        const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
        const ay1 = Math.min(this.ny - 1, Math.max(Math.round(y0), Math.round(y1)));
        const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
        const az1 = Math.min(this.nz - 1, Math.max(Math.round(z0), Math.round(z1)));
        const v = cellOrHex >>> 0;
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            let i = this.idx(ax0, y, z);
            for (let x = ax0; x <= ax1; x += 1) {
              this.cells[i] = v;
              i += 1;
            }
          }
        }
        return;
      }
    }
    super.box(x0, y0, z0, x1, y1, z1, cellOrHex, matKey ?? 1);
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    this.clearBox(x0, y0, z0, x1, y1, z1);
  }

  solidCount() {
    let c = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) c += 1;
    }
    return c;
  }
}

/**
 * 6-connected BFS verifier rooted at foundation/ground level (`vy <= rootMaxVy`).
 */
export function countUnsupportedFloatingVoxels(vol, rootMaxVy = BLUEPRINT_FOUNDATION_VOXELS) {
  const { nx, ny, nz, cells } = vol;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let totalSolid = 0;

  for (let y = 0; y < ny; y += 1) {
    for (let z = 0; z < nz; z += 1) {
      let idx = (y * nz + z) * nx;
      for (let x = 0; x < nx; x += 1, idx += 1) {
        if (cells[idx] !== 0) {
          totalSolid += 1;
          if (y <= rootMaxVy) {
            visited[idx] = 1;
            queue[tail] = idx;
            tail += 1;
          }
        }
      }
    }
  }

  const strideY = nz * nx;
  const strideZ = nx;

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const remY = cur % strideY;
    const cy = (cur - remY) / strideY;
    const cz = (remY / strideZ) | 0;
    const cx = remY - cz * strideZ;

    if (cx > 0) {
      const n = cur - 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cx + 1 < nx) {
      const n = cur + 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cz > 0) {
      const n = cur - strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cz + 1 < nz) {
      const n = cur + strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy > 0) {
      const n = cur - strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy + 1 < ny) {
      const n = cur + strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  return {
    totalSolid,
    connectedSolid: tail,
    floatingVoxels: totalSolid - tail,
    visited,
  };
}

export function pruneToGroundConnected(vol, rootMaxVy = BLUEPRINT_FOUNDATION_VOXELS) {
  const { floatingVoxels, visited } = countUnsupportedFloatingVoxels(vol, rootMaxVy);
  if (floatingVoxels === 0) return 0;
  let removed = 0;
  for (let i = 0; i < vol.cells.length; i += 1) {
    if (vol.cells[i] !== 0 && !visited[i]) {
      vol.cells[i] = 0;
      removed += 1;
    }
  }
  return removed;
}

const RAW_PALETTES = Object.freeze({
  vineyard_slate: {
    plinthA: [0x504d49, MAT_MATTE],
    plinthB: [0x67625b, MAT_MATTE],
    plinthTrim: [0x7e786f, MAT_MATTE],
    cobbleA: [0x888177, MAT_MATTE],
    cobbleB: [0x6e6961, MAT_MATTE],
    mossHex: [0x4b6a3b, MAT_MATTE],
    wallPrimary: [0xd9cfb8, MAT_MATTE],
    wallSecondary: [0xc5b89e, MAT_MATTE],
    wallPlaster: [0xe6decb, MAT_MATTE],
    wallQuoin: [0x8a8275, MAT_MATTE],
    rainStain: [0x9f9482, MAT_MATTE],
    timberDark: [0x4c3422, MAT_MATTE],
    timberLight: [0x7c583a, MAT_MATTE],
    terracottaTrim: [0xa6533a, MAT_MATTE],
    roofMain: [0x3b4858, MAT_MATTE],
    roofAlt: [0x4d5d70, MAT_MATTE],
    roofWeather: [0x2e3946, MAT_MATTE],
    roofRidge: [0xc59a45, MAT_METAL],
    chimneyBrick: [0x7d4537, MAT_MATTE],
    windowGlow: [0xffcc70, MAT_EMISSIVE],
    windowFrame: [0x3b2819, MAT_MATTE],
    shutterHex: [0x2e5848, MAT_MATTE],
    metalIron: [0x343941, MAT_METAL],
    metalBronze: [0xb4863c, MAT_METAL],
    veinsilverLamp: [0x8fd8e8, MAT_EMISSIVE],
    crateWood: [0x966d44, MAT_MATTE],
    awningA: [0x8f2d38, MAT_MATTE],
    awningB: [0xeadfc8, MAT_MATTE],
    foliageA: [0x3b6e35, MAT_MATTE],
    foliageB: [0x5a8d47, MAT_MATTE],
    bloomA: [0xd96073, MAT_MATTE],
    bloomB: [0xf0c24b, MAT_MATTE],
    hearthGlow: [0xff6b28, MAT_EMISSIVE],
    waterGlow: [0x4fa6c4, MAT_EMISSIVE],
  },
  whitebirch_timber: {
    plinthA: [0x555b5e, MAT_MATTE],
    plinthB: [0x6c7377, MAT_MATTE],
    plinthTrim: [0x858d91, MAT_MATTE],
    cobbleA: [0x8f9598, MAT_MATTE],
    cobbleB: [0x72797c, MAT_MATTE],
    mossHex: [0x487447, MAT_MATTE],
    wallPrimary: [0xe3dfd4, MAT_MATTE],
    wallSecondary: [0xcfc9ba, MAT_MATTE],
    wallPlaster: [0xefeae0, MAT_MATTE],
    wallQuoin: [0x878d8e, MAT_MATTE],
    rainStain: [0xa7a397, MAT_MATTE],
    timberDark: [0x5a4431, MAT_MATTE],
    timberLight: [0x9b7955, MAT_MATTE],
    terracottaTrim: [0x6a8d73, MAT_MATTE],
    roofMain: [0x355c4d, MAT_MATTE],
    roofAlt: [0x467462, MAT_MATTE],
    roofWeather: [0x29463b, MAT_MATTE],
    roofRidge: [0xc8a55a, MAT_METAL],
    chimneyBrick: [0x795649, MAT_MATTE],
    windowGlow: [0xffe094, MAT_EMISSIVE],
    windowFrame: [0x443223, MAT_MATTE],
    shutterHex: [0x3b6878, MAT_MATTE],
    metalIron: [0x3b4147, MAT_METAL],
    metalBronze: [0xbd944a, MAT_METAL],
    veinsilverLamp: [0x9ae6ec, MAT_EMISSIVE],
    crateWood: [0xa47b4f, MAT_MATTE],
    awningA: [0x356c5a, MAT_MATTE],
    awningB: [0xf1ece0, MAT_MATTE],
    foliageA: [0x35753c, MAT_MATTE],
    foliageB: [0x5ea158, MAT_MATTE],
    bloomA: [0xe589a2, MAT_MATTE],
    bloomB: [0xf3d46b, MAT_MATTE],
    hearthGlow: [0xff7733, MAT_EMISSIVE],
    waterGlow: [0x5ec4da, MAT_EMISSIVE],
  },
  highland_granite: {
    plinthA: [0x44474d, MAT_MATTE],
    plinthB: [0x585c64, MAT_MATTE],
    plinthTrim: [0x70757f, MAT_MATTE],
    cobbleA: [0x7c8089, MAT_MATTE],
    cobbleB: [0x636770, MAT_MATTE],
    mossHex: [0x4c6840, MAT_MATTE],
    wallPrimary: [0x9a9ea6, MAT_MATTE],
    wallSecondary: [0x838891, MAT_MATTE],
    wallPlaster: [0xb7bbc2, MAT_MATTE],
    wallQuoin: [0x656972, MAT_MATTE],
    rainStain: [0x73777f, MAT_MATTE],
    timberDark: [0x3f2b1d, MAT_MATTE],
    timberLight: [0x6c4c33, MAT_MATTE],
    terracottaTrim: [0x924a36, MAT_MATTE],
    roofMain: [0x2f3640, MAT_MATTE],
    roofAlt: [0x404956, MAT_MATTE],
    roofWeather: [0x232931, MAT_MATTE],
    roofRidge: [0xb07c3e, MAT_METAL],
    chimneyBrick: [0x743e31, MAT_MATTE],
    windowGlow: [0xffbf5e, MAT_EMISSIVE],
    windowFrame: [0x2e2016, MAT_MATTE],
    shutterHex: [0x6e322a, MAT_MATTE],
    metalIron: [0x2c3037, MAT_METAL],
    metalBronze: [0xa67838, MAT_METAL],
    veinsilverLamp: [0x84cfe2, MAT_EMISSIVE],
    crateWood: [0x8b623c, MAT_MATTE],
    awningA: [0x7e2e28, MAT_MATTE],
    awningB: [0xdad3c3, MAT_MATTE],
    foliageA: [0x305832, MAT_MATTE],
    foliageB: [0x497644, MAT_MATTE],
    bloomA: [0xd25548, MAT_MATTE],
    bloomB: [0xe6b547, MAT_MATTE],
    hearthGlow: [0xff5e1f, MAT_EMISSIVE],
    waterGlow: [0x4c9bb8, MAT_EMISSIVE],
  },
  baycliff_limestone: {
    plinthA: [0x5d5950, MAT_MATTE],
    plinthB: [0x757065, MAT_MATTE],
    plinthTrim: [0x8f887b, MAT_MATTE],
    cobbleA: [0x9c9587, MAT_MATTE],
    cobbleB: [0x7f796d, MAT_MATTE],
    mossHex: [0x527549, MAT_MATTE],
    wallPrimary: [0xe8dec7, MAT_MATTE],
    wallSecondary: [0xd5c8ad, MAT_MATTE],
    wallPlaster: [0xf3ecdc, MAT_MATTE],
    wallQuoin: [0xa69981, MAT_MATTE],
    rainStain: [0xb9ac93, MAT_MATTE],
    timberDark: [0x543b27, MAT_MATTE],
    timberLight: [0x886343, MAT_MATTE],
    terracottaTrim: [0xc46341, MAT_MATTE],
    roofMain: [0xa94f33, MAT_MATTE],
    roofAlt: [0xc26344, MAT_MATTE],
    roofWeather: [0x893e27, MAT_MATTE],
    roofRidge: [0xd6ab52, MAT_METAL],
    chimneyBrick: [0x8f4632, MAT_MATTE],
    windowGlow: [0xffd880, MAT_EMISSIVE],
    windowFrame: [0x422e1f, MAT_MATTE],
    shutterHex: [0x2b6b84, MAT_MATTE],
    metalIron: [0x373e46, MAT_METAL],
    metalBronze: [0xc69645, MAT_METAL],
    veinsilverLamp: [0x92e0ee, MAT_EMISSIVE],
    crateWood: [0x9e7449, MAT_MATTE],
    awningA: [0x256485, MAT_MATTE],
    awningB: [0xf4eee0, MAT_MATTE],
    foliageA: [0x3d753b, MAT_MATTE],
    foliageB: [0x619953, MAT_MATTE],
    bloomA: [0xe4667b, MAT_MATTE],
    bloomB: [0xf4c954, MAT_MATTE],
    hearthGlow: [0xff7230, MAT_EMISSIVE],
    waterGlow: [0x42b4d6, MAT_EMISSIVE],
  },
  copper_hearth: {
    plinthA: [0x494441, MAT_MATTE],
    plinthB: [0x5f5854, MAT_MATTE],
    plinthTrim: [0x766e68, MAT_MATTE],
    cobbleA: [0x837a73, MAT_MATTE],
    cobbleB: [0x69615b, MAT_MATTE],
    mossHex: [0x4b673c, MAT_MATTE],
    wallPrimary: [0xb57c60, MAT_MATTE],
    wallSecondary: [0x9d674d, MAT_MATTE],
    wallPlaster: [0xd6c2ad, MAT_MATTE],
    wallQuoin: [0x716862, MAT_MATTE],
    rainStain: [0x855a45, MAT_MATTE],
    timberDark: [0x412c1e, MAT_MATTE],
    timberLight: [0x724f36, MAT_MATTE],
    terracottaTrim: [0xc66b3d, MAT_MATTE],
    roofMain: [0x483d3a, MAT_MATTE],
    roofAlt: [0x5c4f4b, MAT_MATTE],
    roofWeather: [0x362d2b, MAT_MATTE],
    roofRidge: [0xc97e43, MAT_METAL],
    chimneyBrick: [0x7a382a, MAT_MATTE],
    windowGlow: [0xffc468, MAT_EMISSIVE],
    windowFrame: [0x322217, MAT_MATTE],
    shutterHex: [0x3c5449, MAT_MATTE],
    metalIron: [0x30343a, MAT_METAL],
    metalBronze: [0xc07a3e, MAT_METAL],
    veinsilverLamp: [0x8ad5e6, MAT_EMISSIVE],
    crateWood: [0x936941, MAT_MATTE],
    awningA: [0x9e3d29, MAT_MATTE],
    awningB: [0xe6d8c3, MAT_MATTE],
    foliageA: [0x3b6a35, MAT_MATTE],
    foliageB: [0x598948, MAT_MATTE],
    bloomA: [0xdc5d46, MAT_MATTE],
    bloomB: [0xecba49, MAT_MATTE],
    hearthGlow: [0xff581a, MAT_EMISSIVE],
    waterGlow: [0x4da3c2, MAT_EMISSIVE],
  },
  emerald_glass: {
    plinthA: [0x4e5552, MAT_MATTE],
    plinthB: [0x646d69, MAT_MATTE],
    plinthTrim: [0x7d8782, MAT_MATTE],
    cobbleA: [0x8a938f, MAT_MATTE],
    cobbleB: [0x6f7773, MAT_MATTE],
    mossHex: [0x437345, MAT_MATTE],
    wallPrimary: [0xb4624c, MAT_MATTE],
    wallSecondary: [0x9b513d, MAT_MATTE],
    wallPlaster: [0xe2ddd0, MAT_MATTE],
    wallQuoin: [0x78827d, MAT_MATTE],
    rainStain: [0x874939, MAT_MATTE],
    timberDark: [0x3f3326, MAT_MATTE],
    timberLight: [0x745d45, MAT_MATTE],
    terracottaTrim: [0x467968, MAT_MATTE],
    roofMain: [0x6fa6a8, MAT_METAL],
    roofAlt: [0x89bfc0, MAT_METAL],
    roofWeather: [0x528385, MAT_METAL],
    roofRidge: [0xc69d4b, MAT_METAL],
    chimneyBrick: [0x844435, MAT_MATTE],
    windowGlow: [0xffe49c, MAT_EMISSIVE],
    windowFrame: [0x303b38, MAT_METAL],
    shutterHex: [0x2e6452, MAT_MATTE],
    metalIron: [0x2f3a38, MAT_METAL],
    metalBronze: [0xbd9348, MAT_METAL],
    veinsilverLamp: [0xa0edf2, MAT_EMISSIVE],
    crateWood: [0x997249, MAT_MATTE],
    awningA: [0x2d6e59, MAT_MATTE],
    awningB: [0xf0ebe0, MAT_MATTE],
    foliageA: [0x2f7439, MAT_MATTE],
    foliageB: [0x559d52, MAT_MATTE],
    bloomA: [0xe86f8c, MAT_MATTE],
    bloomB: [0xf5cf5b, MAT_MATTE],
    hearthGlow: [0xff702d, MAT_EMISSIVE],
    waterGlow: [0x59c3d8, MAT_EMISSIVE],
  },
  postwar_ashlar: {
    plinthA: [0x4a4947, MAT_MATTE],
    plinthB: [0x605e5b, MAT_MATTE],
    plinthTrim: [0x797672, MAT_MATTE],
    cobbleA: [0x87837e, MAT_MATTE],
    cobbleB: [0x6c6965, MAT_MATTE],
    mossHex: [0x4e6e3f, MAT_MATTE],
    wallPrimary: [0x8d8983, MAT_MATTE],
    wallSecondary: [0xded8ca, MAT_MATTE],
    wallPlaster: [0xebe5d8, MAT_MATTE],
    wallQuoin: [0xc8c0ae, MAT_MATTE],
    rainStain: [0x6b6762, MAT_MATTE],
    timberDark: [0x4d3623, MAT_MATTE],
    timberLight: [0xb48858, MAT_MATTE],
    terracottaTrim: [0xb55a3e, MAT_MATTE],
    roofMain: [0x515862, MAT_MATTE],
    roofAlt: [0xb85f3f, MAT_MATTE],
    roofWeather: [0x3c424a, MAT_MATTE],
    roofRidge: [0xcca04b, MAT_METAL],
    chimneyBrick: [0x8a4837, MAT_MATTE],
    windowGlow: [0xffcf75, MAT_EMISSIVE],
    windowFrame: [0x3a281a, MAT_MATTE],
    shutterHex: [0x355e6e, MAT_MATTE],
    metalIron: [0x343940, MAT_METAL],
    metalBronze: [0xbe8f42, MAT_METAL],
    veinsilverLamp: [0x8fdce9, MAT_EMISSIVE],
    crateWood: [0x9f754a, MAT_MATTE],
    awningA: [0x326282, MAT_MATTE],
    awningB: [0xefe8d8, MAT_MATTE],
    foliageA: [0x3c7138, MAT_MATTE],
    foliageB: [0x5f9650, MAT_MATTE],
    bloomA: [0xe06678, MAT_MATTE],
    bloomB: [0xf2c650, MAT_MATTE],
    hearthGlow: [0xff6826, MAT_EMISSIVE],
    waterGlow: [0x4fb0cf, MAT_EMISSIVE],
  },
  festival_gilded: {
    plinthA: [0x524d47, MAT_MATTE],
    plinthB: [0x69635b, MAT_MATTE],
    plinthTrim: [0x827b71, MAT_MATTE],
    cobbleA: [0x91897e, MAT_MATTE],
    cobbleB: [0x746d64, MAT_MATTE],
    mossHex: [0x496d3c, MAT_MATTE],
    wallPrimary: [0xe2d7c1, MAT_MATTE],
    wallSecondary: [0xcfc1a6, MAT_MATTE],
    wallPlaster: [0xf0e7d5, MAT_MATTE],
    wallQuoin: [0x978c79, MAT_MATTE],
    rainStain: [0xb0a38c, MAT_MATTE],
    timberDark: [0x4f3522, MAT_MATTE],
    timberLight: [0x865f3e, MAT_MATTE],
    terracottaTrim: [0xbd4c38, MAT_MATTE],
    roofMain: [0x344c68, MAT_MATTE],
    roofAlt: [0x466384, MAT_MATTE],
    roofWeather: [0x27394f, MAT_MATTE],
    roofRidge: [0xdfb24c, MAT_METAL],
    chimneyBrick: [0x854434, MAT_MATTE],
    windowGlow: [0xffda7d, MAT_EMISSIVE],
    windowFrame: [0x3d2a1b, MAT_MATTE],
    shutterHex: [0x8c2d36, MAT_MATTE],
    metalIron: [0x353b43, MAT_METAL],
    metalBronze: [0xd1a044, MAT_METAL],
    veinsilverLamp: [0x97e4f0, MAT_EMISSIVE],
    crateWood: [0x9d7348, MAT_MATTE],
    awningA: [0xb42f39, MAT_MATTE],
    awningB: [0xf5ecd7, MAT_MATTE],
    foliageA: [0x346e37, MAT_MATTE],
    foliageB: [0x57944d, MAT_MATTE],
    bloomA: [0xe85a6f, MAT_MATTE],
    bloomB: [0xf7cb4d, MAT_MATTE],
    hearthGlow: [0xff762c, MAT_EMISSIVE],
    waterGlow: [0x53b6d6, MAT_EMISSIVE],
  },
});

export const BLUEPRINT_PALETTES = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_PALETTES).map(([key, def]) => [
      key,
      Object.freeze(
        Object.fromEntries(
          Object.entries(def).map(([slot, [hex, bucket]]) => [slot, encodeCell(hex, bucket)])
        )
      ),
    ])
  )
);

/**
 * Smooth, zero-speckle stepped submerged foundation skirt (`-2.415m .. 0.0m`)
 * with battered lower ashlar plinth, upper cut-stone water table, and paved terrace deck.
 */
export function stampBlueprintFoundationSkirt(vol, x0, z0, x1, z1, pal) {
  const fTop = BLUEPRINT_FOUNDATION_VOXELS;
  vol.box(x0 - 2, 0, z0 - 2, x1 + 2, fTop - 8, z1 + 2, pal.plinthA);
  vol.box(x0 - 1, fTop - 7, z0 - 1, x1 + 1, fTop - 2, z1 + 1, pal.plinthB);
  vol.box(x0, fTop - 1, z0, x1, fTop, z1, pal.plinthTrim);

  if (x1 - x0 >= 6 && z1 - z0 >= 6) {
    vol.box(x0 + 2, fTop, z0 + 2, x1 - 2, fTop, z1 - 2, pal.cobbleA);
  }
  if (x1 - x0 >= 10 && z1 - z0 >= 10) {
    vol.box(x0 + 4, fTop, z0 + 4, x1 - 4, fTop, z1 - 4, pal.cobbleB);
  }

  // Contiguous damp-course mossy corner plinth blocks
  vol.box(x0, fTop - 2, z0, x0 + 2, fTop - 1, z0 + 2, pal.mossHex);
  vol.box(x1 - 2, fTop - 2, z0, x1, fTop - 1, z0 + 2, pal.mossHex);
  vol.box(x0, fTop - 2, z1 - 2, x0 + 2, fTop - 1, z1, pal.mossHex);
  vol.box(x1 - 2, fTop - 2, z1 - 2, x1, fTop - 1, z1, pal.mossHex);
}

/**
 * Zero-speckle 4-facade architectural shell (`wallThick >= 3` for real 2-voxel recessed
 * windows), featuring clean cut-stone dado, stepped corner quoins, belt course,
 * wide structural half-timber bay framing, and interior floor/ceiling decks.
 */
export function stampBlueprintShell4Facade(vol, x0, y0, z0, x1, y1, z1, pal, opts = {}) {
  const t = Math.max(3, opts.wallThick ?? 3);
  const useHalfTimber = opts.useHalfTimber !== false;
  const wainscotH = opts.wainscotH ?? 7;
  const beltVy = opts.beltVy ?? (y0 + Math.max(14, Math.floor((y1 - y0) * 0.52)));
  const bayStep = opts.bayStep ?? 16;

  // 1. Watertight solid architectural core (`wallPrimary` ground, `wallPlaster` upper) eliminating hidden cavity faces
  const lowerTop = Math.min(y1, beltVy);
  vol.box(x0, y0 + 1, z0, x1, lowerTop, z1, pal.wallPrimary);
  if (beltVy < y1) {
    vol.box(x0, beltVy + 1, z0, x1, y1, z1, pal.wallPlaster);
  }

  // 2. Smooth lower masonry wainscot / dado + continuous weathered drip molding
  const dadoTop = Math.min(y1 - 2, y0 + wainscotH);
  vol.box(x0, y0 + 1, z0, x1, dadoTop, z0, pal.wallSecondary);
  vol.box(x0, y0 + 1, z1, x1, dadoTop, z1, pal.wallSecondary);
  vol.box(x0, y0 + 1, z0, x0, dadoTop, z1, pal.wallSecondary);
  vol.box(x1, y0 + 1, z0, x1, dadoTop, z1, pal.wallSecondary);

  vol.box(x0, dadoTop + 1, z0, x1, dadoTop + 1, z0, pal.rainStain);
  vol.box(x0, dadoTop + 1, z1, x1, dadoTop + 1, z1, pal.rainStain);
  vol.box(x0, dadoTop + 1, z0, x0, dadoTop + 1, z1, pal.rainStain);
  vol.box(x1, dadoTop + 1, z0, x1, dadoTop + 1, z1, pal.rainStain);

  // 3. Clean cut-stone corner quoin pilasters with plinth base & upper capital
  const reach = Math.min(3, Math.max(1, Math.floor((x1 - x0) * 0.06)));
  vol.box(x0, y0 + 1, z0, Math.min(x1, x0 + reach), y1 - 1, z0, pal.wallQuoin);
  vol.box(x0, y0 + 1, z0, x0, y1 - 1, Math.min(z1, z0 + reach), pal.wallQuoin);
  vol.box(Math.max(x0, x1 - reach), y0 + 1, z0, x1, y1 - 1, z0, pal.wallQuoin);
  vol.box(x1, y0 + 1, z0, x1, y1 - 1, Math.min(z1, z0 + reach), pal.wallQuoin);
  vol.box(x0, y0 + 1, z1, Math.min(x1, x0 + reach), y1 - 1, z1, pal.wallQuoin);
  vol.box(x0, y0 + 1, Math.max(z0, z1 - reach), x0, y1 - 1, z1, pal.wallQuoin);
  vol.box(Math.max(x0, x1 - reach), y0 + 1, z1, x1, y1 - 1, z1, pal.wallQuoin);
  vol.box(x1, y0 + 1, Math.max(z0, z1 - reach), x1, y1 - 1, z1, pal.wallQuoin);

  // 4. Terracotta inter-story belt course (projecting cornice on front facade, clean ashlar band on flanks)
  if (beltVy > y0 + 4 && beltVy < y1 - 2) {
    vol.box(x0, beltVy, z0, x1, beltVy, z0, pal.terracottaTrim);
    vol.box(x0 - 1, beltVy, z1, x1 + 1, beltVy, z1 + 1, pal.terracottaTrim);
    vol.box(x0, beltVy, z0, x0, beltVy, z1, pal.terracottaTrim);
    vol.box(x1, beltVy, z0, x1, beltVy, z1, pal.terracottaTrim);
  }

  // 5. Structural half-timber framing (wide architectural bay posts + continuous wall plates)
  if (useHalfTimber && y1 - dadoTop >= 6) {
    const timberStart = beltVy < y1 - 4 ? beltVy + 1 : dadoTop + 2;
    vol.box(x0 - 1, y1, z0 - 1, x1 + 1, y1, z0, pal.timberDark);
    vol.box(x0 - 1, y1, z1, x1 + 1, y1, z1 + 1, pal.timberDark);
    vol.box(x0 - 1, y1, z0, x0, y1, z1, pal.timberDark);
    vol.box(x1, y1, z0, x1 + 1, y1, z1, pal.timberDark);

    vol.box(x0, timberStart, z0, x1, timberStart, z0, pal.timberLight);
    vol.box(x0, timberStart, z1, x1, timberStart, z1, pal.timberLight);
    vol.box(x0, timberStart, z0, x0, timberStart, z1, pal.timberLight);
    vol.box(x1, timberStart, z0, x1, timberStart, z1, pal.timberLight);

    for (let x = x0 + bayStep; x <= x1 - bayStep + 2; x += bayStep) {
      vol.box(x, timberStart, z0, x + 1, y1 - 1, z0, pal.timberDark);
      vol.box(x, timberStart, z1, x + 1, y1 - 1, z1, pal.timberDark);
    }
    for (let z = z0 + bayStep; z <= z1 - bayStep + 2; z += bayStep) {
      vol.box(x0, timberStart, z, x0, y1 - 1, z + 1, pal.timberDark);
      vol.box(x1, timberStart, z, x1, y1 - 1, z + 1, pal.timberDark);
    }
  } else {
    vol.box(x0 - 1, y1, z0 - 1, x1 + 1, y1, z0, pal.terracottaTrim);
    vol.box(x0 - 1, y1, z1, x1 + 1, y1, z1 + 1, pal.terracottaTrim);
    vol.box(x0 - 1, y1, z0, x0, y1, z1, pal.terracottaTrim);
    vol.box(x1, y1, z0, x1 + 1, y1, z1, pal.terracottaTrim);
  }

  // 6. Top structural wall-plate deck sealing roof interface
  if (x0 + t <= x1 - t && z0 + t <= z1 - t) {
    vol.box(x0 + t, y1, z0 + t, x1 - t, y1, z1 - t, pal.timberDark);
  }
}

/**
 * V2 Stepped Arched Entrance Portico (`sculptArchway`):
 * - Unobstructed walkable portal opening (`clearW >= 2.07m`, `clearH >= 3.10m`)
 * - Arched upper tympanum / soffit with cut-stone voussoir arch & bronze keystone
 * - Projecting portico piers, stone threshold step, twin wall lanterns, and hanging signboard
 */
export function sculptArchway(vol, side, wallCoord, wallThick, centerU, baseVy, pal, opts = {}) {
  const halfSpan = Math.max(9, opts.halfSpan ?? 9);
  const clearH = Math.max(26, opts.clearH ?? 27);
  const t = Math.max(3, wallThick ?? 3);
  const u0 = centerU - halfSpan + 1;
  const u1 = centerU + halfSpan;
  const archRise = 3;

  const isZ = side === '+z' || side === '-z';
  const dir = side === '+z' || side === '+x' ? 1 : -1;

  const setLocal = (u, y, dOff, cell) => {
    const w = wallCoord + dOff * dir;
    if (isZ) vol.set(u, y, w, cell);
    else vol.set(w, y, u, cell);
  };
  const boxLocal = (ua, ya, da, ub, yb, db, cell) => {
    const wa = wallCoord + da * dir;
    const wb = wallCoord + db * dir;
    if (isZ) vol.box(ua, ya, wa, ub, yb, wb, cell);
    else vol.box(wa, ya, ua, wb, yb, ub, cell);
  };
  const carveLocal = (ua, ya, da, ub, yb, db) => {
    const wa = wallCoord + da * dir;
    const wb = wallCoord + db * dir;
    if (isZ) vol.carveBox(ua, ya, wa, ub, yb, wb);
    else vol.carveBox(wa, ya, ua, wb, yb, ub);
  };

  // 1. Carve deep shadowed portico vestibule (or full through-passage) + panelled oak double doors
  const carveDepth = opts.throughPassage ? (-t - 3) : -3;
  carveLocal(u0, baseVy + 1, carveDepth, u1, baseVy + clearH, 3);
  carveLocal(u0 + 2, baseVy + clearH + 1, carveDepth, u1 - 2, baseVy + clearH + 2, 2);
  carveLocal(u0 + 5, baseVy + clearH + 3, carveDepth, u1 - 5, baseVy + clearH + 3, 2);
  if (!opts.throughPassage) {
    boxLocal(u0 - 1, baseVy + 1, -4, u1 + 1, baseVy + clearH + 3, -4, pal.timberLight);
    boxLocal(centerU, baseVy + 1, -4, centerU + 1, baseVy + clearH + 3, -4, pal.timberDark);
    setLocal(centerU - 2, baseVy + 13, -4, pal.metalBronze);
    setLocal(centerU + 3, baseVy + 13, -4, pal.metalBronze);
  }

  // 2. Stepped stone threshold apron
  boxLocal(u0 - 3, baseVy, 0, u1 + 3, baseVy, 2, pal.plinthTrim);

  // 3. Projecting twin portico columns with plinth bases & impost capitals
  boxLocal(u0 - 2, baseVy + 1, 0, u0 - 1, baseVy + 4, 1, pal.wallQuoin);
  boxLocal(u1 + 1, baseVy + 1, 0, u1 + 2, baseVy + 4, 1, pal.wallQuoin);
  boxLocal(u0 - 2, baseVy + 5, 0, u0 - 1, baseVy + clearH + 1, 1, pal.timberDark);
  boxLocal(u1 + 1, baseVy + 5, 0, u1 + 2, baseVy + clearH + 1, 1, pal.timberDark);
  boxLocal(u0 - 3, baseVy + clearH, 0, u0 - 1, baseVy + clearH + 1, 2, pal.plinthTrim);
  boxLocal(u1 + 1, baseVy + clearH, 0, u1 + 3, baseVy + clearH + 1, 2, pal.plinthTrim);

  // 4. Clean stepped cut-stone arch entablature & projecting bronze keystone
  const archTopY = baseVy + clearH + archRise + 1;
  boxLocal(u0 - 2, baseVy + clearH + 1, 0, u0 + 1, archTopY, 1, pal.wallQuoin);
  boxLocal(u1 - 1, baseVy + clearH + 1, 0, u1 + 2, archTopY, 1, pal.wallQuoin);
  boxLocal(u0 + 2, baseVy + clearH + 3, 0, u0 + 4, archTopY, 1, pal.plinthTrim);
  boxLocal(u1 - 4, baseVy + clearH + 3, 0, u1 - 2, archTopY, 1, pal.plinthTrim);
  boxLocal(u0 - 2, archTopY, 0, u1 + 2, archTopY + 1, 1, pal.wallQuoin);
  boxLocal(centerU - 1, archTopY - 1, 1, centerU + 1, archTopY + 2, 2, pal.metalBronze);
  boxLocal(u0 - 3, archTopY + 2, 0, u1 + 3, archTopY + 2, 2, pal.terracottaTrim);

  // 5. Flanking wrought-iron carriage & veinsilver beacon lanterns
  boxLocal(u0 - 3, baseVy + clearH - 3, 0, u0 - 3, baseVy + clearH - 3, 2, pal.metalIron);
  boxLocal(u0 - 3, baseVy + clearH - 6, 2, u0 - 3, baseVy + clearH - 4, 2, pal.windowGlow);

  boxLocal(u1 + 3, baseVy + clearH - 3, 0, u1 + 3, baseVy + clearH - 3, 2, pal.metalIron);
  boxLocal(u1 + 3, baseVy + clearH - 6, 2, u1 + 3, baseVy + clearH - 4, 2, pal.veinsilverLamp);

  // 6. Hanging guild / estate heraldic signboard on wrought-iron bracket
  if (opts.withSignboard !== false) {
    const su = u1 + 2;
    boxLocal(su, baseVy + clearH + 3, 0, su, baseVy + clearH + 3, 5, pal.metalIron);
    boxLocal(su, baseVy + clearH - 1, 2, su, baseVy + clearH + 2, 5, pal.crateWood);
    setLocal(su, baseVy + clearH + 1, 3, pal.metalBronze);
  }
}

export function carveBlueprintPortal(vol, side, wallCoord, wallThick, centerU, baseVy, pal, opts = {}) {
  sculptArchway(vol, side, wallCoord, wallThick, centerU, baseVy, pal, opts);
}

/**
 * V2 2-Voxel-Deep Recessed Mullion Windows (`vol.sculptRecessedWindow` + deep 2-voxel pocket,
 * stone reveal, cross-mullions, warm glowing glass, clean shutters, sill flowerbox, and awning).
 * Engineered for zero single-voxel confetti fragmentation so greedy meshing stays ultra-crisp!
 */
export function sculptDeepBlueprintWindows(vol, axis, wallCoord, centers, yLow, yHigh, pal, outDir = 1, opts = {}) {
  const withAwning = opts.withAwning !== false;
  const withFlowerbox = opts.withFlowerbox !== false;
  const winW = Math.max(5, opts.width ?? 5);
  const winH = Math.max(7, yHigh - yLow + 1);
  const halfW = Math.floor(winW / 2);

  const boxW = (ua, ya, da, ub, yb, db, cell) => {
    const wa = wallCoord + da * outDir;
    const wb = wallCoord + db * outDir;
    if (axis === 'z') vol.box(ua, ya, wa, ub, yb, wb, cell);
    else vol.box(wa, ya, ua, wb, yb, ub, cell);
  };
  const clearW = (ua, ya, da, ub, yb, db) => {
    const wa = wallCoord + da * outDir;
    const wb = wallCoord + db * outDir;
    if (axis === 'z') vol.carveBox(ua, ya, wa, ub, yb, wb);
    else vol.carveBox(wa, ya, ua, wb, yb, ub);
  };

  for (let i = 0; i < centers.length; i += 1) {
    const c = centers[i];
    const u0 = c - halfW;
    const u1 = u0 + winW - 1;
    const y0 = yLow;
    const y1 = yLow + winH - 1;
    const midY = Math.floor((y0 + y1) / 2);

    const proudFront = opts.proudShutters ?? (withAwning || (axis === 'z' && outDir > 0));
    if (proudFront) {
      vol.sculptRecessedWindow({
        axis,
        sign: outDir,
        wallCoord,
        uCenter: c,
        yBottom: y0,
        width: winW,
        height: winH,
        frameColor: decodeHex(pal.windowFrame),
        glassColor: decodeHex(pal.windowGlow),
        shutterColor: decodeHex(pal.shutterHex),
        frameMat: matKeyOfCell(pal.windowFrame),
        glassMat: matKeyOfCell(pal.windowGlow),
      });
    } else {
      boxW(u0 - 1, y0, 0, u0 - 1, y1, 0, pal.shutterHex);
      boxW(u1 + 1, y0, 0, u1 + 1, y1, 0, pal.shutterHex);
    }

    // Carve full 2-voxel-deep wall recess (`dOff = 0` & `dOff = -1` open reveal, `dOff = -2` mullioned glass)
    clearW(u0, y0, -1, u1, y1, 0);
    boxW(u0 - 1, y0, -2, u0 - 1, y1, -1, pal.wallSecondary);
    boxW(u1 + 1, y0, -2, u1 + 1, y1, -1, pal.wallSecondary);

    // Inner casement pane (`dOff = -2`) + solid casement backing (`dOff = -3`) + crisp cross-mullions
    boxW(u0, y0, -2, u1, y1, -2, pal.windowGlow);
    boxW(u0, y0, -3, u1, y1, -3, pal.windowFrame);
    boxW(c, y0, -2, c, y1, -2, pal.windowFrame);
    boxW(u0, midY, -2, u1, midY, -2, pal.windowFrame);

    // Clean stone sill & hood lintel (projecting on street facade, flush ashlar trim on side/rear facades)
    boxW(u0 - 1, y0 - 1, 0, u1 + 1, y0 - 1, proudFront ? 1 : 0, pal.plinthTrim);
    boxW(u0 - 1, y1 + 1, 0, u1 + 1, y1 + 1, proudFront ? 1 : 0, pal.wallQuoin);

    // Contiguous timber window flowerbox anchored flush against sill (`dOff = 2` when sill projects, `1` when flush)
    if (withFlowerbox) {
      const fbD = proudFront ? 2 : 1;
      boxW(u0, y0 - 1, fbD, u1, y0 - 1, fbD, pal.crateWood);
      boxW(u0, y0, fbD, u1, y0, fbD, i % 2 === 0 ? pal.foliageA : pal.foliageB);
      boxW(c - 1, y0, fbD, c + 1, y0, fbD, i % 2 === 0 ? pal.bloomA : pal.bloomB);
    }

    // Clean 3-band sloped awning on street-facing ground windows
    if (withAwning) {
      boxW(u0 - 1, y1 + 2, 1, u1 + 1, y1 + 2, 1, pal.awningA);
      boxW(c - 1, y1 + 2, 1, c + 1, y1 + 2, 1, pal.awningB);
      boxW(u0 - 1, y1 + 1, 2, u1 + 1, y1 + 1, 2, pal.awningA);
      boxW(c - 1, y1 + 1, 2, c + 1, y1 + 1, 2, pal.awningB);
    }
  }
}

export function stampBlueprintWindowsZ(vol, wallZ, centersX, yLow, yHigh, pal, outDir = 1, withAwning = true) {
  sculptDeepBlueprintWindows(vol, 'z', wallZ, centersX, yLow, yHigh, pal, outDir, {
    withAwning: withAwning && outDir > 0,
    withFlowerbox: withAwning,
  });
}

export function stampBlueprintWindowsX(vol, wallX, centersZ, yLow, yHigh, pal, outDir = 1, withAwning = true) {
  sculptDeepBlueprintWindows(vol, 'x', wallX, centersZ, yLow, yHigh, pal, outDir, {
    withAwning: false,
    withFlowerbox: withAwning,
  });
}

/**
 * Sculpts a gabled roof dormer projecting from a roof slope with recessed warm attic window.
 */
export function sculptBlueprintDormer(vol, axis, centerU, eaveCoord, baseVy, outDir, pal) {
  const halfW = 3;
  const h = 5;
  if (axis === 'z') {
    const zFront = eaveCoord;
    const zBack = eaveCoord - outDir * 5;
    const za = Math.min(zFront, zBack);
    const zb = Math.max(zFront, zBack);
    vol.box(centerU - halfW, baseVy, za, centerU + halfW, baseVy + h, zb, pal.wallPlaster);
    vol.box(centerU - halfW, baseVy, zFront, centerU - halfW, baseVy + h, zFront, pal.timberDark);
    vol.box(centerU + halfW, baseVy, zFront, centerU + halfW, baseVy + h, zFront, pal.timberDark);
    vol.carveBox(centerU - 1, baseVy + 1, zFront, centerU + 1, baseVy + h - 1, zFront);
    vol.box(centerU - 1, baseVy + 1, zFront - outDir, centerU + 1, baseVy + h - 1, zFront - outDir, pal.windowGlow);
    vol.set(centerU, baseVy + 3, zFront - outDir, pal.windowFrame);
    for (let s = 0; s <= halfW; s += 1) {
      vol.box(
        centerU - halfW + s,
        baseVy + h + 1 + s,
        za,
        centerU + halfW - s,
        baseVy + h + 1 + s,
        zb + 1,
        s === halfW ? pal.roofRidge : pal.roofWeather
      );
    }
  } else {
    const xFront = eaveCoord;
    const xBack = eaveCoord - outDir * 5;
    const xa = Math.min(xFront, xBack);
    const xb = Math.max(xFront, xBack);
    vol.box(xa, baseVy, centerU - halfW, xb, baseVy + h, centerU + halfW, pal.wallPlaster);
    vol.box(xFront, baseVy, centerU - halfW, xFront, baseVy + h, centerU - halfW, pal.timberDark);
    vol.box(xFront, baseVy, centerU + halfW, xFront, baseVy + h, centerU + halfW, pal.timberDark);
    vol.carveBox(xFront, baseVy + 1, centerU - 1, xFront, baseVy + h - 1, centerU + 1);
    vol.box(xFront - outDir, baseVy + 1, centerU - 1, xFront - outDir, baseVy + h - 1, centerU + 1, pal.windowGlow);
    vol.set(xFront - outDir, baseVy + 3, centerU, pal.windowFrame);
    for (let s = 0; s <= halfW; s += 1) {
      vol.box(
        xa,
        baseVy + h + 1 + s,
        centerU - halfW + s,
        xb + 1,
        baseVy + h + 1 + s,
        centerU + halfW - s,
        s === halfW ? pal.roofRidge : pal.roofWeather
      );
    }
  }
}

/**
 * Helper filling a full-rise solid pitched gable roof via `vol.sculptPitchedGableRoof` +
 * complete watertight attic & overhanging eave fill (zero hollow underside stair-tunnels!).
 */
function fillWatertightGableRoof(vol, x0, z0, x1, z1, baseVy, overhang, pitchRatio, ridgeAlongZ, pal) {
  const roofMat = matKeyOfCell(pal.roofMain);
  const wallMat = matKeyOfCell(pal.wallPlaster);
  const trimMat = matKeyOfCell(pal.timberDark);

  vol.sculptPitchedGableRoof({
    x0,
    x1,
    yBase: baseVy,
    z0,
    z1,
    overhang,
    pitchSlope: pitchRatio,
    ridgeAlongZ,
    shinglePrimary: decodeHex(pal.roofMain),
    shingleSecondary: decodeHex(pal.roofAlt),
    trimColor: decodeHex(pal.timberDark),
    gableFillColor: decodeHex(pal.wallPlaster),
    roofMat,
    wallMat,
    trimMat,
  });

  const span = ridgeAlongZ ? (x1 - x0) : (z1 - z0);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchRatio));
  let peakVy = baseVy;

  // Watertight solid course fill across full eave span so greedy meshing merges broad clean slopes
  for (let step = 0; step <= totalRise; step += 1) {
    const vy = baseVy + step;
    if (vy >= vol.ny - 2) break;
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const shingleCol = step === 0
      ? pal.roofWeather
      : (Math.floor(step / 5) % 2 === 0 ? pal.roofMain : pal.roofAlt);

    if (ridgeAlongZ) {
      const lx = x0 - overhang + inset;
      const rx = x1 + overhang - inset;
      if (lx > rx) break;
      const ez0 = z0 - overhang;
      const ez1 = z1 + overhang;
      vol.box(lx, vy, ez0, rx, vy, ez1, shingleCol);
      vol.box(lx, vy, ez0, rx, vy, ez0, pal.timberDark);
      vol.box(lx, vy, ez1, rx, vy, ez1, pal.timberDark);
      if (lx + 2 <= rx - 2 && inset >= overhang) {
        vol.box(Math.max(x0 + 1, lx + 2), vy, z0, Math.min(x1 - 1, rx - 2), vy, z1, pal.wallPlaster);
      }
      peakVy = vy;
      if (rx - lx <= 2) {
        vol.box(lx, vy, ez0, rx, vy, ez1, pal.roofRidge);
        break;
      }
    } else {
      const lz = z0 - overhang + inset;
      const rz = z1 + overhang - inset;
      if (lz > rz) break;
      const ex0 = x0 - overhang;
      const ex1 = x1 + overhang;
      vol.box(ex0, vy, lz, ex1, vy, rz, shingleCol);
      vol.box(ex0, vy, lz, ex0, vy, rz, pal.timberDark);
      vol.box(ex1, vy, lz, ex1, vy, rz, pal.timberDark);
      if (lz + 2 <= rz - 2 && inset >= overhang) {
        vol.box(x0, vy, Math.max(z0 + 1, lz + 2), x1, vy, Math.min(z1 - 1, rz - 2), pal.wallPlaster);
      }
      peakVy = vy;
      if (rz - lz <= 2) {
        vol.box(ex0, vy, lz, ex1, vy, rz, pal.roofRidge);
        break;
      }
    }
  }

  // King-post gable vertical timber spine & gilded ridge cap
  if (ridgeAlongZ) {
    const midX = (x0 + x1) >> 1;
    vol.box(midX, Math.min(vol.ny - 2, peakVy + 1), z0 - overhang, midX, Math.min(vol.ny - 2, peakVy + 1), z1 + overhang, pal.roofRidge);
    vol.box(midX, baseVy + 2, z0, midX, Math.max(baseVy + 2, peakVy - 1), z0, pal.timberDark);
    vol.box(midX, baseVy + 2, z1, midX, Math.max(baseVy + 2, peakVy - 1), z1, pal.timberDark);
  } else {
    const midZ = (z0 + z1) >> 1;
    vol.box(x0 - overhang, Math.min(vol.ny - 2, peakVy + 1), midZ, x1 + overhang, Math.min(vol.ny - 2, peakVy + 1), midZ, pal.roofRidge);
    vol.box(x0, baseVy + 2, midZ, x0, Math.max(baseVy + 2, peakVy - 1), midZ, pal.timberDark);
    vol.box(x1, baseVy + 2, midZ, x1, Math.max(baseVy + 2, peakVy - 1), midZ, pal.timberDark);
  }
  return Math.min(vol.ny - 2, peakVy + 1);
}

/**
 * Multi-topology V2 Full-Height Roof Suite (`pitched_gable`, `mansard`, `hip_and_gable`, `turret_spire`).
 * - Zero random roof speckle noise & zero hidden interior underside stair-tunnels
 * - Supports gabled dormers, carved gable king-post pediments, brick chimneys, and wrought-iron weathervanes
 */
export function stampBlueprintPitchedRoof(vol, x0, z0, x1, z1, baseVy, pal, opts = {}) {
  const roofStyle = opts.roofStyle || 'pitched_gable';
  const ridgeAlongZ = Boolean(opts.ridgeAlongZ);
  const overhang = opts.overhang ?? 2;
  const pitchRatio = opts.pitchRatio ?? 0.68;

  let peakVy = baseVy;

  if (roofStyle === 'turret_spire') {
    const rx0 = x0 - overhang;
    const rx1 = x1 + overhang;
    const rz0 = z0 - overhang;
    const rz1 = z1 + overhang;
    const halfSpan = Math.max(2, Math.floor(Math.min(rx1 - rx0, rz1 - rz0) / 2));
    const totalRise = Math.max(10, Math.round(halfSpan * (opts.spireSlope ?? 1.3)));

    for (let step = 0; step <= totalRise; step += 1) {
      const vy = baseVy + step;
      if (vy >= vol.ny - 3) break;
      const inset = Math.min(halfSpan, Math.floor((step / Math.max(1, totalRise)) * halfSpan));
      const col = step === 0
        ? pal.roofWeather
        : (Math.floor(step / 4) % 2 === 0 ? pal.roofMain : pal.roofAlt);
      vol.box(rx0 + inset, vy, rz0 + inset, rx1 - inset, vy, rz1 - inset, col);
      peakVy = vy;
    }
    const cx = (x0 + x1) >> 1;
    const cz = (z0 + z1) >> 1;
    vol.box(cx, peakVy + 1, cz, cx, Math.min(vol.ny - 1, peakVy + 4), cz, pal.roofRidge);
    if (peakVy + 3 < vol.ny) {
      vol.box(cx - 2, peakVy + 3, cz, cx + 2, peakVy + 3, cz, pal.metalBronze);
    }
    return Math.min(vol.ny - 1, peakVy + 4);
  }

  if (roofStyle === 'mansard') {
    const rx0 = x0 - overhang;
    const rx1 = x1 + overhang;
    const rz0 = z0 - overhang;
    const rz1 = z1 + overhang;
    const curbSteps = Math.max(7, Math.min(10, Math.floor(Math.min(x1 - x0, z1 - z0) * 0.22)));
    let curInset = 0;
    for (let s = 0; s < curbSteps; s += 1) {
      const vy = baseVy + s;
      if (vy >= vol.ny - 6) break;
      curInset = Math.floor(s / 2);
      const col = s === 0 ? pal.roofWeather : (Math.floor(s / 5) % 2 === 0 ? pal.roofMain : pal.roofAlt);
      vol.box(rx0 + curInset, vy, rz0 + curInset, rx1 - curInset, vy, rz1 - curInset, col);
      peakVy = vy;
    }
    const curbY = peakVy + 1;
    vol.box(rx0 + curInset, curbY, rz0 + curInset, rx1 - curInset, curbY, rz1 - curInset, pal.terracottaTrim);

    const ux0 = rx0 + curInset + 1;
    const ux1 = rx1 - curInset - 1;
    const uz0 = rz0 + curInset + 1;
    const uz1 = rz1 - curInset - 1;
    const upperSpan = ridgeAlongZ ? (ux1 - ux0) : (uz1 - uz0);
    const upperHalf = Math.max(2, Math.ceil(upperSpan / 2));
    const upperRise = Math.max(4, Math.round(upperHalf * 0.55));
    for (let s = 0; s <= upperRise; s += 1) {
      const vy = curbY + 1 + s;
      if (vy >= vol.ny - 2) break;
      const ins = Math.min(upperHalf, Math.floor((s / Math.max(1, upperRise)) * upperHalf));
      const col = Math.floor(s / 5) % 2 === 0 ? pal.roofAlt : pal.roofMain;
      if (ridgeAlongZ) {
        if (ux0 + ins > ux1 - ins) break;
        vol.box(ux0 + ins, vy, uz0, ux1 - ins, vy, uz1, col);
      } else {
        if (uz0 + ins > uz1 - ins) break;
        vol.box(ux0, vy, uz0 + ins, ux1, vy, uz1 - ins, col);
      }
      peakVy = vy;
    }
    if (ridgeAlongZ) {
      const midX = (ux0 + ux1) >> 1;
      vol.box(midX, peakVy + 1, uz0, midX, peakVy + 1, uz1, pal.roofRidge);
    } else {
      const midZ = (uz0 + uz1) >> 1;
      vol.box(ux0, peakVy + 1, midZ, ux1, peakVy + 1, midZ, pal.roofRidge);
    }
    peakVy += 1;
  } else if (roofStyle === 'hip_and_gable') {
    const rx0 = x0 - overhang;
    const rx1 = x1 + overhang;
    const rz0 = z0 - overhang;
    const rz1 = z1 + overhang;
    const hipSteps = Math.max(5, Math.min(7, Math.floor(Math.min(x1 - x0, z1 - z0) * 0.16)));
    let hipIns = 0;
    for (let s = 0; s < hipSteps; s += 1) {
      const vy = baseVy + s;
      if (vy >= vol.ny - 6) break;
      hipIns = Math.floor((s + 1) / 2) * 2;
      const col = s === 0 ? pal.roofWeather : (Math.floor(s / 4) % 2 === 0 ? pal.roofMain : pal.roofAlt);
      vol.box(rx0 + hipIns, vy, rz0 + hipIns, rx1 - hipIns, vy, rz1 - hipIns, col);
      peakVy = vy;
    }

    const gx0 = rx0 + hipIns + 1;
    const gx1 = rx1 - hipIns - 1;
    const gz0 = rz0 + hipIns + 1;
    const gz1 = rz1 - hipIns - 1;
    if (gx1 - gx0 >= 4 && gz1 - gz0 >= 4) {
      peakVy = fillWatertightGableRoof(vol, gx0, gz0, gx1, gz1, peakVy + 1, 1, 0.65, ridgeAlongZ, pal);
    }
  } else {
    peakVy = fillWatertightGableRoof(vol, x0, z0, x1, z1, baseVy, overhang, pitchRatio, ridgeAlongZ, pal);
  }

  // Featured gabled attic dormer on front slope
  if (opts.dormers !== false && (x1 - x0) >= 24 && (z1 - z0) >= 20) {
    if (!ridgeAlongZ) {
      const dCenter = (x0 + x1) >> 1;
      sculptBlueprintDormer(vol, 'z', dCenter, z1 - 1, baseVy + 2, 1, pal);
    } else {
      const dCenter = (z0 + z1) >> 1;
      sculptBlueprintDormer(vol, 'x', dCenter, x1 - 1, baseVy + 2, 1, pal);
    }
  }

  // Tall stepped brick chimney stack with corbeled stone crown & glowing ember core
  if (opts.chimney !== false) {
    const cx = opts.chimneyX ?? (x0 + 4);
    const cz = opts.chimneyZ ?? (z0 + 4);
    const chTop = Math.min(vol.ny - 2, peakVy + 5);
    vol.box(cx, BLUEPRINT_FOUNDATION_VOXELS, cz, cx + 4, chTop - 1, cz + 4, pal.chimneyBrick);
    vol.box(cx - 1, chTop - 1, cz - 1, cx + 5, chTop, cz + 5, pal.plinthTrim);
    vol.box(cx + 1, chTop, cz + 1, cx + 3, chTop, cz + 3, pal.hearthGlow);
    if (opts.weathervane !== false && peakVy + 4 < vol.ny) {
      const wx = (x0 + x1) >> 1;
      const wz = (z0 + z1) >> 1;
      vol.box(wx, peakVy - 2, wz, wx, peakVy + 4, wz, pal.metalIron);
      vol.box(wx - 2, peakVy + 3, wz, wx + 2, peakVy + 3, wz, pal.metalBronze);
    }
  }

  return peakVy;
}

/**
 * 1-voxel-thin heraldic banner, trade pennant, festival ribbon, or canvas sail via
 * `vol.sculptThinMembrane` using crisp two-tone heraldic trim (zero gradient strip shattering!).
 */
export function stampThinBanner(vol, pA, pB, pC, mainCell, edgeCell) {
  const span = Math.max(
    Math.abs(pB.x - pA.x) + Math.abs(pB.y - pA.y) + Math.abs(pB.z - pA.z),
    Math.abs(pC.x - pA.x) + Math.abs(pC.y - pA.y) + Math.abs(pC.z - pA.z),
    8
  );
  const mainHex = decodeHex(mainCell);
  const edgeHex = edgeCell ? decodeHex(edgeCell) : shadeColorHex(mainHex, 1.15, 0.2);
  vol.sculptThinMembrane(pA, pB, pC, {
    thickness: 1,
    steps: Math.min(80, Math.max(18, Math.ceil(span * 2.2))),
    color: mainHex,
    edgeColor: edgeHex,
    colorFn: (_u, _v, _w, isEdge) => (isEdge ? edgeHex : mainHex),
    matKey: matKeyOfCell(mainCell),
  });
}

/**
 * Contiguous multi-lobe sculpted foliage & blossom garland cluster (zero floating leaf speckles).
 */
export function stampLushFoliageCluster(vol, cx, cy, cz, rx, ry, rz, pal, withBlooms = true) {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const iz = Math.round(cz);
  const hx = Math.max(2, Math.round(rx));
  const hy = Math.max(1, Math.round(ry));
  const hz = Math.max(2, Math.round(rz));
  vol.box(ix - hx, iy - hy + 1, iz - hz, ix + hx, iy, iz + hz, pal.foliageA);
  vol.box(ix - hx + 1, iy + 1, iz - hz + 1, ix + hx - 1, iy + hy, iz + hz - 1, pal.foliageB);
  if (withBlooms) {
    vol.box(ix - 1, iy + hy, iz, ix, iy + hy, iz, pal.bloomA);
    vol.box(ix + 1, iy + hy, iz - 1, ix + 2, iy + hy, iz - 1, pal.bloomB);
  }
}

/**
 * Courtyard landscape details: cut-stone water trough, banded cargo crate/barrel, and rear planters.
 */
export function stampBlueprintCourtyardRelief(vol, px0, pz0, px1, pz1, pal, doorCenterU) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;

  if (px0 + 10 < doorCenterU - 11) {
    vol.box(px0 + 3, bVy + 1, pz1 - 7, px0 + 10, bVy + 4, pz1 - 2, pal.plinthTrim);
    vol.box(px0 + 4, bVy + 3, pz1 - 6, px0 + 9, bVy + 4, pz1 - 3, pal.waterGlow);
  }

  if (px1 - 10 > doorCenterU + 11) {
    vol.box(px1 - 10, bVy + 1, pz1 - 7, px1 - 4, bVy + 5, pz1 - 3, pal.crateWood);
    vol.box(px1 - 10, bVy + 3, pz1 - 7, px1 - 4, bVy + 3, pz1 - 3, pal.metalIron);
    vol.box(px1 - 3, bVy + 1, pz1 - 3, px1 - 3, bVy + 11, pz1 - 3, pal.metalIron);
    vol.box(px1 - 3, bVy + 12, pz1 - 3, px1 - 3, bVy + 13, pz1 - 3, pal.windowGlow);
    vol.set(px1 - 3, bVy + 14, pz1 - 3, pal.metalBronze);
  }

  vol.box(px0 + 2, bVy + 1, pz0 + 2, px0 + 8, bVy + 3, pz0 + 6, pal.crateWood);
  vol.box(px0 + 3, bVy + 4, pz0 + 3, px0 + 7, bVy + 5, pz0 + 5, pal.foliageA);
  vol.box(px0 + 4, bVy + 6, pz0 + 3, px0 + 6, bVy + 6, pz0 + 5, pal.bloomA);

  vol.box(px1 - 8, bVy + 1, pz0 + 2, px1 - 2, bVy + 3, pz0 + 6, pal.crateWood);
  vol.box(px1 - 7, bVy + 4, pz0 + 3, px1 - 3, bVy + 5, pz0 + 5, pal.foliageB);
  vol.box(px1 - 6, bVy + 6, pz0 + 3, px1 - 4, bVy + 6, pz0 + 5, pal.bloomB);
}

/**
 * High-level V2 multi-story hall/manor/branch composer with 4-facade relief, arched portico,
 * 2-voxel recessed windows, full-height roof, optional side wing, and heraldic gable crest.
 */
export function sculptRichBlueprintHall(vol, pal, cfg) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal);

  stampBlueprintShell4Facade(vol, cfg.x0, bVy, cfg.z0, cfg.x1, bVy + cfg.wallH, cfg.z1, pal, {
    wallThick: cfg.wallThick ?? 3,
    useHalfTimber: cfg.useHalfTimber !== false,
    wainscotH: cfg.wainscotH ?? 7,
    beltVy: cfg.beltVy,
    bayStep: cfg.bayStep ?? 16,
    floorSlabVys: cfg.slabs || [],
  });

  const roofTop = stampBlueprintPitchedRoof(
    vol,
    cfg.x0,
    cfg.z0,
    cfg.x1,
    cfg.z1,
    bVy + cfg.wallH + 1,
    pal,
    {
      roofStyle: cfg.roofStyle || 'pitched_gable',
      ridgeAlongZ: Boolean(cfg.ridgeAlongZ),
      overhang: cfg.overhang ?? 2,
      pitchRatio: cfg.pitchRatio ?? 0.68,
      dormers: cfg.dormers !== false,
      chimney: cfg.chimney !== false,
      chimneyX: cfg.chimneyX ?? (cfg.x0 + 4),
      chimneyZ: cfg.chimneyZ ?? (cfg.z0 + 4),
      weathervane: cfg.weathervane !== false,
    }
  );

  if (cfg.wing) {
    const w = cfg.wing;
    stampBlueprintShell4Facade(vol, w.x0, bVy, w.z0, w.x1, bVy + w.wallH, w.z1, pal, {
      wallThick: 3,
      useHalfTimber: w.useHalfTimber !== false,
      wainscotH: w.wainscotH ?? 6,
      floorSlabVys: w.slabs || [],
    });
    stampBlueprintPitchedRoof(vol, w.x0, w.z0, w.x1, w.z1, bVy + w.wallH + 1, pal, {
      roofStyle: w.roofStyle || 'pitched_gable',
      ridgeAlongZ: Boolean(w.ridgeAlongZ),
      overhang: w.overhang ?? 2,
      pitchRatio: w.pitchRatio ?? 0.64,
      dormers: false,
      chimney: Boolean(w.chimney),
      weathervane: false,
    });
  }

  const doorX = cfg.doorX ?? ((cfg.x0 + cfg.x1) >> 1);
  sculptArchway(vol, '+z', cfg.z1, cfg.wallThick ?? 3, doorX, bVy, pal, {
    halfSpan: cfg.doorHalfSpan ?? 9,
    clearH: cfg.doorClearVoxels ?? 27,
    withSignboard: cfg.withSignboard !== false,
  });

  const winLowY0 = cfg.winLowY0 ?? (bVy + 9);
  const winLowY1 = cfg.winLowY1 ?? (bVy + 16);
  if (cfg.winFrontX) stampBlueprintWindowsZ(vol, cfg.z1, cfg.winFrontX, winLowY0, winLowY1, pal, 1, true);
  if (cfg.winBackX) stampBlueprintWindowsZ(vol, cfg.z0, cfg.winBackX, winLowY0, winLowY1, pal, -1, false);
  if (cfg.winWestZ) stampBlueprintWindowsX(vol, cfg.x0, cfg.winWestZ, winLowY0, winLowY1, pal, -1, false);
  if (cfg.winEastZ) stampBlueprintWindowsX(vol, cfg.x1, cfg.winEastZ, winLowY0, winLowY1, pal, 1, false);

  if (cfg.upperWinFrontX && cfg.wallH >= 34) {
    const uY0 = cfg.winUpperY0 ?? (bVy + 24);
    const uY1 = cfg.winUpperY1 ?? (bVy + 31);
    sculptDeepBlueprintWindows(vol, 'z', cfg.z1, cfg.upperWinFrontX, uY0, uY1, pal, 1, {
      withAwning: false,
      withFlowerbox: true,
      width: 5,
    });
    if (cfg.winBackX) {
      const rearUpper = cfg.winBackX.length > 2 ? [cfg.winBackX[0], cfg.winBackX[cfg.winBackX.length - 1]] : cfg.winBackX;
      sculptDeepBlueprintWindows(vol, 'z', cfg.z0, rearUpper, uY0, uY1, pal, -1, {
        withAwning: false,
        withFlowerbox: false,
        width: 5,
      });
    }
  }

  if (cfg.thirdWinFrontX && cfg.wallH >= 46) {
    sculptDeepBlueprintWindows(vol, 'z', cfg.z1, cfg.thirdWinFrontX, bVy + 38, bVy + 44, pal, 1, {
      withAwning: false,
      withFlowerbox: false,
      width: 5,
    });
  }

  // Carved house/guild crest medallion above front cornice
  vol.box(doorX - 2, bVy + cfg.wallH - 3, cfg.z1 + 1, doorX + 2, bVy + cfg.wallH - 1, cfg.z1 + 1, pal.wallQuoin);
  vol.box(doorX - 1, bVy + cfg.wallH - 2, cfg.z1 + 1, doorX + 1, bVy + cfg.wallH - 2, cfg.z1 + 1, pal.metalBronze);

  stampBlueprintCourtyardRelief(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal, doorX);
  return roofTop;
}

/**
 * Builds a strictly plot_local PortableBlueprint passing validatePlotLocalDocument (A-P07)
 * with zero hardcoded world coordinates and zero live-asset fields.
 */
export function createPortablePlotBlueprint(spec) {
  const halfW = Math.round(((spec.nx * BLUEPRINT_VOXEL_SIZE) / 2) * 100) / 100;
  const halfD = Math.round(((spec.nz * BLUEPRINT_VOXEL_SIZE) / 2) * 100) / 100;
  const topY = Math.round(((spec.ny - BLUEPRINT_FOUNDATION_VOXELS) * BLUEPRINT_VOXEL_SIZE) * 100) / 100;

  const cellsW = Math.max(8, Math.ceil((halfW * 2) / 0.5));
  const cellsD = Math.max(8, Math.ceil((halfD * 2) / 0.5));

  const buildings = [
    Object.freeze({
      placementId: `${spec.id}_main_hall`,
      assetId: spec.id,
      kind: 'building',
      objectVersion: 1,
      transform: Object.freeze({
        localPos: Object.freeze({ x: 0, y: 0, z: 0 }),
        localYawRad: 0,
        floorId: 0,
        gridX: 0,
        gridZ: 0,
        scale: 1,
      }),
    }),
  ];

  if (spec.category === 'complex' && spec.annexAssetTag) {
    buildings.push(
      Object.freeze({
        placementId: `${spec.id}_annex_wing`,
        assetId: `${spec.id}_${spec.annexAssetTag}`,
        kind: 'building',
        objectVersion: 1,
        transform: Object.freeze({
          localPos: Object.freeze({
            x: Math.round((halfW * 0.42) * 100) / 100,
            y: 0,
            z: Math.round((-halfD * 0.18) * 100) / 100,
          }),
          localYawRad: 1.5708,
          floorId: 0,
          gridX: Math.round((halfW * 0.42) / 0.5),
          gridZ: Math.round((-halfD * 0.18) / 0.5),
          scale: 1,
        }),
      })
    );
  }

  const defaultFurnishings = spec.localPlacements || [
    {
      suffix: 'front_signboard',
      assetId: 'prop_carved_oak_signboard',
      kind: 'signage',
      x: Math.round((-halfW * 0.35) * 100) / 100,
      y: 0,
      z: Math.round((halfD - 0.5) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
    {
      suffix: 'hearth_or_counter',
      assetId: 'prop_masonry_service_counter',
      kind: 'fixture',
      x: 0,
      y: 0,
      z: Math.round((-halfD * 0.25) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
    {
      suffix: 'courtyard_planter',
      assetId: 'prop_stone_water_planter',
      kind: 'landscape',
      x: Math.round((halfW * 0.4) * 100) / 100,
      y: 0,
      z: Math.round((halfD - 1.0) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
  ];

  const furnishings = defaultFurnishings.map((p) =>
    Object.freeze({
      placementId: `${spec.id}_${p.suffix}`,
      assetId: p.assetId,
      kind: p.kind,
      objectVersion: 1,
      transform: Object.freeze({
        localPos: Object.freeze({ x: p.x, y: p.y, z: p.z }),
        localYawRad: p.yaw,
        floorId: p.floorId ?? 0,
        gridX: Math.round(p.x / 0.5),
        gridZ: Math.round(p.z / 0.5),
        scale: 1,
      }),
    })
  );

  const doc = Object.freeze({
    schemaVersion: 1,
    blueprintId: `bp_${spec.id}`,
    authorPassportId: spec.authorPassportId || 'pass_guild_master_mason',
    name: spec.name,
    coordinateSpace: 'plot_local',
    gridSizeM: 0.5,
    localBounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: BLUEPRINT_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: topY, z: halfD }),
    }),
    requiredFootprintCells: Object.freeze({
      width: cellsW,
      depth: cellsD,
    }),
    materialPaletteIds: Object.freeze([
      spec.paletteKey,
      'stepped_ashlar_foundation',
      'mortised_oak_timberwork',
    ]),
    excludesLiveAssets: true,
    createdAtUtc: '2026-12-14T00:00:00Z',
    buildings: Object.freeze(buildings),
    furnishings: Object.freeze(furnishings),
  });

  const check = validatePlotLocalDocument(doc, `${spec.id}.plotBlueprint`);
  if (!check.ok) {
    throw new Error(
      `[pack_c9_world_event_and_estate_blueprints] Invalid plotBlueprint on ${spec.id}: ${check.errors
        .map((e) => `${e.path}:${e.message}`)
        .join('; ')}`
    );
  }
  return doc;
}

export function createBlueprintDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const meta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier ?? 3,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId || `${spec.id}_std`,
    appearanceSignature: spec.appearanceSignature || `sig_${spec.id}_${spec.paletteKey}`,
    interactionPurpose: spec.interactionPurpose || 'plot_local_portable_blueprint',
    biomeTags: Object.freeze(spec.biomeTags || ['temperate_lowland', 'coastal_terrace']),
    climateTags: Object.freeze(spec.climateTags || ['temperate', 'four_season']),
    cultureTags: Object.freeze(spec.cultureTags || [spec.polityId]),
    sourceEventTags: Object.freeze(spec.sourceEventTags || ['estate_charter_grant']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const check = validateAssetDiscoveryMeta(meta, `${spec.id}.discoveryMeta`);
  if (!check.ok) {
    throw new Error(
      `[pack_c9_world_event_and_estate_blueprints] Invalid discoveryMeta on ${spec.id}: ${check.errors
        .map((e) => `${e.path}:${e.message}`)
        .join('; ')}`
    );
  }
  return meta;
}

function formatEnglishTitleFromId(id) {
  return id
    .replace(/^c9_blp_/, '')
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function instantiateBlueprintEntity(spec, nameEn, iconRecipeId, plotBlueprint, discoveryMeta, i18nKey, i18nLoreKey) {
  const widthM = spec.nx * BLUEPRINT_VOXEL_SIZE;
  const depthM = spec.nz * BLUEPRINT_VOXEL_SIZE;
  const stories = spec.stories ?? 2;

  const shared = {
    id: spec.id,
    name: spec.name,
    nameEn,
    icon: iconRecipeId,
    polityId: spec.polityId,
    tags: [...spec.tags],
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    discoveryMeta,
    plotBlueprint,
  };

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    const inst = new LeasablePremisesArchetypeBase({
      ...shared,
      premisesCategory: spec.premisesCategory || 'street_general_shop',
      isCommercialAllowed: true,
      isResidentialAllowed: spec.isResidentialAllowed !== false,
      weeklyRentGp: spec.weeklyRentGp ?? 68,
      securityDepositGp: (spec.weeklyRentGp ?? 68) * 2,
      interiorGridSpec: {
        gridW: Math.max(8, Math.floor(widthM / 0.75)),
        gridD: Math.max(8, Math.floor(depthM / 0.75)),
        ceilingH: 3.4,
        cellSizeM: 0.75,
      },
      signboardAnchorSpec: {
        vacantPlaqueTextZh: '分号招租 - 押金周租面议',
        defaultShopPlaqueZh: `${spec.name}木匾`,
      },
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'SettlementLayoutPlannerBase') {
    const inst = new SettlementLayoutPlannerBase({
      ...shared,
      settlementType: 'market_town',
      tier: Math.min(3, spec.rarityTier ?? 2),
      footprintRadius: Math.max(12, Math.max(widthM, depthM)),
      gateDirections: ['+z', '-z'],
      mainStreetWidthM: 3.5,
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'ArchitecturalComplexBase') {
    const inst = new ArchitecturalComplexBase({
      ...shared,
      category: 'town',
      factionId: spec.polityId,
      footprintRadius: Math.max(widthM, depthM) * 0.5,
      discoveredOnStart: true,
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
    const inst = new ArchitecturalMassingAndDecayBase({
      ...shared,
      voxelSize: BLUEPRINT_VOXEL_SIZE,
      stories,
      massingTopology: spec.massingTopology || 'l_wing',
      defaultConditionGrade: spec.conditionGrade || 'prosperous_burgher',
      primaryWidthM: Math.max(5.5, widthM * 0.78),
      primaryDepthM: Math.max(5.0, depthM * 0.75),
      primaryWallHeightM: Math.max(3.2, stories * 3.1),
      foundationSkirtDepthM: Math.abs(BLUEPRINT_MIN_Y),
      doorSide: '+z',
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  const inst = new ArchitecturalBuildingBase({
    ...shared,
    buildingRole: spec.blueprintGroup || 'estate_blueprint',
    voxelSize: BLUEPRINT_VOXEL_SIZE,
    stories,
    hasDormers: spec.hasDormers !== false,
    hasChimney: spec.hasChimney !== false,
  });
  inst.plotBlueprint = plotBlueprint;
  inst.discoveryMeta = discoveryMeta;
  return inst;
}

const THREE_MATERIAL_DEFS = Object.freeze({
  c9_blueprint_masonry_matte: Object.freeze({
    roughness: 0.84,
    metalness: 0.06,
    emissive: 0x000000,
    emissiveIntensity: 0.0,
  }),
  c9_blueprint_forged_metal: Object.freeze({
    roughness: 0.34,
    metalness: 0.78,
    emissive: 0x000000,
    emissiveIntensity: 0.0,
  }),
  c9_blueprint_lantern_emissive: Object.freeze({
    roughness: 0.38,
    metalness: 0.12,
    emissive: 0x3b2410,
    emissiveIntensity: 0.65,
  }),
});

let NEXT_OWNER_NUM = 9100;
let _blueprintVisualScopeSeq = 0;

function retainInScope(scope, resource, meta) {
  if (typeof scope.retain === 'function') {
    return scope.retain(resource, meta);
  }
  if (typeof scope.track === 'function') {
    return scope.track(resource, meta);
  }
  return null;
}

/**
 * Factory building a frozen AssetEntryDescriptor passing validateAssetPackDescriptor,
 * validateAssetDiscoveryMeta, validatePlotLocalDocument, and Wave R4 strict V2 craft gates.
 */
export function createEstateOrRenewalDescriptor(spec) {
  const ownerNum = NEXT_OWNER_NUM;
  NEXT_OWNER_NUM += 1;

  const category = spec.category || 'building';
  const cap = category === 'complex' ? ASSET_BUDGETS.complex : ASSET_BUDGETS.building;
  const nameEn = spec.nameEn || formatEnglishTitleFromId(spec.id);

  const halfW = Math.round(((spec.nx * BLUEPRINT_VOXEL_SIZE) / 2) * 1000) / 1000;
  const halfD = Math.round(((spec.nz * BLUEPRINT_VOXEL_SIZE) / 2) * 1000) / 1000;
  const maxTopY = Math.round(((spec.ny - BLUEPRINT_FOUNDATION_VOXELS) * BLUEPRINT_VOXEL_SIZE) * 1000) / 1000;
  const stories = Math.max(1, spec.stories ?? 2);
  const floorElevationsM = stories === 1 ? [0] : stories === 2 ? [0, 2.5] : [0, 2.25, 4.25];

  const doorClearWidthM = Math.max(1.8, spec.doorClearWidthM ?? 2.0);
  const doorClearHeightM = Math.max(2.8, spec.doorClearHeightM ?? 3.0);
  const wallH = Math.max(3.6, doorClearHeightM + 0.6);
  const halfDoor = doorClearWidthM * 0.5;
  const wallT = 0.5;

  const i18nKey = `pack.c9.settlement_layouts.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.settlement_layouts.${spec.id}.lore`;
  const plotBlueprint = createPortablePlotBlueprint(spec);
  const discoveryMeta = createBlueprintDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${spec.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minY, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, BLUEPRINT_MIN_Y, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorClearHeightM, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? BLUEPRINT_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.5) * 100) / 100,
        maxX: Math.round((halfW - 0.5) * 100) / 100,
        minZ: Math.round((-halfD + 0.5) * 100) / 100,
        maxZ: Math.round((halfD - 0.5) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const rH = Math.max(2.4, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: Math.round((fY + rH * 0.5) * 1000) / 1000, z: 0 }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.5) * 1000) / 1000,
            y: Math.round(rH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: idx === 0 ? Object.freeze([`${spec.id}_portal_main`]) : Object.freeze([]),
      });
    })
  );

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: category === 'complex' ? 220 : 150,
    maxVertices: cap.maxVertices,
    declaredVertices: category === 'complex' ? 11500 : 9500,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 3,
    sharedMaterialKeys: BLUEPRINT_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: BLUEPRINT_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['c9_blueprint_masonry_matte']),
    secondaryMaterialIds: Object.freeze(['c9_blueprint_forged_metal']),
    fixedMaterialIds: Object.freeze(['c9_blueprint_lantern_emissive']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.blueprintGroup || 'estate_blueprint',
    polityId: spec.polityId,
    stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    voxelSizeMeters: BLUEPRINT_VOXEL_SIZE,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
    foundationSkirtMeters: BLUEPRINT_MIN_Y,
    blueprintGroup: spec.blueprintGroup,
    renewalTheme: spec.renewalTheme || 'chartered_blueprint',
    coordinateSpace: 'plot_local',
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn,
    lore: spec.lore,
    domain: 'settlement_layouts',
    category,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([
      'c9_estate_blueprint',
      'plot_local_portable',
      spec.blueprintGroup,
      ...spec.tags,
    ]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: BLUEPRINT_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    budget,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    discoveryMeta,
    plotBlueprint,
    buildingMeta,
    iconRecipe,

    createInstance() {
      return instantiateBlueprintEntity(
        spec,
        nameEn,
        iconRecipe.recipeId,
        plotBlueprint,
        discoveryMeta,
        i18nKey,
        i18nLoreKey
      );
    },

    buildVisual(ctx = {}) {
      const THREE = ctx && ctx.THREE ? ctx.THREE : null;
      const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
      const scope = rawScope && !rawScope.disposed ? rawScope : null;
      const hasRetain = Boolean(scope && (typeof scope.retain === 'function' || typeof scope.track === 'function'));
      const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
      const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
      const externalMaterials =
        ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
          ? ctx.sharedMaterials
          : null;
      const lodLevel = Number.isInteger(ctx.lodLevel) ? ctx.lodLevel : 0;

      const pal = BLUEPRINT_PALETTES[spec.paletteKey] || BLUEPRINT_PALETTES.vineyard_slate;
      const vol = new BlueprintVoxelVolume(spec.nx, spec.ny, spec.nz, BLUEPRINT_VOXEL_SIZE);

      spec.sculpt(vol, pal);

      const preCheck = countUnsupportedFloatingVoxels(vol, BLUEPRINT_FOUNDATION_VOXELS);
      const pruned = pruneToGroundConnected(vol, BLUEPRINT_FOUNDATION_VOXELS);
      const postCheck = countUnsupportedFloatingVoxels(vol, BLUEPRINT_FOUNDATION_VOXELS);

      const craftHandle = buildCraftAssetHandle(spec.id, vol, {
        lodLevel,
        aoStrength: 1.0,
        heightGroundShade: 0.10,
        pivotOrigin: 'feet_bottom_center',
      });

      // Shift Y so walkable ground plane sits at y=0 and foundation skirt spans [BLUEPRINT_MIN_Y, 0]
      for (const buf of craftHandle.object3D.buffers) {
        const pos = buf.positions;
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += BLUEPRINT_MIN_Y;
        }
      }
      craftHandle.bounds.min.y = +(craftHandle.bounds.min.y + BLUEPRINT_MIN_Y).toFixed(4);
      craftHandle.bounds.max.y = +(craftHandle.bounds.max.y + BLUEPRINT_MIN_Y).toFixed(4);

      const voxelStats = {
        voxelSize: BLUEPRINT_VOXEL_SIZE,
        solidVoxels: postCheck.totalSolid,
        prePruneFloatingVoxels: preCheck.floatingVoxels,
        prunedFloatingVoxels: pruned,
        floatingVoxelsAfterPrune: postCheck.floatingVoxels,
        greedyQuads: craftHandle.stats.quadCount,
        totalVertices: craftHandle.stats.vertexCount,
        drawCalls: craftHandle.stats.drawCalls,
        distinctColors: craftHandle.stats.distinctColorCount,
        boundsMinY: Math.round(craftHandle.bounds.min.y * 1000) / 1000,
        boundsMaxY: Math.round(craftHandle.bounds.max.y * 1000) / 1000,
        hasBakedAO: true,
        craftTier: 'v2_sculpted',
      };

      const rawCraftDispose = craftHandle.dispose.bind(craftHandle);
      const retainedHandles = [];
      const ownedFallbackDisposables = [];
      let cancelScope = null;
      let isDisposed = false;
      let rootGroup = null;

      function releaseScopeRegistration() {
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function' && (!scope || !scope.disposed)) {
          stop();
        }
      }

      function disposeAll() {
        if (isDisposed) return;
        isDisposed = true;
        try {
          releaseScopeRegistration();
        } finally {
          for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
            const h = retainedHandles[i];
            if (h && !h.disposed && typeof h.release === 'function' && (!scope || !scope.disposed)) {
              h.release();
            }
          }
          retainedHandles.length = 0;

          for (let i = ownedFallbackDisposables.length - 1; i >= 0; i -= 1) {
            const d = ownedFallbackDisposables[i];
            if (d && typeof d.dispose === 'function') {
              d.dispose();
            }
          }
          ownedFallbackDisposables.length = 0;

          if (rootGroup && Array.isArray(rootGroup.children) && typeof rootGroup.remove === 'function') {
            for (const child of [...rootGroup.children]) {
              rootGroup.remove(child);
            }
          }

          rawCraftDispose();
        }
      }

      function registerScopeCallback(prefix) {
        if (!scope || scope.disposed) return;
        if (hasOnDispose) {
          const unsub = scope.onDispose(() => {
            cancelScope = null;
            disposeAll();
          });
          if (typeof unsub === 'function' && !isDisposed) {
            cancelScope = unsub;
          }
        } else if (hasTrackDisposable) {
          _blueprintVisualScopeSeq += 1;
          const tracked = scope.trackDisposable(
            () => {
              cancelScope = null;
              disposeAll();
            },
            {
              id: `${prefix}_${spec.id}_${_blueprintVisualScopeSeq}`,
              category: 'mesh',
            }
          );
          if (tracked && typeof tracked.release === 'function' && !isDisposed) {
            cancelScope = () => tracked.release();
          }
        }
      }

      if (!THREE) {
        craftHandle.dispose = disposeAll;
        craftHandle.category = category;
        craftHandle.blueprintId = plotBlueprint.blueprintId;
        craftHandle.coordinateSpace = 'plot_local';
        craftHandle.buffers = craftHandle.object3D.buffers;
        craftHandle.voxelStats = voxelStats;
        Object.assign(craftHandle.object3D.userData, {
          category,
          blueprintId: plotBlueprint.blueprintId,
          coordinateSpace: 'plot_local',
          voxelStats,
        });
        try {
          if (hasRetain) {
            const handle = retainInScope(scope, craftHandle, {
              kind: 'mesh',
              estimatedGpuBytes: 0,
            });
            if (handle) retainedHandles.push(handle);
          } else {
            registerScopeCallback('blueprint_visual');
          }
        } catch (err) {
          disposeAll();
          throw err;
        }
        return craftHandle;
      }

      const root = new THREE.Group();
      rootGroup = root;
      root.name = spec.id;
      root.craftTier = 'v2_sculpted';
      root.stats = craftHandle.stats;

      try {
        for (let bIdx = 0; bIdx < craftHandle.object3D.buffers.length; bIdx += 1) {
          const buf = craftHandle.object3D.buffers[bIdx];
          if (!buf || buf.vertexCount === 0) continue;

          const geom = new THREE.BufferGeometry();
          geom.setAttribute('position', new THREE.Float32BufferAttribute(buf.positions, 3));
          geom.setAttribute('normal', new THREE.Float32BufferAttribute(buf.normals, 3));
          geom.setAttribute('color', new THREE.Float32BufferAttribute(buf.colors, 3));
          geom.setIndex(new THREE.BufferAttribute(buf.indices, 1));
          geom.computeBoundingBox();

          if (hasRetain) {
            try {
              const gHandle = retainInScope(scope, geom, {
                kind: 'geometry',
                estimatedGpuBytes:
                  buf.positions.byteLength +
                  buf.normals.byteLength +
                  buf.colors.byteLength +
                  buf.indices.byteLength,
              });
              if (gHandle) retainedHandles.push(gHandle);
            } catch (err) {
              if (typeof geom.dispose === 'function') geom.dispose();
              throw err;
            }
          } else {
            ownedFallbackDisposables.push(geom);
          }

          let mat = externalMaterials && externalMaterials[buf.materialKey] ? externalMaterials[buf.materialKey] : null;
          if (!mat) {
            const md = THREE_MATERIAL_DEFS[buf.materialKey] || THREE_MATERIAL_DEFS.c9_blueprint_masonry_matte;
            const createdMat = new THREE.MeshStandardMaterial({
              vertexColors: true,
              roughness: md.roughness,
              metalness: md.metalness,
              emissive: new THREE.Color(md.emissive),
              emissiveIntensity: md.emissiveIntensity,
            });
            if (hasRetain) {
              let mHandle;
              try {
                mHandle = retainInScope(scope, createdMat, {
                  kind: 'material',
                  sharedKey: buf.materialKey,
                  estimatedGpuBytes: 256,
                });
              } catch (err) {
                if (typeof createdMat.dispose === 'function') createdMat.dispose();
                throw err;
              }
              if (mHandle) retainedHandles.push(mHandle);
              if (mHandle && mHandle.value && mHandle.value !== createdMat) {
                if (typeof createdMat.dispose === 'function') createdMat.dispose();
                mat = mHandle.value;
              } else {
                mat = (mHandle && mHandle.value) || createdMat;
              }
            } else {
              ownedFallbackDisposables.push(createdMat);
              mat = createdMat;
            }
          }

          const mesh = new THREE.Mesh(geom, mat);
          mesh.name = `blueprint_craft_v2_${buf.materialKey}`;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          root.add(mesh);
        }

        const box = new THREE.Box3().setFromObject(root);
        voxelStats.boundsMinY = Math.round(box.min.y * 1000) / 1000;
        voxelStats.boundsMaxY = Math.round(box.max.y * 1000) / 1000;

        root.userData = {
          assetId: spec.id,
          craftTier: 'v2_sculpted',
          hasBakedAO: true,
          stats: craftHandle.stats,
          category,
          blueprintId: plotBlueprint.blueprintId,
          coordinateSpace: 'plot_local',
          voxelStats,
        };
        root.dispose = disposeAll;
        Object.defineProperty(root, 'disposed', {
          get() {
            return isDisposed;
          },
          enumerable: true,
          configurable: true,
        });

        registerScopeCallback('blueprint_three');
      } catch (err) {
        disposeAll();
        throw err;
      }

      return root;
    },
  });
}

export { lerpColorHex, shadeColorHex };


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);
