/**
 * @file src/content/packs/biomes/submerged_and_abyssal_wonders/wonderPrimitives.js
 * Pure-data micro-voxel sculpting primitives (vs = 0.05m, 20 voxels = 1.0m) shared
 * across the four geological and crystalline biome wonders in
 * `pack_submerged_and_abyssal_wonders`.
 *
 * Pure data only: zero Three.js imports, explicit canonical semantic materials,
 * zero static fluids, zero fallback solid types, zero spaced middots, zero emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.05;
export const BLOCK_Q = 3;

export const ID_CORAL_AMPHITHEATER = 'wnd_coastal_giant_coral_amphitheater';
export const ID_AMETHYST_GEODE = 'wnd_deepwell_split_amethyst_geode';
export const ID_LEVIATHAN_RIB_ARCH = 'wnd_canyon_leviathan_rib_arch';
export const ID_SPIRIT_ROOT_ARCH = 'wnd_mistfen_petrified_spirit_root_arch';

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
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

export function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function qHash2(x, z, seed = 17, q = BLOCK_Q) {
  return hash2(Math.floor(x / q), Math.floor(z / q), seed);
}

export function qHash3(x, y, z, seed = 31, q = BLOCK_Q) {
  return hash3(Math.floor(x / q), Math.floor(y / Math.max(2, q)), Math.floor(z / q), seed);
}

export function valueNoise2(x, z, scale = 8, seed = 19) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

export function fbm2(x, z, scale = 12, seed = 23) {
  return (
    valueNoise2(x, z, scale, seed) * 0.62 +
    valueNoise2(x, z, scale * 0.5, seed + 17) * 0.28 +
    valueNoise2(x, z, scale * 0.25, seed + 41) * 0.10
  );
}

export function pick(palette, t) {
  const idx = clampInt(Math.floor(clamp(t, 0, 0.9999) * palette.length), 0, palette.length - 1);
  return palette[idx];
}

export function safeSet(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, color, mat);
  }
}

export function safeClear(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function isSolidAt(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return false;
  return g.get(ix, iy, iz) !== 0;
}

export function matAt(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return null;
  const v = g.get(ix, iy, iz);
  if (v === 0) return null;
  return g.materialKeys[(v >>> 24) - 1] || null;
}

export function findSurfaceY(g, x, z, maxY = g.dimY - 1, minY = 0) {
  const ix = clampInt(Math.round(x), 0, g.dimX - 1);
  const iz = clampInt(Math.round(z), 0, g.dimZ - 1);
  for (let y = Math.min(maxY, g.dimY - 1); y >= Math.max(0, minY); y -= 1) {
    if (g.get(ix, y, iz) !== 0) return y;
  }
  return -1;
}

/**
 * Stamps an aligned 2x2x2 voxel block anchored to even grid coordinates `(x&~1, y&~1, z&~1)`
 * so LOD1 (`downsample(2)`) preserves emissive crystal cores, pearl nodes, and spore bulbs
 * with zero dropout or color voting loss.
 */
export function stampAligned2x2Node(g, x, y, z, color, mat, radiusBlocks = 0) {
  const bx = Math.floor(x) & ~1;
  const by = Math.floor(y) & ~1;
  const bz = Math.floor(z) & ~1;
  const r = Math.max(0, Math.floor(radiusBlocks));
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (r > 0 && dx * dx + dy * dy + dz * dz > r * r + 0.35) continue;
        const ox = bx + dx * 2;
        const oy = by + dy * 2;
        const oz = bz + dz * 2;
        for (let ly = 0; ly < 2; ly += 1) {
          for (let lz = 0; lz < 2; lz += 1) {
            for (let lx = 0; lx < 2; lx += 1) {
              const vx = ox + lx;
              const vy = oy + ly;
              const vz = oz + lz;
              if (g.inBounds(vx, vy, vz)) {
                const c = typeof color === 'function' ? color(vx, vy, vz, lx, ly, lz) : color;
                g.set(vx, vy, vz, c, mat);
              }
            }
          }
        }
      }
    }
  }
}

export function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  const total = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tz - z);
  const put = (step) => {
    if (!g.inBounds(x, y, z)) return;
    const s = sampleFn(x, y, z, total > 0 ? step / total : 1);
    if (s) g.set(x, y, z, s.color, s.mat);
  };
  put(0);
  let step = 0;
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    step += 1;
    put(step);
  }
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

export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 40;
  const taperPow = opts.taperPow ?? 0.9;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  const fluteTwist = opts.fluteTwist ?? 0.14;
  const minR = opts.minR ?? 1.25;
  const minY = opts.minY ?? 0;
  const scaleX = opts.scaleX ?? 1.0;
  const scaleY = opts.scaleY ?? 1.0;
  const scaleZ = opts.scaleZ ?? 1.0;
  const radiusFn = typeof opts.radiusFn === 'function' ? opts.radiusFn : null;
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = radiusFn
      ? Math.max(minR, radiusFn(t))
      : Math.max(minR, r0 + (r1 - r0) * Math.pow(t, taperPow));
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const irx = Math.ceil(r * scaleX + fluteAmp + 0.6);
    const iry = Math.ceil(r * scaleY + fluteAmp + 0.6);
    const irz = Math.ceil(r * scaleZ + fluteAmp + 0.6);
    for (let dy = -iry; dy <= iry; dy += 1) {
      const vy = Math.round(cy + dy);
      if (vy < minY || vy >= g.dimY) continue;
      const ndy = dy / Math.max(0.5, scaleY);
      for (let dz = -irz; dz <= irz; dz += 1) {
        const vz = Math.round(cz + dz);
        if (vz < 0 || vz >= g.dimZ) continue;
        const ndz = dz / Math.max(0.5, scaleZ);
        for (let dx = -irx; dx <= irx; dx += 1) {
          const vx = Math.round(cx + dx);
          if (vx < 0 || vx >= g.dimX) continue;
          const ndx = dx / Math.max(0.5, scaleX);
          const ang = Math.atan2(dz, dx);
          const flute = fluteAmp > 0
            ? Math.cos(ang * fluteFreq + cy * fluteTwist) * fluteAmp * (1 - t * 0.3)
            : 0;
          const lim = r + flute + 0.25;
          if (ndx * ndx + ndy * ndy + ndz * ndz <= lim * lim) {
            const s = sampleFn(vx, vy, vz, t, cx, cy, cz, r, ang);
            if (s) g.set(vx, vy, vz, s.color, s.mat);
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      const cur = samples[i];
      const fill = (bx, by, bz) => sampleFn(bx, by, bz, t, cx, cy, cz, r, 0);
      bridgeLine(g, prev, cur, fill);
      bridgeLine(g, [prev[0] + 1, prev[1], prev[2]], [cur[0] + 1, cur[1], cur[2]], fill);
      bridgeLine(g, [prev[0], prev[1], prev[2] + 1], [cur[0], cur[1], cur[2] + 1], fill);
      bridgeLine(g, [prev[0], prev[1] + 1, prev[2]], [cur[0], cur[1] + 1, cur[2]], fill);
    }
  }
}

/**
 * Draws an elliptical-section oriented rib or curved bone arch along a Catmull-Rom curve,
 * computing local Frenet-like tangent/normal frames so cross-sections stay cleanly sculpted
 * even around sharp overhead curves (used for the leviathan ribcage arch & coral arch ribs).
 */
export function drawEllipticalArch(g, pts, opts = {}) {
  const steps = opts.steps ?? 52;
  const rxFn = opts.rxFn ?? (() => 2.2);
  const ryFn = opts.ryFn ?? (() => 1.5);
  const upVec = opts.upRef ?? [0, 0, 1];
  const grooveAmp = opts.grooveAmp ?? 0;
  const sampleFn = opts.sampleFn;
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    samples.push({ p: evalCatmullRom(pts, t), t });
  }

  for (let i = 0; i < samples.length; i += 1) {
    const prev = samples[Math.max(0, i - 1)].p;
    const next = samples[Math.min(samples.length - 1, i + 1)].p;
    const { p, t } = samples[i];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    let tz = next[2] - prev[2];
    const tLen = Math.max(1e-5, Math.hypot(tx, ty, tz));
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Binormal b = normalize(tangent x upVec) (in rib plane normal)
    let bx = ty * upVec[2] - tz * upVec[1];
    let by = tz * upVec[0] - tx * upVec[2];
    let bz = tx * upVec[1] - ty * upVec[0];
    let bLen = Math.hypot(bx, by, bz);
    if (bLen < 1e-4) {
      bx = 1; by = 0; bz = 0;
    } else {
      bx /= bLen; by /= bLen; bz /= bLen;
    }
    // Normal n = b x tangent (along Z/flank width)
    const nx = by * tz - bz * ty;
    const ny = bz * tx - bx * tz;
    const nz = bx * ty - by * tx;

    const rB = Math.max(1.05, rxFn(t));
    const rN = Math.max(1.05, ryFn(t));
    const pad = Math.ceil(Math.max(rB, rN) + 1.2);
    const minY = Math.max(opts.minY ?? 0, Math.floor(p[1] - pad));
    const maxY = Math.min(g.dimY - 1, Math.ceil(p[1] + pad));
    const minZ = Math.max(0, Math.floor(p[2] - pad));
    const maxZ = Math.min(g.dimZ - 1, Math.ceil(p[2] + pad));
    const minX = Math.max(0, Math.floor(p[0] - pad));
    const maxX = Math.min(g.dimX - 1, Math.ceil(p[0] + pad));

    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        for (let x = minX; x <= maxX; x += 1) {
          const dx = x - p[0];
          const dy = y - p[1];
          const dz = z - p[2];
          const along = dx * tx + dy * ty + dz * tz;
          if (Math.abs(along) > 1.35) continue;
          const u = (dx * bx + dy * by + dz * bz) / rB;
          const v = (dx * nx + dy * ny + dz * nz) / rN;
          const groove = grooveAmp > 0 ? Math.max(0, 1 - Math.abs(u) * 2.2) * grooveAmp * (Math.abs(v) > 0.55 ? 1 : 0) : 0;
          const d2 = u * u + v * v + groove;
          if (d2 > 1.0) continue;
          const s = sampleFn(x, y, z, t, u, v, d2);
          if (s) g.set(x, y, z, s.color, s.mat);
        }
      }
    }

    if (i > 0) {
      const p0 = samples[i - 1].p;
      const p1 = p;
      const fill = (fx, fy, fz) => sampleFn(fx, fy, fz, t, 0, 0, 0);
      bridgeLine(g, p0, p1, fill);
      bridgeLine(g, [p0[0] + bx, p0[1] + by, p0[2] + bz], [p1[0] + bx, p1[1] + by, p1[2] + bz], fill);
      bridgeLine(g, [p0[0] + nx, p0[1] + ny, p0[2] + nz], [p1[0] + nx, p1[1] + ny, p1[2] + nz], fill);
    }
  }
}

export function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, sampleFn, opts = {}) {
  const irx = Math.ceil(rx + 1);
  const iry = Math.ceil(ry + 1);
  const irz = Math.ceil(rz + 1);
  const minY = opts.minY ?? 0;
  for (let dy = -iry; dy <= iry; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < minY || vy >= g.dimY) continue;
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
        if (d2 > 1.0) continue;
        const s = sampleFn(vx, vy, vz, nx, ny, nz, d2);
        if (s) g.set(vx, vy, vz, s.color, s.mat);
      }
    }
  }
}

/**
 * Faceted hexagonal crystal spire with strict 6-connected fill and LOD1-friendly
 * minimum termination thickness (tips stay >= 1.05 voxels so downsample(2) retains spires).
 */
export function drawCrystalSpire(g, base, tip, radius, opts = {}) {
  const bx = base[0];
  const by = base[1];
  const bz = base[2];
  const ax = tip[0] - bx;
  const ay = tip[1] - by;
  const az = tip[2] - bz;
  const len = Math.max(1, Math.hypot(ax, ay, az));
  const ux = ax / len;
  const uy = ay / len;
  const uz = az / len;

  const refX = Math.abs(ux) < 0.8 ? 1 : 0;
  const refY = Math.abs(ux) < 0.8 ? 0 : 1;
  let vx = -uz * refY;
  let vy = uz * refX;
  let vz = ux * refY - uy * refX;
  const vLen = Math.max(1e-5, Math.hypot(vx, vy, vz));
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;
  const wx = uy * vz - uz * vy;
  const wy = uz * vx - ux * vz;
  const wz = ux * vy - uy * vx;

  const rot = opts.rot ?? 0;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const sides = opts.sides ?? 6;
  const tipStart = opts.tipStart ?? 0.62;
  const minTipR = opts.minTipR ?? 1.0;
  const sectorAngle = (Math.PI * 2) / sides;
  const apothem = Math.cos(Math.PI / sides);
  const pad = Math.ceil(radius + 2);

  const minX = clampInt(Math.floor(Math.min(bx, tip[0]) - pad), 0, g.dimX - 1);
  const maxX = clampInt(Math.ceil(Math.max(bx, tip[0]) + pad), 0, g.dimX - 1);
  const minY = clampInt(Math.floor(Math.min(by, tip[1]) - pad), 0, g.dimY - 1);
  const maxY = clampInt(Math.ceil(Math.max(by, tip[1]) + pad), 0, g.dimY - 1);
  const minZ = clampInt(Math.floor(Math.min(bz, tip[2]) - pad), 0, g.dimZ - 1);
  const maxZ = clampInt(Math.ceil(Math.max(bz, tip[2]) + pad), 0, g.dimZ - 1);

  const cells = new Map();
  const keyOf = (x, y, z) => (y * g.dimZ + z) * g.dimX + x;
  const addLocal = (x, y, z, s) => {
    if (!s || !g.inBounds(x, y, z)) return;
    cells.set(keyOf(x, y, z), { x, y, z, color: s.color, mat: s.mat });
  };

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const rx = x - bx;
        const ry = y - by;
        const rz = z - bz;
        const along = rx * ux + ry * uy + rz * uz;
        if (along < -1.5 || along > len + 0.5) continue;
        const t = clamp(along / len, 0, 1);
        const lv0 = rx * vx + ry * vy + rz * vz;
        const lw0 = rx * wx + ry * wy + rz * wz;
        const lv = lv0 * cr - lw0 * sr;
        const lw = lv0 * sr + lw0 * cr;

        const rBase = t < tipStart
          ? radius * (1.0 - t * 0.06)
          : radius * (1.0 - tipStart * 0.06) * Math.max(0.0, 1.0 - (t - tipStart) / (1.0 - tipStart));
        const rCur = Math.max(t < 0.85 ? 1.15 : minTipR, rBase);

        const ang = Math.atan2(lw, lv);
        const normAng = ang < 0 ? ang + Math.PI * 2 : ang;
        const sector = Math.floor(normAng / sectorAngle);
        const localAng = normAng - (sector + 0.5) * sectorAngle;
        const polyDist = (Math.hypot(lv, lw) * Math.cos(localAng)) / apothem;
        if (polyDist > rCur) continue;

        const isEdge = polyDist > rCur - 0.92;
        const isCore = polyDist < rCur * 0.45;
        addLocal(x, y, z, opts.sampleFn(x, y, z, t, sector, isEdge, isCore));
      }
    }
  }

  let sx = clampInt(Math.round(bx), 0, g.dimX - 1);
  let sy = clampInt(Math.round(by), 0, g.dimY - 1);
  let sz = clampInt(Math.round(bz), 0, g.dimZ - 1);
  const tx = clampInt(Math.round(tip[0]), 0, g.dimX - 1);
  const ty = clampInt(Math.round(tip[1]), 0, g.dimY - 1);
  const tz = clampInt(Math.round(tip[2]), 0, g.dimZ - 1);
  const seedKey = keyOf(sx, sy, sz);
  const pushAxis = (x, y, z) => {
    if (!g.inBounds(x, y, z)) return;
    const k = keyOf(x, y, z);
    if (!cells.has(k)) {
      const t = clamp(((x - bx) * ux + (y - by) * uy + (z - bz) * uz) / len, 0, 1);
      addLocal(x, y, z, opts.sampleFn(x, y, z, t, 0, false, true));
    }
  };
  pushAxis(sx, sy, sz);
  let guard = 0;
  while ((sx !== tx || sy !== ty || sz !== tz) && guard < 256) {
    guard += 1;
    const dx = Math.abs(tx - sx);
    const dy = Math.abs(ty - sy);
    const dz = Math.abs(tz - sz);
    if (dx >= dy && dx >= dz) sx += Math.sign(tx - sx);
    else if (dy >= dz) sy += Math.sign(ty - sy);
    else sz += Math.sign(tz - sz);
    pushAxis(sx, sy, sz);
  }

  const syStride = g.dimZ * g.dimX;
  const szStride = g.dimX;
  const visited = new Set([seedKey]);
  const queue = [seedKey];
  while (queue.length > 0) {
    const cur = queue.pop();
    const c = cells.get(cur);
    if (!c) continue;
    g.set(c.x, c.y, c.z, c.color, c.mat);
    const nbs = [
      c.x > 0 ? cur - 1 : -1,
      c.x + 1 < g.dimX ? cur + 1 : -1,
      c.z > 0 ? cur - szStride : -1,
      c.z + 1 < g.dimZ ? cur + szStride : -1,
      c.y > 0 ? cur - syStride : -1,
      c.y + 1 < g.dimY ? cur + syStride : -1,
    ];
    for (let i = 0; i < 6; i += 1) {
      const nk = nbs[i];
      if (nk >= 0 && cells.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        queue.push(nk);
      }
    }
  }
}

/**
 * Stamps a multi-branch scalloped rose-coral fan rooted at `(bx, by, bz)` oriented along
 * azimuth `yawRad`, keeping every stem and frond >= 2 voxels thick so LOD1 survives cleanly.
 */
export function drawCoralFan(g, base, opts = {}) {
  const [bx, by, bz] = base;
  const yaw = opts.yaw ?? 0;
  const height = opts.height ?? 14;
  const spread = opts.spread ?? 10;
  const branches = opts.branches ?? 5;
  const palette = opts.palette ?? [0x7d2340, 0xa83454, 0xd45672, 0xed8396, 0xf6b8c4];
  const stemMat = opts.stemMat ?? 'glaze';
  const tipMat = opts.tipMat ?? 'plaster';
  const dxDir = Math.cos(yaw);
  const dzDir = Math.sin(yaw);
  const tiltX = opts.tiltX ?? 0;
  const tiltZ = opts.tiltZ ?? 0;

  for (let b = 0; b < branches; b += 1) {
    const f = branches > 1 ? (b / (branches - 1)) * 2 - 1 : 0;
    const hMul = 1.0 - Math.abs(f) * 0.24;
    const bh = height * hMul;
    const lat = f * spread;
    const p0 = [bx, by - 1, bz];
    const p1 = [bx + dxDir * lat * 0.38 + tiltX * 0.3, by + bh * 0.42, bz + dzDir * lat * 0.38 + tiltZ * 0.3];
    const p2 = [bx + dxDir * lat * 0.78 + tiltX * 0.75, by + bh * 0.78, bz + dzDir * lat * 0.78 + tiltZ * 0.75];
    const p3 = [bx + dxDir * lat + tiltX, by + bh, bz + dzDir * lat + tiltZ];

    drawTube(g, [p0, p1, p2, p3], 1.75, 1.28, (vx, vy, vz, t) => {
      const q = qHash3(vx, vy, vz, 709 + b * 17, 2);
      const shadeT = clamp(t * 0.84 + q * 0.16, 0, 0.999);
      return {
        color: pick(palette, shadeT),
        mat: t > 0.74 ? tipMat : stemMat,
      };
    }, { steps: 18, minR: 1.2 });

    // Secondary scalloped fork sprig near upper third of branch
    if (Math.abs(f) > 0.15) {
      const side = Math.sign(f);
      const sp0 = [p2[0], p2[1], p2[2]];
      const sp1 = [
        p2[0] + dxDir * side * 2.8 - dzDir * side * 1.4,
        p2[1] + bh * 0.18,
        p2[2] + dzDir * side * 2.8 + dxDir * side * 1.4,
      ];
      const sp2 = [
        sp1[0] + dxDir * side * 1.8 - dzDir * side * 1.2,
        sp1[1] + bh * 0.14,
        sp1[2] + dzDir * side * 1.8 + dxDir * side * 1.2,
      ];
      drawTube(g, [sp0, sp1, sp2], 1.38, 1.18, (vx, vy, vz, t) => ({
        color: pick(palette, clamp(0.62 + t * 0.36, 0, 0.999)),
        mat: t > 0.45 ? tipMat : stemMat,
      }), { steps: 10, minR: 1.15 });
    }
  }
}

/**
 * Counts 6-connected solid components on any VoxelCraftGrid.
 */
export function countSixConnected(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const sy = dimX * dimZ;
  const sz = dimX;
  let components = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    components += 1;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const y = (cur / sy) | 0;
      const rem = cur - y * sy;
      const z = (rem / sz) | 0;
      const x = rem - z * sz;
      if (x > 0 && cells[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
      if (x + 1 < dimX && cells[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
      if (z > 0 && cells[cur - sz] && !visited[cur - sz]) { visited[cur - sz] = 1; queue[tail++] = cur - sz; }
      if (z + 1 < dimZ && cells[cur + sz] && !visited[cur + sz]) { visited[cur + sz] = 1; queue[tail++] = cur + sz; }
      if (y > 0 && cells[cur - sy] && !visited[cur - sy]) { visited[cur - sy] = 1; queue[tail++] = cur - sy; }
      if (y + 1 < dimY && cells[cur + sy] && !visited[cur + sy]) { visited[cur + sy] = 1; queue[tail++] = cur + sy; }
    }
  }
  return components;
}

export function buildWonderHandle(id, g, ctx = {}, extra = {}) {
  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const fluidContainers = extra.fluidContainers ?? [];
  const h = finish(id, g, ctx, {
    category: 'biome_wonder',
    dryShell: true,
    forbidStaticWater: true,
    rawPruned: pruned.pruned,
    droppedVoxels: pruned.pruned,
    fluidContainers,
    fluidSources: [],
    prunedFloatingVoxels: pruned,
    ...extra,
  });
  h.object3D.userData.dryShell = true;
  h.object3D.userData.forbidStaticWater = true;
  h.object3D.userData.rawPruned = pruned.pruned;
  h.object3D.userData.droppedVoxels = pruned.pruned;
  h.object3D.userData.prunedFloatingVoxels = pruned;
  if (fluidContainers.length > 0) {
    h.object3D.userData.fluidContainers = fluidContainers;
  }
  if (extra.subBiomeId) {
    h.object3D.userData.subBiomeId = extra.subBiomeId;
  }
  return h;
}

export { VoxelCraftGrid, lerpColorHex, shadeColorHex, paint };
