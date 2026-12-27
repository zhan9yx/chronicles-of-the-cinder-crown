/**
 * @file src/content/packs/flora/sacred_groves_and_biome_trees/treeSculptHelpers.js
 * Shared pure-data micro-voxel sculpting primitives for regional biome hero trees
 * (`pack_sacred_groves_and_biome_trees`).
 *
 * Guarantees strict 6-connected continuity (`rawPruned === 0`), 2-vox minimum
 * hanging-strand thickness, even-aligned 2x2x2 emissive_rune accents for LOD1
 * survival, thick 2+ vox alpine snow caps, sculpted pinnate palm fronds,
 * zero Three.js imports, zero static fluids, zero fallback solids, and grounded y = 0.
 */

import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.05; // 20 voxels = 1.0 m

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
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

export function normalizeVec(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

export function crossVec(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function safeSet(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * Stamps an even-aligned 2x2x2 voxel block so emissive accents cleanly win
 * VoxelCraftGrid.downsample(2) material voting (`dy === 0 && dz === 0`).
 */
export function stampEvenBlock2(g, x, y, z, color, mat = 'emissive_rune') {
  const ex = Math.floor(x / 2) * 2;
  const ey = Math.floor(y / 2) * 2;
  const ez = Math.floor(z / 2) * 2;
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        if (g.inBounds(ex + dx, ey + dy, ez + dz)) {
          g.set(ex + dx, ey + dy, ez + dz, color, mat);
        }
      }
    }
  }
}

/**
 * Strict 6-connected Manhattan bridge between two integer points.
 */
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

/**
 * Sweeps a continuous Catmull-Rom organic tube with optional spiral fluting,
 * custom radius envelope, and guaranteed 6-connected 2-voxel core continuity.
 */
export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 42;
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
    if (opts.radiusFn) r = opts.radiusFn(t, r, p);
    r = Math.max(minR, r);
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const effR = minThick2 ? Math.max(0.95, r) : r;
    if (effR <= 0.65) {
      const ix = Math.round(cx);
      const iy = Math.max(0, Math.round(cy));
      const iz = Math.round(cz);
      if (g.inBounds(ix, iy, iz)) {
        const s = sampleFn(ix, iy, iz, 0, 0, 0, effR, t, cx, cy, cz);
        if (s) g.set(ix, iy, iz, s.color, s.mat);
      }
    } else {
      const ir = Math.ceil(effR + fluteAmp + 0.6);
      const irY = Math.ceil((effR + fluteAmp * 0.35 + 0.6) * scaleY);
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
            const fluteEnv = opts.fluteDecayFn ? opts.fluteDecayFn(t) : (1 - t * 0.25);
            const flute = fluteAmp > 0
              ? Math.cos(ang * fluteFreq + cy * fluteTwist) * fluteAmp * fluteEnv
              : 0;
            const lim = effR + flute + 0.22;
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
        sampleFn(bx, by, bz, 0, 0, 0, effR, t, cx, cy, cz);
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

/**
 * Stamps a multi-lobed organic foliage cloud pad with scalloped underside skirts
 * and block-coherent color modulation (never random confetti!).
 * Supports optional accent palette blend for two-tone blossoms (e.g. cherry rose + gold).
 */
export function stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, palette, opts = {}) {
  const seed = opts.seed ?? 31;
  const lobes = opts.lobes ?? 5;
  const phase = opts.phase ?? seed * 0.73;
  const flatBottom = opts.flatBottom ?? 0.58;
  const skirtR = opts.skirtR ?? 0.0;
  const blockQ = opts.blockQ ?? 3;
  const mat = opts.mat ?? 'foliage';
  const crownBias = opts.crownBias ?? 0;
  const edgeFrill = opts.edgeFrill ?? 0.22;
  const accentPal = opts.accentPal ?? null;
  const accentThresh = opts.accentThresh ?? 0.62;
  const onlyTopBias = opts.accentTopBias ?? 0.25;
  const irx = Math.ceil(rx * (1 + edgeFrill) + 1);
  const iry = Math.ceil(ry * 1.35 + 1);
  const irz = Math.ceil(rz * (1 + edgeFrill) + 1);

  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const nyRaw = dy / Math.max(1, ry);
    const ny = nyRaw < 0 ? nyRaw / flatBottom : nyRaw;
    if (Math.abs(ny) > 1.2) continue;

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
          Math.sin(ang * lobes + phase) * 0.14 +
          Math.cos(ang * (lobes + 2) - phase * 1.3) * 0.09 +
          Math.sin(dy * 0.45 + ang * 3 + seed) * 0.04;
        const rNorm = Math.sqrt(horiz2) / lobeMod;
        const archLift = rNorm * rNorm * 0.18;
        const shapedNy = ny + archLift;
        if (rNorm * rNorm + shapedNy * shapedNy > 1.0) continue;

        const patch = hash3(
          Math.floor(vx / blockQ),
          Math.floor(vy / Math.max(2, blockQ)),
          Math.floor(vz / blockQ),
          seed + 13
        );
        const sunDot = nx * 0.24 + nz * 0.16;
        const shade = clamp(
          0.40 + nyRaw * 0.36 + sunDot * 0.18 + (1 - rNorm) * 0.08 + (patch - 0.5) * 0.22 + crownBias,
          0,
          0.999
        );
        if (accentPal && nyRaw > onlyTopBias - 0.35) {
          const aScore = patch * 0.68 + Math.max(0, nyRaw) * 0.42 + (rNorm > 0.62 ? 0.14 : 0);
          if (aScore > accentThresh) {
            g.set(vx, vy, vz, pick(accentPal, clamp(0.28 + nyRaw * 0.45 + (patch - 0.5) * 0.2, 0, 0.99)), mat);
            continue;
          }
        }
        g.set(vx, vy, vz, pick(palette, shade), mat);
      }
    }
  }

  if (skirtR > 0) {
    const baseY = Math.round(cy - ry * flatBottom * 0.45);
    const maxDrop = Math.max(1, Math.round(skirtR * 10));
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 1 || vz >= g.dimZ - 1) continue;
      const nz = dz / Math.max(1, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 1 || vx >= g.dimX - 1) continue;
        const nx = dx / Math.max(1, rx);
        const rEst = Math.hypot(nx, nz);
        if (rEst < 0.72 || rEst > 1.18) continue;
        const ang = Math.atan2(nz, nx);
        const w = Math.sin(ang * 8 + seed) * 0.5 + Math.cos(ang * 5 - seed * 0.7) * 0.5;
        if (w < 0.22) continue;
        let underY = -1;
        for (let sy = Math.max(1, baseY - 3); sy <= Math.min(g.dimY - 1, Math.round(cy + 1)); sy += 1) {
          if (g.isSolid(vx, sy, vz)) {
            underY = sy;
            break;
          }
        }
        if (underY <= 2) continue;
        const drop = Math.max(1, Math.round(w * maxDrop));
        for (let k = 1; k <= drop; k += 1) {
          const sy = underY - k;
          if (sy < 2) break;
          const idx = Math.floor(clamp(0.14 + (1 - k / (maxDrop + 1)) * 0.24 + crownBias, 0, 0.99) * palette.length);
          g.set(vx, sy, vz, palette[idx], mat);
        }
      }
    }
  }
}

/**
 * Stamps a crisp 2-vox-thick hanging foliage/moss/blossom curtain anchored strictly
 * upward into solid parent canopy voxels. Optionally finishes in an even-aligned
 * 2x2x2 `emissive_rune` node (marsh-spore or blossom lantern) for LOD0+LOD1 survival.
 */
export function drawHangingCurtain2(g, ax, ay, az, len, leafPal, opts = {}) {
  const seed = opts.seed ?? 7;
  const swayX = opts.swayX ?? 0;
  const swayZ = opts.swayZ ?? 0;
  const mat = opts.mat ?? 'foliage';
  const tipMat = opts.tipMat ?? mat;
  const tipSplit = opts.tipSplit ?? 1.1;
  const anchorUp = opts.anchorUp ?? 5;
  const minY = opts.minY ?? 5;
  const hasPod = Boolean(opts.hasPod);
  const podPal = opts.podPal ?? [0x4de8a4, 0x9effc4, 0xd8fff0];
  const calyxPal = opts.calyxPal ?? leafPal;
  const calyxMat = opts.calyxMat ?? 'silk';
  const startY = Math.round(ay);

  // Anchor strongly upward into parent bough/canopy pad (2x2 solid overlap)
  for (let up = 0; up <= anchorUp; up += 1) {
    const uy = startY + up;
    if (uy >= g.dimY) break;
    const c = pick(leafPal, clamp(0.24 + hash2(ax, uy, seed) * 0.28, 0, 0.99));
    safeSet(g, ax, uy, az, c, mat);
    safeSet(g, ax + 1, uy, az, c, mat);
    safeSet(g, ax, uy, az + 1, c, mat);
    safeSet(g, ax + 1, uy, az + 1, c, mat);
  }

  let prevX = Math.round(ax);
  let prevZ = Math.round(az);
  let endX = prevX;
  let endY = startY;
  let endZ = prevZ;

  for (let i = 0; i < len; i += 1) {
    const f = i / Math.max(1, len - 1);
    const vy = startY - i;
    if (vy < minY) break;
    const cx = Math.round(ax + Math.sin(f * Math.PI * 0.9 + seed) * 0.65 + swayX * f);
    const cz = Math.round(az + Math.cos(f * Math.PI * 0.75 + seed * 1.1) * 0.65 + swayZ * f);
    const bandQ = Math.floor(i / 3);
    const tone = clamp(0.24 + (1 - f) * 0.38 + (hash2(cx + bandQ, cz + seed, 61) - 0.5) * 0.22, 0, 0.99);
    const curMat = f >= tipSplit ? tipMat : mat;
    const col = pick(leafPal, tone);

    if (cx !== prevX || cz !== prevZ) {
      bridgeLine(g, [prevX, vy + 1, prevZ], [cx, vy + 1, cz], () => ({ color: col, mat: curMat }));
      bridgeLine(g, [prevX + 1, vy + 1, prevZ], [cx + 1, vy + 1, cz], () => ({ color: col, mat: curMat }));
      bridgeLine(g, [prevX, vy + 1, prevZ + 1], [cx, vy + 1, cz + 1], () => ({ color: col, mat: curMat }));
    }

    safeSet(g, cx, vy, cz, col, curMat);
    safeSet(g, cx + 1, vy, cz, col, curMat);
    if (f < 0.85 || hasPod) {
      safeSet(g, cx, vy, cz + 1, pick(leafPal, clamp(tone + 0.08, 0, 0.99)), curMat);
      safeSet(g, cx + 1, vy, cz + 1, pick(leafPal, clamp(tone + 0.14, 0, 0.99)), curMat);
    }
    prevX = cx;
    prevZ = cz;
    endX = cx;
    endY = vy;
    endZ = cz;
  }

  if (hasPod && endY >= minY + 1) {
    const px = Math.floor(endX / 2) * 2;
    const py = Math.floor((endY - 1) / 2) * 2;
    const pz = Math.floor(endZ / 2) * 2;
    bridgeLine(g, [endX, endY, endZ], [px, py + 2, pz], () => ({ color: calyxPal[0], mat }));
    bridgeLine(g, [endX + 1, endY, endZ + 1], [px + 1, py + 2, pz + 1], () => ({ color: calyxPal[1], mat }));
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        safeSet(g, px + dx, py + 2, pz + dz, pick(calyxPal, 0.55 + (dx + dz) * 0.18), calyxMat);
      }
    }
    stampEvenBlock2(g, px, py, pz, podPal[1], 'emissive_rune');
    // Second lower glowing tip row on even boundary if space permits
    if (py - 2 >= minY - 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          safeSet(g, px + dx, py - 1, pz + dz, podPal[2], 'emissive_rune');
          safeSet(g, px + dx, py, pz + dz, podPal[1], 'emissive_rune');
          safeSet(g, px + dx, py + 1, pz + dz, podPal[0], 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Blankets thick sculpted alpine snow caps (`>= 2` vox thick vertically so snow
 * survives LOD1 downsample(2) cleanly) onto upward-facing solid foliage/stone voxels.
 */
export function stampSnowCapPass(g, bounds, snowPal, opts = {}) {
  const {
    minX = 0, maxX = g.dimX - 1,
    minY = 4, maxY = g.dimY - 2,
    minZ = 0, maxZ = g.dimZ - 1,
  } = bounds;
  const minThick = opts.minThick ?? 2;
  const maxThick = opts.maxThick ?? 3;
  const windX = opts.windX ?? 0.65;
  const windZ = opts.windZ ?? 0.35;
  const seed = opts.seed ?? 43;
  const blockQ = opts.blockQ ?? 3;
  const patchThreshold = opts.patchThreshold ?? -1;
  const foliageOnly = Boolean(opts.foliageOnly);
  const foliageId = g._matIndexByKey.get('foliage') ?? -1;
  const stoneId = g._matIndexByKey.get('stone') ?? -1;
  const ashlarId = g._matIndexByKey.get('ashlar') ?? -1;
  const snowMat = opts.mat ?? 'snow';

  const hits = [];
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      // Find topmost exposed solid surfaces inside vertical span
      let openCount = 0;
      for (let y = Math.min(maxY, g.dimY - 2); y >= Math.max(1, minY); y -= 1) {
        const cell = g.get(x, y, z);
        if (cell === 0) {
          openCount += 1;
          continue;
        }
        const matId = (cell >>> 24) & 0xff;
        const allowed = foliageOnly
          ? matId === foliageId
          : (matId === foliageId || matId === stoneId || matId === ashlarId);
        if (allowed && openCount >= 3) {
          hits.push([x, y, z, openCount]);
        }
        openCount = 0;
      }
    }
  }

  for (let i = 0; i < hits.length; i += 1) {
    const [x, y, z, openAbove] = hits[i];
    const patch = hash2(Math.floor(x / blockQ), Math.floor(z / blockQ), seed);
    const edgeWave = Math.sin(x * 0.14 + z * 0.11 + y * 0.08) * 0.14;
    const windBias = (x - g.dimX * 0.5) * 0.008 * windX + (z - g.dimZ * 0.5) * 0.008 * windZ;
    if (patchThreshold > -0.5 && (patch + edgeWave + windBias) < patchThreshold) continue;
    const slopeCheck =
      (g.isSolid(x + 1, y + 1, z) ? 1 : 0) +
      (g.isSolid(x - 1, y + 1, z) ? 1 : 0) +
      (g.isSolid(x, y + 1, z + 1) ? 1 : 0) +
      (g.isSolid(x, y + 1, z - 1) ? 1 : 0);
    if (slopeCheck >= 3) continue; // deep concave pocket — keep dark shadow crevice
    const rawThick = lerp(minThick, maxThick, clamp(0.45 + patch * 0.55 - slopeCheck * 0.14 + windBias, 0, 1));
    const thick = Math.max(minThick, Math.min(openAbove - 1, Math.round(rawThick)));
    // Block-quantized color keeps greedy-meshed snow pads ultra-crisp and lean in vertex count
    const baseSnowCol = pick(snowPal, clamp(0.32 + patch * 0.55, 0, 0.99));
    const topSnowCol = pick(snowPal, clamp(0.72 + patch * 0.27, 0, 0.99));
    const topTarget = Math.min(g.dimY - 1, y + thick);
    for (let sy = y; sy <= topTarget; sy += 1) {
      if (sy === y && opts.preserveUnderColor) continue;
      g.set(x, sy, z, sy === topTarget ? topSnowCol : baseSnowCol, snowMat);
    }
  }
}

/**
 * Stamps a sweeping arched pinnate palm frond with woody golden-olive rachis
 * and sculpted V-folded feather leaflet blades (100% 6-connected to rachis).
 */
export function stampPalmFrond(g, basePos, dirAng, elevStart, elevEnd, length, maxW, rachisPal, leafPal, opts = {}) {
  const steps = Math.max(46, Math.ceil(length * 1.45));
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const sideX = -sinA;
  const sideZ = cosA;
  const seed = opts.seed ?? 17;
  const archPow = opts.archPow ?? 1.45;
  const leafletStep = opts.leafletStep ?? 3;
  const twist = opts.twist ?? 0;

  let cx = basePos[0];
  let cy = basePos[1];
  let cz = basePos[2];
  const stepLen = length / steps;
  let prev = [cx, cy, cz];

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const pitch = lerp(elevStart, elevEnd, Math.pow(t, archPow));
    if (s > 0) {
      cx += cosA * Math.cos(pitch) * stepLen;
      cy += Math.sin(pitch) * stepLen;
      cz += sinA * Math.cos(pitch) * stepLen;
    }

    // Thick woody central rachis (2+ vox thick along inner 70% for solid LOD1 silhouette)
    const rachisR = lerp(1.55, 0.72, t);
    const rachisMat = t < 0.34 ? 'endgrain' : 'timber';
    const rachisCol = pick(rachisPal, clamp(0.18 + t * 0.62, 0, 0.99));
    const ir = Math.ceil(rachisR);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= rachisR * rachisR + 0.12) {
            safeSet(g, cx + dx, cy + dy, cz + dz, rachisCol, rachisMat);
          }
        }
      }
    }
    if (s > 0) {
      bridgeLine(g, prev, [cx, cy, cz], () => ({ color: rachisCol, mat: rachisMat }));
      bridgeLine(g, [prev[0], prev[1] + 1, prev[2]], [cx, cy + 1, cz], () => ({ color: rachisCol, mat: rachisMat }));
    }

    // Feather leaflet ribbons radiating V-outward & drooping gracefully along both sides
    if (t >= 0.14 && t <= 0.99 && s % Math.max(1, Math.round(leafletStep * 0.6)) === 0) {
      const spanEnv = Math.sin(Math.pow((t - 0.14) / 0.85, 0.72) * Math.PI);
      const bladeLen = Math.max(2.6, maxW * spanEnv * (0.92 + Math.sin(s * 0.7 + seed) * 0.14));
      const bSteps = Math.max(4, Math.ceil(bladeLen));
      for (const side of [-1, 1]) {
        let lpPrev = [cx, cy, cz];
        for (let b = 1; b <= bSteps; b += 1) {
          const bf = b / bSteps;
          // Sweep slightly forward toward frond tip and droop gently into V-arch
          const fwd = bf * bladeLen * lerp(0.55, 0.34, bf);
          const lat = bf * bladeLen * 0.86 * side;
          const droop = -bf * bf * (bladeLen * 0.54) + Math.sin(bf * Math.PI) * 1.1 + side * twist * bf * 1.4;
          const lx = cx + cosA * fwd + sideX * lat;
          const ly = cy + droop;
          const lz = cz + sinA * fwd + sideZ * lat;
          const shade = clamp(0.18 + (1 - bf * 0.45) * 0.42 + (t * 0.24) + (side > 0 ? 0.08 : -0.06), 0, 0.99);
          const lCol = pick(leafPal, shade);
          // 6-connect every leaflet step directly along its ribbon & give 2-vox height on inner 65%
          bridgeLine(g, lpPrev, [lx, ly, lz], () => ({ color: lCol, mat: 'foliage' }));
          if (bf < 0.75) {
            bridgeLine(g, [lpPrev[0], lpPrev[1] + 1, lpPrev[2]], [lx, ly + 1, lz], () => ({
              color: pick(leafPal, clamp(shade + 0.12, 0, 0.99)),
              mat: 'foliage',
            }));
          }
          if (bf < 0.5 && t > 0.22 && t < 0.86) {
            safeSet(g, lx + cosA * 0.8, ly, lz + sinA * 0.8, pick(leafPal, clamp(shade - 0.12, 0, 0.99)), 'foliage');
          }
          lpPrev = [lx, ly, lz];
        }
      }
    }

    prev = [cx, cy, cz];
  }
  return prev;
}

/**
 * Stamps a hanging golden-amber date fruit cluster suspended solidly from a curved
 * woody stalk anchored inside the palm crownshaft.
 */
export function stampDateCluster(g, anchor, dirAng, outDist, dropLen, stalkPal, datePal, opts = {}) {
  const seed = opts.seed ?? 13;
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const midX = anchor[0] + cosA * outDist * 0.65;
  const midY = anchor[1] + 1.5;
  const midZ = anchor[2] + sinA * outDist * 0.65;
  const tipX = anchor[0] + cosA * outDist;
  const tipY = anchor[1] - dropLen * 0.42;
  const tipZ = anchor[2] + sinA * outDist;

  // Curved golden-orange stalk
  drawTube(g, [anchor, [midX, midY, midZ], [tipX, tipY, tipZ]], 1.4, 1.0, (vx, vy, vz, dx, dy, dz, r, t) => ({
    color: pick(stalkPal, clamp(0.25 + t * 0.55, 0, 0.99)),
    mat: 'endgrain',
  }), { steps: 18, minThick2: true });

  // 5 drooping braided date fruit strands ending in plump amber-gold drupes (`glaze`)
  const strands = opts.strands ?? 5;
  for (let i = 0; i < strands; i += 1) {
    const ang = dirAng + (i - (strands - 1) / 2) * 0.56;
    const spread = 2.0 + (i % 2) * 1.4;
    const sDrop = dropLen * (0.62 + hash2(i, seed, 41) * 0.42);
    const sx = tipX + Math.cos(ang) * spread;
    const sz = tipZ + Math.sin(ang) * spread;
    const sy = tipY - sDrop;
    bridgeLine(g, [tipX, tipY, tipZ], [sx, tipY - 1.5, sz], () => ({ color: stalkPal[1], mat: 'endgrain' }));
    bridgeLine(g, [tipX + 1, tipY, tipZ], [sx + 1, tipY - 1.5, sz], () => ({ color: stalkPal[0], mat: 'endgrain' }));

    const steps = Math.max(4, Math.round(sDrop * 0.55));
    let prevP = [sx, tipY - 1.5, sz];
    for (let k = 0; k <= steps; k += 1) {
      const f = k / steps;
      const px = Math.round(sx + Math.sin(f * 2.2 + i) * 0.6);
      const py = Math.round(lerp(tipY - 1.5, sy, f));
      const pz = Math.round(sz + Math.cos(f * 2.0 + i) * 0.6);
      bridgeLine(g, prevP, [px, py, pz], () => ({ color: stalkPal[0], mat: 'timber' }));
      // 2x2x2 plump glossy date cluster node
      const col = pick(datePal, clamp(0.18 + hash2(i, k, seed + 7) * 0.72 + (1 - f) * 0.14, 0, 0.99));
      safeSet(g, px, py, pz, col, 'glaze');
      safeSet(g, px + 1, py, pz, col, 'glaze');
      safeSet(g, px, py - 1, pz, col, 'glaze');
      safeSet(g, px + 1, py - 1, pz, pick(datePal, clamp(0.45 + f * 0.4, 0, 0.99)), 'glaze');
      safeSet(g, px, py, pz + 1, col, 'glaze');
      prevP = [px, py, pz];
    }
  }
}

/**
 * Stamps a stepped scalloped bracket shelf-fungus protruding horizontally from a trunk.
 */
export function stampBracketFungus(g, bx, by, bz, dirAngle, radius, thickness, topPal, underPal, opts = {}) {
  const matTop = opts.matTop ?? 'timber';
  const matRim = opts.matRim ?? 'endgrain';
  const dirX = Math.cos(dirAngle);
  const dirZ = Math.sin(dirAngle);
  const ir = Math.ceil(radius + 2);
  const seed = opts.seed ?? 19;

  for (let dy = -1; dy <= thickness; dy += 1) {
    const vy = Math.round(by + dy);
    if (vy < 1 || vy >= g.dimY) continue;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const u = dx * dirX + dz * dirZ;
        const v = -dx * dirZ + dz * dirX;
        if (u < -2.2) continue;
        const localAng = Math.atan2(v, Math.max(0.2, u + 1.0));
        if (Math.abs(localAng) > 1.28) continue;
        const scallop = 1.0 + Math.sin(localAng * 6 + seed) * 0.12 + Math.cos(localAng * 10 - seed) * 0.06;
        const fanLim = radius * scallop * (dy === thickness ? 0.86 : dy < 0 ? 0.78 : 1.0);
        const effDist = Math.hypot(u * 0.88, v * 0.96);
        if (effDist > fanLim) continue;
        if (dy < 0 && effDist > fanLim * 0.72) continue;

        const vx = Math.round(bx + dx);
        const vz = Math.round(bz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        const ring = clamp(effDist / Math.max(1, fanLim), 0, 1);
        const ringBand = Math.floor(ring * 5) / 5;
        if (dy < 0) {
          g.set(vx, vy, vz, pick(underPal, 0.25 + ring * 0.55), matRim);
        } else if (ring > 0.82 && dy === 0) {
          g.set(vx, vy, vz, pick(topPal, 0.85 + hash2(vx, vz, seed) * 0.14), matRim);
        } else {
          const w = Math.sin(ringBand * Math.PI * 3.5) * 0.2;
          g.set(vx, vy, vz, pick(topPal, clamp(0.2 + ringBand * 0.58 + w + (dy === thickness ? 0.12 : 0), 0, 0.99)), matTop);
        }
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

export function finalizeBiomeTreeGrid(id, g, opts, subGroup) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(id, g, opts, {
    category: 'flora',
    subGroup,
    dryShell: true,
    forbidStaticWater: true,
    rawPruned,
    droppedVoxels: rawPruned,
    fluidContainers: [],
    fluidSources: [],
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.dryShell = true;
  }
  return handle;
}
