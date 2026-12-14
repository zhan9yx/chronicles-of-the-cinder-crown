/**
 * @file scripts/art/atlas/software-ortho-baker.mjs
 * WP-04-05 Pure Node.js Deterministic Orthographic Voxel & Garment Software Baker.
 *
 * Implements the V19 Track 2 offline atlas baking pipeline without any browser
 * or WebGL context dependency:
 * - Fixed isometric orthographic camera: azimuth = 45 deg, elevation = 35.264 deg (arctan(1/sqrt(2)))
 * - Unified 3-point lighting rig (key + 30% fill + 15% rim) + 3D neighbor AO + stepped planar shading
 * - 256x256 internal supersampled Z-buffer -> 128x128 output tiles with 1px #1a1410 dark-ink outline
 * - Dual-channel garment baking: neutral linear-reference shaded base + fixed hardware (BaseColor)
 *   paired 1:1 with RGBA channel weight mask (R=primary, G=secondary, B=fixed hardware/outline, A=alpha)
 * - 2048x2048 paginated PNG atlas packing with 4px gutter (2px clamped edge-bleed extrusion per tile)
 * - Deterministic Node built-in zlib PNG encoder & decoder (zero timestamps, cross-platform SHA-256 stable)
 */

import crypto from 'node:crypto';
import zlib from 'node:zlib';

export const ORTHO_BAKE_DEFAULTS = Object.freeze({
  projection: 'orthographic',
  azimuthDeg: 45,
  elevationDeg: 35.264,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  tileGutterPx: 4,
  atlasPageSizePx: 2048,
  cameraFramingRatio: 0.80,
  safePaddingRatio: 0.08,
  neutralFabricLinearRef: 0.50,
});

// Exact isometric trigonometric constants: azimuth = 45 deg, elevation = arctan(1/sqrt(2))
const INV_SQRT2 = Math.SQRT1_2;
const INV_SQRT3 = 1 / Math.sqrt(3);
const INV_SQRT6 = 1 / Math.sqrt(6);
const SQRT_2_OVER_3 = Math.sqrt(2 / 3);

// Camera view vector in world space pointing from origin toward orthographic camera
const CAM_DIR_X = INV_SQRT3;
const CAM_DIR_Y = INV_SQRT3;
const CAM_DIR_Z = INV_SQRT3;

// Dark-ink 1px outer silhouette outline (#1a1410)
const OUTLINE_SRGB = Object.freeze([26, 20, 16]);

// Material constants matching VoxelIsometricIconRenderer.js
const ITEM_MAT_GLOSSY = 1;
const ITEM_MAT_METAL = 2;
const ITEM_MAT_GLASS = 3;
const ITEM_MAT_EMISSIVE = 4;
const ITEM_MAT_STEAM = 5;

function normalizeVec3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return Object.freeze([x / len, y / len, z / len]);
}

// Unified 3-point directional lighting rig (Remediation Plan 3.4: Key + 30% Fill + 15% Rim)
const KEY_LIGHT_DIR = normalizeVec3(-0.38, 0.80, 0.46);
const FILL_LIGHT_DIR = normalizeVec3(0.82, 0.24, 0.52);
const RIM_LIGHT_DIR = normalizeVec3(-0.42, 0.68, -0.60);
const HALF_VEC_KEY = normalizeVec3(
  KEY_LIGHT_DIR[0] + CAM_DIR_X,
  KEY_LIGHT_DIR[1] + CAM_DIR_Y,
  KEY_LIGHT_DIR[2] + CAM_DIR_Z
);

const KEY_INTENSITY = 0.86;
const FILL_INTENSITY = KEY_INTENSITY * 0.30;
const RIM_INTENSITY = KEY_INTENSITY * 0.15;

// Precomputed sRGB <-> Linear LUTs
const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const c = i / 255;
  SRGB_TO_LINEAR_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

const LINEAR_TO_SRGB_LUT_SIZE = 4096;
const LINEAR_TO_SRGB_LUT = new Uint8Array(LINEAR_TO_SRGB_LUT_SIZE + 1);
for (let i = 0; i <= LINEAR_TO_SRGB_LUT_SIZE; i += 1) {
  const lin = i / LINEAR_TO_SRGB_LUT_SIZE;
  const s = lin <= 0.0031308 ? lin * 12.92 : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
  LINEAR_TO_SRGB_LUT[i] = Math.max(0, Math.min(255, Math.round(s * 255)));
}

export function srgbByteToLinear(u8) {
  return SRGB_TO_LINEAR_LUT[u8 & 255];
}

export function linearToSrgbByte(lin) {
  if (!(lin > 0)) return 0;
  if (lin >= 1) return 255;
  return LINEAR_TO_SRGB_LUT[Math.round(lin * LINEAR_TO_SRGB_LUT_SIZE)];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Projects a 3D world point (x, y, z) onto orthographic camera plane (u, v, depth).
 * u increases right, v increases downward, depth increases toward camera.
 */
export function projectOrthoPoint(x, y, z) {
  const u = (x - z) * INV_SQRT2;
  const v = (x + z) * INV_SQRT6 - y * SQRT_2_OVER_3;
  const depth = (x + y + z) * INV_SQRT3;
  return [u, v, depth];
}

/**
 * Evaluates unified 3-point directional lighting RGB multipliers for a stepped face normal.
 */
export function evaluateThreePointLighting(nx, ny, nz, metalness = 0, roughness = 0.8) {
  const ndlKey = Math.max(0, nx * KEY_LIGHT_DIR[0] + ny * KEY_LIGHT_DIR[1] + nz * KEY_LIGHT_DIR[2]);
  const ndlFill = Math.max(0, nx * FILL_LIGHT_DIR[0] + ny * FILL_LIGHT_DIR[1] + nz * FILL_LIGHT_DIR[2]);
  const ndlRim = Math.max(0, nx * RIM_LIGHT_DIR[0] + ny * RIM_LIGHT_DIR[1] + nz * RIM_LIGHT_DIR[2]);

  const ambY = 0.5 + 0.5 * ny;
  const ambR = 0.30 + 0.07 * ambY;
  const ambG = 0.31 + 0.07 * ambY;
  const ambB = 0.35 + 0.06 * ambY;

  let lightR = ambR + ndlKey * KEY_INTENSITY * 1.03 + ndlFill * FILL_INTENSITY * 0.93 + ndlRim * RIM_INTENSITY * 1.02;
  let lightG = ambG + ndlKey * KEY_INTENSITY * 1.00 + ndlFill * FILL_INTENSITY * 0.97 + ndlRim * RIM_INTENSITY * 1.01;
  let lightB = ambB + ndlKey * KEY_INTENSITY * 0.95 + ndlFill * FILL_INTENSITY * 1.05 + ndlRim * RIM_INTENSITY * 0.99;

  if (metalness > 0.25 || roughness < 0.45) {
    const ndh = Math.max(0, nx * HALF_VEC_KEY[0] + ny * HALF_VEC_KEY[1] + nz * HALF_VEC_KEY[2]);
    const shininess = roughness < 0.3 ? 18 : 9;
    const spec = Math.pow(ndh, shininess) * (0.22 + 0.32 * metalness);
    lightR += spec * 1.04;
    lightG += spec * 1.01;
    lightB += spec * 0.96;
  }

  return [lightR, lightG, lightB];
}

/* ============================================================================
 * 1. 616 BENCHMARK ITEM VOXEL VOLUME ORTHOGRAPHIC BAKER (256 -> 128 RGBA)
 * ========================================================================== */

function computeItemFaceAO(vol, x, y, z, faceAxis) {
  let occ = 0;
  if (faceAxis === 'top') {
    if (vol.isOpaque(x - 1, y + 1, z)) occ += 1;
    if (vol.isOpaque(x + 1, y + 1, z)) occ += 1;
    if (vol.isOpaque(x, y + 1, z - 1)) occ += 1;
    if (vol.isOpaque(x, y + 1, z + 1)) occ += 1;
    if (vol.isOpaque(x - 1, y + 1, z - 1)) occ += 0.5;
    if (vol.isOpaque(x + 1, y + 1, z + 1)) occ += 0.5;
  } else if (faceAxis === 'leftZ') {
    if (vol.isOpaque(x, y - 1, z + 1)) occ += 1.1;
    if (vol.isOpaque(x, y + 1, z + 1)) occ += 0.9;
    if (vol.isOpaque(x - 1, y, z + 1)) occ += 0.85;
    if (vol.isOpaque(x + 1, y, z + 1)) occ += 0.85;
  } else {
    if (vol.isOpaque(x + 1, y - 1, z)) occ += 1.1;
    if (vol.isOpaque(x + 1, y + 1, z)) occ += 0.9;
    if (vol.isOpaque(x + 1, y, z - 1)) occ += 0.85;
    if (vol.isOpaque(x + 1, y, z + 1)) occ += 0.85;
  }
  return clamp(1.0 - occ * 0.088, 0.54, 1.0);
}

function rasterizeConvexQuadZ(
  colorLinBuf,
  alphaBuf,
  zBuf,
  res,
  pts,
  depths,
  linR,
  linG,
  linB,
  alpha01,
  bevelLin = null,
  writeDepth = true
) {
  // Split quad [0, 1, 2, 3] into triangles (0, 1, 2) and (0, 2, 3)
  const tris = [
    [0, 1, 2],
    [0, 2, 3],
  ];
  let qMinY = Infinity;
  let qMaxY = -Infinity;
  for (let i = 0; i < 4; i += 1) {
    if (pts[i][1] < qMinY) qMinY = pts[i][1];
    if (pts[i][1] > qMaxY) qMaxY = pts[i][1];
  }
  const bevelBandPx = Math.max(1.3, (qMaxY - qMinY) * 0.16);

  for (const [i0, i1, i2] of tris) {
    const x0 = pts[i0][0];
    const y0 = pts[i0][1];
    const x1 = pts[i1][0];
    const y1 = pts[i1][1];
    const x2 = pts[i2][0];
    const y2 = pts[i2][1];

    const area = (x2 - x1) * (y0 - y1) - (y2 - y1) * (x0 - x1);
    if (Math.abs(area) < 1e-5) continue;
    const invArea = 1 / area;

    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(res - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(res - 1, Math.ceil(Math.max(y0, y1, y2)));

    const d0 = depths[i0];
    const d1 = depths[i1];
    const d2 = depths[i2];

    for (let py = minY; py <= maxY; py += 1) {
      const sy = py + 0.5;
      const isBevelRow = bevelLin !== null && sy <= qMinY + bevelBandPx;
      const cR = isBevelRow ? bevelLin[0] : linR;
      const cG = isBevelRow ? bevelLin[1] : linG;
      const cB = isBevelRow ? bevelLin[2] : linB;

      for (let px = minX; px <= maxX; px += 1) {
        const sx = px + 0.5;
        const w0 = ((x2 - x1) * (sy - y1) - (y2 - y1) * (sx - x1)) * invArea;
        if (w0 < -1e-4) continue;
        const w1 = ((x0 - x2) * (sy - y2) - (y0 - y2) * (sx - x2)) * invArea;
        if (w1 < -1e-4) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-4) continue;

        const pIdx = py * res + px;
        const depth = w0 * d0 + w1 * d1 + w2 * d2;

        if (writeDepth && alpha01 >= 0.94) {
          if (depth < zBuf[pIdx] - 1e-4) continue;
          zBuf[pIdx] = depth;
          const cIdx = pIdx * 3;
          colorLinBuf[cIdx] = cR;
          colorLinBuf[cIdx + 1] = cG;
          colorLinBuf[cIdx + 2] = cB;
          alphaBuf[pIdx] = alpha01;
        } else {
          if (depth < zBuf[pIdx] - 1e-4) continue;
          const cIdx = pIdx * 3;
          const dstA = alphaBuf[pIdx];
          const outA = alpha01 + dstA * (1 - alpha01);
          if (outA > 1e-5) {
            colorLinBuf[cIdx] = (cR * alpha01 + colorLinBuf[cIdx] * dstA * (1 - alpha01)) / outA;
            colorLinBuf[cIdx + 1] = (cG * alpha01 + colorLinBuf[cIdx + 1] * dstA * (1 - alpha01)) / outA;
            colorLinBuf[cIdx + 2] = (cB * alpha01 + colorLinBuf[cIdx + 2] * dstA * (1 - alpha01)) / outA;
            alphaBuf[pIdx] = outA;
          }
        }
      }
    }
  }
}

function downsample2x2AndCompositeOutline(
  solidLin,
  solidAlpha,
  shadowAlphaHi,
  bakeRes,
  outSize,
  maskChannelsHi = null
) {
  const ratio = Math.max(1, Math.round(bakeRes / outSize));
  const invSamples = 1 / (ratio * ratio);

  const solidRgba = new Uint8Array(outSize * outSize * 4);
  const shadowAlpha = new Uint8Array(outSize * outSize);
  const maskOut = maskChannelsHi ? new Uint8Array(outSize * outSize * 4) : null;

  for (let oy = 0; oy < outSize; oy += 1) {
    for (let ox = 0; ox < outSize; ox += 1) {
      let sumA = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let sumSh = 0;
      let sumMR = 0;
      let sumMG = 0;
      let sumMB = 0;

      for (let dy = 0; dy < ratio; dy += 1) {
        const hy = oy * ratio + dy;
        for (let dx = 0; dx < ratio; dx += 1) {
          const hx = ox * ratio + dx;
          const hIdx = hy * bakeRes + hx;
          const a = solidAlpha[hIdx];
          sumSh += shadowAlphaHi[hIdx];
          if (a > 0) {
            sumA += a;
            const cIdx = hIdx * 3;
            sumR += solidLin[cIdx] * a;
            sumG += solidLin[cIdx + 1] * a;
            sumB += solidLin[cIdx + 2] * a;
            if (maskChannelsHi) {
              const mIdx = hIdx * 3;
              sumMR += maskChannelsHi[mIdx] * a;
              sumMG += maskChannelsHi[mIdx + 1] * a;
              sumMB += maskChannelsHi[mIdx + 2] * a;
            }
          }
        }
      }

      const oIdx = oy * outSize + ox;
      const o4 = oIdx * 4;
      shadowAlpha[oIdx] = Math.min(255, Math.round(sumSh * invSamples * 255));

      if (sumA > 1e-5) {
        const avgA = clamp(sumA * invSamples, 0, 1);
        solidRgba[o4] = linearToSrgbByte(sumR / sumA);
        solidRgba[o4 + 1] = linearToSrgbByte(sumG / sumA);
        solidRgba[o4 + 2] = linearToSrgbByte(sumB / sumA);
        solidRgba[o4 + 3] = Math.round(avgA * 255);

        if (maskOut) {
          maskOut[o4] = clamp(Math.round((sumMR / sumA) * 255), 0, 255);
          maskOut[o4 + 1] = clamp(Math.round((sumMG / sumA) * 255), 0, 255);
          maskOut[o4 + 2] = clamp(Math.round((sumMB / sumA) * 255), 0, 255);
          maskOut[o4 + 3] = solidRgba[o4 + 3];
        }
      }
    }
  }

  // Final output buffers: shadow -> 1px dark-ink outline (#1a1410) -> shaded solid silhouette
  const outRgba = new Uint8Array(outSize * outSize * 4);
  const finalMask = maskOut ? new Uint8Array(outSize * outSize * 4) : null;

  let nonTransparentPixels = 0;
  let primaryMaskPixels = 0;
  let secondaryMaskPixels = 0;
  let fixedHardwarePixels = 0;

  for (let py = 0; py < outSize; py += 1) {
    for (let px = 0; px < outSize; px += 1) {
      const idx = py * outSize + px;
      const i4 = idx * 4;
      const sA = solidRgba[i4 + 3];

      // Check 4-neighbor solid touch for crisp 1px dark-ink outline
      let isOutline = false;
      if (sA < 132) {
        if (
          (px > 0 && solidRgba[i4 - 4 + 3] >= 132) ||
          (px + 1 < outSize && solidRgba[i4 + 4 + 3] >= 132) ||
          (py > 0 && solidRgba[i4 - outSize * 4 + 3] >= 132) ||
          (py + 1 < outSize && solidRgba[i4 + outSize * 4 + 3] >= 132)
        ) {
          isOutline = true;
        }
      }

      // Layer 1: ground contact shadow
      let dstR = 0;
      let dstG = 0;
      let dstB = 0;
      let dstA = 0;
      const shA = shadowAlpha[idx];
      if (shA > 0) {
        dstR = 14;
        dstG = 10;
        dstB = 8;
        dstA = shA / 255;
      }

      // Layer 2: 1px #1a1410 dark-ink outline
      if (isOutline) {
        dstR = OUTLINE_SRGB[0];
        dstG = OUTLINE_SRGB[1];
        dstB = OUTLINE_SRGB[2];
        dstA = 1.0;
      }

      // Layer 3: solid shaded voxel pixel
      if (sA > 0) {
        const srcA = sA / 255;
        const outA = srcA + dstA * (1 - srcA);
        if (outA > 1e-5) {
          dstR = (solidRgba[i4] * srcA + dstR * dstA * (1 - srcA)) / outA;
          dstG = (solidRgba[i4 + 1] * srcA + dstG * dstA * (1 - srcA)) / outA;
          dstB = (solidRgba[i4 + 2] * srcA + dstB * dstA * (1 - srcA)) / outA;
          dstA = outA;
        }
      }

      const finalAlphaByte = clamp(Math.round(dstA * 255), 0, 255);
      if (finalAlphaByte > 0) {
        outRgba[i4] = clamp(Math.round(dstR), 0, 255);
        outRgba[i4 + 1] = clamp(Math.round(dstG), 0, 255);
        outRgba[i4 + 2] = clamp(Math.round(dstB), 0, 255);
        outRgba[i4 + 3] = finalAlphaByte;
        nonTransparentPixels += 1;
      }

      if (finalMask && finalAlphaByte > 0) {
        if (sA >= 132) {
          // Interior solid pixel: carry exact supersampled primary/secondary/fixed weights
          finalMask[i4] = maskOut[i4];
          finalMask[i4 + 1] = maskOut[i4 + 1];
          finalMask[i4 + 2] = maskOut[i4 + 2];
          finalMask[i4 + 3] = finalAlphaByte;
        } else if (isOutline) {
          // Outline pixel: 100% fixed ink protection (R=0, G=0, B=255) so dye never stains outline!
          finalMask[i4] = 0;
          finalMask[i4 + 1] = 0;
          finalMask[i4 + 2] = 255;
          finalMask[i4 + 3] = finalAlphaByte;
        } else if (sA > 0) {
          // Anti-aliased edge pixel blended over shadow
          const frac = sA / 255;
          finalMask[i4] = Math.round(maskOut[i4] * frac);
          finalMask[i4 + 1] = Math.round(maskOut[i4 + 1] * frac);
          finalMask[i4 + 2] = Math.round(maskOut[i4 + 2] * frac + (1 - frac) * 255);
          finalMask[i4 + 3] = finalAlphaByte;
        } else {
          // Pure contact shadow pixel: R=0, G=0, B=255 (preserve dark shadow RGB untouched)
          finalMask[i4] = 0;
          finalMask[i4 + 1] = 0;
          finalMask[i4 + 2] = 255;
          finalMask[i4 + 3] = finalAlphaByte;
        }

        if (finalMask[i4] >= 64) primaryMaskPixels += 1;
        if (finalMask[i4 + 1] >= 64) secondaryMaskPixels += 1;
        if (finalMask[i4 + 2] >= 128 && sA >= 132) fixedHardwarePixels += 1;
      }
    }
  }

  return {
    rgba: outRgba,
    maskRgba: finalMask,
    width: outSize,
    height: outSize,
    nonTransparentPixels,
    fillRatio: Number((nonTransparentPixels / (outSize * outSize)).toFixed(4)),
    primaryMaskPixels,
    secondaryMaskPixels,
    fixedHardwarePixels,
  };
}

/**
 * Bakes a 3D VoxelVolume3D item icon under the unified 45 deg / 35.264 deg orthographic camera.
 */
export function bakeItemVoxelVolumeTile(vol, recipe = {}) {
  const bakeRes = Number(recipe.bakeResolutionPx || ORTHO_BAKE_DEFAULTS.bakeResolutionPx);
  const outSize = Number(recipe.outputSizePx || ORTHO_BAKE_DEFAULTS.outputSizePx);
  const framingRatio = Number(recipe.cameraFramingRatio || ORTHO_BAKE_DEFAULTS.cameraFramingRatio);

  const stats = vol.getOccupiedStats();
  if (!stats || stats.count === 0) {
    return {
      rgba: new Uint8Array(outSize * outSize * 4),
      width: outSize,
      height: outSize,
      nonTransparentPixels: 0,
      fillRatio: 0,
      voxelCount: 0,
    };
  }

  // Compute exact orthographic 2D bounding envelope across all occupied 3D voxels
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;

  for (const v of stats.voxels) {
    const corners = [
      projectOrthoPoint(v.x, v.y, v.z),
      projectOrthoPoint(v.x + 1, v.y, v.z),
      projectOrthoPoint(v.x, v.y + 1, v.z),
      projectOrthoPoint(v.x, v.y, v.z + 1),
      projectOrthoPoint(v.x + 1, v.y + 1, v.z),
      projectOrthoPoint(v.x + 1, v.y, v.z + 1),
      projectOrthoPoint(v.x, v.y + 1, v.z + 1),
      projectOrthoPoint(v.x + 1, v.y + 1, v.z + 1),
    ];
    for (const [u, pv] of corners) {
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (pv < minV) minV = pv;
      if (pv > maxV) maxV = pv;
    }
  }

  const spanU = Math.max(1.5, maxU - minU);
  const spanV = Math.max(1.5, maxV - minV);
  const midU = (minU + maxU) * 0.5;
  const midV = (minV + maxV) * 0.5;

  // Slender diagonal items (swords, wands, rods) get slight framing boost within safe padding
  const aspect = Math.max(spanU / spanV, spanV / spanU);
  const effectiveFraming = clamp(framingRatio * (aspect > 1.65 ? 1.06 : 1.0), 0.70, 0.84);
  const scale = Math.min((bakeRes * effectiveFraming) / spanU, (bakeRes * effectiveFraming) / spanV);

  const cx = bakeRes * 0.5 - midU * scale;
  const cy = bakeRes * 0.5 - midV * scale;

  const projectScreen = (x, y, z) => {
    const [u, v, d] = projectOrthoPoint(x, y, z);
    return [cx + u * scale, cy + v * scale, d];
  };

  const totalHi = bakeRes * bakeRes;
  const solidLin = new Float32Array(totalHi * 3);
  const solidAlpha = new Float32Array(totalHi);
  const shadowAlphaHi = new Float32Array(totalHi);
  const zBuf = new Float32Array(totalHi);
  zBuf.fill(-1e9);

  // 1. Soft ground contact shadow beneath occupied (x, z) columns
  const colSeen = new Set();
  const shadowY = stats.minY;
  const shZ = new Float32Array(totalHi);
  shZ.fill(-1e9);
  const shDummyColor = new Float32Array(totalHi * 3);

  for (const v of stats.voxels) {
    if (v.mat === ITEM_MAT_STEAM) continue;
    const key = (v.x << 6) | v.z;
    if (colSeen.has(key)) continue;
    colSeen.add(key);
    const p0 = projectScreen(v.x - 0.14, shadowY, v.z - 0.14);
    const p1 = projectScreen(v.x + 1.14, shadowY, v.z - 0.14);
    const p2 = projectScreen(v.x + 1.14, shadowY, v.z + 1.14);
    const p3 = projectScreen(v.x - 0.14, shadowY, v.z + 1.14);
    rasterizeConvexQuadZ(
      shDummyColor,
      shadowAlphaHi,
      shZ,
      bakeRes,
      [
        [p0[0], p0[1] + 2.5],
        [p1[0], p1[1] + 2.5],
        [p2[0], p2[1] + 2.5],
        [p3[0], p3[1] + 2.5],
      ],
      [0, 0, 0, 0],
      0,
      0,
      0,
      0.30,
      null,
      true
    );
  }

  // Precompute 3-point lighting vectors for the 3 visible orthographic voxel normals
  const lightTop = evaluateThreePointLighting(0, 1, 0, 0.1, 0.7);
  const lightLeftZ = evaluateThreePointLighting(0, 0, 1, 0.1, 0.7);
  const lightRightX = evaluateThreePointLighting(1, 0, 0, 0.1, 0.7);

  // Sort back-to-front so translucent glass/steam blend cleanly over opaque Z-buffered surfaces
  const sorted = stats.voxels.slice().sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z));

  for (const v of sorted) {
    const isSteam = v.mat === ITEM_MAT_STEAM;
    const isGlass = v.mat === ITEM_MAT_GLASS;
    const isMetal = v.mat === ITEM_MAT_METAL;
    const isGlossy = v.mat === ITEM_MAT_GLOSSY;
    const isEmissive = v.mat === ITEM_MAT_EMISSIVE;

    const visTop = isSteam || isGlass || !vol.isOpaque(v.x, v.y + 1, v.z);
    const visLeft = isSteam || isGlass || !vol.isOpaque(v.x, v.y, v.z + 1);
    const visRight = isSteam || isGlass || !vol.isOpaque(v.x + 1, v.y, v.z);
    if (!visTop && !visLeft && !visRight) continue;

    const baseLinR = srgbByteToLinear(v.r);
    const baseLinG = srgbByteToLinear(v.g);
    const baseLinB = srgbByteToLinear(v.b);
    const alpha01 = clamp(v.a / 255, 0, 1);

    const x = v.x;
    const y = v.y;
    const z = v.z;

    const tBack = projectScreen(x, y + 1, z);
    const tRight = projectScreen(x + 1, y + 1, z);
    const tFront = projectScreen(x + 1, y + 1, z + 1);
    const tLeft = projectScreen(x, y + 1, z + 1);
    const bRight = projectScreen(x + 1, y, z);
    const bFront = projectScreen(x + 1, y, z + 1);
    const bLeft = projectScreen(x, y, z + 1);

    const shadeFace = (lVec, ao, withBevel) => {
      let mR = lVec[0] * ao;
      let mG = lVec[1] * ao;
      let mB = lVec[2] * ao;
      if (isEmissive) {
        mR = Math.max(mR, 1.28);
        mG = Math.max(mG, 1.24);
        mB = Math.max(mB, 1.20);
      } else if (isMetal) {
        mR *= 1.12;
        mG *= 1.10;
        mB *= 1.08;
      } else if (isGlossy) {
        mR *= 1.06;
        mG *= 1.05;
        mB *= 1.04;
      }
      const fR = clamp(baseLinR * mR, 0, 1);
      const fG = clamp(baseLinG * mG, 0, 1);
      const fB = clamp(baseLinB * mB, 0, 1);
      if (!withBevel) return { fR, fG, fB, bevel: null };
      const gain = isMetal || isGlossy || isGlass || isEmissive ? 1.28 : 1.16;
      const add = isMetal || isGlossy ? 0.045 : 0.022;
      return {
        fR,
        fG,
        fB,
        bevel: [clamp(fR * gain + add, 0, 1), clamp(fG * gain + add, 0, 1), clamp(fB * gain + add * 0.85, 0, 1)],
      };
    };

    if (visLeft) {
      const ao = isSteam ? 1.0 : computeItemFaceAO(vol, x, y, z, 'leftZ');
      const sh = shadeFace(lightLeftZ, ao, visTop && !isSteam);
      rasterizeConvexQuadZ(
        solidLin,
        solidAlpha,
        zBuf,
        bakeRes,
        [tLeft, tFront, bFront, bLeft],
        [tLeft[2], tFront[2], bFront[2], bLeft[2]],
        sh.fR,
        sh.fG,
        sh.fB,
        alpha01,
        sh.bevel,
        !isSteam && !isGlass
      );
    }

    if (visRight) {
      const ao = isSteam ? 1.0 : computeItemFaceAO(vol, x, y, z, 'rightX');
      const sh = shadeFace(lightRightX, ao, false);
      rasterizeConvexQuadZ(
        solidLin,
        solidAlpha,
        zBuf,
        bakeRes,
        [tFront, tRight, bRight, bFront],
        [tFront[2], tRight[2], bRight[2], bFront[2]],
        sh.fR,
        sh.fG,
        sh.fB,
        alpha01,
        null,
        !isSteam && !isGlass
      );
    }

    if (visTop) {
      const ao = isSteam ? 1.0 : computeItemFaceAO(vol, x, y, z, 'top');
      const sh = shadeFace(lightTop, ao, (visLeft || visRight) && !isSteam);
      rasterizeConvexQuadZ(
        solidLin,
        solidAlpha,
        zBuf,
        bakeRes,
        [tBack, tRight, tFront, tLeft],
        [tBack[2], tRight[2], tFront[2], tLeft[2]],
        sh.fR,
        sh.fG,
        sh.fB,
        alpha01,
        sh.bevel,
        !isSteam && !isGlass
      );
    }
  }

  const res = downsample2x2AndCompositeOutline(solidLin, solidAlpha, shadowAlphaHi, bakeRes, outSize, null);
  return {
    ...res,
    voxelCount: stats.count,
  };
}

/* ============================================================================
 * 2. 140 GARMENT 3D STEPPED MICRO-VOXEL & DUAL-CHANNEL DYE MASK BAKER
 * ========================================================================== */

function resolvePartDisplayTransform(slotId, partName, targetPivot) {
  if (slotId === 'cloak_backpiece' || targetPivot === 'capePivot') {
    // Rotate dorsal backpieces/baskets/lutes/cloaks 180 deg around Y so the sculpted back faces the ortho camera
    return { tx: 0, ty: 0, tz: 0, rotZ: 0, flipY180: true };
  }
  if (targetPivot === 'leftArmPivot' || partName === 'leftSleeveMesh') {
    return { tx: -0.245, ty: 0.525, tz: 0.0, rotZ: -0.175, flipY180: false };
  }
  if (targetPivot === 'rightArmPivot' || partName === 'rightSleeveMesh') {
    return { tx: 0.275, ty: 0.525, tz: 0.0, rotZ: 0.175, flipY180: false };
  }
  if (slotId === 'footwear_shoes') {
    if (targetPivot === 'leftLegPivot' || partName === 'leftBootMesh') {
      return { tx: -0.125, ty: 0.0, tz: 0.045, rotZ: 0, flipY180: false };
    }
    if (targetPivot === 'rightLegPivot' || partName === 'rightBootMesh') {
      return { tx: 0.135, ty: 0.0, tz: -0.045, rotZ: 0, flipY180: false };
    }
  }
  if (targetPivot === 'leftLegPivot' || partName === 'leftTrouserMesh') {
    return { tx: -0.105, ty: 0.025, tz: 0.012, rotZ: 0, flipY180: false };
  }
  if (targetPivot === 'rightLegPivot' || partName === 'rightTrouserMesh') {
    return { tx: 0.135, ty: 0.025, tz: -0.012, rotZ: 0, flipY180: false };
  }
  return { tx: 0, ty: 0, tz: 0, rotZ: 0, flipY180: false };
}

function transformPoint3(x, y, z, xf) {
  let px = x;
  let py = y;
  let pz = z;
  if (xf.rotZ !== 0) {
    const c = Math.cos(xf.rotZ);
    const s = Math.sin(xf.rotZ);
    const nx = px * c - py * s;
    const ny = px * s + py * c;
    px = nx;
    py = ny;
  }
  if (xf.flipY180) {
    px = -px;
    pz = -pz;
  }
  return [px + xf.tx, py + xf.ty, pz + xf.tz];
}

function transformNormal3(nx, ny, nz, xf) {
  let vx = nx;
  let vy = ny;
  let vz = nz;
  if (xf.rotZ !== 0) {
    const c = Math.cos(xf.rotZ);
    const s = Math.sin(xf.rotZ);
    const rx = vx * c - vy * s;
    const ry = vx * s + vy * c;
    vx = rx;
    vy = ry;
  }
  if (xf.flipY180) {
    vx = -vx;
    vz = -vz;
  }
  return normalizeVec3(vx, vy, vz);
}

/**
 * Bakes a 3D garment's compiled stepped micro-voxel parts into:
 * - `rgba`: 128x128 BaseColor RGBA8 (neutral lit fabric reference + true fixed hardware colors + 1px dark-ink outline)
 * - `maskRgba`: 128x128 DyeMask RGBA8 (R=primary fabric weight, G=secondary accent weight, B=fixed hardware/outline weight, A=alpha)
 */
export function bakeGarmentDualChannelTiles(partSpecs, descriptor, recipe = {}) {
  const bakeRes = Number(recipe.bakeResolutionPx || ORTHO_BAKE_DEFAULTS.bakeResolutionPx);
  const outSize = Number(recipe.outputSizePx || ORTHO_BAKE_DEFAULTS.outputSizePx);
  const framingRatio = clamp(
    Number(recipe.cameraFramingRatio || ORTHO_BAKE_DEFAULTS.cameraFramingRatio),
    0.72,
    0.84
  );
  const neutralRefLin = Number(ORTHO_BAKE_DEFAULTS.neutralFabricLinearRef);

  const slotId = descriptor.slotId || descriptor.slot;
  const triangles = [];

  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  let minWorldY = Infinity;

  for (const spec of partSpecs) {
    const geom = spec.geometry;
    const posAttr = geom.getAttribute('position');
    const normAttr = geom.getAttribute('normal');
    const cavAttr = geom.getAttribute('aCavity');
    const metalAttr = geom.getAttribute('aMetal');
    const roughAttr = geom.getAttribute('aRoughness');
    const indexAttr = geom.getIndex();
    const bakeData = geom.userData?.dyeBakeData;
    if (!posAttr || !indexAttr || !bakeData) continue;

    const posArr = posAttr.array;
    const normArr = normAttr.array;
    const cavArr = cavAttr ? cavAttr.array : null;
    const metalArr = metalAttr ? metalAttr.array : null;
    const roughArr = roughAttr ? roughAttr.array : null;
    const idxArr = indexAttr.array;
    const { channels, shadeFactors, fixedLinColors } = bakeData;

    const xf = resolvePartDisplayTransform(slotId, spec.partName, spec.targetPivot);

    // Pre-transform all vertices of this part
    const vCount = posAttr.count;
    const projU = new Float32Array(vCount);
    const projV = new Float32Array(vCount);
    const projD = new Float32Array(vCount);
    const worldX = new Float32Array(vCount);
    const worldY = new Float32Array(vCount);
    const worldZ = new Float32Array(vCount);

    for (let vi = 0; vi < vCount; vi += 1) {
      const i3 = vi * 3;
      const [wx, wy, wz] = transformPoint3(posArr[i3], posArr[i3 + 1], posArr[i3 + 2], xf);
      worldX[vi] = wx;
      worldY[vi] = wy;
      worldZ[vi] = wz;
      if (wy < minWorldY) minWorldY = wy;

      const [u, v, d] = projectOrthoPoint(wx, wy, wz);
      projU[vi] = u;
      projV[vi] = v;
      projD[vi] = d;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }

    for (let ti = 0; ti < idxArr.length; ti += 3) {
      const a = idxArr[ti];
      const b = idxArr[ti + 1];
      const c = idxArr[ti + 2];

      const a3 = a * 3;
      const [nx, ny, nz] = transformNormal3(normArr[a3], normArr[a3 + 1], normArr[a3 + 2], xf);
      const metal = metalArr ? metalArr[a] : 0;
      const rough = roughArr ? roughArr[a] : 0.82;
      const ch = channels[a];

      // Determine whether camera sees front face or recessed inner lining (e.g. open collar / basket / cuff)
      const facingDot = nx * CAM_DIR_X + ny * CAM_DIR_Y + nz * CAM_DIR_Z;
      const effNormal = facingDot < -0.02 ? [-nx, -ny, -nz] : [nx, ny, nz];
      const interiorDim = facingDot < -0.02 ? 0.76 : 1.0;

      const light = evaluateThreePointLighting(effNormal[0], effNormal[1], effNormal[2], metal, rough);

      // Per-vertex AO + weave tone (stored in shadeFactors / aCavity)
      const cavA = cavArr ? cavArr[a] : 1.0;
      const cavB = cavArr ? cavArr[b] : 1.0;
      const cavC = cavArr ? cavArr[c] : 1.0;

      // Recover weave micro-tone from shadeFactors relative to cavity so weave texture carries over
      const weaveA = clamp((shadeFactors[a3] + shadeFactors[a3 + 1] + shadeFactors[a3 + 2]) / (3 * Math.max(0.25, cavA)), 0.78, 1.24);
      const weaveB = clamp((shadeFactors[b * 3] + shadeFactors[b * 3 + 1] + shadeFactors[b * 3 + 2]) / (3 * Math.max(0.25, cavB)), 0.78, 1.24);
      const weaveC = clamp((shadeFactors[c * 3] + shadeFactors[c * 3 + 1] + shadeFactors[c * 3 + 2]) / (3 * Math.max(0.25, cavC)), 0.78, 1.24);

      const modA = cavA * weaveA * interiorDim;
      const modB = cavB * weaveB * interiorDim;
      const modC = cavC * weaveC * interiorDim;

      let baseR = neutralRefLin;
      let baseG = neutralRefLin;
      let baseB = neutralRefLin;
      let mR = 0;
      let mG = 0;
      let mB = 0;

      if (ch === 0) {
        // DYE_CHANNEL_HARDWARE_FIXED (buckles, clasps, lenses, wood frames, soles)
        baseR = fixedLinColors[a3];
        baseG = fixedLinColors[a3 + 1];
        baseB = fixedLinColors[a3 + 2];
        mB = 1.0;
      } else if (ch === 1) {
        // DYE_CHANNEL_PRIMARY
        mR = 1.0;
      } else {
        // DYE_CHANNEL_ACCENT (2)
        mG = 1.0;
      }

      triangles.push({
        u0: projU[a],
        v0: projV[a],
        d0: projD[a],
        u1: projU[b],
        v1: projV[b],
        d1: projD[b],
        u2: projU[c],
        v2: projV[c],
        d2: projD[c],
        wx0: worldX[a],
        wz0: worldZ[a],
        wx1: worldX[b],
        wz1: worldZ[b],
        wx2: worldX[c],
        wz2: worldZ[c],
        colR: baseR * light[0],
        colG: baseG * light[1],
        colB: baseB * light[2],
        modA,
        modB,
        modC,
        mR,
        mG,
        mB,
      });
    }
  }

  if (triangles.length === 0) {
    return {
      rgba: new Uint8Array(outSize * outSize * 4),
      maskRgba: new Uint8Array(outSize * outSize * 4),
      width: outSize,
      height: outSize,
      nonTransparentPixels: 0,
      fillRatio: 0,
      primaryMaskPixels: 0,
      secondaryMaskPixels: 0,
      fixedHardwarePixels: 0,
      triangleCount: 0,
    };
  }

  const spanU = Math.max(0.06, maxU - minU);
  const spanV = Math.max(0.06, maxV - minV);
  const midU = (minU + maxU) * 0.5;
  const midV = (minV + maxV) * 0.5;
  const scale = Math.min((bakeRes * framingRatio) / spanU, (bakeRes * framingRatio) / spanV);

  const cx = bakeRes * 0.5 - midU * scale;
  const cy = bakeRes * 0.5 - midV * scale;

  const totalHi = bakeRes * bakeRes;
  const solidLin = new Float32Array(totalHi * 3);
  const solidAlpha = new Float32Array(totalHi);
  const maskHi = new Float32Array(totalHi * 3);
  const shadowAlphaHi = new Float32Array(totalHi);
  const zBuf = new Float32Array(totalHi);
  zBuf.fill(-1e9);

  // Project soft ground contact shadow at minWorldY
  const shZ = new Float32Array(totalHi);
  shZ.fill(-1e9);
  const shDummy = new Float32Array(totalHi * 3);
  for (let i = 0; i < triangles.length; i += 2) {
    const t = triangles[i];
    const s0 = projectOrthoPoint(t.wx0, minWorldY, t.wz0);
    const s1 = projectOrthoPoint(t.wx1, minWorldY, t.wz1);
    const s2 = projectOrthoPoint(t.wx2, minWorldY, t.wz2);
    rasterizeConvexQuadZ(
      shDummy,
      shadowAlphaHi,
      shZ,
      bakeRes,
      [
        [cx + s0[0] * scale, cy + s0[1] * scale + 3.0],
        [cx + s1[0] * scale, cy + s1[1] * scale + 3.0],
        [cx + s2[0] * scale, cy + s2[1] * scale + 3.0],
        [cx + s2[0] * scale, cy + s2[1] * scale + 3.0],
      ],
      [0, 0, 0, 0],
      0,
      0,
      0,
      0.24,
      null,
      true
    );
  }

  // Z-buffered high-res rasterization of all stepped micro-voxel triangles
  for (const t of triangles) {
    const x0 = cx + t.u0 * scale;
    const y0 = cy + t.v0 * scale;
    const x1 = cx + t.u1 * scale;
    const y1 = cy + t.v1 * scale;
    const x2 = cx + t.u2 * scale;
    const y2 = cy + t.v2 * scale;

    const area = (x2 - x1) * (y0 - y1) - (y2 - y1) * (x0 - x1);
    if (Math.abs(area) < 1e-5) continue;
    const invArea = 1 / area;

    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(bakeRes - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(bakeRes - 1, Math.ceil(Math.max(y0, y1, y2)));

    for (let py = minY; py <= maxY; py += 1) {
      const sy = py + 0.5;
      for (let px = minX; px <= maxX; px += 1) {
        const sx = px + 0.5;
        const w0 = ((x2 - x1) * (sy - y1) - (y2 - y1) * (sx - x1)) * invArea;
        if (w0 < -1e-4) continue;
        const w1 = ((x0 - x2) * (sy - y2) - (y0 - y2) * (sx - x2)) * invArea;
        if (w1 < -1e-4) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-4) continue;

        const depth = w0 * t.d0 + w1 * t.d1 + w2 * t.d2;
        const pIdx = py * bakeRes + px;
        if (depth < zBuf[pIdx] - 1e-5) continue;

        zBuf[pIdx] = depth;
        const mod = w0 * t.modA + w1 * t.modB + w2 * t.modC;
        const cIdx = pIdx * 3;
        solidLin[cIdx] = clamp(t.colR * mod, 0, 1);
        solidLin[cIdx + 1] = clamp(t.colG * mod, 0, 1);
        solidLin[cIdx + 2] = clamp(t.colB * mod, 0, 1);
        solidAlpha[pIdx] = 1.0;

        maskHi[cIdx] = t.mR;
        maskHi[cIdx + 1] = t.mG;
        maskHi[cIdx + 2] = t.mB;
      }
    }
  }

  const res = downsample2x2AndCompositeOutline(
    solidLin,
    solidAlpha,
    shadowAlphaHi,
    bakeRes,
    outSize,
    maskHi
  );

  return {
    ...res,
    triangleCount: triangles.length,
  };
}

/* ============================================================================
 * 3. 2048x2048 PAGINATED ATLAS PACKER WITH 4PX GUTTER & 2PX EDGE EXTRUSION
 * ========================================================================== */

function blitTileWithEdgeExtrusion(pageRgba, pageW, pageH, tileRgba, dstX, dstY, tileW, tileH, extrudePx = 2) {
  // Copy interior tile pixels
  for (let ty = 0; ty < tileH; ty += 1) {
    const srcRowOff = ty * tileW * 4;
    const dstRowOff = ((dstY + ty) * pageW + dstX) * 4;
    pageRgba.set(tileRgba.subarray(srcRowOff, srcRowOff + tileW * 4), dstRowOff);
  }

  // Clamp-extrude border pixels by `extrudePx` around all 4 edges + corners to prevent bilinear UV bleed
  for (let e = 1; e <= extrudePx; e += 1) {
    // Top & bottom extruded rows
    const topY = dstY - e;
    const botY = dstY + tileH - 1 + e;
    if (topY >= 0) {
      const srcOff = (dstY * pageW + dstX) * 4;
      const dstOff = (topY * pageW + dstX) * 4;
      pageRgba.set(pageRgba.subarray(srcOff, srcOff + tileW * 4), dstOff);
    }
    if (botY < pageH) {
      const srcOff = ((dstY + tileH - 1) * pageW + dstX) * 4;
      const dstOff = (botY * pageW + dstX) * 4;
      pageRgba.set(pageRgba.subarray(srcOff, srcOff + tileW * 4), dstOff);
    }
  }

  // Left & right extruded columns (including corner extrusion rows)
  const yStart = Math.max(0, dstY - extrudePx);
  const yEnd = Math.min(pageH - 1, dstY + tileH - 1 + extrudePx);
  for (let py = yStart; py <= yEnd; py += 1) {
    const leftSrc = (py * pageW + dstX) * 4;
    const rightSrc = (py * pageW + (dstX + tileW - 1)) * 4;
    for (let e = 1; e <= extrudePx; e += 1) {
      if (dstX - e >= 0) {
        const dOff = (py * pageW + (dstX - e)) * 4;
        pageRgba[dOff] = pageRgba[leftSrc];
        pageRgba[dOff + 1] = pageRgba[leftSrc + 1];
        pageRgba[dOff + 2] = pageRgba[leftSrc + 2];
        pageRgba[dOff + 3] = pageRgba[leftSrc + 3];
      }
      if (dstX + tileW - 1 + e < pageW) {
        const dOff = (py * pageW + (dstX + tileW - 1 + e)) * 4;
        pageRgba[dOff] = pageRgba[rightSrc];
        pageRgba[dOff + 1] = pageRgba[rightSrc + 1];
        pageRgba[dOff + 2] = pageRgba[rightSrc + 2];
        pageRgba[dOff + 3] = pageRgba[rightSrc + 3];
      }
    }
  }
}

/**
 * Packs fixed-size tiles (e.g. 128x128) into 2048x2048 RGBA8 pages with 4px gutter
 * (2px edge extrusion per tile). At 128px + 4px gutter, each 2048x2048 page holds 15 x 15 = 225 tiles.
 */
export function packTilesIntoAtlasPages(tiles, options = {}) {
  const pageSize = Number(options.pageSizePx || ORTHO_BAKE_DEFAULTS.atlasPageSizePx);
  const tileSize = Number(options.tileSizePx || ORTHO_BAKE_DEFAULTS.outputSizePx);
  const gutterPx = Number(options.gutterPx ?? ORTHO_BAKE_DEFAULTS.tileGutterPx);
  const extrudePx = Math.floor(gutterPx / 2);
  const pageIdPrefix = String(options.pageIdPrefix || 'atlas_page');
  const filePrefix = String(options.filePrefix || pageIdPrefix);
  const hasMask = Boolean(options.withMask);

  const stride = tileSize + gutterPx;
  const cols = Math.floor((pageSize - gutterPx) / stride);
  const rows = Math.floor((pageSize - gutterPx) / stride);
  const tilesPerPage = cols * rows;

  const pages = [];
  const placements = new Map();

  for (let idx = 0; idx < tiles.length; idx += 1) {
    const pageIndex = Math.floor(idx / tilesPerPage);
    const slotInPage = idx % tilesPerPage;

    if (!pages[pageIndex]) {
      const suffix = String(pageIndex).padStart(2, '0');
      pages[pageIndex] = {
        pageIndex,
        pageId: `${pageIdPrefix}_${suffix}`,
        fileName: `${filePrefix}-${suffix}.png`,
        width: pageSize,
        height: pageSize,
        rgba: new Uint8Array(pageSize * pageSize * 4),
        maskPageId: hasMask ? `${pageIdPrefix}_mask_${suffix}` : null,
        maskFileName: hasMask ? `${filePrefix}-mask-${suffix}.png` : null,
        maskRgba: hasMask ? new Uint8Array(pageSize * pageSize * 4) : null,
        tileCount: 0,
      };
    }

    const page = pages[pageIndex];
    const col = slotInPage % cols;
    const row = Math.floor(slotInPage / cols);
    const dstX = gutterPx + col * stride;
    const dstY = gutterPx + row * stride;

    const tile = tiles[idx];
    blitTileWithEdgeExtrusion(page.rgba, pageSize, pageSize, tile.rgba, dstX, dstY, tileSize, tileSize, extrudePx);

    if (hasMask && tile.maskRgba && page.maskRgba) {
      blitTileWithEdgeExtrusion(
        page.maskRgba,
        pageSize,
        pageSize,
        tile.maskRgba,
        dstX,
        dstY,
        tileSize,
        tileSize,
        extrudePx
      );
    }

    page.tileCount += 1;
    placements.set(tile.assetId, {
      assetId: tile.assetId,
      pageId: page.pageId,
      maskPageId: page.maskPageId,
      rect: [dstX, dstY, tileSize, tileSize],
    });
  }

  return {
    pages,
    placements,
    gridSpec: {
      pageSize,
      tileSize,
      gutterPx,
      cols,
      rows,
      tilesPerPage,
    },
  };
}

/* ============================================================================
 * 4. DETERMINISTIC PURE-NODE ZLIB PNG ENCODER & DECODER (RGBA8)
 * ========================================================================== */

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32Range(buf, start, end) {
  let c = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(typeAscii, payloadBuf) {
  const len = payloadBuf.length;
  const chunk = Buffer.allocUnsafe(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(typeAscii, 4, 4, 'ascii');
  if (len > 0) {
    payloadBuf.copy(chunk, 8);
  }
  const crc = crc32Range(chunk, 4, 8 + len);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

/**
 * Encodes an RGBA8 buffer into a deterministic compressed PNG Buffer using Node built-in zlib.
 * Uses PNG Sub filter (type 1) on non-empty rows for high compression ratio and zero timestamps.
 */
export function encodeDeterministicPngBuffer(rgba, width, height) {
  const rowBytes = width * 4;
  const raw = Buffer.allocUnsafe((rowBytes + 1) * height);
  const srcBuf = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength);

  for (let y = 0; y < height; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = y * (rowBytes + 1);
    // Filter type 0 (None) compresses solid stepped voxel colors 2x smaller under LZ77 and decodes via fast row memcpy
    raw[dstOff] = 0;
    srcBuf.copy(raw, dstOff + 1, srcOff, srcOff + rowBytes);
  }

  const compressed = zlib.deflateSync(raw, {
    level: 6,
    memLevel: 8,
  });

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.allocUnsafe(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8-bit
  ihdrData[9] = 6; // Truecolor RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // non-interlaced

  const ihdr = makePngChunk('IHDR', ihdrData);
  const idat = makePngChunk('IDAT', compressed);
  const iend = makePngChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdr, idat, iend]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Decodes an RGBA8 PNG Buffer into `{ width, height, bitDepth, colorType, rgba }`.
 */
export function decodePngBufferToRgba(pngBuf) {
  const buf = Buffer.isBuffer(pngBuf) ? pngBuf : Buffer.from(pngBuf);
  const expectedSig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (buf.length < 33) {
    throw new Error('Invalid PNG buffer: file too short');
  }
  for (let i = 0; i < 8; i += 1) {
    if (buf[i] !== expectedSig[i]) {
      throw new Error('Invalid PNG signature');
    }
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];
  let sawIend = false;

  while (offset + 8 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) {
      throw new Error(`Truncated PNG chunk ${type}`);
    }
    const expectedCrc = buf.readUInt32BE(dataEnd);
    const actualCrc = crc32Range(buf, offset + 4, dataEnd);
    if (expectedCrc !== actualCrc) {
      throw new Error(`PNG CRC mismatch in chunk ${type}`);
    }

    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      sawIend = true;
      break;
    }

    offset = dataEnd + 4;
  }

  if (!sawIend || width <= 0 || height <= 0) {
    throw new Error('Incomplete PNG stream (missing IHDR or IEND)');
  }
  if (bitDepth !== 8 || colorType !== 6) {
    throw new Error(`Unsupported PNG format: expected 8-bit RGBA (6), received bitDepth=${bitDepth}, colorType=${colorType}`);
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const rowBytes = width * 4;
  if (raw.length !== (rowBytes + 1) * height) {
    throw new Error(`Decompressed PNG byte length mismatch: expected ${(rowBytes + 1) * height}, got ${raw.length}`);
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const filterType = raw[y * (rowBytes + 1)];
    const srcOff = y * (rowBytes + 1) + 1;
    const dstOff = y * rowBytes;
    if (filterType === 0) {
      rgba.set(raw.subarray(srcOff, srcOff + rowBytes), dstOff);
      continue;
    }
    const prevOff = (y - 1) * rowBytes;

    for (let i = 0; i < rowBytes; i += 1) {
      const xByte = raw[srcOff + i];
      const left = i >= 4 ? rgba[dstOff + i - 4] : 0;
      const up = y > 0 ? rgba[prevOff + i] : 0;
      const upLeft = y > 0 && i >= 4 ? rgba[prevOff + i - 4] : 0;

      let recon = xByte;
      if (filterType === 1) {
        recon = (xByte + left) & 0xff;
      } else if (filterType === 2) {
        recon = (xByte + up) & 0xff;
      } else if (filterType === 3) {
        recon = (xByte + ((left + up) >> 1)) & 0xff;
      } else if (filterType === 4) {
        recon = (xByte + paethPredictor(left, up, upLeft)) & 0xff;
      } else if (filterType !== 0) {
        throw new Error(`Unsupported PNG scanline filter type ${filterType}`);
      }
      rgba[dstOff + i] = recon;
    }
  }

  return {
    width,
    height,
    bitDepth,
    colorType,
    rgba,
  };
}

export function computeSha256Hex(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}
