/**
 * Binary `.cvox` v1 voxel container codec and `.cvox` v2 sidecar manifest codec.
 *
 * v1 binary layout (all multi-byte integers and floats are little-endian):
 *   - Header (40 bytes):
 *       0..4:   magic "CVOX"
 *       4..6:   version: u16 = 1
 *       6..8:   flags: u16 (bit 0 = RLE)
 *       8..12:  dimX: u32
 *       12..16: dimY: u32
 *       16..20: dimZ: u32
 *       20..24: voxelSizeMeters: f32
 *       24..28: paletteCount: u32
 *       28..32: semanticCount: u32
 *       32..36: payloadByteLen: u32
 *       36..40: crc32: u32 over palette bytes + RLE payload bytes
 *   - Palette (paletteCount * 6 bytes):
 *       [r: u8, g: u8, b: u8, flags: u8, semanticMaterialId: u16]
 *   - RLE payload (payloadByteLen bytes, 8 bytes per run):
 *       [count: u32, paletteIndex: u32] (0 = air, 1..paletteCount = 1-based palette index)
 *       Unpacked in y * (dimX * dimZ) + z * dimX + x order.
 *
 * v2 sidecar JSON references per-part v1 `.cvox` payloads and carries a whole-package SHA-256
 * covering header fields, sidecar JSON, and all referenced v1 binary payloads.
 */

import crypto from 'node:crypto';

export const CVOX_MAGIC = 'CVOX';
export const CVOX_VERSION = 1;
export const CVOX_VERSION_V2 = 2;
export const CVOX_FLAG_RLE = 1;
export const CVOX_HEADER_BYTES = 40;
export const CVOX_PALETTE_ENTRY_BYTES = 6;
export const CVOX_RLE_RUN_BYTES = 8;

export const CVOX_DEFAULT_LIMITS = Object.freeze({
  maxDimension: 4096,
  maxTotalVoxels: 64 * 1024 * 1024,
  maxPaletteEntries: 1_000_000,
  maxDecodedBytes: 256 * 1024 * 1024,
  minVoxelSizeMeters: 1e-4,
  maxVoxelSizeMeters: 64.0,
  maxSidecarFiles: 1024,
});

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/**
 * Standard IEEE 802.3 CRC32.
 *
 * @param {Uint8Array} bytes
 * @returns {number} unsigned 32-bit CRC
 */
export function computeCrc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = (CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)) >>> 0;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Computes lowercase hex SHA-256 digest of a UTF-8 string or byte buffer.
 *
 * @param {Uint8Array|Buffer|string} data
 * @returns {string}
 */
export function computeSha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Deterministic canonical JSON serializer with sorted object keys and finite-number checks.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function canonicalJsonStringify(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new RangeError(`Non-finite number in canonical JSON: ${value}`);
    }
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJsonStringify(item)).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    const entries = [];
    for (const key of keys) {
      const v = value[key];
      if (v === undefined) continue;
      entries.push(`${JSON.stringify(key)}:${canonicalJsonStringify(v)}`);
    }
    return `{${entries.join(',')}}`;
  }
  throw new TypeError(`Unsupported value type in canonical JSON: ${typeof value}`);
}

function resolveLimits(options = {}) {
  return {
    maxDimension: options.maxDimension ?? CVOX_DEFAULT_LIMITS.maxDimension,
    maxTotalVoxels: options.maxTotalVoxels ?? CVOX_DEFAULT_LIMITS.maxTotalVoxels,
    maxPaletteEntries: options.maxPaletteEntries ?? CVOX_DEFAULT_LIMITS.maxPaletteEntries,
    maxDecodedBytes: options.maxDecodedBytes ?? CVOX_DEFAULT_LIMITS.maxDecodedBytes,
    minVoxelSizeMeters: options.minVoxelSizeMeters ?? CVOX_DEFAULT_LIMITS.minVoxelSizeMeters,
    maxVoxelSizeMeters: options.maxVoxelSizeMeters ?? CVOX_DEFAULT_LIMITS.maxVoxelSizeMeters,
    maxSidecarFiles: options.maxSidecarFiles ?? CVOX_DEFAULT_LIMITS.maxSidecarFiles,
  };
}

function checkedVoxelProduct(dimX, dimY, dimZ, limits) {
  if (!Number.isInteger(dimX) || !Number.isInteger(dimY) || !Number.isInteger(dimZ)) {
    throw new RangeError(`Invalid .cvox dimensions: ${dimX}x${dimY}x${dimZ}`);
  }
  if (dimX <= 0 || dimY <= 0 || dimZ <= 0) {
    throw new RangeError(`Invalid .cvox dimensions (zero or negative): ${dimX}x${dimY}x${dimZ}`);
  }
  if (dimX > limits.maxDimension || dimY > limits.maxDimension || dimZ > limits.maxDimension) {
    throw new RangeError(
      `Dimension exceeds limit (${limits.maxDimension}): ${dimX}x${dimY}x${dimZ}`
    );
  }
  const prod = BigInt(dimX) * BigInt(dimY) * BigInt(dimZ);
  if (prod > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError(`Dimension product overflow: ${dimX}x${dimY}x${dimZ}`);
  }
  const totalCells = Number(prod);
  if (totalCells > limits.maxTotalVoxels) {
    throw new RangeError(
      `Total voxels (${totalCells}) exceeds budget (${limits.maxTotalVoxels})`
    );
  }
  const decodedBytes = prod * 4n;
  if (decodedBytes > BigInt(limits.maxDecodedBytes)) {
    throw new RangeError(
      `Decoded voxel buffer (${decodedBytes} bytes) exceeds budget (${limits.maxDecodedBytes} bytes)`
    );
  }
  return totalCells;
}

function validateVoxelSize(voxelSizeMeters, limits) {
  if (
    typeof voxelSizeMeters !== 'number' ||
    !Number.isFinite(voxelSizeMeters) ||
    voxelSizeMeters < limits.minVoxelSizeMeters ||
    voxelSizeMeters > limits.maxVoxelSizeMeters
  ) {
    throw new RangeError(
      `Invalid voxelSizeMeters (${voxelSizeMeters}): expected finite value in [${limits.minVoxelSizeMeters}, ${limits.maxVoxelSizeMeters}]`
    );
  }
}

function toUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  throw new TypeError('Expected Uint8Array, ArrayBuffer, or TypedArray view');
}

/**
 * Encodes a voxel grid into `.cvox` v1 binary format.
 *
 * Accepts either:
 * 1) Pre-indexed form: `{ dimX, dimY, dimZ, voxelSizeMeters, palette: [{ r, g, b, flags, semanticMaterialId }], cells: Uint32Array }`
 *    where `cells[i]` is 0 for air or 1..palette.length.
 * 2) Raw VoxelCraftGrid-packed form: `{ dimX, dimY, dimZ, voxelSizeMeters, packedCells: Uint32Array, materialKeys?: string[], resolveSemantic?: (matKey, rgb) => { id, flags? } }`
 *    where `packedCells[i]` is `((matId & 0xFF) << 24) | (rgb & 0xFFFFFF)`.
 *
 * @param {object} gridData
 * @param {object} [options]
 * @returns {Uint8Array}
 */
export function encodeCvox(gridData, options = {}) {
  if (!gridData || typeof gridData !== 'object') {
    throw new TypeError('encodeCvox requires a gridData object');
  }
  const limits = resolveLimits(options);
  const dimX = Number(gridData.dimX);
  const dimY = Number(gridData.dimY);
  const dimZ = Number(gridData.dimZ);
  const voxelSizeMeters = Number(gridData.voxelSizeMeters);

  const totalCells = checkedVoxelProduct(dimX, dimY, dimZ, limits);
  validateVoxelSize(voxelSizeMeters, limits);

  let palette;
  let indexedCells;

  if (Array.isArray(gridData.palette) && gridData.cells) {
    palette = gridData.palette;
    indexedCells = gridData.cells;
    if (palette.length > limits.maxPaletteEntries) {
      throw new RangeError(
        `Palette length (${palette.length}) exceeds budget (${limits.maxPaletteEntries})`
      );
    }
    if (indexedCells.length !== totalCells) {
      throw new RangeError(`cells.length (${indexedCells.length}) !== dimX*dimY*dimZ (${totalCells})`);
    }
    for (let i = 0; i < totalCells; i += 1) {
      const idx = indexedCells[i];
      if (!Number.isInteger(idx) || idx < 0 || idx > palette.length) {
        throw new RangeError(
          `Palette index ${idx} out of range [0..${palette.length}] at cell ${i}`
        );
      }
    }
  } else if (gridData.packedCells || gridData.cells) {
    const raw = gridData.packedCells || gridData.cells;
    if (raw.length !== totalCells) {
      throw new RangeError(`packedCells.length (${raw.length}) !== dimX*dimY*dimZ (${totalCells})`);
    }
    const materialKeys = Array.isArray(gridData.materialKeys) ? gridData.materialKeys : ['matte_voxel'];
    const resolveSemantic = typeof gridData.resolveSemantic === 'function'
      ? gridData.resolveSemantic
      : () => ({ id: 1, flags: 0 });

    const matCache = new Map();
    const getSemantic = (matId, rgb) => {
      if (!matCache.has(matId)) {
        const key = materialKeys[matId - 1] ?? 'unknown_solid';
        const res = resolveSemantic(key, rgb);
        matCache.set(matId, {
          id: (res?.id ?? 1) & 0xffff,
          flags: (res?.flags ?? 0) & 0xff,
        });
      }
      return matCache.get(matId);
    };

    palette = [];
    const paletteIndexByKey = new Map();
    indexedCells = new Uint32Array(totalCells);

    for (let i = 0; i < totalCells; i += 1) {
      const packed = raw[i];
      if (packed === 0) continue;
      const matId = (packed >>> 24) & 0xff;
      const rgb = packed & 0x00ffffff;
      const sem = getSemantic(matId, rgb);
      const r = (rgb >>> 16) & 0xff;
      const g = (rgb >>> 8) & 0xff;
      const b = rgb & 0xff;
      const pKey = `${r},${g},${b},${sem.flags},${sem.id}`;
      let idx = paletteIndexByKey.get(pKey);
      if (idx === undefined) {
        if (palette.length >= limits.maxPaletteEntries) {
          throw new RangeError(`Palette entries exceed limit (${limits.maxPaletteEntries})`);
        }
        palette.push({ r, g, b, flags: sem.flags, semanticMaterialId: sem.id });
        idx = palette.length;
        paletteIndexByKey.set(pKey, idx);
      }
      indexedCells[i] = idx;
    }
  } else {
    throw new TypeError('encodeCvox requires cells or packedCells');
  }

  // Build RLE runs: [count: u32, paletteIndex: u32]
  const runs = [];
  if (totalCells > 0) {
    let curVal = indexedCells[0] >>> 0;
    let curCount = 1;
    for (let i = 1; i < totalCells; i += 1) {
      const v = indexedCells[i] >>> 0;
      if (v === curVal && curCount < 0xffffffff) {
        curCount += 1;
      } else {
        runs.push(curCount, curVal);
        curVal = v;
        curCount = 1;
      }
    }
    runs.push(curCount, curVal);
  }

  const paletteCount = palette.length >>> 0;
  const semanticSet = new Set();
  for (let i = 0; i < paletteCount; i += 1) {
    const semId = Number(palette[i].semanticMaterialId ?? 1);
    if (!Number.isInteger(semId) || semId < 0 || semId > 0xffff) {
      throw new RangeError(`Invalid u16 semanticMaterialId (${semId}) at palette index ${i}`);
    }
    semanticSet.add(semId);
  }
  const semanticCount = semanticSet.size >>> 0;

  const paletteByteLen = paletteCount * CVOX_PALETTE_ENTRY_BYTES;
  const payloadByteLen = (runs.length / 2) * CVOX_RLE_RUN_BYTES;
  const totalBytes = CVOX_HEADER_BYTES + paletteByteLen + payloadByteLen;

  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);

  // Header (40 bytes, little-endian)
  out[0] = 0x43; // C
  out[1] = 0x56; // V
  out[2] = 0x4f; // O
  out[3] = 0x58; // X
  view.setUint16(4, CVOX_VERSION, true);
  view.setUint16(6, CVOX_FLAG_RLE, true);
  view.setUint32(8, dimX >>> 0, true);
  view.setUint32(12, dimY >>> 0, true);
  view.setUint32(16, dimZ >>> 0, true);
  view.setFloat32(20, voxelSizeMeters, true);
  view.setUint32(24, paletteCount, true);
  view.setUint32(28, semanticCount, true);
  view.setUint32(32, payloadByteLen >>> 0, true);

  // Palette section
  let off = CVOX_HEADER_BYTES;
  for (let i = 0; i < paletteCount; i += 1) {
    const entry = palette[i];
    out[off] = (entry.r ?? 0) & 0xff;
    out[off + 1] = (entry.g ?? 0) & 0xff;
    out[off + 2] = (entry.b ?? 0) & 0xff;
    out[off + 3] = (entry.flags ?? 0) & 0xff;
    view.setUint16(off + 4, (entry.semanticMaterialId ?? 1) & 0xffff, true);
    off += CVOX_PALETTE_ENTRY_BYTES;
  }

  // RLE payload section
  for (let i = 0; i < runs.length; i += 2) {
    view.setUint32(off, runs[i] >>> 0, true);
    view.setUint32(off + 4, runs[i + 1] >>> 0, true);
    off += CVOX_RLE_RUN_BYTES;
  }

  const bodySlice = out.subarray(CVOX_HEADER_BYTES);
  const crc32 = computeCrc32(bodySlice);
  view.setUint32(36, crc32, true);

  return out;
}

/**
 * Decodes and strictly validates a `.cvox` v1 binary buffer.
 * Performs checked dimension product, scale validation, budget checks, and CRC32 check
 * before allocating decoded buffers.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 * @param {object} [options]
 */
export function decodeCvox(input, options = {}) {
  const limits = resolveLimits(options);
  const bytes = toUint8Array(input);

  if (bytes.byteLength < CVOX_HEADER_BYTES) {
    throw new Error(`Invalid .cvox buffer: length ${bytes.byteLength} < ${CVOX_HEADER_BYTES}`);
  }

  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== CVOX_MAGIC) {
    throw new Error(`Invalid .cvox magic "${magic}" (expected "${CVOX_MAGIC}")`);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = view.getUint16(4, true);
  if (version !== CVOX_VERSION) {
    throw new Error(`Unsupported .cvox version ${version} (expected ${CVOX_VERSION})`);
  }

  const flags = view.getUint16(6, true);
  if ((flags & CVOX_FLAG_RLE) === 0) {
    throw new Error(`Unsupported .cvox flags ${flags}: RLE flag bit 0 must be set`);
  }

  const dimX = view.getUint32(8, true);
  const dimY = view.getUint32(12, true);
  const dimZ = view.getUint32(16, true);
  const voxelSizeMeters = view.getFloat32(20, true);
  const paletteCount = view.getUint32(24, true);
  const semanticCount = view.getUint32(28, true);
  const payloadByteLen = view.getUint32(32, true);
  const storedCrc32 = view.getUint32(36, true);

  // Checked dimensions, scale, and allocation budget BEFORE allocating memory
  const totalCells = checkedVoxelProduct(dimX, dimY, dimZ, limits);
  validateVoxelSize(voxelSizeMeters, limits);

  if (paletteCount > limits.maxPaletteEntries) {
    throw new RangeError(
      `Palette count (${paletteCount}) exceeds budget (${limits.maxPaletteEntries})`
    );
  }
  if (payloadByteLen % CVOX_RLE_RUN_BYTES !== 0) {
    throw new Error(`Invalid .cvox payloadByteLen ${payloadByteLen}: not a multiple of ${CVOX_RLE_RUN_BYTES}`);
  }

  const expectedTotalBig =
    BigInt(CVOX_HEADER_BYTES) +
    BigInt(paletteCount) * BigInt(CVOX_PALETTE_ENTRY_BYTES) +
    BigInt(payloadByteLen);
  if (BigInt(bytes.byteLength) !== expectedTotalBig) {
    throw new Error(
      `Invalid .cvox byte length: got ${bytes.byteLength}, expected ${expectedTotalBig.toString()}`
    );
  }

  const computedCrc32 = computeCrc32(bytes.subarray(CVOX_HEADER_BYTES));
  if (computedCrc32 !== storedCrc32) {
    throw new Error(
      `CRC32 mismatch in .cvox: stored=0x${storedCrc32.toString(16)}, computed=0x${computedCrc32.toString(16)}`
    );
  }

  const palette = new Array(paletteCount);
  let off = CVOX_HEADER_BYTES;
  for (let i = 0; i < paletteCount; i += 1) {
    palette[i] = {
      r: bytes[off],
      g: bytes[off + 1],
      b: bytes[off + 2],
      flags: bytes[off + 3],
      semanticMaterialId: view.getUint16(off + 4, true),
    };
    off += CVOX_PALETTE_ENTRY_BYTES;
  }

  const cells = new Uint32Array(totalCells);
  const runCount = payloadByteLen / CVOX_RLE_RUN_BYTES;
  let cursor = 0;
  for (let r = 0; r < runCount; r += 1) {
    const count = view.getUint32(off, true);
    const paletteIndex = view.getUint32(off + 4, true);
    off += CVOX_RLE_RUN_BYTES;
    if (count === 0) {
      throw new Error(`Zero-length RLE run at index ${r}`);
    }
    if (paletteIndex > paletteCount) {
      throw new Error(`Palette index ${paletteIndex} out of range (paletteCount=${paletteCount})`);
    }
    if (count > totalCells - cursor) {
      throw new Error(`RLE overflow at run ${r}: cursor ${cursor} + count ${count} > ${totalCells}`);
    }
    if (paletteIndex !== 0) {
      cells.fill(paletteIndex, cursor, cursor + count);
    }
    cursor += count;
  }
  if (cursor !== totalCells) {
    throw new Error(`RLE underflow: decoded ${cursor} cells, expected ${totalCells}`);
  }

  return {
    version,
    flags,
    dimX,
    dimY,
    dimZ,
    voxelSizeMeters,
    paletteCount,
    semanticCount,
    payloadByteLen,
    crc32: storedCrc32,
    palette,
    cells,
  };
}

/**
 * Computes the whole-package SHA-256 over the canonical v2 sidecar descriptor
 * (excluding `packageSha256`) and all referenced v1 `.cvox` binary payloads (including their headers).
 *
 * @param {object} sidecarBody
 * @param {Record<string, Uint8Array>|Map<string, Uint8Array>} binariesMap
 * @returns {string}
 */
export function computeCvoxPackageHash(sidecarBody, binariesMap) {
  const { packageSha256: _ignored, ...cleanBody } = sidecarBody;
  const hasher = crypto.createHash('sha256');
  hasher.update('CVOX_V2_PACKAGE\0');
  hasher.update(canonicalJsonStringify(cleanBody));

  const refs = Object.keys(cleanBody.grids || {}).sort();
  for (const ref of refs) {
    const raw = binariesMap instanceof Map ? binariesMap.get(ref) : binariesMap?.[ref];
    if (!raw) {
      throw new Error(`Missing .cvox v1 binary for gridRef "${ref}" while hashing package`);
    }
    const bytes = toUint8Array(raw);
    hasher.update('\0GRID\0');
    hasher.update(ref);
    hasher.update('\0');
    hasher.update(bytes);
  }
  return hasher.digest('hex');
}

/**
 * Encodes a multi-part PartGraph and its local voxel grids into a `.cvox` v2 sidecar JSON
 * manifest plus per-grid `.cvox` v1 binary payloads, with whole-package SHA-256.
 *
 * @param {object} partGraph
 * @param {Record<string, object>|Map<string, object>} [partGrids]
 * @param {object} [options]
 */
export function encodeCvoxV2Sidecar(partGraph, partGrids = null, options = {}) {
  if (!partGraph || typeof partGraph !== 'object' || !Array.isArray(partGraph.parts)) {
    throw new TypeError('encodeCvoxV2Sidecar requires a PartGraph with parts[]');
  }
  const limits = resolveLimits(options);
  const gridSource = partGrids || partGraph.grids || {};
  const binaries = new Map();
  const gridsMeta = {};

  const uniqueRefs = [];
  const seenRefs = new Set();
  for (const part of partGraph.parts) {
    if (!part.gridRef) continue;
    if (seenRefs.has(part.gridRef)) continue;
    seenRefs.add(part.gridRef);
    uniqueRefs.push(part.gridRef);
  }
  uniqueRefs.sort();

  if (uniqueRefs.length > limits.maxSidecarFiles) {
    throw new RangeError(
      `Sidecar grid count (${uniqueRefs.length}) exceeds limit (${limits.maxSidecarFiles})`
    );
  }

  let totalDecodedBytes = 0n;
  for (const ref of uniqueRefs) {
    const src = gridSource instanceof Map ? gridSource.get(ref) : gridSource[ref];
    if (!src) {
      throw new Error(`Missing grid data for gridRef "${ref}"`);
    }
    const v1Bytes = src instanceof Uint8Array ? src : encodeCvox(src, options);
    const decoded = decodeCvox(v1Bytes, options);
    totalDecodedBytes += BigInt(decoded.dimX) * BigInt(decoded.dimY) * BigInt(decoded.dimZ) * 4n;
    if (totalDecodedBytes > BigInt(limits.maxDecodedBytes)) {
      throw new RangeError(
        `Combined sidecar decoded size (${totalDecodedBytes} bytes) exceeds budget (${limits.maxDecodedBytes} bytes)`
      );
    }

    binaries.set(ref, v1Bytes);
    gridsMeta[ref] = {
      format: 'cvox_v1',
      dimX: decoded.dimX,
      dimY: decoded.dimY,
      dimZ: decoded.dimZ,
      voxelSizeMeters: decoded.voxelSizeMeters,
      paletteCount: decoded.paletteCount,
      semanticCount: decoded.semanticCount,
      byteLength: v1Bytes.byteLength,
      crc32: decoded.crc32,
      sha256: computeSha256Hex(v1Bytes),
    };
  }

  const sidecarBody = {
    schema: 'cvox_v2_sidecar',
    version: CVOX_VERSION_V2,
    sourceHash: partGraph.sourceHash ?? null,
    parts: partGraph.parts.map((p) => {
      const entry = {
        id: p.id,
        parent: p.parent ?? null,
        localTRS: {
          translation: [...p.localTRS.translation],
          rotation: [...p.localTRS.rotation],
          scale: [...p.localTRS.scale],
        },
        pivot: [...p.pivot],
        gridRef: p.gridRef ?? null,
        unitM: p.unitM,
        origin: [...p.origin],
        sockets: Array.isArray(p.sockets) ? p.sockets.map((s) => ({ ...s })) : [],
        collisionRole: p.collisionRole || 'solid',
        negativeDet: Boolean(p.negativeDet),
      };
      if (p.skinRef !== undefined && p.skinRef !== null) {
        entry.skinRef = p.skinRef;
      }
      if (p.nonUniformScale) {
        entry.nonUniformScale = true;
      }
      return entry;
    }),
    grids: gridsMeta,
  };

  const packageSha256 = computeCvoxPackageHash(sidecarBody, binaries);
  const sidecar = { ...sidecarBody, packageSha256 };
  const sidecarJson = canonicalJsonStringify(sidecar);

  return {
    sidecar,
    sidecarJson,
    binaries,
    packageSha256,
  };
}

/**
 * Validates and decodes a `.cvox` v2 sidecar JSON manifest and its referenced v1 binaries.
 * Pre-checks file count, decoded byte budget, per-grid SHA-256, and whole-package SHA-256
 * before decoding voxel buffers.
 *
 * @param {string|object} sidecarInput
 * @param {Record<string, Uint8Array>|Map<string, Uint8Array>} binariesMap
 * @param {object} [options]
 */
export function decodeCvoxV2Sidecar(sidecarInput, binariesMap, options = {}) {
  const limits = resolveLimits(options);
  const sidecar = typeof sidecarInput === 'string' ? JSON.parse(sidecarInput) : sidecarInput;

  if (!sidecar || typeof sidecar !== 'object') {
    throw new TypeError('Invalid .cvox v2 sidecar: expected object or JSON string');
  }
  if (sidecar.schema !== 'cvox_v2_sidecar' || sidecar.version !== CVOX_VERSION_V2) {
    throw new Error(`Unsupported .cvox v2 sidecar schema/version: ${sidecar.schema}@${sidecar.version}`);
  }
  if (!Array.isArray(sidecar.parts) || !sidecar.grids || typeof sidecar.grids !== 'object') {
    throw new Error('Invalid .cvox v2 sidecar: missing parts[] or grids{}');
  }

  const gridRefs = Object.keys(sidecar.grids).sort();
  if (gridRefs.length > limits.maxSidecarFiles) {
    throw new RangeError(
      `Sidecar file count (${gridRefs.length}) exceeds limit (${limits.maxSidecarFiles})`
    );
  }

  for (const part of sidecar.parts) {
    if (part.gridRef && !Object.prototype.hasOwnProperty.call(sidecar.grids, part.gridRef)) {
      throw new Error(`Part "${part.id}" references unknown gridRef "${part.gridRef}"`);
    }
  }

  // Pre-check whole-package SHA-256 first
  if (typeof sidecar.packageSha256 !== 'string' || sidecar.packageSha256.length !== 64) {
    throw new Error('Invalid .cvox v2 sidecar: missing valid packageSha256');
  }
  const computedPackageHash = computeCvoxPackageHash(sidecar, binariesMap);
  if (computedPackageHash !== sidecar.packageSha256) {
    throw new Error(
      `Package SHA-256 mismatch: stored=${sidecar.packageSha256}, computed=${computedPackageHash}`
    );
  }

  // Pre-check per-grid metadata & total decoded byte budget
  let totalDecodedBytes = 0n;
  for (const ref of gridRefs) {
    const meta = sidecar.grids[ref];
    const totalCells = checkedVoxelProduct(meta.dimX, meta.dimY, meta.dimZ, limits);
    totalDecodedBytes += BigInt(totalCells) * 4n;
    if (totalDecodedBytes > BigInt(limits.maxDecodedBytes)) {
      throw new RangeError(
        `Combined sidecar decoded size (${totalDecodedBytes} bytes) exceeds budget (${limits.maxDecodedBytes} bytes)`
      );
    }
  }

  const decodedGrids = new Map();
  for (const ref of gridRefs) {
    const meta = sidecar.grids[ref];
    const raw = binariesMap instanceof Map ? binariesMap.get(ref) : binariesMap?.[ref];
    if (!raw) {
      throw new Error(`Missing binary for gridRef "${ref}"`);
    }
    const bytes = toUint8Array(raw);
    if (bytes.byteLength !== meta.byteLength) {
      throw new Error(
        `Byte length mismatch for gridRef "${ref}": got ${bytes.byteLength}, expected ${meta.byteLength}`
      );
    }
    const actualSha = computeSha256Hex(bytes);
    if (actualSha !== meta.sha256) {
      throw new Error(`SHA-256 mismatch for gridRef "${ref}": stored=${meta.sha256}, actual=${actualSha}`);
    }
    const decoded = decodeCvox(bytes, options);
    if (decoded.crc32 !== meta.crc32) {
      throw new Error(`CRC32 mismatch vs sidecar metadata for gridRef "${ref}"`);
    }
    decodedGrids.set(ref, decoded);
  }

  return {
    sidecar,
    decodedGrids,
    packageSha256: computedPackageHash,
  };
}
