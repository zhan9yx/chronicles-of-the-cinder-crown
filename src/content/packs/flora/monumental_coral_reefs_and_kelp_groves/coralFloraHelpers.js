/**
 * @file src/content/packs/flora/monumental_coral_reefs_and_kelp_groves/coralFloraHelpers.js
 * Shared pure-data micro-voxel sculpting primitives for coastal reef coral arches,
 * dry sea-anemone basins, giant kelp ribbon canopies, fluted pearl/nautilus grottos,
 * and subterranean salt-karst brine blooms
 * (`pack_monumental_coral_reefs_and_kelp_groves`).
 *
 * Guarantees strict 6-connected continuity (`rawPruned === 0` at LOD0 & LOD1),
 * even-aligned 2x2x2 emissive_rune blocks for crisp LOD1 survival, dry sculpted
 * reef stone (zero static fluids), canonical semantic materials only, zero
 * Three.js imports, zero spaced middots, and zero Unicode emoji.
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
 * Stamps an even-aligned 2x2x2 voxel block so emissive or glaze accents win
 * VoxelCraftGrid.downsample(2) material voting cleanly at LOD1.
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
  const steps = opts.steps ?? 38;
  const taperPow = opts.taperPow ?? 0.92;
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
 * Stamps a terraced, stratified limestone/sandstone/karst coastal rock mound
 * grounded flush down to y = 0.
 */
export function stampReefRock(g, cx, cy, cz, rx, ry, rz, rockPal, capPal = null, opts = {}) {
  const seed = opts.seed ?? 37;
  const strataFreq = opts.strataFreq ?? 0.52;
  const mat = opts.mat ?? 'stone';
  const capMat = opts.capMat ?? 'foliage';
  const capThresh = opts.capThresh ?? 0.44;
  const terraceSteps = opts.terraceSteps ?? 0;
  const flatTop = opts.flatTop ?? 0;
  const paintFn = opts.paintFn ?? null;
  const irx = Math.ceil(rx * 1.24 + 1);
  const iry = Math.ceil(ry * 1.12 + 1);
  const irz = Math.ceil(rz * 1.24 + 1);

  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const ny = dy / Math.max(0.8, ry);
    const terraceBias = terraceSteps > 0
      ? Math.sin(Math.floor((vy + seed) / terraceSteps) * 1.7) * 0.12
      : 0;
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      const nz = dz / Math.max(0.8, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const nx = dx / Math.max(0.8, rx);
        const ang = Math.atan2(nz, nx);
        const facet =
          0.95 +
          Math.sin(ang * 3 + seed) * 0.12 +
          Math.cos(ang * 5 - seed * 0.7 + ny * 1.8) * 0.08 +
          terraceBias;
        const effY = flatTop > 0 && ny > flatTop ? flatTop + (ny - flatTop) * 2.5 : ny;
        const radial = (nx * nx + nz * nz) / Math.max(0.35, facet * facet);
        if (radial + effY * effY > 1.0) continue;

        const isTop = ny > capThresh && dy >= 0 && radial < 0.80;
        const patch = hash2(Math.floor(vx / 2), Math.floor(vz / 2), seed + 61);
        if (capPal && isTop && patch > 0.34) {
          g.set(vx, vy, vz, pick(capPal, clamp(0.28 + ny * 0.45 + (patch - 0.5) * 0.24, 0, 0.99)), capMat);
        } else if (paintFn && (vy % 3 === 0 || ny > 0.25)) {
          g.set(vx, vy, vz, paintFn(vx, vy, vz), mat);
        } else {
          const strata = Math.sin(vy * strataFreq + vx * 0.10 - vz * 0.08 + seed) * 0.18;
          const q = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), seed + 17);
          const shade = clamp(0.32 + ny * 0.34 + strata + (q - 0.5) * 0.22, 0, 0.99);
          g.set(vx, vy, vz, pick(rockPal, shade), mat);
        }
      }
    }
  }
}

/**
 * Stamps a sculptural hemispherical brain coral dome featuring continuous
 * sinusoidal labyrinthine ridge/valley grooves (gyri & sulci).
 */
export function stampBrainCoralDome(g, cx, cy, cz, rx, ry, rz, ridgePal, valleyCol, opts = {}) {
  const mat = opts.mat ?? 'glaze';
  const valleyMat = opts.valleyMat ?? 'scale';
  const seed = opts.seed ?? 13;
  const irx = Math.ceil(rx + 1);
  const iry = Math.ceil(ry + 1);
  const irz = Math.ceil(rz + 1);

  for (let dy = -2; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    const ny = dy / Math.max(1, ry);
    for (let dz = -irz; dz <= irz; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      const nz = dz / Math.max(1, rz);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const nx = dx / Math.max(1, rx);
        const r2 = nx * nx + nz * nz + (ny < 0 ? ny * ny * 0.65 : ny * ny);
        if (r2 > 1.04) continue;
        // Domain-warped brain folds across surface normal
        const u = nx * 4.4 + Math.sin(nz * 3.8 + ny * 2.2 + seed) * 1.15;
        const v = nz * 4.4 + Math.cos(nx * 3.5 - ny * 2.5 + seed * 1.3) * 1.15;
        const wave = Math.sin(u * 1.65 + Math.cos(v * 1.45) * 1.8) + Math.cos(v * 1.7 + ny * 3.2) * 0.35;
        const isSurface = r2 > 0.62 && dy >= -1;
        if (isSurface && wave < -0.58) {
          // Slightly carve sulcus groove when near outer shell
          if (r2 > 0.88) continue;
          g.set(vx, vy, vz, valleyCol, valleyMat);
        } else {
          const ridgeLift = clamp(0.28 + ny * 0.38 + (wave * 0.22) + (1 - Math.sqrt(r2)) * 0.14, 0, 0.99);
          g.set(vx, vy, vz, pick(ridgePal, ridgeLift), mat);
        }
      }
    }
  }
}

/**
 * Stamps a cluster of conical ribbed coastal volcano barnacles with dark
 * recessed shell apertures.
 */
export function stampBarnacleCluster(g, cx, cy, cz, count, shellPal, apertureCol, seed = 23) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / Math.max(1, count)) * Math.PI * 2 + hash2(i, seed, 41) * 0.8;
    const dist = i === 0 ? 0 : 1.9 + hash2(i, seed, 59) * 2.2;
    const bx = Math.round(cx + Math.cos(ang) * dist);
    const bz = Math.round(cz + Math.sin(ang) * dist);
    const h = 2 + Math.round(hash2(i, seed, 73) * 2.5);
    const rBase = i === 0 ? 2.4 : 1.7 + hash2(i, seed, 89) * 0.7;

    for (let dy = -1; dy <= h; dy += 1) {
      const vy = Math.round(cy + dy);
      if (vy < 0 || vy >= g.dimY) continue;
      const t = clamp(dy / Math.max(1, h), 0, 1);
      const r = lerp(rBase, rBase * 0.56, t);
      const ir = Math.ceil(r + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > r) continue;
          const isHole = dy >= h - 1 && d < r * 0.45 && rBase >= 1.9;
          const col = isHole
            ? apertureCol
            : pick(shellPal, clamp(0.18 + t * 0.62 + Math.sin(Math.atan2(dz, dx) * 5) * 0.12, 0, 0.99));
          safeSet(g, bx + dx, vy, bz + dz, col, isHole ? 'stone' : 'scale');
        }
      }
    }
  }
}

/**
 * Stamps a branching gorgonian sea-fan lattice fanning upward along an angled
 * plane with organic cross-veins and thickened base stalk for LOD1 integrity.
 */
export function stampSeaFan(g, basePos, yaw, tilt, height, maxWidth, pal, opts = {}) {
  const mat = opts.mat ?? 'silk';
  const stemMat = opts.stemMat ?? 'scale';
  const seed = opts.seed ?? 17;
  const rays = opts.rays ?? 7;
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const sideX = -sa;
  const sideZ = ca;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  const toWorld = (u, v, w = 0) => [
    basePos[0] + sideX * u + ca * (v * sinT + w * cosT),
    basePos[1] + v * cosT - w * sinT,
    basePos[2] + sideZ * u + sa * (v * sinT + w * cosT),
  ];

  // Sturdy holdfast stem anchor
  const stemTop = toWorld(0, height * 0.24, 0);
  drawTube(g, [basePos, stemTop], 1.75, 1.35, (vx, vy, vz, _dx, _dy, _dz, _r, t) => ({
    color: pick(pal, clamp(0.08 + t * 0.22, 0, 0.99)),
    mat: stemMat,
  }), { steps: 10, minThick2: true });

  const rayPts = [];
  for (let r = 0; r < rays; r += 1) {
    const f = rays === 1 ? 0 : (r / (rays - 1)) * 2 - 1;
    const fanAng = f * 0.95;
    const rayH = height * (1 - Math.abs(f) * 0.22);
    const pts = [];
    for (let s = 0; s <= 5; s += 1) {
      const t = s / 5;
      const spread = Math.sin(fanAng) * maxWidth * 0.52 * Math.pow(t, 0.78);
      const waveU = Math.sin(t * Math.PI * 2 + r * 1.1 + seed) * 1.1 * t;
      const cupW = Math.sin(t * Math.PI * 0.85) * 1.8 * (1 - Math.abs(f) * 0.4);
      pts.push(toWorld(spread + waveU, height * 0.14 + rayH * 0.86 * t, cupW));
    }
    rayPts.push(pts);
    drawTube(g, pts, 1.25, 0.85, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(pal, clamp(0.15 + t * 0.78 + Math.abs(f) * 0.1, 0, 0.99)),
      mat: t < 0.28 ? stemMat : mat,
    }), { steps: 16, minThick2: true });
  }

  // Lacy cross-vein anastomosing struts connecting adjacent sea-fan rays
  for (let r = 0; r < rays - 1; r += 1) {
    for (let s = 1; s <= 4; s += 1) {
      const pA = evalCatmullRom(rayPts[r], s / 5 + 0.04);
      const pB = evalCatmullRom(rayPts[r + 1], s / 5 - 0.02);
      const tone = clamp(0.28 + (s / 5) * 0.58 + hash2(r, s, seed) * 0.16, 0, 0.99);
      const col = pick(pal, tone);
      bridgeLine(g, pA, pB, () => ({ color: col, mat }));
      bridgeLine(g, [pA[0], pA[1] + 1, pA[2]], [pB[0], pB[1] + 1, pB[2]], () => ({ color: pick(pal, clamp(tone + 0.08, 0, 0.99)), mat }));
    }
  }
}

/**
 * Stamps a sweeping S-curved giant kelp ribbon blade with thickened midrib,
 * ruffled wavy margins, and optional golden gas-bladder pneumatocyst bulb.
 */
export function stampKelpRibbon(g, attachPos, yaw, length, maxW, droop, leafPal, bladderPal = null, opts = {}) {
  const seed = opts.seed ?? 13;
  const twistTotal = opts.twist ?? 0.9;
  const ruffleAmp = opts.ruffleAmp ?? 1.45;
  const mat = opts.mat ?? 'foliage';
  const bladderMat = opts.bladderMat ?? 'glaze';
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);

  // Build curving kelp centerline sweeping outward, billowing up, then draping downward
  const p0 = [...attachPos];
  const p1 = [
    attachPos[0] + ca * length * 0.28,
    attachPos[1] + length * 0.24 - droop * 0.12,
    attachPos[2] + sa * length * 0.28,
  ];
  const p2 = [
    attachPos[0] + ca * length * 0.65 - sa * Math.sin(seed) * 4.5,
    attachPos[1] + length * 0.18 - droop * 0.45,
    attachPos[2] + sa * length * 0.65 + ca * Math.sin(seed) * 4.5,
  ];
  const p3 = [
    attachPos[0] + ca * length - sa * Math.sin(seed + 1.2) * 5.0,
    attachPos[1] - droop,
    attachPos[2] + sa * length + ca * Math.sin(seed + 1.2) * 5.0,
  ];

  // Golden gas-bladder bulb (pneumatocyst) at base of kelp blade!
  if (bladderPal) {
    const bx = p0[0] + ca * 2.5;
    const by = p0[1] + 1.4;
    const bz = p0[2] + sa * 2.5;
    stampEllipsoid(g, bx, by, bz, 2.7, 2.4, 2.7, (_vx, _vy, _vz, nx, ny, nz, d2) => ({
      color: pick(bladderPal, clamp(0.32 + ny * 0.44 + (1 - d2) * 0.34 + nx * 0.12 + nz * 0.08, 0, 0.99)),
      mat: bladderMat,
    }));
    stampEvenBlock2(g, bx, by, bz, bladderPal[bladderPal.length - 1], bladderMat);
    bridgeLine(g, p0, [bx, by, bz], () => ({ color: leafPal[1], mat: 'timber' }));
  }

  const steps = Math.max(28, Math.ceil(length * 1.6));
  let prev = p0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const pt = evalCatmullRom([p0, p1, p2, p3], t);
    const ptNext = evalCatmullRom([p0, p1, p2, p3], Math.min(1, t + 0.03));
    const tang = normalizeVec([ptNext[0] - pt[0], ptNext[1] - pt[1], ptNext[2] - pt[2]]);
    const ref = Math.abs(tang[1]) > 0.85 ? [1, 0, 0] : [0, 1, 0];
    const side0 = normalizeVec(crossVec(tang, ref));
    const up0 = normalizeVec(crossVec(side0, tang));

    const tw = t * twistTotal + Math.sin(seed) * 0.35;
    const cw = Math.cos(tw);
    const sw = Math.sin(tw);
    const side = [
      side0[0] * cw + up0[0] * sw,
      side0[1] * cw + up0[1] * sw,
      side0[2] * cw + up0[2] * sw,
    ];
    const normal = normalizeVec(crossVec(side, tang));

    // Classic kelp ribbon envelope: narrow stem waist -> wide undulating middle -> tapered spear tip
    const widthEnv = Math.sin(Math.pow(clamp(t, 0.02, 0.99), 0.72) * Math.PI);
    const halfW = Math.max(1.0, maxW * 0.56 * widthEnv);
    const span = Math.ceil(halfW);

    // Midrib backbone bridged 6-connected to previous step
    const ribCol = pick(leafPal, clamp(0.14 + t * 0.42, 0, 0.99));
    bridgeLine(g, prev, pt, () => ({ color: ribCol, mat }));
    safeSet(g, pt[0], pt[1] + 0.9, pt[2], ribCol, mat);
    bridgeLine(g, pt, [pt[0], pt[1] + 0.9, pt[2]], () => ({ color: ribCol, mat }));
    prev = pt;

    for (let w = 0; w <= span; w += 1) {
      const wn = w / Math.max(1, halfW);
      if (wn > 1.08) continue;
      for (const sgn of (w === 0 ? [1] : [-1, 1])) {
        const ruffle = Math.sin(t * Math.PI * 6.5 + seed + sgn * 0.6) * ruffleAmp * wn * wn;
        const pos = [
          pt[0] + side[0] * (w * sgn) + normal[0] * ruffle,
          pt[1] + side[1] * (w * sgn) + normal[1] * ruffle,
          pt[2] + side[2] * (w * sgn) + normal[2] * ruffle,
        ];
        const shade = clamp(0.18 + t * 0.44 + wn * 0.30 + (Math.sin(t * 9 + sgn) * 0.06), 0, 0.99);
        const col = pick(leafPal, shade);
        safeSet(g, pos[0], pos[1], pos[2], col, mat);
        // 2-vox thick blade bridged strictly 6-connected so LOD1 never drops ribbons or prunes diagonally
        const posThick = [
          pos[0] + normal[0] * 0.9,
          pos[1] + normal[1] * 0.9,
          pos[2] + normal[2] * 0.9,
        ];
        bridgeLine(g, pos, posThick, () => ({
          color: pick(leafPal, clamp(shade + 0.08, 0, 0.99)),
          mat,
        }));
        if (w > 0) {
          const pw = (w - 1) * sgn;
          const pwn = Math.abs(pw) / Math.max(1, halfW);
          const pRuf = Math.sin(t * Math.PI * 6.5 + seed + sgn * 0.6) * ruffleAmp * pwn * pwn;
          const pPos = [
            pt[0] + side[0] * pw + normal[0] * pRuf,
            pt[1] + side[1] * pw + normal[1] * pRuf,
            pt[2] + side[2] * pw + normal[2] * pRuf,
          ];
          bridgeLine(g, pPos, pos, () => ({ color: col, mat }));
        } else {
          bridgeLine(g, pt, pos, () => ({ color: col, mat }));
        }
      }
    }
  }
}

/**
 * Stamps a scalloped giant fluted clam valve radiating from hingePos.
 */
export function stampFlutedClamValve(g, hingePos, yaw, openTilt, radius, thickness, outerPal, innerPal, opts = {}) {
  const matOuter = opts.matOuter ?? 'scale';
  const matInner = opts.matInner ?? 'silk';
  const fluteCount = opts.fluteCount ?? 7;
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const sideX = -sa;
  const sideZ = ca;
  const cosT = Math.cos(openTilt);
  const sinT = Math.sin(openTilt);

  const rSteps = Math.max(28, Math.ceil(radius * 1.85));
  const aSteps = Math.max(48, Math.ceil(radius * 3.0));
  for (let ri = 0; ri <= rSteps; ri += 1) {
    const t = ri / rSteps;
    const r = Math.max(0.5, t * radius);
    for (let ai = 0; ai <= aSteps; ai += 1) {
      const f = (ai / aSteps) * 2 - 1;
      const fanAng = f * 1.24;
      const scallopLim = 1.0 + Math.cos(fanAng * fluteCount) * 0.08 * t;
      const effR = r * scallopLim;
      const u = Math.sin(fanAng) * effR;
      const vBase = Math.cos(fanAng) * effR;
      // Cupped bowl curvature + dramatic radial shell flutes
      const fluteWave = Math.cos(fanAng * fluteCount) * (1.2 + 2.3 * t);
      const cupW = (1.0 - Math.cos(f * 1.25)) * radius * 0.24 * Math.sin(t * Math.PI * 0.78) + fluteWave;
      const lipCurl = t > 0.80 ? Math.pow((t - 0.80) / 0.20, 1.5) * 3.1 : 0;

      const thick = Math.max(2, Math.round(thickness * lerp(1.4, 0.82, t)));
      let prevPt = null;
      for (let d = 0; d <= thick; d += 1) {
        const w = cupW - d * 0.85 + lipCurl * (1 - d / Math.max(1, thick));
        const wx = hingePos[0] + sideX * u + ca * (vBase * sinT + w * cosT);
        const wy = hingePos[1] + vBase * cosT - w * sinT;
        const wz = hingePos[2] + sideZ * u + sa * (vBase * sinT + w * cosT);
        const isInner = d === 0 || (t > 0.88 && d <= 1);
        const bandWave = Math.sin(t * Math.PI * 6.5) * 0.14;
        const shade = clamp(0.18 + t * 0.62 + (Math.cos(fanAng * fluteCount) * 0.16) + bandWave, 0, 0.99);
        const col = isInner ? pick(innerPal, shade) : pick(outerPal, shade);
        const mat = isInner ? matInner : matOuter;
        if (prevPt) {
          bridgeLine(g, prevPt, [wx, wy, wz], () => ({ color: col, mat }));
        } else {
          safeSet(g, wx, wy, wz, col, mat);
        }
        prevPt = [wx, wy, wz];
      }
    }
  }
}

/**
 * Stamps a sculpted spiral chambered nautilus shell lying upright with ribbed
 * amber-rust stripes and flared cream aperture hood.
 */
export function stampNautilusShell(g, centerPos, yaw, maxR, stripePal, bodyPal, opts = {}) {
  const outerMat = opts.outerMat ?? 'scale';
  const lipMat = opts.lipMat ?? 'silk';
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const sideX = -sa;
  const sideZ = ca;
  const steps = 110;
  const turns = 1.95;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = t * Math.PI * 2 * turns - 0.5;
    const spiralR = Math.pow(t, 1.38) * maxR;
    const tubeR = Math.max(1.1, maxR * (0.08 + 0.44 * Math.pow(t, 1.48)));
    const u = Math.cos(theta) * spiralR;
    const v = Math.sin(theta) * spiralR;
    const cx = centerPos[0] + ca * u;
    const cy = centerPos[1] + v;
    const cz = centerPos[2] + sa * u;

    // Cross-section ellipsoid widened toward the coiled outer lip
    const ir = Math.ceil(tubeR + 0.5);
    const halfW = Math.max(1.2, tubeR * 0.72);
    const iw = Math.ceil(halfW + 0.5);
    const isStripe = Math.sin(theta * 5.2 + Math.cos(t * 9) * 0.35) > 0.32 && t > 0.22;

    for (let w = -iw; w <= iw; w += 1) {
      const wn = w / Math.max(1, halfW);
      for (let dv = -ir; dv <= ir; dv += 1) {
        const vn = dv / Math.max(1, tubeR);
        for (let du = -ir; du <= ir; du += 1) {
          const un = du / Math.max(1, tubeR);
          const d2 = un * un + vn * vn + wn * wn;
          if (d2 > 1.02) continue;
          // Carve recessed chamber opening right at the mouth end (t > 0.93)
          if (t > 0.94 && un * Math.cos(theta + Math.PI * 0.5) + vn * Math.sin(theta + Math.PI * 0.5) > 0.15 && d2 < 0.56) {
            continue;
          }
          const vx = Math.round(cx + sideX * w + ca * du);
          const vy = Math.round(cy + dv);
          const vz = Math.round(cz + sideZ * w + sa * du);
          if (!g.inBounds(vx, vy, vz)) continue;
          const isLip = t > 0.89 && d2 > 0.65;
          if (isLip) {
            g.set(vx, vy, vz, pick(bodyPal, clamp(0.68 + (1 - Math.abs(wn)) * 0.25, 0, 0.99)), lipMat);
          } else if (isStripe) {
            g.set(vx, vy, vz, pick(stripePal, clamp(0.28 + vn * 0.36 + (1 - Math.abs(wn)) * 0.22, 0, 0.99)), outerMat);
          } else {
            g.set(vx, vy, vz, pick(bodyPal, clamp(0.26 + vn * 0.32 + t * 0.28, 0, 0.99)), outerMat);
          }
        }
      }
    }
  }
}

/**
 * Stamps a cupped six-petal bioluminescent cave-lily bloom with recurved indigo
 * ribbed petals and even-aligned 2x2x2 luminous turquoise core & petal tips.
 */
export function stampCaveLilyBloom(g, basePos, yaw, tiltX, tiltZ, petalLen, outerPal, innerPal, glowPal, opts = {}) {
  const petalCount = opts.petalCount ?? 6;
  const petalWidth = opts.petalWidth ?? 3.0;
  const petalMat = opts.petalMat ?? 'silk';
  const ridgeMat = opts.ridgeMat ?? 'glaze';

  const nl = Math.hypot(tiltX, 1.0, tiltZ) || 1;
  const ux = tiltX / nl;
  const uy = 1.0 / nl;
  const uz = tiltZ / nl;
  let rx = uy;
  let ry = -ux;
  let rz = 0;
  const rl = Math.hypot(rx, ry, rz);
  if (rl < 0.001) { rx = 1; ry = 0; rz = 0; } else { rx /= rl; ry /= rl; rz /= rl; }
  const fx = uy * rz - uz * ry;
  const fy = uz * rx - ux * rz;
  const fz = ux * ry - uy * rx;

  const toWorld = (lx, ly, lz) => [
    basePos[0] + rx * lx + ux * ly + fx * lz,
    basePos[1] + ry * lx + uy * ly + fy * lz,
    basePos[2] + rz * lx + uz * ly + fz * lz,
  ];

  // Solid chalice calyx cup anchoring petals
  stampEllipsoid(g, basePos[0], basePos[1] - 0.8, basePos[2], 2.2, 1.9, 2.2, () => ({
    color: outerPal[0],
    mat: ridgeMat,
  }));

  for (let p = 0; p < petalCount; p += 1) {
    const ang = yaw + (p / petalCount) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const lenScale = p % 2 === 0 ? 1.05 : 0.86;
    const len = petalLen * lenScale;
    const steps = Math.max(14, Math.ceil(len * 2.2));
    let prev = toWorld(0, 0, 0);

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const rDist = t * len;
      // Trumpet flare followed by graceful recurved lily tip
      const lift = Math.sin(t * Math.PI * 0.78) * len * 0.42 - Math.pow(Math.max(0, t - 0.65) / 0.35, 1.6) * 2.0;
      const wEnv = lerp(0.58, 1.0, smoothstep(0, 0.36, t)) * (1.0 - smoothstep(0.48, 1.0, t) * 0.72);
      const halfW = Math.max(1.0, petalWidth * 0.55 * wEnv);
      const span = Math.ceil(halfW);

      for (let w = 0; w <= span; w += 1) {
        const wn = w / Math.max(1, halfW);
        if (wn > 1.12) continue;
        for (const side of (w === 0 ? [1] : [-1, 1])) {
          const sw = w * side;
          const cup = wn * wn * 0.85;
          const pt = toWorld(ca * rDist - sa * sw, lift + cup, sa * rDist + ca * sw);
          const ptLo = toWorld(ca * rDist - sa * sw, lift + cup - 1.0, sa * rDist + ca * sw);
          const isMidVein = w === 0 && t < 0.82;
          const colTop = isMidVein
            ? pick(innerPal, clamp(0.45 + t * 0.52, 0, 0.99))
            : t < 0.42
              ? pick(innerPal, clamp(0.28 + t * 0.7, 0, 0.99))
              : pick(outerPal, clamp(0.16 + t * 0.62 + wn * 0.2, 0, 0.99));
          const matTop = (isMidVein || t < 0.36) ? ridgeMat : petalMat;
          safeSet(g, pt[0], pt[1], pt[2], colTop, matTop);
          bridgeLine(g, pt, ptLo, () => ({
            color: pick(outerPal, clamp(0.08 + t * 0.52, 0, 0.99)),
            mat: petalMat,
          }));
          if (w > 0) {
            const pw = sw - side;
            const pwn = Math.abs(pw) / Math.max(1, halfW);
            const pPt = toWorld(ca * rDist - sa * pw, lift + pwn * pwn * 0.85, sa * rDist + ca * pw);
            bridgeLine(g, pPt, pt, () => ({ color: colTop, mat: matTop }));
          } else if (s > 0) {
            bridgeLine(g, prev, pt, () => ({ color: colTop, mat: matTop }));
          }
        }
      }
      prev = toWorld(ca * rDist, lift, sa * rDist);
    }
    // Glowing turquoise stamen/nectar beacon at outer recurved tip on primary petals
    if (p % 2 === 0 && len >= 6.5) {
      const tipPos = toWorld(ca * (len * 0.92), len * 0.22, sa * (len * 0.92));
      stampEvenBlock2(g, tipPos[0], tipPos[1], tipPos[2], glowPal[1], 'emissive_rune');
      bridgeLine(g, prev, tipPos, () => ({ color: innerPal[innerPal.length - 1], mat: ridgeMat }));
    }
  }

  // Radiant luminous core stamen cluster anchored firmly in chalice center
  const corePos = toWorld(0, 1.8, 0);
  stampEvenBlock2(g, corePos[0], corePos[1], corePos[2], glowPal[2], 'emissive_rune');
  stampEvenBlock2(g, corePos[0], corePos[1] + 2, corePos[2], glowPal[1], 'emissive_rune');
  bridgeLine(g, basePos, [Math.floor(corePos[0] / 2) * 2, Math.floor(corePos[1] / 2) * 2, Math.floor(corePos[2] / 2) * 2], () => ({
    color: glowPal[0],
    mat: 'emissive_rune',
  }));
}

/**
 * Computes tight occupied voxel bounds on a VoxelCraftGrid.
 */
export function measureOccupiedVoxels(g) {
  let minX = g.dimX; let minY = g.dimY; let minZ = g.dimZ;
  let maxX = -1; let maxY = -1; let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

export function findSurfaceY(g, x, z, maxY = g.dimY - 1, fallback = 1) {
  const ix = clamp(Math.round(x), 0, g.dimX - 1);
  const iz = clamp(Math.round(z), 0, g.dimZ - 1);
  for (let y = Math.min(maxY, g.dimY - 1); y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return fallback;
}

export function finalizeCoralFloraGrid(id, g, opts, subGroup) {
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
