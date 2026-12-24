/**
 * @file scripts/export/surface-kit/baker.mjs
 * Pure-JS micro-voxel PBR layer baker for 80x80 @ 0.05m surface kits.
 *
 * Produces strictly integer-scaled 160x160 (2 texels/voxel) or 320x320 (4 texels/voxel)
 * textures with zero arbitrary resampling:
 *  - albedo: sRGB RGBA8 with crisp per-voxel color and linear-space box mipmaps
 *  - normal: linear tangent-space RGBA8 with 1-texel crisp micro-voxel edge bevels
 *            and box-filtered unit-renormalized mipmaps
 *  - ormh:   linear RGBA8 (R=crevice AO, G=semantic roughness, B=puddle mask, A=relative height)
 */

import { createHash } from 'node:crypto';
import { encodePngRgba } from '../lib/png-encoder.mjs';
import {
  ALLOWED_RESOLUTIONS,
  REQUIRED_GRID_SIZE,
  REQUIRED_VOXEL_SIZE_M,
  getMaterialPbrProfile,
} from './schema.mjs';

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v) {
  const n = Math.round(v);
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

function hash2u(x, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function srgbByteToLinear(b) {
  const c = b / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgbByte(l) {
  const c = clamp01(l);
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return clampByte(s * 255);
}

function sampleIndex(x, z, size, wrapX, wrapZ) {
  let sx = x;
  let sz = z;
  if (wrapX) {
    sx = ((sx % size) + size) % size;
  } else {
    sx = sx < 0 ? 0 : sx >= size ? size - 1 : sx;
  }
  if (wrapZ) {
    sz = ((sz % size) + size) % size;
  } else {
    sz = sz < 0 ? 0 : sz >= size ? size - 1 : sz;
  }
  return sz * size + sx;
}

/**
 * Generates a full box-filtered mip chain down to 1x1.
 * Normal maps are decoded to [-1, 1], averaged, and renormalized to exact unit length at every mip level.
 * sRGB albedo maps are averaged in linear light and re-encoded to sRGB.
 */
export function generateMipChain(baseRgba, width, height, { isNormal = false, isSrgb = false } = {}) {
  const levels = [{ level: 0, width, height, rgba: baseRgba }];
  let prevW = width;
  let prevH = height;
  let prev = baseRgba;
  let level = 0;

  while (prevW > 1 || prevH > 1) {
    const nextW = Math.max(1, Math.floor(prevW / 2));
    const nextH = Math.max(1, Math.floor(prevH / 2));
    const next = new Uint8Array(nextW * nextH * 4);
    level += 1;

    for (let y = 0; y < nextH; y += 1) {
      const y0 = y * 2;
      const y1 = y === nextH - 1 ? prevH - 1 : Math.min(prevH - 1, y0 + 1);
      for (let x = 0; x < nextW; x += 1) {
        const x0 = x * 2;
        const x1 = x === nextW - 1 ? prevW - 1 : Math.min(prevW - 1, x0 + 1);

        const dstOff = (y * nextW + x) * 4;
        if (isNormal) {
          let sx = 0;
          let sy = 0;
          let sz = 0;
          let count = 0;
          for (let py = y0; py <= y1; py += 1) {
            for (let px = x0; px <= x1; px += 1) {
              const srcOff = (py * prevW + px) * 4;
              sx += (prev[srcOff] / 255) * 2 - 1;
              sy += (prev[srcOff + 1] / 255) * 2 - 1;
              sz += (prev[srcOff + 2] / 255) * 2 - 1;
              count += 1;
            }
          }
          sx /= count;
          sy /= count;
          sz /= count;
          const len = Math.hypot(sx, sy, sz);
          if (len > 1e-6) {
            sx /= len;
            sy /= len;
            sz /= len;
          } else {
            sx = 0;
            sy = 0;
            sz = 1;
          }
          next[dstOff] = clampByte((sx * 0.5 + 0.5) * 255);
          next[dstOff + 1] = clampByte((sy * 0.5 + 0.5) * 255);
          next[dstOff + 2] = clampByte((sz * 0.5 + 0.5) * 255);
          next[dstOff + 3] = 255;
        } else if (isSrgb) {
          let sr = 0;
          let sg = 0;
          let sb = 0;
          let sa = 0;
          let count = 0;
          for (let py = y0; py <= y1; py += 1) {
            for (let px = x0; px <= x1; px += 1) {
              const srcOff = (py * prevW + px) * 4;
              sr += srgbByteToLinear(prev[srcOff]);
              sg += srgbByteToLinear(prev[srcOff + 1]);
              sb += srgbByteToLinear(prev[srcOff + 2]);
              sa += prev[srcOff + 3];
              count += 1;
            }
          }
          next[dstOff] = linearToSrgbByte(sr / count);
          next[dstOff + 1] = linearToSrgbByte(sg / count);
          next[dstOff + 2] = linearToSrgbByte(sb / count);
          next[dstOff + 3] = clampByte(sa / count);
        } else {
          let sr = 0;
          let sg = 0;
          let sb = 0;
          let sa = 0;
          let count = 0;
          for (let py = y0; py <= y1; py += 1) {
            for (let px = x0; px <= x1; px += 1) {
              const srcOff = (py * prevW + px) * 4;
              sr += prev[srcOff];
              sg += prev[srcOff + 1];
              sb += prev[srcOff + 2];
              sa += prev[srcOff + 3];
              count += 1;
            }
          }
          next[dstOff] = clampByte(sr / count);
          next[dstOff + 1] = clampByte(sg / count);
          next[dstOff + 2] = clampByte(sb / count);
          next[dstOff + 3] = clampByte(sa / count);
        }
      }
    }

    levels.push({ level, width: nextW, height: nextH, rgba: next });
    prevW = nextW;
    prevH = nextH;
    prev = next;
  }

  return levels;
}

/**
 * Bakes crisp integer-scaled albedo, beveled normal, and ORMH maps + mip chains
 * from validated 80x80 micro-voxel top columns.
 */
export function bakeSurfaceKitTextures(columns, sidecar, options = {}) {
  const resolution = options.resolution ?? 160;
  if (!ALLOWED_RESOLUTIONS.includes(resolution)) {
    throw new RangeError(
      `Surface kit texture resolution must be one of ${ALLOWED_RESOLUTIONS.join(', ')}, got ${resolution}`
    );
  }
  const gridW = columns.width;
  const gridD = columns.depth;
  if (gridW !== REQUIRED_GRID_SIZE || gridD !== REQUIRED_GRID_SIZE) {
    throw new RangeError(
      `Baker requires ${REQUIRED_GRID_SIZE}x${REQUIRED_GRID_SIZE} columns, got ${gridW}x${gridD}`
    );
  }

  const texelsPerVoxel = resolution / REQUIRED_GRID_SIZE; // strictly 2 or 4
  const wrapX = sidecar.seamlessMode === 'tile_xz' || sidecar.seamlessMode === 'hub_4way';
  const wrapZ = true; // all modes wrap along Z

  const albedo = new Uint8Array(resolution * resolution * 4);
  const normal = new Uint8Array(resolution * resolution * 4);
  const ormh = new Uint8Array(resolution * resolution * 4);

  const [rangeMinMm, rangeMaxMm] = sidecar.heightRangeMm;
  const rangeSpanMm = Math.max(1e-3, rangeMaxMm - rangeMinMm);
  const voxelPitchMm = (columns.voxelSizeMeters || REQUIRED_VOXEL_SIZE_M) * 1000;

  // Precompute per-column 8-neighbor occlusion (AO) and local depression (puddle accumulation)
  const colAo = new Float32Array(gridW * gridD);
  const colPuddle = new Float32Array(gridW * gridD);
  const colRough = new Float32Array(gridW * gridD);
  const colNormHeight = new Float32Array(gridW * gridD);

  const neighborOffsets = [
    [-1, 0, 1.0], [1, 0, 1.0], [0, -1, 1.0], [0, 1, 1.0],
    [-1, -1, 0.7071], [1, -1, 0.7071], [-1, 1, 0.7071], [1, 1, 0.7071],
  ];

  for (let vz = 0; vz < gridD; vz += 1) {
    for (let vx = 0; vx < gridW; vx += 1) {
      const idx = vz * gridW + vx;
      const hC = columns.heightDeltaMm[idx];
      const matKey = columns.semanticMaterialKeys[idx];
      const pbr = getMaterialPbrProfile(matKey);

      let occlusionSum = 0;
      let weightSum = 0;
      let higherMeanDiff = 0;
      let localAvgH = hC;

      for (const [dx, dz, w] of neighborOffsets) {
        const nIdx = sampleIndex(vx + dx, vz + dz, gridW, wrapX, wrapZ);
        const hN = columns.heightDeltaMm[nIdx];
        localAvgH += hN;
        const diffMm = hN - hC;
        if (diffMm > 0) {
          // Higher neighbor occludes this column
          const stepNorm = Math.min(1.5, diffMm / voxelPitchMm);
          occlusionSum += stepNorm * w;
          higherMeanDiff += diffMm * w;
        }
        weightSum += w;
      }

      // 8-neighbor micro-crevice AO: raised crowns ~ 0.96..1.0, recessed mortar/ruts ~ 0.42..0.78
      const occ = clamp01((occlusionSum / weightSum) * 0.65);
      // Slight crevice darkening when surrounded by different material (e.g. stone next to soil seam)
      let matEdgeCount = 0;
      for (let k = 0; k < 4; k += 1) {
        const [dx, dz] = neighborOffsets[k];
        const nIdx = sampleIndex(vx + dx, vz + dz, gridW, wrapX, wrapZ);
        if (columns.semanticMaterialId[nIdx] !== columns.semanticMaterialId[idx]) {
          matEdgeCount += 1;
        }
      }
      const jointDarken = matEdgeCount * 0.025;
      colAo[idx] = clamp01(1.0 - occ - jointDarken);

      // Roughness: semantic profile + deterministic micro-variation (or explicit hint)
      const jitter = (hash2u(vx, vz, 317) - 0.5) * 2 * pbr.microVar;
      const baseRough = columns.roughnessHint ? columns.roughnessHint[idx] : pbr.roughness;
      colRough[idx] = clamp01(baseRough + jitter);

      // Puddle / wetness accumulation mask: higher in local height depressions & non-porous joints
      if (!sidecar.supportsWetness) {
        colPuddle[idx] = 0;
      } else {
        localAvgH /= 9;
        const depressionMm = Math.max(0, localAvgH - hC);
        const rimBowlMm = higherMeanDiff / weightSum;
        const depScore = clamp01((depressionMm * 0.65 + rimBowlMm * 0.35) / (voxelPitchMm * 0.85));
        const basePuddle = clamp01(0.08 + depScore * 0.88) * pbr.puddleAffinity;
        const hinted = columns.wetnessHint ? clamp01(columns.wetnessHint[idx]) : basePuddle;
        colPuddle[idx] = clamp01(columns.wetnessHint ? (basePuddle * 0.5 + hinted * 0.5) : basePuddle);
      }

      // Normalized relative height mapped to [0, 1]
      colNormHeight[idx] = clamp01((hC - rangeMinMm) / rangeSpanMm);
    }
  }

  // Rasterize integer-scaled texels with 1-texel crisp micro-voxel edge bevels
  const bevelStepSlope = options.bevelStepSlope ?? 0.62;
  const bevelMatJointSlope = options.bevelMatJointSlope ?? 0.24;

  for (let vz = 0; vz < gridD; vz += 1) {
    for (let vx = 0; vx < gridW; vx += 1) {
      const idx = vz * gridW + vx;
      const rgb = columns.colorHex[idx];
      const r = (rgb >> 16) & 255;
      const g = (rgb >> 8) & 255;
      const b = rgb & 255;

      const hC = columns.heightDeltaMm[idx];
      const mC = columns.semanticMaterialId[idx];

      const idxL = sampleIndex(vx - 1, vz, gridW, wrapX, wrapZ);
      const idxR = sampleIndex(vx + 1, vz, gridW, wrapX, wrapZ);
      const idxU = sampleIndex(vx, vz - 1, gridW, wrapX, wrapZ);
      const idxD = sampleIndex(vx, vz + 1, gridW, wrapX, wrapZ);

      const dL = (hC - columns.heightDeltaMm[idxL]) / voxelPitchMm; // >0 means drop-off to -X
      const dR = (hC - columns.heightDeltaMm[idxR]) / voxelPitchMm; // >0 means drop-off to +X
      const dU = (hC - columns.heightDeltaMm[idxU]) / voxelPitchMm; // >0 means drop-off to -Z
      const dD = (hC - columns.heightDeltaMm[idxD]) / voxelPitchMm; // >0 means drop-off to +Z

      const matDiffL = columns.semanticMaterialId[idxL] !== mC;
      const matDiffR = columns.semanticMaterialId[idxR] !== mC;
      const matDiffU = columns.semanticMaterialId[idxU] !== mC;
      const matDiffD = columns.semanticMaterialId[idxD] !== mC;

      const aoBase = colAo[idx];
      const roughByte = clampByte(colRough[idx] * 255);
      const puddleBase = colPuddle[idx];
      const heightByte = clampByte(colNormHeight[idx] * 255);

      for (let sy = 0; sy < texelsPerVoxel; sy += 1) {
        const py = vz * texelsPerVoxel + sy;
        const onTopEdge = sy === 0;
        const onBottomEdge = sy === texelsPerVoxel - 1;

        for (let sx = 0; sx < texelsPerVoxel; sx += 1) {
          const px = vx * texelsPerVoxel + sx;
          const onLeftEdge = sx === 0;
          const onRightEdge = sx === texelsPerVoxel - 1;
          const off = (py * resolution + px) * 4;

          // 1. Albedo (exact crisp micro-voxel color)
          albedo[off] = r;
          albedo[off + 1] = g;
          albedo[off + 2] = b;
          albedo[off + 3] = 255;

          // 2. Tangent-space Normal with 1-texel crisp voxel edge bevels
          let nx = 0;
          let ny = 0;
          let edgeCreaseAo = 1.0;

          if (onLeftEdge) {
            if (dL > 0.01) {
              nx -= Math.min(1.0, dL) * bevelStepSlope;
            } else if (dL < -0.01) {
              nx -= Math.max(-0.5, dL * 0.4) * bevelStepSlope;
              edgeCreaseAo *= 0.90;
            } else if (matDiffL) {
              nx -= bevelMatJointSlope;
            }
          }
          if (onRightEdge) {
            if (dR > 0.01) {
              nx += Math.min(1.0, dR) * bevelStepSlope;
            } else if (dR < -0.01) {
              nx += Math.max(-0.5, dR * 0.4) * bevelStepSlope;
              edgeCreaseAo *= 0.90;
            } else if (matDiffR) {
              nx += bevelMatJointSlope;
            }
          }
          if (onTopEdge) {
            if (dU > 0.01) {
              ny -= Math.min(1.0, dU) * bevelStepSlope;
            } else if (dU < -0.01) {
              ny -= Math.max(-0.5, dU * 0.4) * bevelStepSlope;
              edgeCreaseAo *= 0.90;
            } else if (matDiffU) {
              ny -= bevelMatJointSlope;
            }
          }
          if (onBottomEdge) {
            if (dD > 0.01) {
              ny += Math.min(1.0, dD) * bevelStepSlope;
            } else if (dD < -0.01) {
              ny += Math.max(-0.5, dD * 0.4) * bevelStepSlope;
              edgeCreaseAo *= 0.90;
            } else if (matDiffD) {
              ny += bevelMatJointSlope;
            }
          }

          const nz = 1.0;
          const nLen = Math.hypot(nx, ny, nz);
          const unx = nx / nLen;
          const uny = ny / nLen;
          const unz = nz / nLen;

          normal[off] = clampByte((unx * 0.5 + 0.5) * 255);
          normal[off + 1] = clampByte((uny * 0.5 + 0.5) * 255);
          normal[off + 2] = clampByte((unz * 0.5 + 0.5) * 255);
          normal[off + 3] = 255;

          // 3. ORMH (R=AO, G=Roughness, B=PuddleMask, A=RelativeHeight)
          ormh[off] = clampByte(aoBase * edgeCreaseAo * 255);
          ormh[off + 1] = roughByte;
          ormh[off + 2] = clampByte(puddleBase * 255);
          ormh[off + 3] = heightByte;
        }
      }
    }
  }

  const albedoMips = generateMipChain(albedo, resolution, resolution, { isSrgb: true });
  const normalMips = generateMipChain(normal, resolution, resolution, { isNormal: true });
  const ormhMips = generateMipChain(ormh, resolution, resolution, { isNormal: false, isSrgb: false });

  const albedoPng = encodePngRgba(resolution, resolution, albedo);
  const normalPng = encodePngRgba(resolution, resolution, normal);
  const ormhPng = encodePngRgba(resolution, resolution, ormh);

  const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

  return {
    resolution,
    texelsPerVoxel,
    mipCount: albedoMips.length,
    albedo: {
      rgba: albedo,
      png: albedoPng,
      sha256: sha256(albedoPng),
      mips: albedoMips,
    },
    normal: {
      rgba: normal,
      png: normalPng,
      sha256: sha256(normalPng),
      mips: normalMips,
    },
    ormh: {
      rgba: ormh,
      png: ormhPng,
      sha256: sha256(ormhPng),
      mips: ormhMips,
    },
  };
}
