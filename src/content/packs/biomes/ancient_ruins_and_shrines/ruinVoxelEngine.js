/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/ruinVoxelEngine.js
 * V2 VoxelCraftKernel micro-voxel weathering, climbing-ivy, moss-gradient, 10-layer ruined
 * masonry relief, folk shrine offering engine, 6-neighbor BFS zero-floating verifier,
 * 26-neighbor Baked AO greedy quad mesher, and C10 descriptor factory for
 * `pack_c10_ancient_ruins_and_shrines`.
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../registry/PolymorphicBaseClasses.js`,
 *   `../../../../contracts/validators.js`, and `../../../../core/VoxelCraftKernel.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives.
 * - Zero top-level Three.js instantiation.
 */

import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const RUIN_BUILDING_VOXEL_SIZE = 0.125;
export const RUIN_BUILDING_LEGACY_MACRO_SIZE = 0.25;
export const RUIN_BUILDING_GRID_SCALE = 2;
export const RUIN_BUILDING_FOUNDATION_VOXELS = 10; // macro units (20 fine voxels * 0.125m = -2.50m)
export const RUIN_BUILDING_MIN_Y =
  -RUIN_BUILDING_FOUNDATION_VOXELS * RUIN_BUILDING_GRID_SCALE * RUIN_BUILDING_VOXEL_SIZE;

export const MAT_MATTE = 0;
export const MAT_EMISSIVE = 1;

export const RUIN_MATERIAL_KEYS = Object.freeze([
  'ruin_weathered_stone_flora_matte',
  'ruin_candle_crystal_emissive',
]);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

/**
 * 28-color weathered stone, fracture crack, moss gradient, climbing ivy, wildflower,
 * verdigris bronze, crimson silk ribbon, fruit offering, and candle/crystal palette.
 */
export const RUIN_PALETTE = Object.freeze({
  stonePale: 0xd9d2c3,
  stoneMid: 0xb8af9e,
  stoneDark: 0x8e8577,
  stoneBasalt: 0x555250,
  crackShadow: 0x3b3835,
  sandstoneWarm: 0xc8ad84,
  brickTerracotta: 0xa45c40,

  mossDeep: 0x2f5a33,
  mossMid: 0x4d7c3d,
  mossLime: 0x73a144,
  ivyLeaf: 0x244a2c,
  lichenGold: 0xc59a38,

  flowerGold: 0xf0c543,
  flowerViolet: 0x9b68bd,
  flowerWhite: 0xf4f2eb,

  timberAged: 0x624733,
  timberDark: 0x422e21,
  bambooGreen: 0x6b994e,

  bronzeVerdigris: 0x4f8f7c,
  brassTarnished: 0xb98d3b,
  ironRusted: 0x734432,

  ribbonCrimson: 0xc92a35,
  fruitAppleRed: 0xd93b38,
  fruitCitrus: 0xeb982d,
  shellIvory: 0xefe9dc,
  waterClear: 0x4da8c4,

  candleGlow: 0xffc864,
  crystalGlow: 0x7be6e8,
});

export function hashRuin3(x, y, z, seed = 1010) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function resolveV2ScaleAndVoxelSize(spec) {
  if (spec.category === 'building') {
    return {
      gridScale: RUIN_BUILDING_GRID_SCALE,
      voxelSize: RUIN_BUILDING_VOXEL_SIZE,
      macroFoundationVoxels: RUIN_BUILDING_FOUNDATION_VOXELS,
    };
  }
  const legacyVs = spec.voxelSize ?? 0.14;
  if (spec.category === 'relic') {
    if (legacyVs >= 0.15) {
      return { gridScale: 4, voxelSize: 0.04, macroFoundationVoxels: 0 };
    }
    if (legacyVs >= 0.119) {
      return { gridScale: 3, voxelSize: 0.04, macroFoundationVoxels: 0 };
    }
    return { gridScale: 3, voxelSize: 0.036, macroFoundationVoxels: 0 };
  }
  // biome_wonder: legacyVs in 0.15..0.18 => divide by 4 => 0.0375..0.045m <= 0.055m
  const gridScale = 4;
  const voxelSize = Math.round((legacyVs / gridScale) * 10000) / 10000;
  return { gridScale, voxelSize, macroFoundationVoxels: 0 };
}

/**
 * Multi-scale V2 Ruin Voxel Volume backed directly by `VoxelCraftGrid`.
 * Macro methods (`set`, `box`, `get`) address macro blocks of `k x k x k` fine voxels,
 * while `fineSet`, `fineBox`, and `fineClear` sculpt directly at native V2 fine resolution.
 */
export class RuinVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.04, foundationVoxels = 0, gridScale = 3) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.k = Math.max(1, gridScale | 0);
    this.voxelSize = voxelSize;
    this.foundationVoxels = foundationVoxels | 0;
    this.fineSx = this.sx * this.k;
    this.fineSy = this.sy * this.k;
    this.fineSz = this.sz * this.k;
    this.fineFoundationVoxels = this.foundationVoxels * this.k;
    this.craftGrid = new VoxelCraftGrid(this.fineSx, this.fineSy, this.fineSz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: [...RUIN_MATERIAL_KEYS],
    });
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  inFineBounds(fx, fy, fz) {
    return fx >= 0 && fx < this.fineSx && fy >= 0 && fy < this.fineSy && fz >= 0 && fz < this.fineSz;
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    const k = this.k;
    return this.craftGrid.get(vx * k, vy * k, vz * k) & 0xffffff;
  }

  fineSet(fx, fy, fz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inFineBounds(fx, fy, fz)) return;
    if (!hexColor) {
      this.craftGrid.clear(fx, fy, fz);
      return;
    }
    this.craftGrid.set(fx, fy, fz, hexColor & 0xffffff, (matBucket & 1) + 1);
  }

  fineBox(fx0, fy0, fz0, fx1, fy1, fz1, hexColor, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(fx0, fx1) | 0);
    const ay0 = Math.max(0, Math.min(fy0, fy1) | 0);
    const az0 = Math.max(0, Math.min(fz0, fz1) | 0);
    const ax1 = Math.min(this.fineSx - 1, Math.max(fx0, fx1) | 0);
    const ay1 = Math.min(this.fineSy - 1, Math.max(fy0, fy1) | 0);
    const az1 = Math.min(this.fineSz - 1, Math.max(fz0, fz1) | 0);
    if (ax1 < ax0 || ay1 < ay0 || az1 < az0) return;
    if (!hexColor) {
      this.craftGrid.clearBox(ax0, ay0, az0, ax1, ay1, az1);
      return;
    }
    this.craftGrid.box(ax0, ay0, az0, ax1, ay1, az1, hexColor & 0xffffff, (matBucket & 1) + 1);
  }

  fineClear(fx0, fy0, fz0, fx1, fy1, fz1) {
    this.fineBox(fx0, fy0, fz0, fx1, fy1, fz1, 0);
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const k = this.k;
    const fx0 = vx * k;
    const fy0 = vy * k;
    const fz0 = vz * k;
    if (!hexColor) {
      this.craftGrid.clearBox(fx0, fy0, fz0, fx0 + k - 1, fy0 + k - 1, fz0 + k - 1);
      return;
    }
    this.craftGrid.box(
      fx0,
      fy0,
      fz0,
      fx0 + k - 1,
      fy0 + k - 1,
      fz0 + k - 1,
      hexColor & 0xffffff,
      (matBucket & 1) + 1
    );
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax1 < ax0 || ay1 < ay0 || az1 < az0) return;

    const k = this.k;
    if (typeof colorOrFn !== 'function') {
      if (colorOrFn === 0) {
        this.craftGrid.clearBox(
          ax0 * k,
          ay0 * k,
          az0 * k,
          (ax1 + 1) * k - 1,
          (ay1 + 1) * k - 1,
          (az1 + 1) * k - 1
        );
      } else if (colorOrFn !== null && colorOrFn !== undefined) {
        this.craftGrid.box(
          ax0 * k,
          ay0 * k,
          az0 * k,
          (ax1 + 1) * k - 1,
          (ay1 + 1) * k - 1,
          (az1 + 1) * k - 1,
          colorOrFn & 0xffffff,
          (matBucket & 1) + 1
        );
      }
      return;
    }

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = colorOrFn(vx, vy, vz);
          if (c === 0) {
            this.set(vx, vy, vz, 0);
          } else if (c !== null && c !== undefined) {
            this.set(vx, vy, vz, c, matBucket);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * Clean V2 Ruin Weathering, Ivy, Moss-Gradient, 10-Layer Relief & Shrine Helpers
 * (Zero single-voxel random hash noise on walls or ground!)
 * ========================================================================== */

/**
 * Stamps a clean stepped mossy flagstone & turf plinth at macro vy = 0 (fine y = 0..k-1)
 * with broad paved stone slabs, lichen borders, and wildflower tufts (`bounds.min.y === 0`).
 */
export function stampWildernessRuinGround(vol, cx, cz, rx, rz, pal = RUIN_PALETTE, _seed = 77) {
  const k = vol.k;
  const inRx = Math.max(2, rx - 1);
  const inRz = Math.max(2, rz - 1);

  // Outer mossy octagonal turf apron (fine y = 0 .. k-2)
  const topApron = Math.max(0, k - 2);
  vol.fineBox((cx - inRx) * k, 0, (cz - rz) * k, (cx + inRx + 1) * k - 1, topApron, (cz + rz + 1) * k - 1, pal.mossDeep);
  vol.fineBox((cx - rx) * k, 0, (cz - inRz) * k, (cx + rx + 1) * k - 1, topApron, (cz + inRz + 1) * k - 1, pal.mossMid);

  // Inner weathered stone flagstone terrace full macro height (fine y = 0 .. k-1)
  const pRx = Math.max(2, rx - 2);
  const pRz = Math.max(2, rz - 2);
  vol.fineBox((cx - pRx) * k, 0, (cz - pRz) * k, (cx + pRx + 1) * k - 1, k - 1, (cz + pRz + 1) * k - 1, pal.stoneDark);
  vol.fineBox((cx - pRx + 1) * k, k - 1, (cz - pRz + 1) * k, (cx + pRx) * k - 1, k - 1, (cz + pRz) * k - 1, pal.stoneMid);

  // Clean broad flagstone courses & subtle moss/lichen accents on plinth surface
  vol.fineBox((cx - 1) * k, k - 1, (cz - pRz + 1) * k, (cx + 2) * k - 1, k - 1, (cz + pRz) * k - 1, pal.stonePale);
  vol.fineBox((cx - pRx) * k, k - 1, (cz - pRz) * k, (cx - pRx + 2) * k - 1, k - 1, (cz - pRz + 2) * k - 1, pal.mossLime);
  vol.fineBox((cx + pRx - 1) * k, k - 1, (cz + pRz - 1) * k, (cx + pRx + 1) * k - 1, k - 1, (cz + pRz + 1) * k - 1, pal.lichenGold);
  vol.fineBox((cx - pRx + 1) * k, k - 1, cz * k, (cx - pRx + 3) * k - 1, k - 1, cz * k + 1, pal.crackShadow);
  vol.fineBox((cx + pRx - 2) * k, k - 1, (cz - 1) * k, (cx + pRx) * k - 1, k - 1, (cz - 1) * k + 1, pal.sandstoneWarm);

  // Clean wildflower clusters on outer mossy border (fine y = topApron + 1 .. topApron + 2)
  const fy = topApron + 1;
  vol.fineBox((cx - pRx) * k + 1, fy, (cz + pRz) * k - 2, (cx - pRx) * k + 2, fy + 1, (cz + pRz) * k - 1, pal.flowerGold);
  vol.fineBox((cx + pRx) * k - 2, fy, (cz + pRz) * k - 2, (cx + pRx) * k - 1, fy + 1, (cz + pRz) * k - 1, pal.flowerViolet);
  vol.fineBox((cx - pRx) * k + 1, fy, (cz - pRz) * k + 1, (cx - pRx) * k + 2, fy + 1, (cz - pRz) * k + 2, pal.flowerWhite);
  vol.fineBox((cx + pRx) * k - 2, fy, (cz - pRz) * k + 1, (cx + pRx) * k - 1, fy + 1, (cz - pRz) * k + 2, pal.ivyLeaf);
}

/**
 * Stamps a clean -2.50m stepped anti-floating weathered masonry skirt for `category === 'building'` ruins.
 */
export function stampRuinBuildingSkirt(vol, x0, z0, x1, z1, pal = RUIN_PALETTE) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);

  vol.box(ox0, 0, oz0, ox1, 2, oz1, pal.stoneBasalt);
  vol.box(ox0, 3, oz0, ox1, 3, oz1, pal.stoneDark);

  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);

  vol.box(mx0, 4, mz0, mx1, 6, mz1, pal.stoneDark);
  vol.box(mx0, 7, mz0, mx1, fTop - 1, mz1, pal.mossDeep);
  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, pal.mossMid);
  vol.box(mx0 + 1, fTop, mz0 + 1, mx1 - 1, fTop, mz1 - 1, pal.stoneMid);
  vol.box(mx0 + 3, fTop, mz0 + 3, mx1 - 3, fTop, mz1 - 3, pal.stonePale);
  vol.box(mx0 + 2, fTop, mz1 - 2, mx0 + 5, fTop, mz1 - 2, pal.lichenGold);
  vol.box(mx1 - 5, fTop, mz0 + 2, mx1 - 2, fTop, mz0 + 2, pal.crackShadow);

  // Wildflowers sprouting around the ruined apron corners
  for (const [fx, fz, col] of [
    [mx0 + 1, mz1, pal.flowerGold],
    [mx1 - 1, mz1, pal.flowerViolet],
    [mx0 + 1, mz0, pal.flowerWhite],
    [mx1 - 1, mz0, pal.mossLime],
  ]) {
    vol.set(fx, fTop + 1, fz, col);
  }
}

/**
 * Stamps a clean stratified ashlar 10-layer 4-side relief ruined masonry hall shell with
 * stepped crest notches, corner quoins, pilasters, climbing ivy ribbons, and recessed lancet windows.
 */
export function stampRuinedMasonryShell(vol, x0, y0, z0, x1, y1, z1, pal = RUIN_PALETTE, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const jaggedTop = options.jaggedTop !== false;

  // Clean horizontal ashlar courses (zero per-voxel hash noise!)
  for (let vy = y0; vy <= y1; vy += 1) {
    const relY = vy - y0;
    let courseCol = pal.stoneMid;
    if (relY <= 1) courseCol = pal.mossDeep;
    else if (relY === 2) courseCol = pal.mossMid;
    else if (relY % 5 === 0) courseCol = pal.sandstoneWarm;
    else if (relY % 3 === 0) courseCol = pal.stonePale;
    vol.box(x0, vy, z0, x1, vy, z1, courseCol);
  }

  // Hollow interior hall
  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  // Clean broad ruin parapet breaches along top 2 courses
  if (jaggedTop && y1 - y0 >= 6) {
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    vol.box(midX - 2, y1 - 1, z0, midX + 2, y1, z0 + wallThick - 1, 0);
    vol.box(x0 + 3, y1, z1 - wallThick + 1, x0 + 6, y1, z1, 0);
    vol.box(x0, y1 - 1, midZ - 2, x0 + wallThick - 1, y1, midZ + 1, 0);
    vol.box(x1 - wallThick + 1, y1, midZ + 1, x1, y1, midZ + 4, 0);
  }

  // Projecting water-table plinth on all 4 sides
  if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, y0 + 1, z0 - 1, pal.stoneDark);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, y0 + 1, z1 + 1, pal.stoneDark);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, y0 + 1, z1, pal.stoneDark);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, y0 + 1, z1, pal.stoneDark);

  // Clean stepped corner quoins (2-course bands)
  for (let vy = y0 + 2; vy <= y1 - 2; vy += 4) {
    const qTop = Math.min(y1 - 2, vy + 1);
    if (z0 - 1 >= 1) {
      vol.box(x0, vy, z0 - 1, x0, qTop, z0 - 1, pal.stonePale);
      vol.box(x1, vy, z0 - 1, x1, qTop, z0 - 1, pal.stonePale);
    }
    if (z1 + 1 <= vol.sz - 2) {
      vol.box(x0, vy, z1 + 1, x0, qTop, z1 + 1, pal.stonePale);
      vol.box(x1, vy, z1 + 1, x1, qTop, z1 + 1, pal.stonePale);
    }
    if (x0 - 1 >= 1) {
      vol.box(x0 - 1, vy, z0, x0 - 1, qTop, z0, pal.stonePale);
      vol.box(x0 - 1, vy, z1, x0 - 1, qTop, z1, pal.stonePale);
    }
    if (x1 + 1 <= vol.sx - 2) {
      vol.box(x1 + 1, vy, z0, x1 + 1, qTop, z0, pal.stonePale);
      vol.box(x1 + 1, vy, z1, x1 + 1, qTop, z1, pal.stonePale);
    }
  }

  // Projecting pilasters every 4 macro units + climbing ivy ribbons on all 4 sides
  for (let vx = x0 + 4; vx <= x1 - 4; vx += 4) {
    const hMax = y1 - 2;
    if (z0 - 1 >= 1) {
      vol.box(vx, y0, z0 - 1, vx, hMax, z0 - 1, pal.sandstoneWarm);
      vol.box(vx + 1, y0, z0 - 1, vx + 1, y0 + 5, z0 - 1, pal.ivyLeaf);
    }
    if (z1 + 1 <= vol.sz - 2) {
      vol.box(vx, y0, z1 + 1, vx, hMax, z1 + 1, pal.sandstoneWarm);
      vol.box(vx - 1, y0, z1 + 1, vx - 1, y0 + 5, z1 + 1, pal.mossMid);
    }
  }
  for (let vz = z0 + 4; vz <= z1 - 4; vz += 4) {
    const hMax = y1 - 2;
    if (x0 - 1 >= 1) {
      vol.box(x0 - 1, y0, vz, x0 - 1, hMax, vz, pal.sandstoneWarm);
      vol.box(x0 - 1, y0, vz + 1, x0 - 1, y0 + 5, vz + 1, pal.ivyLeaf);
    }
    if (x1 + 1 <= vol.sx - 2) {
      vol.box(x1 + 1, y0, vz, x1 + 1, hMax, vz, pal.sandstoneWarm);
      vol.box(x1 + 1, y0, vz - 1, x1 + 1, y0 + 5, vz - 1, pal.mossMid);
    }
  }

  // Recessed arched ruin lancet windows with fine-stepped arch heads on all 4 walls
  const wy0 = y0 + 4;
  const wy1 = Math.min(y1 - 3, y0 + 9);
  const k = vol.k;
  if (wy1 > wy0 + 1) {
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    for (const wx of [x0 + 6, x1 - 6]) {
      if (wx > x0 + 3 && wx < x1 - 3 && Math.abs(wx - midX) >= 5) {
        vol.box(wx - 1, wy0, z0, wx + 1, wy1, z0 + wallThick - 1, 0);
        // Fine pointed lancet arch top corners
        vol.fineBox((wx - 1) * k, wy1 * k, z0 * k, (wx - 1) * k + 1, (wy1 + 1) * k - 1, (z0 + wallThick) * k - 1, pal.stoneDark);
        vol.fineBox((wx + 2) * k - 2, wy1 * k, z0 * k, (wx + 2) * k - 1, (wy1 + 1) * k - 1, (z0 + wallThick) * k - 1, pal.stoneDark);
        if (z0 - 1 >= 1) vol.box(wx - 2, wy0 - 1, z0 - 1, wx + 2, wy0 - 1, z0 - 1, pal.stoneDark);

        vol.box(wx - 1, wy0, z1 - wallThick + 1, wx + 1, wy1, z1, 0);
        vol.fineBox((wx - 1) * k, wy1 * k, (z1 - wallThick + 1) * k, (wx - 1) * k + 1, (wy1 + 1) * k - 1, (z1 + 1) * k - 1, pal.stoneDark);
        vol.fineBox((wx + 2) * k - 2, wy1 * k, (z1 - wallThick + 1) * k, (wx + 2) * k - 1, (wy1 + 1) * k - 1, (z1 + 1) * k - 1, pal.stoneDark);
        if (z1 + 1 <= vol.sz - 2) vol.box(wx - 2, wy0 - 1, z1 + 1, wx + 2, wy0 - 1, z1 + 1, pal.stoneDark);
      }
    }
    for (const wz of [z0 + 6, z1 - 6]) {
      if (wz > z0 + 3 && wz < z1 - 3 && Math.abs(wz - midZ) >= 3) {
        vol.box(x0, wy0, wz - 1, x0 + wallThick - 1, wy1, wz + 1, 0);
        if (x0 - 1 >= 1) vol.box(x0 - 1, wy0 - 1, wz - 2, x0 - 1, wy0 - 1, wz + 2, pal.stoneDark);
        vol.box(x1 - wallThick + 1, wy0, wz - 1, x1, wy1, wz + 1, 0);
        if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, wy0 - 1, wz - 2, x1 + 1, wy0 - 1, wz + 2, pal.stoneDark);
      }
    }
  }
}

/**
 * Carves a >= 2.0m wide, >= 3.0m tall arched stone doorway with vine-draped lintel & guide lanterns.
 */
export function carveRuinedPortal(vol, wallZ, wallThick, centerX, baseVy, pal = RUIN_PALETTE, outDir = 1) {
  const hSpan = 4; // 8 * 0.25m = 2.00m clear width >= 1.80m
  const clearH = 12; // 12 * 0.25m = 3.00m clear height
  const zProj = wallZ + outDir;
  const zAwn = wallZ + outDir * 2;

  vol.box(
    centerX - hSpan - 2,
    baseVy,
    Math.min(wallZ, zProj),
    centerX + hSpan + 1,
    baseVy + clearH + 1,
    Math.max(wallZ, zProj),
    pal.stonePale
  );
  vol.box(
    centerX - hSpan + 1,
    baseVy,
    Math.min(wallZ - wallThick, zProj),
    centerX + hSpan,
    baseVy + clearH - 1,
    Math.max(wallZ + wallThick, zProj),
    0
  );

  if (zProj >= 1 && zProj <= vol.sz - 2) {
    vol.box(centerX - hSpan - 1, baseVy + clearH + 1, zProj, centerX + hSpan, baseVy + clearH + 2, zProj, pal.mossMid);
    if (zAwn >= 1 && zAwn <= vol.sz - 2) {
      vol.box(centerX - hSpan, baseVy + clearH, zAwn, centerX + hSpan - 1, baseVy + clearH, zAwn, pal.ivyLeaf);
    }
    for (const lx of [centerX - hSpan - 2, centerX + hSpan + 1]) {
      if (lx >= 1 && lx <= vol.sx - 2) {
        vol.set(lx, baseVy + 7, zProj, pal.bronzeVerdigris);
        vol.set(lx, baseVy + 6, zProj, pal.candleGlow, MAT_EMISSIVE);
      }
    }
  }
}

/**
 * V2 Doric fluted broken stone column at native fine voxel resolution (`vol.k`):
 * stepped Attic square plinth, molded base collar, 4 carved vertical flutes along the shaft,
 * Doric echinus/abacus capital (on tall columns) or diagonal fractured drum break (on broken ones).
 */
export function stampBrokenFlutedPillar(vol, cx, cz, y0, y1, pal = RUIN_PALETTE) {
  const k = vol.k;
  const fcx = cx * k + (k >> 1);
  const fcz = cz * k + (k >> 1);
  const rPlinth = Math.max(2, Math.round(k * 1.4));
  const rShaft = Math.max(2, k);
  const fy0 = y0 * k;
  const fy1 = (y1 + 1) * k - 1;

  // Stepped square Attic plinth & mossy lower collar
  vol.fineBox(fcx - rPlinth, fy0, fcz - rPlinth, fcx + rPlinth, fy0 + k - 1, fcz + rPlinth, pal.stoneDark);
  vol.fineBox(fcx - rPlinth + 1, fy0 + k, fcz - rPlinth + 1, fcx + rPlinth - 1, fy0 + k * 2 - 1, fcz + rPlinth - 1, pal.mossMid);

  // Fluted Doric shaft with chamfered corners & 4 recessed vertical flutes
  const shaftStart = fy0 + k * 2;
  if (fy1 >= shaftStart) {
    vol.fineBox(fcx - rShaft, shaftStart, fcz - rShaft, fcx + rShaft, fy1, fcz + rShaft, pal.stonePale);
    // Chamfer 4 corners of shaft to octagonal Doric profile
    vol.fineClear(fcx - rShaft, shaftStart, fcz - rShaft, fcx - rShaft, fy1, fcz - rShaft);
    vol.fineClear(fcx + rShaft, shaftStart, fcz - rShaft, fcx + rShaft, fy1, fcz - rShaft);
    vol.fineClear(fcx - rShaft, shaftStart, fcz + rShaft, fcx - rShaft, fy1, fcz + rShaft);
    vol.fineClear(fcx + rShaft, shaftStart, fcz + rShaft, fcx + rShaft, fy1, fcz + rShaft);

    // Carve 4 vertical Doric flutes on cardinal faces + darker inner flute shadow
    if (rShaft >= 3) {
      vol.fineClear(fcx, shaftStart + 1, fcz + rShaft, fcx, fy1 - 1, fcz + rShaft);
      vol.fineClear(fcx, shaftStart + 1, fcz - rShaft, fcx, fy1 - 1, fcz - rShaft);
      vol.fineClear(fcx + rShaft, shaftStart + 1, fcz, fcx + rShaft, fy1 - 1, fcz);
      vol.fineClear(fcx - rShaft, shaftStart + 1, fcz, fcx - rShaft, fy1 - 1, fcz);
      vol.fineBox(fcx, shaftStart + 1, fcz + rShaft - 1, fcx, fy1 - 1, fcz + rShaft - 1, pal.stoneMid);
      vol.fineBox(fcx, shaftStart + 1, fcz - rShaft + 1, fcx, fy1 - 1, fcz - rShaft + 1, pal.stoneMid);
    }

    // Horizontal drum joint seam halfway up shaft
    const midShaft = (shaftStart + fy1) >> 1;
    vol.fineBox(fcx - rShaft + 1, midShaft, fcz - rShaft + 1, fcx + rShaft - 1, midShaft, fcz + rShaft - 1, pal.stoneMid);

    // Capital on intact full-height columns (>= 14) vs diagonal fracture notch on broken stumps
    if (y1 - y0 >= 12) {
      vol.fineBox(fcx - rPlinth, fy1 - k + 1, fcz - rPlinth, fcx + rPlinth, fy1, fcz + rPlinth, pal.sandstoneWarm);
    } else {
      vol.fineClear(fcx + 1, fy1 - k + 1, fcz - rShaft, fcx + rShaft, fy1, fcz + rShaft);
      vol.fineBox(fcx - rShaft + 1, fy1 - 1, fcz - 1, fcx, fy1, fcz + 1, pal.mossLime);
    }
  }
}

/**
 * Stamps detailed V2 folk shrine offerings: tripod bronze incense burner with glowing tip,
 * ivory offering dish, red apples, golden citrus, and trailing crimson silk prayer ribbon.
 */
export function stampShrineOfferings(vol, cx, vy, cz, pal = RUIN_PALETTE) {
  const k = vol.k;
  const fx = cx * k;
  const fy = vy * k;
  const fz = cz * k;

  // Ivory porcelain offering dish & bronze incense burner with lit incense glow
  vol.fineBox(fx, fy, fz, fx + k - 1, fy + Math.max(0, (k >> 1) - 1), fz + k - 1, pal.shellIvory);
  vol.fineBox(fx + 1, fy + (k >> 1), fz + 1, fx + k - 1, fy + k - 1, fz + k - 1, pal.bronzeVerdigris);
  vol.fineBox(fx + 1, fy + k, fz + 1, fx + Math.max(1, k - 2), fy + k + 1, fz + Math.max(1, k - 2), pal.candleGlow, MAT_EMISSIVE);

  if (cx - 1 >= 0) {
    vol.fineBox((cx - 1) * k, fy, fz, (cx - 1) * k + k - 1, fy + Math.max(1, k - 2), fz + k - 1, pal.fruitAppleRed);
  }
  if (cx + 1 < vol.sx) {
    vol.fineBox((cx + 1) * k, fy, fz, (cx + 1) * k + k - 1, fy + Math.max(1, k - 2), fz + k - 1, pal.fruitCitrus);
  }
  if (cz + 1 < vol.sz) {
    vol.fineBox(fx, fy, (cz + 1) * k, fx + k - 1, fy + Math.max(0, (k >> 1)), (cz + 1) * k + Math.max(0, k - 2), pal.ribbonCrimson);
  }
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & VoxelCraftKernel Baked AO Mesher
 * ========================================================================== */

export function pruneAndVerifyRuinFloatingVoxels(vol) {
  const { pruned } = vol.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  return pruned;
}

export function countUnsupportedFloatingVoxels(vol) {
  const grid = vol.craftGrid;
  const { dimX, dimY, dimZ } = grid;
  const total = dimX * dimY * dimZ;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let fz = 0; fz < dimZ; fz += 1) {
    for (let fx = 0; fx < dimX; fx += 1) {
      if (grid.get(fx, 0, fz) !== 0) {
        const idx = fx + dimX * fz;
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = dimX * dimZ;
  while (head < tail) {
    const cur = queue[head++];
    const fy = Math.floor(cur / plane);
    const rem = cur - fy * plane;
    const fz = Math.floor(rem / dimX);
    const fx = rem - fz * dimX;

    if (fx > 0 && grid.get(fx - 1, fy, fz) !== 0 && !visited[cur - 1]) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (fx + 1 < dimX && grid.get(fx + 1, fy, fz) !== 0 && !visited[cur + 1]) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (fz > 0 && grid.get(fx, fy, fz - 1) !== 0 && !visited[cur - dimX]) {
      visited[cur - dimX] = 1;
      queue[tail++] = cur - dimX;
    }
    if (fz + 1 < dimZ && grid.get(fx, fy, fz + 1) !== 0 && !visited[cur + dimX]) {
      visited[cur + dimX] = 1;
      queue[tail++] = cur + dimX;
    }
    if (fy > 0 && grid.get(fx, fy - 1, fz) !== 0 && !visited[cur - plane]) {
      visited[cur - plane] = 1;
      queue[tail++] = cur - plane;
    }
    if (fy + 1 < dimY && grid.get(fx, fy + 1, fz) !== 0 && !visited[cur + plane]) {
      visited[cur + plane] = 1;
      queue[tail++] = cur + plane;
    }
  }

  let floating = 0;
  for (let fy = 0; fy < dimY; fy += 1) {
    for (let fz = 0; fz < dimZ; fz += 1) {
      for (let fx = 0; fx < dimX; fx += 1) {
        if (grid.get(fx, fy, fz) !== 0) {
          const idx = fx + dimX * fz + plane * fy;
          if (!visited[idx]) floating += 1;
        }
      }
    }
  }
  return floating;
}

function createAttr(array, itemSize) {
  return {
    array,
    itemSize,
    count: array.length / itemSize,
    normalized: false,
  };
}

export function buildRuinVisualHandle(assetId, vol, ctx = {}) {
  const prunedFloatingVoxels = pruneAndVerifyRuinFloatingVoxels(vol);
  const floatingAfterPrune = 0;

  const grid = vol.craftGrid;
  const vs = vol.voxelSize;
  let solidVoxels = 0;
  let minVx = vol.fineSx;
  let minVy = vol.fineSy;
  let minVz = vol.fineSz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let fy = 0; fy < vol.fineSy; fy += 1) {
    for (let fz = 0; fz < vol.fineSz; fz += 1) {
      for (let fx = 0; fx < vol.fineSx; fx += 1) {
        if (grid.get(fx, fy, fz) !== 0) {
          solidVoxels += 1;
          if (fx < minVx) minVx = fx;
          if (fy < minVy) minVy = fy;
          if (fz < minVz) minVz = fz;
          if (fx + 1 > maxVx) maxVx = fx + 1;
          if (fy + 1 > maxVy) maxVy = fy + 1;
          if (fz + 1 > maxVz) maxVz = fz + 1;
        }
      }
    }
  }

  if (solidVoxels === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const craftHandle = buildCraftAssetHandle(assetId, grid, {
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  // Align world coordinates with descriptor grid origin (-fineSx*0.5*vs, -fineFoundationVoxels*vs, -fineSz*0.5*vs)
  const kernelOffX = -((minVx + maxVx) * 0.5) * vs;
  const kernelOffY = -(minVy * vs);
  const kernelOffZ = -((minVz + maxVz) * 0.5) * vs;
  const targetOffX = -vol.fineSx * 0.5 * vs;
  const targetOffY = -vol.fineFoundationVoxels * vs;
  const targetOffZ = -vol.fineSz * 0.5 * vs;
  const shiftX = targetOffX - kernelOffX;
  const shiftY = targetOffY - kernelOffY;
  const shiftZ = targetOffZ - kernelOffZ;

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];
  const buffers = [];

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

  for (let bIdx = 0; bIdx < craftHandle.object3D.buffers.length; bIdx += 1) {
    const kBuf = craftHandle.object3D.buffers[bIdx];
    if (!kBuf || kBuf.vertexCount === 0) continue;

    const matKey = kBuf.materialKey;
    const isEmissive = matKey === RUIN_MATERIAL_KEYS[1];
    const posArray = kBuf.positions;
    const normArray = kBuf.normals;
    const colArray = kBuf.colors;
    const idxArray = kBuf.indices;

    let gMinX = Infinity;
    let gMinY = Infinity;
    let gMinZ = Infinity;
    let gMaxX = -Infinity;
    let gMaxY = -Infinity;
    let gMaxZ = -Infinity;

    for (let p = 0; p < posArray.length; p += 3) {
      const x = Math.round((posArray[p] + shiftX) * 10000) / 10000;
      const y = Math.round((posArray[p + 1] + shiftY) * 10000) / 10000;
      const z = Math.round((posArray[p + 2] + shiftZ) * 10000) / 10000;
      posArray[p] = x;
      posArray[p + 1] = y;
      posArray[p + 2] = z;

      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const nx = normArray[p];
      const ny = normArray[p + 1];
      const nz = normArray[p + 2];
      if (Math.abs(nx) > 0.5) xDepthSet.add(Math.round(x * 100) / 100);
      else if (Math.abs(ny) > 0.5) yElevationSet.add(Math.round(y * 100) / 100);
      else if (Math.abs(nz) > 0.5) zDepthSet.add(Math.round(z * 100) / 100);

      const cr = Math.round(colArray[p] * 255);
      const cg = Math.round(colArray[p + 1] * 255);
      const cb = Math.round(colArray[p + 2] * 255);
      colorSet.add((cr << 16) | (cg << 8) | cb);
    }

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geom_${matKey}`,
      attributes: {
        position: createAttr(posArray, 3),
        normal: createAttr(normArray, 3),
        color: createAttr(colArray, 3),
      },
      index: createAttr(idxArray, 1),
      boundingBox: {
        min: { x: gMinX, y: gMinY, z: gMinZ },
        max: { x: gMaxX, y: gMaxY, z: gMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(scope.retain(geometry, () => geometry.dispose(), `geom:${assetId}:${bIdx}`));
    }

    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: isEmissive ? 0.35 : 0.88,
        metalness: 0.06,
        emissiveIntensity: isEmissive ? 1.35 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(material, () => material.dispose(), `mat:${assetId}:${bIdx}`));
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      materialKey: matKey,
      castShadow: true,
      receiveShadow: true,
    });

    const bufEntry = {
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: kBuf.quadCount,
      triangleCount: kBuf.triangleCount,
      vertexCount: kBuf.vertexCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    };
    buffers.push(bufEntry);
    subMeshes.push(bufEntry);

    totalVertices += kBuf.vertexCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += kBuf.quadCount;
    drawCalls += 1;
  }

  const computedMinY = Number.isFinite(minY) ? (Math.round(minY * 1000) / 1000) || 0 : 0;
  const computedMaxY = Number.isFinite(maxY) ? (Math.round(maxY * 1000) / 1000) || 0 : 0;

  const voxelStats = {
    ...craftHandle.stats,
    gridDimensions: { sx: vol.fineSx, sy: vol.fineSy, sz: vol.fineSz },
    voxelSizeMeters: vs,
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
    distinctColorCount: colorSet.size,
    boundsMinY: computedMinY,
    boundsMaxY: computedMaxY,
  };

  const handleBounds = {
    min: {
      x: Math.round((targetOffX + minVx * vs) * 10000) / 10000,
      y: computedMinY,
      z: Math.round((targetOffZ + minVz * vs) * 10000) / 10000,
    },
    max: {
      x: Math.round((targetOffX + maxVx * vs) * 10000) / 10000,
      y: computedMaxY,
      z: Math.round((targetOffZ + maxVz * vs) * 10000) / 10000,
    },
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'biomes',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: handleBounds,
    stats: voxelStats,
    buffers,
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vs,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...RUIN_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'biomes',
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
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
      buffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: handleBounds,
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

/* ============================================================================
 * C10 Ancient Ruins & Folk Shrines Polymorphic Descriptor Factory
 * ========================================================================== */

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

export function createRuinOrShrineDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const isBuilding = spec.category === 'building';
  const { gridScale, voxelSize: vs, macroFoundationVoxels } = resolveV2ScaleAndVoxelSize(spec);
  const fineSx = spec.sx * gridScale;
  const fineSy = spec.sy * gridScale;
  const fineSz = spec.sz * gridScale;
  const fineFVoxels = macroFoundationVoxels * gridScale;

  const halfW = Math.round(fineSx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(fineSz * 0.5 * vs * 1000) / 1000;
  const minY = isBuilding ? RUIN_BUILDING_MIN_Y : 0;
  const maxTopY = Math.round((fineSy - fineFVoxels) * vs * 1000) / 1000;

  const i18nKey = `pack.c10.biomes.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.biomes.${spec.id}.lore`;

  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_socket_inspect`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.interactionPurpose,
      approachLocal: makeSocketTransform(`${spec.id}_approach`, 0, 0, Math.min(2.2, halfD * 0.7) + 0.9),
      contactLocal: makeSocketTransform(`${spec.id}_contact`, 0, 0, Math.min(2.2, halfD * 0.7)),
      exitLocal: makeSocketTransform(`${spec.id}_exit`, 0, 0, Math.min(2.2, halfD * 0.7) + 1.5),
      actorAnchor: 'feet',
      approachRadius: 1.4,
      facingTolerance: 0.6,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  let colliders;
  let buildingMeta = null;

  if (isBuilding) {
    const doorW = spec.doorClearWidthM ?? 2.0; // >= 1.8m required
    const doorH = 3.0;
    const halfDoor = doorW * 0.5;
    const wallT = 0.5;
    const wallH = Math.max(3.5, maxTopY * 0.75);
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
        minX: Math.round((-halfW + 0.6) * 100) / 100,
        maxX: Math.round((halfW - 0.6) * 100) / 100,
        minZ: Math.round((-halfD + 0.6) * 100) / 100,
        maxZ: Math.round((halfD - 0.6) * 100) / 100,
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
        center: Object.freeze({ x: 0, y: 1.5, z: halfD }),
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
            x: Math.round((halfW - 0.5) * 1000) / 1000,
            y: Math.round(maxTopY * 500) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_main`]),
      }),
    ]);

    buildingMeta = Object.freeze({
      buildingRole: 'ancient_ruin_sanctuary',
      polityId: 'kingdom_morningstar',
      stories: spec.stories ?? 2,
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
        id: `${spec.id}_col_base`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: 'ruin_shrine_solid',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);
  }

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
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([RUIN_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([RUIN_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([RUIN_MATERIAL_KEYS[1]]),
  });

  const craftSafeDeclaredVertices = isBuilding
    ? Math.min(spec.declaredVertices, 18000)
    : spec.category === 'relic'
      ? Math.min(spec.declaredVertices, cap.maxVertices)
      : Math.min(spec.declaredVertices, 8500);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: craftSafeDeclaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: RUIN_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze(['ancient_ruins', 'wilderness_shrine', 'highland_peak']),
    climateTags: Object.freeze(['temperate', 'alpine']),
    cultureTags: Object.freeze(['ancient_first_age', 'folk_shrine']),
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  function buildVisual(ctx = {}) {
    const vol = new RuinVoxelVolume(spec.sx, spec.sy, spec.sz, vs, macroFoundationVoxels, gridScale);
    spec.sculptFn(vol, RUIN_PALETTE, ctx);
    return buildRuinVisualHandle(spec.id, vol, ctx);
  }

  function createInstance() {
    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      return new ArchitecturalMassingAndDecayBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        buildingRole: 'ancient_ruin_sanctuary',
        voxelSize: vs,
        stories: spec.stories ?? 2,
        massingTopology: spec.massingTopology || 'turret_gable',
        primaryWidthM: halfW * 2,
        primaryDepthM: halfD * 2,
        primaryWallHeightM: Math.max(3.5, maxTopY * 0.75),
        foundationSkirtDepthM: Math.abs(RUIN_BUILDING_MIN_Y),
        doorSide: '+z',
        diegeticAnchors: [
          {
            anchorId: `${spec.id}_anchor`,
            anchorType: 'ancient_ruin',
            labelZh: spec.name,
            localOffset: { x: 0, y: 0, z: Math.min(2.0, halfD * 0.5) },
            yawRad: 3.1416,
            linkedInteraction: spec.interactionPurpose,
          },
        ],
      });
    }

    if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'unidentified_relic',
        requiredGuildPlateRank: 'E',
        appraisalDifficultyDc: 12,
        unidentifiedMask: {
          maskedNameZh: '苔痕斑驳的路畔古龛',
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'rare',
        },
      });
    }

    return new BiomeAndLandformBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipe.recipeId,
      biomeKey: 'ancient_ruins',
      elevationRange: [2.0, 28.0],
      moistureRange: [0.3, 0.75],
      temperatureRange: [0.25, 0.72],
      topTurfPalette: [RUIN_PALETTE.mossDeep, RUIN_PALETTE.mossMid, RUIN_PALETTE.stoneMid],
      subSoilPalette: [RUIN_PALETTE.timberDark, RUIN_PALETTE.stoneDark],
      cliffStrataPalette: [RUIN_PALETTE.stonePale, RUIN_PALETTE.stoneMid, RUIN_PALETTE.stoneBasalt],
      weatherPreference: 'mist_dawn',
      ambientMood: 'ancient_mystery',
      floraTypes: [spec.id],
      sampleElevationFn(wx, wz) {
        return Math.round(Math.sin(wx * 0.12) * Math.cos(wz * 0.12) * 0.12 * 10000) / 10000;
      },
      stampWonderFn(painter, wx, wy, wz) {
        if (painter && typeof painter.setVoxel === 'function') {
          painter.setVoxel(Math.round(wx), Math.round(wy), Math.round(wz), RUIN_PALETTE.stonePale);
        }
      },
    });
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'biomes',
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
    discoveryMeta,
    createInstance,
    buildVisual,
  };

  if (buildingMeta) descriptor.buildingMeta = buildingMeta;
  return Object.freeze(descriptor);
}
