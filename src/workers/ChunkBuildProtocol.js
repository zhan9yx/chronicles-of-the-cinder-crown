/**
 * @file src/workers/ChunkBuildProtocol.js
 * Isomorphic pure-numeric Chunk generation protocol, deterministic 64-bit checksum,
 * zero-copy Transferable buffer collector, priority scheduler math, and structured-clone
 * hygiene guards for Chronicles of the Cinder Crown (WP-01-06, contractVersion = 1).
 *
 * Invariants:
 * - Zero Three.js runtime objects (Scene, Object3D, Mesh, Material, BufferGeometry, Texture)
 *   and zero DOM nodes may ever cross the Worker message boundary.
 * - Canonical length unit: meter; micro-voxel size: 0.25m (64 x 64 columns per 16m chunk).
 * - Support-surface truth reserved for Wave 3 WP-03-01:
 *     renderedSurfaceY[i] = (topVyGrid[i] + 1) * 0.25
 */

export const CONTRACT_VERSION = 1;
export const DEFAULT_CHUNK_GENERATOR_VERSION = 1;
export const CHUNK_GRID_RES = 64;
export const CHUNK_COLUMN_COUNT = CHUNK_GRID_RES * CHUNK_GRID_RES; // 4096
export const CHUNK_BASE_VOXEL_SIZE_M = 0.25;
export const CHUNK_SPAN_METERS = CHUNK_GRID_RES * CHUNK_BASE_VOXEL_SIZE_M; // 16.0
export const SOLID_COLOR_QUANT_SCALE = 1.0;
export const EMISSIVE_COLOR_QUANT_SCALE = 1.0;

export const VALID_CHUNK_LODS = Object.freeze([0, 1, 2]);

export const CHUNK_MSG = Object.freeze({
  BUILD_CHUNK: 'BUILD_CHUNK',
  CHUNK_RESULT: 'CHUNK_RESULT',
  CHUNK_ERROR: 'CHUNK_ERROR',
  CANCEL_EPOCH: 'CANCEL_EPOCH',
  CANCEL_CHUNK: 'CANCEL_CHUNK',
  PING: 'PING',
  PONG: 'PONG',
  SHUTDOWN: 'SHUTDOWN',
});

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function normalizeZero(v) {
  return v === 0 ? 0 : v;
}

export function formatChunkKey(cx, cz) {
  return `${cx | 0},${cz | 0}`;
}

export function parseChunkKey(key) {
  if (typeof key !== 'string') return null;
  const comma = key.indexOf(',');
  if (comma <= 0 || comma >= key.length - 1) return null;
  const cx = Number(key.slice(0, comma));
  const cz = Number(key.slice(comma + 1));
  if (!Number.isInteger(cx) || !Number.isInteger(cz)) return null;
  return { cx, cz };
}

export function worldToChunkIndex(worldCoordM, chunkSpanM = CHUNK_SPAN_METERS) {
  return Math.floor(Number(worldCoordM || 0) / chunkSpanM);
}

/**
 * Computes deterministic dynamic streaming priority for chunk (cx, cz).
 * Higher score = dispatched and uploaded earlier.
 *
 * Priority hierarchy:
 * 1. Player underfoot chunk (or explicit spawn chunk): highest tier (+1,000,000 / +950,000).
 * 2. Immediate 3x3 spawn / underfoot collision neighborhood: +100,000 - distance penalty.
 * 3. Remaining chunks ranked by distance + camera heading alignment + velocity lookahead.
 *
 * @param {number} cx
 * @param {number} cz
 * @param {object} [observer]
 * @returns {number}
 */
export function computeChunkPriority(cx, cz, observer = {}) {
  const obsX = Number.isFinite(observer?.x) ? observer.x : 0;
  const obsZ = Number.isFinite(observer?.z) ? observer.z : 0;
  const hasExplicitSpawn = Number.isFinite(observer?.spawnX) && Number.isFinite(observer?.spawnZ);
  const spawnX = hasExplicitSpawn ? observer.spawnX : obsX;
  const spawnZ = hasExplicitSpawn ? observer.spawnZ : obsZ;

  const playerCx = worldToChunkIndex(obsX);
  const playerCz = worldToChunkIndex(obsZ);
  const spawnCx = worldToChunkIndex(spawnX);
  const spawnCz = worldToChunkIndex(spawnZ);

  if (cx === spawnCx && cz === spawnCz) {
    return cx === playerCx && cz === playerCz ? 1000000 : 980000;
  }
  if (cx === playerCx && cz === playerCz) {
    return 1000000;
  }

  const centerWx = (cx + 0.5) * CHUNK_SPAN_METERS;
  const centerWz = (cz + 0.5) * CHUNK_SPAN_METERS;
  const dxM = centerWx - obsX;
  const dzM = centerWz - obsZ;
  const distM = Math.hypot(dxM, dzM);

  const chebPlayer = Math.max(Math.abs(cx - playerCx), Math.abs(cz - playerCz));
  const chebSpawn = Math.max(Math.abs(cx - spawnCx), Math.abs(cz - spawnCz));

  let directionalBonus = 0;
  if (distM > 1e-4) {
    const invDist = 1.0 / distM;
    const ux = dxM * invDist;
    const uz = dzM * invDist;

    const fxRaw = Number(observer?.forwardX) || 0;
    const fzRaw = Number(observer?.forwardZ) || 0;
    const fLen = Math.hypot(fxRaw, fzRaw);
    if (fLen > 1e-5) {
      const camDot = (ux * fxRaw + uz * fzRaw) / fLen;
      directionalBonus += camDot * 95.0;
    }

    const vxRaw = Number(observer?.vx) || 0;
    const vzRaw = Number(observer?.vz) || 0;
    const speed = Math.hypot(vxRaw, vzRaw);
    if (speed > 0.05) {
      const velDot = (ux * vxRaw + uz * vzRaw) / speed;
      const clampedSpeed = clampNum(speed, 0, 24.0);
      directionalBonus += velDot * clampedSpeed * 20.0;
    }
  }

  if (chebPlayer <= 1 || chebSpawn <= 1) {
    return 100000 - distM * 80.0 + directionalBonus;
  }

  return 10000 - distM * 14.0 + directionalBonus;
}

/**
 * Normalizes and constructs a canonical ChunkRequest object (blueprint 1.1 P1-01).
 */
export function createChunkRequest(input = {}) {
  const epoch = Number.isInteger(input.epoch) && input.epoch >= 0 ? input.epoch : 0;
  const seed =
    typeof input.seed === 'string' && input.seed.trim().length > 0
      ? input.seed.trim()
      : 'CINDER-7042-GORGE';
  const cx = Number.isFinite(input.cx) ? Math.trunc(input.cx) : 0;
  const cz = Number.isFinite(input.cz) ? Math.trunc(input.cz) : 0;
  const rawLod = Number(input.lod ?? 0);
  const lod = rawLod === 1 ? 1 : rawLod === 2 ? 2 : 0;
  const priority = Number.isFinite(input.priority)
    ? Number(input.priority)
    : computeChunkPriority(cx, cz, input.observer);
  const generatorVersion =
    Number.isInteger(input.generatorVersion) && input.generatorVersion >= 1
      ? input.generatorVersion
      : DEFAULT_CHUNK_GENERATOR_VERSION;

  return {
    epoch,
    seed,
    cx,
    cz,
    lod,
    priority,
    generatorVersion,
  };
}

/**
 * Validates a ChunkRequest object against P1-01 contract constraints.
 */
export function validateChunkRequest(req) {
  const errors = [];
  if (!req || typeof req !== 'object') {
    errors.push({ path: 'request', code: 'INVALID_OBJECT', message: 'ChunkRequest must be an object' });
    return { ok: false, errors };
  }
  if (!Number.isInteger(req.epoch) || req.epoch < 0) {
    errors.push({ path: 'request.epoch', code: 'INVALID_EPOCH', message: 'epoch must be an integer >= 0' });
  }
  if (typeof req.seed !== 'string' || req.seed.trim().length === 0) {
    errors.push({ path: 'request.seed', code: 'INVALID_SEED', message: 'seed must be a non-empty string' });
  }
  if (!Number.isInteger(req.cx)) {
    errors.push({ path: 'request.cx', code: 'INVALID_CX', message: 'cx must be an integer' });
  }
  if (!Number.isInteger(req.cz)) {
    errors.push({ path: 'request.cz', code: 'INVALID_CZ', message: 'cz must be an integer' });
  }
  if (!VALID_CHUNK_LODS.includes(req.lod)) {
    errors.push({ path: 'request.lod', code: 'INVALID_LOD', message: 'lod must be 0, 1, or 2' });
  }
  if (typeof req.priority !== 'number' || !Number.isFinite(req.priority)) {
    errors.push({ path: 'request.priority', code: 'INVALID_PRIORITY', message: 'priority must be a finite number' });
  }
  if (!Number.isInteger(req.generatorVersion) || req.generatorVersion < 1) {
    errors.push({
      path: 'request.generatorVersion',
      code: 'INVALID_GENERATOR_VERSION',
      message: 'generatorVersion must be an integer >= 1',
    });
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Recursively scans a Worker message payload to guarantee zero Three.js runtime objects,
 * DOM nodes, functions, or symbols are ever transmitted across Worker boundaries.
 */
export function inspectStructuredCloneSafety(value, rootPath = 'payload') {
  const errors = [];
  const seen = new WeakSet();

  function walk(node, currentPath) {
    if (node === null || node === undefined) return;
    const t = typeof node;
    if (t === 'string' || t === 'number' || t === 'boolean') return;
    if (t === 'function' || t === 'symbol' || t === 'bigint') {
      errors.push({
        path: currentPath,
        code: 'NON_CLONABLE_PRIMITIVE',
        message: `Forbidden ${t} value in Worker payload at ${currentPath}`,
      });
      return;
    }
    if (t !== 'object') return;
    if (ArrayBuffer.isView(node) || node instanceof ArrayBuffer) {
      return;
    }
    if (seen.has(node)) return;
    seen.add(node);

    if (
      node.isScene === true ||
      node.isObject3D === true ||
      node.isMesh === true ||
      node.isGroup === true ||
      node.isMaterial === true ||
      node.isBufferGeometry === true ||
      node.isTexture === true ||
      node.isWebGLRenderTarget === true ||
      node.isLight === true ||
      typeof node.nodeType === 'number'
    ) {
      errors.push({
        path: currentPath,
        code: 'FORBIDDEN_RUNTIME_OBJECT',
        message: `Three.js runtime object or DOM node is strictly forbidden in Worker messages (${currentPath})`,
      });
      return;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        walk(node[i], `${currentPath}[${i}]`);
      }
      return;
    }

    for (const [k, v] of Object.entries(node)) {
      walk(v, `${currentPath}.${k}`);
    }
  }

  walk(value, rootPath);
  return { ok: errors.length === 0, errors };
}

export function assertStructuredCloneSafe(value, rootPath = 'payload') {
  const check = inspectStructuredCloneSafety(value, rootPath);
  if (!check.ok) {
    const first = check.errors[0];
    const err = new TypeError(`[ChunkBuildProtocol] ${first.code} at ${first.path}: ${first.message}`);
    err.code = first.code;
    err.validationErrors = check.errors;
    throw err;
  }
  return true;
}

/**
 * Ensures a TypedArray owns a tight standalone ArrayBuffer (byteOffset === 0 and exact length)
 * so transferring its underlying ArrayBuffer never detaches an unrelated scratch slab.
 */
export function ensureStandaloneTypedArray(ta) {
  if (!ArrayBuffer.isView(ta) || ta instanceof DataView) return ta;
  if (ta.byteOffset === 0 && ta.byteLength === ta.buffer.byteLength) {
    return ta;
  }
  return ta.slice();
}

function mixFnvDual(state, byteVal) {
  let h1 = state[0];
  let h2 = state[1];
  h1 ^= byteVal;
  h1 = Math.imul(h1, 0x01000193) >>> 0;
  h2 ^= (byteVal + ((h1 >>> 16) & 0xff)) & 0xff;
  h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  state[0] = h1;
  state[1] = h2;
}

function feedStringHash(state, str) {
  const s = String(str ?? '');
  mixFnvDual(state, s.length & 0xff);
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    mixFnvDual(state, code & 0xff);
    mixFnvDual(state, (code >>> 8) & 0xff);
  }
}

function feedInt32Hash(state, num) {
  const v = num | 0;
  mixFnvDual(state, v & 0xff);
  mixFnvDual(state, (v >>> 8) & 0xff);
  mixFnvDual(state, (v >>> 16) & 0xff);
  mixFnvDual(state, (v >>> 24) & 0xff);
}

function feedTypedArrayHash(state, ta) {
  if (!ArrayBuffer.isView(ta)) {
    feedInt32Hash(state, -1);
    return;
  }
  const bytes = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength);
  feedInt32Hash(state, bytes.byteLength);
  let h1 = state[0];
  let h2 = state[1];
  for (let i = 0; i < bytes.byteLength; i++) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= b;
    h2 = (Math.imul(h2, 0x27d4eb2d) + ((h1 >>> 13) & 0xffff)) >>> 0;
  }
  state[0] = h1;
  state[1] = h2;
}

/**
 * Computes a fast, platform-independent 64-bit hex digest (16 lowercase hex chars)
 * across all canonical geometry and support-surface TypedArrays in a ChunkResult.
 */
export function computeChunkResultChecksum(payload) {
  const state = new Uint32Array([0x811c9dc5, 0x9e3779b9]);
  feedStringHash(state, payload.seed ?? '');
  feedStringHash(state, payload.key ?? '');
  feedInt32Hash(state, payload.cx ?? 0);
  feedInt32Hash(state, payload.cz ?? 0);
  feedInt32Hash(state, payload.lod ?? 0);
  feedInt32Hash(state, payload.generatorVersion ?? DEFAULT_CHUNK_GENERATOR_VERSION);

  feedTypedArrayHash(state, payload.positions);
  feedTypedArrayHash(state, payload.normals);
  feedTypedArrayHash(state, payload.colors);
  feedTypedArrayHash(state, payload.indices);
  feedTypedArrayHash(state, payload.surfaceHeight);
  feedTypedArrayHash(state, payload.topVyGrid);
  feedTypedArrayHash(state, payload.renderedSurfaceY);
  feedTypedArrayHash(state, payload.occupancy);
  feedTypedArrayHash(state, payload.instanceTransforms);

  // Final avalanche mix
  let a = state[0];
  let b = state[1];
  a ^= a >>> 16;
  a = Math.imul(a, 0x85ebca6b) >>> 0;
  a ^= a >>> 13;
  b ^= b >>> 16;
  b = Math.imul(b, 0xc2b2ae35) >>> 0;
  b ^= b >>> 13;

  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

/**
 * Validates a ChunkResult against P1-01 and Wave 3 WP-03-01 support-surface invariants.
 */
export function validateChunkResult(res) {
  const errors = [];
  if (!res || typeof res !== 'object') {
    errors.push({ path: 'result', code: 'INVALID_OBJECT', message: 'ChunkResult must be an object' });
    return { ok: false, errors };
  }

  const safety = inspectStructuredCloneSafety(res, 'result');
  if (!safety.ok) {
    errors.push(...safety.errors);
  }

  if (!Number.isInteger(res.epoch) || res.epoch < 0) {
    errors.push({ path: 'result.epoch', code: 'INVALID_EPOCH', message: 'epoch must be an integer >= 0' });
  }
  if (typeof res.key !== 'string' || !parseChunkKey(res.key)) {
    errors.push({ path: 'result.key', code: 'INVALID_KEY', message: 'key must be formatted as "cx,cz"' });
  }
  if (!(res.positions instanceof Float32Array) || res.positions.length % 3 !== 0) {
    errors.push({ path: 'result.positions', code: 'INVALID_POSITIONS', message: 'positions must be a Float32Array (3n)' });
  }
  if (!(res.normals instanceof Int8Array) || (res.positions && res.normals.length !== res.positions.length)) {
    errors.push({ path: 'result.normals', code: 'INVALID_NORMALS', message: 'normals must be an Int8Array matching positions length' });
  }
  if (!(res.colors instanceof Uint8Array) || (res.positions && res.colors.length !== res.positions.length)) {
    errors.push({ path: 'result.colors', code: 'INVALID_COLORS', message: 'colors must be a Uint8Array matching positions length' });
  }
  if (!(res.indices instanceof Uint32Array) || res.indices.length % 3 !== 0) {
    errors.push({ path: 'result.indices', code: 'INVALID_INDICES', message: 'indices must be a Uint32Array (3m)' });
  }
  if (!(res.surfaceHeight instanceof Int16Array) || res.surfaceHeight.length !== CHUNK_COLUMN_COUNT) {
    errors.push({ path: 'result.surfaceHeight', code: 'INVALID_SURFACE_HEIGHT', message: 'surfaceHeight must be Int16Array(4096)' });
  }
  if (!(res.topVyGrid instanceof Int16Array) || res.topVyGrid.length !== CHUNK_COLUMN_COUNT) {
    errors.push({ path: 'result.topVyGrid', code: 'INVALID_TOP_VY_GRID', message: 'topVyGrid must be Int16Array(4096)' });
  }
  if (!(res.renderedSurfaceY instanceof Float32Array) || res.renderedSurfaceY.length !== CHUNK_COLUMN_COUNT) {
    errors.push({ path: 'result.renderedSurfaceY', code: 'INVALID_RENDERED_SURFACE_Y', message: 'renderedSurfaceY must be Float32Array(4096)' });
  }
  if (!(res.occupancy instanceof Uint8Array)) {
    errors.push({ path: 'result.occupancy', code: 'INVALID_OCCUPANCY', message: 'occupancy must be a Uint8Array' });
  }
  if (!(res.instanceTransforms instanceof Float32Array) || res.instanceTransforms.length % 16 !== 0) {
    errors.push({
      path: 'result.instanceTransforms',
      code: 'INVALID_INSTANCE_TRANSFORMS',
      message: 'instanceTransforms must be a Float32Array (16k)',
    });
  }
  if (typeof res.checksum !== 'string' || !/^[0-9a-f]{16,64}$/i.test(res.checksum)) {
    errors.push({ path: 'result.checksum', code: 'INVALID_CHECKSUM', message: 'checksum must be a hex digest string' });
  }

  // Verify Wave 3 WP-03-01 support-surface truth formula: renderedSurfaceY = (topVy + 1) * voxelSize
  if (
    res.topVyGrid instanceof Int16Array &&
    res.renderedSurfaceY instanceof Float32Array &&
    res.topVyGrid.length === CHUNK_COLUMN_COUNT &&
    res.renderedSurfaceY.length === CHUNK_COLUMN_COUNT
  ) {
    const supportVoxelSize = Number.isFinite(res.supportVoxelSize) && res.supportVoxelSize > 0
      ? res.supportVoxelSize
      : CHUNK_BASE_VOXEL_SIZE_M;
    for (let i = 0; i < CHUNK_COLUMN_COUNT; i++) {
      const expectedY = (res.topVyGrid[i] + 1) * supportVoxelSize;
      if (Math.abs(res.renderedSurfaceY[i] - expectedY) > 1e-5) {
        errors.push({
          path: `result.renderedSurfaceY[${i}]`,
          code: 'SUPPORT_SURFACE_DRIFT',
          message: `renderedSurfaceY[${i}] (${res.renderedSurfaceY[i]}) !== (topVyGrid[${i}] + 1) * ${supportVoxelSize} (${expectedY})`,
        });
        break;
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Collects unique underlying ArrayBuffers from all TypedArrays in a ChunkResult
 * (including auxiliary sub-mesh TypedArray layers) for zero-copy Worker transfer.
 */
export function collectChunkTransferables(payload) {
  const buffers = new Set();
  const visited = new WeakSet();

  function collect(node) {
    if (!node || typeof node !== 'object') return;
    if (node instanceof ArrayBuffer) {
      if (node.byteLength > 0) buffers.add(node);
      return;
    }
    if (ArrayBuffer.isView(node)) {
      if (node.buffer instanceof ArrayBuffer && node.buffer.byteLength > 0) {
        buffers.add(node.buffer);
      }
      return;
    }
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) collect(node[i]);
      return;
    }
    for (const val of Object.values(node)) {
      collect(val);
    }
  }

  collect(payload);
  return Array.from(buffers);
}

let _defaultFallbackChunkBuilder = null;

export function registerDefaultFallbackChunkBuilder(fn) {
  if (typeof fn === 'function') {
    _defaultFallbackChunkBuilder = fn;
  }
}

export function getDefaultFallbackChunkBuilder() {
  return _defaultFallbackChunkBuilder;
}
