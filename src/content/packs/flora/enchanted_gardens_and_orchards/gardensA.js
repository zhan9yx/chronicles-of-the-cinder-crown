/**
 * @file src/content/packs/flora/enchanted_gardens_and_orchards/gardensA.js
 * Shared pure-data voxel sculpting primitives and the first three botanical
 * centerpiece sculptors for `pack_enchanted_gardens_and_orchards`:
 *   1. `flr_palace_cherry_blossom_courtyard_tree` (~4.40 x 4.80 x 4.40m, vs = 0.05m)
 *   2. `flr_orchard_golden_apple_trellis_tree` (~4.20 x 4.40 x 4.00m, vs = 0.05m)
 *   3. `flr_silverwoods_moonflower_trellis_arch` (~4.00 x 4.20 x 2.80m, vs = 0.04m)
 *
 * Zero Three.js imports, zero static fluids, zero fallback material defaults,
 * grounded cleanly at y = 0 with rawPruned === 0 at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

// ============================================================================
// Shared Pure-Data Sculpting Helpers (reused by gardensB.js)
// ============================================================================

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function pick(arr, t) {
  return arr[clamp(Math.floor(t * arr.length), 0, arr.length - 1)];
}

export function evalCatmullRom(pts, t) {
  const n = pts.length - 1;
  if (n <= 0) return [...pts[0]];
  const s = clamp(t * n, 0, n - 0.0001);
  const i = Math.floor(s);
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f;
  const f3 = f2 * f;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3),
    0.5 * (2 * p1[2] + (-p0[2] + p2[2]) * f + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * f2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * f3),
  ];
}

export function safeSet(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

export function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  if (g.inBounds(x, y, z)) {
    const s0 = sampleFn(x, y, z, 0);
    if (s0) g.set(x, y, z, s0.color, s0.mat);
  }
  const totalDist = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tz - z);
  let step = 0;
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    step += 1;
    if (g.inBounds(x, y, z)) {
      const s = sampleFn(x, y, z, totalDist > 0 ? step / totalDist : 1);
      if (s) g.set(x, y, z, s.color, s.mat);
    }
  }
}

export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 36;
  const taperPow = opts.taperPow ?? 0.9;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  const fluteTwist = opts.fluteTwist ?? 0.14;
  const scaleY = opts.scaleY ?? 1.0;
  const minR = opts.minR ?? 0.0;
  const minThick2 = Boolean(opts.minThick2);
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    let r = r0 + (r1 - r0) * Math.pow(t, taperPow);
    if (opts.radiusFn) r = opts.radiusFn(t, r);
    r = Math.max(minR, r);
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    if (r <= 0.65 && !minThick2) {
      const ix = Math.round(cx);
      const iy = Math.max(0, Math.round(cy));
      const iz = Math.round(cz);
      if (g.inBounds(ix, iy, iz)) {
        const s = sampleFn(ix, iy, iz, 0, 0, 0, r, t, cx, cy, cz);
        if (s) g.set(ix, iy, iz, s.color, s.mat);
      }
    } else {
      const effR = minThick2 ? Math.max(1.05, r) : r;
      const ir = Math.ceil(effR + fluteAmp + 0.5);
      const irY = Math.ceil((effR + fluteAmp * 0.4 + 0.5) * scaleY);
      for (let dy = -irY; dy <= irY; dy += 1) {
        const vy = Math.round(cy + dy);
        if (vy < 0 || vy >= g.dimY) continue;
        const ndy = dy / scaleY;
        for (let dz = -ir; dz <= ir; dz += 1) {
          const vz = Math.round(cz + dz);
          if (vz < 0 || vz >= g.dimZ) continue;
          for (let dx = -ir; dx <= ir; dx += 1) {
            const vx = Math.round(cx + dx);
            if (vx < 0 || vx >= g.dimX) continue;
            const ang = Math.atan2(dz, dx);
            const flute = fluteAmp > 0
              ? Math.cos(ang * fluteFreq + cy * fluteTwist) * fluteAmp * (1 - t * 0.35)
              : 0;
            const lim = effR + flute + 0.24;
            if (dx * dx + ndy * ndy + dz * dz <= lim * lim) {
              const s = sampleFn(vx, vy, vz, dx, dy, dz, effR, t, cx, cy, cz);
              if (s) g.set(vx, vy, vz, s.color, s.mat);
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      const cur = samples[i];
      const fillSample = (bx, by, bz) =>
        sampleFn(bx, by, bz, 0, 0, 0, r, t, cx, cy, cz);
      bridgeLine(g, prev, cur, fillSample);
      if (minThick2) {
        bridgeLine(g, [prev[0] + 1, prev[1], prev[2]], [cur[0] + 1, cur[1], cur[2]], fillSample);
        bridgeLine(g, [prev[0], prev[1] + 1, prev[2]], [cur[0], cur[1] + 1, cur[2]], fillSample);
        bridgeLine(g, [prev[0], prev[1], prev[2] + 1], [cur[0], cur[1], cur[2] + 1], fillSample);
      }
    }
  }
  return samples;
}

export function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, sampleFn) {
  const irx = Math.ceil(rx + 0.5);
  const iry = Math.ceil(ry + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const ny = dy / Math.max(0.5, ry);
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      const nz = dz / Math.max(0.5, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const nx = dx / Math.max(0.5, rx);
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 > 1.02) continue;
        const s = sampleFn(vx, vy, vz, nx, ny, nz, d2);
        if (s) g.set(vx, vy, vz, s.color, s.mat);
      }
    }
  }
}

export function stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, palette, opts = {}) {
  const seed = opts.seed ?? 31;
  const lobes = opts.lobes ?? 5;
  const phase = opts.phase ?? seed * 0.73;
  const flatBottom = opts.flatBottom ?? 0.6;
  const skirtR = opts.skirtR ?? 0.0;
  const blockQ = opts.blockQ ?? 3;
  const mat = opts.mat ?? 'foliage';
  const crownBias = opts.crownBias ?? 0;
  const edgeFrill = opts.edgeFrill ?? 0.18;
  const irx = Math.ceil(rx * (1 + edgeFrill) + 1);
  const iry = Math.ceil(ry * 1.32 + 1);
  const irz = Math.ceil(rz * (1 + edgeFrill) + 1);

  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const nyRaw = dy / Math.max(1, ry);
    const ny = nyRaw < 0 ? nyRaw / flatBottom : nyRaw;
    if (Math.abs(ny) > 1.18) continue;

    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      const nz = dz / Math.max(1, rz);

      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const nx = dx / Math.max(1, rx);
        const horiz2 = nx * nx + nz * nz;
        const ang = Math.atan2(nz, nx);
        const lobeMod =
          1.0 +
          Math.sin(ang * lobes + phase) * 0.13 +
          Math.cos(ang * (lobes + 2) - phase * 1.3) * 0.08 +
          Math.sin(dy * 0.44 + ang * 3 + seed) * 0.04;
        const rNorm = Math.sqrt(horiz2) / lobeMod;
        const archLift = rNorm * rNorm * 0.15;
        const shapedNy = ny + archLift;
        const d2 = rNorm * rNorm + shapedNy * shapedNy;
        if (d2 > 1.0) continue;

        const patch = hash3(
          Math.floor(vx / blockQ),
          Math.floor(vy / Math.max(2, blockQ)),
          Math.floor(vz / blockQ),
          seed + 13
        );
        const sunDot = nx * 0.22 + nz * 0.16;
        const shade = clamp(
          0.42 + nyRaw * 0.36 + sunDot * 0.18 + (1 - rNorm) * 0.06 + (patch - 0.5) * 0.22 + crownBias,
          0,
          0.999
        );
        const col = opts.colorOverride
          ? opts.colorOverride(vx, vy, vz, nyRaw, rNorm, patch, shade)
          : pick(palette, shade);
        if (col != null) {
          const outMat = opts.matOverride ? opts.matOverride(vx, vy, vz, nyRaw, rNorm, patch, shade) : mat;
          g.set(vx, vy, vz, col, outMat);
        }
      }
    }
  }

  // Scalloped 2-vox-wide draping edge skirt anchored strictly upward into pad
  if (skirtR > 0) {
    const baseY = Math.round(cy - ry * flatBottom * 0.45);
    const maxDrop = Math.max(2, Math.round(skirtR * 12));
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 2 || vz >= g.dimZ - 2) continue;
      const nz = dz / Math.max(1, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 2 || vx >= g.dimX - 2) continue;
        const nx = dx / Math.max(1, rx);
        const rEst = Math.hypot(nx, nz);
        if (rEst < 0.68 || rEst > 1.08) continue;
        const ang = Math.atan2(nz, nx);
        const wave = Math.sin(ang * 7 + seed) * 0.5 + Math.cos(ang * 5 - seed * 0.7) * 0.5;
        if (wave < 0.28) continue;
        let underY = -1;
        for (let sy = Math.max(2, baseY - 2); sy <= Math.min(g.dimY - 2, Math.round(cy + 1)); sy += 1) {
          if (g.isSolid(vx, sy, vz) && g.isSolid(vx + 1, sy, vz)) {
            underY = sy;
            break;
          }
        }
        if (underY <= 3) continue;
        const drop = Math.max(1, Math.round(wave * maxDrop));
        for (let k = 1; k <= drop; k += 1) {
          const sy = underY - k;
          if (sy < 3) break;
          const tone = clamp(0.18 + (1 - k / (maxDrop + 1)) * 0.24 + crownBias, 0, 0.99);
          g.set(vx, sy, vz, pick(palette, tone), mat);
          g.set(vx + 1, sy, vz, pick(palette, clamp(tone - 0.04, 0, 0.99)), mat);
        }
      }
    }
  }
}

/**
 * Stamps a strictly 2x2-anchored hanging vine/blossom curtain aligned to even LOD1
 * blocks so `downsample(2)` never severs or drops hanging segments.
 */
export function drawHangingCurtain(g, ax, ay, az, len, palette, opts = {}) {
  const seed = opts.seed ?? 7;
  const mat = opts.mat ?? 'foliage';
  const tipPalette = opts.tipPalette ?? null;
  const tipMat = opts.tipMat ?? mat;
  // Snap base to even coordinate so 2x2 stays inside a single LOD1 2x2x2 column
  const bx = Math.round(ax / 2) * 2;
  const bz = Math.round(az / 2) * 2;
  const startY = Math.round(ay);

  // Anchor deeply upward 4 voxels into parent pad/arch
  for (let up = 0; up <= 4; up += 1) {
    const uy = startY + up;
    if (uy >= g.dimY) break;
    const c = pick(palette, clamp(0.28 + hash2(bx, uy, seed) * 0.25, 0, 0.99));
    safeSet(g, bx, uy, bz, c, mat);
    safeSet(g, bx + 1, uy, bz, c, mat);
    safeSet(g, bx, uy, bz + 1, c, mat);
    safeSet(g, bx + 1, uy, bz + 1, c, mat);
  }

  for (let i = 0; i < len; i += 1) {
    const f = i / Math.max(1, len - 1);
    const vy = startY - i;
    if (vy < 3) break;
    const bandQ = Math.floor(i / 2);
    const h = hash2(bx + bandQ, bz + seed, 53);
    const tone = clamp(0.28 + (1 - f) * 0.36 + (h - 0.5) * 0.22 + (opts.lightBias ?? 0), 0, 0.999);
    const useTip = tipPalette && f >= 0.72;
    const col = useTip ? pick(tipPalette, clamp(0.35 + f * 0.55, 0, 0.99)) : pick(palette, tone);
    const outMat = useTip ? tipMat : mat;

    safeSet(g, bx, vy, bz, col, outMat);
    safeSet(g, bx + 1, vy, bz, col, outMat);
    if (f < 0.75 || (i % 2 === 0)) {
      safeSet(g, bx, vy, bz + 1, useTip ? col : pick(palette, clamp(tone - 0.06, 0, 0.99)), outMat);
    }
    if (f < 0.48) {
      safeSet(g, bx + 1, vy, bz + 1, pick(palette, clamp(tone - 0.04, 0, 0.99)), mat);
    }
  }
}

export function stampBlossomCluster(g, cx, cy, cz, r, petalPal, centerPal, opts = {}) {
  const petals = opts.petals ?? 5;
  const phase = opts.phase ?? 0.4;
  const matPetal = opts.matPetal ?? 'foliage';
  const matCenter = opts.matCenter ?? 'foliage';
  const ir = Math.ceil(r + 1);

  // Solid inward-tapered calyx bowl anchoring cleanly down into parent foliage mass
  for (let dy = -2; dy <= 0; dy += 1) {
    const cRad = dy === -2 ? 1.0 : dy === -1 ? Math.max(1.2, r * 0.55) : Math.max(1.5, r * 0.75);
    const ic = Math.ceil(cRad);
    for (let dz = -ic; dz <= ic; dz += 1) {
      for (let dx = -ic; dx <= ic; dx += 1) {
        if (Math.hypot(dx, dz) > cRad) continue;
        safeSet(g, cx + dx, cy + dy, cz + dz, petalPal[0], matPetal);
      }
    }
  }

  const maxDy = Math.max(2, Math.round(r * 0.72));
  for (let dy = 0; dy <= maxDy; dy += 1) {
    const f = dy / Math.max(1, maxDy);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const cupR = r * (0.56 + Math.sin(f * Math.PI * 0.75) * 0.46) * (0.9 + Math.cos(ang * petals + phase) * 0.13);
        if (dist > cupR) continue;
        if (dy > 1 && dist < r * 0.4 && f > 0.65) continue;
        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        if (dist <= r * 0.46 && dy <= 2) {
          g.set(vx, vy, vz, pick(centerPal, clamp(0.45 + (1 - dist / Math.max(1, r * 0.46)) * 0.45, 0, 0.99)), matCenter);
        } else {
          const tip = clamp((dist / Math.max(1, cupR)) * 0.65 + f * 0.35, 0, 0.99);
          const col = pick(petalPal, tip);
          g.set(vx, vy, vz, col, matPetal);
          // Anchor raised cupped petals downward and bridge single-voxel diagonal outer corners inward
          if (dy > 0 && !g.isSolid(vx, vy - 1, vz)) {
            safeSet(g, vx, vy - 1, vz, pick(petalPal, clamp(tip * 0.68, 0, 0.99)), matPetal);
          }
        }
      }
    }
    // Bridge any diagonal-only outer petal voxel inward along X/Z so rawPruned === 0 always!
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz) || !g.isSolid(vx, vy, vz)) continue;
        const has6 =
          g.isSolid(vx - 1, vy, vz) || g.isSolid(vx + 1, vy, vz) ||
          g.isSolid(vx, vy, vz - 1) || g.isSolid(vx, vy, vz + 1) ||
          g.isSolid(vx, vy - 1, vz) || g.isSolid(vx, vy + 1, vz);
        if (!has6) g.clear(vx, vy, vz);
      }
    }
  }
}

export function findSurfaceY(g, x, z, maxY = g.dimY - 1, fallback = 1) {
  const ix = clamp(Math.round(x), 0, g.dimX - 1);
  const iz = clamp(Math.round(z), 0, g.dimZ - 1);
  for (let y = Math.min(maxY, g.dimY - 1); y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return fallback;
}

export function finalizeGardenGrid(id, g, opts, subGroup) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(id, g, opts, {
    category: 'flora',
    subGroup,
    dryShell: true,
    rawPruned,
    droppedVoxels: rawPruned,
    fluidContainers: [],
    fluidSources: [],
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

// ============================================================================
// 1. flr_palace_cherry_blossom_courtyard_tree (~4.40 x 4.80 x 4.40m, VS = 0.05)
// ============================================================================

export const CHERRY_TREE_ID = 'flr_palace_cherry_blossom_courtyard_tree';
const CHERRY_VS = 0.05;
const CHERRY_DX = 96;
const CHERRY_DY = 104;
const CHERRY_DZ = 96;
const CHERRY_CX = 48;
const CHERRY_CZ = 48;
const CHERRY_MATS = ['ashlar', 'stone', 'soil', 'timber', 'endgrain', 'foliage', 'brass'];

const CHERRY_LIMESTONE = [0x8c877c, 0xa29c90, 0xb8b1a4, 0xccc5b7, 0xddd6c9];
const CHERRY_PLINTH = [0x585751, 0x6c6a62, 0x807d73, 0x939085];
const CHERRY_MOSS = [0x2c4e2c, 0x3f6b35, 0x55873e, 0x6fa247, 0x8ab854];
const CHERRY_SOIL = [0x2e211b, 0x3c2b22, 0x4b362a, 0x5a4132];
const CHERRY_BRASS = [0x8f6b24, 0xb58a2d, 0xd8ac3c, 0xf0cc5c];
const CHERRY_BARK = [0x1c1315, 0x2a1d1f, 0x3a282a, 0x4c3637, 0x614746, 0x765956];
const CHERRY_LENTICEL = [0x8f6c64, 0xa88278];
const CHERRY_ENDGRAIN = [0x8f5b4a, 0xb0765e, 0xcf9476];
const CHERRY_PETALS = [
  0x6b223b, // 0 deep plum-rose inner shadow
  0x8e3354, // 1 velvety cherry shade
  0xb24a6f, // 2 rich blush-rose
  0xcf668a, // 3 vibrant rose midtone
  0xe485a5, // 4 classic sakura pink
  0xf1a5be, // 5 warm sunlit blush
  0xf7c2d2, // 6 soft rose-cream
  0xfbdbe4, // 7 delicate pale pink highlight
  0xfdecf0, // 8 restrained sunlit ivory-blush crest
];
const CHERRY_BLOSSOM_HEART = [0x9e254c, 0xc9426b, 0xebb042];
const CHERRY_FRESH_LEAF = [0x396833, 0x51853b, 0x6fa244, 0x8fbd52];

function octagonDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function cherryBarkSample(vx, vy, vz, cx, cz) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const groove = Math.sin(ang * 7 + vy * 0.16 + Math.sin(vy * 0.08) * 1.1);
  // Characteristic horizontal cherry-bark lenticel striations
  const lenticelBand = Math.sin(vy * 0.85 + Math.cos(ang * 3) * 1.2);
  const q = hash2(Math.floor(ang * 4), Math.floor(vy / 2), 131);
  if (lenticelBand > 0.86 && groove > -0.2 && q > 0.45) {
    return { color: pick(CHERRY_LENTICEL, clamp(0.2 + q * 0.7, 0, 0.99)), mat: 'timber' };
  }
  const shade = clamp(0.46 + groove * 0.24 + (q - 0.5) * 0.24 + (vx - cx) * 0.012, 0, 0.99);
  return { color: pick(CHERRY_BARK, shade), mat: 'timber' };
}

function buildOctagonalPlanter(g) {
  for (let z = 12; z < CHERRY_DZ - 12; z += 1) {
    for (let x = 12; x < CHERRY_DX - 12; x += 1) {
      const dx = x - CHERRY_CX;
      const dz = z - CHERRY_CZ;
      const od = octagonDist(dx, dz);
      if (od > 32.5) continue;

      const blockQ = hash2(Math.floor((x + 2) / 6), Math.floor((z + 2) / 6), 107);
      const mossPatch = hash2(Math.floor(x / 3), Math.floor(z / 3), 109);

      // Grounded octagonal flagstone step apron (y = 0..1) ensuring thick LOD1 grounding
      if (od > 28.5 && od <= 32.5) {
        const seam = Math.abs(Math.round(dx) % 8) === 0 || Math.abs(Math.round(dz) % 8) === 0;
        for (let y = 0; y <= 1; y += 1) {
          if (y === 1 && mossPatch > 0.72) {
            g.set(x, y, z, pick(CHERRY_MOSS, 0.25 + mossPatch * 0.5), 'foliage');
          } else {
            const c = pick(CHERRY_PLINTH, clamp((seam ? 0.22 : 0.48) + blockQ * 0.3, 0, 0.99));
            g.set(x, y, z, c, 'stone');
          }
        }
        continue;
      }

      // Dressed limestone octagonal curb wall (clean horizontal courses, zero diagonal zebra striping!)
      if (od >= 22.5 && od <= 28.5) {
        for (let y = 0; y <= 10; y += 1) {
          const course = Math.floor(y / 3);
          const courseQ = hash2(Math.floor(x / 5) + course, Math.floor(z / 5) - course, 117);
          const jointH = y === 3 || y === 6 || y === 8;
          const isOuterFace = od >= 26.5;
          const isMossyBase = y <= 2 && isOuterFace && mossPatch > 0.58;
          const isMossyLip = y === 10 && mossPatch > 0.78;
          if (y === 10 && (od < 22.8 || od > 28.2)) continue;
          if (isMossyBase || isMossyLip) {
            g.set(x, y, z, pick(CHERRY_MOSS, clamp(0.28 + mossPatch * 0.5, 0, 0.99)), 'foliage');
          } else if (y <= 2) {
            g.set(x, y, z, pick(CHERRY_PLINTH, clamp(0.32 + courseQ * 0.34, 0, 0.99)), 'stone');
          } else if (y >= 8) {
            g.set(x, y, z, pick(CHERRY_LIMESTONE, clamp(0.56 + courseQ * 0.3, 0, 0.99)), 'ashlar');
          } else {
            const shade = clamp(0.42 + courseQ * 0.3 + (y / 10) * 0.14 - (jointH ? 0.18 : 0), 0, 0.99);
            g.set(x, y, z, pick(CHERRY_LIMESTONE, shade), 'ashlar');
          }
        }
        continue;
      }

      // Interior rich dark garden soil mound (y = 0..8) with moss cushions & fallen sakura drifts
      if (od < 22.5) {
        const normR = od / 22.5;
        const moundH = Math.round(7.6 + Math.pow(1 - normR, 0.85) * 3.4 + Math.sin(x * 0.22 + z * 0.19) * 0.65);
        for (let y = 0; y <= moundH; y += 1) {
          if (y < moundH) {
            g.set(x, y, z, pick(CHERRY_SOIL, clamp(0.18 + (y / 10) * 0.5, 0, 0.99)), 'soil');
          } else {
            const petalDrift = hash2(Math.floor(x / 2), Math.floor(z / 2), 149);
            if (petalDrift > 0.6 && normR > 0.26) {
              g.set(x, y, z, pick(CHERRY_PETALS, clamp(0.44 + petalDrift * 0.44, 0, 0.99)), 'foliage');
            } else if (mossPatch > 0.34 && normR > 0.22) {
              g.set(x, y, z, pick(CHERRY_MOSS, clamp(0.28 + mossPatch * 0.54, 0, 0.99)), 'foliage');
            } else {
              g.set(x, y, z, pick(CHERRY_SOIL, clamp(0.25 + blockQ * 0.55, 0, 0.99)), 'soil');
            }
          }
        }
      }
    }
  }

  // Projecting bevelled coping overhang (y = 8..9)
  for (let z = 12; z < CHERRY_DZ - 12; z += 1) {
    for (let x = 12; x < CHERRY_DX - 12; x += 1) {
      const dx = x - CHERRY_CX;
      const dz = z - CHERRY_CZ;
      const od = octagonDist(dx, dz);
      if (od > 28.5 && od <= 30.2) {
        const mossPatch = hash2(Math.floor(x / 3), Math.floor(z / 3), 157);
        for (let y = 8; y <= 9; y += 1) {
          g.set(
            x,
            y,
            z,
            y === 9 && mossPatch > 0.74
              ? pick(CHERRY_MOSS, 0.48)
              : pick(CHERRY_LIMESTONE, clamp(0.62 + hash2(Math.floor(x / 4), Math.floor(z / 4), 163) * 0.26, 0, 0.99)),
            y === 9 && mossPatch > 0.74 ? 'foliage' : 'ashlar'
          );
        }
      }
    }
  }

  // 4 cardinal gilded-brass palace crest medallions (2-vox proud & 4-vox tall to survive LOD1!)
  const plaques = [
    [CHERRY_CX, 5, CHERRY_CZ + 28, 0, 1],
    [CHERRY_CX, 5, CHERRY_CZ - 28, 0, -1],
    [CHERRY_CX + 28, 5, CHERRY_CZ, 1, 0],
    [CHERRY_CX - 28, 5, CHERRY_CZ, -1, 0],
  ];
  for (const [px, py, pz, nx, nz] of plaques) {
    for (let dy = -2; dy <= 1; dy += 1) {
      for (let t = -3; t <= 3; t += 1) {
        const vx = px + (nz !== 0 ? t : 0);
        const vz = pz + (nx !== 0 ? t : 0);
        const isBorder = Math.abs(t) === 3 || dy === -2 || dy === 1;
        safeSet(g, vx, py + dy, vz, pick(CHERRY_BRASS, isBorder ? 0.35 : 0.78), 'brass');
        safeSet(g, vx + nx, py + dy, vz + nz, pick(CHERRY_BRASS, Math.abs(t) <= 1 && (dy === -1 || dy === 0) ? 0.95 : 0.58), 'brass');
      }
    }
  }
}

export function buildPalaceCherryBlossomCourtyardTree(opts = {}) {
  const g = new VoxelCraftGrid(CHERRY_DX, CHERRY_DY, CHERRY_DZ, {
    voxelSizeMeters: CHERRY_VS,
    materialKeys: CHERRY_MATS,
  });

  buildOctagonalPlanter(g);

  // Sweeping S-curved ancient palace cherry trunk rising from planter loam
  const trunkPts = [
    [CHERRY_CX - 4, 4, CHERRY_CZ + 3],
    [CHERRY_CX - 9, 17, CHERRY_CZ + 5],
    [CHERRY_CX - 6, 30, CHERRY_CZ + 1],
    [CHERRY_CX + 3, 42, CHERRY_CZ - 2],
    [CHERRY_CX + 1, 56, CHERRY_CZ + 1],
    [CHERRY_CX - 3, 68, CHERRY_CZ - 1],
  ];
  drawTube(g, trunkPts, 6.2, 3.0, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
    if (vy < 18 && dy < -0.5 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 173) > 0.45) {
      return { color: pick(CHERRY_MOSS, 0.35), mat: 'foliage' };
    }
    return cherryBarkSample(vx, vy, vz, cx, cz);
  }, { steps: 42, fluteAmp: 0.75, fluteFreq: 5, fluteTwist: 0.16, taperPow: 0.88, minThick2: true });

  // Warm pruned knotwood scar on the mid-trunk curve
  stampEllipsoid(g, CHERRY_CX - 1, 31, CHERRY_CZ + 6, 2.8, 2.4, 2.2, (vx, vy, vz, nx, ny, nz, d2) => {
    if (d2 > 0.92) return null;
    if (nz > 0.35) return { color: pick(CHERRY_ENDGRAIN, clamp(0.35 + (1 - d2) * 0.55, 0, 0.99)), mat: 'endgrain' };
    return cherryBarkSample(vx, vy, vz, CHERRY_CX - 2, CHERRY_CZ + 2);
  });

  // 5 muscular flared roots gripping into the planter loam toward inner octagonal curb
  const roots = [
    [[CHERRY_CX - 5, 13, CHERRY_CZ + 4], [CHERRY_CX - 14, 9, CHERRY_CZ + 11], [CHERRY_CX - 21, 5, CHERRY_CZ + 15]],
    [[CHERRY_CX - 7, 13, CHERRY_CZ + 1], [CHERRY_CX - 15, 9, CHERRY_CZ - 7], [CHERRY_CX - 20, 5, CHERRY_CZ - 13]],
    [[CHERRY_CX - 1, 13, CHERRY_CZ + 5], [CHERRY_CX + 8, 9, CHERRY_CZ + 12], [CHERRY_CX + 16, 5, CHERRY_CZ + 14]],
    [[CHERRY_CX - 2, 12, CHERRY_CZ - 1], [CHERRY_CX + 6, 8, CHERRY_CZ - 11], [CHERRY_CX + 12, 4, CHERRY_CZ - 18]],
    [[CHERRY_CX - 6, 12, CHERRY_CZ + 5], [CHERRY_CX - 5, 8, CHERRY_CZ + 16], [CHERRY_CX - 2, 4, CHERRY_CZ + 21]],
  ];
  for (const pts of roots) {
    drawTube(g, pts, 3.6, 1.8, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) => {
      if (dy > r * 0.35 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 181) > 0.58) {
        return { color: pick(CHERRY_MOSS, 0.42), mat: 'foliage' };
      }
      return cherryBarkSample(vx, vy, vz, cx, cz);
    }, { steps: 18, minThick2: true });
  }

  // 8 lush overlapping flowering boughs forming a full billowing cherry blossom cloud (~4.40 x 4.80 x 4.30m)
  const boughs = [
    { pts: [[CHERRY_CX + 1, 41, CHERRY_CZ + 1], [CHERRY_CX - 14, 46, CHERRY_CZ + 14], [CHERRY_CX - 24, 51, CHERRY_CZ + 23]], r0: 3.1, r1: 1.6, pad: [16.5, 8.2, 16.0], seed: 101 },
    { pts: [[CHERRY_CX + 2, 44, CHERRY_CZ - 2], [CHERRY_CX + 16, 50, CHERRY_CZ - 14], [CHERRY_CX + 25, 56, CHERRY_CZ - 22]], r0: 3.0, r1: 1.6, pad: [16.5, 8.2, 16.0], seed: 113 },
    { pts: [[CHERRY_CX + 2, 48, CHERRY_CZ - 1], [CHERRY_CX + 15, 56, CHERRY_CZ + 14], [CHERRY_CX + 25, 62, CHERRY_CZ + 22]], r0: 2.9, r1: 1.5, pad: [16.0, 8.0, 15.5], seed: 127 },
    { pts: [[CHERRY_CX, 53, CHERRY_CZ - 2], [CHERRY_CX - 13, 61, CHERRY_CZ - 16], [CHERRY_CX - 21, 67, CHERRY_CZ - 23]], r0: 2.8, r1: 1.5, pad: [16.0, 8.0, 15.5], seed: 139 },
    { pts: [[CHERRY_CX + 1, 58, CHERRY_CZ + 1], [CHERRY_CX + 12, 68, CHERRY_CZ + 4], [CHERRY_CX + 21, 75, CHERRY_CZ + 5]], r0: 2.6, r1: 1.4, pad: [17.0, 8.4, 16.5], seed: 151 },
    { pts: [[CHERRY_CX - 1, 61, CHERRY_CZ], [CHERRY_CX - 14, 71, CHERRY_CZ + 2], [CHERRY_CX - 22, 76, CHERRY_CZ + 4]], r0: 2.6, r1: 1.4, pad: [16.5, 8.2, 16.0], seed: 163 },
    // Bridging mid-crown billowing sakura cushion eliminating gaps between outer umbrellas
    { pts: [[CHERRY_CX, 58, CHERRY_CZ], [CHERRY_CX - 2, 66, CHERRY_CZ + 10], [CHERRY_CX - 4, 70, CHERRY_CZ + 14]], r0: 2.5, r1: 1.4, pad: [16.5, 7.8, 15.5], seed: 171 },
    // Soaring central sakura crest (~4.85m top!)
    { pts: [[CHERRY_CX - 2, 66, CHERRY_CZ - 1], [CHERRY_CX + 1, 76, CHERRY_CZ + 1], [CHERRY_CX, 83, CHERRY_CZ]], r0: 2.9, r1: 1.6, pad: [20.5, 9.6, 19.5], seed: 179 },
  ];

  for (const b of boughs) {
    drawTube(g, b.pts, b.r0, b.r1, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      cherryBarkSample(vx, vy, vz, cx, cz), { steps: 20, minThick2: true });
    const tip = b.pts[b.pts.length - 1];
    const [prx, pry, prz] = b.pad;
    stampFoliageCloud(g, tip[0], tip[1] + 1, tip[2], prx, pry, prz, CHERRY_PETALS, {
      seed: b.seed,
      lobes: 6,
      flatBottom: 0.62,
      skirtR: 0.16,
      blockQ: 3,
      crownBias: tip[1] > 79 ? 0.04 : -0.04,
      edgeFrill: 0.18,
      colorOverride: (vx, vy, vz, nyRaw, rNorm, patch, shade) => {
        if (nyRaw < -0.58 && rNorm < 0.55 && patch > 0.72) {
          return pick(CHERRY_FRESH_LEAF, clamp(0.22 + patch * 0.45, 0, 0.99));
        }
        return pick(CHERRY_PETALS, clamp(shade * 0.92, 0, 0.99));
      },
    });
    // Secondary offset sakura lobe for lush asymmetrical cloud silhouette
    const ang = b.seed * 0.95;
    stampFoliageCloud(
      g,
      tip[0] + Math.cos(ang) * prx * 0.4,
      tip[1] + pry * 0.28,
      tip[2] + Math.sin(ang) * prz * 0.38,
      prx * 0.58,
      pry * 0.72,
      prz * 0.58,
      CHERRY_PETALS,
      { seed: b.seed + 23, lobes: 5, flatBottom: 0.62, skirtR: 0.09, blockQ: 3, crownBias: 0.04 }
    );
    // Soft blended blush-rose blossom tufts seated on upper shoulders (no harsh fried-egg specks!)
    const rox = Math.round(tip[0] + Math.cos(ang + 1.6) * prx * 0.28);
    const roz = Math.round(tip[2] + Math.sin(ang + 1.6) * prz * 0.28);
    const roy = findSurfaceY(g, rox, roz, CHERRY_DY - 4, -1);
    if (roy > tip[1]) {
      stampBlossomCluster(g, rox, roy, roz, 2.8, CHERRY_PETALS.slice(2, 7), CHERRY_BLOSSOM_HEART.slice(0, 2), {
        petals: 5,
        phase: b.seed,
      });
    }
    // Delicate hanging 2x2-grounded weeping sakura strands from lower bough undersides
    const strandCount = b.seed === 179 || b.seed === 171 ? 2 : 3;
    for (let s = 0; s < strandCount; s += 1) {
      const sa = b.seed * 0.6 + s * 2.15;
      const sx = Math.round((tip[0] + Math.cos(sa) * prx * 0.56) / 2) * 2;
      const sz = Math.round((tip[2] + Math.sin(sa) * prz * 0.56) / 2) * 2;
      let underY = -1;
      for (let sy = Math.round(tip[1] - pry); sy <= Math.round(tip[1] + 2); sy += 1) {
        if (sy > 14 && g.isSolid(sx, sy, sz) && g.isSolid(sx + 1, sy, sz)) {
          underY = sy;
          break;
        }
      }
      if (underY > 22) {
        const drop = 5 + ((b.seed + s * 3) % 5);
        drawHangingCurtain(g, sx, underY, sz, drop, CHERRY_PETALS.slice(1, 6), {
          seed: b.seed + s * 11,
          lightBias: 0.04,
        });
      }
    }
  }

  return finalizeGardenGrid(CHERRY_TREE_ID, g, opts, 'wildflower_meadow');
}

// ============================================================================
// 2. flr_orchard_golden_apple_trellis_tree (~4.20 x 4.40 x 4.00m, VS = 0.05)
// ============================================================================

export const APPLE_TREE_ID = 'flr_orchard_golden_apple_trellis_tree';
const APPLE_VS = 0.05;
const APPLE_DX = 92;
const APPLE_DY = 94;
const APPLE_DZ = 88;
const APPLE_CX = 45;
const APPLE_CZ = 44;
const APPLE_MATS = ['stone', 'soil', 'timber', 'endgrain', 'foliage', 'glaze', 'thatch', 'iron'];

const APPLE_TURF = [0x24451f, 0x335e26, 0x45792e, 0x5d9436, 0x79ac40, 0x97be4c];
const APPLE_BUTTERCUP = [0xe8b92e, 0xfad755];
const APPLE_SOIL = [0x36281c, 0x493524, 0x5e452f];
const APPLE_STONE = [0x6e6c64, 0x858278, 0x9c988d, 0xb2ada0];
const APPLE_BARK = [0x302319, 0x453223, 0x5b422e, 0x72553c, 0x89684b];
const APPLE_WOOD_CRAFT = [0x6e4b2c, 0x8a613a, 0xa87849, 0xc3915b];
const APPLE_ENDGRAIN = [0xa17648, 0xbd905d, 0xd8ad74];
const APPLE_IRON = [0x2f343a, 0x454b52, 0x5d656e];
const APPLE_WICKER = [0x7d5a2b, 0x9c7238, 0xba8b47, 0xd6a65a];
const APPLE_CANOPY = [
  0x1d3b1d, // 0 deep shadowed under-canopy
  0x2a5323, // 1 cool orchard green
  0x3c6f2a, // 2 rich leaf shade
  0x528b30, // 3 vibrant apple foliage
  0x6ca537, // 4 sunlit green midtone
  0x89bc40, // 5 warm yellow-green shoulder
  0xa9ce4c, // 6 golden sunlit crest
];
const APPLE_CRIMSON = [0x82171b, 0xb02224, 0xd6392e, 0xef5a42];
const APPLE_GOLD = [0xb87412, 0xd9961d, 0xf0ba30, 0xfcd961];
const APPLE_BLOSSOM = [0xf5d6dd, 0xfff3f0];

function appleBarkSample(vx, vy, vz, cx, cz) {
  const ang = Math.atan2(vz - cz, vx - cx);
  const ridge = Math.sin(ang * 6 + vy * 0.19 + Math.sin(vy * 0.09) * 1.4);
  const q = hash2(Math.floor(ang * 3), Math.floor(vy / 3), 211);
  return {
    color: pick(APPLE_BARK, clamp(0.45 + ridge * 0.25 + (q - 0.5) * 0.24, 0, 0.99)),
    mat: 'timber',
  };
}

function buildOrchardMound(g) {
  for (let z = 6; z < APPLE_DZ - 6; z += 1) {
    for (let x = 6; x < APPLE_DX - 6; x += 1) {
      const nx = (x - APPLE_CX) / 36.5;
      const nz = (z - APPLE_CZ) / 34.5;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.3) * 0.09 + Math.cos(ang * 6 - 0.7) * 0.05;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      const h = Math.max(2, Math.round(2.4 + Math.pow(edge, 0.65) * 3.8 + Math.sin(x * 0.16 - z * 0.14) * 0.6 * edge));
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 223);
      for (let y = 0; y <= h; y += 1) {
        if (y < h) {
          g.set(x, y, z, pick(APPLE_SOIL, clamp(0.2 + (y / 7) * 0.5, 0, 0.99)), 'soil');
        } else if (Math.hypot(x - (APPLE_CX - 3), z - (APPLE_CZ - 1)) < 11) {
          g.set(x, y, z, pick(APPLE_SOIL, 0.3 + q * 0.55), 'soil');
        } else if (q > 0.87 && edge > 0.25) {
          g.set(x, y, z, pick(APPLE_BUTTERCUP, q > 0.93 ? 1 : 0), 'foliage');
        } else if (q < 0.12 && edge < 0.45) {
          g.set(x, y, z, pick(APPLE_STONE, 0.35 + q * 3), 'stone');
        } else {
          g.set(x, y, z, pick(APPLE_TURF, clamp(0.25 + edge * 0.4 + q * 0.28, 0, 0.99)), 'foliage');
        }
      }
    }
  }
  // Half-buried fieldstone border rocks grounding the orchard edge
  const stones = [
    [APPLE_CX - 22, 3, APPLE_CZ + 16, 4.5, 2.8, 3.8],
    [APPLE_CX + 18, 3, APPLE_CZ - 18, 4.2, 2.6, 3.5],
    [APPLE_CX - 18, 3, APPLE_CZ - 19, 3.8, 2.5, 3.4],
  ];
  for (const [bx, by, bz, rx, ry, rz] of stones) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: pick(APPLE_STONE, clamp(0.28 + ny * 0.38 + hash2(Math.floor(vx / 2), Math.floor(vz / 2), 233) * 0.25, 0, 0.99)),
      mat: 'stone',
    }));
  }
}

function addOrchardTrellis(g) {
  // Rustic timber espalier / orchard support trellis curving behind the leaning tree (-Z flank)
  const posts = [
    [APPLE_CX - 22, APPLE_CZ - 15, 34],
    [APPLE_CX - 1, APPLE_CZ - 19, 37],
    [APPLE_CX + 20, APPLE_CZ - 14, 34],
  ];
  for (const [px, pz, topY] of posts) {
    for (let y = 0; y <= topY; y += 1) {
      const mat = y === topY ? 'endgrain' : 'timber';
      const c = y === topY ? pick(APPLE_ENDGRAIN, 0.65) : pick(APPLE_WOOD_CRAFT, clamp(0.25 + ((y % 7) / 7) * 0.45, 0, 0.99));
      safeSet(g, px, y, pz, c, mat);
      safeSet(g, px + 1, y, pz, c, mat);
      safeSet(g, px, y, pz + 1, c, mat);
      safeSet(g, px + 1, y, pz + 1, c, mat);
    }
    // Small iron strap bands at crossbar heights
    for (const ry of [14, 24, 32]) {
      safeSet(g, px - 1, ry, pz, APPLE_IRON[1], 'iron');
      safeSet(g, px + 2, ry, pz, APPLE_IRON[1], 'iron');
      safeSet(g, px, ry, pz + 2, APPLE_IRON[0], 'iron');
      safeSet(g, px + 1, ry, pz + 2, APPLE_IRON[1], 'iron');
    }
  }
  // 3 stout horizontal 2x2 rails linking the 3 trellis posts
  for (const ry of [14, 24, 32]) {
    bridgeLine(g, [posts[0][0], ry, posts[0][1]], [posts[1][0], ry, posts[1][1]], () => ({ color: APPLE_WOOD_CRAFT[1], mat: 'timber' }));
    bridgeLine(g, [posts[0][0], ry + 1, posts[0][1]], [posts[1][0], ry + 1, posts[1][1]], () => ({ color: APPLE_WOOD_CRAFT[2], mat: 'timber' }));
    bridgeLine(g, [posts[0][0], ry, posts[0][1] + 1], [posts[1][0], ry, posts[1][1] + 1], () => ({ color: APPLE_WOOD_CRAFT[1], mat: 'timber' }));
    bridgeLine(g, [posts[1][0], ry, posts[1][1]], [posts[2][0], ry, posts[2][1]], () => ({ color: APPLE_WOOD_CRAFT[1], mat: 'timber' }));
    bridgeLine(g, [posts[1][0], ry + 1, posts[1][1]], [posts[2][0], ry + 1, posts[2][1]], () => ({ color: APPLE_WOOD_CRAFT[2], mat: 'timber' }));
    bridgeLine(g, [posts[1][0], ry, posts[1][1] + 1], [posts[2][0], ry, posts[2][1] + 1], () => ({ color: APPLE_WOOD_CRAFT[1], mat: 'timber' }));
  }
  // Flat trained espalier apple garlands hugging the rustic trellis rails
  const shootNodes = [
    [APPLE_CX - 14, 24, APPLE_CZ - 16, 7.6, 2.8, 3.0],
    [APPLE_CX - 6, 15, APPLE_CZ - 17, 7.4, 2.6, 3.0],
    [APPLE_CX + 8, 24, APPLE_CZ - 16, 7.6, 2.8, 3.0],
    [APPLE_CX + 13, 33, APPLE_CZ - 14, 7.0, 2.7, 3.0],
  ];
  for (let i = 0; i < shootNodes.length; i += 1) {
    const [sx, sy, sz, rx, ry, rz] = shootNodes[i];
    stampFoliageCloud(g, sx, sy, sz, rx, ry, rz, APPLE_CANOPY, {
      seed: 281 + i * 17,
      lobes: 4,
      flatBottom: 0.72,
      blockQ: 3,
      crownBias: 0.04,
    });
    stampGlazedApple(g, sx + (i % 2 === 0 ? 2 : -2), sy, sz - 2, i % 2 === 0 ? APPLE_CRIMSON : APPLE_GOLD);
    stampGlazedApple(g, sx + (i % 2 === 0 ? -2 : 2), sy, sz + 3, i % 2 === 0 ? APPLE_GOLD : APPLE_CRIMSON);
  }
}

function stampGlazedApple(g, ax, ay, az, pal) {
  // Plump 3x3x3 rounded glazed orchard apple guaranteed to survive LOD1 cleanly
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) === 3) continue; // chamfer corners into plump sphere
        const lit = clamp(0.4 + dy * 0.25 + (dx + dz) * 0.14, 0, 0.99);
        safeSet(g, ax + dx, ay + dy, az + dz, pick(pal, lit), 'glaze');
      }
    }
  }
}

function addHarvestLadderAndBasket(g, targetBoughEnd) {
  // Leaning wooden harvest ladder grounded cleanly at y = 0 right up into front-right bough
  const footX = APPLE_CX + 17;
  const footZ = APPLE_CZ + 21;
  const topX = targetBoughEnd[0];
  const topY = targetBoughEnd[1] + 2;
  const topZ = targetBoughEnd[2];
  const halfSpan = 4.2;

  for (const side of [-1, 1]) {
    const ox = side * halfSpan;
    const p0 = [footX + ox, 0, footZ];
    const p1 = [topX + ox * 0.85, topY, topZ];
    drawTube(g, [p0, p1], 1.15, 1.05, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: t > 0.94 ? pick(APPLE_ENDGRAIN, 0.65) : pick(APPLE_WOOD_CRAFT, clamp(0.32 + t * 0.3, 0, 0.99)),
      mat: t > 0.94 ? 'endgrain' : 'timber',
    }), { steps: 32, minThick2: true });
  }
  // 7 sturdy mortised 2x2 ladder rungs
  for (let r = 1; r <= 7; r += 1) {
    const f = r / 8.2;
    const lx0 = lerp(footX - halfSpan, topX - halfSpan * 0.85, f);
    const lx1 = lerp(footX + halfSpan, topX + halfSpan * 0.85, f);
    const ly = lerp(0, topY, f);
    const lz = lerp(footZ, topZ, f);
    for (let k = 0; k <= 1; k += 1) {
      bridgeLine(g, [lx0, ly + k, lz], [lx1, ly + k, lz], (bx) => ({
        color: bx % 4 === 0 ? APPLE_WOOD_CRAFT[1] : APPLE_WOOD_CRAFT[2],
        mat: 'timber',
      }));
      bridgeLine(g, [lx0, ly + k, lz + 1], [lx1, ly + k, lz + 1], () => ({
        color: APPLE_WOOD_CRAFT[0],
        mat: 'timber',
      }));
    }
    // Iron pin heads at stile joints
    safeSet(g, Math.round(lx0), Math.round(ly), Math.round(lz + 1), APPLE_IRON[2], 'iron');
    safeSet(g, Math.round(lx1), Math.round(ly), Math.round(lz + 1), APPLE_IRON[2], 'iron');
  }

  // Woven wicker bushel apple basket brimming with crimson & golden-amber glazed apples
  const bx = APPLE_CX + 5;
  const bz = APPLE_CZ + 20;
  const baseY = findSurfaceY(g, bx, bz, 10, 4);
  for (let dy = -2; dy <= 7; dy += 1) {
    const vy = baseY + dy;
    if (vy < 0) continue;
    const rOuter = dy < 0 ? 5.2 : 4.8 + (dy / 7) * 1.8;
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        if (dy >= 3 && dy <= 6 && d < rOuter - 1.7) continue; // bowl cavity filled with apples below!
        const ang = Math.atan2(dz, dx);
        const weave = ((Math.floor(dy) + Math.floor((ang + Math.PI) * 3)) & 1) === 0;
        if (dy >= 6) {
          g.set(bx + dx, vy, bz + dz, pick(APPLE_WOOD_CRAFT, weave ? 0.68 : 0.42), 'timber');
        } else {
          g.set(bx + dx, vy, bz + dz, pick(APPLE_WICKER, clamp((weave ? 0.58 : 0.25) + dy * 0.04, 0, 0.99)), 'thatch');
        }
      }
    }
  }
  // Heap of glossy harvested crimson & golden apples overflowing the bushel basket!
  const heap = [
    [bx, baseY + 6, bz, APPLE_CRIMSON],
    [bx - 3, baseY + 6, bz + 1, APPLE_GOLD],
    [bx + 3, baseY + 6, bz - 1, APPLE_CRIMSON],
    [bx + 1, baseY + 6, bz + 3, APPLE_GOLD],
    [bx - 1, baseY + 6, bz - 3, APPLE_CRIMSON],
    [bx - 1, baseY + 8, bz + 1, APPLE_GOLD],
    [bx + 2, baseY + 8, bz + 1, APPLE_CRIMSON],
    [bx, baseY + 8, bz - 1, APPLE_GOLD],
  ];
  for (const [ax, ay, az, pal] of heap) stampGlazedApple(g, ax, ay, az, pal);

  // Two windfall apples nestled squarely on the grass beside the basket
  const wf1Y = findSurfaceY(g, bx - 9, bz + 2, 10, 4);
  const wf2Y = findSurfaceY(g, bx + 8, bz + 4, 10, 4);
  stampGlazedApple(g, bx - 9, wf1Y + 1, bz + 2, APPLE_CRIMSON);
  stampGlazedApple(g, bx + 8, wf2Y + 1, bz + 4, APPLE_GOLD);
}

export function buildOrchardGoldenAppleTrellisTree(opts = {}) {
  const g = new VoxelCraftGrid(APPLE_DX, APPLE_DY, APPLE_DZ, {
    voxelSizeMeters: APPLE_VS,
    materialKeys: APPLE_MATS,
  });

  buildOrchardMound(g);
  addOrchardTrellis(g);

  // Squat gnarled knotted apple trunk leaning gently forward toward sun
  const trunkPts = [
    [APPLE_CX - 3, 2, APPLE_CZ - 1],
    [APPLE_CX - 5, 14, APPLE_CZ + 1],
    [APPLE_CX - 2, 26, APPLE_CZ + 2],
    [APPLE_CX + 1, 37, APPLE_CZ],
  ];
  drawTube(g, trunkPts, 6.4, 4.0, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
    appleBarkSample(vx, vy, vz, cx, cz), { steps: 32, fluteAmp: 0.9, fluteFreq: 5, fluteTwist: 0.2, minThick2: true });

  // Strong spreading orchard roots gripping down to y = 0..2
  const roots = [
    [[APPLE_CX - 4, 10, APPLE_CZ + 1], [APPLE_CX - 14, 6, APPLE_CZ + 9], [APPLE_CX - 21, 1, APPLE_CZ + 13]],
    [[APPLE_CX - 5, 10, APPLE_CZ - 2], [APPLE_CX - 14, 5, APPLE_CZ - 10], [APPLE_CX - 19, 1, APPLE_CZ - 13]],
    [[APPLE_CX - 1, 9, APPLE_CZ + 2], [APPLE_CX + 8, 5, APPLE_CZ + 10], [APPLE_CX + 14, 1, APPLE_CZ + 14]],
    [[APPLE_CX - 1, 9, APPLE_CZ - 2], [APPLE_CX + 9, 5, APPLE_CZ - 9], [APPLE_CX + 15, 1, APPLE_CZ - 11]],
  ];
  for (const pts of roots) {
    drawTube(g, pts, 3.8, 1.8, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      appleBarkSample(vx, vy, vz, cx, cz), { steps: 18, minThick2: true });
  }

  // 7 lush spreading orchard apple boughs (~4.20 x 4.40 x 4.00m crown!)
  const ladderTarget = [APPLE_CX + 14, 41, APPLE_CZ + 12];
  const boughs = [
    { pts: [[APPLE_CX, 32, APPLE_CZ + 1], ladderTarget, [APPLE_CX + 23, 49, APPLE_CZ + 20]], pad: [16.0, 8.6, 15.5], seed: 301 },
    { pts: [[APPLE_CX - 2, 31, APPLE_CZ + 2], [APPLE_CX - 14, 41, APPLE_CZ + 13], [APPLE_CX - 22, 50, APPLE_CZ + 21]], pad: [16.0, 8.6, 15.5], seed: 317 },
    { pts: [[APPLE_CX + 1, 34, APPLE_CZ - 1], [APPLE_CX + 14, 44, APPLE_CZ - 13], [APPLE_CX + 24, 53, APPLE_CZ - 20]], pad: [15.5, 8.4, 15.0], seed: 331 },
    { pts: [[APPLE_CX - 2, 34, APPLE_CZ - 1], [APPLE_CX - 14, 44, APPLE_CZ - 13], [APPLE_CX - 22, 52, APPLE_CZ - 20]], pad: [15.0, 8.2, 14.5], seed: 347 },
    { pts: [[APPLE_CX, 36, APPLE_CZ], [APPLE_CX + 10, 52, APPLE_CZ + 4], [APPLE_CX + 16, 63, APPLE_CZ + 5]], pad: [16.5, 9.0, 16.0], seed: 359 },
    { pts: [[APPLE_CX - 1, 36, APPLE_CZ], [APPLE_CX - 12, 53, APPLE_CZ - 3], [APPLE_CX - 18, 64, APPLE_CZ - 4]], pad: [16.0, 8.8, 15.5], seed: 373 },
    { pts: [[APPLE_CX, 37, APPLE_CZ], [APPLE_CX - 1, 58, APPLE_CZ + 2], [APPLE_CX + 1, 73, APPLE_CZ]], pad: [20.0, 10.8, 19.0], seed: 389 },
  ];

  for (const b of boughs) {
    drawTube(g, b.pts, 3.3, 1.6, (vx, vy, vz, dx, dy, dz, r, t, cx, cy, cz) =>
      appleBarkSample(vx, vy, vz, cx, cz), { steps: 20, minThick2: true });
    const tip = b.pts[b.pts.length - 1];
    const [prx, pry, prz] = b.pad;
    stampFoliageCloud(g, tip[0], tip[1] + 2, tip[2], prx, pry, prz, APPLE_CANOPY, {
      seed: b.seed,
      lobes: 6,
      flatBottom: 0.6,
      skirtR: 0.08,
      blockQ: 3,
      crownBias: tip[1] > 69 ? 0.08 : 0.0,
    });
    // Prominent ripe crimson & golden-amber glazed apples bursting proudly around outer perimeter!
    const appleCount = b.seed === 389 ? 9 : 7;
    for (let k = 0; k < appleCount; k += 1) {
      const a = b.seed * 0.4 + (k / appleCount) * Math.PI * 2;
      const rr = 0.88 + (k % 2) * 0.14;
      const ax = Math.round(tip[0] + Math.cos(a) * prx * rr);
      const az = Math.round(tip[2] + Math.sin(a) * prz * rr);
      const ay = Math.round(tip[1] + (k % 3 === 0 ? pry * 0.34 : k % 3 === 1 ? -pry * 0.32 : 0.6));
      bridgeLine(g, [tip[0], tip[1] + 1, tip[2]], [ax, ay, az], () => ({
        color: APPLE_CANOPY[2],
        mat: 'foliage',
      }));
      bridgeLine(g, [tip[0], tip[1] + 2, tip[2]], [ax, ay + 1, az], () => ({
        color: APPLE_CANOPY[3],
        mat: 'foliage',
      }));
      stampGlazedApple(g, ax, ay, az, (k + b.seed) % 2 === 0 ? APPLE_CRIMSON : APPLE_GOLD);
    }
    if (b.seed % 3 === 1) {
      const bx = Math.round(tip[0] + Math.cos(b.seed) * prx * 0.3);
      const bz = Math.round(tip[2] + Math.sin(b.seed) * prz * 0.3);
      const by = findSurfaceY(g, bx, bz, APPLE_DY - 3, -1);
      if (by > tip[1]) {
        safeSet(g, bx, by + 1, bz, APPLE_BLOSSOM[1], 'foliage');
        safeSet(g, bx + 1, by + 1, bz, APPLE_BLOSSOM[0], 'foliage');
        safeSet(g, bx, by + 1, bz + 1, APPLE_BLOSSOM[1], 'foliage');
        safeSet(g, bx + 1, by + 1, bz + 1, APPLE_BLOSSOM[0], 'foliage');
      }
    }
  }

  // Place leaning harvest ladder resting directly into the sturdy right-front bough & woven bushel basket below
  addHarvestLadderAndBasket(g, ladderTarget);

  return finalizeGardenGrid(APPLE_TREE_ID, g, opts, 'wildflower_meadow');
}

// ============================================================================
// 3. flr_silverwoods_moonflower_trellis_arch (~4.00 x 4.20 x 2.80m, VS = 0.04)
// ============================================================================

export const MOONFLOWER_ARCH_ID = 'flr_silverwoods_moonflower_trellis_arch';
const ARCH_VS = 0.04;
const ARCH_DX = 108;
const ARCH_DY = 114;
const ARCH_DZ = 78;
const ARCH_CX = 54;
const ARCH_CZ = 39;
const ARCH_MATS = ['ashlar', 'stone', 'soil', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const ARCH_STONE = [0x6e7370, 0x848985, 0x9aa09b, 0xb2b7b1, 0xc8cdc6];
const ARCH_ASHLAR = [0x8b9088, 0xa2a79e, 0xb8bdb3, 0xced2c8, 0xe0e3da];
const ARCH_SOIL = [0x2a241d, 0x393026, 0x483d30];
const ARCH_MOSS = [0x1c4a36, 0x286446, 0x378056, 0x4b9d68, 0x67b97e];
const ARCH_BIRCH = [0x9c9589, 0xb2ab9d, 0xc7c0b2, 0xdad4c6, 0xeae4d8];
const ARCH_BIRCH_MARK = [0x635b50, 0x786f62];
const ARCH_ENDGRAIN = [0xb69e7a, 0xcfb790, 0xe4d0a8];
const ARCH_IVY = [
  0x13382d, // 0 deep forest ivy shade
  0x1c513e, // 1 cool emerald moss
  0x286d50, // 2 silverwoods jade
  0x398b62, // 3 vibrant climbing ivy
  0x50a875, // 4 lit emerald leaf
  0x6fc28a, // 5 sunlit mint-sage crest
  0x94d8a5, // 6 luminous elven tip
];
const ARCH_MOON_PETAL = [0xb7c6d8, 0xd1dce8, 0xe6edf4, 0xf3f7fa, 0xfbfdff];
const ARCH_MOON_HEART = [0x58e2ce, 0x94f4dc, 0xeaf096];
const ARCH_GLOW_BUD = [0x1aaea8, 0x2fd3c2, 0x52ebd2, 0x8af7dc, 0xc6ffec];

function birchSample(vx, vy, vz, cx, cz) {
  const band = hash2(Math.floor((vx + vz) * 0.5), Math.floor(vy / 5), 401);
  const lenticel = Math.sin(vy * 0.72 + vx * 0.41 + vz * 0.37);
  if (lenticel > 0.88 && band > 0.52) {
    return { color: pick(ARCH_BIRCH_MARK, band), mat: 'timber' };
  }
  return {
    color: pick(ARCH_BIRCH, clamp(0.42 + band * 0.44 + (vy / 110) * 0.14, 0, 0.99)),
    mat: 'timber',
  };
}

function buildMoonflowerBase(g) {
  // Grounded elliptical woodland garden path + moss-banked twin plinth mounds
  for (let z = 6; z < ARCH_DZ - 6; z += 1) {
    for (let x = 6; x < ARCH_DX - 6; x += 1) {
      const nx = (x - ARCH_CX) / 48.0;
      const nz = (z - ARCH_CZ) / 31.0;
      const d2 = nx * nx + nz * nz;
      if (d2 > 0.96) continue;
      const edge = clamp(1 - d2 / 0.96, 0, 1);
      const isCenterPath = Math.abs(x - ARCH_CX) < 19;
      const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 409);

      if (isCenterPath) {
        // Dressed stepping flagstones with softer mossy-sage joints winding through the open archway
        const slabX = Math.floor((x + (Math.floor(z / 9) & 1) * 4) / 8);
        const slabZ = Math.floor(z / 9);
        const joint = ((x + (slabZ & 1) * 4) % 8 === 0) || (z % 9 === 0);
        const sq = hash2(slabX, slabZ, 419);
        for (let y = 0; y <= 2; y += 1) {
          if (y === 2 && joint && q > 0.32) {
            g.set(x, y, z, pick(ARCH_MOSS, clamp(0.45 + q * 0.35, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, pick(joint ? ARCH_STONE : ARCH_ASHLAR, clamp(0.42 + sq * 0.38, 0, 0.99)), joint ? 'stone' : 'ashlar');
          }
        }
      } else {
        // Raised mossy root bank flanking left & right piers (y = 0..5)
        const sideFactor = clamp((Math.abs(x - ARCH_CX) - 19) / 14, 0, 1);
        const h = Math.max(2, Math.round(2.2 + Math.pow(edge, 0.6) * (2.6 + sideFactor * 2.2)));
        for (let y = 0; y <= h; y += 1) {
          if (y < h) {
            g.set(x, y, z, pick(ARCH_SOIL, 0.25 + (y / 6) * 0.45), 'soil');
          } else if (q > 0.2) {
            g.set(x, y, z, pick(ARCH_MOSS, clamp(0.25 + edge * 0.35 + q * 0.32, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, pick(ARCH_STONE, 0.35 + q * 2.0), 'stone');
          }
        }
      }
    }
  }

  // Twin carved pale-moonstone pier plinths (x = cx +- 28) with recessed cerulean-emerald runes!
  for (const side of [-1, 1]) {
    const px = ARCH_CX + side * 28;
    for (let z = ARCH_CZ - 18; z <= ARCH_CZ + 18; z += 1) {
      for (let x = px - 8; x <= px + 8; x += 1) {
        const dx = Math.abs(x - px);
        const dz = Math.abs(z - ARCH_CZ);
        if (dx > 8 || dz > 18) continue;
        for (let y = 0; y <= 14; y += 1) {
          const isStep = y <= 5;
          const isCap = y >= 12;
          if (!isStep && !isCap && (dx > 6 || dz > 16)) continue;
          if (isCap && (dx > 7 || dz > 17)) continue;
          const isRune = !isStep && !isCap && y >= 7 && y <= 10 && dx === 6 && Math.sign(x - px) === -side && (dz === 0 || Math.abs(dz - 9) <= 1);
          if (isRune) {
            g.set(x, y, z, pick(ARCH_GLOW_BUD, 0.68), 'emissive_rune');
          } else {
            const c = pick(isCap ? ARCH_ASHLAR : isStep ? ARCH_STONE : ARCH_ASHLAR, clamp(0.4 + (y / 14) * 0.38 + (hash2(Math.floor(x / 3), Math.floor(z / 3), 431) - 0.5) * 0.22, 0, 0.99));
            g.set(x, y, z, c, isStep ? 'stone' : 'ashlar');
          }
        }
      }
    }
    // Delicate woodland ferns cradling outer plinth flanks
    for (const fzOff of [-22, 22]) {
      const fx = px + side * 6;
      const fz = ARCH_CZ + fzOff;
      const by = findSurfaceY(g, fx, fz, 12, 3);
      for (let f = 0; f < 4; f += 1) {
        const a = (f / 4) * Math.PI * 2 + side * 0.5;
        drawTube(g, [
          [fx, by, fz],
          [fx + Math.cos(a) * 4.5, by + 5, fz + Math.sin(a) * 4.5],
          [fx + Math.cos(a) * 8.2, by + 3, fz + Math.sin(a) * 8.2],
        ], 1.15, 0.9, (vx, vy, vz, dx, dy, dz, r, t) => ({
          color: pick(ARCH_IVY, clamp(0.28 + t * 0.55, 0, 0.99)),
          mat: 'foliage',
        }), { steps: 10, minThick2: true });
      }
    }
  }
}

function addGlowingMoonBud(g, bx, by, bz, len) {
  // 2x2-thick ivy vine anchoring straight up into arch soffit + luminous 3x3 cerulean-emerald teardrop bud!
  const sx = Math.round(bx / 2) * 2;
  const sz = Math.round(bz / 2) * 2;
  for (let i = -3; i <= len; i += 1) {
    const vy = by - i;
    if (vy < 18) break;
    if (i <= 0) {
      safeSet(g, sx, vy, sz, ARCH_IVY[2], 'foliage');
      safeSet(g, sx + 1, vy, sz, ARCH_IVY[2], 'foliage');
      safeSet(g, sx, vy, sz + 1, ARCH_IVY[1], 'foliage');
      safeSet(g, sx + 1, vy, sz + 1, ARCH_IVY[1], 'foliage');
    } else if (i < len - 3) {
      safeSet(g, sx, vy, sz, ARCH_IVY[3], 'foliage');
      safeSet(g, sx + 1, vy, sz, ARCH_IVY[4], 'foliage');
      safeSet(g, sx, vy, sz + 1, ARCH_IVY[2], 'foliage');
    } else {
      // Sculpted luminous cerulean-emerald hanging bud clearly visible from front, rear & 3/4!
      const isCore = i === len - 2 || i === len - 1;
      const c = pick(ARCH_GLOW_BUD, i === len - 1 ? 0.95 : i === len - 2 ? 0.72 : 0.45);
      for (let dz = 0; dz <= 2; dz += 1) {
        for (let dx = 0; dx <= 2; dx += 1) {
          if (!isCore && (dx === 2 || dz === 2)) continue;
          if (dx === 2 && dz === 2 && i === len) continue;
          safeSet(g, sx + dx - 1, vy, sz + dz - 1, c, 'emissive_rune');
        }
      }
    }
  }
}

export function buildSilverwoodsMoonflowerTrellisArch(opts = {}) {
  const g = new VoxelCraftGrid(ARCH_DX, ARCH_DY, ARCH_DZ, {
    voxelSizeMeters: ARCH_VS,
    materialKeys: ARCH_MATS,
  });

  buildMoonflowerBase(g);

  // 4 tall fluted pale-birch elven columns rising from twin plinths (2 front + 2 rear)
  const colZ = [ARCH_CZ - 14, ARCH_CZ + 14];
  for (const side of [-1, 1]) {
    const px = ARCH_CX + side * 28;
    for (const cz of colZ) {
      drawTube(g, [
        [px, 12, cz],
        [px, 34, cz],
        [px - side * 1, 56, cz],
      ], 2.7, 2.3, (vx, vy, vz, dx, dy, dz, r, t, cx) => birchSample(vx, vy, vz, cx, cz), {
        steps: 26,
        fluteAmp: 0.35,
        fluteFreq: 6,
        minThick2: true,
      });
    }
    for (const ly of [24, 38, 50]) {
      drawTube(g, [[px, ly, colZ[0]], [px, ly, colZ[1]]], 1.45, 1.45, (vx, vy, vz) =>
        birchSample(vx, vy, vz, px, ARCH_CZ), { steps: 14, minThick2: true });
    }
    drawTube(g, [[px, 24, colZ[0]], [px, 38, ARCH_CZ], [px, 50, colZ[1]]], 1.25, 1.25, (vx, vy, vz) =>
      birchSample(vx, vy, vz, px, ARCH_CZ), { steps: 18, minThick2: true });
    drawTube(g, [[px, 24, colZ[1]], [px, 38, ARCH_CZ], [px, 50, colZ[0]]], 1.25, 1.25, (vx, vy, vz) =>
      birchSample(vx, vy, vz, px, ARCH_CZ), { steps: 18, minThick2: true });

    for (const cz of colZ) {
      drawTube(g, [
        [px, 56, cz],
        [px + side * 11, 61, cz],
        [px + side * 18, 65, cz],
      ], 2.0, 1.2, (vx, vy, vz) =>
        (vx > ARCH_CX + 43 || vx < ARCH_CX - 43)
          ? { color: pick(ARCH_ENDGRAIN, 0.72), mat: 'endgrain' }
          : birchSample(vx, vy, vz, px, cz), { steps: 16, minThick2: true });
    }
  }

  for (const cz of colZ) {
    for (const side of [-1, 1]) {
      const archPts = [
        [ARCH_CX + side * 27, 54, cz],
        [ARCH_CX + side * 24, 72, cz],
        [ARCH_CX + side * 14, 86, cz],
        [ARCH_CX + side * 4, 95, cz],
        [ARCH_CX, 98, cz],
      ];
      drawTube(g, archPts, 2.5, 2.1, (vx, vy, vz) => birchSample(vx, vy, vz, ARCH_CX, cz), {
        steps: 28,
        minThick2: true,
      });
      const innerPts = [
        [ARCH_CX + side * 27, 46, cz],
        [ARCH_CX + side * 18, 56, cz],
        [ARCH_CX + side * 15, 68, cz],
        [ARCH_CX + side * 20, 77, cz],
      ];
      drawTube(g, innerPts, 1.5, 1.35, (vx, vy, vz) => birchSample(vx, vy, vz, ARCH_CX, cz), {
        steps: 18,
        minThick2: true,
      });
    }
  }

  // Sweeping overhead roof purlins spanning deeper in Z (~2.68m!)
  const purlinCoords = [
    [ARCH_CX - 23, 73],
    [ARCH_CX - 14, 86],
    [ARCH_CX - 5, 94],
    [ARCH_CX, 98],
    [ARCH_CX + 5, 94],
    [ARCH_CX + 14, 86],
    [ARCH_CX + 23, 73],
    [ARCH_CX - 38, 63],
    [ARCH_CX + 38, 63],
  ];
  for (const [rx, ry] of purlinCoords) {
    drawTube(g, [
      [rx, ry, ARCH_CZ - 22],
      [rx, ry, ARCH_CZ],
      [rx, ry, ARCH_CZ + 22],
    ], 1.5, 1.5, (vx, vy, vz) =>
      Math.abs(vz - ARCH_CZ) > 20
        ? { color: pick(ARCH_ENDGRAIN, 0.72), mat: 'endgrain' }
        : birchSample(vx, vy, vz, rx, ARCH_CZ), { steps: 18, minThick2: true });
  }

  // Sculpted pale-birch elven crown finial rising cleanly to ~4.28m
  drawTube(g, [[ARCH_CX, 96, ARCH_CZ], [ARCH_CX, 105, ARCH_CZ]], 2.1, 1.0, (vx, vy, vz, dx, dy, dz, r, t) =>
    t > 0.65 ? { color: pick(ARCH_GLOW_BUD, 0.88), mat: 'emissive_rune' } : birchSample(vx, vy, vz, ARCH_CX, ARCH_CZ), {
    steps: 10,
    minThick2: true,
  });

  // Helical climbing emerald ivy vines spiraling cleanly up all 4 birch piers
  for (const side of [-1, 1]) {
    const px = ARCH_CX + side * 28;
    for (const cz of colZ) {
      const vinePts = [];
      for (let i = 0; i <= 12; i += 1) {
        const t = i / 12;
        const a = t * Math.PI * 3.0 + (side > 0 ? 0 : Math.PI) + (cz > ARCH_CZ ? 1.1 : 0);
        vinePts.push([px + Math.cos(a) * 3.2, 6 + t * 54, cz + Math.sin(a) * 3.2]);
      }
      drawTube(g, vinePts, 1.45, 1.25, (vx, vy, vz, dx, dy, dz, r, t) => ({
        color: pick(ARCH_IVY, clamp(0.24 + t * 0.48 + hash2(vx, vy, 457) * 0.2, 0, 0.99)),
        mat: 'foliage',
      }), { steps: 32, minThick2: true });
    }
  }

  // Continuous lush overlapping emerald ivy mantle draped gracefully over the arch & eaves!
  const ivyPads = [
    [ARCH_CX - 34, 64, ARCH_CZ, 13.5, 6.8, 22.0, 503],
    [ARCH_CX + 34, 64, ARCH_CZ, 13.5, 6.8, 22.0, 509],
    [ARCH_CX - 25, 72, ARCH_CZ, 11.5, 6.8, 21.0, 517],
    [ARCH_CX + 25, 72, ARCH_CZ, 11.5, 6.8, 21.0, 519],
    [ARCH_CX - 17, 81, ARCH_CZ, 12.0, 6.6, 20.5, 521],
    [ARCH_CX + 17, 81, ARCH_CZ, 12.0, 6.6, 20.5, 523],
    [ARCH_CX - 9, 90, ARCH_CZ, 12.5, 6.2, 19.5, 541],
    [ARCH_CX + 9, 90, ARCH_CZ, 12.5, 6.2, 19.5, 547],
    [ARCH_CX, 95, ARCH_CZ, 13.0, 6.4, 19.0, 557],
  ];
  for (const [ix, iy, iz, rx, ry, rz, seed] of ivyPads) {
    stampFoliageCloud(g, ix, iy, iz, rx, ry, rz, ARCH_IVY, {
      seed,
      lobes: 5,
      flatBottom: 0.65,
      skirtR: 0.16,
      blockQ: 3,
      crownBias: iy > 88 ? 0.06 : -0.02,
    });
  }

  // Bold luminous ivory-pearlescent silk moonflowers blossoming across front, rear & shoulders!
  const moonflowers = [
    [ARCH_CX - 32, 66, ARCH_CZ + 19, 3.6],
    [ARCH_CX + 32, 66, ARCH_CZ - 19, 3.6],
    [ARCH_CX - 31, 67, ARCH_CZ - 19, 3.3],
    [ARCH_CX + 31, 67, ARCH_CZ + 19, 3.3],
    [ARCH_CX - 19, 82, ARCH_CZ + 17, 3.6],
    [ARCH_CX + 19, 82, ARCH_CZ - 17, 3.6],
    [ARCH_CX - 18, 83, ARCH_CZ - 17, 3.5],
    [ARCH_CX + 18, 83, ARCH_CZ + 17, 3.5],
    [ARCH_CX - 9, 93, ARCH_CZ + 16, 3.6],
    [ARCH_CX + 9, 93, ARCH_CZ - 16, 3.6],
    [ARCH_CX, 99, ARCH_CZ + 11, 3.4],
    [ARCH_CX, 99, ARCH_CZ - 11, 3.4],
    [ARCH_CX - 26, 32, ARCH_CZ + 17, 2.8],
    [ARCH_CX + 26, 34, ARCH_CZ - 17, 2.8],
    [ARCH_CX + 26, 46, ARCH_CZ + 17, 2.9],
    [ARCH_CX - 26, 46, ARCH_CZ - 17, 2.9],
  ];
  for (let i = 0; i < moonflowers.length; i += 1) {
    const [mx, my, mz, mr] = moonflowers[i];
    stampBlossomCluster(g, mx, my, mz, mr, ARCH_MOON_PETAL, ARCH_MOON_HEART, {
      petals: 5,
      phase: i * 0.9,
      matPetal: 'silk',
      matCenter: 'emissive_rune',
    });
  }

  // Prominent softly glowing cerulean-emerald emissive_rune blossom buds dangling below arch soffit!
  const buds = [
    [ARCH_CX - 34, 58, ARCH_CZ + 12, 12],
    [ARCH_CX - 36, 58, ARCH_CZ - 12, 14],
    [ARCH_CX + 34, 58, ARCH_CZ - 12, 12],
    [ARCH_CX + 36, 58, ARCH_CZ + 12, 14],
    [ARCH_CX - 20, 70, ARCH_CZ + 10, 12],
    [ARCH_CX + 20, 70, ARCH_CZ - 10, 12],
    [ARCH_CX - 10, 82, ARCH_CZ - 8, 10],
    [ARCH_CX + 10, 82, ARCH_CZ + 8, 10],
    [ARCH_CX, 88, ARCH_CZ, 12],
  ];
  for (const [bx, by, bz, len] of buds) {
    const anchorY = findSurfaceY(g, bx, bz, Math.min(ARCH_DY - 1, by + 8), by);
    addGlowingMoonBud(g, bx, Math.max(by, anchorY), bz, len);
  }

  return finalizeGardenGrid(MOONFLOWER_ARCH_ID, g, opts, 'whispering_forest');
}
