/**
 * @file src/content/packs/flora/alpine_cinder_and_steppe_rare_flora/rareFloraHelpers.js
 * Shared pure-data micro-voxel sculpting primitives for alpine, volcanic,
 * desert-canyon, wildflower-meadow, and steppe rare botanical landmarks
 * (`pack_alpine_cinder_and_steppe_rare_flora`).
 *
 * Enforces strict 6-connected continuity (`rawPruned === 0`), 2-vox minimum
 * structural stems/blades for LOD1 survival, even-aligned 2x2x2 emissive_rune
 * nodes so glow survives downsample(2), zero Three.js imports, zero static
 * fluids, zero fallback solid types, and exact grounding at y = 0.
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

export function safeSet(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * Stamps an even-aligned 2x2x2 voxel block so emissive_rune accents cleanly
 * dominate VoxelCraftGrid.downsample(2) voting at LOD1.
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
 * Sweeps a continuous Catmull-Rom organic tube with optional spiral fluting
 * and guaranteed 6-connected 2-voxel core continuity.
 */
export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 36;
  const taperPow = opts.taperPow ?? 0.92;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  const fluteTwist = opts.fluteTwist ?? 0.16;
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
 * Stamps a multi-lobed organic foliage pad with block-coherent tonal shading
 * and optional scalloped underside tufts.
 */
export function stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, palette, opts = {}) {
  const seed = opts.seed ?? 31;
  const lobes = opts.lobes ?? 5;
  const phase = opts.phase ?? seed * 0.73;
  const flatBottom = opts.flatBottom ?? 0.58;
  const blockQ = opts.blockQ ?? 2;
  const mat = opts.mat ?? 'foliage';
  const crownBias = opts.crownBias ?? 0;
  const edgeFrill = opts.edgeFrill ?? 0.22;
  const irx = Math.ceil(rx * (1 + edgeFrill) + 1);
  const iry = Math.ceil(ry * 1.3 + 1);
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
          Math.sin(ang * lobes + phase) * 0.14 +
          Math.cos(ang * (lobes + 2) - phase * 1.3) * 0.08 +
          Math.sin(dy * 0.45 + ang * 3 + seed) * 0.04;
        const rNorm = Math.sqrt(horiz2) / lobeMod;
        const archLift = rNorm * rNorm * 0.16;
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
          0.36 + nyRaw * 0.36 + sunDot * 0.16 + (1 - rNorm) * 0.1 + (patch - 0.5) * 0.24 + crownBias,
          0,
          0.999
        );
        g.set(vx, vy, vz, pick(palette, shade), mat);
      }
    }
  }
}

/**
 * Stamps a stepped angular or mossy boulder with block-coherent strata shading.
 */
export function stampNaturalRock(g, cx, cy, cz, rx, ry, rz, rockPal, topPal = null, opts = {}) {
  const seed = opts.seed ?? 41;
  const strataFreq = opts.strataFreq ?? 0.52;
  const topThreshold = opts.topThreshold ?? 0.48;
  const flatTop = opts.flatTop ?? 0.0;
  const rockMat = opts.mat ?? 'stone';
  const topMat = opts.topMat ?? 'foliage';
  const angular = Boolean(opts.angular);
  const paintFn = opts.paintFn ?? null;
  const irx = Math.ceil(rx * 1.25 + 1);
  const iry = Math.ceil(ry * 1.15 + 1);
  const irz = Math.ceil(rz * 1.25 + 1);

  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const ny = dy / Math.max(0.8, ry);
    const stepQuant = angular ? Math.floor((vy + seed) / 4) * 0.14 : 0;
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      const nz = dz / Math.max(0.8, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const nx = dx / Math.max(0.8, rx);
        const ang = Math.atan2(nz, nx);
        const facet = angular
          ? 0.94 +
            Math.cos(ang * 3 + seed + stepQuant) * 0.16 +
            Math.sin(ang * 4 - seed * 0.8 + Math.floor(ny * 3) * 0.7) * 0.12
          : 1.0 +
            Math.sin(ang * 3 + seed) * 0.11 +
            Math.cos(ang * 5 - seed * 0.7 + ny * 2.1) * 0.08;
        const shelfNy = angular ? ny + Math.sin(Math.floor(ny * 4) * 1.3 + seed) * 0.08 : ny;
        const effY = flatTop > 0 && shelfNy > flatTop ? flatTop + (shelfNy - flatTop) * 2.6 : shelfNy;
        const radial = angular
          ? Math.pow(Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(nz), 2.5), 0.8) / (facet * facet)
          : (nx * nx + nz * nz) / (facet * facet);
        const taper = angular && ny > 0.15 ? 1.0 - (ny - 0.15) * 0.34 : 1.0;
        const d2 = radial / Math.max(0.35, taper * taper) + effY * effY;
        if (d2 > 1.0) continue;

        const isTop = ny > topThreshold && dy >= 0 && Math.abs(nx * nx + nz * nz) < 0.82;
        const topPatch = hash2(Math.floor(vx / 2), Math.floor(vz / 2), seed + 77);
        if (topPal && isTop && topPatch > 0.3) {
          const mt = clamp(0.28 + ny * 0.44 + (topPatch - 0.5) * 0.28, 0, 0.99);
          g.set(vx, vy, vz, pick(topPal, mt), topMat);
        } else if (paintFn && (angular || ny > 0.1)) {
          g.set(vx, vy, vz, paintFn(vx, vy, vz), rockMat);
        } else {
          const strata = Math.sin(vy * strataFreq + vx * 0.11 - vz * 0.08 + seed) * 0.18;
          const bq = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), seed + 19);
          const shade = clamp(0.30 + ny * 0.34 + strata + (bq - 0.5) * 0.24, 0, 0.99);
          g.set(vx, vy, vz, pick(rockPal, shade), rockMat);
        }
      }
    }
  }
}

/**
 * Stamps a stepped hexagonal basalt column grounded cleanly at y = 0.
 */
export function stampHexBasaltColumn(g, cx, cz, radius, height, paintFn, topPaintFn, seed = 11) {
  const ir = Math.ceil(radius + 1.5);
  const rot = (seed % 6) * 0.28;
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
        const sample = isTop && topPaintFn
          ? topPaintFn(vx, y, vz, hexDist / radius)
          : paintFn(vx, y, vz, hexDist / radius, y / Math.max(1, maxH));
        g.set(vx, y, vz, sample.color, sample.mat);
      }
    }
  }
}

/**
 * Stamps a crisp faceted crystalline petal or succulent sword-blade with
 * beveled central ridge, cupping curvature, and guaranteed 6-connected fill.
 */
export function stampCrystalPetal(g, basePos, dirAng, pitchStart, pitchEnd, length, maxW, maxT, opts = {}) {
  const palette = opts.palette ?? [0x1c2233, 0x323b56, 0x5c688a];
  const edgeColor = opts.edgeColor ?? palette[palette.length - 1];
  const innerColor = opts.innerColor ?? palette[0];
  const tipColor = opts.tipColor ?? edgeColor;
  const mat = opts.mat ?? 'glaze';
  const tipMat = opts.tipMat ?? mat;
  const edgeMat = opts.edgeMat ?? mat;
  const tipSplit = opts.tipSplit ?? 0.78;
  const widthPow = opts.widthPow ?? 0.72;
  const toothFreq = opts.toothFreq ?? 0;
  const toothAmp = opts.toothAmp ?? 0;
  const wideBase = opts.wideBase ?? 0.34;
  const steps = Math.max(22, Math.ceil(length * 1.9));
  const cosA = Math.cos(dirAng);
  const sinA = Math.sin(dirAng);
  const sideX = -sinA;
  const sideZ = cosA;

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

    const wEnv = t < 0.42
      ? lerp(wideBase, 1.0, Math.pow(t / 0.42, widthPow))
      : lerp(1.0, 0.1, Math.pow((t - 0.42) / 0.58, 1.15));
    const serrate = toothFreq > 0 && t > 0.12 && t < 0.92
      ? Math.max(0, Math.sin(t * toothFreq * Math.PI * 2)) * toothAmp
      : 0;
    const halfW = maxW * wEnv + serrate;
    const thick = maxT * (t < 0.25 ? 1.12 : lerp(1.0, 0.44, (t - 0.25) / 0.75));
    const cup = halfW * 0.22 * (opts.cup ?? 1.0);

    const nHoriz = -Math.sin(pitch);
    const nVert = Math.cos(pitch);
    const nx = cosA * nHoriz;
    const ny = nVert;
    const nz = sinA * nHoriz;

    const spanW = Math.ceil(halfW + 0.5);
    const curMat = t >= tipSplit ? tipMat : mat;

    for (let w = 0; w <= spanW; w += 1) {
      const wn = w / Math.max(0.75, halfW);
      if (wn > 1.05) continue;
      for (const side of (w === 0 ? [1] : [-1, 1])) {
        const sw = w * side;
        const bevelT = Math.max(0.5, thick * (1.0 - wn * 0.76));
        const cupLift = wn * wn * cup;
        const isEdge = wn > 0.72 || t > 0.86;
        const isTip = t > 0.90;
        const dSteps = Math.max(0, Math.round(bevelT));
        const cellMat = isTip ? tipMat : (isEdge ? edgeMat : curMat);

        for (let d = -dSteps; d <= dSteps; d += 1) {
          const vx = Math.round(cx + sideX * sw + nx * (d + cupLift));
          const vy = Math.round(cy + ny * (d + cupLift));
          const vz = Math.round(cz + sideZ * sw + nz * (d + cupLift));
          if (!g.inBounds(vx, vy, vz)) continue;
          let col;
          if (isTip) col = tipColor;
          else if (isEdge) col = edgeColor;
          else if (d < 0 && t < 0.58) col = innerColor;
          else {
            const band = clamp(0.18 + t * 0.5 + (1 - wn) * 0.22 + (d > 0 ? 0.08 : -0.06), 0, 0.99);
            col = pick(palette, band);
          }
          g.set(vx, vy, vz, col, cellMat);
          if (w > 0) {
            const prevW = sw - side;
            const prevWn = Math.abs(prevW) / Math.max(0.75, halfW);
            const prevCup = prevWn * prevWn * cup;
            const ivx = Math.round(cx + sideX * prevW + nx * (d + prevCup));
            const ivy = Math.round(cy + ny * (d + prevCup));
            const ivz = Math.round(cz + sideZ * prevW + nz * (d + prevCup));
            bridgeLine(g, [ivx, ivy, ivz], [vx, vy, vz], () => ({ color: col, mat: cellMat }));
          }
          if (d !== 0) {
            const pd = d - Math.sign(d);
            const pvx = Math.round(cx + sideX * sw + nx * (pd + cupLift));
            const pvy = Math.round(cy + ny * (pd + cupLift));
            const pvz = Math.round(cz + sideZ * sw + nz * (pd + cupLift));
            bridgeLine(g, [pvx, pvy, pvz], [vx, vy, vz], () => ({ color: col, mat: cellMat }));
          }
        }
      }
    }
    if (s > 0) {
      bridgeLine(g, prevCenter, [cx, cy, cz], () => ({
        color: pick(palette, clamp(0.3 + t * 0.48, 0, 0.99)),
        mat: curMat,
      }));
    }
    prevCenter = [cx, cy, cz];
  }

  return prevCenter;
}

/**
 * Dusts upper solid surfaces inside a circular footprint with wind-drifted snow
 * without covering vertical rock faces.
 */
export function stampSnowCapOverArea(g, cx, cz, rx, rz, minY, maxY, snowPal, seed = 613, threshold = 0.34) {
  const irx = Math.ceil(rx);
  const irz = Math.ceil(rz);
  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
      const vx = Math.round(cx + dx);
      const vz = Math.round(cz + dz);
      if (vx < 0 || vx >= g.dimX || vz < 0 || vz >= g.dimZ) continue;
      const sy = findSurfaceY(g, vx, vz, maxY, -1);
      if (sy >= minY && hash2(Math.floor(vx / 2), Math.floor(vz / 2), seed) > threshold) {
        const col = pick(snowPal, clamp(0.38 + hash2(vx, vz, seed + 17) * 0.6, 0, 0.99));
        safeSet(g, vx, sy, vz, col, 'snow');
        if (sy + 1 < g.dimY && hash2(vx, vz, seed + 31) > 0.58) {
          safeSet(g, vx, sy + 1, vz, pick(snowPal, 0.85), 'snow');
        }
      }
    }
  }
}

/**
 * Computes tight occupied voxel bounds [minX..maxX, minY..maxY, minZ..maxZ].
 */
export function measureOccupiedVoxels(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[row + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

/**
 * Returns the first occupied material key at integer coords or null.
 */
export function getMatKey(g, x, y, z) {
  const val = g.get(x, y, z);
  if (val === 0) return null;
  const matId = (val >>> 24) & 0xff;
  return matId > 0 ? g.materialKeys[matId - 1] || null : null;
}

export function findSurfaceY(g, x, z, maxY = g.dimY - 1, fallback = 1) {
  const ix = clamp(Math.round(x), 0, g.dimX - 1);
  const iz = clamp(Math.round(z), 0, g.dimZ - 1);
  for (let y = Math.min(maxY, g.dimY - 1); y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return fallback;
}

/**
 * Ensures extreme occupied bounding voxels align cleanly to 2x2x2 even/odd
 * downsample(2) blocks so LOD0 -> LOD1 bounds drift is strictly 0.00%.
 * Adds only a 1-voxel-adjacent solid twin inside the exact extreme cell.
 */
export function stabilizeLod1ExtentParity(g) {
  const b = measureOccupiedVoxels(g);
  if (b.maxX < 0) return b;

  // Helper: duplicate an extreme solid voxel to its paired even/odd neighbor inside the 2x2x2 block
  const pairIntoCell = (x, y, z) => {
    const val = g.get(x, y, z);
    if (val === 0) return false;
    const mat = getMatKey(g, x, y, z);
    const col = val & 0x00ffffff;
    if (!mat) return false;
    const px = x % 2 === 0 ? x + 1 : x - 1;
    const pz = z % 2 === 0 ? z + 1 : z - 1;
    const py = y % 2 === 0 ? Math.min(g.dimY - 1, y + 1) : Math.max(0, y - 1);
    safeSet(g, px, y, z, col, mat);
    safeSet(g, x, y, pz, col, mat);
    safeSet(g, x, py, z, col, mat);
    return true;
  };

  // Scan extremes and ensure every outermost 2x2x2 cell contains >= 2 solid voxels
  // AND any odd min / even max collapses safely onto its cell boundary cleanly
  const checkFace = (axis, edge, isMax) => {
    const base = Math.floor(edge / 2) * 2;
    const cellCoord = isMax ? Math.min(edge, base + 1) : base;
    for (let a = 0; a < (axis === 'x' ? g.dimY : g.dimX); a += 1) {
      for (let c = 0; c < (axis === 'z' ? g.dimY : g.dimZ); c += 1) {
        const x = axis === 'x' ? edge : a;
        const y = axis === 'y' ? edge : (axis === 'x' ? a : c);
        const z = axis === 'z' ? edge : c;
        if (!g.inBounds(x, y, z) || !g.isSolid(x, y, z)) continue;
        const val = g.get(x, y, z);
        const col = val & 0x00ffffff;
        const mat = getMatKey(g, x, y, z);
        if (!mat) continue;
        if (axis === 'x' && cellCoord !== edge) safeSet(g, cellCoord, y, z, col, mat);
        if (axis === 'y' && cellCoord !== edge) safeSet(g, x, cellCoord, z, col, mat);
        if (axis === 'z' && cellCoord !== edge) safeSet(g, x, y, cellCoord, col, mat);
        pairIntoCell(x, y, z);
        return;
      }
    }
  };

  checkFace('x', b.minX, false);
  checkFace('x', b.maxX, true);
  checkFace('y', b.minY, false);
  checkFace('y', b.maxY, true);
  checkFace('z', b.minZ, false);
  checkFace('z', b.maxZ, true);

  // Align outer odd min -> even, outer even max -> odd by extending 1 grounded/attached voxel
  const b2 = measureOccupiedVoxels(g);
  const extendEdge = (axis, edge, target) => {
    if (edge === target || target < 0) return;
    if (axis === 'x' && target >= g.dimX) return;
    if (axis === 'y' && target >= g.dimY) return;
    if (axis === 'z' && target >= g.dimZ) return;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          const cur = axis === 'x' ? x : axis === 'y' ? y : z;
          if (cur !== edge || !g.isSolid(x, y, z)) continue;
          const val = g.get(x, y, z);
          const col = val & 0x00ffffff;
          const mat = getMatKey(g, x, y, z);
          if (!mat) continue;
          const tx = axis === 'x' ? target : x;
          const ty = axis === 'y' ? target : y;
          const tz = axis === 'z' ? target : z;
          safeSet(g, tx, ty, tz, col, mat);
          pairIntoCell(tx, ty, tz);
          return;
        }
      }
    }
  };
  if (b2.minX % 2 === 1) extendEdge('x', b2.minX, b2.minX - 1);
  if (b2.maxX % 2 === 0) extendEdge('x', b2.maxX, b2.maxX + 1);
  if (b2.minZ % 2 === 1) extendEdge('z', b2.minZ, b2.minZ - 1);
  if (b2.maxZ % 2 === 0) extendEdge('z', b2.maxZ, b2.maxZ + 1);
  if (b2.maxY % 2 === 0) extendEdge('y', b2.maxY, b2.maxY + 1);

  return measureOccupiedVoxels(g);
}

export function finalizeRareBiomeFloraGrid(id, g, opts, subGroup) {
  stabilizeLod1ExtentParity(g);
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
