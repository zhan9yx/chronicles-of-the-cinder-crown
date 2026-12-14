/**
 * @file src/world/generation/DeterministicWorldHasher.js
 * Cross-platform coordinate quantizer and pure logical region map hash calculator
 * (Wave 8 Track B W8-B6-03, contractVersion = 1).
 *
 * Guarantees:
 * 1. Logical coordinates are quantized to fixed integer millimeters ('mm', 1000/m),
 *    integer centimeters ('cm', 100/m), or fixed decimal digits, eliminating IEEE-754
 *    drift across x86_64, ARM64, and browser engines and normalizing -0 to 0.
 * 2. Transient GPU/rendering/timing properties (vertex arrays, normals, UVs, particle
 *    buffers, skeletal animation phases, cloth vertices, Worker completion timestamps)
 *    are stripped prior to logical map hashing.
 * 3. Entity collections with stable IDs are sorted canonically by code-point order,
 *    producing 100% identical logical region hashes regardless of Web Worker completion order.
 */

import { computeDeterministicHash128 } from '../../core/IdentityIds.js';

export const LOGICAL_HASH_SCHEMA_VERSION = 1;

export const QUANTIZATION_SCALES = Object.freeze({
  mm: 1000,
  cm: 100,
  dm: 10,
  m: 1,
});

/**
 * Keys excluded from logical world/region hashes because they represent GPU buffers,
 * visual-only animation state, particle simulation, or non-deterministic Worker timing.
 */
export const EXCLUDED_TRANSIENT_VISUAL_KEYS = Object.freeze([
  'vertices',
  'positionsBuffer',
  'normals',
  'uvs',
  'indices',
  'tangents',
  'vertexColors',
  'attributes',
  'morphAttributes',
  'boundingSphere',
  'boundingBox',
  'matrix',
  'matrixWorld',
  'matrixWorldInverse',
  'modelViewMatrix',
  'normalMatrix',
  'instanceMatrix',
  'instanceColor',
  'gpuBuffer',
  'vao',
  'vbo',
  'ibo',
  'shaderUniforms',
  'materialCacheKey',
  'particles',
  'particlePool',
  'particleState',
  'animFrame',
  'animPhase',
  'animationTime',
  'poseBlendWeight',
  'bobOffset',
  'windSwayPhase',
  'clothVertices',
  'softClothState',
  'facialBlinkTimer',
  'cameraDistanceM',
  'lodTier',
  'culled',
  'frustumVisible',
  'screenSpacePos',
  'lastRenderedFrame',
  'renderOrder',
  'drawCallCount',
  'triangleCount',
  'workerCompletedAtMs',
  'workerThreadId',
  'workerOrderIndex',
  'buildDurationMs',
  '__visualOnly',
  '_gpu',
  '_transient',
]);

const DEFAULT_EXCLUDED_KEY_SET = new Set(EXCLUDED_TRANSIENT_VISUAL_KEYS);

/**
 * Stable identifier candidate fields used to canonically sort entity arrays
 * produced concurrently by out-of-order Web Workers.
 */
const STABLE_ENTITY_ID_FIELDS = Object.freeze([
  'id',
  'entityId',
  'settlementId',
  'npcId',
  'plotId',
  'encounterId',
  'opportunityId',
  'nodeId',
  'roadId',
  'routeId',
  'chunkKey',
  'regionId',
  'opId',
  'slotId',
  'instanceId',
  'passportId',
  'key',
]);

/**
 * Coordinate / spatial metric property names automatically quantized to integer units
 * (defaulting to millimeters) during canonical logical map serialization.
 */
const SPATIAL_COORDINATE_KEYS = new Set([
  'x',
  'y',
  'z',
  'wx',
  'wy',
  'wz',
  'localX',
  'localY',
  'localZ',
  'worldX',
  'worldY',
  'worldZ',
  'minX',
  'minY',
  'minZ',
  'maxX',
  'maxY',
  'maxZ',
  'height',
  'elevation',
  'baseY',
  'groundY',
  'waterLevelY',
  'radius',
  'blendRadius',
  'footprintRadius',
  'widthMeters',
  'lengthMeters',
]);

const ANGULAR_KEYS = new Set(['yaw', 'yawRad', 'pitch', 'pitchRad', 'roll', 'rollRad', 'facingYaw', 'facingYawRad']);

/**
 * Locale-independent deterministic string comparator (UTF-16 code unit order).
 *
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareCanonicalStrings(a, b) {
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

function normalizeZero(n) {
  return Object.is(n, -0) || n === 0 ? 0 : n;
}

/**
 * Quantizes a meter coordinate into integer millimeters (`1 m = 1000 mm`).
 *
 * @param {number} meters
 * @returns {number}
 */
export function quantizeCoordMm(meters) {
  const num = Number(meters);
  if (!Number.isFinite(num)) {
    throw new TypeError(`Coordinate must be a finite number, received ${JSON.stringify(meters)}`);
  }
  return normalizeZero(Math.round(num * 1000));
}

/**
 * Quantizes a meter coordinate into integer centimeters (`1 m = 100 cm`).
 *
 * @param {number} meters
 * @returns {number}
 */
export function quantizeCoordCm(meters) {
  const num = Number(meters);
  if (!Number.isFinite(num)) {
    throw new TypeError(`Coordinate must be a finite number, received ${JSON.stringify(meters)}`);
  }
  return normalizeZero(Math.round(num * 100));
}

/**
 * Quantizes an angle in radians into integer ten-thousandths of a radian (`0.1 mrad`).
 *
 * @param {number} radians
 * @returns {number}
 */
export function quantizeAngleSubMrad(radians) {
  const num = Number(radians);
  if (!Number.isFinite(num)) {
    throw new TypeError(`Angle must be a finite number, received ${JSON.stringify(radians)}`);
  }
  return normalizeZero(Math.round(num * 10000));
}

/**
 * Quantizes an arbitrary floating-point scalar to fixed decimal precision.
 *
 * @param {number} value
 * @param {number} [precisionDigits=4]
 * @returns {number}
 */
export function quantizeFloat(value, precisionDigits = 4) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new TypeError(`Scalar must be a finite number, received ${JSON.stringify(value)}`);
  }
  const digits = Math.max(0, Math.min(9, Math.floor(Number(precisionDigits) ?? 4)));
  const factor = 10 ** digits;
  return normalizeZero(Math.round(num * factor) / factor);
}

/**
 * Quantizes a `{ x, z }` 2D coordinate into integer millimeters (or centimeters).
 *
 * @param {{ x: number, z: number }} vec2
 * @param {'mm' | 'cm'} [unit='mm']
 */
export function quantizeVec2(vec2, unit = 'mm') {
  if (!vec2 || typeof vec2 !== 'object') {
    throw new TypeError('vec2 must be an object with numeric x and z');
  }
  const q = unit === 'cm' ? quantizeCoordCm : quantizeCoordMm;
  return Object.freeze({
    x: q(vec2.x),
    z: q(vec2.z),
  });
}

/**
 * Quantizes a `{ x, y, z }` 3D coordinate into integer millimeters (or centimeters).
 *
 * @param {{ x: number, y: number, z: number }} vec3
 * @param {'mm' | 'cm'} [unit='mm']
 */
export function quantizeVec3(vec3, unit = 'mm') {
  if (!vec3 || typeof vec3 !== 'object') {
    throw new TypeError('vec3 must be an object with numeric x, y, and z');
  }
  const q = unit === 'cm' ? quantizeCoordCm : quantizeCoordMm;
  return Object.freeze({
    x: q(vec3.x),
    y: q(vec3.y),
    z: q(vec3.z),
  });
}

function isTypedArrayOrBuffer(val) {
  return ArrayBuffer.isView(val) || val instanceof ArrayBuffer;
}

function extractStableEntitySortKey(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return null;
  }
  for (let i = 0; i < STABLE_ENTITY_ID_FIELDS.length; i += 1) {
    const field = STABLE_ENTITY_ID_FIELDS[i];
    if (Object.prototype.hasOwnProperty.call(item, field)) {
      const v = item[field];
      if (typeof v === 'string' && v.length > 0) {
        return `${field}:${v}`;
      }
      if (typeof v === 'number' && Number.isFinite(v)) {
        return `${field}:${String(v).padStart(16, '0')}`;
      }
    }
  }
  if (
    Number.isFinite(item.cx) &&
    Number.isFinite(item.cz) &&
    Object.keys(item).length <= 12
  ) {
    return `chunk:${item.cx}:${item.cz}`;
  }
  return null;
}

function quantizeNumericField(num, propKey, coordScale, floatDigits) {
  if (!Number.isFinite(num)) {
    return null;
  }
  if (Number.isInteger(num)) {
    // Still scale spatial float-or-int coordinates uniformly when quantizeSpatialToInt is active
    if (propKey && SPATIAL_COORDINATE_KEYS.has(propKey)) {
      return normalizeZero(Math.round(num * coordScale));
    }
    if (propKey && ANGULAR_KEYS.has(propKey)) {
      return quantizeAngleSubMrad(num);
    }
    return normalizeZero(num);
  }
  if (propKey && SPATIAL_COORDINATE_KEYS.has(propKey)) {
    return normalizeZero(Math.round(num * coordScale));
  }
  if (propKey && ANGULAR_KEYS.has(propKey)) {
    return quantizeAngleSubMrad(num);
  }
  return quantizeFloat(num, floatDigits);
}

/**
 * Recursively strips transient GPU/animation/timing fields, quantizes spatial
 * coordinates and floating-point values, sorts object keys deterministically,
 * and sorts entity arrays by stable IDs so out-of-order Worker outputs converge
 * to a single canonical representation.
 *
 * @param {unknown} value
 * @param {object} [options]
 * @param {'mm' | 'cm' | 'dm' | 'm'} [options.coordUnit='mm']
 * @param {number} [options.floatPrecisionDigits=4]
 * @param {ReadonlyArray<string>} [options.extraExcludedKeys]
 * @param {boolean} [options.includeHostPrivate=false]
 * @returns {unknown}
 */
export function canonicalizeLogicalRegionData(value, options = {}) {
  const coordUnit = options.coordUnit || 'mm';
  const coordScale = QUANTIZATION_SCALES[coordUnit];
  if (!coordScale) {
    throw new RangeError(`Unsupported coordUnit "${String(coordUnit)}". Expected mm, cm, dm, or m`);
  }
  const floatDigits =
    options.floatPrecisionDigits !== undefined ? Number(options.floatPrecisionDigits) : 4;
  const includeHostPrivate = Boolean(options.includeHostPrivate);

  const extraExcluded =
    Array.isArray(options.extraExcludedKeys) && options.extraExcludedKeys.length > 0
      ? new Set(options.extraExcludedKeys)
      : null;

  const isExcludedKey = (key) => {
    if (DEFAULT_EXCLUDED_KEY_SET.has(key)) return true;
    if (extraExcluded && extraExcluded.has(key)) return true;
    if (!includeHostPrivate && (key === 'hostPrivateEncounters' || key === 'unrevealedSecrets')) {
      return true;
    }
    return false;
  };

  function visit(node, propKey) {
    if (node === null) return null;
    if (node === undefined || typeof node === 'function' || typeof node === 'symbol') {
      return undefined;
    }
    if (typeof node === 'boolean' || typeof node === 'string') {
      return node;
    }
    if (typeof node === 'bigint') {
      return node.toString(10);
    }
    if (typeof node === 'number') {
      return quantizeNumericField(node, propKey, coordScale, floatDigits);
    }

    // TypedArrays used as logical heightfields (e.g. quantized terrain height grid) are allowed
    // ONLY when not attached to an excluded GPU buffer key; convert to quantized integer array.
    if (isTypedArrayOrBuffer(node)) {
      if (node instanceof ArrayBuffer) {
        return Array.from(new Uint8Array(node));
      }
      if (ArrayBuffer.isView(node) && typeof node.length === 'number') {
        const arr = new Array(node.length);
        const isHeightGrid = propKey === 'heightGrid' || propKey === 'elevationGrid';
        for (let i = 0; i < node.length; i += 1) {
          const v = Number(node[i]);
          arr[i] = isHeightGrid
            ? normalizeZero(Math.round(v * coordScale))
            : quantizeNumericField(v, null, coordScale, floatDigits);
        }
        return arr;
      }
      return undefined;
    }

    if (node instanceof Map) {
      const mapObj = {};
      for (const [k, v] of node.entries()) {
        const sk = String(k);
        if (isExcludedKey(sk)) continue;
        const cv = visit(v, sk);
        if (cv !== undefined) mapObj[sk] = cv;
      }
      const sortedKeys = Object.keys(mapObj).sort(compareCanonicalStrings);
      const out = {};
      for (let i = 0; i < sortedKeys.length; i += 1) {
        out[sortedKeys[i]] = mapObj[sortedKeys[i]];
      }
      return out;
    }

    if (node instanceof Set) {
      const items = [];
      for (const item of node.values()) {
        const ci = visit(item, null);
        if (ci !== undefined) items.push(ci);
      }
      items.sort((a, b) => compareCanonicalStrings(JSON.stringify(a), JSON.stringify(b)));
      return items;
    }

    if (Array.isArray(node)) {
      const mapped = [];
      let allHaveStableEntityKeys = node.length > 1;
      const keyedEntries = [];

      for (let i = 0; i < node.length; i += 1) {
        const rawItem = node[i];
        // Skip explicitly visual-only objects
        if (rawItem && typeof rawItem === 'object' && rawItem.__visualOnly === true) {
          continue;
        }
        const sortKey = extractStableEntitySortKey(rawItem);
        const cleanItem = visit(rawItem, null);
        if (cleanItem === undefined) continue;
        if (sortKey === null) {
          allHaveStableEntityKeys = false;
        }
        mapped.push(cleanItem);
        keyedEntries.push({ sortKey, cleanItem });
      }

      if (allHaveStableEntityKeys && keyedEntries.length > 1) {
        keyedEntries.sort((a, b) => {
          const cmp = compareCanonicalStrings(a.sortKey, b.sortKey);
          if (cmp !== 0) return cmp;
          return compareCanonicalStrings(JSON.stringify(a.cleanItem), JSON.stringify(b.cleanItem));
        });
        return keyedEntries.map((e) => e.cleanItem);
      }

      return mapped;
    }

    if (typeof node === 'object') {
      if (node.__visualOnly === true) {
        return undefined;
      }
      const rawKeys = Object.keys(node).sort(compareCanonicalStrings);
      const out = {};
      for (let i = 0; i < rawKeys.length; i += 1) {
        const k = rawKeys[i];
        if (isExcludedKey(k)) continue;
        const cv = visit(node[k], k);
        if (cv !== undefined) {
          out[k] = cv;
        }
      }
      return out;
    }

    return undefined;
  }

  return visit(value, null);
}

/**
 * Serializes logical region data into deterministic canonical JSON.
 *
 * @param {unknown} regionData
 * @param {object} [options]
 * @returns {string}
 */
export function serializeLogicalRegionCanonical(regionData, options = {}) {
  const canonical = canonicalizeLogicalRegionData(regionData, options);
  return JSON.stringify(canonical ?? null);
}

/**
 * Computes the authoritative 128-bit logical region hash (`lrh_v1_<32-hex>`),
 * completely invariant to GPU vertex/particle/animation state and Worker execution order.
 *
 * @param {unknown} regionData
 * @param {object} [options]
 * @param {'mm' | 'cm' | 'dm' | 'm'} [options.coordUnit='mm']
 * @param {number} [options.floatPrecisionDigits=4]
 * @param {ReadonlyArray<string>} [options.extraExcludedKeys]
 * @param {boolean} [options.includeHostPrivate=false]
 * @returns {string}
 */
export function computeLogicalRegionHash(regionData, options = {}) {
  const coordUnit = options.coordUnit || 'mm';
  const canonicalJson = serializeLogicalRegionCanonical(regionData, options);
  const digest = computeDeterministicHash128(
    `cinder:logical_region_hash:v${LOGICAL_HASH_SCHEMA_VERSION}|unit=${coordUnit}|${canonicalJson}`
  );
  return `lrh_v1_${digest}`;
}

/**
 * Computes both the logical region hash and diagnostic canonical payload metadata.
 *
 * @param {unknown} regionData
 * @param {object} [options]
 */
export function inspectLogicalRegionHash(regionData, options = {}) {
  const coordUnit = options.coordUnit || 'mm';
  const canonicalData = canonicalizeLogicalRegionData(regionData, options);
  const canonicalJson = JSON.stringify(canonicalData ?? null);
  const digest = computeDeterministicHash128(
    `cinder:logical_region_hash:v${LOGICAL_HASH_SCHEMA_VERSION}|unit=${coordUnit}|${canonicalJson}`
  );
  return Object.freeze({
    hash: `lrh_v1_${digest}`,
    coordUnit,
    canonicalBytes: canonicalJson.length,
    canonicalData,
    canonicalJson,
  });
}
