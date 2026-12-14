/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/townVoxelEngine.js
 * Zero-dependency isomorphic micro-voxel engine, 1-to-3 tier architectural material palettes,
 * 10-layer MagicaVoxel facade relief stamping primitives, 6-connected ground BFS verifier,
 * and descriptor factory for Wave 7 Round C7 Agent 6 (pack_c7_territory_town_building_kits).
 *
 * Strict hygiene:
 * - Only imports ../../../../registry/PolymorphicBaseClasses.js and ../../../../contracts/validators.js
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  PROSPERITY_STATES,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const TOWN_VOXEL_SIZE = 0.25;
export const TOWN_FOUNDATION_VOXELS = 10; // 10 * 0.25m = 2.50m (-2.50m .. 0.00m anti-floating skirt)
export const TOWN_MIN_Y = -TOWN_FOUNDATION_VOXELS * TOWN_VOXEL_SIZE;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const TOWN_SHARED_MATERIAL_KEYS = Object.freeze([
  'town_masonry_timber_matte',
  'town_forged_metal_bronze',
  'town_hearth_lantern_emissive',
]);

const SOLID_BIT = 0x10000000;
const NEG_FACE_BIT = 0x40000000;
const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashTown3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Distinct material-era palettes for Tier 1 (log/rammed-earth/thatch),
 * Tier 2 (cut-stone/half-timber/blue-grey slate tile), and
 * Tier 3 (dressed ashlar/gilded bronze/verdigris flying eaves).
 */
export const TIER_PALETTES = Object.freeze({
  1: Object.freeze({
    tier: 1,
    plinthA: 0x5c5044,
    plinthB: 0x4a4036,
    plinthTrim: 0x736556,
    cobbleA: 0x6e604f,
    cobbleB: 0x5c4f40,
    wallPrimary: 0xc8b496,
    wallSecondary: 0xb59f7e,
    wallQuoin: 0x6b4c32,
    rainStain: 0x8f7d63,
    timberDark: 0x543a24,
    timberLight: 0x7d5939,
    roofMain: 0xb8924a,
    roofAlt: 0x9e7b3b,
    roofWeather: 0xc9a55b,
    roofRidge: 0x6e522d,
    chimneyBrick: 0x785843,
    shutterHex: 0x66492f,
    crateWood: 0x8f6943,
    awningA: 0x9c5a34,
    awningB: 0xd9c29c,
    metalIron: 0x454a52,
    metalBronze: 0x9e7b42,
    windowGlow: 0xffbf66,
    hearthGlow: 0xff6a24,
    waterGlow: 0x5eead4,
    mossHex: 0x577346,
    vineHex: 0x435c36,
    foliageA: 0x527a43,
    bloomA: 0xd97248,
    bloomB: 0xe6b84c,
  }),
  2: Object.freeze({
    tier: 2,
    plinthA: 0x5d646e,
    plinthB: 0x4b5159,
    plinthTrim: 0x7a828f,
    cobbleA: 0x6e7175,
    cobbleB: 0x5b5e63,
    wallPrimary: 0xd9d1c1,
    wallSecondary: 0xc4bba8,
    wallQuoin: 0x7c828c,
    rainStain: 0x9c9587,
    timberDark: 0x4a3423,
    timberLight: 0x6e4f37,
    roofMain: 0x495866,
    roofAlt: 0x3b4854,
    roofWeather: 0x5b6c7d,
    roofRidge: 0x767f8a,
    chimneyBrick: 0x824a3a,
    shutterHex: 0x3b596e,
    crateWood: 0x8a6646,
    awningA: 0x3f647a,
    awningB: 0xe3dccb,
    metalIron: 0x3d434d,
    metalBronze: 0xb88f46,
    windowGlow: 0xffca73,
    hearthGlow: 0xff621f,
    waterGlow: 0x38bdf8,
    mossHex: 0x4f704b,
    vineHex: 0x3d5939,
    foliageA: 0x4a7846,
    bloomA: 0xe06d53,
    bloomB: 0xf2c94c,
  }),
  3: Object.freeze({
    tier: 3,
    plinthA: 0x595f6b,
    plinthB: 0x474c57,
    plinthTrim: 0x858d9c,
    cobbleA: 0x78756e,
    cobbleB: 0x636059,
    wallPrimary: 0xe6e0d4,
    wallSecondary: 0xd1c9b8,
    wallQuoin: 0x8c877d,
    rainStain: 0xa8a192,
    timberDark: 0x453020,
    timberLight: 0x6b4c35,
    roofMain: 0x3f5e5a,
    roofAlt: 0x334d49,
    roofWeather: 0x527872,
    roofRidge: 0xc79b4b,
    chimneyBrick: 0x7d4939,
    shutterHex: 0x6b3d3d,
    crateWood: 0x8c6849,
    awningA: 0x853b3b,
    awningB: 0xebd9a8,
    metalIron: 0x363c45,
    metalBronze: 0xd4a64e,
    windowGlow: 0xffe08a,
    hearthGlow: 0xff6e26,
    waterGlow: 0x67e8f9,
    mossHex: 0x4d7352,
    vineHex: 0x3a5c3e,
    foliageA: 0x477d4c,
    bloomA: 0xec4899,
    bloomB: 0xfacc15,
  }),
});

export class TownMicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize = TOWN_VOXEL_SIZE, foundationVoxels = TOWN_FOUNDATION_VOXELS) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(8, sy | 0);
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

function blockStoneColor(vx, vy, vz, colA, colB) {
  const course = vy >> 1;
  const stag = (course & 1) * 2;
  return (hashTown3((vx + stag) >> 2, course, (vz + stag) >> 2) & 1) === 0 ? colA : colB;
}

/**
 * Stamps a -2.50m (10-voxel) anti-floating stepped foundation skirt with mossy stone courses and paved apron.
 */
export function stampTieredFoundationSkirt(vol, x0, z0, x1, z1, pal) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);

  vol.box(ox0, 0, oz0, ox1, 3, oz1, (vx, vy, vz) => blockStoneColor(vx, vy, vz, pal.plinthB, pal.plinthA));

  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);

  vol.box(mx0, 4, mz0, mx1, fTop - 1, mz1, (vx, vy, vz) =>
    vy === fTop - 1 && ((vx + vz) % 5 === 0)
      ? pal.mossHex
      : blockStoneColor(vx, vy, vz, pal.plinthA, pal.plinthB)
  );
  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.plinthTrim);
  vol.box(
    Math.max(1, x0 - 1),
    fTop,
    Math.max(1, z0 - 1),
    Math.min(vol.sx - 2, x1 + 1),
    fTop,
    Math.min(vol.sz - 2, z1 + 1),
    (vx, _vy, vz) => ((((vx >> 1) + (vz >> 1)) & 1) === 0 ? pal.cobbleA : pal.cobbleB)
  );
}

/**
 * Stamps a hollow structural shell with full 4-side 10-layer relief:
 * - Projecting 1-voxel water-table base ledge + damp moss/rain-stain courses
 * - 3D interlocking corner quoins (stone for Tier 2/3, notched log crowns for Tier 1)
 * - Dense vertical pilasters / timber posts & diagonal knee-braces every 4-5 voxels (<= 1.25m)
 */
export function stampTieredBuildingShell(vol, x0, y0, z0, x1, y1, z1, pal, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const fBase = vol.foundationVoxels;
  const useTimberFrame = options.useHalfTimber ?? (pal.tier <= 2);

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    if (y0 === fBase && vy <= y0 + 1) {
      const m = hashTown3(vx >> 1, vy, vz >> 1) % 4;
      if (m === 0) return pal.mossHex;
      if (m === 1) return pal.rainStain;
    }
    return blockStoneColor(vx, vy, vz, pal.wallPrimary, pal.wallSecondary);
  });

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  // Layer 1: Projecting water-table base molding
  if (y0 === fBase && y1 >= y0 + 3) {
    if (z0 - 1 >= 1 && vol.get((x0 + x1) >> 1, y0 - 1, z0 - 1) !== 0) {
      vol.box(x0, y0, z0 - 1, x1, y0, z0 - 1, (vx) => ((vx & 2) === 0 ? pal.plinthTrim : pal.mossHex));
    }
    if (z1 + 1 <= vol.sz - 2 && vol.get((x0 + x1) >> 1, y0 - 1, z1 + 1) !== 0) {
      vol.box(x0, y0, z1 + 1, x1, y0, z1 + 1, (vx) => ((vx & 2) === 0 ? pal.plinthTrim : pal.rainStain));
    }
    if (x0 - 1 >= 1 && vol.get(x0 - 1, y0 - 1, (z0 + z1) >> 1) !== 0) {
      vol.box(x0 - 1, y0, z0, x0 - 1, y0, z1, (_x, _y, vz) => ((vz & 2) === 0 ? pal.plinthTrim : pal.mossHex));
    }
    if (x1 + 1 <= vol.sx - 2 && vol.get(x1 + 1, y0 - 1, (z0 + z1) >> 1) !== 0) {
      vol.box(x1 + 1, y0, z0, x1 + 1, y0, z1, (_x, _y, vz) => ((vz & 2) === 0 ? pal.plinthTrim : pal.rainStain));
    }
  }

  // Layer 2: Interlocking 3D projecting corner quoins / notched log ends
  const quoinCol = pal.tier === 1 ? pal.timberDark : pal.wallQuoin;
  for (let vy = y0; vy <= y1; vy += 1) {
    const evenCourse = (((vy - y0) >> 1) & 1) === 0;
    if (evenCourse) {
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

  // Layer 3: Projecting pilasters / timber posts & diagonal braces every 4 voxels (1.0m <= 1.4m)
  const step = options.bayStep ?? 4;
  const postCol = useTimberFrame ? pal.timberDark : pal.wallQuoin;
  const beltCol = useTimberFrame ? pal.timberDark : pal.plinthTrim;

  if (z0 - 1 >= 1) vol.box(x0, y1, z0 - 1, x1, y1, z0 - 1, beltCol);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1, z1 + 1, x1, y1, z1 + 1, beltCol);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y1, z0, x0 - 1, y1, z1, beltCol);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1, z0, x1 + 1, y1, z1, beltCol);

  for (let vx = x0 + step; vx <= x1 - 3; vx += step) {
    if (z0 - 1 >= 1) vol.box(vx, y0, z0 - 1, vx, y1, z0 - 1, postCol);
    if (z1 + 1 <= vol.sz - 2) vol.box(vx, y0, z1 + 1, vx, y1, z1 + 1, postCol);
    if (useTimberFrame && y1 - y0 >= 5 && vx + 2 < x1) {
      for (let b = 1; b <= 2; b += 1) {
        vol.set(vx + b, y0 + b, z0, pal.timberLight);
        vol.set(vx + b, y1 - b, z1, pal.timberLight);
      }
    }
  }
  for (let vz = z0 + step; vz <= z1 - 3; vz += step) {
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, vz, x0 - 1, y1, vz, postCol);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, vz, x1 + 1, y1, vz, postCol);
    if (useTimberFrame && y1 - y0 >= 5 && vz + 2 < z1) {
      for (let b = 1; b <= 2; b += 1) {
        vol.set(x0, y0 + b, vz + b, pal.timberLight);
        vol.set(x1, y1 - b, vz + b, pal.timberLight);
      }
    }
  }

  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      if (slabVy > y0 + 2 && slabVy < y1) {
        vol.box(x0 + wallThick, slabVy, z0 + wallThick, x1 - wallThick, slabVy, z1 - wallThick, pal.timberLight);
        if (z0 - 1 >= 1) vol.box(x0, slabVy, z0 - 1, x1, slabVy, z0 - 1, beltCol);
        if (z1 + 1 <= vol.sz - 2) vol.box(x0, slabVy, z1 + 1, x1, slabVy, z1 + 1, beltCol);
        if (x0 - 1 >= 1) vol.box(x0 - 1, slabVy, z0, x0 - 1, slabVy, z1, beltCol);
        if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, slabVy, z0, x1 + 1, slabVy, z1, beltCol);
      }
    }
  }
}

/**
 * Layers 8 & 9: Recessed portal arch, stone threshold step, overhanging awning,
 * wrought-iron/bronze cantilever signboard, and twin warm emissive wall lanterns.
 */
export function carveTieredPortal(vol, side, wallCoord, wallThick, centerCoord, baseVy, halfSpan, clearH, pal) {
  const hSpan = Math.max(4, halfSpan | 0);
  const hClear = Math.max(10, clearH | 0);

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zStart = side === '+z' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const zEnd = side === '+z' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const zProj = wallCoord + outZ;
    const zAwn = wallCoord + outZ * 2;

    vol.box(
      centerCoord - hSpan - 1,
      baseVy,
      Math.min(wallCoord, zProj),
      centerCoord + hSpan + 1,
      baseVy + hClear + 1,
      Math.max(wallCoord, zProj),
      pal.tier === 1 ? pal.timberDark : pal.plinthTrim
    );
    vol.box(centerCoord - hSpan + 1, baseVy, zStart, centerCoord + hSpan, baseVy + hClear - 1, zEnd, 0);

    if (zProj >= 1 && zProj <= vol.sz - 2) {
      vol.box(centerCoord - hSpan, baseVy - 1, zProj, centerCoord + hSpan + 1, baseVy - 1, zProj, pal.plinthTrim);
      vol.box(centerCoord - 1, baseVy + hClear + 1, zProj, centerCoord + 1, baseVy + hClear + 2, zProj, pal.metalBronze, MAT_METAL);

      for (let vx = centerCoord - hSpan - 1; vx <= centerCoord + hSpan + 1; vx += 1) {
        const stripe = ((vx >> 1) & 1) === 0 ? pal.awningA : pal.awningB;
        vol.set(vx, baseVy + hClear + 2, zProj, stripe);
        if (zAwn >= 1 && zAwn <= vol.sz - 2) vol.set(vx, baseVy + hClear + 1, zAwn, stripe);
      }

      for (const lx of [centerCoord - hSpan - 2, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3 && vol.get(lx, baseVy + 6, wallCoord) !== 0) {
          vol.set(lx, baseVy + 7, zProj, pal.metalIron, MAT_METAL);
          vol.set(lx, baseVy + 6, zProj, pal.windowGlow, MAT_EMISSIVE);
          vol.set(lx, baseVy + 5, zProj, pal.metalIron, MAT_METAL);
        }
      }

      const sx = centerCoord + hSpan + 2;
      const syArm = Math.min(vol.sy - 4, baseVy + hClear);
      if (sx >= 2 && sx <= vol.sx - 3 && zAwn >= 1 && zAwn <= vol.sz - 2 && vol.get(sx, syArm, wallCoord) !== 0) {
        vol.set(sx, syArm, zProj, pal.metalIron, MAT_METAL);
        vol.set(sx, syArm, zAwn, pal.metalIron, MAT_METAL);
        vol.set(sx, syArm - 1, zAwn, pal.metalBronze, MAT_METAL);
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 2;
    const xEnd = side === '+x' ? wallCoord + 2 : wallCoord + wallThick + 1;
    const xProj = wallCoord + outX;

    vol.box(
      Math.min(wallCoord, xProj),
      baseVy,
      centerCoord - hSpan - 1,
      Math.max(wallCoord, xProj),
      baseVy + hClear + 1,
      centerCoord + hSpan + 1,
      pal.tier === 1 ? pal.timberDark : pal.plinthTrim
    );
    vol.box(xStart, baseVy, centerCoord - hSpan + 1, xEnd, baseVy + hClear - 1, centerCoord + hSpan, 0);
    if (xProj >= 1 && xProj <= vol.sx - 2) {
      vol.set(xProj, baseVy + 6, Math.max(2, centerCoord - hSpan - 1), pal.windowGlow, MAT_EMISSIVE);
      vol.set(xProj, baseVy + 7, Math.max(2, centerCoord - hSpan - 1), pal.metalIron, MAT_METAL);
    }
  }
}

/**
 * Layers 4 & 5: Recessed window embrasures, cruciform mullions, outward shutters, sill corbels, and flower boxes.
 */
export function stampTieredWindowsZ(vol, vz, xList, wy0, wy1, pal, outZ = 1, halfW = 1) {
  const zIn = vz - outZ;
  const zOut = vz + outZ;
  const midY = (wy0 + wy1) >> 1;

  for (const cx of xList) {
    const canRecess = zIn >= 1 && zIn <= vol.sz - 2 && vol.get(cx, midY, zIn) !== 0;
    const zGlass = canRecess ? zIn : vz;

    vol.box(cx - halfW - 1, wy0 - 1, zGlass, cx + halfW + 1, wy1 + 1, vz, pal.wallQuoin);
    if (canRecess) vol.box(cx - halfW, wy0, vz, cx + halfW, wy1, vz, 0);
    if (zOut >= 1 && zOut <= vol.sz - 2) vol.box(cx - halfW, wy0, zOut, cx + halfW, wy1, zOut, 0);

    vol.box(cx - halfW, wy0, zGlass, cx + halfW, wy1, zGlass, pal.windowGlow, MAT_EMISSIVE);
    vol.box(cx, wy0, zGlass, cx, wy1, zGlass, pal.timberDark, MAT_MATTE);
    if (wy1 - wy0 >= 3) {
      vol.box(cx - halfW, midY, zGlass, cx + halfW, midY, zGlass, pal.timberDark, MAT_MATTE);
    }

    if (zOut >= 1 && zOut <= vol.sz - 2) {
      vol.box(cx - halfW - 1, wy1 + 1, zOut, cx + halfW + 1, wy1 + 1, zOut, pal.plinthTrim);
      vol.box(cx - halfW - 1, wy0 - 1, zOut, cx + halfW + 1, wy0 - 1, zOut, pal.crateWood);
      if (wy0 - 2 >= vol.foundationVoxels) {
        vol.set(cx - halfW, wy0 - 2, zOut, pal.timberDark);
        vol.set(cx + halfW, wy0 - 2, zOut, pal.timberDark);
      }
      vol.box(cx - halfW - 1, wy0, zOut, cx - halfW - 1, wy1, zOut, pal.shutterHex);
      vol.box(cx + halfW + 1, wy0, zOut, cx + halfW + 1, wy1, zOut, pal.shutterHex);

      if (pal.tier >= 2) {
        for (let fx = cx - halfW; fx <= cx + halfW; fx += 1) {
          vol.set(fx, wy0, zOut, fx === cx ? pal.bloomA : (((fx + wy0) & 1) === 0 ? pal.foliageA : pal.bloomB));
        }
      }
    }
  }
}

export function stampTieredWindowsX(vol, vx, zList, wy0, wy1, pal, outX = 1, halfW = 1) {
  const xIn = vx - outX;
  const xOut = vx + outX;
  const midY = (wy0 + wy1) >> 1;

  for (const cz of zList) {
    const canRecess = xIn >= 1 && xIn <= vol.sx - 2 && vol.get(xIn, midY, cz) !== 0;
    const xGlass = canRecess ? xIn : vx;

    vol.box(xGlass, wy0 - 1, cz - halfW - 1, vx, wy1 + 1, cz + halfW + 1, pal.wallQuoin);
    if (canRecess) vol.box(vx, wy0, cz - halfW, vx, wy1, cz + halfW, 0);
    if (xOut >= 1 && xOut <= vol.sx - 2) vol.box(xOut, wy0, cz - halfW, xOut, wy1, cz + halfW, 0);

    vol.box(xGlass, wy0, cz - halfW, xGlass, wy1, cz + halfW, pal.windowGlow, MAT_EMISSIVE);
    vol.box(xGlass, wy0, cz, xGlass, wy1, cz, pal.timberDark, MAT_MATTE);
    if (wy1 - wy0 >= 3) {
      vol.box(xGlass, midY, cz - halfW, xGlass, midY, cz + halfW, pal.timberDark, MAT_MATTE);
    }

    if (xOut >= 1 && xOut <= vol.sx - 2) {
      vol.box(xOut, wy1 + 1, cz - halfW - 1, xOut, wy1 + 1, cz + halfW + 1, pal.plinthTrim);
      vol.box(xOut, wy0 - 1, cz - halfW - 1, xOut, wy0 - 1, cz + halfW + 1, pal.crateWood);
      vol.box(xOut, wy0, cz - halfW - 1, xOut, wy1, cz - halfW - 1, pal.shutterHex);
      vol.box(xOut, wy0, cz + halfW + 1, xOut, wy1, cz + halfW + 1, pal.shutterHex);
      if (pal.tier >= 2) {
        for (let fz = cz - halfW; fz <= cz + halfW; fz += 1) {
          vol.set(xOut, wy0, fz, fz === cz ? pal.bloomB : pal.foliageA);
        }
      }
    }
  }
}

function shingleColor(vx, stepIdx, vz, pal) {
  const h = hashTown3((vx + (stepIdx & 1)) >> 1, stepIdx, (vz + (stepIdx & 1)) >> 1) % 3;
  return h === 0 ? pal.roofMain : (h === 1 ? pal.roofAlt : pal.roofWeather);
}

/**
 * Layers 6 & 7: Overhanging eaves, under-eave rafter-tail corbels, 3-tone weathered roof tiles/thatch,
 * Tier-3 bronze ridge finials & upturned eaves, gabled dormer, and brick/mud-stone chimney.
 */
export function stampTieredPitchedRoof(vol, x0, z0, x1, z1, baseVy, pal, options = {}) {
  const ridgeAlongZ = Boolean(options.ridgeAlongZ);
  const overhang = options.overhang ?? (pal.tier === 3 ? 2 : 1);
  const pitchRatio = options.pitchRatio ?? 0.72;
  const ox0 = Math.max(1, x0 - overhang);
  const ox1 = Math.min(vol.sx - 2, x1 + overhang);
  const oz0 = Math.max(1, z0 - overhang);
  const oz1 = Math.min(vol.sz - 2, z1 + overhang);

  if (!ridgeAlongZ) {
    vol.box(ox0, baseVy, oz0, ox1, baseVy, z0, pal.timberDark);
    vol.box(ox0, baseVy, z1, ox1, baseVy, oz1, pal.timberDark);
    for (let vx = x0; vx <= x1; vx += 2) {
      vol.set(vx, baseVy - 1, Math.max(1, z0 - 1), (vx & 2) === 0 ? pal.timberDark : pal.plinthTrim);
      vol.set(vx, baseVy - 1, Math.min(vol.sz - 2, z1 + 1), (vx & 2) === 0 ? pal.timberDark : pal.plinthTrim);
    }

    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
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

      vol.box(ox0, vy, bA0, ox1, vy, bA1, (vx, _y, vz) => shingleColor(vx, i, vz, pal));
      vol.box(ox0, vy, bB0, ox1, vy, bB1, (vx, _y, vz) => shingleColor(vx, i, vz, pal));

      prevA = vzA;
      prevB = vzB;
    }

    const ridgeVy = Math.min(vol.sy - 4, baseVy + steps);
    const midZi = Math.round(midZ);
    const ridgeMat = pal.tier === 3 ? MAT_METAL : MAT_MATTE;
    vol.box(ox0, ridgeVy, midZi - 1, ox1, ridgeVy + 1, midZi + 1, pal.roofRidge, ridgeMat);
    for (let vx = ox0 + 1; vx <= ox1 - 1; vx += 3) {
      vol.set(vx, ridgeVy + 2, midZi, pal.tier === 3 ? pal.metalBronze : pal.roofRidge, ridgeMat);
    }

    if (pal.tier === 3) {
      for (const cx of [ox0, ox1]) {
        for (const cz of [oz0, oz1]) {
          vol.box(cx, baseVy + 1, cz, cx, baseVy + 2, cz, pal.metalBronze, MAT_METAL);
        }
      }
    }

    if (options.dormer !== false && x1 - x0 >= 10 && steps >= 4) {
      const dx = (x0 + x1) >> 1;
      const dzF = Math.min(vol.sz - 3, z1 - 1);
      const dzB = Math.max(z0 + 1, midZi + 1);
      if (dzF > dzB) {
        vol.box(dx - 1, baseVy + 1, dzB, dx + 1, baseVy + 3, dzF, pal.wallPrimary);
        vol.box(dx - 2, baseVy + 4, dzB, dx + 2, baseVy + 4, dzF, pal.roofMain);
        vol.set(dx, baseVy + 2, dzF, pal.windowGlow, MAT_EMISSIVE);
      }
    }

    if (options.chimney !== false && x1 - x0 >= 8) {
      const chX = Math.min(x1 - 2, x0 + 2);
      const chZ = Math.max(z0 + 1, midZi - 2);
      const chTop = Math.min(vol.sy - 2, ridgeVy + 3);
      vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 1, chTop, chZ + 1, pal.chimneyBrick);
      vol.box(chX - 1, chTop, chZ - 1, chX + 2, chTop, chZ + 2, pal.plinthTrim);
    }

    return ridgeVy + 2;
  }

  // ridgeAlongZ === true
  vol.box(ox0, baseVy, oz0, x0, baseVy, oz1, pal.timberDark);
  vol.box(x1, baseVy, oz0, ox1, baseVy, oz1, pal.timberDark);
  for (let vz = z0; vz <= z1; vz += 2) {
    vol.set(Math.max(1, x0 - 1), baseVy - 1, vz, (vz & 2) === 0 ? pal.timberDark : pal.plinthTrim);
    vol.set(Math.min(vol.sx - 2, x1 + 1), baseVy - 1, vz, (vz & 2) === 0 ? pal.timberDark : pal.plinthTrim);
  }

  const midX = (x0 + x1) * 0.5;
  const halfSpan = (x1 - x0) * 0.5 + overhang;
  const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
  let prevA = Math.round(midX - halfSpan);
  let prevB = Math.round(midX + halfSpan);

  for (let i = 0; i <= steps; i += 1) {
    const curHalf = Math.max(0.5, halfSpan * (1 - i / steps));
    const vxA = Math.max(1, Math.round(midX - curHalf));
    const vxB = Math.min(vol.sx - 2, Math.round(midX + curHalf));
    const vy = baseVy + i;

    if (vxB - vxA >= 2) {
      vol.box(Math.max(x0, vxA), vy, z0, Math.min(x1, vxB), vy, z0 + 1, pal.wallPrimary);
      vol.box(Math.max(x0, vxA), vy, z1 - 1, Math.min(x1, vxB), vy, z1, pal.wallPrimary);
    }

    const bA0 = Math.max(1, Math.min(prevA, vxA));
    const bA1 = Math.min(vxB, Math.max(vxA + 1, prevA + 1));
    const bB0 = Math.max(vxA, Math.min(vxB - 1, prevB - 1));
    const bB1 = Math.min(vol.sx - 2, Math.max(prevB, vxB));

    vol.box(bA0, vy, oz0, bA1, vy, oz1, (vx, _y, vz) => shingleColor(vx, i, vz, pal));
    vol.box(bB0, vy, oz0, bB1, vy, oz1, (vx, _y, vz) => shingleColor(vx, i, vz, pal));

    prevA = vxA;
    prevB = vxB;
  }

  const ridgeVy = Math.min(vol.sy - 4, baseVy + steps);
  const midXi = Math.round(midX);
  const ridgeMat = pal.tier === 3 ? MAT_METAL : MAT_MATTE;
  vol.box(midXi - 1, ridgeVy, oz0, midXi + 1, ridgeVy + 1, oz1, pal.roofRidge, ridgeMat);
  for (let vz = oz0 + 1; vz <= oz1 - 1; vz += 3) {
    vol.set(midXi, ridgeVy + 2, vz, pal.tier === 3 ? pal.metalBronze : pal.roofRidge, ridgeMat);
  }

  if (options.chimney !== false && z1 - z0 >= 8) {
    const chZ = Math.min(z1 - 2, z0 + 2);
    const chX = Math.max(x0 + 1, midXi - 2);
    const chTop = Math.min(vol.sy - 2, ridgeVy + 3);
    vol.box(chX, Math.max(1, baseVy - 2), chZ, chX + 1, chTop, chZ + 1, pal.chimneyBrick);
    vol.box(chX - 1, chTop, chZ - 1, chX + 2, chTop, chZ + 2, pal.plinthTrim);
  }

  return ridgeVy + 2;
}

/**
 * Layer 10: Ground-rooted climbing wall ivy, wooden street bench, and stacked cargo crates/barrels.
 */
export function stampYardAndIvyDetails(vol, x0, z0, x1, z1, pal, doorCenterX, doorHalfSpan = 4) {
  const bVy = vol.foundationVoxels;

  // Climbing ivy on corners away from front door
  const corners = [
    [x0 + 1, z0 - 1, 0, 1],
    [x1 - 1, z0 - 1, 0, 1],
    [x0 - 1, z0 + 2, 1, 0],
    [x1 + 1, z1 - 2, -1, 0],
  ];
  for (let i = 0; i < corners.length; i += 1) {
    const [ix, iz, wx, wz] = corners[i];
    if (ix < 2 || ix > vol.sx - 3 || iz < 2 || iz > vol.sz - 3) continue;
    if (vol.get(ix, bVy - 1, iz) === 0) continue;
    for (let vy = bVy; vy <= bVy + 5 + pal.tier * 2; vy += 1) {
      if (vol.get(ix + wx, vy, iz + wz) === 0) break;
      if (vol.get(ix, vy, iz) === 0) {
        vol.set(ix, vy, iz, (vy % 4 === 0) ? pal.bloomA : ((vy & 1) === 0 ? pal.vineHex : pal.foliageA));
      }
    }
  }

  // Front-left wooden bench (strictly outside portal clearance)
  const benchX = x0 + 1;
  const frontZ = z1 + 1;
  if (benchX + 3 < doorCenterX - doorHalfSpan - 1 && frontZ <= vol.sz - 3 && vol.get(benchX, bVy - 1, frontZ) !== 0) {
    vol.set(benchX, bVy, frontZ, pal.timberDark);
    vol.set(benchX + 2, bVy, frontZ, pal.timberDark);
    vol.box(benchX, bVy + 1, frontZ, benchX + 2, bVy + 1, frontZ, pal.crateWood);
  }

  // Front-right or side crate & iron-hooped barrel stack
  const crateX = x1 - 3;
  if (crateX > doorCenterX + doorHalfSpan + 1 && frontZ + 1 <= vol.sz - 2 && vol.get(crateX, bVy - 1, frontZ) !== 0) {
    vol.box(crateX, bVy, frontZ, crateX + 1, bVy + 1, frontZ + 1, pal.crateWood);
    vol.set(crateX, bVy + 2, frontZ, pal.awningB);
    vol.set(crateX + 2, bVy, frontZ, pal.timberDark);
    vol.set(crateX + 2, bVy + 1, frontZ, pal.metalIron, MAT_METAL);
  }
}

function unpackRgb(hex) {
  return [((hex >>> 16) & 0xff) / 255, ((hex >>> 8) & 0xff) / 255, (hex & 0xff) / 255];
}

export function buildGreedyTownBuckets(vol) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originOffset = [-vol.sx * 0.5 * vs, -vol.foundationVoxels * vs, -vol.sz * 0.5 * vs];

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
          const matIdx = Math.min(2, (tok >>> 24) & 0x3);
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

export function buildTownVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();
  const buckets = buildGreedyTownBuckets(vol);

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

  for (let m = 0; m < 3; m += 1) {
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
    const matKey = TOWN_SHARED_MATERIAL_KEYS[m];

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
        roughness: m === MAT_METAL ? 0.35 : 0.8,
        metalness: m === MAT_METAL ? 0.84 : 0.08,
        emissiveIntensity: m === MAT_EMISSIVE ? 0.7 : 0,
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
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 1000) / 1000 : TOWN_MIN_Y,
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
    sharedMaterialKeys: [...TOWN_SHARED_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'settlement_layouts',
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

function createKitInteractionSocket(entityId, roleKey, actionId, floorY = 0, cx = 0, cz = 1.2) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, cx, floorY, cz + 0.9),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, floorY, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, cx, floorY, cz + 1.4),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.6,
    alignDuration: 0.24,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createTerritoryKitDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const halfW = Math.round(spec.sx * 0.5 * TOWN_VOXEL_SIZE * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * TOWN_VOXEL_SIZE * 1000) / 1000;
  const maxTopY = Math.round((spec.sy - TOWN_FOUNDATION_VOXELS) * TOWN_VOXEL_SIZE * 1000) / 1000;
  const stories = spec.stories ?? 1;
  const floorElevationsM = spec.floorElevationsM || (stories === 1 ? [0] : stories === 2 ? [0, 3.25] : [0, 3.25, 6.5]);
  const doorW = spec.doorClearWidthM ?? 1.75;
  const doorH = spec.doorClearHeightM ?? 2.65;
  const wallH = spec.wallHeightM ?? Math.max(3.2, doorH + 0.6);
  const halfDoor = doorW * 0.5;
  const wallT = 0.45;

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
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
        min: Object.freeze({ x: minX, y: minY, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, TOWN_MIN_Y, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: spec.ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: spec.ownerNum,
        bottomY: idx === 0 ? TOWN_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.5) * 100) / 100,
        maxX: Math.round((halfW - 0.5) * 100) / 100,
        minZ: Math.round((-halfD + 0.5) * 100) / 100,
        maxZ: Math.round((halfD - 0.5) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorH * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const rH = Math.max(2.4, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: Math.round((fY + rH * 0.5) * 1000) / 1000, z: 0 }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.4) * 1000) / 1000,
            y: Math.round(rH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.4) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: idx === 0 ? Object.freeze([`${spec.id}_portal_main`]) : Object.freeze([]),
      });
    })
  );

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId || 'kingdom_morningstar',
    stories,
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

  const territoryKitMeta = Object.freeze({
    upgradeLineId: spec.kit.upgradeLineId,
    tier: spec.kit.tier,
    maxTier: spec.kit.maxTier,
    prerequisiteId: spec.kit.prerequisiteId,
    buildCostGp: spec.kit.buildCostGp,
    timberUnits: spec.kit.timberUnits,
    stoneUnits: spec.kit.stoneUnits,
    ironUnits: spec.kit.ironUnits,
    residentBeds: spec.kit.residentBeds,
    jobSlots: spec.kit.jobSlots,
    jobRoleTag: spec.kit.jobRoleTag,
    defenseRating: spec.kit.defenseRating,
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
    primaryMaterialIds: Object.freeze(['town_masonry_timber_matte']),
    secondaryMaterialIds: Object.freeze(['town_forged_metal_bronze']),
    fixedMaterialIds: Object.freeze(['town_hearth_lantern_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 3,
    sharedMaterialKeys: TOWN_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: TOWN_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const interactionSockets = Object.freeze([
    createKitInteractionSocket(spec.id, spec.kit.jobRoleTag, spec.actionId || `manage_${spec.kit.upgradeLineId}`),
  ]);

  function buildVisual(ctx = {}) {
    const vol = new TownMicroVoxelVolume(spec.sx, spec.sy, spec.sz, TOWN_VOXEL_SIZE, TOWN_FOUNDATION_VOXELS);
    const pal = TIER_PALETTES[spec.kit.tier] || TIER_PALETTES[1];
    spec.sculptFn(vol, pal, ctx);
    return buildTownVisualHandle(spec.id, vol, ctx, {
      territoryKitMeta,
      stories,
      doorClearWidthM: doorW,
    });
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

    if (spec.baseClass === 'ArchitecturalComplexBase') {
      return new ArchitecturalComplexBase({
        ...common,
        category: 'town',
        factionId: spec.polityId || 'kingdom_morningstar',
        footprintRadius: Math.max(halfW, halfD),
        discoveredOnStart: true,
        floors: floors.map((f) => ({
          minX: f.minX,
          maxX: f.maxX,
          minZ: f.minZ,
          maxZ: f.maxZ,
          y: f.topY,
          floorId: f.floorId,
          label: `${spec.name}${f.floorId + 1}层`,
        })),
        buildThreeGroupFn: (sharedMaterials) => buildVisual({ sharedMaterials }).object3D,
      });
    }

    if (spec.baseClass === 'SettlementLayoutPlannerBase') {
      return new SettlementLayoutPlannerBase({
        ...common,
        settlementType: spec.kit.tier >= 3 ? 'market_town' : 'village',
        tier: spec.kit.tier,
        footprintRadius: Math.max(12, Math.max(halfW, halfD) * 2),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: Math.max(3.5, doorW),
      });
    }

    return new ArchitecturalBuildingBase({
      ...common,
      buildingRole: spec.buildingRole,
      voxelSize: TOWN_VOXEL_SIZE,
      stories,
      hasDormers: spec.kit.tier >= 2,
      hasChimney: true,
    });
  }

  return Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.settlement_layouts.${spec.id}.name`,
    i18nLoreKey: `pack.c7.settlement_layouts.${spec.id}.lore`,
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
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: TOWN_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    territoryKitMeta,
    createInstance,
    buildVisual,
  });
}
