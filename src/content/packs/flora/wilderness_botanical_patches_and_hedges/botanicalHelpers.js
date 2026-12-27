/**
 * @file src/content/packs/flora/wilderness_botanical_patches_and_hedges/botanicalHelpers.js
 * Shared pure-data micro-voxel sculpting primitives for wilderness ecological
 * ground-cover mounds, alpine rockeries, fairy-ring toadstools, arid succulents,
 * and mire pitcher-plant tussocks (`pack_wilderness_botanical_patches_and_hedges`).
 *
 * Guarantees strict 6-connected continuity (`rawPruned === 0`), 2-vox minimum
 * stem/petal/spike thickness for LOD1 survival, even-aligned 2x2x2 emissive_rune
 * accents, dry hollowed pitcher cavities, zero Three.js imports, zero static
 * fluids, zero fallback solids, and exact grounding at y = 0.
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
 * Stamps an even-aligned 2x2x2 voxel block so emissive accents cleanly win
 * VoxelCraftGrid.downsample(2) material voting at LOD1.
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
 * custom radius envelope, and guaranteed 6-connected continuity.
 */
export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 34;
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
    const effR = minThick2 ? Math.max(0.85, r) : r;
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
 * Stamps a softly lobed mossy boulder / cobble with block-coherent strata shading.
 */
export function stampNaturalRock(g, cx, cy, cz, rx, ry, rz, rockPal, mossPal = null, opts = {}) {
  const seed = opts.seed ?? 41;
  const strataFreq = opts.strataFreq ?? 0.55;
  const mossThreshold = opts.mossThreshold ?? 0.45;
  const flatTop = opts.flatTop ?? 0.0;
  const rockMat = opts.mat ?? 'stone';
  const mossMat = opts.mossMat ?? 'foliage';
  const angular = Boolean(opts.angular);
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
        // Superellipse angularity for craggy granite planes when angular === true
        const radial = angular
          ? Math.pow(Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(nz), 2.5), 0.8) / (facet * facet)
          : (nx * nx + nz * nz) / (facet * facet);
        const taper = angular && ny > 0.15 ? 1.0 - (ny - 0.15) * 0.34 : 1.0;
        const d2 = radial / Math.max(0.35, taper * taper) + effY * effY;
        if (d2 > 1.0) continue;

        const isTop = ny > mossThreshold && dy >= 0 && Math.abs(nx * nx + nz * nz) < 0.78;
        const mossPatch = hash2(Math.floor(vx / 2), Math.floor(vz / 2), seed + 77);
        if (mossPal && isTop && mossPatch > 0.34) {
          const mt = clamp(0.28 + ny * 0.42 + (mossPatch - 0.5) * 0.28, 0, 0.99);
          g.set(vx, vy, vz, pick(mossPal, mt), mossMat);
        } else {
          const strata = Math.sin(vy * strataFreq + vx * 0.12 - vz * 0.09 + seed) * 0.18;
          const bq = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), seed + 19);
          const shade = clamp(0.30 + ny * 0.34 + strata + (bq - 0.5) * 0.24, 0, 0.99);
          g.set(vx, vy, vz, pick(rockPal, shade), rockMat);
        }
      }
    }
  }
}

/**
 * Stamps a multi-petal cupped or star-shaped blossom centered at (cx, cy, cz),
 * tilted by pitchTilt around the local radial axis and oriented by yaw.
 * All petals stay 2+ voxels thick / wide along their spine so LOD1 preserves them.
 */
export function stampFlowerHead(g, cx, cy, cz, petalCount, petalLen, opts = {}) {
  const petalPal = opts.petalPal ?? [0xc83228, 0xe85a30, 0xf89a38];
  const centerPal = opts.centerPal ?? [0x2a1f1b, 0xf4c842];
  const petalMat = opts.petalMat ?? 'silk';
  const centerMat = opts.centerMat ?? 'sand';
  const petalWidth = opts.petalWidth ?? 2.2;
  const cupHeight = opts.cupHeight ?? 0.38;
  const baseYaw = opts.yaw ?? 0;
  const tiltX = opts.tiltX ?? 0; // tilt normal toward +X
  const tiltZ = opts.tiltZ ?? 0; // tilt normal toward +Z
  const starMode = Boolean(opts.starMode);
  const thickCenter = opts.thickCenter ?? 1.5;

  // Orthonormal frame aligned with flower up normal (tilted gently from +Y)
  const nl = Math.hypot(tiltX, 1.0, tiltZ) || 1;
  const ux = tiltX / nl;
  const uy = 1.0 / nl;
  const uz = tiltZ / nl;
  // Right axis = normalize(up x (0,0,1)) fallback (1,0,0)
  let rx = uy;
  let ry = -ux;
  let rz = 0;
  const rl = Math.hypot(rx, ry, rz);
  if (rl < 0.001) {
    rx = 1; ry = 0; rz = 0;
  } else {
    rx /= rl; ry /= rl; rz /= rl;
  }
  const fx = uy * rz - uz * ry;
  const fy = uz * rx - ux * rz;
  const fz = ux * ry - uy * rx;

  const toWorld = (lx, ly, lz) => [
    cx + rx * lx + ux * ly + fx * lz,
    cy + ry * lx + uy * ly + fy * lz,
    cz + rz * lx + uz * ly + fz * lz,
  ];

  // Solid base receptacle collar anchoring petals tightly to stem top
  stampEllipsoid(g, cx - ux * 0.8, cy - uy * 0.8, cz - uz * 0.8, 1.65, 1.4, 1.65, (_vx, _vy, _vz, _nx, ny) => ({
    color: opts.calyxColor ?? 0x356430,
    mat: opts.calyxMat ?? 'foliage',
    _ny: ny,
  }));

  // Draw overlapping radial petals
  for (let p = 0; p < petalCount; p += 1) {
    const ang = baseYaw + (p / petalCount) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const altLift = (p & 1) * (starMode ? 0.35 : 0.45);
    const lenScale = starMode ? (p % 2 === 0 ? 1.05 : 0.80) : (0.94 + hash2(p, Math.round(cx), 53) * 0.14);
    const pLen = petalLen * lenScale;
    const steps = Math.max(10, Math.ceil(pLen * 2.2));
    let prevPt = toWorld(0, 0, 0);

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const rDist = t * pLen;
      const lift = starMode
        ? Math.sin(t * Math.PI * 0.85) * pLen * cupHeight + altLift - t * 0.4
        : Math.pow(t, 1.25) * pLen * cupHeight + altLift;
      const wEnv = starMode
        ? lerp(0.65, 1.0, smoothstep(0, 0.38, t)) * (1 - smoothstep(0.5, 1.0, t) * 0.82)
        : Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92);
      const halfW = Math.max(0.85, petalWidth * 0.55 * wEnv);
      const span = Math.ceil(halfW);

      for (let w = 0; w <= span; w += 1) {
        const wn = w / Math.max(1, halfW);
        if (wn > 1.15) continue;
        for (const side of (w === 0 ? [1] : [-1, 1])) {
          const sw = w * side;
          const cupW = wn * wn * (starMode ? 0.25 : 0.65);
          const lx = ca * rDist - sa * sw;
          const lz = sa * rDist + ca * sw;
          const ly = lift + cupW;
          const pt = toWorld(lx, ly, lz);
          const shade = clamp(0.10 + t * 0.76 + (wn * 0.14) + (p & 1) * 0.05, 0, 0.99);
          const col = pick(petalPal, shade);
          safeSet(g, pt[0], pt[1], pt[2], col, petalMat);
          // 6-connect every lateral petal voxel back to its inward neighbor AND spine step
          if (w > 0) {
            const pw = sw - side;
            const pwn = Math.abs(pw) / Math.max(1, halfW);
            const pPt = toWorld(ca * rDist - sa * pw, lift + pwn * pwn * (starMode ? 0.25 : 0.65), sa * rDist + ca * pw);
            bridgeLine(g, pPt, pt, () => ({ color: col, mat: petalMat }));
          } else if (s > 0) {
            bridgeLine(g, prevPt, pt, () => ({ color: col, mat: petalMat }));
          }
          // 2-vox vertical thickness so petals read solidly from side views and survive LOD1
          if (t < 0.88 || starMode) {
            const ptLo = toWorld(lx, ly - 0.85, lz);
            const loCol = pick(petalPal, clamp(shade - 0.18, 0, 0.99));
            bridgeLine(g, pt, ptLo, () => ({ color: loCol, mat: petalMat }));
          }
        }
      }
      prevPt = toWorld(ca * rDist, lift, sa * rDist);
    }
  }

  // Sculpted button/stamen center dome
  stampEllipsoid(g, cx + ux * 0.85, cy + uy * 0.85, cz + uz * 0.85, thickCenter, Math.max(1.05, thickCenter * 0.78), thickCenter, (_vx, _vy, _vz, _nx, ny, _nz, d2) => ({
    color: pick(centerPal, clamp(0.2 + (ny + 0.5) * 0.45 + (1 - d2) * 0.35, 0, 0.99)),
    mat: centerMat,
  }));
}

/**
 * Stamps an arching fern frond with paired symmetrical pinnate leaflets along a
 * curving Catmull-Rom rachis, guaranteed 6-connected back to its root crown.
 */
export function stampFernFrond(g, basePos, yaw, length, archHeight, droopTip, leafPal, opts = {}) {
  const maxPinna = opts.maxPinna ?? 4.6;
  const stemColor = opts.stemColor ?? leafPal[0];
  const mat = opts.mat ?? 'foliage';
  const steps = Math.max(18, Math.ceil(length * 1.9));
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const sx = -sa;
  const sz = ca;

  const pts = [
    [basePos[0], basePos[1], basePos[2]],
    [basePos[0] + ca * length * 0.32, basePos[1] + archHeight * 0.85, basePos[2] + sa * length * 0.32],
    [basePos[0] + ca * length * 0.72, basePos[1] + archHeight * 0.92 - droopTip * 0.25, basePos[2] + sa * length * 0.72],
    [basePos[0] + ca * length, basePos[1] + archHeight * 0.25 - droopTip, basePos[2] + sa * length],
  ];

  let prev = pts[0];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const col = pick(leafPal, clamp(0.18 + t * 0.65, 0, 0.99));
    bridgeLine(g, prev, p, () => ({ color: t < 0.2 ? stemColor : col, mat }));
    safeSet(g, p[0], p[1] + 0.8, p[2], pick(leafPal, clamp(0.28 + t * 0.62, 0, 0.99)), mat);
    prev = p;

    if (t >= 0.14 && t <= 0.95 && i % 2 === 0) {
      const env = Math.sin(Math.pow((t - 0.12) / 0.88, 0.72) * Math.PI);
      const pinnaLen = Math.max(1.2, maxPinna * env);
      for (const side of [-1, 1]) {
        const tipX = p[0] + sx * side * pinnaLen + ca * 1.15;
        const tipY = p[1] - 0.35 + (1 - env) * 0.4;
        const tipZ = p[2] + sz * side * pinnaLen + sa * 1.15;
        bridgeLine(g, p, [tipX, tipY, tipZ], (_bx, _by, _bz, u) => ({
          color: pick(leafPal, clamp(0.24 + t * 0.44 + u * 0.28, 0, 0.99)),
          mat,
        }));
        bridgeLine(g, [p[0], p[1] + 0.75, p[2]], [tipX, tipY + 0.55, tipZ], (_bx, _by, _bz, u) => ({
          color: pick(leafPal, clamp(0.32 + t * 0.40 + u * 0.26, 0, 0.99)),
          mat,
        }));
      }
    }
  }
}

/**
 * Stamps a lush mossy cushion tuft grounded into surfaceY with layered dome lobes.
 */
export function stampMossTuft(g, cx, cy, cz, rx, ry, rz, pal, seed = 11, mat = 'foliage') {
  stampEllipsoid(g, cx, cy, cz, rx, ry, rz, (vx, vy, vz, nx, ny, nz, d2) => {
    const q = hash3(Math.floor(vx / 2), vy, Math.floor(vz / 2), seed);
    const wave = Math.sin(Math.atan2(nz, nx) * 4 + seed) * 0.14;
    if (d2 > 0.88 + wave) return null;
    const tone = clamp(0.24 + (ny + 0.3) * 0.48 + (q - 0.5) * 0.22, 0, 0.99);
    return { color: pick(pal, tone), mat };
  });
}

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

export function finalizeBotanicalGrid(id, g, opts, subGroup) {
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
