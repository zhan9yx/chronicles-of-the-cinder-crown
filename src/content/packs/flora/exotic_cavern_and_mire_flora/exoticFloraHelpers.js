/**
 * @file src/content/packs/flora/exotic_cavern_and_mire_flora/exoticFloraHelpers.js
 * Shared pure-data voxel sculpting primitives for exotic cavern, mire, volcanic,
 * prehistoric-fern, and alpine crystal-botanical flora landmarks
 * (`pack_exotic_cavern_and_mire_flora`).
 *
 * Enforces strict 6-connected continuity, 2-vox minimum hanging/stem thickness,
 * even-aligned 2x2 emissive_rune accents for LOD1 (downsample step=2) survival,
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
 * Stamps an even-aligned 2x2x2 voxel block anchored at floor(x/2)*2, etc.,
 * ensuring emissive accents survive VoxelCraftGrid.downsample(2) cleanly at LOD1.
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
    if (opts.radiusFn) r = opts.radiusFn(t, r);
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
      const ir = Math.ceil(effR + fluteAmp + 0.5);
      const irY = Math.ceil((effR + fluteAmp * 0.35 + 0.5) * scaleY);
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
              ? Math.cos(ang * fluteFreq + cy * fluteTwist) * fluteAmp * (1 - t * 0.25)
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
 */
export function stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, palette, opts = {}) {
  const seed = opts.seed ?? 31;
  const lobes = opts.lobes ?? 5;
  const phase = opts.phase ?? seed * 0.73;
  const flatBottom = opts.flatBottom ?? 0.62;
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

/**
 * Stamps a crisp 2-vox-thick hanging willow frond curtain anchored strictly upward
 * into solid canopy voxels and optionally ending in an even-aligned 2x2x2+ glowing
 * nectar pod (`emissive_rune`) so both LOD0 and LOD1 stay continuous and luminous.
 */
export function drawWillowFrondWithPod(g, ax, ay, az, len, leafPal, opts = {}) {
  const seed = opts.seed ?? 7;
  const swayX = opts.swayX ?? 0;
  const swayZ = opts.swayZ ?? 0;
  const mat = opts.mat ?? 'foliage';
  const hasPod = opts.hasPod !== false;
  const calyxPal = opts.calyxPal ?? leafPal;
  const podPal = opts.podPal ?? [0x76e8a6, 0xccf486, 0xfff0a4];
  const startY = Math.round(ay);

  // Anchor strongly upward into parent canopy pad
  for (let up = 0; up <= 4; up += 1) {
    const uy = startY + up;
    if (uy >= g.dimY) break;
    const c = pick(leafPal, clamp(0.24 + hash2(ax, uy, seed) * 0.26, 0, 0.99));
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
    if (vy < 4) break;
    const cx = Math.round(ax + Math.sin(f * Math.PI * 0.85 + seed) * 0.75 + swayX * f);
    const cz = Math.round(az + Math.cos(f * Math.PI * 0.75 + seed * 1.2) * 0.75 + swayZ * f);
    const bandQ = Math.floor(i / 3);
    const tone = clamp(0.22 + (1 - f) * 0.36 + (hash2(cx + bandQ, cz + seed, 61) - 0.5) * 0.22, 0, 0.99);
    const col = pick(leafPal, tone);

    if (cx !== prevX || cz !== prevZ) {
      bridgeLine(g, [prevX, vy + 1, prevZ], [cx, vy + 1, cz], () => ({ color: col, mat }));
      bridgeLine(g, [prevX + 1, vy + 1, prevZ], [cx + 1, vy + 1, cz], () => ({ color: col, mat }));
      bridgeLine(g, [prevX, vy + 1, prevZ + 1], [cx, vy + 1, cz + 1], () => ({ color: col, mat }));
    }

    safeSet(g, cx, vy, cz, col, mat);
    safeSet(g, cx + 1, vy, cz, col, mat);
    if (f < 0.8 || hasPod) {
      safeSet(g, cx, vy, cz + 1, pick(leafPal, clamp(tone + 0.08, 0, 0.99)), mat);
      safeSet(g, cx + 1, vy, cz + 1, pick(leafPal, clamp(tone + 0.14, 0, 0.99)), mat);
    }
    prevX = cx;
    prevZ = cz;
    endX = cx;
    endY = vy;
    endZ = cz;
  }

  if (hasPod && endY >= 6) {
    // Snap pod anchor strictly to even (2k) voxel grid so LOD1 downsample preserves the whole glowing bulb
    const px = Math.floor(endX / 2) * 2;
    const py = Math.floor((endY - 1) / 2) * 2;
    const pz = Math.floor(endZ / 2) * 2;
    // Bridge frond end to even pod calyx with strict 6-connected overlap
    bridgeLine(g, [endX, endY, endZ], [px, py + 2, pz], () => ({ color: calyxPal[0], mat: 'foliage' }));
    bridgeLine(g, [endX, endY, endZ], [px + 1, py + 2, pz + 1], () => ({ color: calyxPal[1], mat: 'foliage' }));
    // Calyx silk/foliage crown cap wrapping top of glowing nectar pod
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        safeSet(g, px + dx, py + 2, pz + dz, pick(calyxPal, 0.55 + (dx + dz) * 0.18), 'silk');
      }
    }
    // Glowing golden-jade teardrop pod (4 voxels high on exact even 2x2 footprint)
    for (let dy = -2; dy <= 1; dy += 1) {
      const col = dy <= -2 ? podPal[2] : dy === -1 ? podPal[1] : podPal[0];
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          safeSet(g, px + dx, py + dy, pz + dz, col, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Stamps a crisp faceted crystalline petal blade (diamond/hex cross-section with
 * beveled central ridge and upward curve) for obsidian crystal blooms and ice lotuses.
 */
export function stampCrystalPetal(g, basePos, dirAng, pitchStart, pitchEnd, length, maxW, maxT, opts = {}) {
  const palette = opts.palette ?? [0x1c2233, 0x323b56, 0x5c688a];
  const edgeColor = opts.edgeColor ?? palette[palette.length - 1];
  const innerColor = opts.innerColor ?? palette[0];
  const mat = opts.mat ?? 'glaze';
  const tipMat = opts.tipMat ?? mat;
  const tipSplit = opts.tipSplit ?? 0.72;
  const widthPow = opts.widthPow ?? 0.72;
  const steps = Math.max(24, Math.ceil(length * 1.9));
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const sideX = -sinA;
  const sideZ = cosA;

  // Build swept centerline along arc curving upward/outward
  let cx = basePos[0];
  let cy = basePos[1];
  let cz = basePos[2];
  const stepLen = length / steps;
  let prevCenter = [cx, cy, cz];

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const pitch = lerp(pitchStart, pitchEnd, Math.pow(t, 0.85));
    const horizStep = Math.cos(pitch) * stepLen;
    const vertStep = Math.sin(pitch) * stepLen;
    if (s > 0) {
      cx += cosA * horizStep;
      cy += vertStep;
      cz += sinA * horizStep;
    }

    // Diamond-lanceolate width profile: wide shoulder around t=0.45, crisp faceted spear tip
    const wEnv = t < 0.45
      ? lerp(0.32, 1.0, Math.pow(t / 0.45, widthPow))
      : lerp(1.0, 0.08, Math.pow((t - 0.45) / 0.55, 1.15));
    const halfW = maxW * wEnv;
    const thick = maxT * (t < 0.25 ? 1.1 : lerp(1.0, 0.42, (t - 0.25) / 0.75));
    const cup = halfW * 0.22 * (opts.cup ?? 1.0);

    // Outward normal perpendicular to tangent (for thickness & bevel)
    const nHoriz = -Math.sin(pitch);
    const nVert = Math.cos(pitch);
    const nx = cosA * nHoriz;
    const ny = nVert;
    const nz = sinA * nHoriz;

    const spanW = Math.ceil(halfW + 0.5);
    const curMat = t >= tipSplit ? tipMat : mat;

    for (let w = 0; w <= spanW; w += 1) {
      const wn = w / Math.max(0.75, halfW);
      if (wn > 1.04) continue;
      for (const side of (w === 0 ? [1] : [-1, 1])) {
        const sw = w * side;
        const bevelT = Math.max(0.5, thick * (1.0 - wn * 0.78));
        const cupLift = wn * wn * cup;
        const isEdge = wn > 0.72 || t > 0.84;
        const dSteps = Math.max(0, Math.round(bevelT));

        for (let d = -dSteps; d <= dSteps; d += 1) {
          const vx = Math.round(cx + sideX * sw + nx * (d + cupLift));
          const vy = Math.round(cy + ny * (d + cupLift));
          const vz = Math.round(cz + sideZ * sw + nz * (d + cupLift));
          if (!g.inBounds(vx, vy, vz)) continue;
          let col;
          if (isEdge) col = edgeColor;
          else if (d < 0 && t < 0.6) col = innerColor;
          else {
            const band = clamp(0.18 + t * 0.52 + (1 - wn) * 0.22 + (d > 0 ? 0.08 : -0.06), 0, 0.99);
            col = pick(palette, band);
          }
          g.set(vx, vy, vz, col, curMat);
          // 6-connect every lateral bevel voxel directly to its inward neighbor AND adjacent depth step
          if (w > 0) {
            const prevW = sw - side;
            const prevWn = Math.abs(prevW) / Math.max(0.75, halfW);
            const prevCup = prevWn * prevWn * cup;
            const ivx = Math.round(cx + sideX * prevW + nx * (d + prevCup));
            const ivy = Math.round(cy + ny * (d + prevCup));
            const ivz = Math.round(cz + sideZ * prevW + nz * (d + prevCup));
            bridgeLine(g, [ivx, ivy, ivz], [vx, vy, vz], () => ({ color: col, mat: curMat }));
          }
          if (d !== 0) {
            const pd = d - Math.sign(d);
            const pvx = Math.round(cx + sideX * sw + nx * (pd + cupLift));
            const pvy = Math.round(cy + ny * (pd + cupLift));
            const pvz = Math.round(cz + sideZ * sw + nz * (pd + cupLift));
            bridgeLine(g, [pvx, pvy, pvz], [vx, vy, vz], () => ({ color: col, mat: curMat }));
          }
        }
      }
    }
    // Bridge the outer edge smoothly back along sweep axis so thin tips stay 6-connected
    if (s > 0) {
      bridgeLine(g, prevCenter, [cx, cy, cz], () => ({
        color: pick(palette, clamp(0.3 + t * 0.5, 0, 0.99)),
        mat: curMat,
      }));
    }
    prevCenter = [cx, cy, cz];
  }

  return prevCenter;
}

/**
 * Stamps a stepped hexagonal stone basalt column buttress grounded cleanly at y = 0.
 */
export function stampHexBasaltColumn(g, cx, cz, radius, height, paintFn, topPaintFn, seed = 11) {
  const ir = Math.ceil(radius + 1.5);
  const rot = (seed % 6) * 0.26;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const rx = dx * cr - dz * sr;
      const rz = dx * sr + dz * cr;
      const hexDist = Math.max(Math.abs(rz), Math.abs(rx) * 0.866025 + Math.abs(rz) * 0.5);
      if (hexDist > radius) continue;
      const vx = Math.round(cx + dx);
      const vz = Math.round(cz + dz);
      if (vx < 0 || vx >= g.dimX || vz < 0 || vz >= g.dimZ) continue;
      const bevelDrop = hexDist > radius - 0.85 ? 1 : 0;
      const maxH = Math.max(1, Math.round(height - bevelDrop));
      for (let y = 0; y <= maxH; y += 1) {
        const isTop = y >= maxH - 1;
        const sample = isTop && topPaintFn ? topPaintFn(vx, y, vz, hexDist / radius) : paintFn(vx, y, vz, hexDist / radius, y / Math.max(1, maxH));
        g.set(vx, y, vz, sample.color, sample.mat);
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

export function finalizeExoticFloraGrid(id, g, opts, subGroup) {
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
