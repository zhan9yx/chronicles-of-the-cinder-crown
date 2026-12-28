/**
 * Pure geometric greedy mesher with FILTER_NEAREST face-color and semantic-material atlases.
 *
 * Exports:
 *   - Legacy M1 API (preserved 100% compatible for `export-neutral-assets.test.js`):
 *       `meshVoxelGridAtlas`, `buildAtlasGreedyMesh`, `meshMultiPartAtlas`,
 *       `classifyAtlasMaterial`, `downsampleVoxelGrid`
 *   - Blueprint 1.3 / 202A multi-page API:
 *       `pageFaces(parts, policy) -> MeshBatch`
 *       `reconstructFaceVectors(meshBatch)`
 *       `encodeMaterialU16Rgba`, `decodeMaterialU16Rgba`
 *
 * Blueprint 1.3 page texture layout (all lossless RGBA8 PNGs, 1px replicated edge gutter,
 * content-boundary UV with ZERO 0.001 inset, plus integer rect=(x,y,w,h) for texelFetch):
 *   - `albedoAoPng`:         RGB = sRGB voxel color, A = AO summary (NEVER glass opacity)
 *   - `matIdPng`:            R = matId & 0xFF, G = (matId >> 8) & 0xFF, B = roughness, A = metallic
 *   - `ao4Png`:              R = ao00, G = ao10, B = ao11, A = ao01 (exact 4-corner AO)
 *   - `coverageEmissivePng`: R = coverage/opacity, G = emission, B = flags, A = 255
 */

import crypto from 'node:crypto';
import { decodePngRgba, encodePngRgba } from './png-encoder.mjs';
import { loadSemanticMaterialTable, resolveSemanticMaterial } from './semantic-materials.mjs';
import { canonicalJsonStringify } from './voxel-pack-format.mjs';
import { composeTrsMatrix, computePartWorldTransform, transformPointMat4 } from './part-capture.mjs';

export const MAX_ATLAS_SIZE = 2048;
export const MIN_ATLAS_SIZE = 16;
export const UV_INSET_TEXELS = 0.001;
export const DEFAULT_GUTTER_PX = 1;

const AO_CURVE = Object.freeze([0.44, 0.65, 0.84, 1.0]);

export const DIR_SPECS = Object.freeze([
  Object.freeze({ id: 'px', axis: 0, sign: 1, u: 2, v: 1, n: Object.freeze([1, 0, 0]) }),
  Object.freeze({ id: 'nx', axis: 0, sign: -1, u: 2, v: 1, n: Object.freeze([-1, 0, 0]) }),
  Object.freeze({ id: 'py', axis: 1, sign: 1, u: 0, v: 2, n: Object.freeze([0, 1, 0]) }),
  Object.freeze({ id: 'ny', axis: 1, sign: -1, u: 0, v: 2, n: Object.freeze([0, -1, 0]) }),
  Object.freeze({ id: 'pz', axis: 2, sign: 1, u: 0, v: 1, n: Object.freeze([0, 0, 1]) }),
  Object.freeze({ id: 'nz', axis: 2, sign: -1, u: 0, v: 1, n: Object.freeze([0, 0, -1]) }),
]);

const BUCKET_CODE_OPAQUE = 1;
const BUCKET_CODE_TRANSLUCENT = 2;
const BUCKET_CODE_EMISSIVE = 3;

const CODE_TO_BUCKET_NAME = Object.freeze({
  [BUCKET_CODE_OPAQUE]: 'opaque',
  [BUCKET_CODE_TRANSLUCENT]: 'translucent',
  [BUCKET_CODE_EMISSIVE]: 'emissive',
});

const BUCKET_ORDER = Object.freeze(['opaque', 'translucent', 'emissive']);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v) {
  const n = Math.round(v);
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function computeCornerAOIndex(side1, side2, corner) {
  if (side1 && side2) return 0;
  return 3 - ((side1 ? 1 : 0) + (side2 ? 1 : 0) + (corner ? 1 : 0));
}

function nextPowerOfTwo(n, maxSize = MAX_ATLAS_SIZE, minSize = MIN_ATLAS_SIZE) {
  let p = minSize;
  while (p < n && p < maxSize) {
    p <<= 1;
  }
  return Math.min(p, maxSize);
}

/**
 * Encodes a u16 semantic material ID (0..65535) plus roughness and metallic bytes into RG8+BA.
 */
export function encodeMaterialU16Rgba(semanticId, roughnessByte = 219, metallicByte = 0) {
  const id = semanticId & 0xffff;
  return [
    id & 0xff,
    (id >>> 8) & 0xff,
    clampByte(roughnessByte),
    clampByte(metallicByte),
  ];
}

/**
 * Decodes a u16 semantic material ID (0..65535) plus roughness and metallic bytes from RG8+BA.
 */
export function decodeMaterialU16Rgba(r, g, b, a) {
  return {
    semanticId: ((g & 0xff) << 8) | (r & 0xff),
    roughnessByte: b & 0xff,
    metallicByte: a & 0xff,
  };
}

/**
 * Classifies a raw materialKey (or descriptor object) into its render bucket and quantized PBR parameters.
 */
export function classifyAtlasMaterial(materialKey, semTable = loadSemanticMaterialTable()) {
  if (materialKey && typeof materialKey === 'object') {
    const base = classifyAtlasMaterial(materialKey.key || materialKey.rawKey || 'matte_voxel', semTable);
    const semanticId =
      materialKey.semanticId !== undefined
        ? (Number(materialKey.semanticId) & 0xffff)
        : base.semanticId;
    let bucketCode = base.bucketCode;
    if (materialKey.bucket === 'translucent') bucketCode = BUCKET_CODE_TRANSLUCENT;
    else if (materialKey.bucket === 'emissive') bucketCode = BUCKET_CODE_EMISSIVE;
    else if (materialKey.bucket === 'opaque') bucketCode = BUCKET_CODE_OPAQUE;

    const roughnessByte =
      materialKey.roughnessByte !== undefined
        ? clampByte(materialKey.roughnessByte)
        : materialKey.roughness !== undefined
          ? clampByte(materialKey.roughness * 255)
          : base.roughnessByte;
    const metallicByte =
      materialKey.metallicByte !== undefined
        ? clampByte(materialKey.metallicByte)
        : materialKey.metallic !== undefined
          ? clampByte(materialKey.metallic * 255)
          : base.metallicByte;
    const emissionByte =
      materialKey.emissionByte !== undefined
        ? clampByte(materialKey.emissionByte)
        : materialKey.emission !== undefined
          ? clampByte(materialKey.emission * 255)
          : base.emissionByte;
    const coverageByte =
      materialKey.coverageByte !== undefined
        ? clampByte(materialKey.coverageByte)
        : materialKey.coverage !== undefined
          ? clampByte(materialKey.coverage * 255)
          : bucketCode === BUCKET_CODE_TRANSLUCENT
            ? 112
            : 255;

    return {
      ...base,
      rawKey: String(materialKey.key || base.rawKey),
      bucketCode,
      bucketName: CODE_TO_BUCKET_NAME[bucketCode],
      isTranslucent: bucketCode === BUCKET_CODE_TRANSLUCENT,
      isEmissive: bucketCode === BUCKET_CODE_EMISSIVE,
      semanticId,
      roughnessByte,
      metallicByte,
      emissionByte,
      coverageByte,
    };
  }

  const raw = String(materialKey || 'matte_voxel');
  const lower = raw.toLowerCase();
  const sem = resolveSemanticMaterial(raw, null, semTable);
  const semKey = sem.key;

  let bucketCode = BUCKET_CODE_OPAQUE;
  let roughness = 0.86;
  let metallic = 0.0;
  let emission = 0.0;
  let coverage = 1.0;

  if (semKey === 'eye_luminous') {
    bucketCode = BUCKET_CODE_EMISSIVE;
    roughness = 0.16;
    metallic = 0.0;
    emission = 0.90;
    coverage = 1.0;
  } else if (
    semKey === 'emissive_rune' ||
    lower.includes('emissive') ||
    lower.includes('glow') ||
    lower.includes('lantern') ||
    lower.includes('lamp')
  ) {
    bucketCode = BUCKET_CODE_EMISSIVE;
    roughness = 0.45;
    metallic = 0.0;
    emission = 0.85;
    coverage = 1.0;
  } else if (
    semKey === 'glass' ||
    semKey === 'ice' ||
    lower.includes('glass') ||
    lower.includes('crystal') ||
    lower.includes('ice') ||
    lower.includes('translucent')
  ) {
    bucketCode = BUCKET_CODE_TRANSLUCENT;
    roughness = semKey === 'ice' ? 0.18 : 0.14;
    metallic = 0.05;
    emission = 0.0;
    coverage = semKey === 'ice' ? 0.56 : 0.44;
  } else if (
    semKey === 'metal' ||
    semKey === 'forged_metal' ||
    semKey === 'brass' ||
    semKey === 'iron' ||
    lower.includes('metal') ||
    lower.includes('brass') ||
    lower.includes('iron') ||
    lower.includes('steel') ||
    lower.includes('copper')
  ) {
    roughness = semKey === 'brass' ? 0.30 : 0.36;
    metallic = semKey === 'brass' ? 0.88 : 0.82;
  } else if (semKey === 'glaze' || semKey === 'silk' || lower.includes('glaze') || lower.includes('silk')) {
    roughness = 0.42;
    metallic = 0.05;
  } else if (semKey === 'tile' || semKey === 'scale') {
    roughness = 0.62;
    metallic = 0.04;
  } else if (semKey === 'timber' || semKey === 'endgrain') {
    roughness = 0.78;
  } else if (semKey === 'stone' || semKey === 'ashlar') {
    roughness = 0.84;
  } else if (semKey === 'plaster' || semKey === 'soil' || semKey === 'sand') {
    roughness = 0.90;
  } else if (semKey === 'fabric' || semKey === 'fur' || semKey === 'feather' || semKey === 'thatch' || semKey === 'foliage') {
    roughness = 0.92;
  }

  return {
    rawKey: raw,
    bucketCode,
    bucketName: CODE_TO_BUCKET_NAME[bucketCode],
    isTranslucent: bucketCode === BUCKET_CODE_TRANSLUCENT,
    isEmissive: bucketCode === BUCKET_CODE_EMISSIVE,
    semanticId: sem.id & 0xffff,
    semanticKey: semKey,
    roughnessByte: clampByte(roughness * 255),
    metallicByte: clampByte(metallic * 255),
    emissionByte: clampByte(emission * 255),
    coverageByte: clampByte(coverage * 255),
  };
}

/**
 * Downsamples a plain voxel grid by an integer `lodStep` (1, 2, 4, ...).
 * Matches VoxelCraftGrid.downsample occupancy threshold (0.28).
 */
export function downsampleVoxelGrid(grid, lodStep = 1) {
  const s = Math.max(1, Math.min(8, Math.floor(Number(lodStep) || 1)));
  if (s === 1) return grid;

  const srcCells = grid.cells || grid.packedCells;
  const { dimX, dimY, dimZ, voxelSizeMeters, materialKeys } = grid;
  const srcStrideY = dimX * dimZ;

  const nx = Math.max(2, Math.ceil(dimX / s));
  const ny = Math.max(2, Math.ceil(dimY / s));
  const nz = Math.max(2, Math.ceil(dimZ / s));
  const outCells = new Uint32Array(nx * ny * nz);
  const outStrideY = nx * nz;
  const threshold = Math.max(1, Math.floor(s * s * s * 0.28));

  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * s;
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * s;
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * s;
        let bestVal = 0;
        let count = 0;
        for (let dy = 0; dy < s; dy += 1) {
          const sy = sy0 + dy;
          if (sy >= dimY) continue;
          const yBase = sy * srcStrideY;
          for (let dz = 0; dz < s; dz += 1) {
            const sz = sz0 + dz;
            if (sz >= dimZ) continue;
            const rowBase = yBase + sz * dimX;
            for (let dx = 0; dx < s; dx += 1) {
              const sx = sx0 + dx;
              if (sx >= dimX) continue;
              const v = srcCells[rowBase + sx];
              if (v !== 0) {
                count += 1;
                if (bestVal === 0 || (dy === 0 && dz === 0)) {
                  bestVal = v;
                }
              }
            }
          }
        }
        if (count >= threshold) {
          outCells[y * outStrideY + z * nx + x] = bestVal;
        }
      }
    }
  }

  return {
    dimX: nx,
    dimY: ny,
    dimZ: nz,
    voxelSizeMeters: voxelSizeMeters * s,
    materialKeys: Array.isArray(materialKeys) ? [...materialKeys] : ['matte_voxel'],
    palette: Array.isArray(grid.palette) ? grid.palette.map((e) => ({ ...e })) : null,
    materialSemanticIds: Array.isArray(grid.materialSemanticIds)
      ? [...grid.materialSemanticIds]
      : null,
    cells: outCells,
  };
}

function buildMaterialInfoTable(materialKeys, semTable, materialSemanticIds = null) {
  const keys = Array.isArray(materialKeys) && materialKeys.length > 0 ? materialKeys : ['matte_voxel'];
  const table = new Array(keys.length + 1);
  table[0] = classifyAtlasMaterial('matte_voxel', semTable);
  for (let i = 0; i < keys.length; i += 1) {
    const info = classifyAtlasMaterial(keys[i], semTable);
    if (Array.isArray(materialSemanticIds) && materialSemanticIds[i] !== undefined) {
      info.semanticId = Number(materialSemanticIds[i]) & 0xffff;
    }
    table[i + 1] = info;
  }
  return table;
}

function buildPaletteInfoTable(palette, semTable) {
  const table = new Array(palette.length + 1);
  table[0] = classifyAtlasMaterial('matte_voxel', semTable);
  for (let i = 0; i < palette.length; i += 1) {
    const entry = palette[i];
    const semId = Number(entry.semanticMaterialId ?? 1) & 0xffff;
    const semEntry = semTable.byId.get(semId);
    const keyHint = entry.materialKey || semEntry?.key || 'matte_voxel';
    const base = classifyAtlasMaterial(keyHint, semTable);
    const flags = Number(entry.flags ?? 0) & 0xff;
    let bucketCode = base.bucketCode;
    if ((flags & 0x01) !== 0) bucketCode = BUCKET_CODE_TRANSLUCENT;
    else if ((flags & 0x02) !== 0) bucketCode = BUCKET_CODE_EMISSIVE;

    table[i + 1] = {
      ...base,
      semanticId: semId,
      bucketCode,
      bucketName: CODE_TO_BUCKET_NAME[bucketCode],
      isTranslucent: bucketCode === BUCKET_CODE_TRANSLUCENT,
      isEmissive: bucketCode === BUCKET_CODE_EMISSIVE,
      coverageByte:
        entry.coverageByte !== undefined
          ? clampByte(entry.coverageByte)
          : bucketCode === BUCKET_CODE_TRANSLUCENT
            ? (base.coverageByte < 255 ? base.coverageByte : 112)
            : 255,
      emissionByte:
        entry.emissionByte !== undefined
          ? clampByte(entry.emissionByte)
          : bucketCode === BUCKET_CODE_EMISSIVE
            ? (base.emissionByte > 0 ? base.emissionByte : 217)
            : base.emissionByte,
      rgb: ((entry.r & 0xff) << 16) | ((entry.g & 0xff) << 8) | (entry.b & 0xff),
    };
  }
  return table;
}

/* ============================================================================
 * Legacy M1 API (100% preserved for export-neutral-assets.test.js)
 * ============================================================================ */

function extractQuadsFromGrid(rawGrid, semTable, options = {}) {
  const lodStep = Math.max(1, Math.min(8, Math.floor(Number(options.lodStep) || 1)));
  const grid = lodStep > 1 ? downsampleVoxelGrid(rawGrid, lodStep) : rawGrid;
  const cells = grid.cells || grid.packedCells;
  const { dimX, dimY, dimZ } = grid;
  const vs = grid.voxelSizeMeters;
  const strideY = dimX * dimZ;
  const aoStrength = clamp01(options.aoStrength ?? 1.0);
  const pivotOrigin = options.pivotOrigin || 'feet_bottom_center';
  const maxAtlasSize = Math.min(MAX_ATLAS_SIZE, Math.max(MIN_ATLAS_SIZE, options.maxAtlasSize ?? MAX_ATLAS_SIZE));

  let minVX = dimX;
  let minVY = dimY;
  let minVZ = dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  let solidVoxels = 0;

  for (let y = 0; y < dimY; y += 1) {
    const yBase = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const rowBase = yBase + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[rowBase + x] === 0) continue;
        solidVoxels += 1;
        if (x < minVX) minVX = x;
        if (y < minVY) minVY = y;
        if (z < minVZ) minVZ = z;
        if (x > maxVX) maxVX = x;
        if (y > maxVY) maxVY = y;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }

  if (solidVoxels === 0) {
    return {
      grid,
      solidVoxels: 0,
      rawExposedFaceCount: 0,
      quads: [],
      matTable: [],
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      minV: [0, 0, 0],
    };
  }

  const offX = -((minVX + maxVX + 1) * 0.5) * vs;
  const offY = pivotOrigin === 'feet_bottom_center' ? -(minVY * vs) : -((minVY + maxVY + 1) * 0.5) * vs;
  const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;

  const matTable = buildMaterialInfoTable(grid.materialKeys, semTable, grid.materialSemanticIds);
  const getMatInfo = (matId) => matTable[matId] || matTable[0];

  const getVoxel = (x, y, z) => {
    if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
    return cells[y * strideY + z * dimX + x];
  };

  const sampleOpaque = (x, y, z) => {
    const v = getVoxel(x, y, z);
    if (v === 0) return false;
    return !getMatInfo((v >>> 24) & 0xff).isTranslucent;
  };

  const dims = [dimX, dimY, dimZ];
  const quads = [];
  let rawExposedFaceCount = 0;

  for (const dir of DIR_SPECS) {
    const dAxis = dir.axis;
    const uAxis = dir.u;
    const vAxis = dir.v;
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const planeOffset = dir.sign > 0 ? 1 : 0;

    const maskBucket = new Uint8Array(dimU * dimV);
    const maskVox = new Uint32Array(dimU * dimV);
    const maskAoByte = new Uint8Array(dimU * dimV);

    const c = [0, 0, 0];
    const nPos = [0, 0, 0];
    const probe = [0, 0, 0];

    for (let d = 0; d < dimD; d += 1) {
      maskBucket.fill(0);
      let anyFace = false;

      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; u += 1) {
          c[dAxis] = d;
          c[uAxis] = u;
          c[vAxis] = v;
          const vox = getVoxel(c[0], c[1], c[2]);
          if (vox === 0) continue;

          const voxInfo = getMatInfo((vox >>> 24) & 0xff);

          nPos[0] = c[0];
          nPos[1] = c[1];
          nPos[2] = c[2];
          nPos[dAxis] = d + dir.sign;
          const neighbor = getVoxel(nPos[0], nPos[1], nPos[2]);
          if (neighbor !== 0) {
            const neighInfo = getMatInfo((neighbor >>> 24) & 0xff);
            if (voxInfo.isTranslucent || !neighInfo.isTranslucent) continue;
          }

          rawExposedFaceCount += 1;
          anyFace = true;

          let aoByte = 255;
          if (!voxInfo.isEmissive && aoStrength > 0) {
            const sampleOffset = (du, dv) => {
              probe[0] = nPos[0];
              probe[1] = nPos[1];
              probe[2] = nPos[2];
              probe[uAxis] += du;
              probe[vAxis] += dv;
              return sampleOpaque(probe[0], probe[1], probe[2]);
            };
            const nMU = sampleOffset(-1, 0);
            const nPU = sampleOffset(1, 0);
            const nMV = sampleOffset(0, -1);
            const nPV = sampleOffset(0, 1);
            const c00 = sampleOffset(-1, -1);
            const c10 = sampleOffset(1, -1);
            const c11 = sampleOffset(1, 1);
            const c01 = sampleOffset(-1, 1);

            const ao00 = AO_CURVE[computeCornerAOIndex(nMU, nMV, c00)];
            const ao10 = AO_CURVE[computeCornerAOIndex(nPU, nMV, c10)];
            const ao11 = AO_CURVE[computeCornerAOIndex(nPU, nPV, c11)];
            const ao01 = AO_CURVE[computeCornerAOIndex(nMU, nPV, c01)];
            const avgAo = 0.25 * (ao00 + ao10 + ao11 + ao01);
            const finalAo = 1 - (1 - avgAo) * aoStrength;
            aoByte = clampByte(clamp01(finalAo) * 255);
          }

          const cell = v * dimU + u;
          maskBucket[cell] = voxInfo.bucketCode;
          maskVox[cell] = vox;
          maskAoByte[cell] = aoByte;
        }
      }

      if (!anyFace) continue;

      const planeCoord = d + planeOffset;
      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; ) {
          const cell = v * dimU + u;
          const bCode = maskBucket[cell];
          if (bCode === 0) {
            u += 1;
            continue;
          }

          let w = 1;
          while (u + w < dimU && w < maxAtlasSize && maskBucket[cell + w] === bCode) {
            w += 1;
          }
          let h = 1;
          outerH: while (v + h < dimV && h < maxAtlasSize) {
            const row = (v + h) * dimU + u;
            for (let ku = 0; ku < w; ku += 1) {
              if (maskBucket[row + ku] !== bCode) {
                break outerH;
              }
            }
            h += 1;
          }

          const texelVox = new Uint32Array(w * h);
          const texelAo = new Uint8Array(w * h);
          for (let dh = 0; dh < h; dh += 1) {
            const row = (v + dh) * dimU + u;
            const dstRow = dh * w;
            for (let dw = 0; dw < w; dw += 1) {
              maskBucket[row + dw] = 0;
              texelVox[dstRow + dw] = maskVox[row + dw];
              texelAo[dstRow + dw] = maskAoByte[row + dw];
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[dAxis] = planeCoord; p0[uAxis] = u;     p0[vAxis] = v;
          p1[dAxis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[dAxis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[dAxis] = planeCoord; p3[uAxis] = u;     p3[vAxis] = v + h;

          const corners = [p0, p1, p2, p3];
          for (const pt of corners) {
            pt[0] = pt[0] * vs + offX;
            pt[1] = pt[1] * vs + offY;
            pt[2] = pt[2] * vs + offZ;
          }

          quads.push({
            index: quads.length,
            partKey: options.partKey || 'root',
            dir,
            bucketCode: bCode,
            bucketName: CODE_TO_BUCKET_NAME[bCode],
            w,
            h,
            corners,
            texelVox,
            texelAo,
            matTable,
          });

          u += w;
        }
      }
    }
  }

  const bounds = {
    min: {
      x: +(minVX * vs + offX).toFixed(4),
      y: +(minVY * vs + offY).toFixed(4),
      z: +(minVZ * vs + offZ).toFixed(4),
    },
    max: {
      x: +((maxVX + 1) * vs + offX).toFixed(4),
      y: +((maxVY + 1) * vs + offY).toFixed(4),
      z: +((maxVZ + 1) * vs + offZ).toFixed(4),
    },
  };

  return {
    grid,
    solidVoxels,
    rawExposedFaceCount,
    quads,
    matTable,
    bounds,
    minV: [minVX, minVY, minVZ],
  };
}

function buildCandidateSizes(minW, minH, maxSize, minSize = MIN_ATLAS_SIZE) {
  const widths = [];
  for (let w = nextPowerOfTwo(minW, maxSize, minSize); w <= maxSize; w <<= 1) widths.push(w);
  const heights = [];
  for (let h = nextPowerOfTwo(minH, maxSize, minSize); h <= maxSize; h <<= 1) heights.push(h);

  const pairs = [];
  for (const w of widths) {
    for (const h of heights) {
      if (w > h * 4 || h > w * 4) continue;
      pairs.push({ w, h, area: w * h });
    }
  }
  pairs.sort((a, b) => a.area - b.area || Math.abs(a.w - a.h) - Math.abs(b.w - b.h) || a.w - b.w);
  return pairs;
}

function tryPackShelf(sortedItems, atlasW, atlasH) {
  const shelves = [];
  let nextY = 0;
  const placed = [];
  const unplaced = [];

  for (const item of sortedItems) {
    const rw = item.allocW ?? item.w;
    const rh = item.allocH ?? item.h;
    if (rw > atlasW || rh > atlasH) {
      unplaced.push(item);
      continue;
    }

    let bestShelf = null;
    let bestWaste = Infinity;
    for (let i = 0; i < shelves.length; i += 1) {
      const sh = shelves[i];
      if (rh <= sh.height && sh.cursorX + rw <= atlasW) {
        const waste = sh.height - rh;
        if (waste < bestWaste) {
          bestWaste = waste;
          bestShelf = sh;
          if (waste === 0) break;
        }
      }
    }

    if (bestShelf) {
      placed.push({ quad: item, rx: bestShelf.cursorX, ry: bestShelf.y });
      bestShelf.cursorX += rw;
    } else if (nextY + rh <= atlasH) {
      const sh = { y: nextY, height: rh, cursorX: rw };
      shelves.push(sh);
      placed.push({ quad: item, rx: 0, ry: nextY });
      nextY += rh;
    } else {
      unplaced.push(item);
    }
  }

  return { placed, unplaced };
}

function packBucketIntoPages(bucketQuads, bucketName, maxAtlasSize = MAX_ATLAS_SIZE, keyPrefix = 'atlas') {
  if (bucketQuads.length === 0) return [];

  let remaining = [...bucketQuads].sort((a, b) => b.h - a.h || b.w - a.w || a.index - b.index);
  const pages = [];

  while (remaining.length > 0) {
    let minW = MIN_ATLAS_SIZE;
    let minH = MIN_ATLAS_SIZE;
    let totalArea = 0;
    for (const q of remaining) {
      if (q.w > minW) minW = q.w;
      if (q.h > minH) minH = q.h;
      totalArea += q.w * q.h;
    }

    const candidates = buildCandidateSizes(minW, minH, maxAtlasSize);
    let chosen = null;

    for (const cand of candidates) {
      if (cand.area < totalArea) continue;
      const attempt = tryPackShelf(remaining, cand.w, cand.h);
      if (attempt.unplaced.length === 0) {
        chosen = { width: cand.w, height: cand.h, placed: attempt.placed, unplaced: [] };
        break;
      }
    }

    if (!chosen) {
      const attempt = tryPackShelf(remaining, maxAtlasSize, maxAtlasSize);
      if (attempt.placed.length === 0) {
        throw new Error(`Quad (${remaining[0].w}x${remaining[0].h}) exceeds maxAtlasSize (${maxAtlasSize})`);
      }
      chosen = {
        width: maxAtlasSize,
        height: maxAtlasSize,
        placed: attempt.placed,
        unplaced: attempt.unplaced,
      };
    }

    const pageIndex = pages.length;
    const atlasKey = `${keyPrefix}_${bucketName}_${pageIndex}`;
    const { width, height, placed } = chosen;

    const albedoAoRgba = new Uint8Array(width * height * 4);
    const matIdRgba = new Uint8Array(width * height * 4);
    let texelCount = 0;

    for (const item of placed) {
      const { quad, rx, ry } = item;
      const { w, h, texelVox, texelAo, matTable } = quad;
      texelCount += w * h;

      for (let dv = 0; dv < h; dv += 1) {
        const py = ry + dv;
        const srcRow = dv * w;
        const dstRow = py * width + rx;
        for (let du = 0; du < w; du += 1) {
          const vox = texelVox[srcRow + du];
          const aoByte = texelAo[srcRow + du];
          const matId = (vox >>> 24) & 0xff;
          const info = matTable[matId] || matTable[0];

          const pixOff = (dstRow + du) * 4;
          albedoAoRgba[pixOff] = (vox >>> 16) & 0xff;
          albedoAoRgba[pixOff + 1] = (vox >>> 8) & 0xff;
          albedoAoRgba[pixOff + 2] = vox & 0xff;
          albedoAoRgba[pixOff + 3] = aoByte;

          matIdRgba[pixOff] = info.semanticId & 0xff;
          matIdRgba[pixOff + 1] = info.roughnessByte;
          matIdRgba[pixOff + 2] = info.metallicByte;
          matIdRgba[pixOff + 3] = info.emissionByte;
        }
      }
    }

    const albedoAoPng = encodePngRgba(width, height, albedoAoRgba);
    const matIdPng = encodePngRgba(width, height, matIdRgba);

    pages.push({
      key: atlasKey,
      bucket: bucketName,
      pageIndex,
      width,
      height,
      placed,
      quadCount: placed.length,
      texelCount,
      fillRatio: +(texelCount / (width * height)).toFixed(4),
      albedoAoPng,
      matIdPng,
      albedoAoBytes: albedoAoPng.byteLength,
      matIdBytes: matIdPng.byteLength,
    });

    remaining = chosen.unplaced;
  }

  return pages;
}

function buildBuffersFromPages(pages, uvInsetTexels = UV_INSET_TEXELS) {
  const buffersByPart = new Map();

  for (const page of pages) {
    const { width, height, key: atlasKey, bucket } = page;
    const perPartAccum = new Map();

    for (const item of page.placed) {
      const { quad, rx, ry } = item;
      const partKey = quad.partKey || 'root';
      let acc = perPartAccum.get(partKey);
      if (!acc) {
        acc = {
          materialKey: atlasKey,
          bucket,
          positions: [],
          normals: [],
          uvs: [],
          indices: [],
          quadCount: 0,
        };
        perPartAccum.set(partKey, acc);
      }

      const inset = Math.min(uvInsetTexels, 0.25);
      const u0 = (rx + inset) / width;
      const u1 = (rx + quad.w - inset) / width;
      const v0 = (ry + inset) / height;
      const v1 = (ry + quad.h - inset) / height;

      const baseVert = acc.positions.length / 3;
      const { corners, dir } = quad;
      for (let ci = 0; ci < 4; ci += 1) {
        acc.positions.push(corners[ci][0], corners[ci][1], corners[ci][2]);
        acc.normals.push(dir.n[0], dir.n[1], dir.n[2]);
      }
      acc.uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);

      const flipWinding =
        (dir.axis === 0 && dir.sign > 0) ||
        (dir.axis === 1 && dir.sign < 0) ||
        (dir.axis === 2 && dir.sign < 0);

      if (!flipWinding) {
        acc.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
      } else {
        acc.indices.push(baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2);
      }
      acc.quadCount += 1;
    }

    for (const [partKey, acc] of perPartAccum.entries()) {
      const positions = new Float32Array(acc.positions);
      const normals = new Float32Array(acc.normals);
      const uvs = new Float32Array(acc.uvs);
      const vCount = positions.length / 3;
      const indices = vCount > 65535 ? new Uint32Array(acc.indices) : new Uint16Array(acc.indices);
      const triCount = indices.length / 3;

      if (!buffersByPart.has(partKey)) {
        buffersByPart.set(partKey, []);
      }
      buffersByPart.get(partKey).push({
        materialKey: acc.materialKey,
        bucket: acc.bucket,
        positions,
        normals,
        uvs,
        indices,
        vertexCount: vCount,
        quadCount: acc.quadCount,
        triangleCount: triCount,
      });
    }
  }

  return buffersByPart;
}

/**
 * Pure geometric greedy + FILTER_NEAREST atlas mesher for a single voxel grid (M1 compatible).
 */
export function meshVoxelGridAtlas(grid, options = {}) {
  const semTable = options.semTable || loadSemanticMaterialTable();
  const maxAtlasSize = options.maxAtlasSize ?? MAX_ATLAS_SIZE;
  const keyPrefix = options.atlasKeyPrefix || 'atlas';

  const extracted = extractQuadsFromGrid(grid, semTable, {
    ...options,
    partKey: 'root',
  });

  if (extracted.quads.length === 0) {
    return {
      buffers: [],
      atlases: [],
      bounds: extracted.bounds,
      minV: extracted.minV,
      stats: {
        vertexCount: 0,
        triangleCount: 0,
        quadCount: 0,
        rawExposedFaceCount: 0,
        solidVoxels: extracted.solidVoxels,
        atlasPageCount: 0,
        quadCompressionRatio: 1,
        voxelSizeMeters: extracted.grid.voxelSizeMeters,
      },
    };
  }

  const byBucket = { opaque: [], translucent: [], emissive: [] };
  for (const q of extracted.quads) {
    byBucket[q.bucketName].push(q);
  }

  const pages = [
    ...packBucketIntoPages(byBucket.opaque, 'opaque', maxAtlasSize, keyPrefix),
    ...packBucketIntoPages(byBucket.translucent, 'translucent', maxAtlasSize, keyPrefix),
    ...packBucketIntoPages(byBucket.emissive, 'emissive', maxAtlasSize, keyPrefix),
  ];

  const buffersByPart = buildBuffersFromPages(pages, options.uvInsetTexels ?? UV_INSET_TEXELS);
  const buffers = buffersByPart.get('root') || [];

  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  for (const b of buffers) {
    vertexCount += b.vertexCount;
    triangleCount += b.triangleCount;
    quadCount += b.quadCount;
  }

  const atlases = pages.map((p) => ({
    key: p.key,
    bucket: p.bucket,
    pageIndex: p.pageIndex,
    width: p.width,
    height: p.height,
    quadCount: p.quadCount,
    texelCount: p.texelCount,
    fillRatio: p.fillRatio,
    albedoAoPng: p.albedoAoPng,
    matIdPng: p.matIdPng,
    albedoAoBytes: p.albedoAoBytes,
    matIdBytes: p.matIdBytes,
  }));

  return {
    buffers,
    atlases,
    bounds: extracted.bounds,
    minV: extracted.minV,
    stats: {
      vertexCount,
      triangleCount,
      quadCount,
      rawExposedFaceCount: extracted.rawExposedFaceCount,
      solidVoxels: extracted.solidVoxels,
      atlasPageCount: atlases.length,
      quadCompressionRatio:
        extracted.rawExposedFaceCount > 0
          ? +(quadCount / extracted.rawExposedFaceCount).toFixed(4)
          : 1,
      voxelSizeMeters: extracted.grid.voxelSizeMeters,
    },
  };
}

/**
 * Compatibility alias for `meshVoxelGridAtlas`.
 */
export function buildAtlasGreedyMesh(grid, options = {}) {
  return meshVoxelGridAtlas(grid, options);
}

/**
 * Pure geometric greedy + shared atlas mesher across multiple named parts (M1 compatible).
 */
export function meshMultiPartAtlas(parts, options = {}) {
  const semTable = options.semTable || loadSemanticMaterialTable();
  const maxAtlasSize = options.maxAtlasSize ?? MAX_ATLAS_SIZE;
  const keyPrefix = options.atlasKeyPrefix || 'atlas';

  const allQuads = [];
  const extractedByPart = new Map();
  let totalSolidVoxels = 0;
  let totalRawExposedFaces = 0;

  for (const part of parts) {
    const ext = extractQuadsFromGrid(part.grid, semTable, {
      ...options,
      partKey: part.partKey,
    });
    extractedByPart.set(part.partKey, ext);
    totalSolidVoxels += ext.solidVoxels;
    totalRawExposedFaces += ext.rawExposedFaceCount;
    for (const q of ext.quads) {
      q.index = allQuads.length;
      allQuads.push(q);
    }
  }

  const byBucket = { opaque: [], translucent: [], emissive: [] };
  for (const q of allQuads) {
    byBucket[q.bucketName].push(q);
  }

  const pages = [
    ...packBucketIntoPages(byBucket.opaque, 'opaque', maxAtlasSize, keyPrefix),
    ...packBucketIntoPages(byBucket.translucent, 'translucent', maxAtlasSize, keyPrefix),
    ...packBucketIntoPages(byBucket.emissive, 'emissive', maxAtlasSize, keyPrefix),
  ];

  const buffersByPart = buildBuffersFromPages(pages, options.uvInsetTexels ?? UV_INSET_TEXELS);
  const partResults = new Map();
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;

  for (const part of parts) {
    const ext = extractedByPart.get(part.partKey);
    const buffers = buffersByPart.get(part.partKey) || [];
    if (typeof part.shiftFn === 'function') {
      part.shiftFn(buffers, ext.bounds, ext.minV, ext.grid);
    }
    let vCount = 0;
    let tCount = 0;
    let qCount = 0;
    for (const b of buffers) {
      vCount += b.vertexCount;
      tCount += b.triangleCount;
      qCount += b.quadCount;
    }
    totalVertices += vCount;
    totalTriangles += tCount;
    totalQuads += qCount;
    partResults.set(part.partKey, {
      buffers,
      bounds: ext.bounds,
      minV: ext.minV,
      stats: {
        vertexCount: vCount,
        triangleCount: tCount,
        quadCount: qCount,
        rawExposedFaceCount: ext.rawExposedFaceCount,
        solidVoxels: ext.solidVoxels,
      },
    });
  }

  const atlases = pages.map((p) => ({
    key: p.key,
    bucket: p.bucket,
    pageIndex: p.pageIndex,
    width: p.width,
    height: p.height,
    quadCount: p.quadCount,
    texelCount: p.texelCount,
    fillRatio: p.fillRatio,
    albedoAoPng: p.albedoAoPng,
    matIdPng: p.matIdPng,
    albedoAoBytes: p.albedoAoBytes,
    matIdBytes: p.matIdBytes,
  }));

  return {
    partResults,
    atlases,
    stats: {
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      quadCount: totalQuads,
      rawExposedFaceCount: totalRawExposedFaces,
      solidVoxels: totalSolidVoxels,
      atlasPageCount: atlases.length,
      quadCompressionRatio:
        totalRawExposedFaces > 0 ? +(totalQuads / totalRawExposedFaces).toFixed(4) : 1,
    },
  };
}

/* ============================================================================
 * Blueprint 1.3 / 202A Multi-Page Paged Mesher (`pageFaces`)
 * ============================================================================ */

function dirNeedsBaseFlip(dir) {
  // Right-handed Y-up outward CCW check: dot(cross(e_u, e_v), n) < 0
  const eu = [0, 0, 0];
  const ev = [0, 0, 0];
  eu[dir.u] = 1;
  ev[dir.v] = 1;
  const cx = eu[1] * ev[2] - eu[2] * ev[1];
  const cy = eu[2] * ev[0] - eu[0] * ev[2];
  const cz = eu[0] * ev[1] - eu[1] * ev[0];
  const dot = cx * dir.n[0] + cy * dir.n[1] + cz * dir.n[2];
  return dot < 0;
}

function normalizePartsInput(partsInput) {
  if (partsInput && !Array.isArray(partsInput) && Array.isArray(partsInput.parts)) {
    const gridsMap = partsInput.grids || {};
    const list = [];
    for (const p of partsInput.parts) {
      const grid = p.grid || (p.gridRef ? gridsMap[p.gridRef] : null);
      if (!grid) continue;
      list.push({
        id: p.id,
        parent: p.parent ?? null,
        localTRS: p.localTRS || { translation: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
        pivot: p.pivot || [0, 0, 0],
        origin: p.origin || [0, 0, 0],
        unitM: p.unitM ?? grid.voxelSizeMeters,
        skinRef: p.skinRef ?? null,
        negativeDet: Boolean(p.negativeDet),
        doubleSided: Boolean(p.doubleSided),
        grid,
      });
    }
    return {
      partGraph: partsInput,
      partsList: list,
      sourceHash: partsInput.sourceHash || null,
    };
  }

  if (Array.isArray(partsInput)) {
    const list = [];
    for (let i = 0; i < partsInput.length; i += 1) {
      const p = partsInput[i];
      if (!p || !p.grid) continue;
      list.push({
        id: String(p.id ?? p.partKey ?? `part_${i}`),
        parent: p.parent ?? null,
        localTRS: p.localTRS || { translation: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] },
        pivot: p.pivot || [0, 0, 0],
        origin: p.origin || [0, 0, 0],
        unitM: p.unitM ?? p.grid.voxelSizeMeters,
        skinRef: p.skinRef ?? null,
        negativeDet: Boolean(p.negativeDet),
        doubleSided: Boolean(p.doubleSided),
        grid: p.grid,
      });
    }
    return { partGraph: null, partsList: list, sourceHash: null };
  }

  throw new TypeError('pageFaces requires a PartGraph or an array of parts');
}

function computeFallbackSourceHash(partsList) {
  const hasher = crypto.createHash('sha256');
  hasher.update('SEED_MESH_BATCH_SOURCE\0');
  for (const p of partsList) {
    const cells = p.grid.cells || p.grid.packedCells;
    hasher.update(
      canonicalJsonStringify({
        id: p.id,
        parent: p.parent,
        localTRS: p.localTRS,
        origin: p.origin,
        unitM: p.unitM,
        dimX: p.grid.dimX,
        dimY: p.grid.dimY,
        dimZ: p.grid.dimZ,
        materialKeys: p.grid.materialKeys || null,
        palette: p.grid.palette || null,
        materialSemanticIds: p.grid.materialSemanticIds || null,
      })
    );
    const bytes = new Uint8Array(cells.length * 4);
    const view = new DataView(bytes.buffer);
    for (let i = 0; i < cells.length; i += 1) {
      view.setUint32(i * 4, cells[i] >>> 0, true);
    }
    hasher.update(bytes);
  }
  return hasher.digest('hex');
}

function extractPagedQuadsForPart(part, semTable, policy, partGraph) {
  const lodStep = Math.max(1, Math.min(8, Math.floor(Number(policy.lodStep) || 1)));
  const grid = lodStep > 1 ? downsampleVoxelGrid(part.grid, lodStep) : part.grid;
  const cells = grid.cells || grid.packedCells;
  const { dimX, dimY, dimZ } = grid;
  const vs = part.unitM * lodStep;
  const strideY = dimX * dimZ;
  const aoStrength = clamp01(policy.aoStrength ?? 1.0);
  const gutterPx = Math.max(0, Math.floor(Number(policy.gutterPx ?? DEFAULT_GUTTER_PX)));
  const maxPageSize = Math.min(
    MAX_ATLAS_SIZE,
    Math.max(MIN_ATLAS_SIZE, Math.floor(Number(policy.maxPageSize ?? MAX_ATLAS_SIZE)))
  );
  const maxContentDim = maxPageSize - 2 * gutterPx;
  if (maxContentDim <= 0) {
    throw new RangeError(`maxPageSize (${maxPageSize}) too small for gutterPx (${gutterPx})`);
  }

  const usePaletteMode = Array.isArray(grid.palette);
  const matTable = usePaletteMode
    ? buildPaletteInfoTable(grid.palette, semTable)
    : buildMaterialInfoTable(grid.materialKeys, semTable, grid.materialSemanticIds);

  const getVoxel = (x, y, z) => {
    if (x < 0 || x >= dimX || y < 0 || y >= dimY || z < 0 || z >= dimZ) return 0;
    return cells[y * strideY + z * dimX + x];
  };

  const resolveVoxelInfo = (vox) => {
    if (usePaletteMode) {
      const info = matTable[vox] || matTable[0];
      return { info, rgb: info.rgb ?? 0 };
    }
    const matIdx = (vox >>> 24) & 0xff;
    return { info: matTable[matIdx] || matTable[0], rgb: vox & 0x00ffffff };
  };

  const sampleOpaque = (x, y, z) => {
    const v = getVoxel(x, y, z);
    if (v === 0) return false;
    return !resolveVoxelInfo(v).info.isTranslucent;
  };

  let solidVoxels = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) solidVoxels += 1;
  }
  if (solidVoxels === 0) {
    return { quads: [], solidVoxels: 0, rawExposedFaceCount: 0 };
  }

  const origin = part.origin || [0, 0, 0];
  let worldMat = null;
  let bakedNegativeDet = false;
  if (policy.bakePartTransform) {
    if (partGraph) {
      const wt = computePartWorldTransform(partGraph, part.id);
      worldMat = wt.matrix;
      bakedNegativeDet = wt.negativeDet;
    } else {
      worldMat = composeTrsMatrix(part.localTRS);
      bakedNegativeDet = Boolean(part.negativeDet);
    }
  }

  const dims = [dimX, dimY, dimZ];
  const quads = [];
  let rawExposedFaceCount = 0;

  for (const dir of DIR_SPECS) {
    const dAxis = dir.axis;
    const uAxis = dir.u;
    const vAxis = dir.v;
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const planeOffset = dir.sign > 0 ? 1 : 0;

    const maskBucket = new Uint8Array(dimU * dimV);
    const maskRgb = new Uint32Array(dimU * dimV);
    const maskMatIdx = new Uint32Array(dimU * dimV);
    const maskAo00 = new Uint8Array(dimU * dimV);
    const maskAo10 = new Uint8Array(dimU * dimV);
    const maskAo11 = new Uint8Array(dimU * dimV);
    const maskAo01 = new Uint8Array(dimU * dimV);
    const maskCellX = new Int32Array(dimU * dimV);
    const maskCellY = new Int32Array(dimU * dimV);
    const maskCellZ = new Int32Array(dimU * dimV);

    const c = [0, 0, 0];
    const nPos = [0, 0, 0];
    const probe = [0, 0, 0];

    for (let d = 0; d < dimD; d += 1) {
      maskBucket.fill(0);
      let anyFace = false;

      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; u += 1) {
          c[dAxis] = d;
          c[uAxis] = u;
          c[vAxis] = v;
          const vox = getVoxel(c[0], c[1], c[2]);
          if (vox === 0) continue;

          const { info: voxInfo, rgb } = resolveVoxelInfo(vox);

          nPos[0] = c[0];
          nPos[1] = c[1];
          nPos[2] = c[2];
          nPos[dAxis] = d + dir.sign;
          const neighbor = getVoxel(nPos[0], nPos[1], nPos[2]);
          if (neighbor !== 0) {
            const { info: neighInfo } = resolveVoxelInfo(neighbor);
            if (!voxInfo.isTranslucent) {
              // Opaque vs opaque -> culled; opaque vs translucent -> exposed
              if (!neighInfo.isTranslucent) continue;
            } else {
              // Translucent vs opaque -> culled (opaque surface handles boundary)
              if (!neighInfo.isTranslucent) continue;
              // Translucent vs same translucent -> culled
              if (neighInfo.semanticId === voxInfo.semanticId) continue;
              // Translucent vs different translucent -> emit only once (positive side)
              if (dir.sign < 0) continue;
            }
          }

          rawExposedFaceCount += 1;
          anyFace = true;

          let b00 = 255;
          let b10 = 255;
          let b11 = 255;
          let b01 = 255;
          if (!voxInfo.isEmissive && aoStrength > 0) {
            const sampleOffset = (du, dv) => {
              probe[0] = nPos[0];
              probe[1] = nPos[1];
              probe[2] = nPos[2];
              probe[uAxis] += du;
              probe[vAxis] += dv;
              return sampleOpaque(probe[0], probe[1], probe[2]);
            };
            const nMU = sampleOffset(-1, 0);
            const nPU = sampleOffset(1, 0);
            const nMV = sampleOffset(0, -1);
            const nPV = sampleOffset(0, 1);
            const c00 = sampleOffset(-1, -1);
            const c10 = sampleOffset(1, -1);
            const c11 = sampleOffset(1, 1);
            const c01 = sampleOffset(-1, 1);

            const ao00 = 1 - (1 - AO_CURVE[computeCornerAOIndex(nMU, nMV, c00)]) * aoStrength;
            const ao10 = 1 - (1 - AO_CURVE[computeCornerAOIndex(nPU, nMV, c10)]) * aoStrength;
            const ao11 = 1 - (1 - AO_CURVE[computeCornerAOIndex(nPU, nPV, c11)]) * aoStrength;
            const ao01 = 1 - (1 - AO_CURVE[computeCornerAOIndex(nMU, nPV, c01)]) * aoStrength;

            b00 = clampByte(clamp01(ao00) * 255);
            b10 = clampByte(clamp01(ao10) * 255);
            b11 = clampByte(clamp01(ao11) * 255);
            b01 = clampByte(clamp01(ao01) * 255);
          }

          const cell = v * dimU + u;
          maskBucket[cell] = voxInfo.bucketCode;
          maskRgb[cell] = rgb;
          maskMatIdx[cell] = usePaletteMode ? vox : ((vox >>> 24) & 0xff);
          maskAo00[cell] = b00;
          maskAo10[cell] = b10;
          maskAo11[cell] = b11;
          maskAo01[cell] = b01;
          maskCellX[cell] = c[0];
          maskCellY[cell] = c[1];
          maskCellZ[cell] = c[2];
        }
      }

      if (!anyFace) continue;

      const planeCoord = d + planeOffset;
      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; ) {
          const cell = v * dimU + u;
          const bCode = maskBucket[cell];
          if (bCode === 0) {
            u += 1;
            continue;
          }

          // Pure geometric greedy merge capped by maxContentDim (integer-voxel split for oversized rects)
          let w = 1;
          while (u + w < dimU && w < maxContentDim && maskBucket[cell + w] === bCode) {
            w += 1;
          }
          let h = 1;
          outerH: while (v + h < dimV && h < maxContentDim) {
            const row = (v + h) * dimU + u;
            for (let ku = 0; ku < w; ku += 1) {
              if (maskBucket[row + ku] !== bCode) {
                break outerH;
              }
            }
            h += 1;
          }

          const texelRgb = new Uint32Array(w * h);
          const texelMatIdx = new Uint32Array(w * h);
          const texelAo4 = new Uint8Array(w * h * 4);
          const texelCells = new Int32Array(w * h * 3);

          for (let dh = 0; dh < h; dh += 1) {
            const row = (v + dh) * dimU + u;
            const dstRow = dh * w;
            for (let dw = 0; dw < w; dw += 1) {
              const src = row + dw;
              const dst = dstRow + dw;
              maskBucket[src] = 0;
              texelRgb[dst] = maskRgb[src];
              texelMatIdx[dst] = maskMatIdx[src];
              texelAo4[dst * 4] = maskAo00[src];
              texelAo4[dst * 4 + 1] = maskAo10[src];
              texelAo4[dst * 4 + 2] = maskAo11[src];
              texelAo4[dst * 4 + 3] = maskAo01[src];
              texelCells[dst * 3] = maskCellX[src];
              texelCells[dst * 3 + 1] = maskCellY[src];
              texelCells[dst * 3 + 2] = maskCellZ[src];
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[dAxis] = planeCoord; p0[uAxis] = u;     p0[vAxis] = v;
          p1[dAxis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[dAxis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[dAxis] = planeCoord; p3[uAxis] = u;     p3[vAxis] = v + h;

          const corners = [p0, p1, p2, p3].map((pt) => {
            const localPt = [
              (pt[0] - origin[0]) * vs,
              (pt[1] - origin[1]) * vs,
              (pt[2] - origin[2]) * vs,
            ];
            return worldMat ? transformPointMat4(worldMat, localPt) : localPt;
          });

          // Determine normal in output space
          let normal = [...dir.n];
          if (worldMat) {
            const e1 = [
              corners[1][0] - corners[0][0],
              corners[1][1] - corners[0][1],
              corners[1][2] - corners[0][2],
            ];
            const e2 = [
              corners[3][0] - corners[0][0],
              corners[3][1] - corners[0][1],
              corners[3][2] - corners[0][2],
            ];
            let nx = e1[1] * e2[2] - e1[2] * e2[1];
            let ny = e1[2] * e2[0] - e1[0] * e2[2];
            let nz = e1[0] * e2[1] - e1[1] * e2[0];
            const baseFlip = dirNeedsBaseFlip(dir);
            if (baseFlip) {
              nx = -nx;
              ny = -ny;
              nz = -nz;
            }
            if (bakedNegativeDet) {
              nx = -nx;
              ny = -ny;
              nz = -nz;
            }
            const len = Math.hypot(nx, ny, nz) || 1;
            normal = [nx / len, ny / len, nz / len];
          }

          // Anisotropic diagonal flip check for 1x1 quads (preserve corner AO interpolation symmetry)
          const diagFlip =
            w === 1 &&
            h === 1 &&
            texelAo4[0] + texelAo4[2] < texelAo4[1] + texelAo4[3];

          quads.push({
            index: quads.length,
            part: part.id,
            skinRef: part.skinRef,
            doubleSided: part.doubleSided,
            bakedNegativeDet,
            dir,
            sliceD: d,
            u0Voxel: u,
            v0Voxel: v,
            bucketCode: bCode,
            bucketName: CODE_TO_BUCKET_NAME[bCode],
            w,
            h,
            allocW: w + 2 * gutterPx,
            allocH: h + 2 * gutterPx,
            corners,
            normal,
            diagFlip,
            texelRgb,
            texelMatIdx,
            texelAo4,
            texelCells,
            matTable,
          });

          u += w;
        }
      }
    }
  }

  return { quads, solidVoxels, rawExposedFaceCount };
}

function packBucketIntoPagedAtlas(bucketQuads, bucketName, policy, globalPageStart) {
  if (bucketQuads.length === 0) return [];

  const gutterPx = Math.max(0, Math.floor(Number(policy.gutterPx ?? DEFAULT_GUTTER_PX)));
  const maxPageSize = Math.min(
    MAX_ATLAS_SIZE,
    Math.max(MIN_ATLAS_SIZE, Math.floor(Number(policy.maxPageSize ?? MAX_ATLAS_SIZE)))
  );
  const minPageSize = Math.min(
    maxPageSize,
    Math.max(4, Math.floor(Number(policy.minPageSize ?? MIN_ATLAS_SIZE)))
  );
  const keyPrefix = policy.keyPrefix || 'page';
  const maxPages = policy.maxPages ?? 64;

  // Deterministic sort: tallest alloc first, widest alloc, part, dir, slice, extraction index
  let remaining = [...bucketQuads].sort(
    (a, b) =>
      b.allocH - a.allocH ||
      b.allocW - a.allocW ||
      a.part.localeCompare(b.part) ||
      a.dir.id.localeCompare(b.dir.id) ||
      a.index - b.index
  );

  const pages = [];

  while (remaining.length > 0) {
    if (globalPageStart + pages.length >= maxPages) {
      throw new RangeError(`Atlas page count exceeded policy.maxPages (${maxPages})`);
    }

    let minW = minPageSize;
    let minH = minPageSize;
    let totalAllocArea = 0;
    for (const q of remaining) {
      if (q.allocW > minW) minW = q.allocW;
      if (q.allocH > minH) minH = q.allocH;
      totalAllocArea += q.allocW * q.allocH;
    }

    const candidates = buildCandidateSizes(minW, minH, maxPageSize, minPageSize);
    let chosen = null;

    for (const cand of candidates) {
      if (cand.area < totalAllocArea) continue;
      const attempt = tryPackShelf(remaining, cand.w, cand.h);
      if (attempt.unplaced.length === 0) {
        chosen = { width: cand.w, height: cand.h, placed: attempt.placed, unplaced: [] };
        break;
      }
    }

    if (!chosen) {
      const attempt = tryPackShelf(remaining, maxPageSize, maxPageSize);
      if (attempt.placed.length === 0) {
        throw new Error(
          `Quad (${remaining[0].w}x${remaining[0].h}, alloc ${remaining[0].allocW}x${remaining[0].allocH}) exceeds maxPageSize (${maxPageSize})`
        );
      }
      chosen = {
        width: maxPageSize,
        height: maxPageSize,
        placed: attempt.placed,
        unplaced: attempt.unplaced,
      };
    }

    const localPageIndex = pages.length;
    const globalPageIndex = globalPageStart + localPageIndex;
    const key = `${keyPrefix}_${bucketName}_${localPageIndex}`;
    const { width, height, placed } = chosen;

    const pixelCount = width * height;
    const albedoAoRgba = new Uint8Array(pixelCount * 4);
    const matIdRgba = new Uint8Array(pixelCount * 4);
    const ao4Rgba = new Uint8Array(pixelCount * 4);
    const coverageEmissiveRgba = new Uint8Array(pixelCount * 4);

    let texelCount = 0;
    let allocatedTexelCount = 0;
    const rects = [];

    for (const item of placed) {
      const { quad, rx: slotX, ry: slotY } = item;
      const { w, h, allocW, allocH, texelRgb, texelMatIdx, texelAo4, matTable } = quad;
      const rectX = slotX + gutterPx;
      const rectY = slotY + gutterPx;

      texelCount += w * h;
      allocatedTexelCount += allocW * allocH;

      // Paint content + 1px replicated gutter border (clamp edge texels to gutter)
      for (let py = slotY; py < slotY + allocH; py += 1) {
        const sv = clampInt(py - rectY, 0, h - 1);
        const srcRow = sv * w;
        const dstRow = py * width;
        for (let px = slotX; px < slotX + allocW; px += 1) {
          const su = clampInt(px - rectX, 0, w - 1);
          const srcIdx = srcRow + su;
          const rgb = texelRgb[srcIdx];
          const matIdx = texelMatIdx[srcIdx];
          const info = matTable[matIdx] || matTable[0];

          const a00 = texelAo4[srcIdx * 4];
          const a10 = texelAo4[srcIdx * 4 + 1];
          const a11 = texelAo4[srcIdx * 4 + 2];
          const a01 = texelAo4[srcIdx * 4 + 3];
          const aoAvg = Math.round((a00 + a10 + a11 + a01) * 0.25);

          const pixOff = (dstRow + px) * 4;

          // albedo_ao: RGB = sRGB color, A = AO summary (never opacity)
          albedoAoRgba[pixOff] = (rgb >>> 16) & 0xff;
          albedoAoRgba[pixOff + 1] = (rgb >>> 8) & 0xff;
          albedoAoRgba[pixOff + 2] = rgb & 0xff;
          albedoAoRgba[pixOff + 3] = aoAvg;

          // mat_id: R = matId low byte, G = matId high byte, B = roughness, A = metallic
          matIdRgba[pixOff] = info.semanticId & 0xff;
          matIdRgba[pixOff + 1] = (info.semanticId >>> 8) & 0xff;
          matIdRgba[pixOff + 2] = info.roughnessByte;
          matIdRgba[pixOff + 3] = info.metallicByte;

          // ao4: exact 4-corner AO
          ao4Rgba[pixOff] = a00;
          ao4Rgba[pixOff + 1] = a10;
          ao4Rgba[pixOff + 2] = a11;
          ao4Rgba[pixOff + 3] = a01;

          // coverage_emissive: R = coverage, G = emission, B = flags, A = 255
          const flagsByte =
            (info.isTranslucent ? 1 : 0) |
            (info.isEmissive ? 2 : 0) |
            (quad.doubleSided ? 4 : 0) |
            (quad.diagFlip ? 8 : 0);
          coverageEmissiveRgba[pixOff] = info.coverageByte;
          coverageEmissiveRgba[pixOff + 1] = info.emissionByte;
          coverageEmissiveRgba[pixOff + 2] = flagsByte;
          coverageEmissiveRgba[pixOff + 3] = 255;
        }
      }

      rects.push({
        quadIndex: quad.index,
        part: quad.part,
        dir: quad.dir.id,
        bucket: bucketName,
        rect: [rectX, rectY, w, h],
        slot: [slotX, slotY, allocW, allocH],
        texelCells: quad.texelCells,
      });
    }

    const albedoAoPng = encodePngRgba(width, height, albedoAoRgba);
    const matIdPng = encodePngRgba(width, height, matIdRgba);
    const ao4Png = encodePngRgba(width, height, ao4Rgba);
    const coverageEmissivePng = encodePngRgba(width, height, coverageEmissiveRgba);
    const residentBytes = pixelCount * 4 * 4;

    pages.push({
      pageIndex: globalPageIndex,
      localPageIndex,
      key,
      bucket: bucketName,
      width,
      height,
      gutterPx,
      quadCount: placed.length,
      texelCount,
      allocatedTexelCount,
      fillRatio: +(texelCount / pixelCount).toFixed(4),
      residentBytes,
      albedoAoPng,
      matIdPng,
      ao4Png,
      coverageEmissivePng,
      albedoAoBytes: albedoAoPng.byteLength,
      matIdBytes: matIdPng.byteLength,
      ao4Bytes: ao4Png.byteLength,
      coverageEmissiveBytes: coverageEmissivePng.byteLength,
      placed,
      rects,
    });

    remaining = chosen.unplaced;
  }

  return pages;
}

/**
 * Blueprint 1.3 / 202A multi-page greedy mesher.
 *
 * `pageFaces(parts, policy) -> MeshBatch { pages[], surfaces[{ page, bucket, part, first, count }], bounds, sourceHash }`
 *
 * - Zero fixed 0.001 UV inset: uses 1px replicated gutter + content-boundary UV (`NEAREST` + `CLAMP_TO_EDGE`),
 *   plus exact integer `rect=(x,y,w,h)` and face-local `localQ` for `texelFetch` pixel-center sampling.
 * - Full u16 semantic material IDs in `mat_id` RG8+BA (`0..65535`).
 * - Separate `ao4` (4-corner AO) and `coverage_emissive` pages; `albedo.a` is strictly AO, never glass opacity.
 * - Multi-page packing with integer-voxel splitting of oversized quads and deterministic page creation.
 * - u32 indices throughout.
 *
 * @param {object|Array<object>} parts - PartGraph from `captureParts` or array of part specs
 * @param {object} [policy]
 */
export function pageFaces(parts, policy = {}) {
  const semTable = policy.semTable || loadSemanticMaterialTable();
  const gutterPx = Math.max(0, Math.floor(Number(policy.gutterPx ?? DEFAULT_GUTTER_PX)));
  const { partGraph, partsList, sourceHash: incomingHash } = normalizePartsInput(parts);
  const sourceHash = incomingHash || computeFallbackSourceHash(partsList);

  const allQuads = [];
  let totalSolidVoxels = 0;
  let totalRawExposedFaces = 0;

  for (const part of partsList) {
    const ext = extractPagedQuadsForPart(part, semTable, policy, partGraph);
    totalSolidVoxels += ext.solidVoxels;
    totalRawExposedFaces += ext.rawExposedFaceCount;
    for (const q of ext.quads) {
      q.index = allQuads.length;
      allQuads.push(q);
    }
  }

  if (allQuads.length === 0) {
    return {
      version: 2,
      pages: [],
      surfaces: [],
      indices: new Uint32Array(0),
      bounds: { min: [0, 0, 0], max: [0, 0, 0] },
      sourceHash,
      stats: {
        pageCount: 0,
        surfaceCount: 0,
        pageSwitches: 0,
        drawCalls: 0,
        vertexCount: 0,
        triangleCount: 0,
        quadCount: 0,
        rawExposedFaceCount: 0,
        solidVoxels: totalSolidVoxels,
        totalResidentBytes: 0,
        totalEncodedPngBytes: 0,
      },
    };
  }

  const byBucket = { opaque: [], translucent: [], emissive: [] };
  for (const q of allQuads) {
    byBucket[q.bucketName].push(q);
  }

  const pages = [];
  for (const bucketName of BUCKET_ORDER) {
    const bucketPages = packBucketIntoPagedAtlas(byBucket[bucketName], bucketName, policy, pages.length);
    for (const bp of bucketPages) {
      pages.push(bp);
    }
  }

  // Build surfaces grouped deterministically by (page, bucket, part)
  const surfaces = [];
  const globalIndices = [];
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let totalVertices = 0;
  let totalQuads = 0;

  for (const page of pages) {
    const { width, height, pageIndex, key: pageKey, bucket } = page;
    const perPart = new Map();

    for (const item of page.placed) {
      const { quad, rx: slotX, ry: slotY } = item;
      const rectX = slotX + gutterPx;
      const rectY = slotY + gutterPx;
      const partId = quad.part;

      let acc = perPart.get(partId);
      if (!acc) {
        acc = {
          positions: [],
          normals: [],
          uvs: [],
          localQ: [],
          rects: [],
          indices: [],
          quadCount: 0,
        };
        perPart.set(partId, acc);
      }

      // Exact content-boundary UV (ZERO 0.001 inset!)
      const u0 = rectX / width;
      const u1 = (rectX + quad.w) / width;
      const v0 = rectY / height;
      const v1 = (rectY + quad.h) / height;

      const baseVert = acc.positions.length / 3;
      for (let ci = 0; ci < 4; ci += 1) {
        const pt = quad.corners[ci];
        acc.positions.push(pt[0], pt[1], pt[2]);
        acc.normals.push(quad.normal[0], quad.normal[1], quad.normal[2]);
        acc.rects.push(rectX, rectY, quad.w, quad.h);
        if (pt[0] < minX) minX = pt[0];
        if (pt[1] < minY) minY = pt[1];
        if (pt[2] < minZ) minZ = pt[2];
        if (pt[0] > maxX) maxX = pt[0];
        if (pt[1] > maxY) maxY = pt[1];
        if (pt[2] > maxZ) maxZ = pt[2];
      }
      acc.uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
      acc.localQ.push(0, 0, quad.w, 0, quad.w, quad.h, 0, quad.h);

      let flipWinding = dirNeedsBaseFlip(quad.dir);
      if (quad.bakedNegativeDet) flipWinding = !flipWinding;

      let triIndices;
      if (!quad.diagFlip) {
        triIndices = !flipWinding
          ? [baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3]
          : [baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2];
      } else {
        triIndices = !flipWinding
          ? [baseVert, baseVert + 1, baseVert + 3, baseVert + 1, baseVert + 2, baseVert + 3]
          : [baseVert, baseVert + 3, baseVert + 1, baseVert + 1, baseVert + 3, baseVert + 2];
      }
      for (const idx of triIndices) {
        acc.indices.push(idx);
      }
      acc.quadCount += 1;
    }

    const sortedPartIds = [...perPart.keys()].sort();
    for (const partId of sortedPartIds) {
      const acc = perPart.get(partId);
      const first = globalIndices.length;
      const count = acc.indices.length;
      for (let i = 0; i < count; i += 1) {
        globalIndices.push(acc.indices[i]);
      }
      const vertexCount = acc.positions.length / 3;
      totalVertices += vertexCount;
      totalQuads += acc.quadCount;

      surfaces.push({
        page: pageIndex,
        pageKey,
        bucket,
        part: partId,
        first,
        count,
        vertexCount,
        quadCount: acc.quadCount,
        triangleCount: count / 3,
        positions: new Float32Array(acc.positions),
        normals: new Float32Array(acc.normals),
        uvs: new Float32Array(acc.uvs),
        localQ: new Float32Array(acc.localQ),
        rects: new Int32Array(acc.rects),
        indices: new Uint32Array(acc.indices),
      });
    }
  }

  let pageSwitches = 0;
  for (let i = 1; i < surfaces.length; i += 1) {
    if (surfaces[i].page !== surfaces[i - 1].page) {
      pageSwitches += 1;
    }
  }

  let totalResidentBytes = 0;
  let totalEncodedPngBytes = 0;
  const publicPages = pages.map((p) => {
    totalResidentBytes += p.residentBytes;
    totalEncodedPngBytes += p.albedoAoBytes + p.matIdBytes + p.ao4Bytes + p.coverageEmissiveBytes;
    return {
      pageIndex: p.pageIndex,
      localPageIndex: p.localPageIndex,
      key: p.key,
      bucket: p.bucket,
      width: p.width,
      height: p.height,
      gutterPx: p.gutterPx,
      quadCount: p.quadCount,
      texelCount: p.texelCount,
      allocatedTexelCount: p.allocatedTexelCount,
      fillRatio: p.fillRatio,
      residentBytes: p.residentBytes,
      albedoAoPng: p.albedoAoPng,
      matIdPng: p.matIdPng,
      ao4Png: p.ao4Png,
      coverageEmissivePng: p.coverageEmissivePng,
      albedoAoBytes: p.albedoAoBytes,
      matIdBytes: p.matIdBytes,
      ao4Bytes: p.ao4Bytes,
      coverageEmissiveBytes: p.coverageEmissiveBytes,
      rects: p.rects,
    };
  });

  return {
    version: 2,
    pages: publicPages,
    surfaces,
    indices: new Uint32Array(globalIndices),
    bounds: {
      min: Number.isFinite(minX) ? [minX, minY, minZ] : [0, 0, 0],
      max: Number.isFinite(maxX) ? [maxX, maxY, maxZ] : [0, 0, 0],
    },
    sourceHash,
    stats: {
      pageCount: publicPages.length,
      surfaceCount: surfaces.length,
      pageSwitches,
      drawCalls: surfaces.length,
      vertexCount: totalVertices,
      triangleCount: globalIndices.length / 3,
      quadCount: totalQuads,
      rawExposedFaceCount: totalRawExposedFaces,
      solidVoxels: totalSolidVoxels,
      totalResidentBytes,
      totalEncodedPngBytes,
    },
  };
}

/**
 * Reconstructs the canonical sorted per-voxel exposed face vectors `(part, cell, face, rgba, mat, ao4, coverage, bucket)`
 * by decoding all lossless PNG pages in a `MeshBatch` and sampling exact integer rects (`rect.xy + clamp(floor(q), 0, rect.wh-1)`).
 * Also verifies that 1-pixel gutter borders exactly replicate adjacent content edge pixels.
 *
 * @param {object} meshBatch - Result of `pageFaces`
 * @returns {{ faces: Array<object>, gutterCheckedPixels: number, gutterMismatchCount: number }}
 */
export function reconstructFaceVectors(meshBatch) {
  const faces = [];
  let gutterCheckedPixels = 0;
  let gutterMismatchCount = 0;

  for (const page of meshBatch.pages) {
    const albedo = decodePngRgba(page.albedoAoPng);
    const matImg = decodePngRgba(page.matIdPng);
    const ao4Img = decodePngRgba(page.ao4Png);
    const covImg = decodePngRgba(page.coverageEmissivePng);
    const { width } = albedo;

    for (const r of page.rects) {
      const [rx, ry, rw, rh] = r.rect;
      const [sx, sy, sw, sh] = r.slot;

      // Verify gutter replication around content rect
      for (let py = sy; py < sy + sh; py += 1) {
        for (let px = sx; px < sx + sw; px += 1) {
          if (px >= rx && px < rx + rw && py >= ry && py < ry + rh) continue;
          gutterCheckedPixels += 1;
          const cx = clampInt(px, rx, rx + rw - 1);
          const cy = clampInt(py, ry, ry + rh - 1);
          const gOff = (py * width + px) * 4;
          const cOff = (cy * width + cx) * 4;
          for (let ch = 0; ch < 4; ch += 1) {
            if (
              albedo.rgba[gOff + ch] !== albedo.rgba[cOff + ch] ||
              matImg.rgba[gOff + ch] !== matImg.rgba[cOff + ch] ||
              ao4Img.rgba[gOff + ch] !== ao4Img.rgba[cOff + ch] ||
              covImg.rgba[gOff + ch] !== covImg.rgba[cOff + ch]
            ) {
              gutterMismatchCount += 1;
              break;
            }
          }
        }
      }

      // Sample every voxel face inside rect via integer pixel coordinates
      for (let dv = 0; dv < rh; dv += 1) {
        for (let du = 0; du < rw; du += 1) {
          const px = rx + clampInt(Math.floor(du + 0.5), 0, rw - 1);
          const py = ry + clampInt(Math.floor(dv + 0.5), 0, rh - 1);
          const pixOff = (py * width + px) * 4;
          const cellOff = (dv * rw + du) * 3;
          const mat = decodeMaterialU16Rgba(
            matImg.rgba[pixOff],
            matImg.rgba[pixOff + 1],
            matImg.rgba[pixOff + 2],
            matImg.rgba[pixOff + 3]
          );

          faces.push({
            part: r.part,
            cell: [r.texelCells[cellOff], r.texelCells[cellOff + 1], r.texelCells[cellOff + 2]],
            face: r.dir,
            rgba: [
              albedo.rgba[pixOff],
              albedo.rgba[pixOff + 1],
              albedo.rgba[pixOff + 2],
              albedo.rgba[pixOff + 3],
            ],
            mat: mat.semanticId,
            roughness: mat.roughnessByte,
            metallic: mat.metallicByte,
            ao4: [
              ao4Img.rgba[pixOff],
              ao4Img.rgba[pixOff + 1],
              ao4Img.rgba[pixOff + 2],
              ao4Img.rgba[pixOff + 3],
            ],
            coverage: covImg.rgba[pixOff],
            emission: covImg.rgba[pixOff + 1],
            bucket: r.bucket,
          });
        }
      }
    }
  }

  faces.sort(
    (a, b) =>
      a.part.localeCompare(b.part) ||
      a.cell[0] - b.cell[0] ||
      a.cell[1] - b.cell[1] ||
      a.cell[2] - b.cell[2] ||
      a.face.localeCompare(b.face)
  );

  return { faces, gutterCheckedPixels, gutterMismatchCount };
}
