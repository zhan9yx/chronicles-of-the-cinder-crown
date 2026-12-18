/**
 * @file scripts/export/lib/detail-metrics.mjs
 * Seat 402A: Deterministic asset detail measurement & dual-report regression gate.
 *
 * Separates:
 *   1. uniqueStorage (deduplicated by backing ArrayBuffer + byteOffset + byteStride + count + layout)
 *   2. actualInstances (real rendered instances across scene graph & instanced meshes)
 *   3. transformedBounds (layer-by-layer composed world transforms)
 *   4. supportSurface (static structural support vs movable/kinetic local negative-Y parts)
 *   5. legacy (vertex-color) vs atlas (UV/palette/texel) metrics
 *   6. Dual reporting: historical legacy probe report + strict detail_regression report
 */

import { compareDetail, DETAIL_REGRESSION_SCHEMA_VERSION } from '../../engineering/lib/detail-regression.mjs';

export const DETAIL_METRICS_VERSION = '402a.v1';

export const DETAIL_THRESHOLDS = Object.freeze({
  CONTACT_EPS_M: 0.03,
  GROUND_PENETRATION_EPS_M: 0.02,
  FLOAT_EPS_M: 0.05,
  VOXEL_EPS_M: 1e-6,
  MIN_VERTEX_RETENTION_RATIO: 0.85,
  MIN_COLOR_RETENTION_RATIO: 0.70,
  COLOR_BANDING_LOSS_RATIO: 0.65,
  MAX_BOUNDS_DRIFT_RATIO: 0.08,
});

const MOVABLE_ROLE_RE = /(?:^|[_\-\s])(?:door|gate|hinge|shutter|flap|hatch|wheel|lever|pendulum|lid|drawer|sail|vane|kinetic)(?:$|[_\-\s\d])/i;

function round4(n) {
  if (!Number.isFinite(n)) return 0;
  const v = Number(n.toFixed(4));
  return Object.is(v, -0) ? 0 : v;
}

function round6(n) {
  if (!Number.isFinite(n)) return 0;
  const v = Number(n.toFixed(6));
  return Object.is(v, -0) ? 0 : v;
}

function quantizeColorTriplet(r, g, b, isFloat) {
  const scale = isFloat ? 255 : 1;
  const ri = Math.max(0, Math.min(255, Math.round(Number(r) * scale)));
  const gi = Math.max(0, Math.min(255, Math.round(Number(g) * scale)));
  const bi = Math.max(0, Math.min(255, Math.round(Number(b) * scale)));
  return ((ri << 16) | (gi << 8) | bi) >>> 0;
}

function quantizeHexColor(hex) {
  const v = Number(hex) >>> 0;
  return v & 0xffffff;
}

// Column-major 4x4 matrix helpers (zero Three.js dependency)
function mat4Identity() {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
}

function mat4Multiply(a, b) {
  const out = new Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function eulerToQuat(rx, ry, rz, order = 'XYZ') {
  const c1 = Math.cos(rx / 2);
  const c2 = Math.cos(ry / 2);
  const c3 = Math.cos(rz / 2);
  const s1 = Math.sin(rx / 2);
  const s2 = Math.sin(ry / 2);
  const s3 = Math.sin(rz / 2);

  switch (String(order || 'XYZ').toUpperCase()) {
    case 'YXZ':
      return [
        s1 * c2 * c3 + c1 * s2 * s3,
        c1 * s2 * c3 - s1 * c2 * s3,
        c1 * c2 * s3 - s1 * s2 * c3,
        c1 * c2 * c3 + s1 * s2 * s3,
      ];
    case 'ZXY':
      return [
        s1 * c2 * c3 - c1 * s2 * s3,
        c1 * s2 * c3 + s1 * c2 * s3,
        c1 * c2 * s3 + s1 * s2 * c3,
        c1 * c2 * c3 - s1 * s2 * s3,
      ];
    case 'ZYX':
      return [
        s1 * c2 * c3 - c1 * s2 * s3,
        c1 * s2 * c3 + s1 * c2 * s3,
        c1 * c2 * s3 - s1 * s2 * c3,
        c1 * c2 * c3 + s1 * s2 * s3,
      ];
    case 'YZX':
      return [
        s1 * c2 * c3 + c1 * s2 * s3,
        c1 * s2 * c3 + s1 * c2 * s3,
        c1 * c2 * s3 - s1 * s2 * c3,
        c1 * c2 * c3 - s1 * s2 * s3,
      ];
    case 'XZY':
      return [
        s1 * c2 * c3 - c1 * s2 * s3,
        c1 * s2 * c3 - s1 * c2 * s3,
        c1 * c2 * s3 + s1 * s2 * c3,
        c1 * c2 * c3 + s1 * s2 * s3,
      ];
    case 'XYZ':
    default:
      return [
        s1 * c2 * c3 + c1 * s2 * s3,
        c1 * s2 * c3 - s1 * c2 * s3,
        c1 * c2 * s3 + s1 * s2 * c3,
        c1 * c2 * c3 - s1 * s2 * s3,
      ];
  }
}

function composeTRS(pos, quat, scl) {
  const [px, py, pz] = pos;
  const [qx, qy, qz, qw] = quat;
  const [sx, sy, sz] = scl;

  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;

  return [
    (1 - (yy + zz)) * sx,
    (xy + wz) * sx,
    (xz - wy) * sx,
    0,
    (xy - wz) * sy,
    (1 - (xx + zz)) * sy,
    (yz + wx) * sy,
    0,
    (xz + wy) * sz,
    (yz - wx) * sz,
    (1 - (xx + yy)) * sz,
    0,
    px,
    py,
    pz,
    1,
  ];
}

function readVec3(v, fallback) {
  if (!v) return fallback;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    return [
      Number.isFinite(v[0]) ? Number(v[0]) : fallback[0],
      Number.isFinite(v[1]) ? Number(v[1]) : fallback[1],
      Number.isFinite(v[2]) ? Number(v[2]) : fallback[2],
    ];
  }
  if (typeof v === 'object') {
    return [
      Number.isFinite(v.x) ? Number(v.x) : fallback[0],
      Number.isFinite(v.y) ? Number(v.y) : fallback[1],
      Number.isFinite(v.z) ? Number(v.z) : fallback[2],
    ];
  }
  return fallback;
}

function readQuat(node) {
  const q = node?.quaternion;
  if (q) {
    if (Array.isArray(q) || ArrayBuffer.isView(q)) {
      if (q.length >= 4 && Number.isFinite(q[0]) && Number.isFinite(q[3])) {
        return [Number(q[0]), Number(q[1]), Number(q[2]), Number(q[3])];
      }
    } else if (typeof q === 'object' && Number.isFinite(q.x) && Number.isFinite(q.w)) {
      return [Number(q.x), Number(q.y), Number(q.z), Number(q.w)];
    }
  }
  const r = node?.rotation;
  if (r) {
    const rx = Number.isFinite(r.x) ? Number(r.x) : Array.isArray(r) ? Number(r[0] || 0) : 0;
    const ry = Number.isFinite(r.y) ? Number(r.y) : Array.isArray(r) ? Number(r[1] || 0) : 0;
    const rz = Number.isFinite(r.z) ? Number(r.z) : Array.isArray(r) ? Number(r[2] || 0) : 0;
    const order = r.order || 'XYZ';
    if (rx !== 0 || ry !== 0 || rz !== 0) {
      return eulerToQuat(rx, ry, rz, order);
    }
  }
  return [0, 0, 0, 1];
}

export function extractLocalMatrix(node) {
  if (!node || typeof node !== 'object') return mat4Identity();
  if (node.matrix && (Array.isArray(node.matrix) || ArrayBuffer.isView(node.matrix)) && node.matrix.length === 16) {
    return Array.from(node.matrix, Number);
  }
  if (node.matrix?.elements && node.matrix.elements.length === 16 && node.matrixAutoUpdate === false) {
    return Array.from(node.matrix.elements, Number);
  }
  if (node.transform) {
    if (Array.isArray(node.transform) && node.transform.length === 16) {
      return Array.from(node.transform, Number);
    }
    if (typeof node.transform === 'object') {
      const pos = readVec3(node.transform.position, [0, 0, 0]);
      const scl = readVec3(node.transform.scale, [1, 1, 1]);
      const quat = readQuat(node.transform);
      return composeTRS(pos, quat, scl);
    }
  }
  const pos = readVec3(node.position, [0, 0, 0]);
  const scl = readVec3(node.scale, [1, 1, 1]);
  const quat = readQuat(node);
  return composeTRS(pos, quat, scl);
}

export function composeWorldMatrix(parentMat, node) {
  const local = extractLocalMatrix(node);
  return mat4Multiply(parentMat || mat4Identity(), local);
}

function transformPointMat4(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function inferComponentTypeName(arr) {
  if (!arr) return 'unknown';
  if (arr instanceof Float32Array) return 'float32';
  if (arr instanceof Float64Array) return 'float64';
  if (arr instanceof Uint32Array) return 'uint32';
  if (arr instanceof Uint16Array) return 'uint16';
  if (arr instanceof Uint8Array || arr instanceof Uint8ClampedArray) return 'uint8';
  if (arr instanceof Int32Array) return 'int32';
  if (arr instanceof Int16Array) return 'int16';
  if (arr instanceof Int8Array) return 'int8';
  if (Array.isArray(arr)) return 'js_array';
  return typeof arr;
}

/**
 * Compute canonical buffer identity including backing store, byteOffset,
 * byteStride, count, itemSize, componentType, normalized, and layout.
 */
export function computeBufferIdentity(attrOrArray, backingRegistry, opts = {}) {
  const isAttrObj = attrOrArray && typeof attrOrArray === 'object' && !ArrayBuffer.isView(attrOrArray) && !Array.isArray(attrOrArray);
  const rawArray = isAttrObj ? (attrOrArray.array || attrOrArray.data?.array || null) : attrOrArray;
  if (!rawArray || typeof rawArray.length !== 'number') return null;

  const isInterleaved = Boolean(isAttrObj && (attrOrArray.isInterleavedBufferAttribute || attrOrArray.data?.stride));
  const itemSize = Number(opts.itemSize ?? (isAttrObj ? attrOrArray.itemSize : null) ?? 3);
  const normalized = Boolean(opts.normalized ?? (isAttrObj ? attrOrArray.normalized : false));
  const componentType = inferComponentTypeName(rawArray);
  const bytesPerElem = ArrayBuffer.isView(rawArray) ? rawArray.BYTES_PER_ELEMENT : 8;

  const elemStride = isInterleaved
    ? Number(attrOrArray.data?.stride || attrOrArray.stride || itemSize)
    : Number(opts.stride ?? (isAttrObj ? attrOrArray.stride : 0) ?? 0) || itemSize;
  const elemOffset = isInterleaved
    ? Number(attrOrArray.offset || 0)
    : Number(opts.offset ?? (isAttrObj ? attrOrArray.offset : 0) ?? 0);

  const count = Number(
    opts.count ??
      (isAttrObj && Number.isFinite(attrOrArray.count)
        ? attrOrArray.count
        : Math.floor((rawArray.length - elemOffset) / elemStride))
  );

  const backingObj = ArrayBuffer.isView(rawArray) ? rawArray.buffer : rawArray;
  let backingId = backingRegistry.get(backingObj);
  if (backingId === undefined) {
    backingId = backingRegistry.size + 1;
    backingRegistry.set(backingObj, backingId);
  }

  const baseByteOffset = ArrayBuffer.isView(rawArray) ? rawArray.byteOffset : 0;
  const byteOffset = baseByteOffset + elemOffset * bytesPerElem;
  const byteStride = elemStride * bytesPerElem;
  const layout = isInterleaved || elemStride !== itemSize
    ? `interleaved(stride=${elemStride},off=${elemOffset},size=${itemSize})`
    : `packed(size=${itemSize})`;

  const key = `b${backingId}:off${byteOffset}:str${byteStride}:cnt${count}:${componentType}:n${normalized ? 1 : 0}:${layout}`;
  return {
    key,
    backingId,
    byteOffset,
    byteStride,
    count,
    itemSize,
    elemStride,
    elemOffset,
    componentType,
    normalized,
    layout,
    rawArray,
  };
}

function readPositionVertex(idInfo, index) {
  const base = idInfo.elemOffset + index * idInfo.elemStride;
  return [
    Number(idInfo.rawArray[base]),
    Number(idInfo.rawArray[base + 1]),
    Number(idInfo.rawArray[base + 2]),
  ];
}

function extractKineticNameSet(handle) {
  const names = new Set();
  const lists = [handle?.kineticParts, handle?.object3D?.userData?.kineticParts, handle?.root?.userData?.kineticParts];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const part of list) {
      if (typeof part === 'string' && part) names.add(part);
      else if (part && typeof part.node === 'string' && part.node) names.add(part.node);
      else if (part && typeof part.name === 'string' && part.name) names.add(part.name);
    }
  }
  return names;
}

function isNodeMovable(node, parentMovable, kineticNames) {
  if (parentMovable) return true;
  if (!node || typeof node !== 'object') return false;
  if (node.userData?.kinetic || node.userData?.movable || node.isMovable || node.movable) return true;
  const role = String(node.userData?.partRole || node.partRole || '');
  if (role && MOVABLE_ROLE_RE.test(role)) return true;
  const name = String(node.name || '');
  if (name && (kineticNames.has(name) || MOVABLE_ROLE_RE.test(name))) return true;
  return false;
}

function createBoundsAccumulator() {
  return {
    minX: Infinity,
    minY: Infinity,
    minZ: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
    maxZ: -Infinity,
    count: 0,
  };
}

function expandBoundsAcc(acc, x, y, z) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
  if (x < acc.minX) acc.minX = x;
  if (x > acc.maxX) acc.maxX = x;
  if (y < acc.minY) acc.minY = y;
  if (y > acc.maxY) acc.maxY = y;
  if (z < acc.minZ) acc.minZ = z;
  if (z > acc.maxZ) acc.maxZ = z;
  acc.count += 1;
}

function finalizeBoundsAcc(acc) {
  if (!acc || acc.count === 0 || !Number.isFinite(acc.minX)) return null;
  return {
    min: { x: round4(acc.minX), y: round4(acc.minY), z: round4(acc.minZ) },
    max: { x: round4(acc.maxX), y: round4(acc.maxY), z: round4(acc.maxZ) },
    size: {
      x: round4(acc.maxX - acc.minX),
      y: round4(acc.maxY - acc.minY),
      z: round4(acc.maxZ - acc.minZ),
    },
  };
}

function consumeColorArray(arr, itemSize, targetSet, elemStride = null, elemOffset = 0, count = null) {
  if (!arr || arr.length === 0) return;
  const stride = elemStride || (itemSize >= 4 ? 4 : 3);
  const maxVerts = count !== null ? count : Math.floor((arr.length - elemOffset) / stride);
  if (maxVerts <= 0) return;

  let maxVal = 0;
  const sampleVerts = Math.min(maxVerts, 100);
  for (let v = 0; v < sampleVerts; v += 1) {
    const base = elemOffset + v * stride;
    if (arr[base] > maxVal) maxVal = arr[base];
    if (arr[base + 1] > maxVal) maxVal = arr[base + 1];
    if (arr[base + 2] > maxVal) maxVal = arr[base + 2];
  }
  const isFloat = maxVal <= 1.01;
  for (let v = 0; v < maxVerts; v += 1) {
    const base = elemOffset + v * stride;
    if (base + 2 >= arr.length) break;
    targetSet.add(quantizeColorTriplet(arr[base], arr[base + 1], arr[base + 2], isFloat));
  }
}

function consumeAtlasColors(source, atlasColorSet, atlasInfo) {
  if (!source || typeof source !== 'object') return;
  const palette = source.atlasPalette || source.palette || source.userData?.atlasPalette || source.material?.userData?.atlasPalette;
  if (Array.isArray(palette) && palette.length > 0) {
    atlasInfo.hasPalette = true;
    for (const c of palette) {
      if (typeof c === 'number') {
        atlasColorSet.add(quantizeHexColor(c));
      } else if (Array.isArray(c) && c.length >= 3) {
        const isFloat = c[0] <= 1.01 && c[1] <= 1.01 && c[2] <= 1.01;
        atlasColorSet.add(quantizeColorTriplet(c[0], c[1], c[2], isFloat));
      } else if (c && typeof c === 'object' && 'r' in c && 'g' in c && 'b' in c) {
        const isFloat = c.r <= 1.01 && c.g <= 1.01 && c.b <= 1.01;
        atlasColorSet.add(quantizeColorTriplet(c.r, c.g, c.b, isFloat));
      }
    }
  }
  const texels = source.atlasTexels || source.material?.map?.image?.data || source.userData?.atlasTexels;
  if (texels && typeof texels.length === 'number' && texels.length >= 3) {
    atlasInfo.hasTexels = true;
    const channels = Number(source.atlasChannels || source.userData?.atlasChannels || 4);
    const step = channels >= 4 ? 4 : 3;
    const pixelCount = Math.floor(texels.length / step);
    atlasInfo.uniqueTexels += pixelCount;
    for (let i = 0; i + 2 < texels.length; i += step) {
      if (step === 4 && texels[i + 3] === 0) continue;
      atlasColorSet.add(quantizeColorTriplet(texels[i], texels[i + 1], texels[i + 2], false));
    }
  }
  const regions = source.atlasRegions || source.userData?.atlasRegions || source.material?.userData?.atlasRegions;
  if (Array.isArray(regions)) {
    atlasInfo.atlasRegions += regions.length;
  } else if (typeof regions === 'number' && regions > 0) {
    atlasInfo.atlasRegions += regions;
  }
}

/**
 * Full 402A measurement of a built asset handle.
 */
export function measureBuiltHandleDetailed(handle, inspectedGrid = null, options = {}) {
  const groundY = Number.isFinite(options.groundY) ? Number(options.groundY) : 0;
  const contactEps = Number.isFinite(options.contactEps) ? Number(options.contactEps) : DETAIL_THRESHOLDS.CONTACT_EPS_M;
  const penetrationEps = Number.isFinite(options.penetrationEps)
    ? Number(options.penetrationEps)
    : DETAIL_THRESHOLDS.GROUND_PENETRATION_EPS_M;
  const floatEps = Number.isFinite(options.floatEps) ? Number(options.floatEps) : DETAIL_THRESHOLDS.FLOAT_EPS_M;

  const backingRegistry = new Map();
  const uniquePosBuffers = new Map();
  const uniqueIndexBuffers = new Map();
  const seenNodes = new Set();

  const legacyColors = new Set();
  const atlasColors = new Set();
  const atlasInfo = {
    hasAtlasUv: false,
    hasPalette: false,
    hasTexels: false,
    uniqueTexels: 0,
    atlasRegions: 0,
    vertices: 0,
  };
  let legacyVertices = 0;
  let hasLegacyVertexColors = false;

  const worldBoundsAcc = createBoundsAccumulator();
  const staticBoundsAcc = createBoundsAccumulator();
  const movableBoundsAcc = createBoundsAccumulator();
  const supportFootprintAcc = createBoundsAccumulator();

  let instanceCount = 0;
  let instancedVertices = 0;
  let instancedTriangles = 0;
  let totalIndexedDrawVerts = 0;
  let movableNegativeLocalYCount = 0;
  let staticPenetrationDepth = 0;
  let movablePenetrationDepth = 0;

  const perInstance = [];
  const kineticNames = extractKineticNameSet(handle);

  const registerGeometryInstance = (posId, idxId, drawRange, worldMat, meta) => {
    if (!posId || posId.count <= 0) return;

    const rangeStart = Math.max(0, Number(drawRange?.start || 0));
    const maxRawCount = idxId ? idxId.count : posId.count;
    const effectiveDrawCount =
      drawRange && Number.isFinite(drawRange.count) && drawRange.count >= 0
        ? Math.min(maxRawCount - rangeStart, drawRange.count)
        : maxRawCount - rangeStart;
    if (effectiveDrawCount <= 0) return;

    // Deduplicate unique storage by canonical buffer identity (NOT wrapper object identity)
    if (!uniquePosBuffers.has(posId.key)) {
      uniquePosBuffers.set(posId.key, {
        key: posId.key,
        backingId: posId.backingId,
        byteOffset: posId.byteOffset,
        byteStride: posId.byteStride,
        count: posId.count,
        itemSize: posId.itemSize,
        componentType: posId.componentType,
        normalized: posId.normalized,
        layout: posId.layout,
        triangles: idxId ? Math.floor(effectiveDrawCount / 3) : Math.floor(posId.count / 3),
        isAtlas: meta.isAtlas,
        isLegacy: meta.isLegacy,
      });
      if (meta.isLegacy) legacyVertices += posId.count;
      if (meta.isAtlas) atlasInfo.vertices += posId.count;
    }

    if (idxId && !uniqueIndexBuffers.has(idxId.key)) {
      uniqueIndexBuffers.set(idxId.key, {
        key: idxId.key,
        backingId: idxId.backingId,
        byteOffset: idxId.byteOffset,
        byteStride: idxId.byteStride,
        count: idxId.count,
        componentType: idxId.componentType,
      });
    }

    const triCount = Math.floor(effectiveDrawCount / 3);
    instanceCount += 1;
    instancedVertices += posId.count;
    instancedTriangles += triCount;
    if (idxId) totalIndexedDrawVerts += effectiveDrawCount;

    const localAcc = createBoundsAccumulator();
    const instWorldAcc = createBoundsAccumulator();

    // Determine active vertex indices for bounds
    if (idxId) {
      const visitedVerts = new Set();
      for (let i = rangeStart; i < rangeStart + effectiveDrawCount; i += 1) {
        const vi = Number(idxId.rawArray[idxId.elemOffset + i]);
        if (vi < 0 || vi >= posId.count || visitedVerts.has(vi)) continue;
        visitedVerts.add(vi);
        const [lx, ly, lz] = readPositionVertex(posId, vi);
        expandBoundsAcc(localAcc, lx, ly, lz);
        const [wx, wy, wz] = transformPointMat4(worldMat, lx, ly, lz);
        expandBoundsAcc(instWorldAcc, wx, wy, wz);
        expandBoundsAcc(worldBoundsAcc, wx, wy, wz);
        if (meta.isMovable) {
          expandBoundsAcc(movableBoundsAcc, wx, wy, wz);
        } else {
          expandBoundsAcc(staticBoundsAcc, wx, wy, wz);
          if (Math.abs(wy - groundY) <= contactEps) {
            expandBoundsAcc(supportFootprintAcc, wx, wy, wz);
          }
        }
      }
    } else {
      for (let vi = rangeStart; vi < rangeStart + effectiveDrawCount; vi += 1) {
        const [lx, ly, lz] = readPositionVertex(posId, vi);
        expandBoundsAcc(localAcc, lx, ly, lz);
        const [wx, wy, wz] = transformPointMat4(worldMat, lx, ly, lz);
        expandBoundsAcc(instWorldAcc, wx, wy, wz);
        expandBoundsAcc(worldBoundsAcc, wx, wy, wz);
        if (meta.isMovable) {
          expandBoundsAcc(movableBoundsAcc, wx, wy, wz);
        } else {
          expandBoundsAcc(staticBoundsAcc, wx, wy, wz);
          if (Math.abs(wy - groundY) <= contactEps) {
            expandBoundsAcc(supportFootprintAcc, wx, wy, wz);
          }
        }
      }
    }

    if (meta.isMovable && Number.isFinite(localAcc.minY) && localAcc.minY < -penetrationEps) {
      movableNegativeLocalYCount += 1;
    }

    if (Number.isFinite(instWorldAcc.minY) && instWorldAcc.minY < groundY - penetrationEps) {
      const depth = groundY - instWorldAcc.minY;
      if (meta.isMovable) {
        if (depth > movablePenetrationDepth) movablePenetrationDepth = depth;
      } else if (depth > staticPenetrationDepth) {
        staticPenetrationDepth = depth;
      }
    }

    perInstance.push({
      nodeName: meta.nodeName,
      isMovable: meta.isMovable,
      bufferKey: posId.key,
      vertexCount: posId.count,
      triangleCount: triCount,
      localBounds: finalizeBoundsAcc(localAcc),
      worldBounds: finalizeBoundsAcc(instWorldAcc),
    });
  };

  const visitBufferEntry = (buf, worldMat, nodeName, isMovable) => {
    if (!buf || typeof buf !== 'object') return;
    if (!buf.positions || !buf.positions.length) return;
    const posId = computeBufferIdentity(buf.positions, backingRegistry, { itemSize: 3 });
    const idxId = buf.indices ? computeBufferIdentity(buf.indices, backingRegistry, { itemSize: 1 }) : null;

    const isAtlas = Boolean(buf.uv || buf.uvs || buf.atlasPalette || buf.atlasTexels || buf.pipeline === 'atlas');
    const isLegacy = Boolean(buf.colors && buf.colors.length > 0);
    if (isLegacy) {
      hasLegacyVertexColors = true;
      const stride = posId.count > 0 && buf.colors.length === posId.count * 4 ? 4 : 3;
      consumeColorArray(buf.colors, stride, legacyColors);
    }
    if (isAtlas) {
      atlasInfo.hasAtlasUv = true;
      consumeAtlasColors(buf, atlasColors, atlasInfo);
    }

    registerGeometryInstance(posId, idxId, buf.drawRange || null, worldMat, {
      nodeName,
      isMovable,
      isAtlas,
      isLegacy: isLegacy || !isAtlas,
    });
  };

  const visitNode = (node, parentWorldMat, parentMovable, depth = 0) => {
    if (!node || typeof node !== 'object' || seenNodes.has(node) || depth > 64) return;
    seenNodes.add(node);

    const worldMat = composeWorldMatrix(parentWorldMat, node);
    const movable = isNodeMovable(node, parentMovable, kineticNames);
    const nodeName = String(node.name || `node_${depth}_${instanceCount}`);

    if (Array.isArray(node.buffers)) {
      const seenNodeBufKeys = new Set();
      for (const buf of node.buffers) {
        const posArr = buf?.positions;
        const posId = posArr ? computeBufferIdentity(posArr, backingRegistry, { itemSize: 3 }) : null;
        // Same-node duplicate wrapper around identical backing/slice must not double-count
        if (posId && seenNodeBufKeys.has(posId.key)) continue;
        if (posId) seenNodeBufKeys.add(posId.key);
        visitBufferEntry(buf, worldMat, nodeName, movable);
      }
    }

    const geom = node.geometry;
    if (geom && typeof geom === 'object') {
      const posAttr = geom.attributes?.position;
      if (posAttr) {
        const posId = computeBufferIdentity(posAttr, backingRegistry, { itemSize: posAttr.itemSize || 3 });
        const idxAttr = geom.index || null;
        const idxId = idxAttr ? computeBufferIdentity(idxAttr, backingRegistry, { itemSize: 1 }) : null;

        const colAttr = geom.attributes?.color;
        const uvAttr = geom.attributes?.uv;
        const isLegacy = Boolean(colAttr?.array && colAttr.array.length > 0);
        const isAtlas = Boolean(
          (uvAttr?.array && uvAttr.array.length > 0) ||
            node.material?.map ||
            node.material?.userData?.atlasPalette ||
            geom.userData?.atlasPalette ||
            node.userData?.atlasPalette ||
            node.userData?.pipeline === 'atlas'
        );

        if (isLegacy) {
          hasLegacyVertexColors = true;
          const colId = computeBufferIdentity(colAttr, backingRegistry, { itemSize: colAttr.itemSize || 3 });
          if (colId) {
            consumeColorArray(
              colId.rawArray,
              colId.itemSize,
              legacyColors,
              colId.elemStride,
              colId.elemOffset,
              colId.count
            );
          }
        }
        if (isAtlas) {
          if (uvAttr?.array && uvAttr.array.length > 0) atlasInfo.hasAtlasUv = true;
          consumeAtlasColors(node, atlasColors, atlasInfo);
          consumeAtlasColors(geom, atlasColors, atlasInfo);
          consumeAtlasColors(node.material, atlasColors, atlasInfo);
        }

        // InstancedMesh support: count each real instance transform separately
        if (node.isInstancedMesh && Number.isFinite(node.count) && node.count > 0 && node.instanceMatrix?.array) {
          const imArr = node.instanceMatrix.array;
          const cnt = Math.min(node.count, Math.floor(imArr.length / 16));
          for (let i = 0; i < cnt; i += 1) {
            const instMat = Array.from(imArr.subarray ? imArr.subarray(i * 16, i * 16 + 16) : imArr.slice(i * 16, i * 16 + 16), Number);
            const composed = mat4Multiply(worldMat, instMat);
            registerGeometryInstance(posId, idxId, geom.drawRange || null, composed, {
              nodeName: `${nodeName}[${i}]`,
              isMovable: movable,
              isAtlas,
              isLegacy: isLegacy || !isAtlas,
            });
          }
        } else if (Array.isArray(node.instances) && node.instances.length > 0) {
          for (let i = 0; i < node.instances.length; i += 1) {
            const instMat = composeWorldMatrix(worldMat, node.instances[i]);
            registerGeometryInstance(posId, idxId, geom.drawRange || null, instMat, {
              nodeName: `${nodeName}[${i}]`,
              isMovable: movable,
              isAtlas,
              isLegacy: isLegacy || !isAtlas,
            });
          }
        } else {
          registerGeometryInstance(posId, idxId, geom.drawRange || null, worldMat, {
            nodeName,
            isMovable: movable,
            isAtlas,
            isLegacy: isLegacy || !isAtlas,
          });
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visitNode(child, worldMat, movable, depth + 1);
      }
    }
  };

  const root = handle?.object3D || handle?.root || handle?.group || handle;
  visitNode(root, mat4Identity(), false, 0);

  let uniqueVertices = 0;
  let uniqueTriangles = 0;
  for (const b of uniquePosBuffers.values()) {
    uniqueVertices += b.count;
    uniqueTriangles += b.triangles;
  }
  let uniqueIndices = 0;
  for (const ib of uniqueIndexBuffers.values()) {
    uniqueIndices += ib.count;
  }

  let transformedBounds = finalizeBoundsAcc(worldBoundsAcc);
  const declaredBounds = handle?.bounds || root?.bounds || null;
  if (!transformedBounds && declaredBounds?.min && declaredBounds?.max) {
    transformedBounds = {
      min: {
        x: round4(declaredBounds.min.x),
        y: round4(declaredBounds.min.y),
        z: round4(declaredBounds.min.z),
      },
      max: {
        x: round4(declaredBounds.max.x),
        y: round4(declaredBounds.max.y),
        z: round4(declaredBounds.max.z),
      },
      size: {
        x: round4(declaredBounds.max.x - declaredBounds.min.x),
        y: round4(declaredBounds.max.y - declaredBounds.min.y),
        z: round4(declaredBounds.max.z - declaredBounds.min.z),
      },
    };
  }

  const staticBounds = finalizeBoundsAcc(staticBoundsAcc);
  const movableBounds = finalizeBoundsAcc(movableBoundsAcc);
  const supportFootprint = finalizeBoundsAcc(supportFootprintAcc);

  const staticMinY = staticBounds ? staticBounds.min.y : null;
  const overallMinY = transformedBounds ? transformedBounds.min.y : null;
  const movableMinY = movableBounds ? movableBounds.min.y : null;

  // Floating is evaluated on static structural support; movable parts with negative local Y are NOT falsely flagged
  const floating = staticMinY !== null ? staticMinY > groundY + floatEps : false;
  const groundPenetration = staticPenetrationDepth > 0 || movablePenetrationDepth > 0;
  const penetrationDepth = round4(Math.max(staticPenetrationDepth, movablePenetrationDepth));
  const supportContactArea = supportFootprint
    ? round4(Math.max(0, supportFootprint.size.x) * Math.max(0, supportFootprint.size.z))
    : 0;

  const combinedColors = new Set([...legacyColors, ...atlasColors]);
  const hasAtlas = atlasInfo.hasAtlasUv || atlasInfo.hasPalette || atlasInfo.hasTexels;
  const pipelineMode = hasLegacyVertexColors && hasAtlas
    ? 'hybrid'
    : hasAtlas
      ? 'atlas'
      : 'legacy';

  const voxelSizeMeters =
    typeof inspectedGrid?.voxelSizeMeters === 'number'
      ? inspectedGrid.voxelSizeMeters
      : typeof handle?.stats?.voxelSizeMeters === 'number'
        ? handle.stats.voxelSizeMeters
        : typeof root?.stats?.voxelSizeMeters === 'number'
          ? root.stats.voxelSizeMeters
          : null;

  return {
    measureVersion: DETAIL_METRICS_VERSION,
    pipelineMode,
    // Backward-compatible legacy fields
    vertices: uniqueVertices,
    uniqueColors: combinedColors.size,
    voxelSizeMeters,
    bounds: transformedBounds,
    // 402A separated pillars
    uniqueStorage: {
      uniqueBuffers: uniquePosBuffers.size,
      uniqueVertices,
      uniqueIndices,
      uniqueTriangles,
      indexReuseRatio: uniqueVertices > 0 && totalIndexedDrawVerts > 0
        ? round4(totalIndexedDrawVerts / uniqueVertices)
        : 0,
      bufferIdentities: Array.from(uniquePosBuffers.values()),
    },
    actualInstances: {
      instanceCount,
      instancedVertices,
      instancedTriangles,
      perInstance,
    },
    transformedBounds,
    supportSurface: {
      groundY: round4(groundY),
      staticMinY,
      movableMinY,
      overallMinY,
      floating,
      groundPenetration,
      penetrationDepth,
      movableNegativeLocalYCount,
      movableNegativeLocalYIgnored: movableNegativeLocalYCount > 0 && !floating && !groundPenetration,
      supportContactArea,
    },
    legacy: {
      vertices: legacyVertices,
      uniqueColors: legacyColors.size,
      hasVertexColors: hasLegacyVertexColors,
    },
    atlas: {
      vertices: atlasInfo.vertices,
      uniqueColors: atlasColors.size,
      uniqueTexels: atlasInfo.uniqueTexels,
      atlasRegions: atlasInfo.atlasRegions,
      hasAtlasUv: atlasInfo.hasAtlasUv,
      hasPalette: atlasInfo.hasPalette,
    },
  };
}

function toDetailRegressionRecord(entryId, measured, opts = {}) {
  const bounds = measured.transformedBounds || measured.bounds || {
    min: { x: 0, y: 0, z: 0 },
    max: { x: 1, y: 1, z: 1 },
    size: { x: 1, y: 1, z: 1 },
  };
  const rec = {
    schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
    id: entryId,
    lod: Number.isInteger(opts.lod) ? opts.lod : 0,
    measureVersion: String(opts.measureVersion || DETAIL_METRICS_VERSION),
    scale: Number.isFinite(opts.scale) ? Number(opts.scale) : 1,
    voxelSizeMeters: Number.isFinite(measured.voxelSizeMeters) ? measured.voxelSizeMeters : 0.0625,
    bounds: {
      min: { x: round6(bounds.min.x), y: round6(bounds.min.y), z: round6(bounds.min.z) },
      max: { x: round6(bounds.max.x), y: round6(bounds.max.y), z: round6(bounds.max.z) },
      size: { x: round6(bounds.size.x), y: round6(bounds.size.y), z: round6(bounds.size.z) },
    },
    vertices: Math.max(0, Math.round(Number(measured.uniqueStorage?.uniqueVertices ?? measured.vertices ?? 0))),
    distinctColors: Math.max(0, Math.round(Number(measured.uniqueColors ?? 0))),
    relief: { present: opts.hasRelief !== false },
    paint: { present: opts.hasPaint !== false },
    status: 'observed',
    measured: true,
  };
  if (opts.equivalenceEvidence) {
    rec.equivalenceEvidence = opts.equivalenceEvidence;
  }
  return rec;
}

/**
 * Dual-report regression gate: emits both historical legacy comparison AND
 * strict detail_regression comparison, explicitly blocking coarsening masked
 * by vertex reduction and color-banding loss.
 */
export function evaluateAssetQualityDualReport(candidate, baseline, options = {}) {
  const entryId = String(options.entryId || candidate?.entryId || baseline?.entryId || 'asset_402a');
  const legacyErrors = [];
  const legacyWarnings = [];

  const candVs = candidate?.voxelSizeMeters;
  const baseVs = baseline?.voxelSizeMeters;
  const candVerts = candidate?.uniqueStorage?.uniqueVertices ?? candidate?.vertices ?? 0;
  const baseVerts = baseline?.uniqueStorage?.uniqueVertices ?? baseline?.vertices ?? 0;
  const candColors = candidate?.uniqueColors ?? 0;
  const baseColors = baseline?.uniqueColors ?? 0;

  const voxelCoarsened =
    typeof baseVs === 'number' &&
    typeof candVs === 'number' &&
    candVs > baseVs + DETAIL_THRESHOLDS.VOXEL_EPS_M;

  if (voxelCoarsened) {
    legacyErrors.push({
      code: 'voxel_coarsened',
      severity: 'error',
      message: `voxelSizeMeters coarsened from ${baseVs}m to ${candVs}m`,
    });
  }

  // Explicitly forbid masking coarsening behind vertex-count reduction / optimization claims
  if (voxelCoarsened && baseVerts > 0 && candVerts < baseVerts) {
    legacyErrors.push({
      code: 'coarsening_masked_by_vertex_reduction',
      severity: 'error',
      message: `Coarsening (${baseVs}m -> ${candVs}m) cannot be masked by vertex reduction (${baseVerts} -> ${candVerts})`,
    });
  }

  if (baseVerts > 0) {
    const vertRatio = candVerts / baseVerts;
    if (vertRatio < DETAIL_THRESHOLDS.MIN_VERTEX_RETENTION_RATIO) {
      legacyErrors.push({
        code: 'vertices_regression',
        severity: 'error',
        message: `Unique vertices dropped from ${baseVerts} to ${candVerts} (${(vertRatio * 100).toFixed(1)}%)`,
      });
    }
  }

  if (baseColors > 0) {
    const colorRatio = candColors / baseColors;
    if (colorRatio < DETAIL_THRESHOLDS.COLOR_BANDING_LOSS_RATIO) {
      legacyErrors.push({
        code: 'color_banding_loss',
        severity: 'error',
        message: `Color shading collapsed from ${baseColors} to ${candColors} distinct colors (${(colorRatio * 100).toFixed(1)}%)`,
      });
    } else if (colorRatio < DETAIL_THRESHOLDS.MIN_COLOR_RETENTION_RATIO) {
      legacyErrors.push({
        code: 'colors_regression',
        severity: 'error',
        message: `Unique colors dropped from ${baseColors} to ${candColors} (${(colorRatio * 100).toFixed(1)}%)`,
      });
    }
  }

  if (candidate?.supportSurface?.groundPenetration) {
    legacyErrors.push({
      code: 'ground_penetration',
      severity: 'error',
      message: `World-transformed mesh penetrates ground by ${candidate.supportSurface.penetrationDepth}m`,
    });
  }

  if (candidate?.supportSurface?.floating) {
    legacyWarnings.push({
      code: 'static_structure_floating',
      severity: 'warning',
      message: `Static structural support floats at y=${candidate.supportSurface.staticMinY}m`,
    });
  }

  const baseRecord = toDetailRegressionRecord(entryId, baseline, options);
  const candRecord = toDetailRegressionRecord(entryId, candidate, options);
  const detailRegression = compareDetail(
    { schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION, records: [baseRecord] },
    { schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION, records: [candRecord] }
  );

  const legacyOk = legacyErrors.length === 0;
  const detailOk = Boolean(detailRegression.ok);

  return {
    ok: legacyOk && detailOk,
    entryId,
    measureVersion: DETAIL_METRICS_VERSION,
    legacyReport: {
      ok: legacyOk,
      errors: legacyErrors,
      warnings: legacyWarnings,
      baseline: {
        voxelSizeMeters: baseVs,
        vertices: baseVerts,
        uniqueColors: baseColors,
      },
      candidate: {
        voxelSizeMeters: candVs,
        vertices: candVerts,
        uniqueColors: candColors,
        pipelineMode: candidate?.pipelineMode || 'legacy',
      },
    },
    detailRegressionReport: detailRegression,
  };
}
