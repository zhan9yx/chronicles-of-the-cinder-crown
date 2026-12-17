/**
 * Binary `.cvox` v1 voxel container codec (little-endian, 40-byte header,
 * 6-byte palette entries, 8-byte RLE runs, IEEE 802.3 CRC32).
 */

export const CVOX_MAGIC = 'CVOX';
export const CVOX_VERSION = 1;
export const CVOX_FLAG_RLE = 1;
export const CVOX_HEADER_BYTES = 40;
export const CVOX_PALETTE_ENTRY_BYTES = 6;
export const CVOX_RLE_RUN_BYTES = 8;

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
 * Encodes a voxel grid into `.cvox` v1 binary format.
 *
 * Accepts either:
 * 1) Pre-indexed form: `{ dimX, dimY, dimZ, voxelSizeMeters, palette: [{ r, g, b, flags, semanticMaterialId }], cells: Uint32Array }`
 *    where `cells[i]` is 0 for air or 1..palette.length.
 * 2) Raw VoxelCraftGrid-packed form: `{ dimX, dimY, dimZ, voxelSizeMeters, packedCells: Uint32Array, materialKeys?: string[], resolveSemantic?: (matKey, rgb) => { id, flags? } }`
 *    where `packedCells[i]` is `((matId & 0xFF) << 24) | (rgb & 0xFFFFFF)`.
 *
 * @param {object} gridData
 * @returns {Uint8Array}
 */
export function encodeCvox(gridData) {
  if (!gridData || typeof gridData !== 'object') {
    throw new TypeError('encodeCvox requires a gridData object');
  }
  const dimX = gridData.dimX >>> 0;
  const dimY = gridData.dimY >>> 0;
  const dimZ = gridData.dimZ >>> 0;
  const voxelSizeMeters = Number(gridData.voxelSizeMeters);
  if (dimX === 0 || dimY === 0 || dimZ === 0) {
    throw new RangeError(`Invalid .cvox dimensions: ${dimX}x${dimY}x${dimZ}`);
  }
  if (!Number.isFinite(voxelSizeMeters) || voxelSizeMeters <= 0) {
    throw new RangeError(`Invalid voxelSizeMeters: ${voxelSizeMeters}`);
  }

  const totalCells = dimX * dimY * dimZ;
  let palette;
  let indexedCells;

  if (Array.isArray(gridData.palette) && gridData.cells) {
    palette = gridData.palette;
    indexedCells = gridData.cells;
    if (indexedCells.length !== totalCells) {
      throw new RangeError(`cells.length (${indexedCells.length}) !== dimX*dimY*dimZ (${totalCells})`);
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
    semanticSet.add((palette[i].semanticMaterialId ?? 1) & 0xffff);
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
  view.setUint32(8, dimX, true);
  view.setUint32(12, dimY, true);
  view.setUint32(16, dimZ, true);
  view.setFloat32(20, voxelSizeMeters, true);
  view.setUint32(24, paletteCount, true);
  view.setUint32(28, semanticCount, true);
  view.setUint32(32, payloadByteLen, true);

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
 * Decodes and validates a `.cvox` v1 binary buffer.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 */
export function decodeCvox(input) {
  const bytes = input instanceof Uint8Array
    ? input
    : input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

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

  const paletteByteLen = paletteCount * CVOX_PALETTE_ENTRY_BYTES;
  const expectedTotal = CVOX_HEADER_BYTES + paletteByteLen + payloadByteLen;
  if (bytes.byteLength !== expectedTotal) {
    throw new Error(`Invalid .cvox byte length: got ${bytes.byteLength}, expected ${expectedTotal}`);
  }
  if (payloadByteLen % CVOX_RLE_RUN_BYTES !== 0) {
    throw new Error(`Invalid .cvox payloadByteLen ${payloadByteLen}: not a multiple of ${CVOX_RLE_RUN_BYTES}`);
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

  const totalCells = dimX * dimY * dimZ;
  const cells = new Uint32Array(totalCells);
  const runCount = payloadByteLen / CVOX_RLE_RUN_BYTES;
  let cursor = 0;
  for (let r = 0; r < runCount; r += 1) {
    const count = view.getUint32(off, true);
    const paletteIndex = view.getUint32(off + 4, true);
    off += CVOX_RLE_RUN_BYTES;
    if (paletteIndex > paletteCount) {
      throw new Error(`Palette index ${paletteIndex} out of range (paletteCount=${paletteCount})`);
    }
    if (cursor + count > totalCells) {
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
