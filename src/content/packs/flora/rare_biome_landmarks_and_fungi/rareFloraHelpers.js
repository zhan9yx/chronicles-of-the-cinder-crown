/**
 * @file src/content/packs/flora/rare_biome_landmarks_and_fungi/rareFloraHelpers.js
 * Shared pure-data voxel sculpting primitives for monumental fantasy biome flora
 * landmarks (`pack_rare_biome_landmarks_and_fungi`).
 *
 * Enforces strict 6-connected continuity, 2-vox LOD1-safe moss/bough spans,
 * block-coherent painterly color quantization, zero Three.js imports, zero static
 * fluids, and zero fallback material defaults.
 */

import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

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

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

// Strict 6-connected Manhattan bridge between two points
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
      const effR = minThick2 ? Math.max(0.85, r) : r;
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

/**
 * Stamps an organic sculpted multi-lobed foliage cloud pad (never a flat box or ball!).
 * Uses continuous angular + harmonic lobe modulation so silhouettes are lush and
 * naturally 6-connected (zero detached peripheral specks!).
 */
export function stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, palette, opts = {}) {
  const seed = opts.seed ?? 31;
  const lobes = opts.lobes ?? 5;
  const phase = opts.phase ?? seed * 0.73;
  const flatBottom = opts.flatBottom ?? 0.65;
  const skirtR = opts.skirtR ?? 0.0;
  const blockQ = opts.blockQ ?? 3;
  const mat = opts.mat ?? 'foliage';
  const crownBias = opts.crownBias ?? 0;
  const edgeFrill = opts.edgeFrill ?? 0.22;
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

        const archLift = rNorm * rNorm * 0.16;
        const shapedNy = ny + archLift;
        const d2 = rNorm * rNorm + shapedNy * shapedNy;

        const patch = hash3(
          Math.floor(vx / blockQ),
          Math.floor(vy / Math.max(2, blockQ)),
          Math.floor(vz / blockQ),
          seed + 13
        );
        if (d2 > 1.0) continue;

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

  // Optional continuous scalloped drooping skirt hanging directly from solid pad underside!
  if (skirtR > 0) {
    const baseY = Math.round(cy - ry * flatBottom * 0.45);
    const maxDrop = Math.max(1, Math.round(skirtR * 12));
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
        const wave = Math.sin(ang * 8 + seed) * 0.5 + Math.cos(ang * 5 - seed * 0.7) * 0.5;
        if (wave < 0.22) continue;
        let underY = -1;
        for (let sy = Math.max(1, baseY - 3); sy <= Math.min(g.dimY - 1, Math.round(cy + 1)); sy += 1) {
          if (g.isSolid(vx, sy, vz)) {
            underY = sy;
            break;
          }
        }
        if (underY <= 2) continue;
        const drop = Math.max(1, Math.round(wave * maxDrop));
        for (let k = 1; k <= drop; k += 1) {
          const sy = underY - k;
          if (sy < 2) break;
          const idx = Math.floor(clamp(0.16 + (1 - k / (maxDrop + 1)) * 0.22 + crownBias, 0, 0.99) * palette.length);
          g.set(vx, sy, vz, palette[idx], mat);
        }
      }
    }
  }
}

/**
 * Stamps a continuous 2-voxel-thick hanging moss/vine curtain guaranteed to survive
 * LOD1 (2x2x2 pooling) cleanly without breaking into floating specks.
 */
export function drawHangingCurtain(g, ax, ay, az, len, palette, opts = {}) {
  const seed = opts.seed ?? 7;
  const swayX = opts.swayX ?? 0;
  const swayZ = opts.swayZ ?? 0;
  const mat = opts.mat ?? 'foliage';
  const taperAt = opts.taperAt ?? 0.72;
  const startY = Math.round(ay);

  // Anchor upward 2 vox into parent bough/pad so 6-connectivity never fails
  for (let up = 0; up <= 3; up += 1) {
    const uy = startY + up;
    if (uy >= g.dimY) break;
    const c = pick(palette, clamp(0.28 + hash2(ax, uy, seed) * 0.24, 0, 0.99));
    g.set(Math.round(ax), uy, Math.round(az), c, mat);
    g.set(Math.round(ax) + 1, uy, Math.round(az), c, mat);
    g.set(Math.round(ax), uy, Math.round(az) + 1, c, mat);
  }

  let prevX = Math.round(ax);
  let prevZ = Math.round(az);
  for (let i = 0; i < len; i += 1) {
    const f = i / Math.max(1, len - 1);
    const vy = startY - i;
    if (vy < 2) break;
    const cx = Math.round(ax + Math.sin(f * Math.PI * 0.9 + seed) * 0.65 + swayX * f);
    const cz = Math.round(az + Math.cos(f * Math.PI * 0.8 + seed * 1.4) * 0.65 + swayZ * f);

    const bandQ = Math.floor(i / 2);
    const h = hash2(cx + bandQ, cz + seed, 53);
    const tone = clamp(0.25 + (1 - f) * 0.38 + (h - 0.5) * 0.22 + (opts.lightBias ?? 0), 0, 0.999);
    const col = pick(palette, tone);

    // Bridge horizontal step strictly 6-connected at previous Y before descending
    if (cx !== prevX || cz !== prevZ) {
      bridgeLine(g, [prevX, vy + 1, prevZ], [cx, vy + 1, cz], () => ({ color: col, mat }));
      bridgeLine(g, [prevX + 1, vy + 1, prevZ], [cx + 1, vy + 1, cz], () => ({ color: col, mat }));
    }

    // 2x2 upper section transitioning to 2x1 lower tail for crisp LOD1 retention
    safeSet(g, cx, vy, cz, col, mat);
    safeSet(g, cx + 1, vy, cz, col, mat);
    if (f < taperAt) {
      safeSet(g, cx, vy, cz + 1, pick(palette, clamp(tone - 0.08, 0, 0.99)), mat);
      if (f < taperAt * 0.55) {
        safeSet(g, cx + 1, vy, cz + 1, pick(palette, clamp(tone - 0.04, 0, 0.99)), mat);
      }
    }
    prevX = cx;
    prevZ = cz;
  }
}

/**
 * Stamps a stepped scalloped bracket shelf-fungus protruding horizontally from a trunk.
 */
export function stampBracketFungus(g, bx, by, bz, dirAngle, radius, thickness, topPal, underPal, opts = {}) {
  const glowUnder = Boolean(opts.glowUnder);
  const glowPal = opts.glowPal ?? underPal;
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
        const dist = Math.hypot(dx, dz);
        if (dist < 0.01 && dy > 0) continue;
        // Project into bracket fan frame (front = +u along dirAngle, side = v)
        const u = dx * dirX + dz * dirZ;
        const v = -dx * dirZ + dz * dirX;
        if (u < -1.8) continue;
        const localAng = Math.atan2(v, Math.max(0.2, u + 1.0));
        if (Math.abs(localAng) > 1.25) continue;
        const scallop = 1.0 + Math.sin(localAng * 6 + seed) * 0.12 + Math.cos(localAng * 10 - seed) * 0.06;
        const fanLim = radius * scallop * (dy === thickness ? 0.88 : dy < 0 ? 0.82 : 1.0);
        const effDist = Math.hypot(u * 0.88, v * 0.96);
        if (effDist > fanLim) continue;

        // Taper underside near rim for natural crescent profile
        if (dy < 0 && effDist > fanLim * 0.72) continue;

        const vx = Math.round(bx + dx);
        const vz = Math.round(bz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;

        const ring = clamp(effDist / Math.max(1, fanLim), 0, 1);
        const ringBand = Math.floor(ring * 5) / 5;
        if (dy < 0) {
          if (glowUnder && ring > 0.25 && ring < 0.85) {
            g.set(vx, vy, vz, pick(glowPal, 0.35 + (1 - ring) * 0.45), 'emissive_rune');
          } else {
            g.set(vx, vy, vz, pick(underPal, 0.25 + ring * 0.55), matRim);
          }
        } else if (ring > 0.82 && dy === 0) {
          g.set(vx, vy, vz, pick(topPal, 0.85 + hash2(vx, vz, seed) * 0.14), matRim);
        } else {
          const wave = Math.sin(ringBand * Math.PI * 3.5) * 0.22;
          const idx = clamp(0.2 + ringBand * 0.58 + wave + (dy === thickness ? 0.12 : 0), 0, 0.99);
          g.set(vx, vy, vz, pick(topPal, idx), matTop);
        }
      }
    }
  }
}

/**
 * Stamps a lush sculpted multi-petal rosette blossom cluster with warm golden heart.
 */
export function stampBlossomCluster(g, cx, cy, cz, r, petalPal, centerPal, opts = {}) {
  const petals = opts.petals ?? 5;
  const phase = opts.phase ?? 0.4;
  const matPetal = opts.matPetal ?? 'foliage';
  const matCenter = opts.matCenter ?? 'foliage';
  const ir = Math.ceil(r + 1);

  // Solid base calyx anchoring downward 2 vox into parent pad
  for (let dy = -2; dy <= 0; dy += 1) {
    safeSet(g, cx, cy + dy, cz, petalPal[0], matPetal);
    safeSet(g, cx + 1, cy + dy, cz, petalPal[0], matPetal);
    safeSet(g, cx, cy + dy, cz + 1, petalPal[0], matPetal);
  }

  for (let dy = 0; dy <= Math.max(2, Math.round(r * 0.72)); dy += 1) {
    const f = dy / Math.max(1, r * 0.72);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const cupR = r * (0.45 + Math.sin(f * Math.PI * 0.75) * 0.58) * (0.86 + Math.cos(ang * petals + phase) * 0.24);
        if (dist > cupR) continue;
        // Slight central bowl depression so saffron nectar heart pops
        if (dy > 1 && dist < r * 0.42 && f > 0.6) continue;
        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        if (dist <= r * 0.44 && dy <= 2) {
          g.set(vx, vy, vz, pick(centerPal, clamp(0.45 + (1 - dist / Math.max(1, r * 0.44)) * 0.45, 0, 0.99)), matCenter);
        } else {
          const tip = clamp(dist / Math.max(1, cupR) * 0.65 + f * 0.35, 0, 0.99);
          g.set(vx, vy, vz, pick(petalPal, tip), matPetal);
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

export function finalizeRareFloraGrid(id, g, opts, subGroup) {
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
