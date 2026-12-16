/**
 * @file src/dev/showcase/GalleryBackdropDiorama.js
 * Lightweight static pre-baked diorama loader + pure-Three.js gradient sky dome
 * for asset-viewer.html.
 *
 * ZERO runtime procedural world generation: fetches and decodes the pre-baked
 * binary diorama (`public/art/gallery-diorama.bin`) ONCE, assembling exactly
 * 2 indexed merged vertex-colored meshes (terrain + flora/rocks) plus a
 * pure-Three.js vertex-colored sky dome with matching distance fog and
 * automatic large-building horizontal clearance relocation (pushing or culling
 * only intruding props without scaling terrain or props).
 */

import * as THREE from 'three';
import { BufferOwnership } from '../../core/geometry/BufferOwnership.js';
import { ResourceScope } from '../../core/ResourceScope.js';

export const GALLERY_DIORAMA_MAGIC_V1 = 0x31524447; // 'GDR1'
export const GALLERY_DIORAMA_VERSION_V1 = 1;
export const GALLERY_DIORAMA_MAGIC = 0x32524447; // 'GDR2'
export const GALLERY_DIORAMA_VERSION = 2;
export const DEFAULT_CLEARING_FLOOR_Y = -0.025;

export const DIORAMA_PROTO_FLAGS = Object.freeze({
  IS_TERRAIN: 1,
  USE_U32: 2,
  IMPLICIT_QUADS: 4,
  PACKED_AXIS_NORMALS: 8,
  POS_UINT8_PLANAR: 16,
  POS_UINT16_PLANAR: 32,
  COLOR_PLANAR: 64,
});

const AXIS_NORMALS = Object.freeze([
  Object.freeze([1, 0, 0]),
  Object.freeze([-1, 0, 0]),
  Object.freeze([0, 1, 0]),
  Object.freeze([0, -1, 0]),
  Object.freeze([0, 0, 1]),
  Object.freeze([0, 0, -1]),
]);

const DEFAULT_CLEARANCE_MARGIN_M = 2.5;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_PROTOTYPES = 4096;
const MAX_PLACEMENTS = 65536;
const MAX_PUSH_NUDGE_STEPS = 16;

// Precomputed sRGB byte [0..255] -> linear float lookup table (IEC 61966-2-1)
const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const s = i / 255;
  SRGB_TO_LINEAR_LUT[i] = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function align4(n) {
  return (n + 3) & ~3;
}

const _dioramaBufferCache = new Map();

function yieldToMainThread() {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Resolve static asset URL safely for BOTH local Vite dev (`localhost:1420`)
 * and GitHub Pages subpaths (`/chronicles-of-the-cinder-crown/asset-viewer.html`).
 */
export function resolveGalleryDioramaAssetUrl(fileName = 'gallery-diorama.bin', baseHref = null) {
  const cleanName = String(fileName || 'gallery-diorama.bin').replace(/^\/+/, '');
  const relPath = `./art/${cleanName}`;
  if (typeof baseHref === 'string' && baseHref.length > 0) {
    try {
      return new URL(relPath, baseHref).href;
    } catch (_err) {
      return relPath;
    }
  }
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(relPath, window.location.href).href;
    } catch (_err) {
      return relPath;
    }
  }
  return relPath;
}

/**
 * Compute horizontal auto-clearance scaling when an exhibit exceeds the
 * 13m central radius so NO surrounding tree, rock, or hillside ever clips
 * into large landmark buildings (up to 24m+ span).
 */
export function computeDioramaAutoClearanceScale(horizontalRadiusM, clearingFloorY = DEFAULT_CLEARING_FLOOR_Y) {
  const r = Number(horizontalRadiusM) || 0;
  if (!Number.isFinite(r) || r <= 13.0) {
    return { scaleXZ: 1, scaleY: 1, offsetY: 0 };
  }
  const scaleXZ = Math.max(1, (r + 3.0) / 14.0);
  const scaleY = Math.min(1.28, 0.5 + 0.5 * scaleXZ);
  const offsetY = clearingFloorY * (1 - scaleY);
  return { scaleXZ, scaleY, offsetY };
}

function computeDerivedRadii(positions, minY, maxY) {
  let canopyRadiusM = 0;
  for (let i = 0; i < positions.length; i += 3) {
    const r = Math.hypot(positions[i], positions[i + 2]);
    if (r > canopyRadiusM) canopyRadiusM = r;
  }
  const heightM = Math.max(0, maxY - minY);
  const rootCutY = minY + Math.min(heightM, Math.max(0.35, heightM * 0.18));
  let rootRadiusM = 0;
  for (let i = 0; i < positions.length; i += 3) {
    if (positions[i + 1] <= rootCutY + 1e-6) {
      const r = Math.hypot(positions[i], positions[i + 2]);
      if (r > rootRadiusM) rootRadiusM = r;
    }
  }
  if (rootRadiusM === 0) rootRadiusM = canopyRadiusM * 0.25;
  return { rootRadiusM: Math.min(rootRadiusM, canopyRadiusM), canopyRadiusM, contactY: minY };
}

function estimateGeometryGpuBytes(geo) {
  if (!geo || !geo.attributes) return 0;
  const seen = new Set();
  let total = 0;
  const keys = Object.keys(geo.attributes);
  for (let i = 0; i < keys.length; i += 1) {
    const arr = geo.attributes[keys[i]]?.array;
    if (arr && ArrayBuffer.isView(arr) && arr.buffer && !seen.has(arr.buffer)) {
      seen.add(arr.buffer);
      total += arr.byteLength;
    }
  }
  const idxArr = geo.index?.array;
  if (idxArr && ArrayBuffer.isView(idxArr) && idxArr.buffer && !seen.has(idxArr.buffer)) {
    seen.add(idxArr.buffer);
    total += idxArr.byteLength;
  }
  return total;
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Decode a pre-baked GDR1 (v1 legacy) or GDR2 (v2 compact) binary diorama buffer
 * into typed prototype arrays and deterministic placement records. Pure function.
 */
export function decodeGalleryDioramaBinary(arrayBuffer) {
  if (!(arrayBuffer instanceof ArrayBuffer) && !ArrayBuffer.isView(arrayBuffer)) {
    throw new TypeError('Expected ArrayBuffer or TypedArray for gallery diorama binary');
  }
  const bytes = ArrayBuffer.isView(arrayBuffer)
    ? new Uint8Array(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength)
    : new Uint8Array(arrayBuffer);

  if (bytes.byteLength < 32) {
    throw new RangeError('Gallery diorama binary truncated before header');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  const version = view.getUint32(4, true);

  const isV1 = magic === GALLERY_DIORAMA_MAGIC_V1 && version === GALLERY_DIORAMA_VERSION_V1;
  const isV2 = magic === GALLERY_DIORAMA_MAGIC && version === GALLERY_DIORAMA_VERSION;
  if (!isV1 && !isV2) {
    if (magic === GALLERY_DIORAMA_MAGIC_V1 || magic === GALLERY_DIORAMA_MAGIC) {
      throw new Error(`Unsupported gallery diorama version: ${version}`);
    }
    throw new Error(`Invalid gallery diorama magic: 0x${magic.toString(16)}`);
  }

  const headerSize = isV2 ? 40 : 32;
  if (bytes.byteLength < headerSize) {
    throw new RangeError('Gallery diorama binary truncated before header');
  }

  const prototypeCount = view.getUint32(8, true);
  const placementCount = view.getUint32(12, true);
  const clearingFlatRadiusM = view.getFloat32(16, true);
  const obstacleClearRadiusM = view.getFloat32(20, true);
  const clearingFloorY = view.getFloat32(24, true);
  const outerRadiusM = view.getFloat32(28, true);
  const terraceStepM = isV2 ? view.getFloat32(32, true) : 0;
  const headerFlags = isV2 ? view.getUint32(36, true) : 0;

  if (
    !Number.isFinite(clearingFlatRadiusM) || clearingFlatRadiusM < 0 ||
    !Number.isFinite(obstacleClearRadiusM) || obstacleClearRadiusM < 0 ||
    !Number.isFinite(clearingFloorY) ||
    !Number.isFinite(outerRadiusM) || outerRadiusM <= 0 ||
    !Number.isFinite(terraceStepM) || terraceStepM < 0
  ) {
    throw new RangeError('Invalid non-finite gallery diorama header field');
  }

  const protoHeaderSize = isV2 ? 52 : 40;
  if (prototypeCount > MAX_PROTOTYPES || prototypeCount * protoHeaderSize > bytes.byteLength - headerSize) {
    throw new RangeError(`Invalid prototype count: ${prototypeCount}`);
  }
  if (placementCount > MAX_PLACEMENTS || placementCount * 28 > bytes.byteLength - headerSize) {
    throw new RangeError(`Invalid placement count: ${placementCount}`);
  }

  let offset = headerSize;
  const prototypes = [];
  const F = DIORAMA_PROTO_FLAGS;

  for (let p = 0; p < prototypeCount; p += 1) {
    if (offset + protoHeaderSize > bytes.byteLength) {
      throw new RangeError(`Truncated prototype header at index ${p}`);
    }
    const vertexCount = view.getUint32(offset + 0, true);
    const indexCount = view.getUint32(offset + 4, true);
    const flags = view.getUint32(offset + 8, true);
    const kind = view.getUint32(offset + 12, true);
    const minX = view.getFloat32(offset + 16, true);
    const minY = view.getFloat32(offset + 20, true);
    const minZ = view.getFloat32(offset + 24, true);
    const maxX = view.getFloat32(offset + 28, true);
    const maxY = view.getFloat32(offset + 32, true);
    const maxZ = view.getFloat32(offset + 36, true);
    const storedRootR = isV2 ? view.getFloat32(offset + 40, true) : NaN;
    const storedCanopyR = isV2 ? view.getFloat32(offset + 44, true) : NaN;
    const storedContactY = isV2 ? view.getFloat32(offset + 48, true) : NaN;
    offset += protoHeaderSize;

    if (
      !Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(minZ) ||
      !Number.isFinite(maxX) || !Number.isFinite(maxY) || !Number.isFinite(maxZ) ||
      minX > maxX || minY > maxY || minZ > maxZ
    ) {
      throw new RangeError(`Invalid prototype bounds at index ${p}`);
    }

    const isTerrain = (flags & F.IS_TERRAIN) !== 0;
    const useU32 = (flags & F.USE_U32) !== 0;
    const implicitQuads = isV2 && (flags & F.IMPLICIT_QUADS) !== 0;
    const packedAxisNormals = isV2 && (flags & F.PACKED_AXIS_NORMALS) !== 0;
    const posU8Planar = isV2 && (flags & F.POS_UINT8_PLANAR) !== 0;
    const posU16Planar = isV2 && !posU8Planar && (flags & F.POS_UINT16_PLANAR) !== 0;
    const colorPlanar = isV2 && (flags & F.COLOR_PLANAR) !== 0;

    if (implicitQuads && (vertexCount % 4 !== 0 || indexCount !== (vertexCount / 4) * 6)) {
      throw new RangeError(`Invalid implicit quad counts at prototype ${p}`);
    }

    let stepsX = 255;
    let stepsY = 255;
    let stepsZ = 255;
    if (posU8Planar) {
      if (offset + 4 > bytes.byteLength) {
        throw new RangeError(`Truncated position grid steps at prototype ${p}`);
      }
      stepsX = bytes[offset + 0];
      stepsY = bytes[offset + 1];
      stepsZ = bytes[offset + 2];
      offset += 4;
      if (stepsX < 1 || stepsY < 1 || stepsZ < 1) {
        throw new RangeError(`Invalid position grid steps at prototype ${p}`);
      }
    }

    const remaining = bytes.byteLength - offset;
    const posRawLen = posU8Planar ? vertexCount * 3 : vertexCount * 6;
    const normCount = packedAxisNormals ? (implicitQuads ? vertexCount / 4 : vertexCount) : vertexCount * 3;
    const colRawLen = vertexCount * 3;
    const idxRawLen = implicitQuads ? 0 : indexCount * (useU32 ? 4 : 2);
    if (posRawLen > remaining || normCount > remaining || colRawLen > remaining || idxRawLen > remaining) {
      throw new RangeError(`Truncated prototype payload at index ${p}`);
    }
    const posByteLen = align4(posRawLen);
    const normByteLen = align4(normCount);
    const colByteLen = align4(colRawLen);
    const idxByteLen = align4(idxRawLen);
    if (posByteLen + normByteLen + colByteLen + idxByteLen > remaining) {
      throw new RangeError(`Truncated prototype payload at index ${p}`);
    }

    const spanX = maxX - minX;
    const spanY = maxY - minY;
    const spanZ = maxZ - minZ;

    const positions = new Float32Array(vertexCount * 3);
    if (posU8Planar) {
      const yBase = offset + vertexCount;
      const zBase = offset + vertexCount * 2;
      const invX = spanX / stepsX;
      const invY = spanY / stepsY;
      const invZ = spanZ / stepsZ;
      for (let i = 0; i < vertexCount; i += 1) {
        const o = i * 3;
        positions[o] = minX + bytes[offset + i] * invX;
        positions[o + 1] = minY + bytes[yBase + i] * invY;
        positions[o + 2] = minZ + bytes[zBase + i] * invZ;
      }
    } else if (posU16Planar) {
      const xLo = offset;
      const xHi = offset + vertexCount;
      const yLo = offset + vertexCount * 2;
      const yHi = offset + vertexCount * 3;
      const zLo = offset + vertexCount * 4;
      const zHi = offset + vertexCount * 5;
      const invX = spanX / 65535;
      const invY = spanY / 65535;
      const invZ = spanZ / 65535;
      for (let i = 0; i < vertexCount; i += 1) {
        const o = i * 3;
        positions[o] = minX + (bytes[xLo + i] | (bytes[xHi + i] << 8)) * invX;
        positions[o + 1] = minY + (bytes[yLo + i] | (bytes[yHi + i] << 8)) * invY;
        positions[o + 2] = minZ + (bytes[zLo + i] | (bytes[zHi + i] << 8)) * invZ;
      }
    } else {
      for (let i = 0; i < vertexCount; i += 1) {
        const o = i * 3;
        const bo = offset + o * 2;
        positions[o] = minX + (view.getUint16(bo, true) / 65535) * spanX;
        positions[o + 1] = minY + (view.getUint16(bo + 2, true) / 65535) * spanY;
        positions[o + 2] = minZ + (view.getUint16(bo + 4, true) / 65535) * spanZ;
      }
    }
    offset += posByteLen;

    const normals = new Float32Array(vertexCount * 3);
    if (packedAxisNormals) {
      if (implicitQuads) {
        const qCount = vertexCount / 4;
        for (let q = 0; q < qCount; q += 1) {
          const code = bytes[offset + q];
          if (code > 5) throw new RangeError(`Invalid packed axis normal ${code} at prototype ${p}`);
          const axis = AXIS_NORMALS[code];
          const base = q * 12;
          for (let c = 0; c < 4; c += 1) {
            normals[base + c * 3] = axis[0];
            normals[base + c * 3 + 1] = axis[1];
            normals[base + c * 3 + 2] = axis[2];
          }
        }
      } else {
        for (let i = 0; i < vertexCount; i += 1) {
          const code = bytes[offset + i];
          if (code > 5) throw new RangeError(`Invalid packed axis normal ${code} at prototype ${p}`);
          const axis = AXIS_NORMALS[code];
          const o = i * 3;
          normals[o] = axis[0];
          normals[o + 1] = axis[1];
          normals[o + 2] = axis[2];
        }
      }
    } else {
      for (let i = 0; i < vertexCount * 3; i += 1) {
        normals[i] = view.getInt8(offset + i) / 127;
      }
    }
    offset += normByteLen;

    const colorsLinear = new Float32Array(vertexCount * 3);
    if (colorPlanar) {
      const gBase = offset + vertexCount;
      const bBase = offset + vertexCount * 2;
      for (let i = 0; i < vertexCount; i += 1) {
        const o = i * 3;
        colorsLinear[o] = SRGB_TO_LINEAR_LUT[bytes[offset + i]];
        colorsLinear[o + 1] = SRGB_TO_LINEAR_LUT[bytes[gBase + i]];
        colorsLinear[o + 2] = SRGB_TO_LINEAR_LUT[bytes[bBase + i]];
      }
    } else {
      for (let i = 0; i < vertexCount * 3; i += 1) {
        colorsLinear[i] = SRGB_TO_LINEAR_LUT[bytes[offset + i]];
      }
    }
    offset += colByteLen;

    const indices = useU32 || vertexCount > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount);
    if (implicitQuads) {
      const qCount = vertexCount / 4;
      for (let q = 0; q < qCount; q += 1) {
        const v0 = q * 4;
        const i0 = q * 6;
        indices[i0] = v0;
        indices[i0 + 1] = v0 + 1;
        indices[i0 + 2] = v0 + 2;
        indices[i0 + 3] = v0;
        indices[i0 + 4] = v0 + 2;
        indices[i0 + 5] = v0 + 3;
      }
    } else if (useU32) {
      for (let i = 0; i < indexCount; i += 1) {
        const idx = view.getUint32(offset + i * 4, true);
        if (idx >= vertexCount) throw new RangeError(`Index out of bounds at prototype ${p}`);
        indices[i] = idx;
      }
    } else {
      for (let i = 0; i < indexCount; i += 1) {
        const idx = view.getUint16(offset + i * 2, true);
        if (idx >= vertexCount) throw new RangeError(`Index out of bounds at prototype ${p}`);
        indices[i] = idx;
      }
    }
    offset += idxByteLen;

    const derived = isTerrain ? { rootRadiusM: 0, canopyRadiusM: 0, contactY: minY } : computeDerivedRadii(positions, minY, maxY);
    const rootRadiusM = Number.isFinite(storedRootR) && storedRootR >= 0 ? storedRootR : derived.rootRadiusM;
    const canopyRadiusM = Number.isFinite(storedCanopyR) && storedCanopyR >= 0 ? Math.max(storedCanopyR, derived.canopyRadiusM) : derived.canopyRadiusM;
    const contactY = Number.isFinite(storedContactY) ? storedContactY : derived.contactY;

    prototypes.push({
      vertexCount,
      indexCount,
      isTerrain,
      kind,
      flags,
      bboxMin: [minX, minY, minZ],
      bboxMax: [maxX, maxY, maxZ],
      rootRadiusM,
      canopyRadiusM,
      contactY,
      positions,
      normals,
      colorsLinear,
      indices,
    });
  }

  const placements = [];
  for (let i = 0; i < placementCount; i += 1) {
    if (offset + 28 > bytes.byteLength) {
      throw new RangeError(`Truncated placement table at index ${i}`);
    }
    const protoIdx = view.getUint32(offset + 0, true);
    const x = view.getFloat32(offset + 4, true);
    const y = view.getFloat32(offset + 8, true);
    const z = view.getFloat32(offset + 12, true);
    const rotY = view.getFloat32(offset + 16, true);
    const scale = view.getFloat32(offset + 20, true);
    const tintR = SRGB_TO_LINEAR_LUT[bytes[offset + 24]];
    const tintG = SRGB_TO_LINEAR_LUT[bytes[offset + 25]];
    const tintB = SRGB_TO_LINEAR_LUT[bytes[offset + 26]];
    const rawFlags = bytes[offset + 27];
    offset += 28;

    if (protoIdx >= prototypeCount) {
      throw new RangeError(`Placement ${i} references invalid prototype index ${protoIdx}`);
    }
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(rotY) || !Number.isFinite(scale) || scale <= 0) {
      throw new RangeError(`Placement ${i} contains invalid transform`);
    }

    const proto = prototypes[protoIdx];
    const flags = isV2 ? rawFlags : ((proto.kind === 4 ? 1 : 0) | (proto.kind === 1 ? 2 : 0));
    placements.push({ protoIdx, x, y, z, rotY, scale, tint: [tintR, tintG, tintB], flags });
  }

  return {
    header: {
      magic,
      version,
      prototypeCount,
      placementCount,
      clearingFlatRadiusM,
      obstacleClearRadiusM,
      clearingFloorY,
      outerRadiusM,
      terraceStepM,
      headerFlags,
    },
    prototypes,
    placements,
  };
}

function createTerrainHeightSampler(terrainProto, header) {
  const positions = terrainProto.positions;
  const indices = terrainProto.indices;
  const minX = terrainProto.bboxMin[0];
  const minZ = terrainProto.bboxMin[2];
  const maxX = terrainProto.bboxMax[0];
  const maxZ = terrainProto.bboxMax[2];
  const spanX = Math.max(1e-3, maxX - minX);
  const spanZ = Math.max(1e-3, maxZ - minZ);
  const gridRes = 48;
  const cellX = spanX / gridRes;
  const cellZ = spanZ / gridRes;
  const buckets = new Array(gridRes * gridRes);

  const upTris = [];
  for (let i = 0; i + 2 < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;
    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];
    const ux = bx - ax, uz = bz - az;
    const vx = cx - ax, vz = cz - az;
    const area2 = Math.abs(ux * vz - uz * vx);
    if (area2 < 1e-6) continue;
    // Skip near-vertical riser walls by checking 3D face normal Y component.
    const uy = by - ay, vy = cy - ay;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const nLen = Math.hypot(nx, ny, nz);
    if (nLen < 1e-6 || Math.abs(ny) / nLen < 0.25) continue;

    const triIdx = upTris.length;
    upTris.push([ax, ay, az, bx, by, bz, cx, cy, cz]);
    const tMinX = Math.min(ax, bx, cx);
    const tMaxX = Math.max(ax, bx, cx);
    const tMinZ = Math.min(az, bz, cz);
    const tMaxZ = Math.max(az, bz, cz);
    const x0 = clamp(Math.floor((tMinX - minX) / cellX), 0, gridRes - 1);
    const x1 = clamp(Math.floor((tMaxX - minX) / cellX), 0, gridRes - 1);
    const z0 = clamp(Math.floor((tMinZ - minZ) / cellZ), 0, gridRes - 1);
    const z1 = clamp(Math.floor((tMaxZ - minZ) / cellZ), 0, gridRes - 1);
    for (let gz = z0; gz <= z1; gz += 1) {
      const row = gz * gridRes;
      for (let gx = x0; gx <= x1; gx += 1) {
        let list = buckets[row + gx];
        if (!list) {
          list = [];
          buckets[row + gx] = list;
        }
        list.push(triIdx);
      }
    }
  }

  function samplePoint(x, z) {
    if (Math.hypot(x, z) <= header.clearingFlatRadiusM + 1e-3) {
      return header.clearingFloorY;
    }
    if (x < minX - 1e-3 || x > maxX + 1e-3 || z < minZ - 1e-3 || z > maxZ + 1e-3) {
      return null;
    }
    const gx = clamp(Math.floor((x - minX) / cellX), 0, gridRes - 1);
    const gz = clamp(Math.floor((z - minZ) / cellZ), 0, gridRes - 1);
    let bestY = -Infinity;

    const list = buckets[gz * gridRes + gx];
    if (list) {
      for (let i = 0; i < list.length; i += 1) {
        const t = upTris[list[i]];
        const ax = t[0], az = t[2], bx = t[3], bz = t[5], cx = t[6], cz = t[8];
        const v0x = cx - ax, v0z = cz - az;
        const v1x = bx - ax, v1z = bz - az;
        const v2x = x - ax, v2z = z - az;
        const dot00 = v0x * v0x + v0z * v0z;
        const dot01 = v0x * v1x + v0z * v1z;
        const dot02 = v0x * v2x + v0z * v2z;
        const dot11 = v1x * v1x + v1z * v1z;
        const dot12 = v1x * v2x + v1z * v2z;
        const denom = dot00 * dot11 - dot01 * dot01;
        if (Math.abs(denom) < 1e-10) continue;
        const inv = 1 / denom;
        const u = (dot11 * dot02 - dot01 * dot12) * inv;
        const v = (dot00 * dot12 - dot01 * dot02) * inv;
        if (u >= -1e-4 && v >= -1e-4 && u + v <= 1 + 1e-4) {
          const y = t[1] + u * (t[7] - t[1]) + v * (t[4] - t[1]);
          if (y > bestY) bestY = y;
        }
      }
    }

    if (bestY > -Infinity) return bestY;

    // Boundary epsilon fallback across immediate neighbor buckets within 1.25m.
    let nearestDistSq = 1.25 * 1.25;
    let nearestY = null;
    for (let dz = -1; dz <= 1; dz += 1) {
      const nz = gz + dz;
      if (nz < 0 || nz >= gridRes) continue;
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = gx + dx;
        if (nx < 0 || nx >= gridRes) continue;
        const list = buckets[nz * gridRes + nx];
        if (!list) continue;
        for (let i = 0; i < list.length; i += 1) {
          const t = upTris[list[i]];
          const mx = (t[0] + t[3] + t[6]) / 3;
          const mz = (t[2] + t[5] + t[8]) / 3;
          const dSq = (x - mx) * (x - mx) + (z - mz) * (z - mz);
          if (dSq < nearestDistSq) {
            nearestDistSq = dSq;
            nearestY = (t[1] + t[4] + t[7]) / 3;
          }
        }
      }
    }
    return nearestY;
  }

  return function sampleRootGroundY(x, z, rootRadiusM = 0) {
    const center = samplePoint(x, z);
    if (center === null) return null;
    if (!(rootRadiusM > 0.05)) return center;
    const ringR = rootRadiusM * 0.8;
    let minY = center;
    for (let i = 0; i < 4; i += 1) {
      const ang = i * (Math.PI * 0.5);
      const sy = samplePoint(x + Math.cos(ang) * ringR, z + Math.sin(ang) * ringR);
      if (sy !== null && sy < minY) minY = sy;
    }
    return minY;
  };
}

function parseClearanceSpec(sizeOrSpec, header, options) {
  let marginM = Number.isFinite(options?.marginM) ? options.marginM : DEFAULT_CLEARANCE_MARGIN_M;
  let maxPushOverride = options?.maxPushRadiusM;

  if (sizeOrSpec === null || sizeOrSpec === undefined) {
    return { ok: true, exhibitRadiusM: 0, halfX: 0, halfY: 0, halfZ: 0, marginM, maxPushOverride };
  }

  const isVec3Like = Boolean(sizeOrSpec && typeof sizeOrSpec === 'object' && sizeOrSpec.isVector3 === true);
  if (!isVec3Like && !isPlainObject(sizeOrSpec)) {
    return { ok: false, reason: 'invalid_clearance_spec' };
  }

  if (isPlainObject(sizeOrSpec)) {
    const keys = Object.getOwnPropertyNames(sizeOrSpec);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_key' };
      const desc = Object.getOwnPropertyDescriptor(sizeOrSpec, k);
      if (!desc || desc.get || desc.set) return { ok: false, reason: 'invalid_accessor' };
    }
    if (sizeOrSpec.marginM !== undefined) {
      if (typeof sizeOrSpec.marginM !== 'number' || !Number.isFinite(sizeOrSpec.marginM) || sizeOrSpec.marginM < 0) {
        return { ok: false, reason: 'invalid_margin' };
      }
      marginM = sizeOrSpec.marginM;
    }
    if (sizeOrSpec.maxPushRadiusM !== undefined) {
      if (typeof sizeOrSpec.maxPushRadiusM !== 'number' || !Number.isFinite(sizeOrSpec.maxPushRadiusM) || sizeOrSpec.maxPushRadiusM <= 0) {
        return { ok: false, reason: 'invalid_max_push_radius' };
      }
      maxPushOverride = sizeOrSpec.maxPushRadiusM;
    }
    if (sizeOrSpec.radiusM !== undefined) {
      if (typeof sizeOrSpec.radiusM !== 'number' || !Number.isFinite(sizeOrSpec.radiusM) || sizeOrSpec.radiusM < 0) {
        return { ok: false, reason: 'invalid_radius' };
      }
      const r = sizeOrSpec.radiusM;
      return { ok: true, exhibitRadiusM: r, halfX: r, halfY: Number(sizeOrSpec.y || 0) * 0.5, halfZ: r, marginM, maxPushOverride };
    }
    if (sizeOrSpec.min !== undefined || sizeOrSpec.max !== undefined) {
      const mn = sizeOrSpec.min;
      const mx = sizeOrSpec.max;
      if (
        !isPlainObject(mn) || !isPlainObject(mx) ||
        !Number.isFinite(mn.x) || !Number.isFinite(mn.z) ||
        !Number.isFinite(mx.x) || !Number.isFinite(mx.z) ||
        mn.x > mx.x || mn.z > mx.z
      ) {
        return { ok: false, reason: 'invalid_bounds' };
      }
      const halfX = Math.max(Math.abs(mn.x), Math.abs(mx.x));
      const halfZ = Math.max(Math.abs(mn.z), Math.abs(mx.z));
      const halfY = Number.isFinite(mn.y) && Number.isFinite(mx.y) ? Math.max(0, (mx.y - mn.y) * 0.5) : 0;
      return { ok: true, exhibitRadiusM: Math.hypot(halfX, halfZ), halfX, halfY, halfZ, marginM, maxPushOverride };
    }
  }

  const sx = sizeOrSpec.x === undefined ? 0 : sizeOrSpec.x;
  const sy = sizeOrSpec.y === undefined ? 0 : sizeOrSpec.y;
  const sz = sizeOrSpec.z === undefined ? 0 : sizeOrSpec.z;
  if (
    typeof sx !== 'number' || !Number.isFinite(sx) || sx < 0 ||
    typeof sy !== 'number' || !Number.isFinite(sy) || sy < 0 ||
    typeof sz !== 'number' || !Number.isFinite(sz) || sz < 0
  ) {
    return { ok: false, reason: 'invalid_size' };
  }
  const halfX = sx * 0.5;
  const halfY = sy * 0.5;
  const halfZ = sz * 0.5;
  return { ok: true, exhibitRadiusM: Math.hypot(halfX, halfZ), halfX, halfY, halfZ, marginM, maxPushOverride };
}

/**
 * Pure non-drifting exhibit clearance solver. Always derives results from the
 * immutable `decoded.placements` array: only intruding props are pushed radially
 * outward along the terrain surface or culled when past `maxPushRadiusM`.
 * Terrain and prop scales are never modified.
 */
export function resolveExhibitClearancePlacements(decoded, sizeOrSpec, options = {}) {
  if (!decoded || !decoded.header || !Array.isArray(decoded.prototypes) || !Array.isArray(decoded.placements)) {
    return Object.freeze({ ok: false, reason: 'invalid_decoded_diorama' });
  }
  const { header, prototypes, placements: basePlacements } = decoded;
  const parsed = parseClearanceSpec(sizeOrSpec, header, options);
  if (!parsed.ok) {
    return Object.freeze({ ok: false, reason: parsed.reason });
  }

  const baseClearRadiusM = header.obstacleClearRadiusM;
  const exhibitRadiusM = parsed.exhibitRadiusM;
  const requiredClearRadiusM =
    exhibitRadiusM > 0 ? Math.max(baseClearRadiusM, exhibitRadiusM + parsed.marginM) : baseClearRadiusM;
  const defaultMaxPush = Math.max(baseClearRadiusM, header.outerRadiusM - Math.min(2.0, header.outerRadiusM * 0.05));
  const maxPushRadiusM =
    Number.isFinite(parsed.maxPushOverride) ? Math.min(parsed.maxPushOverride, header.outerRadiusM) : defaultMaxPush;

  let sampler = typeof options?.sampleGroundY === 'function' ? options.sampleGroundY : null;
  const getSampler = () => {
    if (!sampler && prototypes[0]) {
      sampler = createTerrainHeightSampler(prototypes[0], header);
    }
    return sampler;
  };

  const active = [];
  const intruding = [];
  const solids = [];
  const culledIndices = [];

  for (let i = 0; i < basePlacements.length; i += 1) {
    const pl = basePlacements[i];
    const proto = prototypes[pl.protoIdx];
    if (!proto) continue;
    const footprintRadiusM = (proto.canopyRadiusM || 0) * pl.scale;
    const rootRadiusM = (proto.rootRadiusM || 0) * pl.scale;
    const flags = pl.flags || 0;
    const allowOverlap = (flags & 1) !== 0;
    const baseR = Math.hypot(pl.x, pl.z);

    if (baseR - footprintRadiusM >= requiredClearRadiusM - 1e-6) {
      active.push({
        index: i,
        protoIdx: pl.protoIdx,
        x: pl.x,
        y: pl.y,
        z: pl.z,
        rotY: pl.rotY,
        scale: pl.scale,
        tint: pl.tint,
        flags,
        baseX: pl.x,
        baseY: pl.y,
        baseZ: pl.z,
        pushedByM: 0,
        status: 'preserved',
      });
      if (!allowOverlap) {
        solids.push({ x: pl.x, z: pl.z, rootRadiusM, kind: proto.kind });
      }
    } else {
      intruding.push({
        index: i,
        pl,
        proto,
        footprintRadiusM,
        rootRadiusM,
        flags,
        allowOverlap,
        baseR,
      });
    }
  }

  const preservedCount = active.length;
  let pushedCount = 0;

  if (intruding.length > 0) {
    intruding.sort((a, b) => (a.baseR !== b.baseR ? a.baseR - b.baseR : a.index - b.index));
    const groundFn = getSampler();

    for (let i = 0; i < intruding.length; i += 1) {
      const item = intruding[i];
      const { pl, proto, footprintRadiusM, rootRadiusM, flags, allowOverlap, baseR } = item;
      const isFixed = (flags & 4) !== 0;
      if (isFixed) {
        culledIndices.push(item.index);
        continue;
      }

      const ux = baseR > 1e-6 ? pl.x / baseR : Math.sin(pl.rotY);
      const uz = baseR > 1e-6 ? pl.z / baseR : Math.cos(pl.rotY);
      let newR = requiredClearRadiusM + footprintRadiusM + 0.005;

      if (!allowOverlap) {
        for (let step = 0; step < MAX_PUSH_NUDGE_STEPS; step += 1) {
          const cx = ux * newR;
          const cz = uz * newR;
          let bumped = false;
          for (let s = 0; s < solids.length; s += 1) {
            const other = solids[s];
            const minSep = rootRadiusM + other.rootRadiusM + 0.5;
            const dist = Math.hypot(cx - other.x, cz - other.z);
            if (dist < minSep) {
              newR += Math.max(0.5, minSep - dist + 0.1);
              bumped = true;
              break;
            }
          }
          if (!bumped || newR + footprintRadiusM > maxPushRadiusM) break;
        }
      }

      if (newR + footprintRadiusM > maxPushRadiusM) {
        culledIndices.push(item.index);
        continue;
      }

      const newX = ux * newR;
      const newZ = uz * newR;
      let newY = pl.y;
      if (groundFn) {
        const newGroundY = groundFn(newX, newZ, rootRadiusM);
        if (newGroundY === null || !Number.isFinite(newGroundY)) {
          culledIndices.push(item.index);
          continue;
        }
        const baseGroundY = groundFn(pl.x, pl.z, rootRadiusM);
        const refGroundY = baseGroundY !== null && Number.isFinite(baseGroundY) ? baseGroundY : header.clearingFloorY;
        newY = pl.y + (newGroundY - refGroundY);
      }

      active.push({
        index: item.index,
        protoIdx: pl.protoIdx,
        x: newX,
        y: newY,
        z: newZ,
        rotY: pl.rotY,
        scale: pl.scale,
        tint: pl.tint,
        flags,
        baseX: pl.x,
        baseY: pl.y,
        baseZ: pl.z,
        pushedByM: newR - baseR,
        status: 'pushed',
      });
      if (!allowOverlap) {
        solids.push({ x: newX, z: newZ, rootRadiusM, kind: proto.kind });
      }
      pushedCount += 1;
    }
  }

  active.sort((a, b) => a.index - b.index);
  culledIndices.sort((a, b) => a - b);

  return {
    ok: true,
    scaleXZ: 1,
    scaleY: 1,
    offsetY: 0,
    exhibitRadiusM,
    requiredClearRadiusM,
    maxPushRadiusM,
    halfExtents: { x: parsed.halfX, y: parsed.halfY, z: parsed.halfZ },
    pushedCount,
    culledCount: culledIndices.length,
    preservedCount,
    activeCount: active.length,
    placements: active,
    culledIndices,
  };
}

function createBufferGeometryFromRow(row) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(row.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(row.normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(row.colors, 3));
  geo.setIndex(new THREE.BufferAttribute(row.indices, 1));
  if (row.positions.length > 0) {
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  }
  return geo;
}

function writeMergedPropsIntoBuffers(prototypes, placements, mergedPos, mergedNorm, mergedCol, mergedIdx, writeStatic) {
  let vCursor = 0;
  let iCursor = 0;

  for (let pIdx = 0; pIdx < placements.length; pIdx += 1) {
    const pl = placements[pIdx];
    const proto = prototypes[pl.protoIdx];
    if (!proto) continue;

    const cosY = Math.cos(pl.rotY);
    const sinY = Math.sin(pl.rotY);
    const s = pl.scale;
    const px = pl.x;
    const py = pl.y;
    const pz = pl.z;
    const tR = pl.tint[0];
    const tG = pl.tint[1];
    const tB = pl.tint[2];

    const srcPos = proto.positions;
    const srcNorm = proto.normals;
    const srcCol = proto.colorsLinear;
    const vCount = proto.vertexCount;

    for (let v = 0; v < vCount; v += 1) {
      const so = v * 3;
      const dst = (vCursor + v) * 3;
      const lx = srcPos[so] * s;
      const ly = srcPos[so + 1] * s;
      const lz = srcPos[so + 2] * s;

      mergedPos[dst] = px + lx * cosY + lz * sinY;
      mergedPos[dst + 1] = py + ly;
      mergedPos[dst + 2] = pz - lx * sinY + lz * cosY;

      if (writeStatic) {
        const nx = srcNorm[so];
        const ny = srcNorm[so + 1];
        const nz = srcNorm[so + 2];
        mergedNorm[dst] = nx * cosY + nz * sinY;
        mergedNorm[dst + 1] = ny;
        mergedNorm[dst + 2] = -nx * sinY + nz * cosY;

        mergedCol[dst] = srcCol[so] * tR;
        mergedCol[dst + 1] = srcCol[so + 1] * tG;
        mergedCol[dst + 2] = srcCol[so + 2] * tB;
      }
    }

    if (writeStatic) {
      const srcIdx = proto.indices;
      const iCount = proto.indexCount;
      for (let k = 0; k < iCount; k += 1) {
        mergedIdx[iCursor + k] = vCursor + srcIdx[k];
      }
    }

    vCursor += vCount;
    iCursor += proto.indexCount;
  }
}

/**
 * Assemble the decoded static diorama into at most 2 indexed Three.js draw calls:
 *   1. Terrain + central sunlit clearing mesh (shadow receiver)
 *   2. Merged trees, shrubs, mossy boulders, and meadow flora mesh
 */
export function buildDioramaMeshesFromDecoded(decoded, options = {}) {
  const { header, prototypes, placements } = decoded;
  const terrainProto = prototypes[0];
  if (!terrainProto) {
    throw new Error('Decoded gallery diorama contains no terrain prototype');
  }

  const externalScope = options?.scope && typeof options.scope.retain === 'function' ? options.scope : null;
  const scope = externalScope || new ResourceScope('gallery_diorama');
  const bufferOwner = new BufferOwnership({ scope, createGeometry: createBufferGeometryFromRow });

  const group = new THREE.Group();
  group.name = 'gallery_baked_natural_diorama';

  // Draw Call 1: Sunlit clearing & stepped micro-voxel countryside terrain
  const terrainHandle = bufferOwner.acquire('terrain', {
    positions: terrainProto.positions,
    normals: terrainProto.normals,
    colors: terrainProto.colorsLinear,
    indices: terrainProto.indices,
  });

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    flatShading: false,
  });
  const terrainMatHandle = scope.retain(terrainMat, { kind: 'material' });

  const terrainMesh = new THREE.Mesh(terrainHandle.geometry, terrainMat);
  terrainMesh.name = 'diorama_terrain';
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  group.add(terrainMesh);

  let currentPlacements = placements.map((pl, index) => ({
    index,
    protoIdx: pl.protoIdx,
    x: pl.x,
    y: pl.y,
    z: pl.z,
    rotY: pl.rotY,
    scale: pl.scale,
    tint: pl.tint,
    flags: pl.flags || 0,
    baseX: pl.x,
    baseY: pl.y,
    baseZ: pl.z,
    pushedByM: 0,
    status: 'preserved',
  }));

  function buildPropsRow(activePlacements) {
    let totalVerts = 0;
    let totalIndices = 0;
    for (let i = 0; i < activePlacements.length; i += 1) {
      const proto = prototypes[activePlacements[i].protoIdx];
      if (!proto) continue;
      totalVerts += proto.vertexCount;
      totalIndices += proto.indexCount;
    }
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const colors = new Float32Array(totalVerts * 3);
    const indices = totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);
    if (totalVerts > 0 && totalIndices > 0) {
      writeMergedPropsIntoBuffers(prototypes, activePlacements, positions, normals, colors, indices, true);
    }
    return { positions, normals, colors, indices, totalVerts, totalIndices };
  }

  let propsGen = 0;
  let propsHandle = null;
  let propsMatHandle = null;
  let propsMesh = null;
  let currentPropsVerts = 0;
  let currentPropsIndices = 0;
  let currentSubsetSig = currentPlacements.map((p) => p.index).join(',');
  let cachedTerrainSampler = null;
  let disposed = false;

  const initialRow = buildPropsRow(currentPlacements);
  if (initialRow.totalVerts > 0 && initialRow.totalIndices > 0) {
    propsHandle = bufferOwner.acquire(`props:${propsGen}`, initialRow);
    const propsMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.02,
      flatShading: false,
      side: THREE.DoubleSide,
    });
    propsMatHandle = scope.retain(propsMat, { kind: 'material' });

    propsMesh = new THREE.Mesh(propsHandle.geometry, propsMat);
    propsMesh.name = 'diorama_flora_and_rocks';
    propsMesh.castShadow = true;
    propsMesh.receiveShadow = true;
    group.add(propsMesh);
    currentPropsVerts = initialRow.totalVerts;
    currentPropsIndices = initialRow.totalIndices;
  }

  const stats = {
    drawCalls: propsMesh ? 2 : 1,
    vertices: terrainProto.vertexCount + currentPropsVerts,
    triangles: Math.floor((terrainProto.indexCount + currentPropsIndices) / 3),
    gpuBytes: estimateGeometryGpuBytes(terrainHandle.geometry) + estimateGeometryGpuBytes(propsHandle?.geometry),
    clearingFlatRadiusM: header.clearingFlatRadiusM,
    obstacleClearRadiusM: header.obstacleClearRadiusM,
    clearingFloorY: header.clearingFloorY,
    outerRadiusM: header.outerRadiusM,
    terraceStepM: header.terraceStepM || 0,
    formatVersion: header.version,
    activePlacements: currentPlacements.length,
    pushedPlacements: 0,
    culledPlacements: 0,
  };

  function applyClearance(sizeOrSpec, clearanceOptions = {}) {
    if (disposed) {
      return { ok: false, reason: 'disposed', scaleXZ: 1, scaleY: 1, offsetY: 0 };
    }
    const sampleGroundY = (x, z, rootRadiusM) => {
      if (!cachedTerrainSampler) {
        cachedTerrainSampler = createTerrainHeightSampler(terrainProto, header);
      }
      return cachedTerrainSampler(x, z, rootRadiusM);
    };
    const resolved = resolveExhibitClearancePlacements(decoded, sizeOrSpec, {
      ...clearanceOptions,
      sampleGroundY: clearanceOptions.sampleGroundY || sampleGroundY,
    });
    if (!resolved.ok) return resolved;

    const nextPlacements = resolved.placements;
    currentPlacements = nextPlacements;

    if (propsMesh) {
      let nextVerts = 0;
      let nextIndices = 0;
      for (let i = 0; i < nextPlacements.length; i += 1) {
        const proto = prototypes[nextPlacements[i].protoIdx];
        if (!proto) continue;
        nextVerts += proto.vertexCount;
        nextIndices += proto.indexCount;
      }
      const nextSubsetSig = nextPlacements.map((p) => p.index).join(',');
      const sameCapacity = nextVerts === currentPropsVerts && nextIndices === currentPropsIndices;

      if (sameCapacity && nextVerts > 0 && propsHandle) {
        const geo = propsHandle.geometry;
        const posAttr = geo.getAttribute('position');
        const normAttr = geo.getAttribute('normal');
        const colAttr = geo.getAttribute('color');
        const idxAttr = geo.index;
        const subsetChanged = nextSubsetSig !== currentSubsetSig;
        writeMergedPropsIntoBuffers(
          prototypes,
          nextPlacements,
          posAttr.array,
          normAttr.array,
          colAttr.array,
          idxAttr.array,
          subsetChanged
        );
        posAttr.needsUpdate = true;
        if (subsetChanged) {
          normAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          idxAttr.needsUpdate = true;
        }
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
        propsMesh.visible = true;
      } else {
        const nextRow = buildPropsRow(nextPlacements);
        propsGen += 1;
        const nextHandle = bufferOwner.acquire(`props:${propsGen}`, nextRow);
        const oldHandle = propsHandle;
        propsHandle = nextHandle;
        propsMesh.geometry = nextHandle.geometry;
        propsMesh.visible = nextVerts > 0 && nextIndices > 0;
        if (oldHandle) oldHandle.release();
        currentPropsVerts = nextVerts;
        currentPropsIndices = nextIndices;
      }
      currentSubsetSig = nextSubsetSig;
    }

    stats.drawCalls = propsMesh && propsMesh.visible ? 2 : 1;
    stats.vertices = terrainProto.vertexCount + currentPropsVerts;
    stats.triangles = Math.floor((terrainProto.indexCount + currentPropsIndices) / 3);
    stats.gpuBytes = estimateGeometryGpuBytes(terrainHandle.geometry) + estimateGeometryGpuBytes(propsHandle?.geometry);
    stats.activePlacements = resolved.activeCount;
    stats.pushedPlacements = resolved.pushedCount;
    stats.culledPlacements = resolved.culledCount;
    return resolved;
  }

  function getPlacements() {
    return currentPlacements.map((p) => ({
      index: p.index,
      protoIdx: p.protoIdx,
      x: p.x,
      y: p.y,
      z: p.z,
      rotY: p.rotY,
      scale: p.scale,
      baseX: p.baseX,
      baseY: p.baseY,
      baseZ: p.baseZ,
      pushedByM: p.pushedByM,
      status: p.status,
    }));
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    terrainHandle.release();
    if (propsHandle) {
      propsHandle.release();
      propsHandle = null;
    }
    terrainMatHandle.release();
    if (propsMatHandle) {
      propsMatHandle.release();
      propsMatHandle = null;
    }
    bufferOwner.dispose();
    if (!externalScope) {
      scope.dispose();
    }
    cachedTerrainSampler = null;
  }

  return {
    group,
    terrainMesh,
    propsMesh,
    stats,
    applyClearance,
    getPlacements,
    dispose,
  };
}

/**
 * Pure-Three.js vertex-colored Gradient Sky Dome (zero custom shaders, zero postprocessing).
 * Smoothly blends zenith -> mid-sky -> sunlit horizon -> soft ground bounce + gentle sun glow.
 */
export function createGradientSkyDome(radius = 230) {
  const geo = new THREE.SphereGeometry(radius, 32, 20);
  const posAttr = geo.getAttribute('position');
  const colArr = new Float32Array(posAttr.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'gallery_gradient_sky_dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;

  const cZenith = new THREE.Color();
  const cMid = new THREE.Color();
  const cHorizon = new THREE.Color();
  const cGround = new THREE.Color();
  const cSunGlow = new THREE.Color();
  const cOut = new THREE.Color();
  const vDir = new THREE.Vector3();
  const sunDir = new THREE.Vector3(0.45, 0.72, 0.52).normalize();
  let lastPresetSignature = '';

  function updateColors(preset) {
    const sunPos = Array.isArray(preset?.sunPos) && preset.sunPos.length === 3 ? preset.sunPos : null;
    const sig = `${preset?.id || ''}|${preset?.skyZenith ?? ''}|${preset?.skyMid ?? ''}|${preset?.skyHorizon ?? ''}|${preset?.skyGround ?? ''}|${preset?.skySunGlow ?? ''}|${preset?.skySunGlowStrength ?? ''}|${sunPos ? sunPos.join(',') : ''}`;
    if (sig === lastPresetSignature) return;
    lastPresetSignature = sig;

    cZenith.setHex(preset?.skyZenith ?? 0x6db3ee);
    cMid.setHex(preset?.skyMid ?? 0xa5d5fa);
    cHorizon.setHex(preset?.skyHorizon ?? 0xd9eeff);
    cGround.setHex(preset?.skyGround ?? 0xafc598);
    cSunGlow.setHex(preset?.skySunGlow ?? preset?.sunColor ?? 0xfff4d8);
    const sunGlowStrength = Number(preset?.skySunGlowStrength ?? 0.22);

    if (Array.isArray(preset?.sunPos) && preset.sunPos.length === 3) {
      sunDir.set(preset.sunPos[0], preset.sunPos[1], preset.sunPos[2]).normalize();
    }

    const colAttr = geo.getAttribute('color');
    for (let i = 0; i < posAttr.count; i += 1) {
      vDir.fromBufferAttribute(posAttr, i).normalize();
      const y = vDir.y;

      if (y >= 0) {
        const t = Math.pow(clamp(y, 0, 1), 0.62);
        if (t < 0.45) {
          cOut.copy(cHorizon).lerp(cMid, t / 0.45);
        } else {
          cOut.copy(cMid).lerp(cZenith, (t - 0.45) / 0.55);
        }
      } else {
        const b = clamp(-y * 3.4, 0, 1);
        cOut.copy(cHorizon).lerp(cGround, b);
      }

      if (sunGlowStrength > 0 && y > -0.15) {
        const dot = Math.max(0, vDir.dot(sunDir));
        const halo = Math.pow(dot, 6) * sunGlowStrength;
        if (halo > 0.002) {
          cOut.lerp(cSunGlow, clamp(halo, 0, 0.65));
        }
      }

      colAttr.setXYZ(i, cOut.r, cOut.g, cOut.b);
    }
    colAttr.needsUpdate = true;
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
  }

  return { mesh, updateColors, dispose };
}

/**
 * Runtime controller mounting the gradient sky dome, matching distance fog,
 * and lazily-fetched pre-baked static diorama into a Three.js scene.
 */
export class GalleryBackdropDiorama {
  constructor(scene, initialPreset = null) {
    this.scene = scene;
    this.enabled = true;
    this.userOverride = null;
    this.activePreset = initialPreset;
    this.clearance = {
      scaleXZ: 1,
      scaleY: 1,
      offsetY: 0,
      exhibitRadiusM: 0,
      requiredClearRadiusM: 15.5,
      pushedCount: 0,
      culledCount: 0,
      preservedCount: 0,
      activeCount: 0,
    };
    this._pendingClearanceSpec = null;
    this.loaded = false;
    this.loadingPromise = null;
    this.dioramaBuilt = null;
    this.disposed = false;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'gallery_backdrop_diorama_root';
    this.scene.add(this.rootGroup);

    this.skyDome = createGradientSkyDome(230);
    this.scene.add(this.skyDome.mesh);

    if (initialPreset) {
      this.applyLightPreset(initialPreset, { respectUserOverride: false });
    }
  }

  isDioramaVisible() {
    return Boolean(this.enabled && this.dioramaBuilt && this.rootGroup.visible);
  }

  async load(assetUrl = null, options = {}) {
    if (this.disposed) return null;
    if (this.loaded && this.dioramaBuilt) return this.dioramaBuilt.stats;
    if (this.loadingPromise) return this.loadingPromise;

    const baseUrl = assetUrl || resolveGalleryDioramaAssetUrl('gallery-diorama.bin');
    const versionHash = typeof options?.versionHash === 'string' ? options.versionHash.trim() : '';
    const url = versionHash && !baseUrl.includes('?') ? `${baseUrl}?v=${encodeURIComponent(versionHash)}` : baseUrl;
    const cache = versionHash && options?.cache ? options.cache : null;
    const yieldWork = options?.yieldWork !== false;
    this.loadingPromise = (async () => {
      let bufPromise = _dioramaBufferCache.get(url);
      if (!bufPromise) {
        bufPromise = (async () => {
          if (cache && typeof cache.fetchCachedArrayBuffer === 'function') {
            return cache.fetchCachedArrayBuffer(url, { prunePrefix: 'gallery-diorama' });
          }
          const resp = await fetch(url);
          if (!resp.ok) {
            throw new Error(`Failed to fetch baked gallery diorama (${resp.status}): ${url}`);
          }
          return resp.arrayBuffer();
        })().catch((err) => {
          _dioramaBufferCache.delete(url);
          throw err;
        });
        _dioramaBufferCache.set(url, bufPromise);
      }
      const buf = await bufPromise;
      if (this.disposed) return null;
      if (yieldWork) await yieldToMainThread();
      if (this.disposed) return null;
      const decoded = decodeGalleryDioramaBinary(buf);
      if (yieldWork) await yieldToMainThread();
      if (this.disposed) return null;
      const built = buildDioramaMeshesFromDecoded(decoded);
      if (this.disposed) {
        built.dispose();
        return null;
      }
      this.dioramaBuilt = built;
      this.loaded = true;
      this.rootGroup.add(built.group);
      if (this._pendingClearanceSpec !== null) {
        const res = built.applyClearance(this._pendingClearanceSpec);
        if (res?.ok) {
          this.clearance = res;
        }
      } else {
        this.clearance = {
          scaleXZ: 1,
          scaleY: 1,
          offsetY: 0,
          exhibitRadiusM: 0,
          requiredClearRadiusM: built.stats.obstacleClearRadiusM,
          pushedCount: 0,
          culledCount: 0,
          preservedCount: built.stats.activePlacements,
          activeCount: built.stats.activePlacements,
        };
      }
      this._syncTransformAndFog();
      this._syncVisibility();
      return built.stats;
    })().catch((err) => {
      console.warn('[GalleryBackdropDiorama] Could not mount pre-baked diorama:', err);
      this.loadingPromise = null;
      return null;
    });

    return this.loadingPromise;
  }

  setEnabled(enabled, { isUserAction = false } = {}) {
    this.enabled = Boolean(enabled);
    if (isUserAction) {
      this.userOverride = this.enabled;
    }
    this._syncVisibility();
    this._syncTransformAndFog();
  }

  applyLightPreset(preset, { respectUserOverride = false } = {}) {
    this.activePreset = preset;
    if (preset) {
      this.skyDome.updateColors(preset);
      const presetDefault = preset.showDioramaDefault !== false;
      if (!respectUserOverride || this.userOverride === null) {
        this.enabled = presetDefault;
      }
    }
    this._syncVisibility();
    this._syncTransformAndFog();
  }

  applyExhibitClearance(sizeVec3) {
    if (sizeVec3 === null || sizeVec3 === undefined) {
      this._pendingClearanceSpec = null;
      if (this.dioramaBuilt) {
        const res = this.dioramaBuilt.applyClearance(null);
        if (res?.ok) {
          this.clearance = res;
        }
      } else {
        this.clearance = {
          scaleXZ: 1,
          scaleY: 1,
          offsetY: 0,
          exhibitRadiusM: 0,
          requiredClearRadiusM: 15.5,
          pushedCount: 0,
          culledCount: 0,
          preservedCount: 0,
          activeCount: 0,
        };
      }
      this._syncVisibility();
      this._syncTransformAndFog();
      return this.clearance;
    }

    const baseClear = this.dioramaBuilt?.stats?.obstacleClearRadiusM ?? 15.5;
    const outerR = this.dioramaBuilt?.stats?.outerRadiusM ?? 124.0;
    const parsed = parseClearanceSpec(sizeVec3, { obstacleClearRadiusM: baseClear, outerRadiusM: outerR }, {});
    if (!parsed.ok) {
      return { ok: false, reason: parsed.reason, scaleXZ: 1, scaleY: 1, offsetY: 0 };
    }

    const snapshotSpec = {
      radiusM: parsed.exhibitRadiusM,
      marginM: parsed.marginM,
      y: parsed.halfY * 2,
      ...(Number.isFinite(parsed.maxPushOverride) ? { maxPushRadiusM: parsed.maxPushOverride } : {}),
    };
    this._pendingClearanceSpec = snapshotSpec;

    if (this.dioramaBuilt) {
      const res = this.dioramaBuilt.applyClearance(snapshotSpec);
      if (res?.ok) {
        this.clearance = res;
      } else {
        return res;
      }
    } else {
      const requiredClearRadiusM =
        parsed.exhibitRadiusM > 0 ? Math.max(baseClear, parsed.exhibitRadiusM + parsed.marginM) : baseClear;
      this.clearance = {
        ok: true,
        scaleXZ: 1,
        scaleY: 1,
        offsetY: 0,
        exhibitRadiusM: parsed.exhibitRadiusM,
        requiredClearRadiusM,
        pushedCount: 0,
        culledCount: 0,
        preservedCount: 0,
        activeCount: 0,
      };
    }
    this._syncVisibility();
    this._syncTransformAndFog();
    return this.clearance;
  }

  getPlacements() {
    return this.dioramaBuilt ? this.dioramaBuilt.getPlacements() : [];
  }

  _syncVisibility() {
    this.rootGroup.visible = Boolean(this.enabled);
    const baseClear = this.dioramaBuilt?.stats?.obstacleClearRadiusM ?? 15.5;
    const reqClear = this.clearance.requiredClearRadiusM ?? baseClear;
    const skyScale = Math.max(1, reqClear / Math.max(1, baseClear));
    this.skyDome.mesh.scale.setScalar(skyScale);
  }

  _syncTransformAndFog() {
    // Terrain and prop proportions stay strictly 1:1; only intruding props relocate or cull.
    this.rootGroup.scale.set(1, 1, 1);
    this.rootGroup.position.set(0, 0, 0);

    const p = this.activePreset;
    if (!p) return;

    const fogHex = p.fogColor ?? p.skyHorizon ?? p.bg ?? 0xd6ecfd;
    const baseNear = Number(p.fogNear ?? 46);
    const baseFar = Number(p.fogFar ?? 138);
    const baseClear = this.dioramaBuilt?.stats?.obstacleClearRadiusM ?? 15.5;
    const reqClear = this.clearance.requiredClearRadiusM ?? baseClear;
    const fogScale = Math.max(1, reqClear / Math.max(1, baseClear));

    if (this.enabled) {
      if (!this.scene.fog || !(this.scene.fog instanceof THREE.Fog)) {
        this.scene.fog = new THREE.Fog(fogHex, baseNear * fogScale, baseFar * fogScale);
      } else {
        this.scene.fog.color.setHex(fogHex);
        this.scene.fog.near = baseNear * fogScale;
        this.scene.fog.far = baseFar * fogScale;
      }
    } else {
      // Clean studio fogless backdrop in neutral studio mode when natural scene is toggled off
      this.scene.fog = null;
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this._pendingClearanceSpec = null;
    if (this.dioramaBuilt) {
      this.rootGroup.remove(this.dioramaBuilt.group);
      this.dioramaBuilt.dispose();
      this.dioramaBuilt = null;
    }
    this.loaded = false;
    this.loadingPromise = null;
    this.scene.remove(this.rootGroup);
    this.scene.remove(this.skyDome.mesh);
    this.skyDome.dispose();
  }
}
