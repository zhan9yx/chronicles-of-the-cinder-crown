/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontVoxelEngine.js
 * Pure-ESM V2 micro-voxel volume, 10-layer 4-facade architectural relief helpers,
 * 6-connected BFS ground-support verifier, and VoxelCraftKernel 26-neighbor Baked-AO
 * greedy quad mesher for Wave R4 (R4-08) pack_c8_warfront_and_calamity_setpieces.
 *
 * Strict hygiene:
 * - Only 4-level relative imports to VoxelCraftKernel, PolymorphicBaseClasses, or validators.
 * - Zero speckle noise on flat walls, roofs, canvas tents, and submerged foundation skirts.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives,
 *   zero external IP terms, and zero top-level object3D/geometry allocations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_MASONRY = 1;
export const MAT_METAL = 2;
export const MAT_GLOW = 3;

export const BUILDING_SHARED_MATERIALS = Object.freeze([
  'c8_warfront_masonry_matte',
  'c8_warfront_forged_metal',
  'c8_warfront_beacon_emissive',
]);

export const SETPIECE_DUAL_MATERIALS = Object.freeze([
  'c8_warfront_masonry_matte',
  'c8_warfront_accent_trim',
]);

export function shadeHex(hex, factor) {
  return shadeColorHex(hex, factor);
}

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function ensureOutwardCcwWinding(positions, normals, indices) {
  for (let i = 0; i + 2 < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;
    const ax = positions[i1] - positions[i0];
    const ay = positions[i1 + 1] - positions[i0 + 1];
    const az = positions[i1 + 2] - positions[i0 + 1 + 1];
    const azFixed = positions[i1 + 2] - positions[i0 + 2];
    const bx = positions[i2] - positions[i0];
    const by = positions[i2 + 1] - positions[i0 + 1];
    const bz = positions[i2 + 2] - positions[i0 + 2];
    const cx = ay * bz - azFixed * by;
    const cy = azFixed * bx - ax * bz;
    const cz = ax * by - ay * bx;
    const dot = cx * normals[i0] + cy * normals[i0 + 1] + cz * normals[i0 + 2];
    if (dot < 0) {
      const tmp = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = tmp;
    }
    void az;
  }
}

/**
 * Dense integer-indexed micro-voxel volume backed directly by VoxelCraftGrid,
 * supporting both submerged building foundations (minY < 0) and ground-flush setpieces (minY === 0).
 */
export class WarfrontVoxelVolume {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, voxelSize = 0.125, maxChannels = 3) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.voxelSize = voxelSize;
    this.maxChannels = maxChannels;

    this.sx = Math.max(4, Math.round((maxX - minX) / voxelSize));
    this.sy = Math.max(4, Math.round((maxY - minY) / voxelSize));
    this.sz = Math.max(4, Math.round((maxZ - minZ) / voxelSize));

    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;

    const matKeys = maxChannels <= 2 ? [...SETPIECE_DUAL_MATERIALS] : [...BUILDING_SHARED_MATERIALS];
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: voxelSize,
      materialKeys: matKeys,
    });
    this.primitiveCounter = 0;
  }

  get data() {
    return this.grid.cells;
  }

  notePrimitive(weight = 1) {
    this.primitiveCounter += weight;
  }

  normalizeMat(matId) {
    if (this.maxChannels <= 2 && matId > 2) {
      return 2;
    }
    return Math.max(1, Math.min(this.maxChannels, matId | 0));
  }

  worldToX(wx) {
    return Math.round((wx - this.minX) / this.voxelSize);
  }

  worldToY(wy) {
    return Math.round((wy - this.minY) / this.voxelSize);
  }

  worldToZ(wz) {
    return Math.round((wz - this.minZ) / this.voxelSize);
  }

  inBounds(vx, vy, vz) {
    return this.grid.inBounds(vx, vy, vz);
  }

  idx(vx, vy, vz) {
    return vy * this.strideY + vz * this.strideZ + vx;
  }

  setIdx(vx, vy, vz, hex, matId = MAT_MASONRY) {
    if (!this.inBounds(vx, vy, vz)) return;
    if (!hex) {
      this.grid.clear(vx, vy, vz);
      return;
    }
    this.grid.set(vx, vy, vz, hex, this.normalizeMat(matId));
  }

  clearIdxBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  fillIdxBox(x0, y0, z0, x1, y1, z1, hex, matId = MAT_MASONRY, countPrim = true) {
    if (countPrim) this.notePrimitive(1);
    this.grid.box(x0, y0, z0, x1, y1, z1, hex, this.normalizeMat(matId));
  }

  fillCoursedIdxBox(x0, y0, z0, x1, y1, z1, paletteList, matId = MAT_MASONRY) {
    const cleanHex = Array.isArray(paletteList) && paletteList.length > 0 ? paletteList[0] : (paletteList || 0x8b8378);
    this.fillIdxBox(x0, y0, z0, x1, y1, z1, cleanHex, matId, true);
  }

  fillWorldBox(wx0, wy0, wz0, wx1, wy1, wz1, hex, matId = MAT_MASONRY, countPrim = true) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.fillIdxBox(x0, y0, z0, x1, y1, z1, hex, matId, countPrim);
  }

  fillCoursedWorldBox(wx0, wy0, wz0, wx1, wy1, wz1, paletteList, matId = MAT_MASONRY) {
    const cleanHex = Array.isArray(paletteList) && paletteList.length > 0 ? paletteList[0] : (paletteList || 0x8b8378);
    this.fillWorldBox(wx0, wy0, wz0, wx1, wy1, wz1, cleanHex, matId, true);
  }

  clearWorldBox(wx0, wy0, wz0, wx1, wy1, wz1) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.clearIdxBox(x0, y0, z0, x1, y1, z1);
  }

  /**
   * 3-band chamfered octagonal prism in world coordinates along 'x', 'y', or 'z' (zero stair noise).
   */
  fillOctagonalWorldPrism(axis, cA, cB, span0, span1, radiusM, hex, matId = MAT_MASONRY) {
    this.notePrimitive(1);
    const r = Math.max(2, Math.round(radiusM / this.voxelSize));
    const mid = Math.max(1, Math.round(r * 0.46));
    const diag = Math.max(2, Math.round(r * 0.76));
    const normM = this.normalizeMat(matId);

    if (axis === 'y') {
      const cx = this.worldToX(cA);
      const cz = this.worldToZ(cB);
      const y0 = this.worldToY(Math.min(span0, span1));
      const y1 = Math.max(y0, this.worldToY(Math.max(span0, span1)) - 1);
      this.grid.box(cx - mid, y0, cz - r, cx + mid - 1, y1, cz + r - 1, hex, normM);
      this.grid.box(cx - r, y0, cz - mid, cx + r - 1, y1, cz + mid - 1, hex, normM);
      this.grid.box(cx - diag, y0, cz - diag, cx + diag - 1, y1, cz + diag - 1, hex, normM);
    } else if (axis === 'x') {
      const cy = this.worldToY(cA);
      const cz = this.worldToZ(cB);
      const x0 = this.worldToX(Math.min(span0, span1));
      const x1 = Math.max(x0, this.worldToX(Math.max(span0, span1)) - 1);
      this.grid.box(x0, cy - mid, cz - r, x1, cy + mid - 1, cz + r - 1, hex, normM);
      this.grid.box(x0, cy - r, cz - mid, x1, cy + r - 1, cz + mid - 1, hex, normM);
      this.grid.box(x0, cy - diag, cz - diag, x1, cy + diag - 1, cz + diag - 1, hex, normM);
    } else {
      const cx = this.worldToX(cA);
      const cy = this.worldToY(cB);
      const z0 = this.worldToZ(Math.min(span0, span1));
      const z1 = Math.max(z0, this.worldToZ(Math.max(span0, span1)) - 1);
      this.grid.box(cx - mid, cy - r, z0, cx + mid - 1, cy + r - 1, z1, hex, normM);
      this.grid.box(cx - r, cy - mid, z0, cx + r - 1, cy + mid - 1, z1, hex, normM);
      this.grid.box(cx - diag, cy - diag, z0, cx + diag - 1, cy + diag - 1, z1, hex, normM);
    }
  }

  /**
   * Sculpted multi-spoke octagonal wheel or toothed mechanical ratchet gear in world coordinates.
   */
  sculptToothedWheelWorld({
    axis = 'x',
    wx,
    wy,
    wz,
    radiusM,
    thickM,
    rimHex,
    spokeHex,
    hubHex,
    toothHex = null,
    matRim = MAT_METAL,
    matBody = MAT_MASONRY,
  }) {
    this.notePrimitive(2);
    const r = Math.max(3, Math.round(radiusM / this.voxelSize));
    const rInner = Math.max(2, r - Math.max(1, Math.round(r * 0.22)));
    const rHub = Math.max(1, Math.round(r * 0.30));
    const normRim = this.normalizeMat(matRim);
    const normBody = this.normalizeMat(matBody);

    const cx = this.worldToX(wx);
    const cy = this.worldToY(wy);
    const cz = this.worldToZ(wz);
    const halfT = Math.max(1, Math.round((thickM * 0.5) / this.voxelSize));

    const putSlice = (u, v, col, m) => {
      if (axis === 'x') {
        this.grid.box(cx - halfT, cy + u, cz + v, cx + halfT - 1, cy + u, cz + v, col, m);
      } else if (axis === 'z') {
        this.grid.box(cx + u, cy + v, cz - halfT, cx + u, cy + v, cz + halfT - 1, col, m);
      } else {
        this.grid.box(cx + u, cy - halfT, cz + v, cx + u, cy + halfT - 1, cz + v, col, m);
      }
    };

    for (let u = -r; u <= r; u += 1) {
      for (let v = -r; v <= r; v += 1) {
        const oct = Math.max(Math.abs(u), Math.abs(v)) + Math.floor(Math.min(Math.abs(u), Math.abs(v)) * 0.42);
        if (oct > r) continue;
        if (oct >= rInner) {
          putSlice(u, v, rimHex, normRim);
        } else if (oct <= rHub) {
          putSlice(u, v, hubHex, normRim);
        } else if (Math.abs(u) <= 1 || Math.abs(v) <= 1 || Math.abs(Math.abs(u) - Math.abs(v)) <= 1) {
          putSlice(u, v, spokeHex, normBody);
        }
      }
    }

    if (toothHex !== null) {
      const diagT = Math.round(r * 0.72);
      const toothOffsets = [
        [0, r + 1],
        [0, -(r + 1)],
        [r + 1, 0],
        [-(r + 1), 0],
        [diagT, diagT + 1],
        [-diagT, diagT + 1],
        [diagT, -(diagT + 1)],
        [-diagT, -(diagT + 1)],
      ];
      for (const [tu, tv] of toothOffsets) {
        putSlice(tu, tv, toothHex, normRim);
        const bu = tu > 0 ? tu - 1 : tu < 0 ? tu + 1 : 0;
        const bv = tv > 0 ? tv - 1 : tv < 0 ? tv + 1 : 0;
        putSlice(bu, tv, rimHex, normRim);
        putSlice(tu, bv, rimHex, normRim);
      }
    }
  }

  /**
   * 6-neighbor face-connected tapered diagonal beam, stake, trebuchet arm, or crystal spire.
   */
  fillTaperedWorldSegment(wx0, wy0, wz0, wx1, wy1, wz1, rStartM, rEndM, hexBody, hexTip, matId = MAT_MASONRY, matTip = null) {
    this.notePrimitive(1);
    const x0 = this.worldToX(wx0);
    const y0 = this.worldToY(wy0);
    const z0 = this.worldToZ(wz0);
    const x1 = this.worldToX(wx1);
    const y1 = this.worldToY(wy1);
    const z1 = this.worldToZ(wz1);
    const normBody = this.normalizeMat(matId);
    const normTip = this.normalizeMat(matTip ?? matId);

    const steps = Math.max(
      4,
      Math.abs(x1 - x0) + Math.abs(y1 - y0) + Math.abs(z1 - z0)
    );
    let prevX = null;
    let prevY = null;
    let prevZ = null;

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = clampIdx(x0 + (x1 - x0) * t, 0, this.sx - 1);
      const cy = clampIdx(y0 + (y1 - y0) * t, 0, this.sy - 1);
      const cz = clampIdx(z0 + (z1 - z0) * t, 0, this.sz - 1);
      const rVox = Math.max(0, Math.round(((rStartM + (rEndM - rStartM) * t) / this.voxelSize) - 0.35));
      const isTip = hexTip !== hexBody && t >= 0.78;
      const col = isTip ? hexTip : hexBody;
      const m = isTip ? normTip : normBody;

      if (prevX !== null) {
        if (cx !== prevX) this.grid.set(cx, prevY, prevZ, col, m);
        if (cy !== prevY) this.grid.set(cx, cy, prevZ, col, m);
      }

      this.grid.box(
        Math.max(0, cx - rVox),
        Math.max(0, cy - rVox),
        Math.max(0, cz - rVox),
        Math.min(this.sx - 1, cx + rVox),
        Math.min(this.sy - 1, cy + rVox),
        Math.min(this.sz - 1, cz + rVox),
        col,
        m
      );
      prevX = cx;
      prevY = cy;
      prevZ = cz;
    }
  }

  /**
   * True full-ridge pitched gable roof via VoxelCraftGrid.sculptPitchedGableRoof:
   * seals the entire unseen interior attic prism up to the outer gable faces so zero
   * invisible inner roof/gable quads are emitted while exterior eaves & bargeboards stay crisp.
   */
  sculptFullPitchedGableRoof({
    wx0,
    wx1,
    wyBase,
    wyMax,
    wz0,
    wz1,
    overhangVox = 2,
    ridgeAlongZ = true,
    shinglePrimary,
    shingleSecondary,
    trimColor,
    gableFillColor,
  }) {
    this.notePrimitive(4);
    const ix0 = clampIdx(this.worldToX(wx0), overhangVox, this.sx - 1 - overhangVox);
    const ix1 = clampIdx(this.worldToX(wx1) - 1, overhangVox, this.sx - 1 - overhangVox);
    const iz0 = clampIdx(this.worldToZ(wz0), overhangVox, this.sz - 1 - overhangVox);
    const iz1 = clampIdx(this.worldToZ(wz1) - 1, overhangVox, this.sz - 1 - overhangVox);
    const iyBase = clampIdx(this.worldToY(wyBase), 1, this.sy - 3);
    const iyMax = clampIdx(this.worldToY(wyMax) - 1, iyBase + 2, this.sy - 1);

    const span = ridgeAlongZ ? (ix1 - ix0) : (iz1 - iz0);
    const halfSpan = Math.ceil(span / 2);
    const maxRise = Math.max(3, iyMax - iyBase);
    const rawSlope = maxRise / Math.max(1, halfSpan + overhangVox);
    const pitchSlope = Math.max(0.38, Math.min(0.95, rawSlope));

    this.grid.box(
      ix0 - overhangVox,
      iyBase,
      iz0 - overhangVox,
      ix1 + overhangVox,
      iyBase,
      iz1 + overhangVox,
      trimColor,
      MAT_MASONRY
    );

    this.grid.sculptPitchedGableRoof({
      x0: ix0,
      x1: ix1,
      yBase: iyBase,
      z0: iz0,
      z1: iz1,
      overhang: overhangVox,
      pitchSlope,
      ridgeAlongZ,
      shinglePrimary,
      shingleSecondary: shingleSecondary ?? shinglePrimary,
      trimColor,
      gableFillColor,
      roofMat: MAT_MASONRY,
      wallMat: MAT_MASONRY,
      trimMat: MAT_MASONRY,
    });

    const totalRise = Math.min(maxRise, Math.max(4, Math.round((halfSpan + overhangVox) * pitchSlope)));
    let prevInset = 0;
    for (let step = 1; step <= totalRise; step += 1) {
      const y = iyBase + step;
      if (y > iyMax) break;
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhangVox));
      if (ridgeAlongZ) {
        const lx = ix0 - overhangVox + inset;
        const rx = ix1 + overhangVox - inset;
        if (lx > rx) break;
        // Fill full ridge-to-ridge prism across [lx+1..rx-1, iz0-overhang+1..iz1+overhang-1] so eaves aren't hollow pockets
        if (lx + 1 <= rx - 1 && iz0 - overhangVox + 1 <= iz1 + overhangVox - 1) {
          this.grid.box(lx + 1, y, iz0 - overhangVox + 1, rx - 1, y, iz1 + overhangVox - 1, gableFillColor, MAT_MASONRY);
          this.grid.box(lx + 1, y, iz0 - overhangVox, rx - 1, y, iz0 - overhangVox, gableFillColor, MAT_MASONRY);
          this.grid.box(lx + 1, y, iz1 + overhangVox, rx - 1, y, iz1 + overhangVox, gableFillColor, MAT_MASONRY);
        }
        if (inset - prevInset > 1) {
          const lxPrev = ix0 - overhangVox + prevInset + 1;
          const rxPrev = ix1 + overhangVox - prevInset - 1;
          if (lxPrev <= lx) this.grid.box(lxPrev, y - 1, iz0 - overhangVox, lx, y - 1, iz1 + overhangVox, shinglePrimary, MAT_MASONRY);
          if (rx <= rxPrev) this.grid.box(rx, y - 1, iz0 - overhangVox, rxPrev, y - 1, iz1 + overhangVox, shinglePrimary, MAT_MASONRY);
        }
        if (rx - lx <= 2) break;
      } else {
        const lz = iz0 - overhangVox + inset;
        const rz = iz1 + overhangVox - inset;
        if (lz > rz) break;
        if (lz + 1 <= rz - 1 && ix0 - overhangVox + 1 <= ix1 + overhangVox - 1) {
          this.grid.box(ix0 - overhangVox + 1, y, lz + 1, ix1 + overhangVox - 1, y, rz - 1, gableFillColor, MAT_MASONRY);
          this.grid.box(ix0 - overhangVox, y, lz + 1, ix0 - overhangVox, y, rz - 1, gableFillColor, MAT_MASONRY);
          this.grid.box(ix1 + overhangVox, y, lz + 1, ix1 + overhangVox, y, rz - 1, gableFillColor, MAT_MASONRY);
        }
        if (inset - prevInset > 1) {
          const lzPrev = iz0 - overhangVox + prevInset + 1;
          const rzPrev = iz1 + overhangVox - prevInset - 1;
          if (lzPrev <= lz) this.grid.box(ix0 - overhangVox, y - 1, lzPrev, ix1 + overhangVox, y - 1, lz, shinglePrimary, MAT_MASONRY);
          if (rz <= rzPrev) this.grid.box(ix0 - overhangVox, y - 1, rz, ix1 + overhangVox, y - 1, rzPrev, shinglePrimary, MAT_MASONRY);
        }
        if (rz - lz <= 2) break;
      }
      prevInset = inset;
    }
  }

  /**
   * 2-voxel deep recessed window / arrow-embrasure built on VoxelCraftGrid.sculptRecessedWindow:
   * carves 2 full voxels into the wall face, places glowing pane + cross-mullion at depth -2,
   * and frames the exterior with a clean 1-voxel projecting sill.
   */
  sculptDeepRecessedWindow({
    axis = 'z',
    sign = 1,
    wallOuterWorld,
    uCenterWorld,
    yBottomWorld,
    widthVox = 5,
    heightVox = 6,
    frameColor,
    glassColor,
    shutterColor = null,
    sillColor,
  }) {
    this.notePrimitive(2);
    const wallOuterIdx = axis === 'z'
      ? (sign > 0 ? this.worldToZ(wallOuterWorld) - 1 : this.worldToZ(wallOuterWorld))
      : (sign > 0 ? this.worldToX(wallOuterWorld) - 1 : this.worldToX(wallOuterWorld));
    const uCenter = axis === 'z' ? this.worldToX(uCenterWorld) : this.worldToZ(uCenterWorld);
    const yBottom = this.worldToY(yBottomWorld);

    const midWallCoord = wallOuterIdx - sign;
    this.grid.sculptRecessedWindow({
      axis,
      sign,
      wallCoord: midWallCoord,
      uCenter,
      yBottom,
      width: widthVox,
      height: heightVox,
      frameColor,
      glassColor,
      shutterColor,
      frameMat: MAT_MASONRY,
      glassMat: MAT_GLOW,
    });

    const halfW = Math.floor(widthVox / 2);
    const u0 = uCenter - halfW;
    const u1 = u0 + widthVox - 1;
    const y0 = yBottom;
    const y1 = yBottom + heightVox - 1;
    const sillCoord = clampIdx(wallOuterIdx + sign, 0, (axis === 'z' ? this.sz : this.sx) - 1);

    for (let u = u0; u <= u1; u += 1) {
      for (let y = y0; y <= y1; y += 1) {
        if (axis === 'z') this.grid.clear(u, y, wallOuterIdx);
        else this.grid.clear(wallOuterIdx, y, u);
      }
    }
    for (let u = u0 - 1; u <= u1 + 1; u += 1) {
      if (axis === 'z') {
        this.grid.set(u, y0 - 1, sillCoord, sillColor ?? frameColor, MAT_MASONRY);
      } else {
        this.grid.set(sillCoord, y0 - 1, u, sillColor ?? frameColor, MAT_MASONRY);
      }
    }
  }

  /**
   * Iron-clad stone/timber archway portal with stepped voussoirs, keystone, iron hinge bands,
   * and completely unobstructed clear doorway opening.
   */
  sculptIroncladArchway({
    axis = 'z',
    sign = 1,
    wallOuterWorld,
    wallThickM = 1.0,
    uCenterWorld = 0,
    clearWidthM = 2.0,
    clearHeightM = 2.75,
    stoneColor,
    ironColor,
    accentColor,
    lanternGlow,
  }) {
    this.notePrimitive(4);
    const halfW = clearWidthM * 0.5;
    const jambT = 0.25;
    const archRiseM = 0.625;

    if (axis === 'z') {
      const zOut = wallOuterWorld;
      const zIn = sign > 0 ? zOut - wallThickM - 0.5 : zOut + wallThickM + 0.5;
      const zFace0 = sign > 0 ? zOut - 0.375 : zOut;
      const zFace1 = sign > 0 ? zOut : zOut + 0.375;

      this.clearWorldBox(uCenterWorld - halfW, 0.25, Math.min(zOut + 0.125 * sign, zIn), uCenterWorld + halfW, clearHeightM, Math.max(zOut + 0.125 * sign, zIn));

      this.fillWorldBox(uCenterWorld - halfW - jambT * 2, 0.0, zFace0, uCenterWorld - halfW, clearHeightM + archRiseM, zFace1, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(uCenterWorld + halfW, 0.0, zFace0, uCenterWorld + halfW + jambT * 2, clearHeightM + archRiseM, zFace1, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(uCenterWorld - halfW - jambT * 2, clearHeightM + 0.25, zFace0, uCenterWorld + halfW + jambT * 2, clearHeightM + archRiseM, zFace1, ironColor, MAT_METAL, false);
      this.fillWorldBox(uCenterWorld - halfW, clearHeightM, zFace0, uCenterWorld - halfW + 0.375, clearHeightM + 0.25, zFace1, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(uCenterWorld + halfW - 0.375, clearHeightM, zFace0, uCenterWorld + halfW, clearHeightM + 0.25, zFace1, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(uCenterWorld - 0.25, clearHeightM + 0.125, zFace0, uCenterWorld + 0.25, clearHeightM + archRiseM + 0.25, zFace1, accentColor, MAT_METAL, false);

      for (const hy of [0.875, 2.0]) {
        this.fillWorldBox(uCenterWorld - halfW - jambT * 2, hy, zFace0, uCenterWorld - halfW, hy + 0.125, zFace1, ironColor, MAT_METAL, false);
        this.fillWorldBox(uCenterWorld + halfW, hy, zFace0, uCenterWorld + halfW + jambT * 2, hy + 0.125, zFace1, ironColor, MAT_METAL, false);
      }
      if (lanternGlow) {
        this.fillWorldBox(uCenterWorld - halfW - 0.375, 2.125, zFace0, uCenterWorld - halfW - 0.125, 2.5, zFace1, lanternGlow, MAT_GLOW, false);
        this.fillWorldBox(uCenterWorld + halfW + 0.125, 2.125, zFace0, uCenterWorld + halfW + 0.375, 2.5, zFace1, lanternGlow, MAT_GLOW, false);
      }
    } else {
      const xOut = wallOuterWorld;
      const xIn = sign > 0 ? xOut - wallThickM - 0.5 : xOut + wallThickM + 0.5;
      const xFace0 = sign > 0 ? xOut - 0.375 : xOut;
      const xFace1 = sign > 0 ? xOut : xOut + 0.375;

      this.clearWorldBox(Math.min(xOut + 0.125 * sign, xIn), 0.25, uCenterWorld - halfW, Math.max(xOut + 0.125 * sign, xIn), clearHeightM, uCenterWorld + halfW);
      this.fillWorldBox(xFace0, 0.0, uCenterWorld - halfW - jambT * 2, xFace1, clearHeightM + 0.5, uCenterWorld - halfW, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(xFace0, 0.0, uCenterWorld + halfW, xFace1, clearHeightM + 0.5, uCenterWorld + halfW + jambT * 2, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(xFace0, clearHeightM + 0.25, uCenterWorld - halfW - jambT * 2, xFace1, clearHeightM + 0.5, uCenterWorld + halfW + jambT * 2, ironColor, MAT_METAL, false);
      this.fillWorldBox(xFace0, clearHeightM, uCenterWorld - halfW, xFace1, clearHeightM + 0.25, uCenterWorld - halfW + 0.25, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(xFace0, clearHeightM, uCenterWorld + halfW - 0.25, xFace1, clearHeightM + 0.25, uCenterWorld + halfW, stoneColor, MAT_MASONRY, false);
      this.fillWorldBox(xFace0, clearHeightM + 0.125, uCenterWorld - 0.25, xFace1, clearHeightM + 0.625, uCenterWorld + 0.25, accentColor, MAT_METAL, false);
    }
  }

  sculptArchway(opts) {
    return this.sculptIroncladArchway(opts);
  }

  /**
   * 1-voxel-thin pleated banner, pennant, or tent awning sculpted via VoxelCraftGrid.sculptThinMembrane
   * with clean non-gradient palette and strict 6-connected face bridging to pA..pB anchor edge.
   */
  sculptThinClothDrapeWorld(wA, wB, wC, colorHex, edgeHex, matId = MAT_MASONRY) {
    this.notePrimitive(1);
    const normM = this.normalizeMat(matId);
    const trimHex = edgeHex ?? shadeColorHex(colorHex, 1.12);
    const pA = {
      x: clampIdx(this.worldToX(wA.x), 0, this.sx - 1),
      y: clampIdx(this.worldToY(wA.y), 0, this.sy - 1),
      z: clampIdx(this.worldToZ(wA.z), 0, this.sz - 1),
    };
    const pB = {
      x: clampIdx(this.worldToX(wB.x), 0, this.sx - 1),
      y: clampIdx(this.worldToY(wB.y), 0, this.sy - 1),
      z: clampIdx(this.worldToZ(wB.z), 0, this.sz - 1),
    };
    const pC = {
      x: clampIdx(this.worldToX(wC.x), 0, this.sx - 1),
      y: clampIdx(this.worldToY(wC.y), 0, this.sy - 1),
      z: clampIdx(this.worldToZ(wC.z), 0, this.sz - 1),
    };

    const spanSteps = Math.max(
      18,
      Math.abs(pB.x - pA.x) + Math.abs(pC.x - pA.x) +
      Math.abs(pB.y - pA.y) + Math.abs(pC.y - pA.y) +
      Math.abs(pB.z - pA.z) + Math.abs(pC.z - pA.z)
    );

    this.grid.sculptThinMembrane(pA, pB, pC, {
      color: colorHex,
      edgeColor: trimHex,
      matKey: normM,
      thickness: 1,
      steps: spanSteps,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? trimHex : colorHex),
    });

    const connect6 = (ax, ay, az, bx, by, bz, hex) => {
      let cx = ax;
      let cy = ay;
      let cz = az;
      this.grid.set(cx, cy, cz, hex, normM);
      const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay), Math.abs(bz - az));
      for (let k = 1; k <= n; k += 1) {
        const nx = Math.round(ax + ((bx - ax) * k) / n);
        const ny = Math.round(ay + ((by - ay) * k) / n);
        const nz = Math.round(az + ((bz - az) * k) / n);
        if (nx !== cx) {
          cx = nx;
          this.grid.set(cx, cy, cz, hex, normM);
        }
        if (ny !== cy) {
          cy = ny;
          this.grid.set(cx, cy, cz, hex, normM);
        }
        if (nz !== cz) {
          cz = nz;
          this.grid.set(cx, cy, cz, hex, normM);
        }
      }
    };

    connect6(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, trimHex);
    const ribCount = Math.max(4, Math.ceil(spanSteps / 2));
    for (let r = 0; r <= ribCount; r += 1) {
      const u = r / ribCount;
      const sx = Math.round(pA.x + (pB.x - pA.x) * u);
      const sy = Math.round(pA.y + (pB.y - pA.y) * u);
      const sz = Math.round(pA.z + (pB.z - pA.z) * u);
      connect6(sx, sy, sz, pC.x, pC.y, pC.z, r === 0 || r === ribCount ? trimHex : colorHex);
    }
  }
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY } = vol;
  const cells = vol.grid.cells;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseCount = sx * sz;
  for (let i = 0; i < baseCount; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && cells[curr - 1] !== 0 && !visited[curr - 1]) {
      visited[curr - 1] = 1;
      queue[tail] = curr - 1;
      tail += 1;
    }
    if (x + 1 < sx && cells[curr + 1] !== 0 && !visited[curr + 1]) {
      visited[curr + 1] = 1;
      queue[tail] = curr + 1;
      tail += 1;
    }
    if (z > 0 && cells[curr - strideZ] !== 0 && !visited[curr - strideZ]) {
      visited[curr - strideZ] = 1;
      queue[tail] = curr - strideZ;
      tail += 1;
    }
    if (z + 1 < sz && cells[curr + strideZ] !== 0 && !visited[curr + strideZ]) {
      visited[curr + strideZ] = 1;
      queue[tail] = curr + strideZ;
      tail += 1;
    }
    if (y > 0 && cells[curr - strideY] !== 0 && !visited[curr - strideY]) {
      visited[curr - strideY] = 1;
      queue[tail] = curr - strideY;
      tail += 1;
    }
    if (y + 1 < sy && cells[curr + strideY] !== 0 && !visited[curr + strideY]) {
      visited[curr + strideY] = 1;
      queue[tail] = curr + strideY;
      tail += 1;
    }
  }

  let floating = 0;
  let solid = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0) {
      solid += 1;
      if (!visited[i]) floating += 1;
    }
  }
  return { solid, floating, visited };
}

export function enforceGrounded6Bfs(vol) {
  const pre = countUnsupportedFloatingVoxels(vol);
  let pruned = 0;
  if (pre.floating > 0) {
    const cells = vol.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0 && !pre.visited[i]) {
        cells[i] = 0;
        pruned += 1;
      }
    }
  }
  const post = pruned > 0 ? countUnsupportedFloatingVoxels(vol) : pre;
  return {
    prunedCount: pruned,
    solidVoxels: post.solid,
    floatingVoxelsAfterPrune: post.floating,
  };
}

export function buildGreedyVoxelMeshBuffers(vol) {
  const cells = vol.grid.cells;
  let minVX = vol.sx;
  let minVY = vol.sy;
  let minVZ = vol.sz;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  let solidCount = 0;

  for (let y = 0; y < vol.sy; y += 1) {
    for (let z = 0; z < vol.sz; z += 1) {
      const row = y * vol.strideY + z * vol.strideZ;
      for (let x = 0; x < vol.sx; x += 1) {
        if (cells[row + x] !== 0) {
          solidCount += 1;
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }

  const craftHandle = buildCraftAssetHandle('warfront_v2_bake', vol.grid, {
    aoStrength: 0.96,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const vs = vol.voxelSize;
  const kernelOffX = solidCount > 0 ? -((minVX + maxVX + 1) * 0.5) * vs : 0;
  const kernelOffY = solidCount > 0 ? -(minVY * vs) : 0;
  const kernelOffZ = solidCount > 0 ? -((minVZ + maxVZ + 1) * 0.5) * vs : 0;

  const shiftX = solidCount > 0 ? vol.minX - kernelOffX : 0;
  const shiftY = solidCount > 0 ? vol.minY - kernelOffY : 0;
  const shiftZ = solidCount > 0 ? vol.minZ - kernelOffZ : 0;

  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const xPlanes = new Set();
  const zPlanes = new Set();

  const rawBuffers = craftHandle.object3D?.buffers || [];
  const shiftedBuffers = [];

  for (let i = 0; i < rawBuffers.length; i += 1) {
    const buf = rawBuffers[i];
    if (!buf || buf.vertexCount === 0) continue;

    const posArray = new Float32Array(buf.positions.length);
    const normArray = new Float32Array(buf.normals);
    const colArray = new Float32Array(buf.colors);
    const idxArray = buf.vertexCount > 65535
      ? new Uint32Array(buf.indices)
      : new Uint16Array(buf.indices);

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let p = 0; p + 2 < buf.positions.length; p += 3) {
      const wx = Math.round((buf.positions[p] + shiftX) * 10000) / 10000;
      const wy = Math.round((buf.positions[p + 1] + shiftY) * 10000) / 10000;
      const wz = Math.round((buf.positions[p + 2] + shiftZ) * 10000) / 10000;
      posArray[p] = wx;
      posArray[p + 1] = wy;
      posArray[p + 2] = wz;

      if (wx < bMinX) bMinX = wx;
      if (wy < bMinY) bMinY = wy;
      if (wz < bMinZ) bMinZ = wz;
      if (wx > bMaxX) bMaxX = wx;
      if (wy > bMaxY) bMaxY = wy;
      if (wz > bMaxZ) bMaxZ = wz;

      if (wy > 0.01) {
        const nx = normArray[p];
        const nz = normArray[p + 2];
        if (Math.abs(nx) > 0.5) {
          const px = Math.round(wx * 1000) / 1000;
          xPlanes.add(px);
          if (nx > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        } else if (Math.abs(nz) > 0.5) {
          const pz = Math.round(wz * 1000) / 1000;
          zPlanes.add(pz);
          if (nz > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        }
      }
    }

    ensureOutwardCcwWinding(posArray, normArray, idxArray);

    shiftedBuffers.push({
      materialKey: buf.materialKey,
      posArray,
      normArray,
      colArray,
      idxArray,
      vertCount: buf.vertexCount,
      quadCount: buf.quadCount,
      minX: bMinX,
      minY: bMinY,
      minZ: bMinZ,
      maxX: bMaxX,
      maxY: bMaxY,
      maxZ: bMaxZ,
    });
  }

  return {
    shiftedBuffers,
    craftStats: craftHandle.stats,
    facadeReliefStats: Object.freeze({
      distinctColors: craftHandle.stats.distinctColorCount,
      xPlanesCount: xPlanes.size,
      zPlanesCount: zPlanes.size,
      posXPlanesCount: posXPlanes.size,
      negXPlanesCount: negXPlanes.size,
      posZPlanesCount: posZPlanes.size,
      negZPlanesCount: negZPlanes.size,
    }),
  };
}

export function buildWarfrontVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const bfsReport = enforceGrounded6Bfs(vol);
  const { shiftedBuffers, craftStats, facadeReliefStats } = buildGreedyVoxelMeshBuffers(vol);
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && ctx.sharedMaterials ? ctx.sharedMaterials : null;
  const matKeys = vol.maxChannels === 2 ? SETPIECE_DUAL_MATERIALS : BUILDING_SHARED_MATERIALS;

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let globalMinX = Infinity;
  let globalMinY = Infinity;
  let globalMinZ = Infinity;
  let globalMaxX = -Infinity;
  let globalMaxY = -Infinity;
  let globalMaxZ = -Infinity;

  for (let i = 0; i < shiftedBuffers.length; i += 1) {
    const b = shiftedBuffers[i];
    const matKey = b.materialKey;
    const isMetal = matKey === BUILDING_SHARED_MATERIALS[1];
    const isGlow = matKey === BUILDING_SHARED_MATERIALS[2] || matKey === SETPIECE_DUAL_MATERIALS[1];

    if (b.minX < globalMinX) globalMinX = b.minX;
    if (b.minY < globalMinY) globalMinY = b.minY;
    if (b.minZ < globalMinZ) globalMinZ = b.minZ;
    if (b.maxX > globalMaxX) globalMaxX = b.maxX;
    if (b.maxY > globalMaxY) globalMaxY = b.maxY;
    if (b.maxZ > globalMaxZ) globalMaxZ = b.maxZ;

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_${matKey}_geo`,
      attributes: {
        position: { array: b.posArray, itemSize: 3, count: b.vertCount },
        normal: { array: b.normArray, itemSize: 3, count: b.vertCount },
        color: { array: b.colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: b.idxArray, itemSize: 1, count: b.idxArray.length },
      vertexCount: b.vertCount,
      quadCount: b.quadCount,
      boundingBox: {
        min: { x: b.minX, y: b.minY, z: b.minZ },
        max: { x: b.maxX, y: b.maxY, z: b.maxZ },
      },
      getAttribute(attrName) {
        return this.attributes[attrName] || null;
      },
      getIndex() {
        return this.index;
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            b.posArray.byteLength + b.normArray.byteLength + b.colArray.byteLength + b.idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: isMetal ? 0.35 : 0.78,
        metalness: isMetal ? 0.82 : 0.06,
        emissiveIntensity: isGlow ? 0.55 : 0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      materialKey: matKey,
      sharedMaterialKey: matKey,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    totalVertices += b.vertCount;
    totalTriangles += b.idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = Object.freeze({
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: craftStats.aoModulatedVertexRatio,
    greedyCompressionRatio: craftStats.greedyCompressionRatio,
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: bfsReport.solidVoxels,
    solidVoxelCount: bfsReport.solidVoxels,
    prunedFloatingVoxels: bfsReport.prunedCount,
    floatingVoxelsAfterPrune: bfsReport.floatingVoxelsAfterPrune,
    floatingVoxelCount: bfsReport.floatingVoxelsAfterPrune,
    zeroFloatingVoxelsVerified: bfsReport.floatingVoxelsAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    distinctColors: facadeReliefStats.distinctColors,
    distinctColorCount: facadeReliefStats.distinctColors,
    primitiveStamps: vol.primitiveCounter,
    boundsMinY: Number.isFinite(globalMinY) ? Math.round(globalMinY * 1000) / 1000 : vol.minY,
    boundsMaxY: Number.isFinite(globalMaxY) ? Math.round(globalMaxY * 1000) / 1000 : vol.maxY,
    facadeReliefStats,
  });

  const computedBounds = Object.freeze({
    min: Object.freeze({
      x: Number.isFinite(globalMinX) ? globalMinX : vol.minX,
      y: voxelStats.boundsMinY,
      z: Number.isFinite(globalMinZ) ? globalMinZ : vol.minZ,
    }),
    max: Object.freeze({
      x: Number.isFinite(globalMaxX) ? globalMaxX : vol.maxX,
      y: voxelStats.boundsMaxY,
      z: Number.isFinite(globalMaxZ) ? globalMaxZ : vol.maxZ,
    }),
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'buildings_civic',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: computedBounds,
    children,
    stats: voxelStats,
    voxelStats,
    facadeReliefStats,
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'buildings_civic',
      ...extraMeta,
      stats: voxelStats,
      voxelStats,
      facadeReliefStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          h.release();
        }
      }
      retainedHandles.length = 0;
      for (const g of ownedGeometries) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
      ownedGeometries.length = 0;
      for (const m of ownedMaterials) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
      ownedMaterials.length = 0;
      children.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: computedBounds,
    stats: voxelStats,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

export function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createWarfrontSocket(
  entityId,
  roleKey,
  floorId,
  actionId,
  floorY,
  cx,
  cz,
  approachDz = 0.9,
  yawRad = 3.1416
) {
  const ax = cx;
  const az = cz + approachDz;
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, ax, floorY, az, yawRad),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz, yawRad),
    exitLocal: makeSocketTransform(
      `${entityId}_${roleKey}_exit`,
      ax,
      floorY,
      az + (approachDz >= 0 ? 0.5 : -0.5),
      yawRad
    ),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.65,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}
