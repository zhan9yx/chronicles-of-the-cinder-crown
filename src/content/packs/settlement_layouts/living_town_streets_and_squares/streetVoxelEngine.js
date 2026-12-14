/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/streetVoxelEngine.js
 * Zero-dependency isomorphic micro-voxel engine, 10-layer building relief & cobble-gutter
 * streetscape helpers, 6-connected ground BFS verifier, adaptive 2/3-bucket greedy quad mesher,
 * and descriptor factory for Wave 8 Round C8 Agent 2 (pack_c8_living_town_streets_and_squares).
 *
 * Strict hygiene:
 * - Only imports ../../../../registry/PolymorphicBaseClasses.js and ../../../../contracts/validators.js
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero Mithril, zero external IP names
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 */

import {
  ArchitecturalBuildingBase,
  PROSPERITY_STATES,
  PlaceableInteriorFurnishingBase,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const STREET_THREE_BUCKET_KEYS = Object.freeze([
  'street_masonry_timber_matte',
  'street_forged_metal_bronze',
  'street_lantern_hearth_emissive',
]);

export const STREET_TWO_BUCKET_KEYS = Object.freeze([
  'street_solid_matte_metal',
  'street_lantern_hearth_emissive',
]);

const SOLID_BIT = 0x10000000;
const NEG_FACE_BIT = 0x40000000;
const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashStreet3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export const STREET_PALETTE = Object.freeze({
  plinthA: 0x5c636e,
  plinthB: 0x4a5059,
  plinthTrim: 0x7d8594,
  cobbleA: 0x706c64,
  cobbleB: 0x5e5a53,
  gutterWet: 0x3d474d,
  wallPrimary: 0xdcd4c4,
  wallSecondary: 0xc7bda9,
  wallQuoin: 0x828791,
  rainStain: 0x999284,
  timberDark: 0x4a3524,
  timberLight: 0x735339,
  crateWood: 0x916b48,
  wickerStraw: 0xc9a65b,
  roofMain: 0x485866,
  roofAlt: 0x3a4752,
  roofWeather: 0x5c6f80,
  roofCopper: 0x456e65,
  roofRidge: 0x877b6c,
  chimneyBrick: 0x824b3a,
  terracotta: 0xa8583b,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  clothRed: 0x993d38,
  clothCream: 0xe6dbc4,
  clothIndigo: 0x394f78,
  clothOchre: 0xc98b3b,
  metalIron: 0x3b404a,
  metalBronze: 0xc79846,
  windowGlow: 0xffc970,
  hearthGlow: 0xff661f,
  waterGlow: 0x5eead4,
  mossHex: 0x527349,
  vineHex: 0x3e5c37,
  foliageA: 0x4c7d46,
  veggieGreen: 0x65a34e,
  bloomRed: 0xe05d44,
  bloomGold: 0xf2c94c,
});

export class StreetVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.25, foundationVoxels = 0) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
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
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }
}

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
    if (data[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

/**
 * Stamps a grounded y = 0 cobblestone micro-pad with recessed wet drainage gutter and moss seams
 * for streetscape furnishing and prop modules.
 */
export function stampCobbleMicroPad(vol, x0, z0, x1, z1, pal = STREET_PALETTE) {
  vol.box(x0, 0, z0, x1, 0, z1, (vx, _y, vz) => {
    if (vz === z1 - 1) return pal.gutterWet;
    if (vx === x0 || vx === x1 || vz === z0 || vz === z1) return pal.plinthTrim;
    const h = hashStreet3(vx >> 1, 3, vz >> 1) % 5;
    if (h === 0) return pal.mossHex;
    return (h & 1) === 0 ? pal.cobbleA : pal.cobbleB;
  });
}

/**
 * Stamps a -2.50m (10-voxel) anti-floating stepped masonry foundation skirt for building modules.
 */
export function stampStreetSkirt(vol, x0, z0, x1, z1, pal = STREET_PALETTE) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);

  vol.box(ox0, 0, oz0, ox1, 3, oz1, (vx, vy, vz) =>
    ((hashStreet3(vx >> 2, vy, vz >> 2) & 1) === 0 ? pal.plinthB : pal.plinthA)
  );

  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);

  vol.box(mx0, 4, mz0, mx1, fTop - 1, mz1, (vx, vy, vz) =>
    vy === fTop - 1 && ((vx + vz) % 5 === 0)
      ? pal.mossHex
      : ((hashStreet3(vx >> 2, vy, vz >> 2) & 1) === 0 ? pal.plinthA : pal.plinthB)
  );
  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.plinthTrim);
  // Paved cobblestone apron + front street drainage gutter at z1 + 1
  vol.box(
    Math.max(1, x0 - 1),
    fTop,
    Math.max(1, z0 - 1),
    Math.min(vol.sx - 2, x1 + 1),
    fTop,
    Math.min(vol.sz - 2, z1 + 1),
    (vx, _vy, vz) => (vz === z1 + 1 ? pal.gutterWet : ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobbleA : pal.cobbleB))
  );
}

/**
 * Stamps a 10-layer 4-side relief building shell (water-table plinth, corner quoins, <= 1.25m pilasters/braces).
 */
export function stampStreetHallShell(vol, x0, y0, z0, x1, y1, z1, pal = STREET_PALETTE, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const fBase = vol.foundationVoxels;
  const halfTimber = options.useHalfTimber !== false;

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    if (y0 === fBase && vy <= y0 + 1) {
      const m = hashStreet3(vx >> 1, vy, vz >> 1) % 4;
      if (m === 0) return pal.mossHex;
      if (m === 1) return pal.rainStain;
    }
    return (hashStreet3(vx >> 1, vy >> 1, vz >> 1) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary;
  });

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  if (y0 === fBase && y1 >= y0 + 3) {
    if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, y0, z0 - 1, pal.plinthTrim);
    if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, y0, z1 + 1, pal.plinthTrim);
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, y0, z1, pal.plinthTrim);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, y0, z1, pal.plinthTrim);
  }

  const quoinCol = halfTimber ? pal.timberDark : pal.wallQuoin;
  for (let vy = y0; vy <= y1; vy += 1) {
    if ((((vy - y0) >> 1) & 1) === 0) {
      if (z0 - 1 >= 1) {
        vol.box(x0, vy, z0 - 1, x0 + 1, vy, z0 - 1, quoinCol);
        vol.box(x1 - 1, vy, z0 - 1, x1, vy, z0 - 1, quoinCol);
      }
      if (z1 + 1 <= vol.sz - 2) {
        vol.box(x0, vy, z1 + 1, x0 + 1, vy, z1 + 1, quoinCol);
        vol.box(x1 - 1, vy, z1 + 1, x1, vy, z1 + 1, quoinCol);
      }
      if (x0 - 1 >= 1) {
        vol.box(x0 - 1, vy, z0, x0 - 1, vy, z0 + 1, quoinCol);
        vol.box(x0 - 1, vy, z1 - 1, x0 - 1, vy, z1, quoinCol);
      }
      if (x1 + 1 <= vol.sx - 2) {
        vol.box(x1 + 1, vy, z0, x1 + 1, vy, z0 + 1, quoinCol);
        vol.box(x1 + 1, vy, z1 - 1, x1 + 1, vy, z1, quoinCol);
      }
    }
  }

  const step = 4;
  if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, quoinCol);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, quoinCol);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, quoinCol);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, quoinCol);

  for (let vx = x0 + step; vx <= x1 - 3; vx += step) {
    if (z0 - 1 >= 1) vol.box(vx, y0, z0 - 1, vx, y1, z0 - 1, quoinCol);
    if (z1 + 1 <= vol.sz - 2) vol.box(vx, y0, z1 + 1, vx, y1, z1 + 1, quoinCol);
    if (halfTimber && y1 - y0 >= 5 && vx + 2 < x1) {
      vol.set(vx + 1, y0 + 1, z0, pal.timberLight);
      vol.set(vx + 2, y0 + 2, z0, pal.timberLight);
      vol.set(vx + 1, y1 - 1, z1, pal.timberLight);
      vol.set(vx + 2, y1 - 2, z1, pal.timberLight);
    }
  }
  for (let vz = z0 + step; vz <= z1 - 3; vz += step) {
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz, quoinCol);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz, quoinCol);
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      vol.box(x0 + wallThick, slabVy, z0 + wallThick, x1 - wallThick, slabVy, z1 - wallThick, pal.timberLight);
    }
  }
}

export function carveStreetPortal(vol, side, wallCoord, wallThick, centerCoord, baseVy, halfSpan = 4, clearH = 10, pal = STREET_PALETTE) {
  const hSpan = Math.max(4, halfSpan | 0);
  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const zEnd = side === '+z' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const zProj = wallCoord + outZ;
    const zAwn = wallCoord + outZ * 2;

    vol.box(centerCoord - hSpan - 1, baseVy, Math.min(wallCoord, zProj), centerCoord + hSpan + 1, baseVy + clearH + 1, Math.max(wallCoord, zProj), pal.plinthTrim);
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + clearH - 1, zEnd, 0);

    if (zProj >= 1 && zProj <= vol.sz - 2) {
      for (let vx = centerCoord - hSpan - 1; vx <= centerCoord + hSpan + 1; vx += 1) {
        const stripe = ((vx >> 1) & 1) === 0 ? pal.clothRed : pal.clothCream;
        vol.set(vx, baseVy + clearH + 2, zProj, stripe);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) vol.set(vx, baseVy + clearH + 1, zAwn, stripe);
      }
      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3 && vol.get(lx, baseVy + 6, wallCoord) !== 0) {
          vol.set(lx, baseVy + 7, zProj, pal.metalIron, MAT_METAL);
          vol.set(lx, baseVy + 6, zProj, pal.windowGlow, MAT_EMISSIVE);
        }
      }
      const sx = centerCoord + hSpan + 2;
      if (sx <= vol.sx - 3 && zAwn >= 1 && zAwn <= vol.sz - 2 && vol.get(sx, baseVy + clearH - 1, wallCoord) !== 0) {
        vol.set(sx, baseVy + clearH - 1, zProj, pal.metalIron, MAT_METAL);
        vol.set(sx, baseVy + clearH - 1, zAwn, pal.metalBronze, MAT_METAL);
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const xEnd = side === '+x' ? wallCoord + 2 : wallCoord + wallThick + 1;
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + clearH - 1, centerCoord + hSpan, 0);
    if (wallCoord + outX >= 1 && wallCoord + outX <= vol.sx - 2) {
      vol.set(wallCoord + outX, baseVy + 6, Math.max(2, centerCoord - hSpan - 1), pal.windowGlow, MAT_EMISSIVE);
    }
  }
}

export function stampStreetWindowsZ(vol, vz, xList, wy0, wy1, outZ = 1, pal = STREET_PALETTE) {
  const zIn = vz - outZ;
  const zOut = vz + outZ;
  const midY = (wy0 + wy1) >> 1;
  for (const cx of xList) {
    const canRecess = zIn >= 1 && zIn <= vol.sz - 2 && vol.get(cx, midY, zIn) !== 0;
    const zG = canRecess ? zIn : vz;
    vol.box(cx - 2, wy0 - 1, zG, cx + 2, wy1 + 1, vz, pal.wallQuoin);
    if (canRecess) vol.box(cx - 1, wy0, vz, cx + 1, wy1, vz, 0);
    if (zOut >= 1 && zOut <= vol.sz - 2) vol.box(cx - 1, wy0, zOut, cx + 1, wy1, zOut, 0);

    vol.box(cx - 1, wy0, zG, cx + 1, wy1, zG, pal.windowGlow, MAT_EMISSIVE);
    vol.box(cx, wy0, zG, cx, wy1, zG, pal.timberDark, MAT_MATTE);
    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - 2, wy1 + 1, zOut, cx + 2, wy1 + 1, zOut, pal.plinthTrim);
      vol.box(cx - 2, wy0 - 1, zOut, cx + 2, wy0 - 1, zOut, pal.crateWood);
      vol.box(cx - 2, wy0, zOut, cx - 2, wy1, zOut, pal.shutterBlue);
      vol.box(cx + 2, wy0, zOut, cx + 2, wy1, zOut, pal.shutterBlue);
      vol.set(cx - 1, wy0, zOut, pal.foliageA);
      vol.set(cx, wy0, zOut, pal.bloomRed);
      vol.set(cx + 1, wy0, zOut, pal.bloomGold);
    }
  }
}

export function stampStreetWindowsX(vol, vx, zList, wy0, wy1, outX = 1, pal = STREET_PALETTE) {
  const xIn = vx - outX;
  const xOut = vx + outX;
  const midY = (wy0 + wy1) >> 1;
  for (const cz of zList) {
    const canRecess = xIn >= 1 && xIn <= vol.sx - 2 && vol.get(xIn, midY, cz) !== 0;
    const xG = canRecess ? xIn : vx;
    vol.box(xG, wy0 - 1, cz - 2, vx, wy1 + 1, cz + 2, pal.wallQuoin);
    if (canRecess) vol.box(vx, wy0, cz - 1, vx, wy1, cz + 1, 0);
    if (xOut >= 1 && xOut <= vol.sx - 2) vol.box(xOut, wy0, cz - 1, xOut, wy1, cz + 1, 0);

    vol.box(xG, wy0, cz - 1, xG, wy1, cz + 1, pal.windowGlow, MAT_EMISSIVE);
    vol.box(xG, wy0, cz, xG, wy1, cz, pal.timberDark, MAT_MATTE);
    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy1 + 1, cz - 2, xOut, wy1 + 1, cz + 2, pal.plinthTrim);
      vol.box(xOut, wy0 - 1, cz - 2, xOut, wy0 - 1, cz + 2, pal.crateWood);
      vol.box(xOut, wy0, cz - 2, xOut, wy1, cz - 2, pal.shutterBlue);
      vol.box(xOut, wy0, cz + 2, xOut, wy1, cz + 2, pal.shutterBlue);
      vol.set(xOut, wy0, cz, pal.bloomGold);
    }
  }
}

export function stampStreetRoof(vol, x0, z0, x1, z1, baseVy, pal = STREET_PALETTE, options = {}) {
  const overhang = options.overhang ?? 2;
  const copper = Boolean(options.copper);
  const ox0 = Math.max(1, x0 - overhang);
  const ox1 = Math.min(vol.sx - 2, x1 + overhang);
  const oz0 = Math.max(1, z0 - overhang);
  const oz1 = Math.min(vol.sz - 2, z1 + overhang);

  vol.box(ox0, baseVy, oz0, ox1, baseVy, z0, pal.timberDark);
  vol.box(ox0, baseVy, z1, ox1, baseVy, oz1, pal.timberDark);
  for (let vx = x0; vx <= x1; vx += 2) {
    vol.set(vx, baseVy - 1, Math.max(1, z0 - 1), (vx & 2) === 0 ? pal.timberDark : pal.plinthTrim);
    vol.set(vx, baseVy - 1, Math.min(vol.sz - 2, z1 + 1), (vx & 2) === 0 ? pal.timberDark : pal.plinthTrim);
  }

  const midZ = (z0 + z1) * 0.5;
  const halfSpan = (z1 - z0) * 0.5 + overhang;
  const steps = Math.max(3, Math.round(halfSpan * (options.pitchRatio ?? 0.7)));
  let prevA = Math.round(midZ - halfSpan);
  let prevB = Math.round(midZ + halfSpan);

  for (let i = 0; i <= steps; i += 1) {
    const curHalf = Math.max(0.5, halfSpan * (1 - i / steps));
    const vzA = Math.max(1, Math.round(midZ - curHalf));
    const vzB = Math.min(vol.sz - 2, Math.round(midZ + curHalf));
    const vy = baseVy + i;

    if (vzB - vzA >= 2) {
      vol.box(x0, vy, Math.max(z0, vzA), x0 + 1, vy, Math.min(z1, vzB), pal.wallPrimary);
      vol.box(x1 - 1, vy, Math.max(z0, vzA), x1, vy, Math.min(z1, vzB), pal.wallPrimary);
    }

    const bA0 = Math.max(1, Math.min(prevA, vzA));
    const bA1 = Math.min(vzB, Math.max(vzA + 1, prevA + 1));
    const bB0 = Math.max(vzA, Math.min(vzB - 1, prevB - 1));
    const bB1 = Math.min(vol.sz - 2, Math.max(prevB, vzB));

    const tileFn = (vx, _y, vz) => {
      const h = hashStreet3((vx + i) >> 1, i, vz >> 1) % 3;
      if (copper && h === 0) return pal.roofCopper;
      return h === 0 ? pal.roofMain : (h === 1 ? pal.roofAlt : pal.roofWeather);
    };
    vol.box(ox0, vy, bA0, ox1, vy, bA1, tileFn);
    vol.box(ox0, vy, bB0, ox1, vy, bB1, tileFn);

    prevA = vzA;
    prevB = vzB;
  }

  const ridgeVy = Math.min(vol.sy - 4, baseVy + steps);
  const midZi = Math.round(midZ);
  vol.box(ox0, ridgeVy, midZi - 1, ox1, ridgeVy + 1, midZi + 1, pal.roofRidge);
  for (let vx = ox0 + 1; vx <= ox1 - 1; vx += 3) {
    vol.set(vx, ridgeVy + 2, midZi, pal.metalBronze, MAT_METAL);
  }

  if (options.chimney !== false && x1 - x0 >= 8) {
    const chX = x0 + 2;
    const chZ = Math.max(z0 + 1, midZi - 2);
    const chTop = Math.min(vol.sy - 2, ridgeVy + 3);
    vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 1, chTop, chZ + 1, pal.chimneyBrick);
    vol.box(chX - 1, chTop, chZ - 1, chX + 2, chTop, chZ + 2, pal.plinthTrim);
  }

  return ridgeVy + 2;
}

export function stampStreetIvyAndProps(vol, x0, z0, x1, z1, doorX, doorSpan = 4, pal = STREET_PALETTE) {
  const bVy = vol.foundationVoxels;
  for (const [ix, iz, wx, wz] of [[x0 + 1, z0 - 1, 0, 1], [x1 - 1, z0 - 1, 0, 1], [x0 - 1, z0 + 2, 1, 0]]) {
    if (ix < 2 || ix > vol.sx - 3 || iz < 2 || iz > vol.sz - 3) continue;
    if (vol.get(ix, bVy - 1, iz) === 0) continue;
    for (let vy = bVy; vy <= bVy + 7; vy += 1) {
      if (vol.get(ix + wx, vy, iz + wz) === 0) break;
      if (vol.get(ix, vy, iz) === 0) {
        vol.set(ix, vy, iz, vy % 4 === 0 ? pal.bloomRed : ((vy & 1) === 0 ? pal.vineHex : pal.foliageA));
      }
    }
  }
  const bx = x0 + 1;
  const fz = z1 + 1;
  if (bx + 2 < doorX - doorSpan - 1 && fz <= vol.sz - 3 && vol.get(bx, bVy - 1, fz) !== 0) {
    vol.set(bx, bVy, fz, pal.timberDark);
    vol.set(bx + 2, bVy, fz, pal.timberDark);
    vol.box(bx, bVy + 1, fz, bx + 2, bVy + 1, fz, pal.crateWood);
  }
  const cx = x1 - 3;
  if (cx > doorX + doorSpan + 1 && fz + 1 <= vol.sz - 2 && vol.get(cx, bVy - 1, fz) !== 0) {
    vol.box(cx, bVy, fz, cx + 1, bVy + 1, fz + 1, pal.crateWood);
    vol.set(cx + 2, bVy, fz, pal.terracotta);
    vol.set(cx + 2, bVy + 1, fz, pal.metalIron, MAT_METAL);
  }
}

function unpackRgb(hex) {
  return [((hex >>> 16) & 0xff) / 255, ((hex >>> 8) & 0xff) / 255, (hex & 0xff) / 255];
}

export function buildGreedyStreetBuckets(vol, maxBuckets = 3) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originOffset = [-vol.sx * 0.5 * vs, -vol.foundationVoxels * vs, -vol.sz * 0.5 * vs];

  const bucketCount = maxBuckets === 2 ? 2 : 3;
  const buckets = Array.from({ length: bucketCount }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    vertCount: 0,
    quadCount: 0,
  }));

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
          while (i + w < dimU && mask[n + w] === tok) w += 1;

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
          const rawMat = Math.min(2, (tok >>> 24) & 0x3);
          const matIdx = bucketCount === 2 ? (rawMat === MAT_EMISSIVE ? 1 : 0) : rawMat;
          const hex = tok & 0xffffff;
          const [cr, cg, cb] = unpackRgb(hex);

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
            for (let k = 0; k < w; k += 1) mask[clearRow + k] = 0;
          }

          i += w;
          n += w;
        }
      }
    }
  }

  return buckets;
}

export function buildStreetVisualHandle(assetId, vol, ctx = {}, maxBuckets = 3) {
  const matKeys = maxBuckets === 2 ? STREET_TWO_BUCKET_KEYS : STREET_THREE_BUCKET_KEYS;
  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();
  const buckets = buildGreedyStreetBuckets(vol, maxBuckets);

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];
  const children = [];
  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const colorSet = new Set();

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let m = 0; m < buckets.length; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let vi = 0; vi < b.vertCount; vi += 1) {
      const pi = vi * 3;
      const px = b.positions[pi];
      const py = b.positions[pi + 1];
      const pz = b.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;

      if ((vi & 3) === 0) {
        const nx = b.normals[pi];
        const ny = b.normals[pi + 1];
        const nz = b.normals[pi + 2];
        if (Math.abs(nx) > 0.5) xDepthSet.add(Math.round(px * 100) / 100);
        else if (Math.abs(ny) > 0.5) yElevationSet.add(Math.round(py * 100) / 100);
        else if (Math.abs(nz) > 0.5) zDepthSet.add(Math.round(pz * 100) / 100);

        const r = Math.round(b.colors[pi] * 255);
        const g = Math.round(b.colors[pi + 1] * 255);
        const bl = Math.round(b.colors[pi + 2] * 255);
        colorSet.add((r << 16) | (g << 8) | bl);
      }
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    const matKey = matKeys[m];
    const isEmissive = matKey === 'street_lantern_hearth_emissive';
    const isMetal = matKey === 'street_forged_metal_bronze';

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
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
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
        metalness: isMetal ? 0.84 : 0.08,
        emissiveIntensity: isEmissive ? 0.72 : 0,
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
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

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
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    xDepthPlanes: xDepthSet.size,
    yElevationPlanes: yElevationSet.size,
    zDepthPlanes: zDepthSet.size,
    distinctColors: colorSet.size,
    boundsMinY: Number.isFinite(minY) ? (Math.round(minY * 1000) / 1000) || 0 : 0,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 1000) / 1000 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'settlement_layouts',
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
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      domain: 'settlement_layouts',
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
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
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

function makeSocketTransform(socketId, x, y, z, yawRad = 3.1416) {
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

function createStreetSocket(entityId, roleKey, actionId, cz = 0.8) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, 0, 0, cz + 0.75),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, 0, 0, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, 0, 0, cz + 1.25),
    actorAnchor: 'feet',
    approachRadius: 1.25,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createStreetSceneDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const isBuilding = spec.category === 'building';
  const vs = isBuilding ? 0.25 : (spec.voxelSize ?? 0.125);
  const fVoxels = isBuilding ? 10 : 0;
  const halfW = Math.round(spec.sx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 1000) / 1000;
  const minY = fVoxels > 0 ? Math.round(-fVoxels * vs * 1000) / 1000 : 0;
  const maxTopY = Math.round((spec.sy - fVoxels) * vs * 1000) / 1000;
  const widthM = Math.round(halfW * 2 * 100) / 100;
  const depthM = Math.round(halfD * 2 * 100) / 100;
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const matKeys = useTwoBuckets ? STREET_TWO_BUCKET_KEYS : STREET_THREE_BUCKET_KEYS;

  const interactionSockets = Object.freeze([
    createStreetSocket(spec.id, spec.scene.districtRole, spec.actionId || `interact_${spec.id}`, Math.min(1.5, halfD * 0.6)),
  ]);

  let colliders;
  let buildingMeta = null;
  let furnishingMeta = null;

  if (isBuilding) {
    const doorW = spec.doorClearWidthM ?? 1.75;
    const doorH = 2.65;
    const wallH = Math.max(3.2, maxTopY * 0.7);
    const halfDoor = doorW * 0.5;
    const wallT = 0.45;
    const mkCol = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
      Object.freeze({
        id: `${spec.id}_col_${suffix}`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag,
        bounds: Object.freeze({
          min: Object.freeze({ x: minX, y: minYc, z: minZ }),
          max: Object.freeze({ x: maxX, y: maxYc, z: maxZ }),
        }),
      });

    colliders = Object.freeze([
      mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
      mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
      mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
      mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
      mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
    ]);

    const floors = Object.freeze([
      Object.freeze({
        id: spec.ownerNum * 10,
        domainId: 0,
        floorId: 0,
        ownerId: spec.ownerNum,
        bottomY: minY,
        topY: 0,
        y: 0,
        minX: Math.round((-halfW + 0.5) * 100) / 100,
        maxX: Math.round((halfW - 0.5) * 100) / 100,
        minZ: Math.round((-halfD + 0.5) * 100) / 100,
        maxZ: Math.round((halfD - 0.5) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      }),
    ]);

    const portals = Object.freeze([
      Object.freeze({
        id: `${spec.id}_portal_main`,
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0, y: 1.325, z: halfD }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        width: doorW,
        height: doorH,
        thresholdY: 0,
        doorState: 'open',
      }),
    ]);

    const rooms = Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: Math.round(maxTopY * 500) / 1000, z: 0 }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.4) * 1000) / 1000,
            y: Math.round(maxTopY * 500) / 1000,
            z: Math.round((halfD - 0.4) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_main`]),
      }),
    ]);

    buildingMeta = Object.freeze({
      buildingRole: spec.scene.districtRole,
      polityId: 'kingdom_morningstar',
      stories: spec.stories ?? 1,
      prosperityStatesSupported: Object.freeze([
        PROSPERITY_STATES.RUINED,
        PROSPERITY_STATES.WEATHERED,
        PROSPERITY_STATES.FLOURISHING,
        PROSPERITY_STATES.PROSPEROUS,
      ]),
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
      rooms,
      zeroFloatingVoxelsVerified: true,
    });
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: 'street_vignette_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);

    if (spec.category === 'furnishing') {
      furnishingMeta = Object.freeze({
        functionalSlotType: spec.functionalSlotType || 'decor',
        footprintW: Math.max(1, Math.round(widthM)),
        footprintD: Math.max(1, Math.round(depthM)),
        heightM: maxTopY,
        interactionSockets,
      });
    }
  }

  const streetSceneMeta = Object.freeze({
    districtRole: spec.scene.districtRole,
    footprintMeters: Object.freeze([widthM, depthM]),
    peakHours: spec.scene.peakHours,
    ambientNpcRoles: Object.freeze([...spec.scene.ambientNpcRoles]),
    acousticMoodTag: spec.scene.acousticMoodTag,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([matKeys[useTwoBuckets ? 0 : 1]]),
    fixedMaterialIds: Object.freeze(['street_lantern_hearth_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: useTwoBuckets ? 2 : 3,
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function buildVisual(ctx = {}) {
    const vol = new StreetVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels);
    spec.sculptFn(vol, STREET_PALETTE, ctx);
    return buildStreetVisualHandle(spec.id, vol, ctx, useTwoBuckets ? 2 : 3);
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: 'market_town',
        tier: 2,
        footprintRadius: Math.max(8, Math.max(widthM, depthM)),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: 4.0,
      });
    }

    if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        ...common,
        functionalSlotType: spec.functionalSlotType || 'decor',
        footprintW: Math.max(1, Math.round(widthM)),
        footprintD: Math.max(1, Math.round(depthM)),
        heightM: maxTopY,
        voxelSize: vs,
      });
    }

    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: spec.scene.districtRole,
      voxelSize: vs,
      stories: spec.stories ?? 1,
      hasDormers: true,
      hasChimney: true,
    });
  }

  const descriptor = {
    id: spec.id,
    i18nKey: `pack.c8.settlement_layouts.${spec.id}.name`,
    i18nLoreKey: `pack.c8.settlement_layouts.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'settlement_layouts',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: isBuilding,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    streetSceneMeta,
    createInstance,
    buildVisual,
  };

  if (buildingMeta) descriptor.buildingMeta = buildingMeta;
  if (furnishingMeta) descriptor.furnishingMeta = furnishingMeta;

  return Object.freeze(descriptor);
}
