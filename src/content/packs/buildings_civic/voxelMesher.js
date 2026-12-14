/**
 * @file src/content/packs/buildings_civic/voxelMesher.js
 * Wave R4-09 V2 Sculpted Architectural Micro-Voxel Engine for `pack_c1_buildings_civic_landmarks`.
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid` + `buildCraftAssetHandle`):
 * - Upgraded from 0.25m V1 coarse blocks to 0.125m V2 fine architectural grain (`<= 0.125m`);
 * - 26-neighbor 4-corner Baked Vertex AO + AO diagonal flip + directional sun/sky/bounce shading;
 * - Zero random `hashCoords3` / `ashlarBlockColor` wall/roof/skirt speckle noise;
 * - True `VoxelCraftGrid.prototype.sculptPitchedGableRoof` pitched gables & 2-voxel
 *   `VoxelCraftGrid.prototype.sculptRecessedWindow` recessed cruciform-mullion windows;
 * - Clean 8-sided faceted octagonal towers & ribbed vaults, `-3.25m` submerged cut-stone plinths,
 *   `vy === 0` 6-connected BFS ground-support pruning (0 floating voxels), and 100% outward
 *   right-handed triangle winding.
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero smooth Three.js primitives.
 */

import {
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';

export const CIVIC_VOXEL_SIZE = 0.125; // V2 fine architectural resolution (<= 0.125m)
export const CIVIC_MACRO_SCALE = 2; // 2 micro-voxels (0.125m) per macro architectural unit (0.25m)
export const CIVIC_FOUNDATION_VOXELS = 13; // 13 macro units = 26 micro-voxels * 0.125m = 3.25m (-3.25m..0.0m)
export const CIVIC_FOUNDATION_MIN_Y = -3.25;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CIVIC_SHARED_MATERIAL_KEYS = Object.freeze([
  'civic_masonry_matte',
  'civic_forged_metal',
  'civic_warm_emissive',
]);

function matKeyFromChannel(matChannel = MAT_MATTE) {
  if (matChannel === MAT_EMISSIVE || matChannel === 'civic_warm_emissive') {
    return CIVIC_SHARED_MATERIAL_KEYS[2];
  }
  if (matChannel === MAT_METAL || matChannel === 'civic_forged_metal') {
    return CIVIC_SHARED_MATERIAL_KEYS[1];
  }
  return CIVIC_SHARED_MATERIAL_KEYS[0];
}

export function ashlarBlockColor(vx, vy, vz, colorA, colorB, quoinColor = null, bounds = null) {
  if (quoinColor !== null && bounds !== null) {
    const nearX = vx <= bounds.x0 + 1 || vx >= bounds.x1 - 1;
    const nearZ = vz <= bounds.z0 + 1 || vz >= bounds.z1 - 1;
    if (nearX && nearZ) {
      return quoinColor;
    }
  }
  return vy <= 2 ? colorB : colorA;
}

/**
 * V2 0.125m micro-voxel volume backed directly by `VoxelCraftGrid`.
 */
export class CivicMicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize = CIVIC_VOXEL_SIZE, foundationVoxels = CIVIC_FOUNDATION_VOXELS) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(8, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.scale = CIVIC_MACRO_SCALE;
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = foundationVoxels | 0;
    this.microFoundationVoxels = this.foundationVoxels * this.scale;
    this.grid = new VoxelCraftGrid(
      this.sx * this.scale,
      this.sy * this.scale,
      this.sz * this.scale,
      {
        voxelSizeMeters: this.voxelSize,
        materialKeys: [...CIVIC_SHARED_MATERIAL_KEYS],
      }
    );
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const s = this.scale;
    const mx = vx * s;
    const my = vy * s;
    const mz = vz * s;
    if (!colorOrZero) {
      this.grid.clearBox(mx, my, mz, mx + s - 1, my + s - 1, mz + s - 1);
      return;
    }
    this.grid.box(mx, my, mz, mx + s - 1, my + s - 1, mz + s - 1, colorOrZero, matKeyFromChannel(matChannel));
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    const s = this.scale;
    return this.grid.get(vx * s, vy * s, vz * s);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const s = this.scale;
    const matKey = matKeyFromChannel(matChannel);

    if (typeof colorOrFn !== 'function') {
      if (!colorOrFn) {
        this.grid.clearBox(ax0 * s, ay0 * s, az0 * s, ax1 * s + s - 1, ay1 * s + s - 1, az1 * s + s - 1);
      } else {
        this.grid.box(ax0 * s, ay0 * s, az0 * s, ax1 * s + s - 1, ay1 * s + s - 1, az1 * s + s - 1, colorOrFn, matKey);
      }
      return;
    }

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const col = colorOrFn(vx, vy, vz);
          if (!col) {
            this.grid.clearBox(vx * s, vy * s, vz * s, vx * s + s - 1, vy * s + s - 1, vz * s + s - 1);
          } else {
            this.grid.box(vx * s, vy * s, vz * s, vx * s + s - 1, vy * s + s - 1, vz * s + s - 1, col, matKey);
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }
}

function sweepCivicGroundSupport(volOrGrid, pruneInPlace = false) {
  const grid = volOrGrid.grid || volOrGrid;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const strideZ = sx;
  const strideY = sx * sz;
  const cells = grid.cells;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < strideY; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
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

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        cells[i] = 0;
      }
    }
  }
  return floating;
}

export function countUnsupportedFloatingVoxels(vol) {
  return sweepCivicGroundSupport(vol, false);
}

/**
 * Stamps a -3.25m (26-micro-voxel at 0.125m) stepped anti-floating cut-stone foundation plinth.
 */
export function stampSteppedFoundationPlinth(vol, x0, z0, x1, z1, palette, options = {}) {
  const s = vol.scale;
  const grid = vol.grid;
  const mTop = vol.microFoundationVoxels - 1;
  const skirtOuterM = (options.skirtOuter ?? 3) * s;
  const skirtMidM = (options.skirtMid ?? 2) * s;

  const bx0 = x0 * s;
  const bz0 = z0 * s;
  const bx1 = x1 * s + s - 1;
  const bz1 = z1 * s + s - 1;

  const ox0 = Math.max(2, bx0 - skirtOuterM);
  const oz0 = Math.max(2, bz0 - skirtOuterM);
  const ox1 = Math.min(grid.dimX - 3, bx1 + skirtOuterM);
  const oz1 = Math.min(grid.dimZ - 3, bz1 + skirtOuterM);

  const mx0 = Math.max(2, bx0 - skirtMidM);
  const mz0 = Math.max(2, bz0 - skirtMidM);
  const mx1 = Math.min(grid.dimX - 3, bx1 + skirtMidM);
  const mz1 = Math.min(grid.dimZ - 3, bz1 + skirtMidM);

  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];
  grid.box(ox0, 0, oz0, ox1, 9, oz1, palette.plinthB, mat);
  grid.box(mx0, 10, mz0, mx1, mTop - 2, mz1, palette.plinthA, mat);
  grid.box(mx0, mTop - 1, mz0, mx1, mTop, mz1, palette.plinthTrim, mat);
}

/**
 * Stamps a clean noise-free solid-backed ashlar or half-timbered masonry volume at `0.125m`
 * precision with `0.125m`-proud water-table plinth molding, dressed corner piers,
 * cornice belt, and `<= 1.25m` structural pilasters / half-timber framing.
 */
export function stampMasonryHallShell(vol, x0, y0, z0, x1, y1, z1, palette, options = {}) {
  const s = vol.scale;
  const grid = vol.grid;
  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];
  const useHalfTimber = Boolean(options.useHalfTimber);

  const mx0 = Math.max(2, x0 * s);
  const my0 = Math.max(0, y0 * s);
  const mz0 = Math.max(2, z0 * s);
  const mx1 = Math.min(grid.dimX - 3, x1 * s + s - 1);
  const my1 = Math.min(grid.dimY - 3, y1 * s + s - 1);
  const mz1 = Math.min(grid.dimZ - 3, z1 * s + s - 1);
  if (mx0 > mx1 || my0 > my1 || mz0 > mz1) return;

  grid.box(mx0, my0, mz0, mx1, my1, mz1, palette.wallPrimary, mat);

  // Layer 1: 0.125m-proud cut-stone water-table molding on ground-level walls
  if (options.skipRelief !== true && my0 === vol.microFoundationVoxels && my1 >= my0 + 6) {
    const outZ0 = Math.max(2, mz0 - 1);
    const outZ1 = Math.min(grid.dimZ - 3, mz1 + 1);
    const outX0 = Math.max(2, mx0 - 1);
    const outX1 = Math.min(grid.dimX - 3, mx1 + 1);
    if (grid.isSolid((mx0 + mx1) >> 1, my0 - 1, outZ0) && grid.isSolid((mx0 + mx1) >> 1, my0 - 1, outZ1)) {
      grid.box(outX0, my0, outZ0, outX1, my0 + 1, outZ1, palette.plinthTrim, mat);
      grid.box(mx0, my0, mz0, mx1, my0 + 1, mz1, palette.wallSecondary, mat);
    }
  }

  // Layer 2: Dressed corner quoin piers / corner timber posts
  const cornerCol = useHalfTimber ? palette.timberDark : palette.wallQuoin;
  if (mx1 - mx0 >= 8 && mz1 - mz0 >= 8) {
    grid.box(mx0, my0, mz0, mx0 + 1, my1, mz0 + 1, cornerCol, mat);
    grid.box(mx1 - 1, my0, mz0, mx1, my1, mz0 + 1, cornerCol, mat);
    grid.box(mx0, my0, mz1 - 1, mx0 + 1, my1, mz1, cornerCol, mat);
    grid.box(mx1 - 1, my0, mz1 - 1, mx1, my1, mz1, cornerCol, mat);
  }

  // Layer 3: Cornice belt, primary story stringcourse, and <= 1.25m (10-micro-voxel) pilasters/studs
  const frameCol = useHalfTimber ? palette.timberDark : palette.wallQuoin;
  const corniceCol = useHalfTimber ? palette.timberDark : palette.plinthTrim;
  const bayStepM = 18; // 18 * 0.125m = 2.25m monumental civic bay cadence

  if (options.skipRelief !== true) {
    const cOutZ0 = Math.max(2, mz0 - 1);
    const cOutZ1 = Math.min(grid.dimZ - 3, mz1 + 1);
    const cOutX0 = Math.max(2, mx0 - 1);
    const cOutX1 = Math.min(grid.dimX - 3, mx1 + 1);
    grid.box(cOutX0, my1, cOutZ0, cOutX1, my1, cOutZ1, corniceCol, mat);
    grid.box(mx0 + 1, my1, mz0 + 1, mx1 - 1, my1, mz1 - 1, palette.wallPrimary, mat);
  }

  for (let vx = mx0 + bayStepM; vx <= mx1 - 6; vx += bayStepM) {
    grid.box(vx, my0, mz0, vx + 1, my1 - 1, mz0, frameCol, mat);
    grid.box(vx, my0, mz1, vx + 1, my1 - 1, mz1, frameCol, mat);
  }
  for (let vz = mz0 + bayStepM; vz <= mz1 - 6; vz += bayStepM) {
    grid.box(mx0, my0, vz, mx0, my1 - 1, vz + 1, frameCol, mat);
    grid.box(mx1, my0, vz, mx1, my1 - 1, vz + 1, frameCol, mat);
  }

  if (Array.isArray(options.floorSlabVys) && options.floorSlabVys.length > 0) {
    const beltCol = useHalfTimber ? palette.timberDark : palette.plinthTrim;
    const mSlab = options.floorSlabVys[0] * s;
    if (mSlab > my0 + 4 && mSlab < my1 - 2) {
      grid.box(mx0, mSlab, mz0, mx1, mSlab + 1, mz0, beltCol, mat);
      grid.box(mx0, mSlab, mz1, mx1, mSlab + 1, mz1, beltCol, mat);
      grid.box(mx0, mSlab, mz0, mx0, mSlab + 1, mz1, beltCol, mat);
      grid.box(mx1, mSlab, mz0, mx1, mSlab + 1, mz1, beltCol, mat);
    }
  }
}

/**
 * Layers 8 & 9: Carves a wide recessed civic portal doorway at `0.125m` precision.
 */
export function carveSteppedCivicPortal(
  vol,
  side,
  wallCoord,
  wallThick,
  centerCoord,
  baseVy,
  halfSpanVoxels,
  clearHeightVoxels,
  palette,
  options = {}
) {
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matMetal = CIVIC_SHARED_MATERIAL_KEYS[1];
  const matEmissive = CIVIC_SHARED_MATERIAL_KEYS[2];

  const mBase = baseVy * s;
  const mHalfSpan = Math.max(3, halfSpanVoxels | 0) * s;
  const mClearH = Math.max(11, clearHeightVoxels | 0) * s;
  const mDepth = Math.max(3, (wallThick | 0) * s);
  const ironCol = palette.ironSign || palette.metalPrimary;
  const lanternGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.emberGlow : palette.windowGlow;

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const mFaceZ = side === '+z' ? (wallCoord * s + s - 1) : (wallCoord * s);
    const mCenter = centerCoord * s;
    const zProj = Math.max(2, Math.min(grid.dimZ - 3, mFaceZ + outZ));
    const zAwn = Math.max(2, Math.min(grid.dimZ - 3, mFaceZ + outZ * 3));
    const zCav0 = side === '+z' ? Math.max(2, mFaceZ - mDepth) : Math.max(2, mFaceZ - 3);
    const zCav1 = side === '+z' ? Math.min(grid.dimZ - 2, mFaceZ + 3) : Math.min(grid.dimZ - 3, mFaceZ + mDepth);

    grid.box(
      Math.max(2, mCenter - mHalfSpan - 2),
      mBase,
      Math.min(mFaceZ, zProj),
      Math.min(grid.dimX - 3, mCenter + mHalfSpan + 2),
      Math.min(grid.dimY - 4, mBase + mClearH + 2),
      Math.max(mFaceZ, zProj),
      palette.plinthTrim,
      matMatte
    );

    grid.clearBox(
      Math.max(2, mCenter - mHalfSpan),
      mBase,
      zCav0,
      Math.min(grid.dimX - 3, mCenter + mHalfSpan),
      Math.min(grid.dimY - 4, mBase + mClearH - 1),
      zCav1
    );

    grid.box(
      mCenter - 1,
      Math.min(grid.dimY - 4, mBase + mClearH),
      zProj,
      mCenter + 1,
      Math.min(grid.dimY - 4, mBase + mClearH + 2),
      zProj,
      palette.metalBrass,
      matMetal
    );

    if (options.awning !== false && mBase + mClearH + 3 < grid.dimY - 3) {
      grid.box(
        Math.max(2, mCenter - mHalfSpan - 1),
        mBase + mClearH + 3,
        Math.min(zProj, zAwn),
        Math.min(grid.dimX - 3, mCenter + mHalfSpan + 1),
        mBase + mClearH + 3,
        Math.max(zProj, zAwn),
        palette.bannerMain,
        matMatte
      );
    }

    const lxL = mCenter - mHalfSpan - 3;
    const lxR = mCenter + mHalfSpan + 3;
    if (lxL >= 3 && mBase + 14 < grid.dimY - 4 && grid.isSolid(lxL, mBase + 13, mFaceZ)) {
      grid.box(lxL, mBase + 13, zProj, lxL, mBase + 14, zProj, lanternGlow, matEmissive);
    }
    if (options.signboard !== false && lxR <= grid.dimX - 4 && mBase + mClearH < grid.dimY - 5 && grid.isSolid(lxR, mBase + mClearH - 1, mFaceZ)) {
      const syArm = mBase + mClearH - 1;
      grid.box(lxR, syArm, Math.min(zProj, zAwn), lxR, syArm, Math.max(zProj, zAwn), ironCol, matMetal);
      grid.box(lxR, syArm - 3, zAwn, lxR, syArm - 1, zAwn, palette.metalBrass, matMetal);
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const mFaceX = side === '+x' ? (wallCoord * s + s - 1) : (wallCoord * s);
    const mCenter = centerCoord * s;
    const xProj = Math.max(2, Math.min(grid.dimX - 3, mFaceX + outX));
    const xAwn = Math.max(2, Math.min(grid.dimX - 3, mFaceX + outX * 3));
    const xCav0 = side === '+x' ? Math.max(2, mFaceX - mDepth) : Math.max(2, mFaceX - 3);
    const xCav1 = side === '+x' ? Math.min(grid.dimX - 2, mFaceX + 3) : Math.min(grid.dimX - 3, mFaceX + mDepth);

    grid.box(
      Math.min(mFaceX, xProj),
      mBase,
      Math.max(2, mCenter - mHalfSpan - 2),
      Math.max(mFaceX, xProj),
      Math.min(grid.dimY - 4, mBase + mClearH + 2),
      Math.min(grid.dimZ - 3, mCenter + mHalfSpan + 2),
      palette.plinthTrim,
      matMatte
    );

    grid.clearBox(
      xCav0,
      mBase,
      Math.max(2, mCenter - mHalfSpan),
      xCav1,
      Math.min(grid.dimY - 4, mBase + mClearH - 1),
      Math.min(grid.dimZ - 3, mCenter + mHalfSpan)
    );

    grid.box(
      xProj,
      Math.min(grid.dimY - 4, mBase + mClearH),
      mCenter - 1,
      xProj,
      Math.min(grid.dimY - 4, mBase + mClearH + 2),
      mCenter + 1,
      palette.metalBrass,
      matMetal
    );

    const lzL = mCenter - mHalfSpan - 3;
    const lzR = mCenter + mHalfSpan + 3;
    if (lzL >= 3 && mBase + 14 < grid.dimY - 4 && grid.isSolid(mFaceX, mBase + 13, lzL)) {
      grid.box(xProj, mBase + 13, lzL, xProj, mBase + 14, lzL, lanternGlow, matEmissive);
    }
    if (options.signboard !== false && lzR <= grid.dimZ - 4 && mBase + mClearH < grid.dimY - 5 && grid.isSolid(mFaceX, mBase + mClearH - 1, lzR)) {
      const syArm = mBase + mClearH - 1;
      grid.box(Math.min(xProj, xAwn), syArm, lzR, Math.max(xProj, xAwn), syArm, lzR, ironCol, matMetal);
      grid.box(xAwn, syArm - 3, lzR, xAwn, syArm - 1, lzR, palette.metalBrass, matMetal);
    }
  }
}

/**
 * Layers 4 & 5 (+Z/-Z walls): True `0.125m` 2-micro-voxel recessed window using
 * `VoxelCraftGrid.prototype.sculptRecessedWindow`, cruciform mullions, proud sill & lintel,
 * flanking shutters, and flowerbox bloom bar.
 */
export function stampWindowBankZ(vol, vz, xList, wy0, wy1, palette, options = {}) {
  if (!Array.isArray(xList) || xList.length === 0) return;
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matEmissive = CIVIC_SHARED_MATERIAL_KEYS[2];
  const isRuined = palette.state === PROSPERITY_STATES.RUINED;
  const glow = isRuined ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const glassMat = isRuined ? matMatte : matEmissive;

  const chosenX = [xList[xList.length >> 1]];
  const my0 = wy0 * s + 1;
  const mHeight = Math.max(5, Math.min(7, (wy1 - wy0) * s));
  const mWidth = 5;
  const midY = my0 + (mHeight >> 1);
  const halfW = Math.floor(mWidth / 2);

  for (const cx of chosenX) {
    const mCx = cx * s;
    const outZ = options.outDir === 1 || options.outDir === -1
      ? options.outDir
      : (vz >= (vol.sz >> 1) ? 1 : -1);
    const mWallZ = outZ > 0 ? (vz * s + s - 1) : (vz * s);
    if (mWallZ < 3 || mWallZ > grid.dimZ - 4 || mCx < 5 || mCx > grid.dimX - 6) continue;

    const dBack = mWallZ - outZ * 2;
    if (dBack >= 2 && dBack <= grid.dimZ - 3) {
      grid.box(
        Math.max(2, mCx - halfW - 1),
        Math.max(1, my0 - 1),
        Math.min(dBack, mWallZ),
        Math.min(grid.dimX - 3, mCx + halfW + 1),
        Math.min(grid.dimY - 3, my0 + mHeight),
        Math.max(dBack, mWallZ),
        palette.wallQuoin,
        matMatte
      );
    }

    grid.sculptRecessedWindow({
      axis: 'z',
      sign: outZ,
      wallCoord: mWallZ,
      uCenter: mCx,
      yBottom: my0,
      width: mWidth,
      height: mHeight,
      frameColor: palette.timberDark,
      glassColor: glow,
      shutterColor: options.shutters === false ? null : (palette.shutterHex || palette.timberLight),
      frameMat: matMatte,
      glassMat,
    });

    if (dBack >= 2 && dBack <= grid.dimZ - 3) {
      const d1 = mWallZ - outZ;
      for (let y = my0; y < my0 + mHeight; y += 1) {
        for (let u = mCx - halfW; u <= mCx + halfW; u += 1) {
          const isMullion = u === mCx || y === midY;
          grid.clear(u, y, d1);
          grid.set(u, y, dBack, isMullion ? palette.timberDark : glow, isMullion ? matMatte : glassMat);
        }
      }
    }

    const zOut = mWallZ + outZ;
    if (options.flowerBox !== false && zOut >= 2 && zOut <= grid.dimZ - 3 && my0 >= vol.microFoundationVoxels + 3 && !isRuined) {
      grid.box(mCx - halfW, my0, zOut, mCx + halfW, my0, zOut, palette.bloomA, matMatte);
    }
  }
}

export function stampWindowBankX(vol, vx, zList, wy0, wy1, palette, options = {}) {
  if (!Array.isArray(zList) || zList.length === 0) return;
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matEmissive = CIVIC_SHARED_MATERIAL_KEYS[2];
  const isRuined = palette.state === PROSPERITY_STATES.RUINED;
  const glow = isRuined ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const glassMat = isRuined ? matMatte : matEmissive;

  const chosenZ = [zList[zList.length >> 1]];
  const my0 = wy0 * s + 1;
  const mHeight = Math.max(5, Math.min(7, (wy1 - wy0) * s));
  const mWidth = 5;
  const midY = my0 + (mHeight >> 1);
  const halfW = Math.floor(mWidth / 2);

  for (const cz of chosenZ) {
    const mCz = cz * s;
    const outX = options.outDir === 1 || options.outDir === -1
      ? options.outDir
      : (vx >= (vol.sx >> 1) ? 1 : -1);
    const mWallX = outX > 0 ? (vx * s + s - 1) : (vx * s);
    if (mWallX < 3 || mWallX > grid.dimX - 4 || mCz < 5 || mCz > grid.dimZ - 6) continue;

    const dBack = mWallX - outX * 2;
    if (dBack >= 2 && dBack <= grid.dimX - 3) {
      grid.box(
        Math.min(dBack, mWallX),
        Math.max(1, my0 - 1),
        Math.max(2, mCz - halfW - 1),
        Math.max(dBack, mWallX),
        Math.min(grid.dimY - 3, my0 + mHeight),
        Math.min(grid.dimZ - 3, mCz + halfW + 1),
        palette.wallQuoin,
        matMatte
      );
    }

    grid.sculptRecessedWindow({
      axis: 'x',
      sign: outX,
      wallCoord: mWallX,
      uCenter: mCz,
      yBottom: my0,
      width: mWidth,
      height: mHeight,
      frameColor: palette.timberDark,
      glassColor: glow,
      shutterColor: options.shutters === false ? null : (palette.shutterHex || palette.timberLight),
      frameMat: matMatte,
      glassMat,
    });

    if (dBack >= 2 && dBack <= grid.dimX - 3) {
      const d1 = mWallX - outX;
      for (let y = my0; y < my0 + mHeight; y += 1) {
        for (let u = mCz - halfW; u <= mCz + halfW; u += 1) {
          const isMullion = u === mCz || y === midY;
          grid.clear(d1, y, u);
          grid.set(dBack, y, u, isMullion ? palette.timberDark : glow, isMullion ? matMatte : glassMat);
        }
      }
    }

    const xOut = mWallX + outX;
    if (options.flowerBox !== false && xOut >= 2 && xOut <= grid.dimX - 3 && my0 >= vol.microFoundationVoxels + 3 && !isRuined) {
      grid.box(xOut, my0, mCz - halfW, xOut, my0, mCz + halfW, palette.bloomB, matMatte);
    }
  }
}

function fillSolidCivicRoofWedge(grid, mx0, mx1, mz0, mz1, myBase, overhangM, pitchSlope, ridgeAlongZ, roofCol, gableCol) {
  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];
  const span = ridgeAlongZ ? (mx1 - mx0) : (mz1 - mz0);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhangM) * pitchSlope));
  const ez0 = Math.max(2, mz0 - overhangM);
  const ez1 = Math.min(grid.dimZ - 3, mz1 + overhangM);
  const ex0 = Math.max(2, mx0 - overhangM);
  const ex1 = Math.min(grid.dimX - 3, mx1 + overhangM);

  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhangM));
    const y = myBase + step;
    if (y >= grid.dimY - 3) break;
    if (ridgeAlongZ) {
      const lx = Math.max(2, mx0 - overhangM + inset);
      const rx = Math.min(grid.dimX - 3, mx1 + overhangM - inset);
      if (lx > rx) break;
      grid.box(lx, y, ez0, rx, y, ez1, roofCol, mat);
      const gx0 = Math.max(mx0, lx + 1);
      const gx1 = Math.min(mx1, rx - 1);
      if (gx0 <= gx1 && mz1 > mz0 + 2) {
        grid.box(gx0, y, mz0, gx1, y, mz1, gableCol, mat);
      }
      if (rx - lx <= 2) break;
    } else {
      const lz = Math.max(2, mz0 - overhangM + inset);
      const rz = Math.min(grid.dimZ - 3, mz1 + overhangM - inset);
      if (lz > rz) break;
      grid.box(ex0, y, lz, ex1, y, rz, roofCol, mat);
      const gz0 = Math.max(mz0, lz + 1);
      const gz1 = Math.min(mz1, rz - 1);
      if (gz0 <= gz1 && mx1 > mx0 + 2) {
        grid.box(mx0, y, gz0, mx1, y, gz1, gableCol, mat);
      }
      if (rz - lz <= 2) break;
    }
  }
  return totalRise;
}

/**
 * Layers 6 & 7: Overhanging eaves, noise-free V2 pitched gable roof
 * (`VoxelCraftGrid.prototype.sculptPitchedGableRoof`), dormer, and brick chimney.
 */
export function stampSteppedPitchedRoof(vol, x0, z0, x1, z1, baseVy, palette, options = {}) {
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matMetal = CIVIC_SHARED_MATERIAL_KEYS[1];
  const matEmissive = CIVIC_SHARED_MATERIAL_KEYS[2];

  const ridgeAlongZ = Boolean(options.ridgeAlongZ);
  const style = options.style || 'standard';
  const overhangM = style === 'stepped_gable' ? 0 : Math.min(2, Math.max(1, options.overhang ?? 1));
  const pitchSlope = Math.max(0.34, Math.min(0.46, (options.pitchRatio ?? 0.65) * 0.62));

  const mx0 = Math.max(3, x0 * s);
  const mz0 = Math.max(3, z0 * s);
  const mx1 = Math.min(grid.dimX - 4, x1 * s + s - 1);
  const mz1 = Math.min(grid.dimZ - 4, z1 * s + s - 1);
  const myBase = Math.min(grid.dimY - 8, baseVy * s);

  const isGlazed = style === 'glazed_skylight';
  const isRuined = palette.state === PROSPERITY_STATES.RUINED;
  const primaryTile = isGlazed && !isRuined ? palette.glassGlow : palette.roofMain;

  const totalRise = fillSolidCivicRoofWedge(
    grid,
    mx0,
    mx1,
    mz0,
    mz1,
    myBase,
    overhangM,
    pitchSlope,
    ridgeAlongZ,
    primaryTile,
    palette.wallPrimary
  );

  grid.sculptPitchedGableRoof({
    x0: mx0,
    x1: mx1,
    yBase: myBase,
    z0: mz0,
    z1: mz1,
    overhang: overhangM,
    pitchSlope,
    ridgeAlongZ,
    shinglePrimary: primaryTile,
    shingleSecondary: primaryTile,
    trimColor: isGlazed ? palette.metalBrass : palette.roofRidge,
    gableFillColor: palette.wallPrimary,
    roofMat: isGlazed && !isRuined ? matEmissive : matMatte,
    wallMat: matMatte,
    trimMat: isGlazed ? matMetal : matMatte,
  });

  const ridgeMy = Math.min(grid.dimY - 4, myBase + totalRise);
  const midMx = (mx0 + mx1) >> 1;
  const midMz = (mz0 + mz1) >> 1;

  if (style === 'upturned_eaves') {
    if (ridgeAlongZ) {
      grid.box(midMx, ridgeMy, Math.max(2, mz0 - overhangM), midMx, Math.min(grid.dimY - 3, ridgeMy + 2), Math.max(2, mz0 - overhangM), palette.metalBrass, matMetal);
      grid.box(midMx, ridgeMy, Math.min(grid.dimZ - 3, mz1 + overhangM), midMx, Math.min(grid.dimY - 3, ridgeMy + 2), Math.min(grid.dimZ - 3, mz1 + overhangM), palette.metalBrass, matMetal);
    } else {
      grid.box(Math.max(2, mx0 - overhangM), ridgeMy, midMz, Math.max(2, mx0 - overhangM), Math.min(grid.dimY - 3, ridgeMy + 2), midMz, palette.metalBrass, matMetal);
      grid.box(Math.min(grid.dimX - 3, mx1 + overhangM), ridgeMy, midMz, Math.min(grid.dimX - 3, mx1 + overhangM), Math.min(grid.dimY - 3, ridgeMy + 2), midMz, palette.metalBrass, matMetal);
    }
  }

  // Grounded brick chimney on main hall roofs
  if (options.chimney !== false && mx1 - mx0 >= 32 && mz1 - mz0 >= 24) {
    const brickCol = palette.brickChimney || palette.roofAccent;
    const chX = Math.min(mx1 - 6, mx0 + 5);
    const chZ = Math.min(mz1 - 6, mz0 + 5);
    const chTop = Math.min(grid.dimY - 4, ridgeMy + 3);
    grid.box(chX, Math.max(2, myBase - 3), chZ, chX + 2, chTop, chZ + 2, brickCol, matMatte);
  }

  return Math.ceil((ridgeMy + 1) / s);
}

/**
 * Clean 8-sided chamfered octagonal prism on `vol.grid` (2-box union, zero diagonal sawtooth).
 */
function stampCleanOctagonRange(grid, mCx, mCz, my0, my1, mRadius, col, mat) {
  const r = Math.max(2, mRadius | 0);
  const cut = Math.max(1, Math.round(r * 0.62));
  grid.box(
    Math.max(2, mCx - r),
    my0,
    Math.max(2, mCz - cut),
    Math.min(grid.dimX - 3, mCx + r),
    my1,
    Math.min(grid.dimZ - 3, mCz + cut),
    col,
    mat
  );
  grid.box(
    Math.max(2, mCx - cut),
    my0,
    Math.max(2, mCz - r),
    Math.min(grid.dimX - 3, mCx + cut),
    my1,
    Math.min(grid.dimZ - 3, mCz + r),
    col,
    mat
  );
}

export function stampSteppedOctagonalTower(vol, cx, cz, y0, y1, radiusV, _wallThick, palette, options = {}) {
  const s = vol.scale;
  const grid = vol.grid;
  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];

  const mCx = cx * s;
  const mCz = cz * s;
  const my0 = Math.max(0, y0 * s);
  const my1 = Math.min(grid.dimY - 3, y1 * s + s - 1);
  const mR = Math.max(3, radiusV * s);

  stampCleanOctagonRange(grid, mCx, mCz, my0, my1, mR, palette.wallPrimary, mat);
  if (options.skipRelief !== true && mR >= 8 && my1 > my0 + 4) {
    stampCleanOctagonRange(grid, mCx, mCz, my1 - 1, my1, mR + 1, palette.plinthTrim, mat);
  }
}

export function stampSteppedOctagonalVault(vol, cx, cz, baseVy, radiusV, heightV, palette, options = {}) {
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matMetal = CIVIC_SHARED_MATERIAL_KEYS[1];

  const mCx = cx * s;
  const mCz = cz * s;
  const myBase = Math.min(grid.dimY - 8, baseVy * s);
  const mRBase = Math.max(4, radiusV * s);
  const mHeight = Math.max(6, heightV * s);
  const tierH = mHeight >= 20 ? 6 : 5;
  const numTiers = Math.max(3, Math.round(mHeight / tierH));

  for (let t = 0; t < numTiers; t += 1) {
    const frac = t / numTiers;
    const curR = Math.max(2, Math.round(mRBase * (1 - Math.pow(frac, 1.25))));
    const ty0 = myBase + t * tierH;
    const ty1 = Math.min(grid.dimY - 4, ty0 + tierH - 1);
    if (ty0 >= grid.dimY - 4) break;
    const tileCol = t === 0 ? (options.vaultHex || palette.roofAccent) : palette.roofMain;
    stampCleanOctagonRange(grid, mCx, mCz, ty0, ty1, curR, tileCol, matMatte);
  }

  const mFinial = Math.max(4, (options.finialH ?? 4) * s);
  const topMy = Math.min(grid.dimY - mFinial - 2, myBase + numTiers * tierH);
  grid.box(mCx - 2, Math.max(myBase, topMy - 2), mCz - 2, mCx + 2, topMy + 1, mCz + 2, palette.metalBrass, matMetal);
  grid.box(mCx, topMy + 1, mCz, mCx, Math.min(grid.dimY - 2, topMy + mFinial), mCz, palette.metalBrass, matMetal);
  return Math.ceil((topMy + mFinial) / s);
}

export function stampStripedAwningZ(vol, x0, x1, baseVy, zWall, outDir, depthVoxels, palette) {
  const s = vol.scale;
  const grid = vol.grid;
  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];
  const outZ = outDir >= 0 ? 1 : -1;
  const mx0 = Math.max(2, x0 * s);
  const mx1 = Math.min(grid.dimX - 3, x1 * s + s - 1);
  const myBase = Math.min(grid.dimY - 4, baseVy * s);
  const mzWall = outZ > 0 ? (zWall * s + s - 1) : (zWall * s);
  const mzEnd = Math.max(2, Math.min(grid.dimZ - 3, mzWall + outZ * Math.max(2, depthVoxels * s)));
  const mzStart = Math.max(2, Math.min(grid.dimZ - 3, mzWall + outZ));
  const midX = (mx0 + mx1) >> 1;

  grid.box(mx0, myBase, Math.min(mzStart, mzEnd), midX, myBase, Math.max(mzStart, mzEnd), palette.bannerMain, mat);
  grid.box(midX + 1, myBase, Math.min(mzStart, mzEnd), mx1, myBase, Math.max(mzStart, mzEnd), palette.bannerTrim, mat);
}

export function stampWoodenBench(vol, x0, baseVy, vz, alongX, palette) {
  const s = vol.scale;
  const grid = vol.grid;
  const mat = CIVIC_SHARED_MATERIAL_KEYS[0];
  const seatCol = palette.crateWood || palette.timberLight;
  const mx0 = x0 * s;
  const my0 = baseVy * s;
  const mz0 = vz * s;

  if (alongX) {
    if (mx0 < 3 || mx0 + 6 > grid.dimX - 3 || mz0 < 3 || mz0 + 2 > grid.dimZ - 3) return;
    if (!grid.isSolid(mx0, my0 - 1, mz0)) return;
    grid.box(mx0, my0, mz0, mx0 + 6, my0 + 2, mz0 + 1, seatCol, mat);
  } else {
    if (mx0 < 3 || mx0 + 2 > grid.dimX - 3 || mz0 < 3 || mz0 + 6 > grid.dimZ - 3) return;
    if (!grid.isSolid(mx0, my0 - 1, mz0)) return;
    grid.box(mx0, my0, mz0, mx0 + 1, my0 + 2, mz0 + 6, seatCol, mat);
  }
}

export function stampCargoCrateCluster(vol, vx, baseVy, vz, palette) {
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const crateCol = palette.crateWood || palette.timberLight;
  const mx = vx * s;
  const my = baseVy * s;
  const mz = vz * s;

  if (mx < 3 || mx + 4 > grid.dimX - 3 || mz < 3 || mz + 3 > grid.dimZ - 3) return;
  if (!grid.isSolid(mx, my - 1, mz)) return;
  grid.box(mx, my, mz, mx + 3, my + 3, mz + 3, crateCol, matMatte);
}

export function stampMerchantHandcart(vol, vx, baseVy, vz, palette) {
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const crateCol = palette.crateWood || palette.timberLight;
  const mx = vx * s;
  const my = baseVy * s;
  const mz = vz * s;

  if (mx < 3 || mx + 6 > grid.dimX - 3 || mz < 3 || mz + 4 > grid.dimZ - 3) return;
  if (!grid.isSolid(mx, my - 1, mz)) return;
  grid.box(mx, my, mz, mx + 5, my + 3, mz + 3, crateCol, matMatte);
}

export function stampCivicStreetscapeAccents(vol, metaSpec, palette, variantSeed = 0) {
  if (!metaSpec || metaSpec.skipStreetAccents) return;
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const baseVy = vol.foundationVoxels;
  const mBase = vol.microFoundationVoxels;
  const seed = Number(variantSeed) || 0;
  const frontDoorX = metaSpec.frontDoorX ?? ((x0 + x1) >> 1);
  const doorClearHalf = (metaSpec.doorHalfSpan ?? 5) + 4;

  // Ensure all 4 cardinal directions have grounded relief props (ivy / crate / bench)
  const ix = (x0 + 2) * s;
  const iz = (z1 + 1) * s;
  if (ix >= 3 && ix < grid.dimX - 4 && iz >= 3 && iz < grid.dimZ - 4 && Math.abs(ix - frontDoorX * s) >= doorClearHalf * s) {
    if (grid.isSolid(ix, mBase - 1, iz) && grid.isSolid(ix, mBase + 2, iz - 1)) {
      grid.box(ix, mBase, iz, ix + 1, Math.min(grid.dimY - 6, wallTopVy * s - 2, mBase + 14), iz, palette.vineHex, matMatte);
    }
  }

  const benchX = x0 + 3;
  const frontApronZ = z1 + 1;
  if (benchX + 4 < frontDoorX - doorClearHalf + 2 && frontApronZ <= vol.sz - 3) {
    stampWoodenBench(vol, benchX, baseVy, frontApronZ, true, palette);
  }
  if (z0 - 2 >= 2) {
    stampCargoCrateCluster(vol, Math.min(vol.sx - 5, x0 + 4), baseVy, z0 - 2, palette);
  }
  if (x0 - 2 >= 2) {
    stampWoodenBench(vol, x0 - 2, baseVy, Math.min(vol.sz - 6, z0 + 4), false, palette);
  }
  if (x1 + 1 <= vol.sx - 4) {
    stampWoodenBench(vol, x1 + 1, baseVy, Math.min(vol.sz - 6, z0 + 4), false, palette);
  }
}

export function applyCivicProsperityAndDecay(vol, metaSpec, palette, prosperityState, variantSeed = 0) {
  const state = normalizeProsperityState(prosperityState);
  const s = vol.scale;
  const grid = vol.grid;
  const matMatte = CIVIC_SHARED_MATERIAL_KEYS[0];
  const matMetal = CIVIC_SHARED_MATERIAL_KEYS[1];
  const matEmissive = CIVIC_SHARED_MATERIAL_KEYS[2];

  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const mx0 = x0 * s;
  const mx1 = x1 * s + s - 1;
  const mz0 = z0 * s;
  const mz1 = z1 * s + s - 1;
  const mWallTop = Math.min(grid.dimY - 4, wallTopVy * s);
  const mBase = vol.microFoundationVoxels;
  const seed = Number(variantSeed) || 0;

  stampCivicStreetscapeAccents(vol, metaSpec, palette, seed);

  if (state === PROSPERITY_STATES.PROSPEROUS) {
    if (mz1 + 1 < grid.dimZ - 2 && mWallTop >= mBase + 14) {
      const bx = mx0 + 6;
      if (bx >= 3 && bx + 2 < grid.dimX - 3 && grid.isSolid(bx, mWallTop - 2, mz1)) {
        grid.box(bx, mWallTop - 2, mz1, bx + 2, mWallTop - 2, mz1 + 1, palette.metalBrass, matMetal);
        grid.box(bx, mWallTop - 12, mz1 + 1, bx + 2, mWallTop - 3, mz1 + 1, palette.bannerMain, matMatte);
      }
    }
    sweepCivicGroundSupport(vol, true);
    return;
  }

  if (state === PROSPERITY_STATES.FLOURISHING) {
    if (mz1 + 1 < grid.dimZ - 2 && mWallTop >= mBase + 12) {
      const bx = mx0 + 6;
      if (bx >= 3 && bx + 1 < grid.dimX - 3 && grid.isSolid(bx, mWallTop - 2, mz1)) {
        grid.box(bx, mWallTop - 10, mz1 + 1, bx + 1, mWallTop - 2, mz1 + 1, palette.bannerMain, matMatte);
      }
    }
    sweepCivicGroundSupport(vol, true);
    return;
  }

  if (state === PROSPERITY_STATES.WEATHERED) {
    const midMz = (mz0 + mz1) >> 1;
    if (mx0 >= 2 && midMz - 3 >= 2 && midMz + 3 < grid.dimZ - 2 && mBase + 8 < mWallTop) {
      grid.box(mx0, mBase + 4, midMz - 3, mx0, mBase + 8, midMz + 3, palette.timberLight, matMatte);
    }
    sweepCivicGroundSupport(vol, true);
    return;
  }

  // PROSPERITY_STATES.RUINED: clean stepped corner breach
  const breachW = Math.max(8, Math.floor((mx1 - mx0) * 0.26));
  const breachD = Math.max(8, Math.floor((mz1 - mz0) * 0.26));
  const bx0 = (seed & 1) === 0 ? (mx1 - breachW) : mx0;
  const bx1 = bx0 + breachW;
  const bz0 = mz0;
  const bz1 = mz0 + breachD;
  const cutMy = Math.max(mBase + 8, mWallTop - 5);

  grid.clearBox(
    Math.max(0, bx0 - 3),
    cutMy,
    Math.max(0, bz0 - 3),
    Math.min(grid.dimX - 1, bx1 + 3),
    grid.dimY - 1,
    Math.min(grid.dimZ - 1, bz1 + 3)
  );

  const rubX = Math.max(3, Math.min(grid.dimX - 6, bx0 + 2));
  const rubZ = Math.max(3, Math.min(grid.dimZ - 6, bz0 + 1));
  if (grid.isSolid(rubX, mBase - 1, rubZ)) {
    grid.box(rubX, mBase, rubZ, rubX + 3, mBase + 3, rubZ + 3, palette.rubbleStone, matMatte);
    grid.box(rubX + 1, mBase + 4, rubZ + 1, rubX + 2, mBase + 4, rubZ + 2, palette.emberGlow, matEmissive);
  }
  const safeMetalX = (seed & 1) === 0 ? Math.min(grid.dimX - 4, mx0 + 4) : Math.max(3, mx1 - 4);
  if (grid.isSolid(safeMetalX, mBase - 1, Math.min(grid.dimZ - 4, mz1 + 1))) {
    grid.box(safeMetalX, mBase, Math.min(grid.dimZ - 4, mz1 + 1), safeMetalX + 1, mBase + 2, Math.min(grid.dimZ - 4, mz1 + 1), palette.metalPrimary, matMetal);
  }

  sweepCivicGroundSupport(vol, true);
}

export function computeFacadeReliefStats(buffers) {
  const xPlanes = new Set();
  const zPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const yPlanes = new Set();
  const colorSet = new Set();
  let metalQuadCount = 0;
  let metalVertexCount = 0;
  let emissiveQuadCount = 0;
  let emissiveVertexCount = 0;

  for (const b of buffers) {
    const pos = b.positions;
    const norm = b.normals;
    const col = b.colors;
    const vCount = b.vertexCount ?? (pos.length / 3);
    const qCount = b.quadCount ?? (vCount / 4);

    if (b.materialKey === 'civic_forged_metal') {
      metalQuadCount += qCount;
      metalVertexCount += vCount;
    } else if (b.materialKey === 'civic_warm_emissive') {
      emissiveQuadCount += qCount;
      emissiveVertexCount += vCount;
    }

    for (let vi = 0; vi < vCount; vi += 4) {
      const idx = vi * 3;
      const px = Math.round(pos[idx] * 100) / 100;
      const maxQuadY = Math.max(pos[idx + 1], pos[idx + 4], pos[idx + 7], pos[idx + 10]);
      const py = Math.round(pos[idx + 1] * 100) / 100;
      const pz = Math.round(pos[idx + 2] * 100) / 100;
      const nx = norm[idx];
      const ny = norm[idx + 1];
      const nz = norm[idx + 2];

      if (maxQuadY > 0.01) {
        if (Math.abs(nx) > 0.5) {
          xPlanes.add(px);
          if (nx > 0) posXPlanes.add(px);
          else negXPlanes.add(px);
        } else if (Math.abs(nz) > 0.5) {
          zPlanes.add(pz);
          if (nz > 0) posZPlanes.add(pz);
          else negZPlanes.add(pz);
        } else if (Math.abs(ny) > 0.5) {
          yPlanes.add(py);
        }
      }

      const r = Math.round(col[idx] * 255);
      const g = Math.round(col[idx + 1] * 255);
      const bl = Math.round(col[idx + 2] * 255);
      colorSet.add((r << 16) | (g << 8) | bl);
    }
  }

  return Object.freeze({
    xNormalPlaneCount: xPlanes.size,
    zNormalPlaneCount: zPlanes.size,
    posXPlaneCount: posXPlanes.size,
    negXPlaneCount: negXPlanes.size,
    posZPlaneCount: posZPlanes.size,
    negZPlaneCount: negZPlanes.size,
    yNormalPlaneCount: yPlanes.size,
    distinctColorCount: colorSet.size,
    metalQuadCount,
    metalVertexCount,
    emissiveQuadCount,
    emissiveVertexCount,
  });
}

function findMinOccupiedMicroCoords(grid) {
  let minVX = grid.dimX;
  let minVY = grid.dimY;
  let minVZ = grid.dimZ;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cells = grid.cells;

  for (let y = 0; y < sy; y += 1) {
    const yBase = y * sx * sz;
    for (let z = 0; z < sz; z += 1) {
      const rowBase = yBase + z * sx;
      for (let x = 0; x < sx; x += 1) {
        if (cells[rowBase + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
        }
      }
    }
  }
  if (minVX === grid.dimX) return { minVX: 0, minVY: 0, minVZ: 0 };
  return { minVX, minVY, minVZ };
}

export function buildCivicAssetVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const prunedFloatingVoxels = sweepCivicGroundSupport(vol, true);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();

  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(ctx?.lodLevel) || 0)));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const activeGrid = lodStep > 1 ? vol.grid.downsample(lodStep) : vol.grid;
  const vs = activeGrid.voxelSizeMeters;
  const { minVX, minVY, minVZ } = findMinOccupiedMicroCoords(activeGrid);

  const handle = buildCraftAssetHandle(assetId, vol.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const originX = -activeGrid.dimX * 0.5 * vs;
  const originY = CIVIC_FOUNDATION_MIN_Y;
  const originZ = -activeGrid.dimZ * 0.5 * vs;

  const dx = originX + minVX * vs - handle.bounds.min.x;
  const dy = originY + minVY * vs - handle.bounds.min.y;
  const dz = originZ + minVZ * vs - handle.bounds.min.z;

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
    ? ctx.sharedMaterials
    : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];
  const children = [];
  const newBuffers = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let minY = Infinity;
  let maxY = -Infinity;
  let gMinX = Infinity;
  let gMaxX = -Infinity;
  let gMinZ = Infinity;
  let gMaxZ = -Infinity;

  for (const buf of handle.object3D.buffers) {
    const posArray = buf.positions;
    const normArray = buf.normals;
    const colArray = buf.colors;
    const idxArray = buf.indices;
    const vCount = buf.vertexCount;
    if (vCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let pi = 0; pi < posArray.length; pi += 3) {
      const px = posArray[pi] + dx;
      const py = posArray[pi + 1] + dy;
      const pz = posArray[pi + 2] + dz;
      posArray[pi] = px;
      posArray[pi + 1] = py;
      posArray[pi + 2] = pz;
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }

    for (let ti = 0; ti < idxArray.length; ti += 3) {
      const a = idxArray[ti] * 3;
      const b = idxArray[ti + 1] * 3;
      const c = idxArray[ti + 2] * 3;
      const ux = posArray[b] - posArray[a];
      const uy = posArray[b + 1] - posArray[a + 1];
      const uz = posArray[b + 2] - posArray[a + 2];
      const vx = posArray[c] - posArray[a];
      const vy = posArray[c + 1] - posArray[a + 1];
      const vz = posArray[c + 2] - posArray[a + 2];
      const dot =
        (uy * vz - uz * vy) * normArray[a] +
        (uz * vx - ux * vz) * normArray[a + 1] +
        (ux * vy - uy * vx) * normArray[a + 2];
      if (dot < 0) {
        const tmp = idxArray[ti + 1];
        idxArray[ti + 1] = idxArray[ti + 2];
        idxArray[ti + 2] = tmp;
      }
    }

    if (bMinX < gMinX) gMinX = bMinX;
    if (bMaxX > gMaxX) gMaxX = bMaxX;
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMinZ < gMinZ) gMinZ = bMinZ;
    if (bMaxZ > gMaxZ) gMaxZ = bMaxZ;

    const matKey = buf.materialKey;
    const isMetal = matKey === 'civic_forged_metal';
    const isEmissive = matKey === 'civic_warm_emissive';

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: vCount },
        normal: { array: normArray, itemSize: 3, count: vCount },
        color: { array: colArray, itemSize: 3, count: vCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      vertexCount: vCount,
      quadCount: buf.quadCount,
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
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
          estimatedGpuBytes: posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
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
        roughness: isMetal ? 0.36 : 0.8,
        metalness: isMetal ? 0.84 : 0.06,
        emissiveIntensity: isEmissive ? 0.65 : 0,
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
      type: 'Mesh',
      name: `${assetId}_${matKey}`,
      materialKey: matKey,
      sharedMaterialKey: matKey,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    newBuffers.push(buf);
    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: buf.quadCount,
      vertexCount: vCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += vCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += buf.quadCount;
  }

  const facadeReliefStats = computeFacadeReliefStats(newBuffers);
  const drawCalls = newBuffers.length;

  const voxelStats = {
    gridDimensions: { sx: activeGrid.dimX, sy: activeGrid.dimY, sz: activeGrid.dimZ },
    voxelSizeMeters: vs,
    solidVoxels,
    solidVoxelCount: solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    floatingVoxelCount: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    hasBakedAO: true,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 1000) / 1000 : CIVIC_FOUNDATION_MIN_Y,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 1000) / 1000 : 0,
    facadeReliefStats,
  };

  const shiftedBounds = Number.isFinite(gMinX)
    ? {
        min: { x: +gMinX.toFixed(4), y: +minY.toFixed(4), z: +gMinZ.toFixed(4) },
        max: { x: +gMaxX.toFixed(4), y: +maxY.toFixed(4), z: +gMaxZ.toFixed(4) },
      }
    : handle.bounds;

  const updatedStats = Object.freeze({
    ...handle.stats,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    hasBakedAO: true,
    voxelSizeMeters: vs,
  });

  const obj = handle.object3D;
  obj.isGroup = true;
  obj.name = assetId;
  obj.domain = 'buildings_civic';
  obj.position = { x: 0, y: 0, z: 0 };
  obj.rotation = { x: 0, y: 0, z: 0 };
  obj.scale = { x: 1, y: 1, z: 1 };
  obj.bounds = shiftedBounds;
  obj.buffers = newBuffers;
  obj.children = children;
  obj.stats = updatedStats;
  obj.voxelStats = voxelStats;
  obj.facadeReliefStats = facadeReliefStats;
  obj.mesh = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    voxelSizeMeters: vs,
    totalQuads,
    totalVertices,
    drawCallCount: drawCalls,
    subMeshes,
  };
  obj.sharedMaterialKeys = [...CIVIC_SHARED_MATERIAL_KEYS];
  obj.userData = {
    assetId,
    domain: 'buildings_civic',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    ...extraMeta,
    stats: updatedStats,
    voxelStats,
    facadeReliefStats,
    disposed: false,
  };

  const baseDispose = obj.dispose.bind(obj);
  obj.dispose = function disposeCivicCraftObject() {
    if (obj.userData.disposed) return;
    obj.userData.disposed = true;
    for (const h of retainedHandles) {
      if (h && typeof h.release === 'function' && !h.disposed) {
        h.release();
      }
    }
    retainedHandles.length = 0;
    for (const geom of ownedGeometries) {
      if (geom && typeof geom.dispose === 'function') {
        geom.dispose();
      }
    }
    ownedGeometries.length = 0;
    for (const mat of ownedMaterials) {
      if (mat && typeof mat.dispose === 'function') {
        mat.dispose();
      }
    }
    ownedMaterials.length = 0;
    subMeshes.length = 0;
    baseDispose();
  };

  handle.bounds = shiftedBounds;
  handle.stats = updatedStats;
  return handle;
}
