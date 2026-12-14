/**
 * @file src/content/packs/buildings_civic/voxelMesher.js
 * Zero-dependency isomorphic micro-voxel volume, 10-layer MagicaVoxel architectural relief
 * stamping primitives, 4-tier prosperity/decay mutator, 6-connected zero-floating-voxel verifier,
 * facade relief depth/color analyzer, and 2D greedy quad mesher for Track C buildings_civic.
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
 * Stamps a -3.25m (13-voxel) stepped anti-floating cut-stone foundation plinth with paved apron.
 * Top surface of vy = 12 aligns with local y = 0.00m.
 */
export function stampSteppedFoundationPlinth(vol, x0, z0, x1, z1, palette, options = {}) {
  const fTop = vol.foundationVoxels - 1;
  const skirtOuter = options.skirtOuter ?? 3;
  const skirtMid = options.skirtMid ?? 2;

  const ox0 = Math.max(1, x0 - skirtOuter);
  const oz0 = Math.max(1, z0 - skirtOuter);
  const ox1 = Math.min(vol.sx - 2, x1 + skirtOuter);
  const oz1 = Math.min(vol.sz - 2, z1 + skirtOuter);

  vol.box(
    ox0,
    0,
    oz0,
    ox1,
    4,
    oz1,
    (vx, vy, vz) => ashlarBlockColor(vx, vy, vz, palette.plinthB, palette.plinthA)
  );

  const midBounds = {
    x0: Math.max(1, x0 - skirtMid),
    x1: Math.min(vol.sx - 2, x1 + skirtMid),
    z0: Math.max(1, z0 - skirtMid),
    z1: Math.min(vol.sz - 2, z1 + skirtMid),
  };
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
  vol.box(
    Math.max(1, x0 - 1),
    fTop,
    Math.max(1, z0 - 1),
    Math.min(vol.sx - 2, x1 + 1),
    fTop,
    Math.min(vol.sz - 2, z1 + 1),
    (vx, _vy, vz) => ((((vx >> 2) + (vz >> 2)) & 1) === 0 ? palette.cobbleA : palette.cobbleB)
  );
}

/**
 * Stamps a hollow ashlar or half-timbered masonry shell enriched with Layers 1-3 of the
 * 10-layer MagicaVoxel facade relief grammar:
 * - Layer 1: Projecting 1-voxel cut-stone water-table plinth + damp moss & rain-stain courses
 * - Layer 2: 3D interlocking projecting corner quoins along all 4 vertical corners
 * - Layer 3: Dense 3D pilasters or half-timber posts & diagonal braces spaced <= 1.25m (5 voxels)
 */
export function stampMasonryHallShell(vol, x0, y0, z0, x1, y1, z1, palette, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const useHalfTimber = Boolean(options.useHalfTimber);
  const bounds = { x0, x1, z0, z1 };
  const fBase = vol.foundationVoxels;
  const rainStain = palette.rainStainHex || palette.wallSecondary;

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    if (y0 === fBase && vy <= y0 + 1) {
      const patch = hashCoords3(vx >> 2, vy, vz >> 2) % 5;
      if (patch === 0) return palette.mossHex;
      if (patch === 1) return rainStain;
    }
    return ashlarBlockColor(
      vx,
      vy,
      vz,
      palette.wallPrimary,
      palette.wallSecondary,
      useHalfTimber ? palette.timberDark : palette.wallQuoin,
      bounds
    );
  });

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  // Layer 1: Projecting 1-voxel cut-stone water-table plinth molding on ground-level walls
  if (options.skipRelief !== true && y0 === fBase && y1 >= y0 + 4) {
    if (z0 - 1 >= 1 && vol.get((x0 + x1) >> 1, y0 - 1, z0 - 1) !== 0) {
      vol.box(x0, y0, z0 - 1, x1, y0, z0 - 1, (vx) => (((vx >> 2) & 1) === 0 ? palette.plinthTrim : palette.mossHex));
    }
    if (z1 + 1 <= vol.sz - 2 && vol.get((x0 + x1) >> 1, y0 - 1, z1 + 1) !== 0) {
      vol.box(x0, y0, z1 + 1, x1, y0, z1 + 1, (vx) => (((vx >> 2) & 1) === 0 ? palette.plinthTrim : rainStain));
    }
    if (x0 - 1 >= 1 && vol.get(x0 - 1, y0 - 1, (z0 + z1) >> 1) !== 0) {
      vol.box(x0 - 1, y0, z0, x0 - 1, y0, z1, (_vx, _vy, vz) => (((vz >> 2) & 1) === 0 ? palette.plinthTrim : palette.mossHex));
    }
    if (x1 + 1 <= vol.sx - 2 && vol.get(x1 + 1, y0 - 1, (z0 + z1) >> 1) !== 0) {
      vol.box(x1 + 1, y0, z0, x1 + 1, y0, z1, (_vx, _vy, vz) => (((vz >> 2) & 1) === 0 ? palette.plinthTrim : rainStain));
    }
  }

  // Layer 2: Interlocking 3D projecting corner quoins / heavy corner timber posts
  if (options.skipRelief !== true && x1 - x0 >= 6 && z1 - z0 >= 6) {
    const quoinCol = useHalfTimber ? palette.timberDark : palette.wallQuoin;
    for (let vy = y0; vy <= y1; vy += 1) {
      const courseEven = (((vy - y0) / 3) | 0) % 2 === 0;
      if (useHalfTimber || courseEven) {
        const span = courseEven ? 1 : 0;
        if (z0 - 1 >= 1) {
          vol.box(x0, vy, z0 - 1, x0 + span, vy, z0 - 1, quoinCol);
          vol.box(x1 - span, vy, z0 - 1, x1, vy, z0 - 1, quoinCol);
        }
        if (z1 + 1 <= vol.sz - 2) {
          vol.box(x0, vy, z1 + 1, x0 + span, vy, z1 + 1, quoinCol);
          vol.box(x1 - span, vy, z1 + 1, x1, vy, z1 + 1, quoinCol);
        }
        if (x0 - 1 >= 1) {
          vol.box(x0 - 1, vy, z0, x0 - 1, vy, z0 + span, quoinCol);
          vol.box(x0 - 1, vy, z1 - span, x0 - 1, vy, z1, quoinCol);
        }
        if (x1 + 1 <= vol.sx - 2) {
          vol.box(x1 + 1, vy, z0, x1 + 1, vy, z0 + span, quoinCol);
          vol.box(x1 + 1, vy, z1 - span, x1 + 1, vy, z1, quoinCol);
        }
      }
    }
  }

  // Layer 3: Dense structural pilasters or half-timber posts & diagonal braces at <= 1.25m (5-voxel) intervals
  const bayStep = Math.min(5, Math.max(4, options.pilasterStep ?? 5));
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

    if (options.skipRelief !== true) {
      if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, palette.timberDark);
      if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, palette.timberDark);
      if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, palette.timberDark);
      if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, palette.timberDark);
    }

    for (let vx = x0 + bayStep; vx <= x1 - 3; vx += bayStep) {
      vol.box(vx, y0, z0, vx, y1, z0, palette.timberDark);
      vol.box(vx, y0, z1, vx, y1, z1, palette.timberDark);
      if (options.skipRelief !== true) {
        if (z0 - 1 >= 1) vol.box(vx, y0, z0 - 1, vx, y1, z0 - 1, palette.timberDark);
        if (z1 + 1 <= vol.sz - 2) vol.box(vx, y0, z1 + 1, vx, y1, z1 + 1, palette.timberDark);
      }
      // Diagonal half-timber knee braces inside adjacent bay
      if (y1 - y0 >= 6 && vx + 3 < x1) {
        for (let b = 1; b <= 3; b += 1) {
          vol.set(vx + b, y0 + b, z0, palette.timberLight);
          vol.set(vx + b, y1 - b, z1, palette.timberLight);
        }
      }
    }

    for (let vz = z0 + bayStep; vz <= z1 - 3; vz += bayStep) {
      vol.box(x0, y0, vz, x0, y1, vz, palette.timberDark);
      vol.box(x1, y0, vz, x1, y1, vz, palette.timberDark);
      if (options.skipRelief !== true) {
        if (x0 - 1 >= 1) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz, palette.timberDark);
        if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz, palette.timberDark);
      }
      if (y1 - y0 >= 6 && vz + 3 < z1) {
        for (let b = 1; b <= 3; b += 1) {
          vol.set(x0, y0 + b, vz + b, palette.timberLight);
          vol.set(x1, y1 - b, vz + b, palette.timberLight);
        }
      }
    }
  } else {
    vol.box(x0, y1, z0, x1, y1, z0, palette.plinthTrim);
    vol.box(x0, y1, z1, x1, y1, z1, palette.plinthTrim);
    vol.box(x0, y1, z0, x0, y1, z1, palette.plinthTrim);
    vol.box(x1, y1, z0, x1, y1, z1, palette.plinthTrim);

    if (options.skipRelief !== true) {
      if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, palette.plinthTrim);
      if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, palette.plinthTrim);
      if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, palette.plinthTrim);
      if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, palette.plinthTrim);

      for (let vx = x0 + bayStep; vx <= x1 - 3; vx += bayStep) {
        if (z0 - 1 >= 1) vol.box(vx, y0, z0 - 1, vx, y1, z0 - 1, palette.wallQuoin);
        if (z1 + 1 <= vol.sz - 2) vol.box(vx, y0, z1 + 1, vx, y1, z1 + 1, palette.wallQuoin);
      }
      for (let vz = z0 + bayStep; vz <= z1 - 3; vz += bayStep) {
        if (x0 - 1 >= 1) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz, palette.wallQuoin);
        if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz, palette.wallQuoin);
      }
    }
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
        const beltCol = useHalfTimber ? palette.timberDark : palette.plinthTrim;
        vol.box(x0, slabVy, z0, x1, slabVy, z0, beltCol);
        vol.box(x0, slabVy, z1, x1, slabVy, z1, beltCol);
        vol.box(x0, slabVy, z0, x0, slabVy, z1, beltCol);
        vol.box(x1, slabVy, z0, x1, slabVy, z1, beltCol);

        if (options.skipRelief !== true) {
          if (z0 - 1 >= 1) vol.box(x0, slabVy, z0 - 1, x1, slabVy, z0 - 1, beltCol);
          if (z1 + 1 <= vol.sz - 2) vol.box(x0, slabVy, z1 + 1, x1, slabVy, z1 + 1, beltCol);
          if (x0 - 1 >= 1) vol.box(x0 - 1, slabVy, z0, x0 - 1, slabVy, z1, beltCol);
          if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, slabVy, z0, x1 + 1, slabVy, z1, beltCol);
        }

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
 * Layers 8 & 9: Carves a wide recessed civic portal doorway and enriches it with
 * projecting stepped stone arch surround, stone threshold step, overhanging rain awning,
 * wrought-iron cantilever signboard/heraldic crest, and flanking warm emissive wall lanterns.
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
  const hSpan = Math.max(3, halfSpanVoxels | 0);
  const hClear = Math.max(11, clearHeightVoxels | 0);
  const ironCol = palette.ironSign || palette.metalPrimary;
  const lanternGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.emberGlow : palette.windowGlow;

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const zEnd = side === '+z' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const zFace = wallCoord;
    const zProj = wallCoord + outZ;
    const zAwn = wallCoord + outZ * 2;

    vol.box(
      centerCoord - hSpan - 1,
      baseVy,
      Math.min(zFace, zProj),
      centerCoord + hSpan + 1,
      baseVy + hClear + 2,
      Math.max(zFace, zProj),
      palette.plinthTrim
    );
    // Carve full clear passage through wall and outer relief
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + hClear - 1, zEnd, 0);
    vol.box(centerCoord - hSpan + 2, baseVy + hClear, zStart, centerCoord + hSpan - 1, baseVy + hClear, zEnd, 0);

    // Cut-stone threshold apron step at y = 0.0m (vy = baseVy - 1)
    if (zProj >= 1 && zProj <= vol.sz - 2) {
      vol.box(centerCoord - hSpan, baseVy - 1, zProj, centerCoord + hSpan + 1, baseVy - 1, zProj, palette.plinthTrim);
    }

    // Heraldic brass crest above portal keystone
    vol.box(
      centerCoord - 1,
      baseVy + hClear + 1,
      zProj,
      centerCoord + 1,
      baseVy + hClear + 2,
      zProj,
      palette.metalBrass,
      MAT_METAL
    );

    // Entry rain-awning canopy above arch
    if (options.awning !== false && zProj >= 1 && zProj <= vol.sz - 2) {
      for (let vx = centerCoord - hSpan - 1; vx <= centerCoord + hSpan + 1; vx += 1) {
        const stripe = ((vx >> 1) & 1) === 0 ? palette.bannerMain : palette.bannerTrim;
        vol.set(vx, baseVy + hClear + 3, zProj, stripe);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) {
          vol.set(vx, baseVy + hClear + 2, zAwn, stripe);
        }
      }
      vol.set(centerCoord - hSpan - 1, baseVy + hClear + 1, zProj, palette.timberDark);
      vol.set(centerCoord + hSpan + 1, baseVy + hClear + 1, zProj, palette.timberDark);
    }

    // Flanking warm emissive wall lanterns + wrought-iron cantilever signboard
    if (zProj >= 1 && zProj <= vol.sz - 2) {
      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3 && vol.get(lx, baseVy + 7, zFace) !== 0) {
          vol.set(lx, baseVy + 8, zProj, ironCol, MAT_METAL);
          vol.set(lx, baseVy + 7, zProj, lanternGlow, MAT_EMISSIVE);
          vol.set(lx, baseVy + 6, zProj, ironCol, MAT_METAL);
        }
      }

      const sx = centerCoord + hSpan + 2;
      const syArm = Math.min(vol.sy - 4, baseVy + hClear);
      if (options.signboard !== false && sx >= 2 && sx <= vol.sx - 3 && vol.get(sx, syArm, zFace) !== 0) {
        vol.set(sx, syArm, zProj, ironCol, MAT_METAL);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) {
          vol.set(sx, syArm, zAwn, ironCol, MAT_METAL);
          vol.set(sx, syArm - 1, zAwn, palette.metalBrass, MAT_METAL);
          vol.set(sx, syArm - 2, zAwn, ironCol, MAT_METAL);
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const xEnd = side === '+x' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const xFace = wallCoord;
    const xProj = wallCoord + outX;
    const xAwn = wallCoord + outX * 2;

    vol.box(
      Math.min(xFace, xProj),
      baseVy,
      centerCoord - hSpan - 1,
      Math.max(xFace, xProj),
      baseVy + hClear + 2,
      centerCoord + hSpan + 1,
      palette.plinthTrim
    );
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + hClear - 1, centerCoord + hSpan, 0);
    vol.box(xStart, baseVy + hClear, centerCoord - hSpan + 2, xEnd, baseVy + hClear, centerCoord + hSpan - 1, 0);

    if (xProj >= 1 && xProj <= vol.sx - 2) {
      vol.box(xProj, baseVy - 1, centerCoord - hSpan, xProj, baseVy - 1, centerCoord + hSpan + 1, palette.plinthTrim);
    }

    vol.box(
      xProj,
      baseVy + hClear + 1,
      centerCoord - 1,
      xProj,
      baseVy + hClear + 2,
      centerCoord + 1,
      palette.metalBrass,
      MAT_METAL
    );

    if (options.awning !== false && xProj >= 1 && xProj <= vol.sx - 2) {
      for (let vz = centerCoord - hSpan - 1; vz <= centerCoord + hSpan + 1; vz += 1) {
        const stripe = ((vz >> 1) & 1) === 0 ? palette.bannerMain : palette.bannerTrim;
        vol.set(xProj, baseVy + hClear + 3, vz, stripe);
        if (xAwn >= 1 && xAwn <= vol.sx - 2) {
          vol.set(xAwn, baseVy + hClear + 2, vz, stripe);
        }
      }
      vol.set(xProj, baseVy + hClear + 1, centerCoord - hSpan - 1, palette.timberDark);
      vol.set(xProj, baseVy + hClear + 1, centerCoord + hSpan + 1, palette.timberDark);
    }

    if (xProj >= 1 && xProj <= vol.sx - 2) {
      for (const lz of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lz >= 2 && lz <= vol.sz - 3 && vol.get(xFace, baseVy + 7, lz) !== 0) {
          vol.set(xProj, baseVy + 8, lz, ironCol, MAT_METAL);
          vol.set(xProj, baseVy + 7, lz, lanternGlow, MAT_EMISSIVE);
          vol.set(xProj, baseVy + 6, lz, ironCol, MAT_METAL);
        }
      }

      const szPos = centerCoord + hSpan + 2;
      const syArm = Math.min(vol.sy - 4, baseVy + hClear);
      if (options.signboard !== false && szPos >= 2 && szPos <= vol.sz - 3 && vol.get(xFace, syArm, szPos) !== 0) {
        vol.set(xProj, syArm, szPos, ironCol, MAT_METAL);
        if (xAwn >= 1 && xAwn <= vol.sx - 2) {
          vol.set(xAwn, syArm, szPos, ironCol, MAT_METAL);
          vol.set(xAwn, syArm - 1, szPos, palette.metalBrass, MAT_METAL);
          vol.set(xAwn, syArm - 2, szPos, ironCol, MAT_METAL);
        }
      }
    }
  }
}

function detectOutwardNormalZ(vol, cx, midVy, vz, explicitOut) {
  if (explicitOut === 1 || explicitOut === -1) return explicitOut;
  const backSolid = vol.get(cx, midVy, vz - 1) !== 0;
  const frontSolid = vol.get(cx, midVy, vz + 1) !== 0;
  if (backSolid && !frontSolid) return 1;
  if (frontSolid && !backSolid) return -1;
  return vz >= (vol.sz >> 1) ? 1 : -1;
}

function detectOutwardNormalX(vol, cz, midVy, vx, explicitOut) {
  if (explicitOut === 1 || explicitOut === -1) return explicitOut;
  const westSolid = vol.get(vx - 1, midVy, cz) !== 0;
  const eastSolid = vol.get(vx + 1, midVy, cz) !== 0;
  if (westSolid && !eastSolid) return 1;
  if (eastSolid && !westSolid) return -1;
  return vx >= (vol.sx >> 1) ? 1 : -1;
}

/**
 * Layers 4 & 5 (+Z/-Z walls): Recessed (>= 1 voxel) window embrasure, cruciform mullions,
 * projecting hood & sill with corbel brackets, flanking outward shutters, and flower planter box.
 */
export function stampWindowBankZ(vol, vz, xList, wy0, wy1, palette, options = {}) {
  const glow = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const mat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const halfW = options.halfW ?? 1;
  const shutterCol = palette.shutterHex || palette.timberLight;
  const planterCol = palette.crateWood || palette.timberDark;
  const midVy = (wy0 + wy1) >> 1;

  for (const cx of xList) {
    const outZ = detectOutwardNormalZ(vol, cx, midVy, vz, options.outDir);
    const zIn = vz - outZ;
    const zOut = vz + outZ;
    const canRecess = zIn >= 1 && zIn <= vol.sz - 2 && vol.get(cx, midVy, zIn) !== 0;
    const zGlass = canRecess ? zIn : vz;

    // Frame surround in wall plane so recessed glass is 100% 6-connected
    vol.box(cx - halfW - 1, wy0 - 1, zGlass, cx + halfW + 1, wy1 + 1, vz, palette.wallQuoin);

    // Carve recessed window cavity on outer wall face & clear any pilaster blocking aperture
    if (canRecess) {
      vol.box(cx - halfW, wy0, vz, cx + halfW, wy1, vz, 0);
    }
    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - halfW, wy0, zOut, cx + halfW, wy1, zOut, 0);
    }

    // Recessed glowing window pane + cruciform mullions
    vol.box(cx - halfW, wy0, zGlass, cx + halfW, wy1, zGlass, glow, mat);
    if (halfW >= 1) {
      vol.box(cx, wy0, zGlass, cx, wy1, zGlass, palette.timberDark, MAT_MATTE);
    }
    if (wy1 - wy0 >= 4) {
      vol.box(cx - halfW, midVy, zGlass, cx + halfW, midVy, zGlass, palette.timberDark, MAT_MATTE);
    }

    // Projecting lintel hood, stone sill, under-sill corbels, outward shutters, and flower box
    vol.box(cx - halfW, wy0 - 1, vz, cx + halfW, wy0 - 1, vz, palette.plinthTrim);
    vol.box(cx - halfW, wy1 + 1, vz, cx + halfW, wy1 + 1, vz, palette.timberDark);

    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - halfW - 1, wy1 + 1, zOut, cx + halfW + 1, wy1 + 1, zOut, palette.plinthTrim);
      vol.box(cx - halfW - 1, wy0 - 1, zOut, cx + halfW + 1, wy0 - 1, zOut, palette.plinthTrim);

      if (wy0 - 2 >= vol.foundationVoxels) {
        vol.set(cx - halfW, wy0 - 2, zOut, palette.wallQuoin);
        vol.set(cx + halfW, wy0 - 2, zOut, palette.wallQuoin);
      }

      if (options.shutters !== false) {
        if (cx - halfW - 1 >= 1 && vol.get(cx - halfW - 1, midVy, vz) !== 0) {
          vol.box(cx - halfW - 1, wy0, zOut, cx - halfW - 1, wy1, zOut, shutterCol);
        }
        if (cx + halfW + 1 <= vol.sx - 2 && vol.get(cx + halfW + 1, midVy, vz) !== 0) {
          vol.box(cx + halfW + 1, wy0, zOut, cx + halfW + 1, wy1, zOut, shutterCol);
        }
      }

      if (options.flowerBox !== false && wy1 - wy0 >= 3 && wy0 >= vol.foundationVoxels + 2) {
        vol.box(cx - halfW, wy0 - 1, zOut, cx + halfW, wy0 - 1, zOut, planterCol);
        if (palette.state !== PROSPERITY_STATES.RUINED) {
          for (let fx = cx - halfW; fx <= cx + halfW; fx += 1) {
            const fCol = fx === cx ? palette.bloomA : (((fx + wy0) & 1) === 0 ? palette.foliageA : palette.bloomB);
            vol.set(fx, wy0, zOut, fCol);
          }
        }
      }
    }
  }
}

/**
 * Layers 4 & 5 (+X/-X walls): Recessed (>= 1 voxel) window embrasure, cruciform mullions,
 * projecting hood & sill with corbel brackets, flanking outward shutters, and flower planter box.
 */
export function stampWindowBankX(vol, vx, zList, wy0, wy1, palette, options = {}) {
  const glow = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : (options.glowHex || palette.windowGlow);
  const mat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  const halfW = options.halfW ?? 1;
  const shutterCol = palette.shutterHex || palette.timberLight;
  const planterCol = palette.crateWood || palette.timberDark;
  const midVy = (wy0 + wy1) >> 1;

  for (const cz of zList) {
    const outX = detectOutwardNormalX(vol, cz, midVy, vx, options.outDir);
    const xIn = vx - outX;
    const xOut = vx + outX;
    const canRecess = xIn >= 1 && xIn <= vol.sx - 2 && vol.get(xIn, midVy, cz) !== 0;
    const xGlass = canRecess ? xIn : vx;

    vol.box(xGlass, wy0 - 1, cz - halfW - 1, vx, wy1 + 1, cz + halfW + 1, palette.wallQuoin);

    if (canRecess) {
      vol.box(vx, wy0, cz - halfW, vx, wy1, cz + halfW, 0);
    }
    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy0, cz - halfW, xOut, wy1, cz + halfW, 0);
    }

    vol.box(xGlass, wy0, cz - halfW, xGlass, wy1, cz + halfW, glow, mat);
    if (halfW >= 1) {
      vol.box(xGlass, wy0, cz, xGlass, wy1, cz, palette.timberDark, MAT_MATTE);
    }
    if (wy1 - wy0 >= 4) {
      vol.box(xGlass, midVy, cz - halfW, xGlass, midVy, cz + halfW, palette.timberDark, MAT_MATTE);
    }

    vol.box(vx, wy0 - 1, cz - halfW, vx, wy0 - 1, cz + halfW, palette.plinthTrim);
    vol.box(vx, wy1 + 1, cz - halfW, vx, wy1 + 1, cz + halfW, palette.timberDark);

    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy1 + 1, cz - halfW - 1, xOut, wy1 + 1, cz + halfW + 1, palette.plinthTrim);
      vol.box(xOut, wy0 - 1, cz - halfW - 1, xOut, wy0 - 1, cz + halfW + 1, palette.plinthTrim);

      if (wy0 - 2 >= vol.foundationVoxels) {
        vol.set(xOut, wy0 - 2, cz - halfW, palette.wallQuoin);
        vol.set(xOut, wy0 - 2, cz + halfW, palette.wallQuoin);
      }

      if (options.shutters !== false) {
        if (cz - halfW - 1 >= 1 && vol.get(vx, midVy, cz - halfW - 1) !== 0) {
          vol.box(xOut, wy0, cz - halfW - 1, xOut, wy1, cz - halfW - 1, shutterCol);
        }
        if (cz + halfW + 1 <= vol.sz - 2 && vol.get(vx, midVy, cz + halfW + 1) !== 0) {
          vol.box(xOut, wy0, cz + halfW + 1, xOut, wy1, cz + halfW + 1, shutterCol);
        }
      }

      if (options.flowerBox !== false && wy1 - wy0 >= 3 && wy0 >= vol.foundationVoxels + 2) {
        vol.box(xOut, wy0 - 1, cz - halfW, xOut, wy0 - 1, cz + halfW, planterCol);
        if (palette.state !== PROSPERITY_STATES.RUINED) {
          for (let fz = cz - halfW; fz <= cz + halfW; fz += 1) {
            const fCol = fz === cz ? palette.bloomA : (((fz + wy0) & 1) === 0 ? palette.foliageA : palette.bloomB);
            vol.set(xOut, wy0, fz, fCol);
          }
        }
      }
    }
  }
}

function resolveWeatheredRoofTile(vx, stepIdx, vz, palette) {
  const roofWeather = palette.roofWeather || palette.roofAccent;
  const h = hashCoords3((vx + (stepIdx & 1) * 2) >> 2, stepIdx, (vz + (stepIdx & 1) * 2) >> 2) % 4;
  if (h === 0) return palette.roofMain;
  if (h === 1) return palette.roofAlt;
  if (h === 2) return roofWeather;
  return (stepIdx & 1) === 0 ? palette.roofMain : palette.roofAlt;
}

/**
 * Layers 6 & 7: Overhanging stepped eaves, exposed under-eave stone/timber rafter-tail corbels,
 * 3-tone staggered weathered roof tiles, ridge cresting finials, gabled roof dormer, and brick chimney.
 */
export function stampSteppedPitchedRoof(vol, x0, z0, x1, z1, baseVy, palette, options = {}) {
  const ridgeAlongZ = Boolean(options.ridgeAlongZ);
  const overhang = options.overhang ?? 2;
  const pitchRatio = options.pitchRatio ?? 0.68;
  const style = options.style || 'standard';
  const brickCol = palette.brickChimney || palette.roofAccent;
  const dormerGlow = palette.state === PROSPERITY_STATES.RUINED ? palette.charredTimber : palette.windowGlow;
  const dormerMat = palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;

  const ox0 = Math.max(1, style === 'stepped_gable' ? x0 : x0 - overhang);
  const ox1 = Math.min(vol.sx - 2, style === 'stepped_gable' ? x1 : x1 + overhang);
  const oz0 = Math.max(1, ridgeAlongZ && style === 'stepped_gable' ? z0 : z0 - overhang);
  const oz1 = Math.min(vol.sz - 2, ridgeAlongZ && style === 'stepped_gable' ? z1 : z1 + overhang);

  if (!ridgeAlongZ) {
    // Eave wall plates & exposed rafter-tail corbels under North/South eaves
    vol.box(x0, baseVy, oz0, x1, baseVy, z0, palette.timberDark);
    vol.box(x0, baseVy, z1, x1, baseVy, oz1, palette.timberDark);
    for (let vx = x0; vx <= x1; vx += 3) {
      const rafterCol = ((vx / 3) | 0) % 2 === 0 ? palette.timberDark : palette.plinthTrim;
      vol.box(vx, baseVy - 1, Math.max(1, z0 - 1), vx, baseVy - 1, z0, rafterCol);
      vol.box(vx, baseVy - 1, z1, vx, baseVy - 1, Math.min(vol.sz - 2, z1 + 1), rafterCol);
    }
    if (style !== 'stepped_gable') {
      vol.box(ox0, baseVy, oz0, x0, baseVy, oz1, palette.timberDark);
      vol.box(x1, baseVy, oz0, ox1, baseVy, oz1, palette.timberDark);
    }

    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const curHalf = Math.max(0.5, halfSpan * (1 - t));
      const vzA = Math.max(1, Math.round(midZ - curHalf));
      const vzB = Math.min(vol.sz - 2, Math.round(midZ + curHalf));
      const vy = baseVy + i;

      if (vzB - vzA >= 2) {
        vol.box(x0, vy, Math.max(z0, vzA), x0 + 1, vy, Math.min(z1, vzB), palette.wallPrimary);
        vol.box(x1 - 1, vy, Math.max(z0, vzA), x1, vy, Math.min(z1, vzB), palette.wallPrimary);
      }

      const bandA0 = Math.max(1, Math.min(prevA, vzA));
      const bandA1 = Math.min(vzB, Math.max(vzA + 1, prevA + 1));
      const bandB0 = Math.max(vzA, Math.min(vzB - 1, prevB - 1));
      const bandB1 = Math.min(vol.sz - 2, Math.max(prevB, vzB));

      if (style === 'glazed_skylight' && i >= 1 && i <= steps - 1) {
        for (let vx = ox0; vx <= ox1; vx += 1) {
          const isRib = vx === ox0 || vx === ox1 || ((vx - ox0) % 4 === 0);
          const col = isRib ? palette.metalBrass : (palette.state === PROSPERITY_STATES.RUINED ? palette.roofAlt : palette.glassGlow);
          const mat = isRib ? MAT_METAL : (palette.state === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE);
          vol.box(vx, vy, bandA0, vx, vy, bandA1, col, mat);
          vol.box(vx, vy, bandB0, vx, vy, bandB1, col, mat);
        }
      } else {
        vol.box(ox0, vy, bandA0, ox1, vy, bandA1, (vx, _vy, vz) => resolveWeatheredRoofTile(vx, i, vz, palette));
        vol.box(ox0, vy, bandB0, ox1, vy, bandB1, (vx, _vy, vz) => resolveWeatheredRoofTile(vx, i, vz, palette));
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

    const ridgeVy = Math.min(vol.sy - 3, baseVy + steps);
    const midZi = Math.round(midZ);
    vol.box(ox0, ridgeVy, midZi - 1, ox1, ridgeVy + 1, midZi + 1, palette.roofRidge);
    // Ridge cresting finials
    for (let vx = ox0 + 1; vx <= ox1 - 1; vx += 4) {
      vol.set(vx, Math.min(vol.sy - 2, ridgeVy + 2), midZi, palette.roofRidge);
    }

    // Gabled roof dormer on +Z slope
    if (options.dormer !== false && style !== 'glazed_skylight' && x1 - x0 >= 16 && steps >= 5) {
      const dx = (x0 + x1) >> 1;
      const dzFront = Math.min(vol.sz - 3, z1 - 1);
      const dzBack = Math.max(z0 + 2, midZi + 1);
      const dy0 = baseVy + 2;
      if (dzFront > dzBack && dy0 + 4 < vol.sy - 1) {
        vol.box(dx - 2, dy0, dzBack, dx + 2, dy0 + 3, dzFront, palette.wallPrimary);
        vol.box(dx - 3, dy0 + 4, dzBack, dx + 3, dy0 + 4, dzFront + 1, palette.roofAccent);
        vol.box(dx - 1, dy0 + 5, dzBack, dx + 1, dy0 + 5, dzFront + 1, palette.roofRidge);
        vol.box(dx - 1, dy0 + 1, dzFront, dx + 1, dy0 + 2, dzFront, dormerGlow, dormerMat);
        vol.set(dx, dy0 + 1, dzFront, palette.timberDark, MAT_MATTE);
      }
    }

    // Grounded masonry brick chimney rising near gable flank
    if (options.chimney !== false && x1 - x0 >= 14 && z1 - z0 >= 10) {
      const chX = Math.min(x1 - 3, x0 + 3);
      const chZ = Math.max(z0 + 1, midZi - 2);
      const chTop = Math.min(vol.sy - 3, ridgeVy + 3);
      vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 1, chTop, chZ + 1, brickCol);
      vol.box(chX - 1, chTop, chZ - 1, chX + 2, chTop, chZ + 2, palette.plinthTrim);
      vol.set(chX, Math.min(vol.sy - 2, chTop + 1), chZ, palette.roofRidge);
    }

    if (style === 'upturned_eaves') {
      for (const cx of [ox0, ox1]) {
        for (const cz of [oz0, oz1]) {
          vol.box(cx, baseVy + 1, cz, cx, baseVy + 2, cz, palette.roofRidge);
        }
        vol.box(cx, ridgeVy + 1, midZi, cx, ridgeVy + 2, midZi, palette.metalBrass, MAT_METAL);
      }
    }

    return ridgeVy + 1;
  }

  // ridgeAlongZ === true
  vol.box(ox0, baseVy, z0, x0, baseVy, z1, palette.timberDark);
  vol.box(x1, baseVy, z0, ox1, baseVy, z1, palette.timberDark);
  for (let vz = z0; vz <= z1; vz += 3) {
    const rafterCol = ((vz / 3) | 0) % 2 === 0 ? palette.timberDark : palette.plinthTrim;
    vol.box(Math.max(1, x0 - 1), baseVy - 1, vz, x0, baseVy - 1, vz, rafterCol);
    vol.box(x1, baseVy - 1, vz, Math.min(vol.sx - 2, x1 + 1), baseVy - 1, vz, rafterCol);
  }
  if (style !== 'stepped_gable') {
    vol.box(ox0, baseVy, oz0, ox1, baseVy, z0, palette.timberDark);
    vol.box(ox0, baseVy, z1, ox1, baseVy, oz1, palette.timberDark);
  }

  const midX = (x0 + x1) * 0.5;
  const halfSpan = (x1 - x0) * 0.5 + overhang;
  const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
  let prevA = Math.round(midX - halfSpan);
  let prevB = Math.round(midX + halfSpan);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curHalf = Math.max(0.5, halfSpan * (1 - t));
    const vxA = Math.max(1, Math.round(midX - curHalf));
    const vxB = Math.min(vol.sx - 2, Math.round(midX + curHalf));
    const vy = baseVy + i;

    if (vxB - vxA >= 2) {
      vol.box(Math.max(x0, vxA), vy, z0, Math.min(x1, vxB), vy, z0 + 1, palette.wallPrimary);
      vol.box(Math.max(x0, vxA), vy, z1 - 1, Math.min(x1, vxB), vy, z1, palette.wallPrimary);
    }

    const bandA0 = Math.max(1, Math.min(prevA, vxA));
    const bandA1 = Math.min(vxB, Math.max(vxA + 1, prevA + 1));
    const bandB0 = Math.max(vxA, Math.min(vxB - 1, prevB - 1));
    const bandB1 = Math.min(vol.sx - 2, Math.max(prevB, vxB));

    vol.box(bandA0, vy, oz0, bandA1, vy, oz1, (vx, _vy, vz) => resolveWeatheredRoofTile(vx, i, vz, palette));
    vol.box(bandB0, vy, oz0, bandB1, vy, oz1, (vx, _vy, vz) => resolveWeatheredRoofTile(vx, i, vz, palette));

    if (style === 'stepped_gable' && (i & 1) === 0) {
      vol.box(bandA0, vy + 1, z0, bandA1, vy + 1, z0 + 1, palette.wallQuoin);
      vol.box(bandB0, vy + 1, z0, bandB1, vy + 1, z0 + 1, palette.wallQuoin);
      vol.box(bandA0, vy + 1, z1 - 1, bandA1, vy + 1, z1, palette.wallQuoin);
      vol.box(bandB0, vy + 1, z1 - 1, bandB1, vy + 1, z1, palette.wallQuoin);
    }

    prevA = vxA;
    prevB = vxB;
  }

  const ridgeVy = Math.min(vol.sy - 3, baseVy + steps);
  const midXi = Math.round(midX);
  vol.box(midXi - 1, ridgeVy, oz0, midXi + 1, ridgeVy + 1, oz1, palette.roofRidge);
  for (let vz = oz0 + 1; vz <= oz1 - 1; vz += 4) {
    vol.set(midXi, Math.min(vol.sy - 2, ridgeVy + 2), vz, palette.roofRidge);
  }

  if (options.dormer !== false && style !== 'glazed_skylight' && z1 - z0 >= 16 && steps >= 5) {
    const dz = (z0 + z1) >> 1;
    const dxFront = Math.min(vol.sx - 3, x1 - 1);
    const dxBack = Math.max(x0 + 2, midXi + 1);
    const dy0 = baseVy + 2;
    if (dxFront > dxBack && dy0 + 4 < vol.sy - 1) {
      vol.box(dxBack, dy0, dz - 2, dxFront, dy0 + 3, dz + 2, palette.wallPrimary);
      vol.box(dxBack, dy0 + 4, dz - 3, dxFront + 1, dy0 + 4, dz + 3, palette.roofAccent);
      vol.box(dxBack, dy0 + 5, dz - 1, dxFront + 1, dy0 + 5, dz + 1, palette.roofRidge);
      vol.box(dxFront, dy0 + 1, dz - 1, dxFront, dy0 + 2, dz + 1, dormerGlow, dormerMat);
      vol.set(dxFront, dy0 + 1, dz, palette.timberDark, MAT_MATTE);
    }
  }

  if (options.chimney !== false && z1 - z0 >= 14 && x1 - x0 >= 8) {
    const chZ = Math.min(z1 - 3, z0 + 3);
    const chX = Math.max(x0 + 1, midXi - 2);
    const chTop = Math.min(vol.sy - 3, ridgeVy + 3);
    vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 1, chTop, chZ + 1, brickCol);
    vol.box(chX - 1, chTop, chZ - 1, chX + 2, chTop, chZ + 2, palette.plinthTrim);
    vol.set(chX, Math.min(vol.sy - 2, chTop + 1), chZ, palette.roofRidge);
  }

  if (style === 'upturned_eaves') {
    for (const cz of [oz0, oz1]) {
      for (const cx of [ox0, ox1]) {
        vol.box(cx, baseVy + 1, cz, cx, baseVy + 2, cz, palette.roofRidge);
      }
      vol.box(midXi, ridgeVy + 1, cz, midXi, ridgeVy + 2, cz, palette.metalBrass, MAT_METAL);
    }
  }

  return ridgeVy + 1;
}

/**
 * Stamps a discrete stepped octagonal prism (tower or cupola drum) with projecting belt courses
 * and cardinal stone pilaster ribs (zero smooth primitives).
 */
export function stampSteppedOctagonalTower(vol, cx, cz, y0, y1, radiusV, wallThick, palette, options = {}) {
  const r = Math.max(3, radiusV | 0);
  const diagLimit = Math.round(r * 1.42);
  const innerR = Math.max(0, r - wallThick);
  const innerDiag = Math.round(innerR * 1.42);
  const fBase = vol.foundationVoxels;
  const rainStain = palette.rainStainHex || palette.wallSecondary;

  for (let vy = y0; vy <= y1; vy += 1) {
    const isBelt = vy === y0 || vy === y1 || ((vy - y0) > 0 && (vy - y0) % 7 === 0);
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
          let col;
          if (y0 === fBase && vy <= y0 + 1 && ((dx + dz) & 1) === 0) {
            col = vy === y0 ? palette.mossHex : rainStain;
          } else if (isBelt) {
            col = palette.plinthTrim;
          } else if (isRib) {
            col = palette.wallQuoin;
          } else {
            col = ashlarBlockColor(cx + dx, vy, cz + dz, palette.wallPrimary, palette.wallSecondary);
          }
          vol.set(cx + dx, vy, cz + dz, col);
        }
      }
    }

    // Projecting cardinal pilaster spurs on large octagonal towers (r >= 6)
    if (options.skipRelief !== true && r >= 6) {
      const spurCol = isBelt ? palette.plinthTrim : palette.wallQuoin;
      vol.set(cx + r + 1, vy, cz, spurCol);
      vol.set(cx - r - 1, vy, cz, spurCol);
      vol.set(cx, vy, cz + r + 1, spurCol);
      vol.set(cx, vy, cz - r - 1, spurCol);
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
  const roofWeather = palette.roofWeather || palette.roofAlt;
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
          const band = i % 3;
          const tileCol = band === 0 ? (options.vaultHex || palette.roofAccent) : (band === 1 ? palette.roofMain : roofWeather);
          vol.set(cx + dx, vy, cz + dz, tileCol, MAT_MATTE);
        }
      }
    }
    prevR = curR;
  }

  const finialH = options.finialH ?? 4;
  const topVy = Math.min(vol.sy - finialH - 1, baseVy + hSteps);
  vol.box(cx - 1, topVy, cz - 1, cx + 1, topVy + 1, cz + 1, palette.metalBrass, MAT_METAL);
  vol.box(cx, topVy + 1, cz, cx, topVy + finialH, cz, palette.metalBrass, MAT_METAL);
  return topVy + finialH;
}

/**
 * Stamps a striped canvas/timber street awning along a +Z or -Z wall segment.
 */
export function stampStripedAwningZ(vol, x0, x1, baseVy, zWall, outDir, depthVoxels, palette) {
  const outZ = outDir >= 0 ? 1 : -1;
  const dMax = Math.max(2, depthVoxels | 0);
  for (let vx = x0; vx <= x1; vx += 1) {
    const col = ((vx >> 1) & 1) === 0 ? palette.bannerMain : palette.bannerTrim;
    for (let d = 1; d <= dMax; d += 1) {
      const vz = zWall + outZ * d;
      const vy = baseVy - ((d - 1) >> 1);
      if (vz >= 1 && vz <= vol.sz - 2) {
        vol.set(vx, vy, vz, col);
      }
    }
  }
  for (const bx of [x0, x1]) {
    const vz = zWall + outZ;
    if (vz >= 1 && vz <= vol.sz - 2) {
      vol.set(bx, baseVy - 1, vz, palette.timberDark);
    }
  }
}

/**
 * Stamps a carved wooden street bench grounded on vy = baseVy - 1 plinth pavement.
 */
export function stampWoodenBench(vol, x0, baseVy, vz, alongX, palette) {
  const seatCol = palette.crateWood || palette.timberLight;
  if (alongX) {
    if (x0 < 2 || x0 + 3 > vol.sx - 3 || vz < 2 || vz > vol.sz - 3) return;
    if (vol.get(x0, baseVy - 1, vz) === 0 || vol.get(x0 + 3, baseVy - 1, vz) === 0) return;
    vol.set(x0, baseVy, vz, palette.timberDark);
    vol.set(x0 + 3, baseVy, vz, palette.timberDark);
    vol.box(x0, baseVy + 1, vz, x0 + 3, baseVy + 1, vz, seatCol);
    const backZ = vol.get(x0 + 1, baseVy + 2, vz - 1) !== 0 ? vz : Math.max(1, vz - 1);
    vol.box(x0, baseVy + 2, backZ, x0 + 3, baseVy + 2, backZ, palette.timberDark);
  } else {
    if (x0 < 2 || x0 > vol.sx - 3 || vz < 2 || vz + 3 > vol.sz - 3) return;
    if (vol.get(x0, baseVy - 1, vz) === 0 || vol.get(x0, baseVy - 1, vz + 3) === 0) return;
    vol.set(x0, baseVy, vz, palette.timberDark);
    vol.set(x0, baseVy, vz + 3, palette.timberDark);
    vol.box(x0, baseVy + 1, vz, x0, baseVy + 1, vz + 3, seatCol);
  }
}

/**
 * Stamps an iron-strapped cargo crate and oak barrel cluster grounded on plinth pavement.
 */
export function stampCargoCrateCluster(vol, vx, baseVy, vz, palette) {
  const crateCol = palette.crateWood || palette.timberLight;
  if (vx < 2 || vx + 2 > vol.sx - 3 || vz < 2 || vz + 1 > vol.sz - 3) return;
  if (vol.get(vx, baseVy - 1, vz) === 0 || vol.get(vx + 2, baseVy - 1, vz + 1) === 0) return;
  // 2x2x2 wooden crate with dark timber edge & top smaller crate
  vol.box(vx, baseVy, vz, vx + 1, baseVy + 1, vz + 1, crateCol);
  vol.set(vx, baseVy + 1, vz + 1, palette.timberDark);
  vol.set(vx + 1, baseVy + 2, vz, palette.bannerTrim);
  // Adjacent iron-hooped oak barrel
  vol.set(vx + 2, baseVy, vz, palette.timberDark);
  vol.set(vx + 2, baseVy + 1, vz, palette.metalPrimary, MAT_METAL);
  vol.set(vx + 2, baseVy + 2, vz, palette.timberLight);
}

/**
 * Stamps a compact two-wheel stepped-voxel wooden merchant handcart grounded on plinth pavement.
 */
export function stampMerchantHandcart(vol, vx, baseVy, vz, palette) {
  const crateCol = palette.crateWood || palette.timberLight;
  if (vx < 2 || vx + 3 > vol.sx - 3 || vz < 2 || vz + 2 > vol.sz - 3) return;
  if (vol.get(vx, baseVy - 1, vz) === 0 || vol.get(vx + 3, baseVy - 1, vz + 2) === 0) return;
  // Stepped square wheel blocks & iron hubs (0 smooth primitives)
  vol.box(vx + 1, baseVy, vz, vx + 2, baseVy + 1, vz, palette.timberDark);
  vol.box(vx + 1, baseVy, vz + 2, vx + 2, baseVy + 1, vz + 2, palette.timberDark);
  vol.set(vx + 1, baseVy, vz, palette.metalPrimary, MAT_METAL);
  vol.set(vx + 1, baseVy, vz + 2, palette.metalPrimary, MAT_METAL);
  // Cart bed, push handles, and sack cargo
  vol.box(vx, baseVy + 1, vz + 1, vx + 3, baseVy + 1, vz + 1, crateCol);
  vol.set(vx + 3, baseVy + 1, vz, palette.timberDark);
  vol.set(vx + 3, baseVy + 1, vz + 2, palette.timberDark);
  vol.box(vx, baseVy + 2, vz + 1, vx + 1, baseVy + 2, vz + 1, palette.bannerTrim);
  vol.set(vx + 2, baseVy + 2, vz + 1, crateCol);
}

/**
 * Layer 10: Stamps ground-rooted climbing wall ivy & portal-safe wall-hugging street props
 * (wooden bench, hitching post, cargo crates/barrels, or merchant handcart) strictly inside bounds.
 */
export function stampCivicStreetscapeAccents(vol, metaSpec, palette, variantSeed = 0) {
  if (!metaSpec || metaSpec.skipStreetAccents) return;
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const baseVy = vol.foundationVoxels;
  const seed = Number(variantSeed) || 0;
  const frontDoorX = metaSpec.frontDoorX ?? ((x0 + x1) >> 1);
  const doorClearHalf = (metaSpec.doorHalfSpan ?? 5) + 4;

  // 1. Ground-rooted climbing wall ivy anchored on plinth stone against solid masonry walls
  const ivyAnchors = [
    [x0 + 2, z1 + 1, 0, -1],
    [x1 - 2, z0 - 1, 0, 1],
    [x0 - 1, Math.min(z1 - 3, z0 + 4), 1, 0],
    [x1 + 1, Math.max(z0 + 3, z1 - 4), -1, 0],
  ];
  for (let a = 0; a < ivyAnchors.length; a += 1) {
    const [ix, iz, wxOff, wzOff] = ivyAnchors[a];
    if (ix < 2 || ix > vol.sx - 3 || iz < 2 || iz > vol.sz - 3) continue;
    if (Math.abs(ix - frontDoorX) < doorClearHalf && iz >= z1) continue;
    if (vol.get(ix, baseVy - 1, iz) === 0) continue;
    if (vol.get(ix + wxOff, baseVy + 1, iz + wzOff) === 0) continue;

    const maxClimb = Math.min(vol.sy - 4, wallTopVy - 1, baseVy + 7 + ((seed + a * 3) % 5));
    let curX = ix;
    let curZ = iz;
    for (let vy = baseVy; vy <= maxClimb; vy += 1) {
      if (vol.get(curX + wxOff, vy, curZ + wzOff) === 0) break;
      const isBloom = palette.state !== PROSPERITY_STATES.RUINED && ((vy + a) % 5 === 0);
      const vCol = isBloom ? palette.bloomA : ((vy & 1) === 0 ? palette.vineHex : palette.foliageA);
      if (vol.get(curX, vy, curZ) === 0) {
        vol.set(curX, vy, curZ, vCol);
      }
      if (vy > baseVy + 2 && (vy % 3 === 0) && wxOff === 0) {
        const nextX = curX + (curX < ((x0 + x1) >> 1) ? 1 : -1);
        if (
          nextX >= x0 + 1 &&
          nextX <= x1 - 1 &&
          Math.abs(nextX - frontDoorX) >= doorClearHalf &&
          vol.get(nextX, vy, curZ + wzOff) !== 0 &&
          vol.get(nextX, vy, curZ) === 0
        ) {
          vol.set(nextX, vy, curZ, palette.foliageB);
          curX = nextX;
        }
      } else if (vy > baseVy + 2 && (vy % 3 === 0) && wzOff === 0) {
        const nextZ = curZ + (curZ < ((z0 + z1) >> 1) ? 1 : -1);
        if (
          nextZ >= z0 + 1 &&
          nextZ <= z1 - 1 &&
          vol.get(curX + wxOff, vy, nextZ) !== 0 &&
          vol.get(curX, vy, nextZ) === 0
        ) {
          vol.set(curX, vy, nextZ, palette.foliageB);
          curZ = nextZ;
        }
      }
    }
  }

  // 2. Wall-hugging oak bench + iron-ring hitching post on left front apron (clear of portal)
  const benchX = x0 + 3;
  const frontApronZ = z1 + 1;
  if (benchX + 4 < frontDoorX - doorClearHalf + 2 && frontApronZ <= vol.sz - 3) {
    stampWoodenBench(vol, benchX, baseVy, frontApronZ, true, palette);
    const postX = benchX + 5;
    if (
      postX < frontDoorX - doorClearHalf + 2 &&
      postX <= vol.sx - 3 &&
      vol.get(postX, baseVy - 1, frontApronZ) !== 0 &&
      vol.get(postX, baseVy, frontApronZ) === 0
    ) {
      vol.box(postX, baseVy, frontApronZ, postX, baseVy + 2, frontApronZ, palette.timberDark);
      vol.set(postX, baseVy + 2, Math.min(vol.sz - 2, frontApronZ + 1), palette.metalPrimary, MAT_METAL);
    }
  }

  // 3. Stacked cargo crates/barrels or merchant handcart on right front or rear-side apron (clear of portals)
  const crateX = x1 - 5;
  if (crateX > frontDoorX + doorClearHalf - 2 && frontApronZ + 1 <= vol.sz - 2) {
    if ((seed & 1) === 0 && frontApronZ + 2 <= vol.sz - 2) {
      stampMerchantHandcart(vol, crateX - 1, baseVy, frontApronZ, palette);
    } else {
      stampCargoCrateCluster(vol, crateX, baseVy, frontApronZ, palette);
    }
  } else if (z0 - 2 >= 2) {
    stampCargoCrateCluster(vol, Math.min(vol.sx - 5, x0 + 4), baseVy, z0 - 2, palette);
  }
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

  // Stamp Layer 10 streetscape accents prior to state-specific prosperity/ruin pass
  stampCivicStreetscapeAccents(vol, metaSpec, palette, seed);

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
        if (fx >= 1 && fx + 1 < vol.sx && vol.get(fx, baseVy - 1, z1 + 1) !== 0) {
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
      const climbTop = baseVy + 5 + (hashCoords3(cx, i, seed) % 6);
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
 * Computes 10-layer facade relief analytics directly from the greedy quad geometry buckets:
 * - Distinct X-normal and Z-normal vertical facade plane depth offsets above ground (y >= -0.01m)
 * - Distinct material/pigment RGB colors
 * - Warm emissive and forged metal quad/vertex counts
 */
export function computeFacadeReliefStats(buckets) {
  const xPlanes = new Set();
  const zPlanes = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const yPlanes = new Set();
  const colorSet = new Set();

  for (let m = 0; m < buckets.length; m += 1) {
    const b = buckets[m];
    const pos = b.positions;
    const norm = b.normals;
    const col = b.colors;

    for (let vi = 0; vi < b.vertCount; vi += 4) {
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
    metalQuadCount: buckets[MAT_METAL] ? buckets[MAT_METAL].quadCount : 0,
    metalVertexCount: buckets[MAT_METAL] ? buckets[MAT_METAL].vertCount : 0,
    emissiveQuadCount: buckets[MAT_EMISSIVE] ? buckets[MAT_EMISSIVE].quadCount : 0,
    emissiveVertexCount: buckets[MAT_EMISSIVE] ? buckets[MAT_EMISSIVE].vertCount : 0,
  });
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
  const facadeReliefStats = computeFacadeReliefStats(buckets);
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
    facadeReliefStats,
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
    facadeReliefStats,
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
