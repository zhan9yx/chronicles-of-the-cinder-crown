/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/ruinVoxelEngine.js
 * Micro-voxel weathering, climbing-ivy, moss-gradient, 10-layer ruined masonry relief,
 * folk shrine offering engine, 6-neighbor BFS zero-floating verifier, 2-bucket Greedy Quad Mesher,
 * and C10 descriptor factory for `pack_c10_ancient_ruins_and_shrines`.
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../registry/PolymorphicBaseClasses.js` and `../../../../contracts/validators.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 * - Zero top-level Three.js instantiation.
 */

import {
  ArchitecturalMassingAndDecayBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const RUIN_BUILDING_VOXEL_SIZE = 0.25;
export const RUIN_BUILDING_FOUNDATION_VOXELS = 10; // -2.50m <= -2.25m anti-floating skirt
export const RUIN_BUILDING_MIN_Y = -RUIN_BUILDING_FOUNDATION_VOXELS * RUIN_BUILDING_VOXEL_SIZE;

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

export class RuinVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.16, foundationVoxels = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    this.foundationVoxels = foundationVoxels | 0;
    const total = this.sx * this.sy * this.sz;
    this.colors = new Uint32Array(total);
    this.materials = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vx + this.sx * (vz + this.sz * vy);
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.colors[this.idx(vx, vy, vz)];
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const i = this.idx(vx, vy, vz);
    if (!hexColor) {
      this.colors[i] = 0;
      this.materials[i] = 0;
      return;
    }
    this.colors[i] = hexColor >>> 0;
    this.materials[i] = matBucket & 1;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (c === 0) {
            this.colors[idx] = 0;
            this.materials[idx] = 0;
          } else if (c !== null && c !== undefined) {
            this.colors[idx] = c >>> 0;
            this.materials[idx] = matBucket & 1;
          }
          idx += 1;
        }
      }
    }
  }
}

/* ============================================================================
 * Ancient Ruin Weathering, Ivy, Moss-Gradient, 10-Layer Relief & Shrine Helpers
 * ========================================================================== */

/**
 * Stamps a rich mossy flagstone, cracked stone, wildflower, and turf base at vy = 0..1
 * for grounded wonders and roadside shrines (`bounds.min.y === 0`).
 */
export function stampWildernessRuinGround(vol, cx, cz, rx, rz, pal = RUIN_PALETTE, seed = 77) {
  const groundPalette = [
    pal.stoneMid,
    pal.stoneDark,
    pal.stonePale,
    pal.crackShadow,
    pal.mossDeep,
    pal.mossMid,
    pal.mossLime,
    pal.ivyLeaf,
    pal.lichenGold,
    pal.sandstoneWarm,
    pal.timberAged,
    pal.stoneBasalt,
  ];

  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const dist = Math.abs(dx) / Math.max(1, rx) + Math.abs(dz) / Math.max(1, rz);
      if (dist > 1.34) continue;
      const vx = cx + dx;
      const vz = cz + dz;
      const h = hashRuin3(vx, 0, vz, seed);
      vol.set(vx, 0, vz, groundPalette[h % groundPalette.length]);

      // Scattered wildflower & moss tufts on outer rim at vy = 1
      if (dist > 0.78 && dist <= 1.2 && (h % 5 === 0)) {
        const fMod = (h >>> 4) % 4;
        const fCol =
          fMod === 0 ? pal.flowerGold : fMod === 1 ? pal.flowerViolet : fMod === 2 ? pal.flowerWhite : pal.mossLime;
        vol.set(vx, 1, vz, fCol);
      }
    }
  }
}

/**
 * Stamps a -2.50m (10-voxel) stepped anti-floating weathered masonry skirt for `category === 'building'` ruins.
 */
export function stampRuinBuildingSkirt(vol, x0, z0, x1, z1, pal = RUIN_PALETTE) {
  const fTop = vol.foundationVoxels - 1;
  const ox0 = Math.max(1, x0 - 3);
  const oz0 = Math.max(1, z0 - 3);
  const ox1 = Math.min(vol.sx - 2, x1 + 3);
  const oz1 = Math.min(vol.sz - 2, z1 + 3);

  vol.box(ox0, 0, oz0, ox1, 3, oz1, (vx, vy, vz) =>
    ((hashRuin3(vx >> 1, vy, vz >> 1) & 1) === 0 ? pal.stoneBasalt : pal.stoneDark)
  );

  const mx0 = Math.max(1, x0 - 2);
  const mz0 = Math.max(1, z0 - 2);
  const mx1 = Math.min(vol.sx - 2, x1 + 2);
  const mz1 = Math.min(vol.sz - 2, z1 + 2);

  vol.box(mx0, 4, mz0, mx1, fTop - 1, mz1, (vx, vy, vz) => {
    const h = hashRuin3(vx, vy, vz) % 6;
    if (vy >= fTop - 2 && h <= 1) return h === 0 ? pal.mossDeep : pal.mossMid;
    return (h & 1) === 0 ? pal.stoneDark : pal.stoneMid;
  });

  vol.box(mx0, fTop, mz0, mx1, fTop, mz1, (vx, _y, vz) => {
    const h = hashRuin3(vx, fTop, vz) % 8;
    if (h === 0) return pal.mossMid;
    if (h === 1) return pal.mossLime;
    if (h === 2) return pal.crackShadow;
    if (h === 3) return pal.lichenGold;
    return ((vx + vz) & 1) === 0 ? pal.stoneMid : pal.stonePale;
  });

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
 * Stamps a 10-layer 4-side relief ruined masonry hall shell with weathered irregular crest notches,
 * fracture cracks, corner quoins, pilasters, climbing ivy vines, and recessed mullion windows.
 */
export function stampRuinedMasonryShell(vol, x0, y0, z0, x1, y1, z1, pal = RUIN_PALETTE, options = {}) {
  const wallThick = options.wallThick ?? 2;
  const jaggedTop = options.jaggedTop !== false;

  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    if (jaggedTop && vy === y1) {
      const drop = hashRuin3(vx >> 1, 99, vz >> 1) % 3;
      if (drop === 0) return 0;
    }
    const h = hashRuin3(vx, vy, vz);
    if (vy <= y0 + 2 && (h % 4 <= 1)) return (h & 1) === 0 ? pal.mossDeep : pal.mossMid;
    if (h % 11 === 0) return pal.crackShadow;
    if (h % 9 === 0) return pal.lichenGold;
    if (h % 7 === 0) return pal.ivyLeaf;
    const mod = h % 3;
    return mod === 0 ? pal.stonePale : mod === 1 ? pal.stoneMid : pal.sandstoneWarm;
  });

  if (x1 - x0 > wallThick * 2 + 1 && z1 - z0 > wallThick * 2 + 1) {
    vol.box(x0 + wallThick, y0, z0 + wallThick, x1 - wallThick, y1, z1 - wallThick, 0);
  }

  // Projecting water-table plinth & corner quoins on all 4 sides
  if (z0 - 1 >= 1) vol.box(x0, y0, z0 - 1, x1, y0 + 1, z0 - 1, pal.stoneDark);
  if (z1 + 1 <= vol.sz - 2) vol.box(x0, y0, z1 + 1, x1, y0 + 1, z1 + 1, pal.stoneDark);
  if (x0 - 1 >= 1) vol.box(x0 - 1, y0, z0, x0 - 1, y0 + 1, z1, pal.stoneDark);
  if (x1 + 1 <= vol.sx - 2) vol.box(x1 + 1, y0, z0, x1 + 1, y0 + 1, z1, pal.stoneDark);

  for (let vy = y0; vy <= y1 - 2; vy += 2) {
    if (z0 - 1 >= 1) {
      vol.set(x0, vy, z0 - 1, pal.stonePale);
      vol.set(x1, vy, z0 - 1, pal.stonePale);
    }
    if (z1 + 1 <= vol.sz - 2) {
      vol.set(x0, vy, z1 + 1, pal.stonePale);
      vol.set(x1, vy, z1 + 1, pal.stonePale);
    }
    if (x0 - 1 >= 1) {
      vol.set(x0 - 1, vy, z0, pal.stonePale);
      vol.set(x0 - 1, vy, z1, pal.stonePale);
    }
    if (x1 + 1 <= vol.sx - 2) {
      vol.set(x1 + 1, vy, z0, pal.stonePale);
      vol.set(x1 + 1, vy, z1, pal.stonePale);
    }
  }

  // Projecting pilasters every 4 voxels + climbing ivy tendrils & cornice brackets on all 4 sides
  for (let vx = x0 + 4; vx <= x1 - 4; vx += 4) {
    const hMax = y1 - 2;
    if (z0 - 1 >= 1) {
      vol.box(vx, y0, z0 - 1, vx, hMax, z0 - 1, pal.sandstoneWarm);
      vol.box(vx + 1, y0, z0 - 1, vx + 1, y0 + ((vx % 3) + 3), z0 - 1, pal.ivyLeaf);
    }
    if (z1 + 1 <= vol.sz - 2) {
      vol.box(vx, y0, z1 + 1, vx, hMax, z1 + 1, pal.sandstoneWarm);
      vol.box(vx - 1, y0, z1 + 1, vx - 1, y0 + ((vx % 4) + 3), z1 + 1, pal.mossMid);
    }
  }
  for (let vz = z0 + 4; vz <= z1 - 4; vz += 4) {
    const hMax = y1 - 2;
    if (x0 - 1 >= 1) {
      vol.box(x0 - 1, y0, vz, x0 - 1, hMax, vz, pal.sandstoneWarm);
      vol.box(x0 - 1, y0, vz + 1, x0 - 1, y0 + ((vz % 4) + 3), vz + 1, pal.ivyLeaf);
    }
    if (x1 + 1 <= vol.sx - 2) {
      vol.box(x1 + 1, y0, vz, x1 + 1, hMax, vz, pal.sandstoneWarm);
      vol.box(x1 + 1, y0, vz - 1, x1 + 1, y0 + ((vz % 3) + 3), vz - 1, pal.mossMid);
    }
  }

  // Recessed arched ruin lancet windows on all 4 walls
  const wy0 = y0 + 4;
  const wy1 = Math.min(y1 - 3, y0 + 9);
  if (wy1 > wy0 + 1) {
    const midX = (x0 + x1) >> 1;
    const midZ = (z0 + z1) >> 1;
    for (const wx of [x0 + 6, x1 - 6]) {
      if (wx > x0 + 3 && wx < x1 - 3 && Math.abs(wx - midX) >= 5) {
        vol.box(wx - 1, wy0, z0, wx + 1, wy1, z0 + wallThick - 1, 0);
        if (z0 - 1 >= 1) vol.box(wx - 2, wy0 - 1, z0 - 1, wx + 2, wy0 - 1, z0 - 1, pal.stoneDark);
        vol.box(wx - 1, wy0, z1 - wallThick + 1, wx + 1, wy1, z1, 0);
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
 * Carves a >= 2.0m wide (`halfSpan = 4` => 8 voxels * 0.25m = 2.00m >= 1.80m),
 * >= 3.0m tall (`clearH = 12` => 3.00m) arched stone doorway with vine-draped lintel & guide lanterns.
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
 * Stamps a weathered fluted stone pillar of arbitrary height with mossy base and cracked shaft.
 */
export function stampBrokenFlutedPillar(vol, cx, cz, y0, y1, pal = RUIN_PALETTE) {
  vol.box(cx - 1, y0, cz - 1, cx + 1, y0 + 1, cz + 1, pal.stoneDark);
  for (let vy = y0 + 2; vy <= y1; vy += 1) {
    const h = hashRuin3(cx, vy, cz);
    const col = vy <= y0 + 3 ? pal.mossMid : (h % 5 === 0 ? pal.crackShadow : ((vy & 1) === 0 ? pal.stonePale : pal.stoneMid));
    vol.box(cx, vy, cz, cx, vy, cz, col);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (vy === y1 && (dx + dz > 0) && (h & 1) === 0) continue; // fractured top
      vol.set(cx + dx, vy, cz + dz, vy === y0 + 2 ? pal.mossLime : col);
    }
  }
}

/**
 * Stamps colorful folk shrine offerings (red apples, golden citrus, ivory bowl, crimson silk & lit candle).
 */
export function stampShrineOfferings(vol, cx, vy, cz, pal = RUIN_PALETTE) {
  vol.set(cx, vy, cz, pal.shellIvory);
  vol.set(cx, vy + 1, cz, pal.candleGlow, MAT_EMISSIVE);
  if (cx - 1 >= 0) vol.set(cx - 1, vy, cz, pal.fruitAppleRed);
  if (cx + 1 < vol.sx) vol.set(cx + 1, vy, cz, pal.fruitCitrus);
  if (cz + 1 < vol.sz) vol.set(cx, vy, cz + 1, pal.ribbonCrimson);
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & 2-Bucket Greedy Quad Mesher
 * ========================================================================== */

export function pruneAndVerifyRuinFloatingVoxels(vol) {
  const { sx, sy, sz, colors, materials } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) {
      colors[i] = 0;
      materials[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

const FACE_DIRS = [
  { axis: 0, uAxis: 2, vAxis: 1, step: 1, nx: 1, ny: 0, nz: 0, flip: false },
  { axis: 0, uAxis: 2, vAxis: 1, step: -1, nx: -1, ny: 0, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: 1, nx: 0, ny: 1, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: -1, nx: 0, ny: -1, nz: 0, flip: false },
  { axis: 2, uAxis: 0, vAxis: 1, step: 1, nx: 0, ny: 0, nz: 1, flip: true },
  { axis: 2, uAxis: 0, vAxis: 1, step: -1, nx: 0, ny: 0, nz: -1, flip: false },
];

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
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);

  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originX = -vol.sx * 0.5 * vs;
  const originY = -vol.foundationVoxels * vs;
  const originZ = -vol.sz * 0.5 * vs;

  let solidVoxels = 0;
  for (let i = 0; i < vol.colors.length; i += 1) {
    if (vol.colors[i] !== 0) solidVoxels += 1;
  }

  const buckets = Array.from({ length: 2 }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
    vertCount: 0,
  }));

  const xDepthSet = new Set();
  const yElevationSet = new Set();
  const zDepthSet = new Set();
  const colorSet = new Set();

  let minY = Infinity;
  let maxY = -Infinity;

  for (const dir of FACE_DIRS) {
    const { axis, uAxis, vAxis, step, nx, ny, nz, flip } = dir;
    const axisLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const maskColor = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let d = 0; d < axisLen; d += 1) {
      let hasFaces = false;
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[axis] = d;
          coord[uAxis] = u;
          coord[vAxis] = v;

          const col = vol.get(coord[0], coord[1], coord[2]);
          const mIdx = u + uLen * v;
          if (col === 0) {
            maskColor[mIdx] = 0;
            continue;
          }

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[axis] = d + step;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) {
            maskColor[mIdx] = 0;
          } else {
            maskColor[mIdx] = col;
            maskMat[mIdx] = vol.materials[vol.idx(coord[0], coord[1], coord[2])] & 1;
            hasFaces = true;
          }
        }
      }

      if (!hasFaces) continue;
      const planeCoord = step > 0 ? d + 1 : d;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = u + uLen * v;
          const col = maskColor[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const mat = maskMat[mIdx];

          let w = 1;
          while (u + w < uLen) {
            const nextIdx = u + w + uLen * v;
            if (maskColor[nextIdx] !== col || maskMat[nextIdx] !== mat) break;
            w += 1;
          }

          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              const checkIdx = u + k + uLen * (v + h);
              if (maskColor[checkIdx] !== col || maskMat[checkIdx] !== mat) break outerH;
            }
            h += 1;
          }

          for (let dh = 0; dh < h; dh += 1) {
            const rowBase = u + uLen * (v + dh);
            for (let dw = 0; dw < w; dw += 1) {
              maskColor[rowBase + dw] = 0;
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[axis] = planeCoord; p0[uAxis] = u; p0[vAxis] = v;
          p1[axis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[axis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[axis] = planeCoord; p3[uAxis] = u; p3[vAxis] = v + h;

          const corners = flip ? [p0, p3, p2, p1] : [p0, p1, p2, p3];
          const b = buckets[mat];
          const baseV = b.vertCount;

          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const bl = (col & 0xff) / 255;
          colorSet.add(col);

          if (axis === 0) xDepthSet.add(Math.round((originX + planeCoord * vs) * 100) / 100);
          else if (axis === 1) yElevationSet.add(Math.round((originY + planeCoord * vs) * 100) / 100);
          else zDepthSet.add(Math.round((originZ + planeCoord * vs) * 100) / 100);

          for (let ci = 0; ci < 4; ci += 1) {
            const wx = originX + corners[ci][0] * vs;
            const wy = originY + corners[ci][1] * vs;
            const wz = originZ + corners[ci][2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            b.positions.push(wx, wy, wz);
            b.normals.push(nx, ny, nz);
            b.colors.push(r, g, bl);
          }

          b.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          b.vertCount += 4;
          b.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
    for (let p = 0; p < posArray.length; p += 3) {
      const x = posArray[p];
      const y = posArray[p + 1];
      const z = posArray[p + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
    }

    let geomDisposed = false;
    const matKey = RUIN_MATERIAL_KEYS[m];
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
      retainedHandles.push(scope.retain(geometry, () => geometry.dispose(), `geom:${assetId}:${m}`));
    }

    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: m === MAT_EMISSIVE ? 0.35 : 0.88,
        metalness: 0.06,
        emissiveIntensity: m === MAT_EMISSIVE ? 1.35 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(material, () => material.dispose(), `mat:${assetId}:${m}`));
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
    boundsMaxY: Number.isFinite(maxY) ? (Math.round(maxY * 1000) / 1000) || 0 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'biomes',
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
    sharedMaterialKeys: [...RUIN_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'biomes',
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
  const vs = isBuilding ? RUIN_BUILDING_VOXEL_SIZE : (spec.voxelSize ?? 0.14);
  const fVoxels = isBuilding ? RUIN_BUILDING_FOUNDATION_VOXELS : 0;
  const halfW = Math.round(spec.sx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 1000) / 1000;
  const minY = isBuilding ? RUIN_BUILDING_MIN_Y : 0;
  const maxTopY = Math.round((spec.sy - fVoxels) * vs * 1000) / 1000;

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

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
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
    const vol = new RuinVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels);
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
