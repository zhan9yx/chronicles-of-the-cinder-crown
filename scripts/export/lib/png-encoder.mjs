/**
 * Zero-dependency lossless RGBA8 PNG encoder and lightweight header/pixel decoder.
 * Uses only Node.js built-in `node:zlib` and IEEE 802.3 CRC32.
 * Includes pre-decompression dimension and byte-budget guards.
 */

import { deflateSync, inflateSync } from 'node:zlib';
import { computeCrc32 } from './voxel-pack-format.mjs';

export const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

export const PNG_DEFAULT_LIMITS = Object.freeze({
  maxDimension: 4096,
  maxDecompressedBytes: 64 * 1024 * 1024,
  maxBatchFiles: 256,
  maxBatchDecompressedBytes: 256 * 1024 * 1024,
});

function makeChunk(typeStr, data) {
  const typeBytes = new Uint8Array(4);
  for (let i = 0; i < 4; i += 1) {
    typeBytes[i] = typeStr.charCodeAt(i) & 0xff;
  }
  const len = data.byteLength >>> 0;
  const out = new Uint8Array(12 + len);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  view.setUint32(0, len, false); // big-endian
  out.set(typeBytes, 4);
  if (len > 0) {
    out.set(data, 8);
  }
  const crc = computeCrc32(out.subarray(4, 8 + len));
  view.setUint32(8 + len, crc, false); // big-endian
  return out;
}

/**
 * Encodes an RGBA8 image into a standard lossless PNG Uint8Array.
 *
 * @param {number} width
 * @param {number} height
 * @param {Uint8Array|Uint8ClampedArray} rgbaUint8Array
 * @returns {Uint8Array}
 */
export function encodePngRgba(width, height, rgbaUint8Array) {
  const w = width >>> 0;
  const h = height >>> 0;
  if (w === 0 || h === 0) {
    throw new RangeError(`Invalid PNG dimensions: ${w}x${h}`);
  }
  const expectedLen = w * h * 4;
  if (!rgbaUint8Array || rgbaUint8Array.length !== expectedLen) {
    throw new RangeError(
      `RGBA buffer length (${rgbaUint8Array?.length ?? 0}) !== width*height*4 (${expectedLen})`
    );
  }

  // IHDR: 13 bytes
  const ihdrData = new Uint8Array(13);
  const ihdrView = new DataView(ihdrData.buffer);
  ihdrView.setUint32(0, w, false);
  ihdrView.setUint32(4, h, false);
  ihdrData[8] = 8; // bit depth = 8
  ihdrData[9] = 6; // color type = 6 (RGBA)
  ihdrData[10] = 0; // compression = deflate
  ihdrData[11] = 0; // filter method = adaptive
  ihdrData[12] = 0; // interlace = none

  // Build scanlines with filter byte 0 (None) per row
  const rowBytes = w * 4;
  const rawScanlines = new Uint8Array(h * (1 + rowBytes));
  const srcBytes = rgbaUint8Array instanceof Uint8Array
    ? rgbaUint8Array
    : new Uint8Array(rgbaUint8Array.buffer, rgbaUint8Array.byteOffset, rgbaUint8Array.byteLength);

  for (let y = 0; y < h; y += 1) {
    const dstOff = y * (1 + rowBytes);
    rawScanlines[dstOff] = 0;
    rawScanlines.set(srcBytes.subarray(y * rowBytes, (y + 1) * rowBytes), dstOff + 1);
  }

  const compressed = deflateSync(rawScanlines, { level: 6 });
  const idatBytes = new Uint8Array(compressed.buffer, compressed.byteOffset, compressed.byteLength);

  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', idatBytes);
  const iendChunk = makeChunk('IEND', new Uint8Array(0));

  const totalLen = PNG_SIGNATURE.byteLength + ihdrChunk.byteLength + idatChunk.byteLength + iendChunk.byteLength;
  const out = new Uint8Array(totalLen);
  let off = 0;
  out.set(PNG_SIGNATURE, off);
  off += PNG_SIGNATURE.byteLength;
  out.set(ihdrChunk, off);
  off += ihdrChunk.byteLength;
  out.set(idatChunk, off);
  off += idatChunk.byteLength;
  out.set(iendChunk, off);
  return out;
}

/**
 * Lightweight PNG header and chunk CRC32 validator for tests and diagnostics.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 */
export function decodePngHeader(input) {
  const errors = [];
  const bytes = input instanceof Uint8Array
    ? input
    : input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

  if (bytes.byteLength < 33) {
    return { valid: false, errors: [`PNG too small (${bytes.byteLength} bytes)`], chunkTypes: [] };
  }

  for (let i = 0; i < 8; i += 1) {
    if (bytes[i] !== PNG_SIGNATURE[i]) {
      errors.push(`Invalid PNG signature at byte ${i}`);
      break;
    }
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 8;
  const chunkTypes = [];
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let compression = 0;
  let filter = 0;
  let interlace = 0;
  let hasIdat = false;
  let hasIend = false;

  while (off + 12 <= bytes.byteLength) {
    const len = view.getUint32(off, false);
    const type = String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
    const chunkEnd = off + 12 + len;
    if (chunkEnd > bytes.byteLength) {
      errors.push(`Truncated PNG chunk ${type}`);
      break;
    }

    const expectedCrc = view.getUint32(off + 8 + len, false);
    const actualCrc = computeCrc32(bytes.subarray(off + 4, off + 8 + len));
    if (expectedCrc !== actualCrc) {
      errors.push(`CRC32 mismatch in chunk ${type}`);
    }

    chunkTypes.push(type);

    if (type === 'IHDR') {
      if (len !== 13) {
        errors.push(`Invalid IHDR length ${len}`);
      } else {
        width = view.getUint32(off + 8, false);
        height = view.getUint32(off + 12, false);
        bitDepth = bytes[off + 16];
        colorType = bytes[off + 17];
        compression = bytes[off + 18];
        filter = bytes[off + 19];
        interlace = bytes[off + 20];
      }
    } else if (type === 'IDAT') {
      hasIdat = true;
    } else if (type === 'IEND') {
      hasIend = true;
      off = chunkEnd;
      break;
    }
    off = chunkEnd;
  }

  if (chunkTypes[0] !== 'IHDR') errors.push('First chunk is not IHDR');
  if (!hasIdat) errors.push('Missing IDAT chunk');
  if (!hasIend) errors.push('Missing IEND chunk');

  return {
    valid: errors.length === 0,
    width,
    height,
    bitDepth,
    colorType,
    compression,
    filter,
    interlace,
    hasIdat,
    hasIend,
    chunkTypes,
    errors,
  };
}

/**
 * Pre-validates a batch of PNG buffers against file count and total decompressed byte budgets
 * before inflating any IDAT stream.
 *
 * @param {Array<Uint8Array|ArrayBuffer|Buffer>} pngBuffers
 * @param {object} [options]
 */
export function preflightPngBatch(pngBuffers, options = {}) {
  const maxBatchFiles = options.maxBatchFiles ?? PNG_DEFAULT_LIMITS.maxBatchFiles;
  const maxDimension = options.maxDimension ?? PNG_DEFAULT_LIMITS.maxDimension;
  const maxBatchDecompressedBytes =
    options.maxBatchDecompressedBytes ?? PNG_DEFAULT_LIMITS.maxBatchDecompressedBytes;

  if (!Array.isArray(pngBuffers)) {
    throw new TypeError('preflightPngBatch expects an array of PNG buffers');
  }
  if (pngBuffers.length > maxBatchFiles) {
    throw new RangeError(`PNG file count (${pngBuffers.length}) exceeds limit (${maxBatchFiles})`);
  }

  let totalDecompressedBytes = 0n;
  const headers = [];
  for (let i = 0; i < pngBuffers.length; i += 1) {
    const hdr = decodePngHeader(pngBuffers[i]);
    if (!hdr.valid) {
      throw new Error(`Invalid PNG at index ${i}: ${hdr.errors.join('; ')}`);
    }
    if (hdr.width === 0 || hdr.height === 0 || hdr.width > maxDimension || hdr.height > maxDimension) {
      throw new RangeError(
        `PNG dimensions (${hdr.width}x${hdr.height}) at index ${i} out of bounds (max ${maxDimension})`
      );
    }
    const rawBytes = BigInt(hdr.height) * (1n + BigInt(hdr.width) * 4n);
    totalDecompressedBytes += rawBytes;
    if (totalDecompressedBytes > BigInt(maxBatchDecompressedBytes)) {
      throw new RangeError(
        `PNG batch decompressed size (${totalDecompressedBytes} bytes) exceeds budget (${maxBatchDecompressedBytes} bytes)`
      );
    }
    headers.push(hdr);
  }

  return {
    fileCount: pngBuffers.length,
    totalDecompressedBytes: Number(totalDecompressedBytes),
    headers,
  };
}

/**
 * Decodes an uncompressed-filter-0 RGBA8 PNG produced by `encodePngRgba` back to raw RGBA bytes,
 * enforcing dimension and decompression byte-budget limits before inflation.
 *
 * @param {Uint8Array|ArrayBuffer|Buffer} input
 * @param {object} [options]
 * @returns {{ width: number, height: number, rgba: Uint8Array }}
 */
export function decodePngRgba(input, options = {}) {
  const maxDimension = options.maxDimension ?? PNG_DEFAULT_LIMITS.maxDimension;
  const maxDecompressedBytes = options.maxDecompressedBytes ?? PNG_DEFAULT_LIMITS.maxDecompressedBytes;

  const bytes = input instanceof Uint8Array
    ? input
    : input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);

  const header = decodePngHeader(bytes);
  if (!header.valid) {
    throw new Error(`Invalid PNG: ${header.errors.join('; ')}`);
  }
  if (header.bitDepth !== 8 || header.colorType !== 6) {
    throw new Error(`Unsupported PNG format: bitDepth=${header.bitDepth}, colorType=${header.colorType}`);
  }
  if (
    header.width === 0 ||
    header.height === 0 ||
    header.width > maxDimension ||
    header.height > maxDimension
  ) {
    throw new RangeError(
      `PNG dimensions (${header.width}x${header.height}) exceed limit (${maxDimension})`
    );
  }

  const expectedRawBig = BigInt(header.height) * (1n + BigInt(header.width) * 4n);
  if (expectedRawBig > BigInt(maxDecompressedBytes)) {
    throw new RangeError(
      `PNG decompressed size (${expectedRawBig} bytes) exceeds limit (${maxDecompressedBytes} bytes)`
    );
  }
  const expectedRawLen = Number(expectedRawBig);

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const idatParts = [];
  let totalIdat = 0;
  let off = 8;
  while (off + 12 <= bytes.byteLength) {
    const len = view.getUint32(off, false);
    const type = String.fromCharCode(bytes[off + 4], bytes[off + 5], bytes[off + 6], bytes[off + 7]);
    if (type === 'IDAT') {
      idatParts.push(bytes.subarray(off + 8, off + 8 + len));
      totalIdat += len;
    } else if (type === 'IEND') {
      break;
    }
    off += 12 + len;
  }

  const combined = new Uint8Array(totalIdat);
  let pos = 0;
  for (const part of idatParts) {
    combined.set(part, pos);
    pos += part.byteLength;
  }

  const raw = inflateSync(combined, { maxOutputLength: expectedRawLen });
  if (raw.byteLength !== expectedRawLen) {
    throw new Error(
      `Decoded PNG scanline length (${raw.byteLength}) !== expected (${expectedRawLen})`
    );
  }

  const rowBytes = header.width * 4;
  const rgba = new Uint8Array(header.width * header.height * 4);
  for (let y = 0; y < header.height; y += 1) {
    const srcOff = y * (1 + rowBytes);
    const filterType = raw[srcOff];
    if (filterType !== 0) {
      throw new Error(`Unsupported PNG scanline filter type ${filterType} at row ${y}`);
    }
    rgba.set(raw.subarray(srcOff + 1, srcOff + 1 + rowBytes), y * rowBytes);
  }

  return { width: header.width, height: header.height, rgba };
}
