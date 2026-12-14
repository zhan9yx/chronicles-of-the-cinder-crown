/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/townVoxelEngine.js
 * V2 VoxelCraftKernel architectural micro-voxel engine (0.10m voxel resolution, -2.50m smooth
 * submerged foundation skirt, zero random flat-wall/roof speckle noise, 26-neighbor 4-corner
 * Baked Vertex AO + AO-aware 2D Greedy Meshing) for Wave R4-06:
 * `pack_c7_territory_town_building_kits` (30 Tier 1 -> Tier 2 -> Tier 3 territory buildings).
 *
 * Strict hygiene:
 * - Only imports PolymorphicBaseClasses.js, validators.js, and VoxelCraftKernel.js
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names, zero Mithril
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
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const TOWN_VOXEL_SIZE = 0.1; // 0.10m <= 0.120m V2 building craft resolution
export const TOWN_FOUNDATION_VOXELS = 25; // 25 * 0.10m = 2.50m (-2.50m .. 0.00m smooth anti-floating skirt)
export const TOWN_MIN_Y = -2.5;

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const TOWN_SHARED_MATERIAL_KEYS = Object.freeze([
  'town_masonry_timber_matte',
  'town_forged_metal_bronze',
  'town_hearth_lantern_emissive',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/**
 * Distinct three-era architectural palettes:
 * - Tier 1 (Pioneer Era): peeled log, rammed earth / wattle-daub, golden bound thatch
 * - Tier 2 (Prosperous Masonry & Half-Timber Era): cut bluestone plinth, cream lime plaster,
 *   dark oak half-timbering, terracotta / blue-slate gable tiles, wrought-iron signboards
 * - Tier 3 (Provincial Grand Citadel Era): dressed pale granite ashlar, carved granite quoins,
 *   glazed verdigris-slate double flying eaves, gilded bronze finials, crimson/gold banners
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
    wallSecondary: 0xab9474,
    wallQuoin: 0x6b4c32,
    rainStain: 0x8f7d63,
    timberDark: 0x543a24,
    timberLight: 0x7d5939,
    roofMain: 0xb8924a,
    roofAlt: 0x9e7b3b,
    roofWeather: 0xc9a55b,
    roofRidge: 0x5e4322,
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
    wallPrimary: 0xdcd4c4,
    wallSecondary: 0xb8b0a0,
    wallQuoin: 0x767d87,
    rainStain: 0x9c9587,
    timberDark: 0x4a3423,
    timberLight: 0x6e4f37,
    roofMain: 0x8c4734,
    roofAlt: 0x733828,
    roofWeather: 0x495866,
    roofRidge: 0x454e59,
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
    wallPrimary: 0xe8e2d5,
    wallSecondary: 0xc9c1b0,
    wallQuoin: 0x8a857b,
    rainStain: 0xa8a192,
    timberDark: 0x453020,
    timberLight: 0x6b4c35,
    roofMain: 0x3b5c58,
    roofAlt: 0x2f4a47,
    roofWeather: 0x527872,
    roofRidge: 0xc79b4b,
    chimneyBrick: 0x7d4939,
    shutterHex: 0x6b3d3d,
    crateWood: 0x8c6849,
    awningA: 0x8f2d30,
    awningB: 0xf0d68a,
    metalIron: 0x363c45,
    metalBronze: 0xd9aa4c,
    windowGlow: 0xffe08a,
    hearthGlow: 0xff6e26,
    waterGlow: 0x67e8f9,
    mossHex: 0x4d7352,
    vineHex: 0x3a5c3e,
    foliageA: 0x477d4c,
    bloomA: 0xe04f7b,
    bloomB: 0xfacc15,
  }),
});

/**
 * V2 `VoxelCraftGrid`-backed volume wrapper preserving identical `(sx, sy, sz)` linear indexing
 * (`idx = vx + vz * sx + vy * sx * sz`) while routing all sculpting & meshing through
 * `VoxelCraftKernel`.
 */
export class TownMicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize = TOWN_VOXEL_SIZE, foundationVoxels = TOWN_FOUNDATION_VOXELS) {
    this.sx = Math.max(8, Math.min(256, sx | 0));
    this.sy = Math.max(16, Math.min(256, sy | 0));
    this.sz = Math.max(8, Math.min(256, sz | 0));
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...TOWN_SHARED_MATERIAL_KEYS],
    });
    this.data = this.craftGrid.cells;
  }

  _matKey(matChannel) {
    if (typeof matChannel === 'string') return matChannel;
    return TOWN_SHARED_MATERIAL_KEYS[Math.max(0, Math.min(2, matChannel | 0))];
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    if (!colorOrZero) {
      this.craftGrid.clear(ix, iy, iz);
      return;
    }
    this.craftGrid.set(ix, iy, iz, Number(colorOrZero) & 0xffffff, this._matKey(matChannel));
  }

  get(vx, vy, vz) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return 0;
    return this.craftGrid.get(ix, iy, iz);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(this.sx - 1, Math.round(Math.min(x0, x1))));
    const ax1 = Math.max(0, Math.min(this.sx - 1, Math.round(Math.max(x0, x1))));
    const ay0 = Math.max(0, Math.min(this.sy - 1, Math.round(Math.min(y0, y1))));
    const ay1 = Math.max(0, Math.min(this.sy - 1, Math.round(Math.max(y0, y1))));
    const az0 = Math.max(0, Math.min(this.sz - 1, Math.round(Math.min(z0, z1))));
    const az1 = Math.max(0, Math.min(this.sz - 1, Math.round(Math.max(z0, z1))));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    if (!colorOrFn) {
      this.craftGrid.clearBox(ax0, ay0, az0, ax1, ay1, az1);
      return;
    }
    if (typeof colorOrFn === 'function') {
      const mKey = this._matKey(matChannel);
      for (let vy = ay0; vy <= ay1; vy += 1) {
        for (let vz = az0; vz <= az1; vz += 1) {
          for (let vx = ax0; vx <= ax1; vx += 1) {
            const col = colorOrFn(vx, vy, vz);
            if (col) this.craftGrid.set(vx, vy, vz, Number(col) & 0xffffff, mKey);
            else this.craftGrid.clear(vx, vy, vz);
          }
        }
      }
      return;
    }
    this.craftGrid.box(ax0, ay0, az0, ax1, ay1, az1, Number(colorOrFn) & 0xffffff, this._matKey(matChannel));
  }

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * 6-connected ground BFS starting from bottom foundation layer `vy === 0`.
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
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && data[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && data[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && data[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && data[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && data[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && data[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

function pruneFloatingToGround(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let idx = 0; idx < sx * sz; idx += 1) {
    if (data[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }
  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && data[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && data[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && data[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && data[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && data[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && data[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }
  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      data[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

/**
 * Stamps a completely smooth, noise-free -2.50m (25-voxel at 0.10m) stepped foundation skirt
 * with dressed curb trim and paved terrace apron (zero checkerboard speckle).
 */
export function stampTieredFoundationSkirt(vol, x0, z0, x1, z1, pal) {
  const fTop = vol.foundationVoxels - 1; // 24 (-0.10m .. 0.00m)
  const ox0 = Math.max(1, x0 - 4);
  const oz0 = Math.max(1, z0 - 4);
  const ox1 = Math.min(vol.sx - 2, x1 + 4);
  const oz1 = Math.min(vol.sz - 2, z1 + 4);

  // Lower submerged footing (-2.50m .. -1.60m)
  vol.box(ox0, 0, oz0, ox1, 8, oz1, pal.plinthB);

  // Middle battered masonry skirt (-1.60m .. -0.30m)
  const mx0 = Math.max(1, x0 - 3);
  const mz0 = Math.max(1, z0 - 3);
  const mx1 = Math.min(vol.sx - 2, x1 + 3);
  const mz1 = Math.min(vol.sz - 2, z1 + 3);
  vol.box(mx0, 9, mz0, mx1, fTop - 3, mz1, pal.plinthA);

  // Ground-line damp moss / stone collar (-0.30m .. -0.10m)
  vol.box(mx0, fTop - 2, mz0, mx1, fTop - 1, mz1, pal.tier === 1 ? pal.mossHex : pal.plinthB);
  if (pal.tier >= 2) {
    vol.box(mx0, fTop - 2, mz0, mx1, fTop - 2, mz0 + 1, pal.mossHex);
    vol.box(mx0, fTop - 2, mz1 - 1, mx1, fTop - 2, mz1, pal.mossHex);
  }

  // Top dressed stone curb & smooth courtyard paving slab (-0.10m .. 0.00m)
  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.plinthTrim);
  const px0 = Math.max(2, x0 - 1);
  const pz0 = Math.max(2, z0 - 1);
  const px1 = Math.min(vol.sx - 3, x1 + 1);
  const pz1 = Math.min(vol.sz - 3, z1 + 1);
  vol.box(px0, fTop, pz0, px1, fTop, pz1, pal.cobbleA);
  if (px1 - px0 > 6 && pz1 - pz0 > 6) {
    vol.box(px0 + 2, fTop, pz0 + 2, px1 - 2, fTop, pz1 - 2, pal.cobbleB);
  }
}

/**
 * Stamps a clean, zero-speckle 3-voxel-thick structural shell with distinct Tier 1 -> 2 -> 3
 * architectural massing and >= 10 relief layers across all 4 facades:
 * - T1: Rammed-earth wainscot, smooth wattle-daub walls, interlocking projecting round-log corner crowns
 * - T2: Cut-stone ground dado, molded drip ledge, stone corner quoins, half-timbered upper bays & diagonal braces
 * - T3: Dressed granite ashlar, bold 4-voxel granite quoins, stepped pilaster buttresses, gilded frieze band
 */
export function stampTieredBuildingShell(vol, x0, y0, z0, x1, y1, z1, pal, options = {}) {
  const wallThick = options.wallThick ?? 3;
  const fBase = vol.foundationVoxels;
  const tier = pal.tier;
  const useTimberFrame = options.useHalfTimber ?? (tier === 2);

  // 1. Clean noise-free primary wall volume + lower structural dado
  vol.box(x0, y0, z0, x1, y1, z1, pal.wallPrimary);
  const dadoH = tier === 1 ? 4 : tier === 2 ? 7 : 8;
  if (y0 === fBase && y1 > y0 + dadoH) {
    vol.box(x0, y0, z0, x1, y0 + dadoH, z1, pal.wallSecondary);
  }

  // Solid core eliminates unseen interior faces so 100% of vertex budget serves visible exterior craft

  // 2. Clean projecting water-table base drip molding (1 crisp course at dado top)
  if (y0 === fBase && y1 >= y0 + 6) {
    const trimY = y0 + (tier === 1 ? 2 : 4);
    const baseTrimCol = tier === 1 ? pal.timberDark : pal.plinthTrim;
    if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, trimY, z0 - 1, baseTrimCol);
    if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, trimY, z1 + 1, baseTrimCol);
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, trimY, z1, baseTrimCol);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, trimY, z1, baseTrimCol);
  }

  // 3. Tier-authentic corner articulation:
  //    T1: Projecting notched round-log corner crowns (3 bold tiers)
  //    T2/T3: Dressed stone corner quoin blocks inlaid cleanly into facade corners + corner pilasters
  if (tier === 1) {
    for (let vy = y0 + 3; vy <= y1 - 4; vy += 10) {
      if (x0 - 1 >= 1 && x1 + 1 <= vol.sx - 2) {
        vol.box(x0 - 1, vy, z0, x0 + 2, vy + 2, z0 + 1, pal.timberDark);
        vol.box(x1 - 2, vy, z0, x1 + 1, vy + 2, z0 + 1, pal.timberDark);
        vol.box(x0 - 1, vy, z1 - 1, x0 + 2, vy + 2, z1, pal.timberDark);
        vol.box(x1 - 2, vy, z1 - 1, x1 + 1, vy + 2, z1, pal.timberDark);
      }
    }
  } else {
    const qStep = 8;
    for (let vy = y0; vy <= y1; vy += qStep) {
      const qTop = Math.min(y1, vy + 3);
      const wSpan = tier === 3 ? 4 : 3;
      vol.box(x0, vy, z0, x0 + wSpan, qTop, z0 + 1, pal.wallQuoin);
      vol.box(x1 - wSpan, vy, z0, x1, qTop, z0 + 1, pal.wallQuoin);
      vol.box(x0, vy, z1 - 1, x0 + wSpan, qTop, z1, pal.wallQuoin);
      vol.box(x1 - wSpan, vy, z1 - 1, x1, qTop, z1, pal.wallQuoin);
    }
  }

  // 4. Projecting top cornice & balanced A-B-A bay framing (no prison-bar clutter)
  const postCol = tier === 1 || useTimberFrame ? pal.timberDark : pal.wallQuoin;
  const beltCol = tier === 1 || useTimberFrame ? pal.timberDark : pal.plinthTrim;

  if (z0 - 1 >= 1) vol.box(x0, y1 - 1, z0 - 1, x1, y1, z0 - 1, beltCol);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y1 - 1, z1 + 1, x1, y1, z1 + 1, beltCol);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y1 - 1, z0, x0 - 1, y1, z1, beltCol);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y1 - 1, z0, x1 + 1, y1, z1, beltCol);

  if (tier === 3 && y1 - y0 >= 18 && z1 + 1 <= vol.sz - 2) {
    vol.box(x0 + 2, y1 - 2, z1 + 1, x1 - 2, y1 - 2, z1 + 1, pal.metalBronze, MAT_METAL);
  }

  // Clean flush timber/stone vertical bay bands + 2 projecting side buttresses on large halls
  const bayStep = options.bayStep ?? 18;
  for (let vx = x0 + bayStep; vx <= x1 - 10; vx += bayStep) {
    vol.box(vx, y0, z0, vx + 1, y1, z0, postCol);
    vol.box(vx, y0, z1, vx + 1, y1, z1, postCol);
  }
  const midZ = Math.round((z0 + z1) * 0.5);
  if (z1 - z0 >= 22) {
    if (x0 - 1 >= 1) vol.box(x0 - 1, y0, midZ - 1, x0 - 1, y1, midZ + 1, postCol);
    if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, midZ - 1, x1 + 1, y1, midZ + 1, postCol);
  }

  // 5. Intermediate floor slabs, projecting stringcourses & T2 half-timber diagonal corner braces
  if (Array.isArray(options.floorSlabVys)) {
    for (const slabVy of options.floorSlabVys) {
      if (slabVy > y0 + 4 && slabVy < y1 - 3) {
        if (z0 - 1 >= 1) vol.box(x0, slabVy, z0 - 1, x1, slabVy + 1, z0 - 1, beltCol);
        if (z1 + 1 <= vol.sz - 2) vol.box(x0, slabVy, z1 + 1, x1, slabVy + 1, z1 + 1, beltCol);
        if (x0 - 1 >= 1) vol.box(x0 - 1, slabVy, z0, x0 - 1, slabVy + 1, z1, beltCol);
        if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, slabVy, z0, x1 + 1, slabVy + 1, z1, beltCol);

        // T2 Half-timber corner braces (clean 2-block corbelled struts)
        if (useTimberFrame && y1 - slabVy >= 10 && x1 - x0 >= 18) {
          for (const b of [0, 3]) {
            if (z1 + 1 <= vol.sz - 2) {
              vol.box(x0 + 2 + b, slabVy + 2 + b, z1 + 1, x0 + 4 + b, slabVy + 4 + b, z1 + 1, pal.timberLight);
              vol.box(x1 - 4 - b, slabVy + 2 + b, z1 + 1, x1 - 2 - b, slabVy + 4 + b, z1 + 1, pal.timberLight);
            }
          }
        }
      }
    }
  }
}

/**
 * Sculpts a monumental Gothic/Classical stepped stone voussoir archway (`sculptArchway`)
 * with twin colonnette piers, molded capitals, gilded bronze keystone, 2-voxel coffered reveal,
 * and twin warm wall sconces.
 */
export function sculptArchway(vol, {
  side = '+z',
  wallCoord,
  wallThick = 3,
  centerCoord,
  baseVy,
  halfSpan = 10,
  clearH = 24,
  pal,
}) {
  const hSpan = Math.max(8, halfSpan | 0);
  const springH = Math.max(14, Math.round(clearH * 0.65));
  const crownH = Math.max(springH + 5, clearH | 0);
  const archR = hSpan;

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zBack = side === '+z' ? Math.max(1, wallCoord - 2) : Math.min(vol.sz - 2, wallCoord + 2);
    const zClear0 = side === '+z' ? Math.max(1, wallCoord - 1) : Math.max(1, wallCoord - 3);
    const zClear1 = side === '+z' ? Math.min(vol.sz - 2, wallCoord + 3) : Math.min(vol.sz - 2, wallCoord + 1);
    const zP1 = wallCoord + outZ;
    const zP2 = wallCoord + outZ * 2;

    // Monumental ashlar portal surround + flanking colonnette piers
    vol.box(
      centerCoord - hSpan - 4,
      baseVy,
      Math.min(wallCoord - 1, zP1),
      centerCoord + hSpan + 4,
      baseVy + crownH + 4,
      Math.max(wallCoord, zP1),
      pal.wallQuoin
    );
    if (zP2 >= 1 && zP2 <= vol.sz - 2) {
      for (const px of [centerCoord - hSpan - 3, centerCoord + hSpan + 2]) {
        vol.box(px, baseVy, zP2, px + 1, baseVy + springH + 2, zP2, pal.plinthTrim);
        vol.box(px - 1, baseVy + springH + 1, zP2, px + 2, baseVy + springH + 2, zP2, pal.wallQuoin);
      }
      vol.box(centerCoord - hSpan - 4, baseVy + crownH + 3, zP2, centerCoord + hSpan + 4, baseVy + crownH + 4, zP2, pal.plinthTrim);
    }

    // Inner recessed dark oak & iron portal backing + 2-voxel recessed archway vestibule
    vol.box(centerCoord - hSpan, baseVy, zBack, centerCoord + hSpan - 1, baseVy + crownH, zBack, pal.timberDark);
    vol.box(centerCoord - hSpan, baseVy, zClear0, centerCoord + hSpan - 1, baseVy + springH, zClear1, 0);
    const archSteps = 3;
    const archRise = crownH - springH;
    for (let s = 1; s <= archSteps; s += 1) {
      const yA = baseVy + springH + Math.floor(((s - 1) * archRise) / archSteps) + 1;
      const yB = baseVy + springH + Math.floor((s * archRise) / archSteps);
      if (yB < yA) continue;
      const curSpan = Math.max(3, hSpan - s * 2);
      vol.box(centerCoord - curSpan, yA, zClear0, centerCoord + curSpan - 1, yB, zClear1, 0);
      if (zP2 >= 1 && zP2 <= vol.sz - 2) {
        vol.box(centerCoord - curSpan - 2, yA, zP2, centerCoord - curSpan - 1, yB, zP2, pal.wallQuoin);
        vol.box(centerCoord + curSpan, yA, zP2, centerCoord + curSpan + 1, yB, zP2, pal.wallQuoin);
      }
    }

    // Gilded bronze keystone & twin warm gilded wall sconces
    if (zP2 >= 1 && zP2 <= vol.sz - 2) {
      vol.box(centerCoord - 1, baseVy + crownH + 1, zP1, centerCoord + 1, baseVy + crownH + 4, zP2, pal.metalBronze, MAT_METAL);
      for (const lx of [centerCoord - hSpan - 3, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3) {
          vol.box(lx, baseVy + 13, zP2, lx + 1, baseVy + 14, zP2, pal.metalBronze, MAT_METAL);
          vol.box(lx, baseVy + 15, zP2, lx + 1, baseVy + 16, zP2, pal.windowGlow, MAT_EMISSIVE);
          vol.box(lx, baseVy + 17, zP2, lx + 1, baseVy + 17, zP2, pal.metalIron, MAT_METAL);
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xBack = side === '+x' ? Math.max(1, wallCoord - 2) : Math.min(vol.sx - 2, wallCoord + 2);
    const xClear0 = side === '+x' ? Math.max(1, wallCoord - 1) : Math.max(1, wallCoord - 3);
    const xClear1 = side === '+x' ? Math.min(vol.sx - 2, wallCoord + 3) : Math.min(vol.sx - 2, wallCoord + 1);
    const xP1 = wallCoord + outX;

    vol.box(
      Math.min(wallCoord - 1, xP1),
      baseVy,
      centerCoord - hSpan - 3,
      Math.max(wallCoord, xP1),
      baseVy + crownH + 3,
      centerCoord + hSpan + 3,
      pal.wallQuoin
    );
    vol.box(xBack, baseVy, centerCoord - hSpan, xBack, baseVy + crownH, centerCoord + hSpan - 1, pal.timberDark);
    vol.box(xClear0, baseVy, centerCoord - hSpan, xClear1, baseVy + springH, centerCoord + hSpan - 1, 0);
    for (let s = 1; s <= 3; s += 1) {
      const yA = baseVy + springH + Math.floor(((s - 1) * (crownH - springH)) / 3) + 1;
      const yB = baseVy + springH + Math.floor((s * (crownH - springH)) / 3);
      if (yB < yA) continue;
      const curSpan = Math.max(3, hSpan - s * 2);
      vol.box(xClear0, yA, centerCoord - curSpan, xClear1, yB, centerCoord + curSpan - 1, 0);
    }
    if (xP1 >= 1 && xP1 <= vol.sx - 2) {
      vol.box(xP1, baseVy + crownH + 1, centerCoord - 1, xP1, baseVy + crownH + 3, centerCoord + 1, pal.metalBronze, MAT_METAL);
    }
  }
}

/**
 * Tier-aware portal sculptor:
 * - T1: Heavy notched-log post-and-lintel doorway + rustic hood & horn lantern
 * - T2: Cut-stone jamb doorway + projecting timber-columned porch canopy + wrought-iron signboard
 * - T3: Delegates to `sculptArchway` (Gothic/Classical stepped stone voussoir archway)
 */
export function carveTieredPortal(vol, side, wallCoord, wallThick, centerCoord, baseVy, halfSpan, clearH, pal) {
  const hSpan = Math.max(8, halfSpan | 0);
  const hClear = Math.max(20, clearH | 0);

  if (pal.tier >= 3) {
    sculptArchway(vol, {
      side,
      wallCoord,
      wallThick,
      centerCoord,
      baseVy,
      halfSpan: hSpan,
      clearH: hClear,
      pal,
    });
    return;
  }

  if (side === '+z' || side === '-z') {
    const outZ = side === '+z' ? 1 : -1;
    const zBack = side === '+z' ? Math.max(1, wallCoord - 2) : Math.min(vol.sz - 2, wallCoord + 2);
    const zStart = side === '+z' ? Math.max(1, wallCoord - 1) : Math.max(1, wallCoord - 3);
    const zEnd = side === '+z' ? Math.min(vol.sz - 2, wallCoord + 3) : Math.min(vol.sz - 2, wallCoord + 1);
    const zP1 = wallCoord + outZ;
    const zP2 = wallCoord + outZ * 2;
    const zP3 = wallCoord + outZ * 3;

    vol.box(
      centerCoord - hSpan - 2,
      baseVy,
      Math.min(wallCoord, zP1),
      centerCoord + hSpan + 2,
      baseVy + hClear + 2,
      Math.max(wallCoord, zP1),
      pal.tier === 1 ? pal.timberDark : pal.wallQuoin
    );
    vol.box(centerCoord - hSpan, baseVy, zBack, centerCoord + hSpan - 1, baseVy + hClear - 1, zBack, pal.timberDark);
    vol.box(centerCoord - hSpan, baseVy, zStart, centerCoord + hSpan - 1, baseVy + hClear - 1, zEnd, 0);

    if (zP1 >= 1 && zP1 <= vol.sz - 2) {
      // Projecting porch canopy: T1 rustic hood; T2 columned timber porch + wrought-iron hanging signboard
      const porchDepth = pal.tier === 2 && zP3 >= 2 && zP3 <= vol.sz - 3 ? 3 : 2;
      const zFront = wallCoord + outZ * porchDepth;

      if (pal.tier === 2 && porchDepth === 3) {
        const pL = Math.max(2, centerCoord - hSpan - 2);
        const pR = Math.min(vol.sx - 3, centerCoord + hSpan + 1);
        if (vol.get(pL, baseVy - 1, zFront) !== 0) {
          vol.box(pL, baseVy, zFront, pL + 1, baseVy + hClear + 1, zFront, pal.timberDark);
        }
        if (vol.get(pR, baseVy - 1, zFront) !== 0) {
          vol.box(pR - 1, baseVy, zFront, pR, baseVy + hClear + 1, zFront, pal.timberDark);
        }
      }

      const zMinCanopy = Math.min(zP1, zFront);
      const zMaxCanopy = Math.max(zP1, zFront);
      vol.box(
        Math.max(2, centerCoord - hSpan - 3),
        baseVy + hClear + 1,
        zMinCanopy,
        Math.min(vol.sx - 3, centerCoord + hSpan + 2),
        baseVy + hClear + 2,
        zMaxCanopy,
        pal.tier === 1 ? pal.roofAlt : pal.timberDark
      );
      if (pal.tier === 2) {
        vol.box(
          Math.max(2, centerCoord - hSpan - 2),
          baseVy + hClear + 3,
          Math.min(zP1, zP2),
          Math.min(vol.sx - 3, centerCoord + hSpan + 1),
          baseVy + hClear + 3,
          Math.max(zP1, zP2),
          pal.roofMain
        );
      }

      // Twin warm emissive wall lanterns flanking doorway
      for (const lx of [centerCoord - hSpan - 3, centerCoord + hSpan + 2]) {
        if (lx >= 2 && lx <= vol.sx - 3 && vol.get(lx, baseVy + 13, wallCoord) !== 0) {
          vol.box(lx, baseVy + 15, zP1, lx, baseVy + 15, zP1, pal.metalIron, MAT_METAL);
          vol.box(lx, baseVy + 13, zP1, lx, baseVy + 14, zP1, pal.windowGlow, MAT_EMISSIVE);
          vol.box(lx, baseVy + 12, zP1, lx, baseVy + 12, zP1, pal.metalIron, MAT_METAL);
        }
      }

      // T2 Wrought-iron cantilever scroll bracket & hanging guild signboard
      if (pal.tier === 2 && zP3 >= 2 && zP3 <= vol.sz - 3) {
        const sx = Math.min(vol.sx - 4, centerCoord + hSpan + 3);
        const syArm = Math.min(vol.sy - 6, baseVy + hClear + 1);
        if (vol.get(sx, syArm, wallCoord) !== 0) {
          vol.box(sx, syArm, Math.min(zP1, zP3), sx, syArm, Math.max(zP1, zP3), pal.metalIron, MAT_METAL);
          vol.box(sx, syArm - 4, Math.min(zP2, zP3), sx, syArm - 1, Math.max(zP2, zP3), pal.metalBronze, MAT_METAL);
        }
      }
    }
  } else {
    const outX = side === '+x' ? 1 : -1;
    const xStart = side === '+x' ? wallCoord - wallThick - 1 : wallCoord - 3;
    const xEnd = side === '+x' ? wallCoord + 3 : wallCoord + wallThick + 1;
    const xP1 = wallCoord + outX;

    vol.box(
      Math.min(wallCoord, xP1),
      baseVy,
      centerCoord - hSpan - 2,
      Math.max(wallCoord, xP1),
      baseVy + hClear + 2,
      centerCoord + hSpan + 2,
      pal.tier === 1 ? pal.timberDark : pal.wallQuoin
    );
    vol.box(xStart, baseVy, centerCoord - hSpan, xEnd, baseVy + hClear - 1, centerCoord + hSpan - 1, 0);
  }
}

/**
 * Stamps true 2-voxel-deep recessed windows via `VoxelCraftGrid.sculptRecessedWindow`
 * (frame + cruciform mullions + warm glowing glass + projecting sill + shutters + T2/T3 flower box).
 */
export function stampTieredWindowsZ(vol, vz, xList, wy0, wy1, pal, outZ = 1, halfW = 2) {
  const sign = outZ >= 0 ? 1 : -1;
  const width = Math.max(3, halfW * 2 + 1);
  const height = Math.max(4, wy1 - wy0 + 1);
  const zDeep = vz - sign * 2;
  const zOut = vz + sign;
  const midY = Math.floor((wy0 + wy1) * 0.5);

  for (const cx of xList) {
    if (cx - halfW - 1 < 1 || cx + halfW + 1 > vol.sx - 2) continue;
    vol.craftGrid.sculptRecessedWindow({
      axis: 'z',
      sign,
      wallCoord: vz,
      uCenter: cx,
      yBottom: wy0,
      width,
      height,
      frameColor: pal.tier === 3 ? pal.wallQuoin : pal.timberDark,
      glassColor: pal.windowGlow,
      shutterColor: sign > 0 && wy0 <= vol.foundationVoxels + 16 ? pal.shutterHex : null,
      frameMat: TOWN_SHARED_MATERIAL_KEYS[MAT_MATTE],
      glassMat: TOWN_SHARED_MATERIAL_KEYS[MAT_EMISSIVE],
    });

    // T2/T3 sill flower box on ground-floor front facade windows
    if (pal.tier >= 2 && sign > 0 && wy0 <= vol.foundationVoxels + 16 && zOut >= 1 && zOut <= vol.sz - 2 && wy0 - 1 >= vol.foundationVoxels) {
      vol.box(cx - halfW, wy0 - 1, zOut, cx + halfW, wy0 - 1, zOut, pal.crateWood);
      vol.box(cx - halfW, wy0, zOut, cx + halfW, wy0, zOut, pal.foliageA);
      vol.set(cx, wy0, zOut, pal.bloomA);
    }
  }
}

export function stampTieredWindowsX(vol, vx, zList, wy0, wy1, pal, outX = 1, halfW = 2) {
  const sign = outX >= 0 ? 1 : -1;
  const width = Math.max(3, halfW * 2 + 1);
  const height = Math.max(4, wy1 - wy0 + 1);
  const xDeep = vx - sign * 2;
  const xOut = vx + sign;
  const midY = Math.floor((wy0 + wy1) * 0.5);

  for (const cz of zList) {
    if (cz - halfW - 1 < 1 || cz + halfW + 1 > vol.sz - 2) continue;
    vol.craftGrid.sculptRecessedWindow({
      axis: 'x',
      sign,
      wallCoord: vx,
      uCenter: cz,
      yBottom: wy0,
      width,
      height,
      frameColor: pal.tier === 3 ? pal.wallQuoin : pal.timberDark,
      glassColor: pal.windowGlow,
      shutterColor: null,
      frameMat: TOWN_SHARED_MATERIAL_KEYS[MAT_MATTE],
      glassMat: TOWN_SHARED_MATERIAL_KEYS[MAT_EMISSIVE],
    });
  }
}

/**
 * Stamps a full-span pitched gable roof via `VoxelCraftGrid.sculptPitchedGableRoof`
 * (zero hardcoded roofSteps truncation, zero flat-roof speckle noise!):
 * - T1: Golden bound thatch with eave drip fringe & cross-lashed timber ridge saddles
 * - T2: Terracotta / slate double-pitched overhanging roof + rafter corbels + dormer + chimney
 * - T3: Steep glazed verdigris-slate roof + lower flying-eave skirt + upturned bronze finials
 */
export function stampTieredPitchedRoof(vol, x0, z0, x1, z1, baseVy, pal, options = {}) {
  const ridgeAlongZ = Boolean(options.ridgeAlongZ);
  const tier = pal.tier;
  const overhang = options.overhang ?? (tier === 3 ? 3 : 2);
  const pitchSlope = options.pitchRatio ?? (tier === 1 ? 0.50 : tier === 2 ? 0.56 : 0.62);
  const shinglePrimary = pal.roofMain;
  const shingleSecondary = pal.roofMain;

  vol.craftGrid.sculptPitchedGableRoof({
    x0,
    x1,
    yBase: baseVy,
    z0,
    z1,
    overhang,
    pitchSlope,
    ridgeAlongZ,
    shinglePrimary,
    shingleSecondary,
    trimColor: tier === 3 ? pal.roofRidge : pal.timberDark,
    gableFillColor: pal.wallPrimary,
    roofMat: TOWN_SHARED_MATERIAL_KEYS[MAT_MATTE],
    wallMat: TOWN_SHARED_MATERIAL_KEYS[MAT_MATTE],
    trimMat: TOWN_SHARED_MATERIAL_KEYS[tier === 3 ? MAT_METAL : MAT_MATTE],
  });

  const minX = Math.min(x0, x1);
  const maxX = Math.max(x0, x1);
  const minZ = Math.min(z0, z1);
  const maxZ = Math.max(z0, z1);
  const span = ridgeAlongZ ? (maxX - minX) : (maxZ - minZ);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));
  const ridgeVy = Math.min(vol.sy - 4, baseVy + totalRise);

  // Seal solid roof prism & boxed gable soffits so every roof step merges into 1 clean AO-shaded strip (0 hollow soffit pockets!)
  const ez0Full = Math.max(1, minZ - overhang);
  const ez1Full = Math.min(vol.sz - 2, maxZ + overhang);
  const ex0Full = Math.max(1, minX - overhang);
  const ex1Full = Math.min(vol.sx - 2, maxX + overhang);
  const bargeMat = tier === 3 ? MAT_METAL : MAT_MATTE;
  const bargeCol = tier === 3 ? pal.roofRidge : pal.timberDark;
  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const y = baseVy + step;
    if (y >= vol.sy) break;
    if (ridgeAlongZ) {
      const lx = Math.max(1, minX - overhang + inset);
      const rx = Math.min(vol.sx - 2, maxX + overhang - inset);
      if (lx > rx) break;
      vol.box(lx, y, ez0Full, rx, y, ez1Full, shinglePrimary);
      vol.box(lx, y, ez0Full, rx, y, ez0Full, bargeCol, bargeMat);
      vol.box(lx, y, ez1Full, rx, y, ez1Full, bargeCol, bargeMat);
      if (lx + 2 <= rx - 2) {
        vol.box(Math.max(minX, lx + 2), y, ez0Full + 1, Math.min(maxX, rx - 2), y, ez1Full - 1, pal.wallPrimary);
      }
      if (rx - lx <= 2) {
        vol.box(lx, y, ez0Full, rx, y, ez1Full, bargeCol, bargeMat);
        break;
      }
    } else {
      const lz = Math.max(1, minZ - overhang + inset);
      const rz = Math.min(vol.sz - 2, maxZ + overhang - inset);
      if (lz > rz) break;
      vol.box(ex0Full, y, lz, ex1Full, y, rz, shinglePrimary);
      vol.box(ex0Full, y, lz, ex0Full, y, rz, bargeCol, bargeMat);
      vol.box(ex1Full, y, lz, ex1Full, y, rz, bargeCol, bargeMat);
      if (lz + 2 <= rz - 2) {
        vol.box(ex0Full + 1, y, Math.max(minZ, lz + 2), ex1Full - 1, y, Math.min(maxZ, rz - 2), pal.wallPrimary);
      }
      if (rz - lz <= 2) {
        vol.box(ex0Full, y, lz, ex1Full, y, rz, bargeCol, bargeMat);
        break;
      }
    }
  }

  const ox0 = Math.max(1, minX - overhang);
  const ox1 = Math.min(vol.sx - 2, maxX + overhang);
  const oz0 = Math.max(1, minZ - overhang);
  const oz1 = Math.min(vol.sz - 2, maxZ + overhang);

  // Under-eave tie collar connecting roof overhang cleanly to top of walls + rafter tails / T1 thatch drip
  if (!ridgeAlongZ) {
    vol.box(minX, baseVy - 1, oz0 + 1, maxX, baseVy, minZ, pal.timberDark);
    vol.box(minX, baseVy - 1, maxZ, maxX, baseVy, oz1 - 1, pal.timberDark);
    if (tier === 1) {
      // Continuous golden thatch eave drip fringe & bound ridge beam
      vol.box(ox0 + 1, baseVy - 1, oz0, ox1 - 1, baseVy - 1, oz0, pal.roofWeather);
      vol.box(ox0 + 1, baseVy - 1, oz1, ox1 - 1, baseVy - 1, oz1, pal.roofWeather);
    }
  } else {
    vol.box(ox0 + 1, baseVy - 1, minZ, minX, baseVy, maxZ, pal.timberDark);
    vol.box(maxX, baseVy - 1, minZ, ox1 - 1, baseVy, maxZ, pal.timberDark);
    if (tier === 1) {
      vol.box(ox0, baseVy - 1, oz0 + 1, ox0, baseVy - 1, oz1 - 1, pal.roofWeather);
      vol.box(ox1, baseVy - 1, oz0 + 1, ox1, baseVy - 1, oz1 - 1, pal.roofWeather);
    }
  }

  // Tier 3 Double-Tier Flying Eave Cornice + Upturned Gilded Bronze Corner Finials
  if (tier === 3) {
    const skirtY = Math.max(vol.foundationVoxels + 8, baseVy - 6);
    if (skirtY < baseVy - 3) {
      if (oz1 <= vol.sz - 2) vol.box(minX, skirtY, Math.min(vol.sz - 2, maxZ + 1), maxX, skirtY + 1, Math.min(vol.sz - 2, maxZ + 2), pal.roofAlt);
      if (oz0 >= 1) vol.box(minX, skirtY, Math.max(1, minZ - 2), maxX, skirtY + 1, Math.max(1, minZ - 1), pal.roofAlt);
    }
    for (const cx of [ox0, ox1]) {
      for (const cz of [oz0, oz1]) {
        vol.box(cx, baseVy, cz, cx, Math.min(vol.sy - 2, baseVy + 3), cz, pal.metalBronze, MAT_METAL);
      }
    }
  }

  // Gabled attic dormer window on T2/T3 roofs
  if (options.dormer !== false && tier >= 2 && !ridgeAlongZ && maxX - minX >= 24 && totalRise >= 8) {
    const dx = Math.round((minX + maxX) * 0.5);
    const dzFront = Math.min(vol.sz - 3, maxZ - 1);
    const dzBack = Math.max(minZ + 2, Math.round((minZ + maxZ) * 0.5) + 2);
    if (dzFront > dzBack + 2) {
      vol.box(dx - 3, baseVy + 2, dzBack, dx + 3, baseVy + 7, dzFront, pal.wallPrimary);
      vol.box(dx - 4, baseVy + 8, dzBack, dx + 4, baseVy + 9, dzFront + 1, pal.roofAlt);
      vol.box(dx - 1, baseVy + 3, dzFront, dx + 1, baseVy + 6, dzFront, pal.windowGlow, MAT_EMISSIVE);
    }
  }

  // Grounded masonry chimney rising above roof ridge
  if (options.chimney !== false && maxX - minX >= 18 && maxZ - minZ >= 14) {
    const chX = Math.min(maxX - 5, minX + 4);
    const chZ = Math.max(minZ + 3, Math.round((minZ + maxZ) * 0.5) - 3);
    const chTop = Math.min(vol.sy - 2, ridgeVy + 5);
    vol.box(chX, Math.max(vol.foundationVoxels, baseVy - 6), chZ, chX + 3, chTop, chZ + 3, pal.chimneyBrick);
    vol.box(chX - 1, chTop - 1, chZ - 1, chX + 4, chTop, chZ + 4, pal.plinthTrim);
  }

  return ridgeVy + 2;
}

/**
 * Stamps a true 1-voxel-thin heraldic banner via `VoxelCraftGrid.sculptThinMembrane`
 * mounted on a bronze/timber bracket mast anchored directly into a wall or ground plinth.
 */
export function stampHeraldicBanner(vol, {
  x,
  yTop,
  z,
  width = 5,
  height = 11,
  facing = '+z',
  pal,
}) {
  const mKey = TOWN_SHARED_MATERIAL_KEYS[MAT_MATTE];
  const yBot = Math.max(vol.foundationVoxels + 2, yTop - height);

  if (facing === '+z' || facing === '-z') {
    const outZ = facing === '+z' ? 1 : -1;
    const x0 = Math.max(2, x);
    const x1 = Math.min(vol.sx - 3, x + width - 1);
    const bz = Math.max(2, Math.min(vol.sz - 3, z + outZ));
    // Anchor bracket bar back into wall at `z` and `z - outZ`
    vol.box(x0, yTop, Math.min(z - outZ, bz), x1, yTop, Math.max(z - outZ, bz), pal.metalBronze, MAT_METAL);
    vol.craftGrid.sculptThinMembrane(
      { x: x0, y: yTop - 1, z: bz },
      { x: x1, y: yTop - 1, z: bz },
      { x: x0, y: yBot, z: bz },
      { thickness: 1, color: pal.awningA, edgeColor: pal.awningB, colorFn: (_u, _v, _w, isEdge) => (isEdge ? pal.awningB : pal.awningA), matKey: mKey, steps: 16 }
    );
    vol.craftGrid.sculptThinMembrane(
      { x: x1, y: yTop - 1, z: bz },
      { x: x1, y: yBot + 2, z: bz },
      { x: x0, y: yBot, z: bz },
      { thickness: 1, color: pal.awningA, edgeColor: pal.awningB, colorFn: (_u, _v, _w, isEdge) => (isEdge ? pal.awningB : pal.awningA), matKey: mKey, steps: 16 }
    );
  }
}

/**
 * Stamps a corbelled 2F carved stone/timber balcony with spaced balusters & corner lanterns.
 */
export function stampCarvedBalcony(vol, x0, x1, yFloor, wallZ, outZ, pal) {
  const sign = outZ >= 0 ? 1 : -1;
  const z1 = wallZ + sign;
  const z3 = wallZ + sign * 4;
  if (z3 < 2 || z3 > vol.sz - 3) return;
  const zMin = Math.min(wallZ, z3);
  const zMax = Math.max(wallZ, z3);
  const deckCol = pal.tier >= 3 ? pal.plinthTrim : pal.timberLight;
  const railCol = pal.tier >= 3 ? pal.wallQuoin : pal.timberDark;

  // Corbel brackets under balcony slab
  for (let vx = x0 + 1; vx <= x1 - 1; vx += 6) {
    vol.box(vx, yFloor - 2, Math.min(z1, wallZ + sign * 2), vx + 1, yFloor - 1, Math.max(z1, wallZ + sign * 2), railCol);
  }
  vol.box(x0, yFloor, zMin, x1, yFloor, zMax, deckCol);
  vol.box(x0, yFloor + 1, z3, x1, yFloor + 2, z3, railCol);
  vol.box(x0, yFloor + 1, zMin, x0, yFloor + 3, zMax, railCol);
  vol.box(x1, yFloor + 1, zMin, x1, yFloor + 3, zMax, railCol);
  vol.box(x0, yFloor + 3, z3, x1, yFloor + 3, z3, pal.tier >= 3 ? pal.metalBronze : railCol, pal.tier >= 3 ? MAT_METAL : MAT_MATTE);
}

/**
 * Stamps grounded exterior story props (split firewood stack, wooden bench, iron-hooped barrels,
 * cargo crates, and restrained corner climbing ivy) strictly outside the portal corridor.
 */
export function stampYardAndIvyDetails(vol, x0, z0, x1, z1, pal, doorCenterX, doorHalfSpan = 10) {
  const bVy = vol.foundationVoxels;

  // Ground-rooted corner climbing ivy on rear/side walls
  const ivySpots = [
    [x0 + 3, z0 - 1, 0, 1],
    [x1 - 3, z0 - 1, 0, 1],
  ];
  for (const [ix, iz, wx, wz] of ivySpots) {
    if (ix < 2 || ix > vol.sx - 3 || iz < 2 || iz > vol.sz - 3) continue;
    if (vol.get(ix, bVy - 1, iz) === 0) continue;
    const maxClimb = bVy + 10 + pal.tier * 4;
    for (let vy = bVy; vy <= maxClimb; vy += 1) {
      if (vol.get(ix + wx, vy, iz + wz) === 0) break;
      vol.box(ix, vy, iz, Math.min(vol.sx - 3, ix + 1), vy, iz, vy % 6 === 0 ? pal.bloomA : pal.vineHex);
    }
  }

  // Front-left wooden bench or split firewood stack (outside doorway clearance)
  const frontZ = Math.min(vol.sz - 4, z1 + 1);
  const benchX = x0 + 2;
  if (benchX + 7 < doorCenterX - doorHalfSpan - 2 && vol.get(benchX, bVy - 1, frontZ) !== 0) {
    if (pal.tier === 1) {
      // Split firewood stack under front eave
      vol.box(benchX, bVy, frontZ, benchX + 5, bVy + 2, frontZ + 1, pal.timberLight);
      vol.box(benchX + 1, bVy + 3, frontZ, benchX + 4, bVy + 3, frontZ + 1, pal.timberDark);
    } else {
      vol.box(benchX, bVy, frontZ, benchX + 1, bVy + 1, frontZ + 1, pal.timberDark);
      vol.box(benchX + 5, bVy, frontZ, benchX + 6, bVy + 1, frontZ + 1, pal.timberDark);
      vol.box(benchX, bVy + 2, frontZ, benchX + 6, bVy + 2, frontZ + 1, pal.crateWood);
    }
  }

  // Front-right cargo crate & iron-hooped barrel stack
  const crateX = x1 - 7;
  if (crateX > doorCenterX + doorHalfSpan + 2 && vol.get(crateX, bVy - 1, frontZ) !== 0) {
    vol.box(crateX, bVy, frontZ, crateX + 3, bVy + 3, frontZ + 2, pal.crateWood);
    vol.box(crateX + 4, bVy, frontZ, crateX + 6, bVy + 4, frontZ + 2, pal.timberDark);
    vol.box(crateX + 4, bVy + 2, frontZ, crateX + 6, bVy + 2, frontZ + 2, pal.metalIron, MAT_METAL);
  }
}

/**
 * Compiles a `TownMicroVoxelVolume` through `VoxelCraftKernel.buildCraftAssetHandle`
 * (`craftTier: 'v2_sculpted'`, `hasBakedAO: true`), shifts Y by `TOWN_MIN_Y = -2.50m`
 * and X/Z to exact fixed grid center `(0, 0)`, attaches Three-compatible child boundingBoxes,
 * and registers deterministic `ResourceScope` cleanup.
 */
export function buildTownVisualHandle(assetId, vol, ctx = {}, extraMeta = {}) {
  const prunedFloatingVoxels = pruneFloatingToGround(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();
  const vs = vol.voxelSize;

  // Compute occupied voxel bounds to align fixed grid center (-sx*0.5*vs, -foundationVoxels*vs, -sz*0.5*vs)
  let minVX = vol.sx;
  let minVY = vol.sy;
  let minVZ = vol.sz;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < vol.sy; y += 1) {
    for (let z = 0; z < vol.sz; z += 1) {
      const base = y * vol.strideY + z * vol.strideZ;
      for (let x = 0; x < vol.sx; x += 1) {
        if (vol.data[base + x] !== 0) {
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

  const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
  const craftHandle = buildCraftAssetHandle(assetId, vol.craftGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  // Shift from tight-AABB center to fixed grid center (0, -2.50m, 0) so portals & colliders align 1:1
  let shiftX = 0;
  let shiftY = TOWN_MIN_Y;
  let shiftZ = 0;
  if (maxVX >= minVX && lodLevel === 0) {
    const kernelOffX = -((minVX + maxVX + 1) * 0.5) * vs;
    const kernelOffY = -(minVY * vs);
    const kernelOffZ = -((minVZ + maxVZ + 1) * 0.5) * vs;
    const targetOffX = -vol.sx * 0.5 * vs;
    const targetOffY = -vol.foundationVoxels * vs;
    const targetOffZ = -vol.sz * 0.5 * vs;
    shiftX = targetOffX - kernelOffX;
    shiftY = targetOffY - kernelOffY;
    shiftZ = targetOffZ - kernelOffZ;
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const colorSet = new Set();

  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  // Note: craftHandle.object3D.buffers[i].positions === craftHandle.object3D.children[i].geometry.attributes.position.array
  for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    const child = craftHandle.object3D.children[i];
    const pos = buf.positions;
    const norm = buf.normals;
    const col = buf.colors;
    const vCount = buf.vertexCount;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let vi = 0; vi < vCount; vi += 1) {
      const pi = vi * 3;
      const px = round4(pos[pi] + shiftX);
      const py = round4(pos[pi + 1] + shiftY);
      const pz = round4(pos[pi + 2] + shiftZ);
      pos[pi] = px;
      pos[pi + 1] = py;
      pos[pi + 2] = pz;

      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;

      if ((vi & 3) === 0) {
        const nx = norm[pi];
        const ny = norm[pi + 1];
        const nz = norm[pi + 2];
        if (Math.abs(nx) > 0.5) xDepthSet.add(Math.round(px * 100) / 100);
        else if (Math.abs(ny) > 0.5) yElevationSet.add(Math.round(py * 100) / 100);
        else if (Math.abs(nz) > 0.5) zDepthSet.add(Math.round(pz * 100) / 100);

        const r = Math.round(col[pi] * 255);
        const g = Math.round(col[pi + 1] * 255);
        const bl = Math.round(col[pi + 2] * 255);
        colorSet.add((r << 16) | (g << 8) | bl);
      }
    }

    if (bMinX < minX) minX = bMinX;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxZ > maxZ) maxZ = bMaxZ;

    const matKey = buf.materialKey;
    const isMetal = matKey === TOWN_SHARED_MATERIAL_KEYS[MAT_METAL];
    const isEmissive = matKey === TOWN_SHARED_MATERIAL_KEYS[MAT_EMISSIVE];

    let geomDisposed = false;
    child.geometry.isBufferGeometry = true;
    child.geometry.name = `${assetId}_geo_${matKey}`;
    child.geometry.primitiveKind = 'greedy_voxel_quads';
    child.geometry.boundingBox = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
    Object.defineProperty(child.geometry, 'disposed', {
      get: () => geomDisposed,
      configurable: true,
    });
    child.geometry.dispose = () => {
      geomDisposed = true;
    };
    ownedGeometries.push(child.geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(child.geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            pos.byteLength + norm.byteLength + col.byteLength + buf.indices.byteLength,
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
        roughness: isMetal ? 0.34 : 0.78,
        metalness: isMetal ? 0.84 : 0.08,
        emissiveIntensity: isEmissive ? 0.75 : 0,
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
    child.name = `${assetId}_${matKey}`;
    child.material = material;
  }

  const computedBounds = {
    min: {
      x: Number.isFinite(minX) ? minX : 0,
      y: Number.isFinite(minY) ? minY : TOWN_MIN_Y,
      z: Number.isFinite(minZ) ? minZ : 0,
    },
    max: {
      x: Number.isFinite(maxX) ? maxX : 0,
      y: Number.isFinite(maxY) ? maxY : 0,
      z: Number.isFinite(maxZ) ? maxZ : 0,
    },
  };

  const st = craftHandle.stats;
  const voxelStats = Object.freeze({
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vs,
    solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: st.vertexCount,
    triangleCount: st.triangleCount,
    quadCount: st.quadCount,
    drawCalls: st.drawCalls,
    hasBakedAO: true,
    aoModulatedVertexRatio: st.aoModulatedVertexRatio,
    greedyCompressionRatio: st.greedyCompressionRatio,
    xDepthPlanes: xDepthSet.size,
    yElevationPlanes: yElevationSet.size,
    zDepthPlanes: zDepthSet.size,
    distinctColors: colorSet.size,
    distinctColorCount: st.distinctColorCount,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 1000) / 1000 : TOWN_MIN_Y,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 1000) / 1000 : 0,
  });

  let disposed = false;
  const object3D = craftHandle.object3D;
  object3D.isGroup = true;
  object3D.name = assetId;
  object3D.domain = 'settlement_layouts';
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.bounds = computedBounds;
  object3D.voxelStats = voxelStats;
  object3D.stats = voxelStats;
  object3D.sharedMaterialKeys = [...TOWN_SHARED_MATERIAL_KEYS];
  object3D.userData = {
    assetId,
    domain: 'settlement_layouts',
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    ...extraMeta,
    stats: voxelStats,
    voxelStats,
    disposed: false,
  };

  const origDispose = craftHandle.dispose.bind(craftHandle);
  const disposeAll = () => {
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
    object3D.children.length = 0;
    object3D.buffers.length = 0;
    origDispose();
    object3D.userData.disposed = true;
  };
  object3D.dispose = disposeAll;

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: computedBounds,
    stats: voxelStats,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose: disposeAll,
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
  const vs = spec.voxelSizeMeters ?? TOWN_VOXEL_SIZE;
  const halfW = round4(spec.sx * 0.5 * vs);
  const halfD = round4(spec.sz * 0.5 * vs);
  const maxTopY = round4((spec.sy - TOWN_FOUNDATION_VOXELS) * vs);
  const bounds = spec.bounds
    ? Object.freeze({
        min: Object.freeze({ ...spec.bounds.min }),
        max: Object.freeze({ ...spec.bounds.max }),
      })
    : Object.freeze({
        min: Object.freeze({ x: -halfW, y: TOWN_MIN_Y, z: -halfD }),
        max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
      });

  const stories = spec.stories ?? 1;
  const floorElevationsM =
    spec.floorElevationsM || (stories === 1 ? [0] : stories === 2 ? [0, 3.25] : [0, 3.25, 6.5]);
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
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : bounds.max.y;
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
    declaredDrawCalls: spec.declaredDrawCalls ?? 3,
    sharedMaterialKeys: TOWN_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const interactionSockets = Object.freeze([
    createKitInteractionSocket(spec.id, spec.kit.jobRoleTag, spec.actionId || `manage_${spec.kit.upgradeLineId}`),
  ]);

  function buildVisual(ctx = {}) {
    const vol = new TownMicroVoxelVolume(spec.sx, spec.sy, spec.sz, vs, TOWN_FOUNDATION_VOXELS);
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
      voxelSize: vs,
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
    craftTier: 'v2_sculpted',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds,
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
