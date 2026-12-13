/**
 * @file src/content/packs/buildings_civic/voxelMesher.js
 * Zero-dependency isomorphic micro-voxel volume, architectural stamping primitives,
 * 4-tier prosperity/decay mutator, 6-connected zero-floating-voxel verifier, and
 * 2D greedy quad mesher for Track C buildings_civic landmarks.
 *
 * Strict hygiene:
 * - Zero external package imports (only PolymorphicBaseClasses.js).
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% discrete stepped micro-voxel quads).
 * - Zero top-level geometry/mesh instantiation (all meshes built lazily in buildVisual(ctx)).
 */

import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';

export const CIVIC_VOXEL_SIZE = 0.25;
export const CIVIC_FOUNDATION_VOXELS = 13; // 13 * 0.25m = 3.25m (-3.25m .. 0.0m plinth)
export const CIVIC_FOUNDATION_MIN_Y = -CIVIC_FOUNDATION_VOXELS * CIVIC_VOXEL_SIZE;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CIVIC_SHARED_MATERIAL_KEYS = Object.freeze([
  'civic_masonry_matte',
  'civic_forged_metal',
  'civic_warm_emissive',
]);

const SOLID_BIT = 0x10000000;
const NEG_FACE_BIT = 0x40000000;

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function ashlarBlockColor(vx, vy, vz, colorA, colorB, quoinColor = null, bounds = null) {
  if (quoinColor !== null && bounds !== null) {
    const nearX = vx <= bounds.x0 + 1 || vx >= bounds.x1 - 1;
    const nearZ = vz <= bounds.z0 + 1 || vz >= bounds.z1 - 1;
    if (nearX && nearZ) {
      return ((vy >> 1) & 1) === 0 ? quoinColor : colorA;
    }
  }
  const course = vy >> 1;
  const stagger = (course & 1) * 2;
  const h = hashCoords3((vx + stagger) >> 2, course, (vz + stagger) >> 2);
  return (h & 1) === 0 ? colorA : colorB;
}

/**
 * Packed micro-voxel volume fully compatible with ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol).
 * Index layout: idx = x + z * strideZ + y * strideY where strideZ = sx, strideY = sx * sz.
 */
export class CivicMicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize = CIVIC_VOXEL_SIZE, foundationVoxels = CIVIC_FOUNDATION_VOXELS) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(8, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = foundationVoxels | 0;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  index(vx, vy, vz) {
    return vx + vz * this.strideZ + vy * this.strideY;
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) {
      return;
    }
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) {
      return 0;
    }
    return this.data[vx + vz * this.strideZ + vy * this.strideY];
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    const packedConst =
      !isFn && colorOrFn
        ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrFn & 0xffffff)) >>> 0)
        : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = ax0 + vz * this.strideZ + yOff;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            const col = colorOrFn(vx, vy, vz);
            this.data[idx] = col
              ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (col & 0xffffff)) >>> 0)
              : 0;
          } else {
            this.data[idx] = packedConst;
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    const arr = this.data;
    for (let i = 0; i < arr.length; i += 1) {
      if (arr[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * Independent non-mutating 6-connected ground flood-fill verification from vy === 0.
 * Returns exact number of unsupported floating voxels (must be 0).
 */
export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (data[idx] !== 0) {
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
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      floating += 1;
    }
  }
  return floating;
}

/**
 * Stamps a -3.25m (13-voxel) stepped anti-floating cut-stone foundation plinth.
 * Top surface of vy = 12 aligns with local y = 0.00m.
 */
export function stampSteppedFoundationPlinth(vol, x0, z0, x1, z1, palette, options = {}) {
  const fTop = vol.foundationVoxels - 1;
  const skirtOuter = options.skirtOuter ?? 2;
  const skirtMid = options.skirtMid ?? 1;

  vol.box(
    x0 - skirtOuter,
    0,
    z0 - skirtOuter,
    x1 + skirtOuter,
    4,
    z1 + skirtOuter,
    (vx, vy, vz) => ashlarBlockColor(vx, vy, vz, palette.plinthB, palette.plinthA)
  );

  const midBounds = { x0: x0 - skirtMid, x1: x1 + skirtMid, z0: z0 - skirtMid, z1: z1 + skirtMid };
  vol.box(
    midBounds.x0,
    5,
    midBounds.z0,
    midBounds.x1,
    fTop - 1,
    midBounds.z1,
    (vx, vy, vz) => ashlarBlockColor(vx, vy, vz, palette.plinthA, palette.plinthB, palette.plinthTrim, midBounds)
  );

  vol.box(midBounds.x0, fTop, midBounds.z0, midBounds.x1, fTop, midBounds.z1, palette.plinthTrim);
  vol.box(x0, fTop, z0, x1, fTop, z1, (vx, _vy, vz) =>
    (((vx >> 2) + (vz >> 2)) & 1) === 0 ? palette.cobbleA : palette.cobbleB
  );
}

/**
 * Stamps a hollow ashlar or half-timbered masonry shell with optional multi-story floor slabs.
 */
export function stampMasonryHallShell(vol, x0, y0, z0, x1, y1, z1, palette, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const useHalfTimber = Boolean(options.useHalfTimber);
  const bounds = { x0, x1, z0, z1 };

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) =>
    ashlarBlockColor(
      vx,
      vy,
      vz,
      palette.wallPrimary,
      palette.wallSecondary,
      useHalfTimber ? palette.timberDark : palette.wallQuoin,
      bounds
    )
  );

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  if (useHalfTimber) {
    for (const cx of [x0, x1]) {
      for (const cz of [z0, z1]) {
        vol.box(cx, y0, cz, cx, y1, cz, palette.timberDark);
      }
    }
    vol.box(x0, y0, z0, x1, y0, z0, palette.timberDark);
    vol.box(x0, y0, z1, x1, y0, z1, palette.timberDark);
    vol.box(x0, y1, z0, x1, y1, z0, palette.timberDark);
    vol.box(x0, y1, z1, x1, y1, z1, palette.timberDark);
    vol.box(x0, y1, z0, x0, y1, z1, palette.timberDark);
    vol.box(x1, y1, z0, x1, y1, z1, palette.timberDark);

    const stepX = Math.max(5, Math.floor((x1 - x0) / 4));
    for (let vx = x0 + stepX; vx <= x1 - 4; vx += stepX) {
      vol.box(vx, y0, z0, vx, y1, z0, palette.timberDark);
      vol.box(vx, y0, z1, vx, y1, z1, palette.timberDark);
    }
    const stepZ = Math.max(5, Math.floor((z1 - z0) / 4));
    for (let vz = z0 + stepZ; vz <= z1 - 4; vz += stepZ) {
      vol.box(x0, y0, vz, x0, y1, vz, palette.timberDark);
      vol.box(x1, y0, vz, x1, y1, vz, palette.timberDark);
    }
  } else {
    vol.box(x0, y1, z0, x1, y1, z0, palette.plinthTrim);
    vol.box(x0, y1, z1, x1, y1, z1, palette.plinthTrim);
    vol.box(x0, y1, z0, x0, y1, z1, palette.plinthTrim);
    vol.box(x1, y1, z0, x1, y1, z1, palette.plinthTrim);
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      if (slabVy > y0 + 2 && slabVy < y1 - 1) {
        vol.box(
          x0 + wallThick,
          slabVy,
          z0 + wallThick,
          x1 - wallThick,
          slabVy,
          z1 - wallThick,
          palette.timberLight
        );
        vol.box(x0, slabVy, z0, x1, slabVy, z0, useHalfTimber ? palette.timberDark : palette.plinthTrim);
        vol.box(x0, slabVy, z1, x1, slabVy, z1, useHalfTimber ? palette.timberDark : palette.plinthTrim);
        vol.box(x0, slabVy, z0, x0, slabVy, z1, useHalfTimber ? palette.timberDark : palette.plinthTrim);
        vol.box(x1, slabVy, z0, x1, slabVy, z1, useHalfTimber ? palette.timberDark : palette.plinthTrim);

        if (options.atriumWell) {
          const mx = (x0 + x1) >> 1;
          const mz = (z0 + z1) >> 1;
          const aw = Math.max(2, options.atriumHalfW ?? 4);
          const ad = Math.max(2, options.atriumHalfD ?? 4);
          vol.box(mx - aw, slabVy, mz - ad, mx + aw, slabVy, mz + ad, 0);
          vol.box(mx - aw - 1, slabVy + 1, mz - ad - 1, mx + aw + 1, slabVy + 2, mz - ad - 1, palette.timberDark);
          vol.box(mx - aw - 1, slabVy + 1, mz + ad + 1, mx + aw + 1, slabVy + 2, mz + ad + 1, palette.timberDark);
          vol.box(mx - aw - 1, slabVy + 1, mz - ad - 1, mx - aw - 1, slabVy + 2, mz + ad + 1, palette.timberDark);
          vol.box(mx + aw + 1, slabVy + 1, mz - ad - 1, mx + aw + 1, slabVy + 2, mz + ad + 1, palette.timberDark);
        }
      }
    }
  }
}

/**
 * Carves a wide civic portal doorway and frames it with stepped stone jambs and arch lintel.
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
  palette
) {
  const hSpan = Math.max(3, halfSpanVoxels | 0);
  const hClear = Math.max(11, clearHeightVoxels | 0);

  if (side === '+z' || side === '-z') {
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord;
    const zEnd = side === '+z' ? wallCoord + 1 : wallCoord + wallThick + 1;
    const zFace = wallCoord;

    vol.box(
      centerCoord - hSpan - 1,
      baseVy,
      Math.min(zFace, zStart + 1),
      centerCoord + hSpan + 1,
      baseVy + hClear + 2,
      Math.max(zFace, zEnd - 1),
      palette.plinthTrim
    );
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + hClear - 1, zEnd, 0);
    vol.box(centerCoord - hSpan + 2, baseVy + hClear, zStart, centerCoord + hSpan - 1, baseVy + hClear, zEnd, 0);
    vol.box(
      centerCoord - 1,
      baseVy + hClear + 1,
      zFace,
      centerCoord + 1,
      baseVy + hClear + 2,
      zFace,
      palette.metalBrass,
      MAT_METAL
    );
  } else {
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord;
    const xEnd = side === '+x' ? wallCoord + 1 : wallCoord + wallThick + 1;
    const xFace = wallCoord;

    vol.box(
      Math.min(xFace, xStart + 1),
      baseVy,
      centerCoord - hSpan - 1,
      Math.max(xFace, xEnd - 1),
      baseVy + hClear + 2,
      centerCoord + hSpan + 1,
      palette.plinthTrim
    );
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + hClear - 1, centerCoord + hSpan, 0);
    vol.box(xStart, baseVy + hClear, centerCoord - hSpan + 2, xEnd, baseVy + hClear, centerCoord + hSpan - 1, 0);
    vol.box(
      xFace,
      baseVy + hClear + 1,
      centerCoord - 1,
      xFace,
      baseVy + hClear + 2,
      centerCoord + 1,
      palette.metalBrass,
      MAT_METAL
    );
  }
}

export function stampWindowBankZ(vol, vz, xList, wy0, wy1, palette, options = {}) {
  const glow = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const mat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const halfW = options.halfW ?? 1;

  for (const cx of xList) {
    vol.box(cx - halfW, wy0 - 1, vz, cx + halfW, wy0 - 1, vz, palette.plinthTrim);
    vol.box(cx - halfW, wy1 + 1, vz, cx + halfW, wy1 + 1, vz, palette.timberDark);
    vol.box(cx - halfW, wy0, vz, cx + halfW, wy1, vz, glow, mat);
    if (halfW >= 2) {
      vol.box(cx, wy0, vz, cx, wy1, vz, palette.timberDark, MAT_MATTE);
    }
  }
}

export function stampWindowBankX(vol, vx, zList, wy0, wy1, palette, options = {}) {
  const glow = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const mat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const halfW = options.halfW ?? 1;

  for (const cz of zList) {
    vol.box(vx, wy0 - 1, cz - halfW, vx, wy0 - 1, cz + halfW, palette.plinthTrim);
    vol.box(vx, wy1 + 1, cz - halfW, vx, wy1 + 1, cz + halfW, palette.timberDark);
    vol.box(vx, wy0, cz - halfW, vx, wy1, cz + halfW, glow, mat);
    if (halfW >= 2) {
      vol.box(vx, wy0, cz, vx, wy1, cz, palette.timberDark, MAT_MATTE);
    }
  }
}

export function stampSteppedPitchedRoof(vol, x0, z0, x1, z1, baseVy, palette, options = {}) {
  const ridgeAlongZ = Boolean(options.ridgeAlongZ);
  const overhang = options.overhang ?? 2;
  const pitchRatio = options.pitchRatio ?? 0.68;
  const style = options.style || 'standard';

  const ox0 = style === 'stepped_gable' ? x0 : x0 - overhang;
  const ox1 = style === 'stepped_gable' ? x1 : x1 + overhang;
  const oz0 = ridgeAlongZ && style === 'stepped_gable' ? z0 : z0 - overhang;
  const oz1 = ridgeAlongZ && style === 'stepped_gable' ? z1 : z1 + overhang;

  if (!ridgeAlongZ) {
    vol.box(x0, baseVy - 1, z0 - overhang, x1, baseVy, z0, palette.timberDark);
    vol.box(x0, baseVy - 1, z1, x1, baseVy, z1 + overhang, palette.timberDark);
    if (style !== 'stepped_gable') {
      vol.box(ox0, baseVy, z0 - overhang, x0, baseVy, z1 + overhang, palette.timberDark);
      vol.box(x1, baseVy, z0 - overhang, ox1, baseVy, z1 + overhang, palette.timberDark);
    }

    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const curHalf = Math.max(0.5, halfSpan * (1 - t));
      const vzA = Math.round(midZ - curHalf);
      const vzB = Math.round(midZ + curHalf);
      const vy = baseVy + i;
      const tileCol = ((i >> 1) & 1) === 0 ? palette.roofMain : palette.roofAlt;

      if (vzB - vzA >= 2) {
        vol.box(x0, vy, Math.max(z0, vzA), x0 + 1, vy, Math.min(z1, vzB), palette.wallPrimary);
        vol.box(x1 - 1, vy, Math.max(z0, vzA), x1, vy, Math.min(z1, vzB), palette.wallPrimary);
      }

      const bandA0 = Math.min(prevA, vzA);
      const bandA1 = Math.min(vzB, Math.max(vzA + 1, prevA + 1));
      const bandB0 = Math.max(vzA, Math.min(vzB - 1, prevB - 1));
      const bandB1 = Math.max(prevB, vzB);

      if (style === 'glazed_skylight' && i >= 1 && i <= steps - 1) {
        for (let vx = ox0; vx <= ox1; vx += 1) {
          const isRib = vx === ox0 || vx === ox1 || ((vx - ox0) % 4 === 0);
          const col = isRib ? palette.metalBrass : (palette.state === PROSPERITY_STATES.RUINED ? palette.roofAlt : palette.glassGlow);
          const mat = isRib ? MAT_METAL : (palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE);
          vol.box(vx, vy, bandA0, vx, vy, bandA1, col, mat);
          vol.box(vx, vy, bandB0, vx, vy, bandB1, col, mat);
        }
      } else {
        vol.box(ox0, vy, bandA0, ox1, vy, bandA1, tileCol);
        vol.box(ox0, vy, bandB0, ox1, vy, bandB1, tileCol);
      }

      if (style === 'stepped_gable' && (i & 1) === 0) {
        vol.box(x0, vy + 1, bandA0, x0 + 1, vy + 1, bandA1, palette.wallQuoin);
        vol.box(x0, vy + 1, bandB0, x0 + 1, vy + 1, bandB1, palette.wallQuoin);
        vol.box(x1 - 1, vy + 1, bandA0, x1, vy + 1, bandA1, palette.wallQuoin);
        vol.box(x1 - 1, vy + 1, bandB0, x1, vy + 1, bandB1, palette.wallQuoin);
      }

      prevA = vzA;
      prevB = vzB;
    }

    const ridgeVy = baseVy + steps;
    const midZi = Math.round(midZ);
    vol.box(ox0, ridgeVy, midZi - 1, ox1, ridgeVy + 1, midZi + 1, palette.roofRidge);

    if (style === 'upturned_eaves') {
      for (const cx of [ox0, ox1]) {
        for (const cz of [z0 - overhang, z1 + overhang]) {
          vol.box(cx, baseVy + 1, cz, cx, baseVy + 2, cz, palette.roofRidge);
        }
        vol.box(cx, ridgeVy + 1, midZi, cx, ridgeVy + 2, midZi, palette.metalBrass, MAT_METAL);
      }
    }

    return ridgeVy + 1;
  }

  vol.box(x0 - overhang, baseVy - 1, z0, x0, baseVy, z1, palette.timberDark);
  vol.box(x1, baseVy - 1, z0, x1 + overhang, baseVy, z1, palette.timberDark);
  if (style !== 'stepped_gable') {
    vol.box(x0 - overhang, baseVy, oz0, x1 + overhang, baseVy, z0, palette.timberDark);
    vol.box(x0 - overhang, baseVy, z1, x1 + overhang, baseVy, oz1, palette.timberDark);
  }

  const midX = (x0 + x1) * 0.5;
  const halfSpan = (x1 - x0) * 0.5 + overhang;
  const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
  let prevA = Math.round(midX - halfSpan);
  let prevB = Math.round(midX + halfSpan);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curHalf = Math.max(0.5, halfSpan * (1 - t));
    const vxA = Math.round(midX - curHalf);
    const vxB = Math.round(midX + curHalf);
    const vy = baseVy + i;
    const tileCol = ((i >> 1) & 1) === 0 ? palette.roofMain : palette.roofAlt;

    if (vxB - vxA >= 2) {
      vol.box(Math.max(x0, vxA), vy, z0, Math.min(x1, vxB), vy, z0 + 1, palette.wallPrimary);
      vol.box(Math.max(x0, vxA), vy, z1 - 1, Math.min(x1, vxB), vy, z1, palette.wallPrimary);
    }

    const bandA0 = Math.min(prevA, vxA);
    const bandA1 = Math.min(vxB, Math.max(vxA + 1, prevA + 1));
    const bandB0 = Math.max(vxA, Math.min(vxB - 1, prevB - 1));
    const bandB1 = Math.max(prevB, vxB);

    vol.box(bandA0, vy, oz0, bandA1, vy, oz1, tileCol);
    vol.box(bandB0, vy, oz0, bandB1, vy, oz1, tileCol);

    if (style === 'stepped_gable' && (i & 1) === 0) {
      vol.box(bandA0, vy + 1, z0, bandA1, vy + 1, z0 + 1, palette.wallQuoin);
      vol.box(bandB0, vy + 1, z0, bandB1, vy + 1, z0 + 1, palette.wallQuoin);
      vol.box(bandA0, vy + 1, z1 - 1, bandA1, vy + 1, z1, palette.wallQuoin);
      vol.box(bandB0, vy + 1, z1 - 1, bandB1, vy + 1, z1, palette.wallQuoin);
    }

    prevA = vxA;
    prevB = vxB;
  }

  const ridgeVy = baseVy + steps;
  const midXi = Math.round(midX);
  vol.box(midXi - 1, ridgeVy, oz0, midXi + 1, ridgeVy + 1, oz1, palette.roofRidge);

  if (style === 'upturned_eaves') {
    for (const cz of [oz0, oz1]) {
      for (const cx of [x0 - overhang, x1 + overhang]) {
        vol.box(cx, baseVy + 1, cz, cx, baseVy + 2, cz, palette.roofRidge);
      }
      vol.box(midXi, ridgeVy + 1, cz, midXi, ridgeVy + 2, cz, palette.metalBrass, MAT_METAL);
    }
  }

  return ridgeVy + 1;
}

/**
 * Stamps a discrete stepped octagonal prism (tower or cupola drum) with zero smooth primitives.
 */
export function stampSteppedOctagonalTower(vol, cx, cz, y0, y1, radiusV, wallThick, palette, options = {}) {
  const r = Math.max(3, radiusV | 0);
  const diagLimit = Math.round(r * 1.42);
  const innerR = Math.max(0, r - wallThick);
  const innerDiag = Math.round(innerR * 1.42);

  for (let vy = y0; vy <= y1; vy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > diagLimit) continue;
        const isInterior =
          wallThick > 0 &&
          innerR > 0 &&
          ax <= innerR &&
          az <= innerR &&
          ax + az <= innerDiag &&
          vy < y1;
        if (isInterior) {
          vol.set(cx + dx, vy, cz + dz, 0);
        } else {
          const isRib = (ax === r && az <= 1) || (az === r && ax <= 1) || ax + az === diagLimit;
          const col = isRib
            ? palette.wallQuoin
            : ashlarBlockColor(cx + dx, vy, cz + dz, palette.wallPrimary, palette.wallSecondary);
          vol.set(cx + dx, vy, cz + dz, col);
        }
      }
    }
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const fVy of options.floorSlabVys) {
      if (fVy > y0 && fVy < y1) {
        for (let dz = -innerR; dz <= innerR; dz += 1) {
          for (let dx = -innerR; dx <= innerR; dx += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= innerDiag) {
              vol.set(cx + dx, fVy, cz + dz, palette.timberLight);
            }
          }
        }
      }
    }
  }
}

/**
 * Stamps a discrete stepped octagonal vault / cupola dome with brass ribs and finial spire.
 */
export function stampSteppedOctagonalVault(vol, cx, cz, baseVy, radiusV, heightV, palette, options = {}) {
  const rBase = Math.max(3, radiusV | 0);
  const hSteps = Math.max(4, heightV | 0);
  let prevR = rBase;

  for (let i = 0; i <= hSteps; i += 1) {
    const t = i / hSteps;
    const curR = Math.max(1, Math.round(rBase * (1 - Math.pow(t, 1.25))));
    const outerR = Math.max(curR, prevR);
    const innerHollowR = Math.max(0, curR - 2);
    const innerDiag = Math.round(innerHollowR * 1.42);
    const vy = baseVy + i;

    for (let dz = -outerR; dz <= outerR; dz += 1) {
      for (let dx = -outerR; dx <= outerR; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > curR || az > curR || ax + az > Math.round(curR * 1.42)) {
          continue;
        }
        if (innerHollowR > 0 && ax <= innerHollowR && az <= innerHollowR && ax + az <= innerDiag && i < hSteps - 1) {
          continue;
        }
        const isRib = dx === 0 || dz === 0 || ax === az;
        if (isRib && options.brassRibs !== false) {
          vol.set(cx + dx, vy, cz + dz, palette.metalBrass, MAT_METAL);
        } else {
          const tileCol = ((i >> 1) & 1) === 0 ? (options.vaultHex || palette.roofAccent) : palette.roofMain;
          vol.set(cx + dx, vy, cz + dz, tileCol, MAT_MATTE);
        }
      }
    }
    prevR = curR;
  }

  const finialH = options.finialH ?? 4;
  const topVy = baseVy + hSteps;
  vol.box(cx - 1, topVy, cz - 1, cx + 1, topVy + 1, cz + 1, palette.metalBrass, MAT_METAL);
  vol.box(cx, topVy + 1, cz, cx, topVy + finialH, cz, palette.metalBrass, MAT_METAL);
  return topVy + finialH;
}

/**
 * Applies deterministic 4-tier prosperity & decay mutations (prosperous / flourishing / weathered / ruined)
 * while preserving foundation footing and doorway walkability, then prunes any unsupported floating voxels.
 */
export function applyCivicProsperityAndDecay(vol, metaSpec, palette, prosperityState, variantSeed = 0) {
  const state = normalizeProsperityState(prosperityState);
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const baseVy = vol.foundationVoxels;
  const seed = Number(variantSeed) || 0;

  if (state === PROSPERITY_STATES.PROSPEROUS) {
    if (z1 + 1 < vol.sz && wallTopVy >= baseVy + 8) {
      for (const bx of [x0 + 3, x1 - 4]) {
        if (bx >= 1 && bx + 1 < vol.sx) {
          vol.box(bx, wallTopVy - 1, z1, bx + 1, wallTopVy - 1, z1 + 1, palette.metalBrass, MAT_METAL);
          vol.box(bx, wallTopVy - 7, z1 + 1, bx + 1, wallTopVy - 2, z1 + 1, palette.bannerMain);
          vol.box(bx, wallTopVy - 5, z1 + 1, bx + 1, wallTopVy - 4, z1 + 1, palette.bannerTrim);
        }
      }
      for (const fx of [x0 + 4, x1 - 5]) {
        if (fx >= 1 && fx + 1 < vol.sx) {
          vol.box(fx, baseVy, z1 + 1, fx + 1, baseVy, z1 + 1, palette.timberDark);
          vol.set(fx, baseVy + 1, z1 + 1, palette.bloomA);
          vol.set(fx + 1, baseVy + 1, z1 + 1, palette.foliageB);
        }
      }
    }
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  if (state === PROSPERITY_STATES.FLOURISHING) {
    if (z1 + 1 < vol.sz && wallTopVy >= baseVy + 7) {
      const bx = x0 + 3;
      vol.box(bx, wallTopVy - 1, z1, bx, wallTopVy - 1, z1 + 1, palette.timberDark);
      vol.box(bx, wallTopVy - 5, z1 + 1, bx, wallTopVy - 2, z1 + 1, palette.bannerMain);
    }
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  if (state === PROSPERITY_STATES.WEATHERED) {
    const corners = [
      [x0, z0],
      [x1, z0],
      [x0, z1],
      [x1, z1],
    ];
    for (let i = 0; i < corners.length; i += 1) {
      const [cx, cz] = corners[i];
      const climbTop = baseVy + 4 + (hashCoords3(cx, i, seed) % 6);
      for (let vy = 1; vy <= Math.min(vol.sy - 2, climbTop); vy += 1) {
        if (vol.get(cx, vy, cz) !== 0) {
          vol.set(cx, vy, cz, (vy & 1) === 0 ? palette.mossHex : palette.vineHex);
        }
      }
    }
    const midZ = (z0 + z1) >> 1;
    vol.box(x0, baseVy + 2, Math.max(z0 + 2, midZ - 2), x0, baseVy + 4, Math.min(z1 - 2, midZ + 2), palette.timberLight);
    ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
    return;
  }

  // PROSPERITY_STATES.RUINED:
  const cornerVx = (seed & 1) === 0 ? x1 : x0;
  const cornerVz = z0;
  const spanDiag = Math.max(8, Math.hypot(x1 - x0, z1 - z0));
  const minRemainVy = baseVy + 3;

  for (let vz = 0; vz < vol.sz; vz += 1) {
    for (let vx = 0; vx < vol.sx; vx += 1) {
      const dist = Math.hypot(vx - cornerVx, vz - cornerVz);
      const normD = dist / spanDiag;
      if (normD < 0.56) {
        const jag = (hashCoords3(vx >> 1, seed, vz >> 1) & 3) - 1;
        const keepTopVy = Math.max(
          minRemainVy,
          Math.floor(minRemainVy + Math.pow(normD / 0.56, 1.15) * (vol.sy - minRemainVy) + jag)
        );
        for (let vy = keepTopVy + 1; vy < vol.sy; vy += 1) {
          vol.set(vx, vy, vz, 0);
        }
        if (keepTopVy < vol.sy && vol.get(vx, keepTopVy, vz) !== 0) {
          vol.set(vx, keepTopVy, vz, ((vx + vz) & 1) === 0 ? palette.charredTimber : palette.rubbleStone);
        }
      }
    }
  }

  const rubX0 = Math.max(1, cornerVx - 3);
  const rubX1 = Math.min(vol.sx - 2, cornerVx + 3);
  const rubZ0 = Math.max(1, cornerVz - 2);
  const rubZ1 = Math.min(vol.sz - 2, cornerVz + 3);
  for (let rz = rubZ0; rz <= rubZ1; rz += 1) {
    for (let rx = rubX0; rx <= rubX1; rx += 1) {
      if (vol.get(rx, baseVy - 1, rz) !== 0) {
        const dc = Math.hypot(rx - cornerVx, rz - cornerVz);
        if (dc <= 3.5) {
          const h = Math.max(1, Math.round(3.8 - dc));
          for (let ry = baseVy; ry < Math.min(vol.sy - 2, baseVy + h); ry += 1) {
            vol.set(rx, ry, rz, ((rx + ry + rz) % 3 === 0) ? palette.charredTimber : palette.rubbleStone);
          }
        }
      }
    }
  }

  const emX = Math.max(1, Math.min(vol.sx - 2, cornerVx + (cornerVx === x1 ? -1 : 1)));
  const emZ = Math.max(1, Math.min(vol.sz - 2, cornerVz + 1));
  let topY = baseVy - 1;
  for (let ry = 0; ry < Math.min(vol.sy - 2, baseVy + 6); ry += 1) {
    if (vol.get(emX, ry, emZ) !== 0) topY = ry;
  }
  if (vol.get(emX, topY, emZ) !== 0) {
    vol.set(emX, topY + 1, emZ, palette.emberGlow, MAT_EMISSIVE);
  }

  ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
}

function unpackRgbFloat(hex) {
  const r = ((hex >>> 16) & 0xff) / 255;
  const g = ((hex >>> 8) & 0xff) / 255;
  const b = (hex & 0xff) / 255;
  return [r, g, b];
}

/**
 * 2D Greedy Quad Mesher converting CivicMicroVoxelVolume into up to 3 merged typed-array
 * geometry buckets (matte masonry/timber, forged metal, warm/stained-glass emissive).
 * Zero smooth primitives; 100% stepped axis-aligned micro-voxel quads.
 */
export function buildGreedyVoxelGeometries(vol) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originOffset = [
    -vol.sx * 0.5 * vs,
    -vol.foundationVoxels * vs,
    -vol.sz * 0.5 * vs,
  ];

  const buckets = [
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
    { positions: [], normals: [], colors: [], indices: [], vertCount: 0, quadCount: 0 },
  ];

  const maxMaskLen = Math.max(vol.sx * vol.sy, vol.sy * vol.sz, vol.sz * vol.sx);
  const mask = new Uint32Array(maxMaskLen);
  const x = [0, 0, 0];
  const qVec = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];

  for (let d = 0; d < 3; d += 1) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    qVec[0] = 0;
    qVec[1] = 0;
    qVec[2] = 0;
    qVec[d] = 1;

    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];

    for (x[d] = -1; x[d] < dimD; ) {
      let n = 0;
      let anyFace = false;

      for (x[v] = 0; x[v] < dimV; x[v] += 1) {
        for (x[u] = 0; x[u] < dimU; x[u] += 1) {
          const a = x[d] >= 0 ? vol.get(x[0], x[1], x[2]) : 0;
          const b = x[d] < dimD - 1 ? vol.get(x[0] + qVec[0], x[1] + qVec[1], x[2] + qVec[2]) : 0;
          if ((a !== 0) === (b !== 0)) {
            mask[n] = 0;
          } else if (a !== 0) {
            mask[n] = a;
            anyFace = true;
          } else {
            mask[n] = (b | NEG_FACE_BIT) >>> 0;
            anyFace = true;
          }
          n += 1;
        }
      }

      x[d] += 1;
      if (!anyFace) continue;

      n = 0;
      for (let j = 0; j < dimV; j += 1) {
        for (let i = 0; i < dimU; ) {
          const tok = mask[n];
          if (tok === 0) {
            i += 1;
            n += 1;
            continue;
          }

          let w = 1;
          while (i + w < dimU && mask[n + w] === tok) {
            w += 1;
          }

          let h = 1;
          let done = false;
          while (j + h < dimV) {
            const rowBase = n + h * dimU;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== tok) {
                done = true;
                break;
              }
            }
            if (done) break;
            h += 1;
          }

          const isNeg = (tok & NEG_FACE_BIT) !== 0;
          const matIdx = Math.min(2, (tok >>> 24) & 0x3);
          const hex = tok & 0xffffff;
          const [cr, cg, cb] = unpackRgbFloat(hex);

          x[u] = i;
          x[v] = j;
          du[0] = 0;
          du[1] = 0;
          du[2] = 0;
          dv[0] = 0;
          dv[1] = 0;
          dv[2] = 0;
          du[u] = w;
          dv[v] = h;

          const bucket = buckets[matIdx];
          const baseV = bucket.vertCount;

          const p0x = originOffset[0] + x[0] * vs;
          const p0y = originOffset[1] + x[1] * vs;
          const p0z = originOffset[2] + x[2] * vs;

          const corners = [
            [p0x, p0y, p0z],
            [p0x + du[0] * vs, p0y + du[1] * vs, p0z + du[2] * vs],
            [p0x + (du[0] + dv[0]) * vs, p0y + (du[1] + dv[1]) * vs, p0z + (du[2] + dv[2]) * vs],
            [p0x + dv[0] * vs, p0y + dv[1] * vs, p0z + dv[2] * vs],
          ];

          const nx = isNeg ? -qVec[0] : qVec[0];
          const ny = isNeg ? -qVec[1] : qVec[1];
          const nz = isNeg ? -qVec[2] : qVec[2];

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            bucket.normals.push(nx, ny, nz);
            bucket.colors.push(cr, cg, cb);
          }

          if (!isNeg) {
            bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          } else {
            bucket.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          }
          bucket.vertCount += 4;
          bucket.quadCount += 1;

          for (let l = 0; l < h; l += 1) {
            const clearRow = n + l * dimU;
            for (let k = 0; k < w; k += 1) {
              mask[clearRow + k] = 0;
            }
          }

          i += w;
          n += w;
        }
      }
    }
  }

  return buckets;
}

/**
 * Lazily materializes an isomorphic zero-dependency object3D group + greedy merged
 * BufferGeometry-compatible sub-meshes + deterministic ResourceScope-tracked dispose() handle.
 */
export function buildCivicAssetVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();

  const buckets = buildGreedyVoxelGeometries(vol);
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
    ? ctx.sharedMaterials
    : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];
  const children = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let m = 0; m < 3; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let pi = 0; pi < b.positions.length; pi += 3) {
      const px = b.positions[pi];
      const py = b.positions[pi + 1];
      const pz = b.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    const matKey = CIVIC_SHARED_MATERIAL_KEYS[m];

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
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
        roughness: m === MAT_METAL ? 0.36 : 0.8,
        metalness: m === MAT_METAL ? 0.84 : 0.06,
        emissiveIntensity: m === MAT_EMISSIVE ? 0.65 : 0,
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

    const meshChild = {
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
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
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 1000) / 1000 : CIVIC_FOUNDATION_MIN_Y,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 1000) / 1000 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'buildings_civic',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...CIVIC_SHARED_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'buildings_civic',
      ...extraMeta,
      voxelStats,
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

      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
