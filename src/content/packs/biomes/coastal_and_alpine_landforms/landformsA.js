/**
 * @file src/content/packs/biomes/coastal_and_alpine_landforms/landformsA.js
 * Shared pure-data micro-voxel landform primitives (vs = 0.05m, 20 voxels = 1.0m)
 * plus the first three sculptural macro-terrain outcrops:
 *   1. `geo_coastal_basalt_tidepool_rock` (~4.80 x 3.80 x 4.40m, dry glazed basin)
 *   2. `geo_alpine_frozen_icicle_cliff_wall` (~4.60 x 5.20 x 3.60m)
 *   3. `geo_canyon_red_sandstone_hoodoo_spire` (~4.20 x 5.80 x 4.00m)
 *
 * Pure data only: zero Three.js imports, explicit canonical semantic materials,
 * zero static fluids, zero fallback solid types, zero spaced middots, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.05;
export const BLOCK_Q = 3;

export const ID_TIDEPOOL_ROCK = 'geo_coastal_basalt_tidepool_rock';
export const ID_ICICLE_CLIFF = 'geo_alpine_frozen_icicle_cliff_wall';
export const ID_CANYON_HOODOO = 'geo_canyon_red_sandstone_hoodoo_spire';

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

export function pick(palette, t) {
  const idx = clampInt(Math.floor(clamp(t, 0, 0.9999) * palette.length), 0, palette.length - 1);
  return palette[idx];
}

export function qHash2(x, z, seed = 17, q = BLOCK_Q) {
  return hash2(Math.floor(x / q), Math.floor(z / q), seed);
}

export function qHash3(x, y, z, seed = 31, q = BLOCK_Q) {
  return hash3(Math.floor(x / q), Math.floor(y / Math.max(2, q)), Math.floor(z / q), seed);
}

export function safeSet(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, color, mat);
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
  const steps = opts.steps ?? 36;
  const taperPow = opts.taperPow ?? 0.9;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  const fluteTwist = opts.fluteTwist ?? 0.14;
  const minThick2 = opts.minThick2 ?? true;
  const minY = opts.minY ?? 0;
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = Math.max(opts.minR ?? 0.65, r0 + (r1 - r0) * Math.pow(t, taperPow));
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    const effR = minThick2 ? Math.max(0.85, r) : r;
    const ir = Math.ceil(effR + fluteAmp + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      const vy = Math.round(cy + dy);
      if (vy < minY || vy >= g.dimY) continue;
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
          const lim = effR + flute + 0.2;
          if (dx * dx + dy * dy + dz * dz <= lim * lim) {
            const s = sampleFn(vx, vy, vz, t, cx, cy, cz, effR);
            if (s) g.set(vx, vy, vz, s.color, s.mat);
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      const cur = samples[i];
      const fill = (bx, by, bz) => sampleFn(bx, by, bz, t, cx, cy, cz, effR);
      bridgeLine(g, prev, cur, fill);
      if (minThick2) {
        bridgeLine(g, [prev[0] + 1, prev[1], prev[2]], [cur[0] + 1, cur[1], cur[2]], fill);
        bridgeLine(g, [prev[0], prev[1], prev[2] + 1], [cur[0], cur[1], cur[2] + 1], fill);
      }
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

export function drawGroundedApron(g, cx, cz, rx, rz, maxH, sampleFn, opts = {}) {
  const seed = opts.seed ?? 101;
  const x0 = clampInt(Math.floor(cx - rx - 3), 0, g.dimX - 1);
  const x1 = clampInt(Math.ceil(cx + rx + 3), 0, g.dimX - 1);
  const z0 = clampInt(Math.floor(cz - rz - 3), 0, g.dimZ - 1);
  const z1 = clampInt(Math.ceil(cz + rz + 3), 0, g.dimZ - 1);

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0
        + Math.sin(ang * (opts.lobeA ?? 3) + seed * 0.13) * (opts.lobeAmp ?? 0.12)
        + Math.cos(ang * (opts.lobeB ?? 5) - seed * 0.21) * (opts.lobeAmp2 ?? 0.06);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const edge = clamp(1 - r2, 0, 1);
      const wave = Math.sin(x * 0.17 + z * 0.15 + seed) * 0.9 * edge;
      const h = Math.max(1, Math.round(1 + edge * (maxH - 1) + wave));
      for (let y = 0; y <= h; y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const s = sampleFn(x, y, z, y === h, edge, Math.sqrt(r2), h);
        if (s) g.set(x, y, z, s.color, s.mat);
      }
    }
  }
}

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
  let vx = uy * 0 - uz * refY;
  let vy = uz * refX - ux * 0;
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
  const tipStart = opts.tipStart ?? 0.64;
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
        if (along < -1.0 || along > len + 0.4) continue;
        const t = clamp(along / len, 0, 1);
        const lv0 = rx * vx + ry * vy + rz * vz;
        const lw0 = rx * wx + ry * wy + rz * wz;
        const lv = lv0 * cr - lw0 * sr;
        const lw = lv0 * sr + lw0 * cr;

        const rBase = t < tipStart
          ? radius * (1.0 - t * 0.08)
          : radius * (1.0 - tipStart * 0.08) * Math.max(0.0, 1.0 - (t - tipStart) / (1.0 - tipStart));
        const rCur = Math.max(t < 0.88 ? 0.85 : 0.56, rBase);

        const ang = Math.atan2(lw, lv);
        const normAng = ang < 0 ? ang + Math.PI * 2 : ang;
        const sector = Math.floor(normAng / sectorAngle);
        const localAng = normAng - (sector + 0.5) * sectorAngle;
        const polyDist = (Math.hypot(lv, lw) * Math.cos(localAng)) / apothem;
        if (polyDist > rCur) continue;

        const isEdge = polyDist > rCur - 0.85;
        const isCore = polyDist < rCur * 0.48;
        addLocal(x, y, z, opts.sampleFn(x, y, z, t, sector, isEdge, isCore));
      }
    }
  }

  let sx = Math.round(bx);
  let sy = Math.round(by);
  let sz = Math.round(bz);
  const tx = Math.round(tip[0]);
  const ty = Math.round(tip[1]);
  const tz = Math.round(tip[2]);
  const seedKey = keyOf(sx, sy, sz);
  const pushAxis = (x, y, z) => {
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

export function drawHexPrism(g, cx, cz, y0, y1, radius, sampleFn, opts = {}) {
  const rot = opts.rot ?? Math.PI / 6;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const leanX = opts.leanX ?? 0;
  const leanZ = opts.leanZ ?? 0;
  const topSlopeX = opts.topSlopeX ?? 0;
  const topSlopeZ = opts.topSlopeZ ?? 0;
  const height = Math.max(1, y1 - y0);
  const loY = Math.max(0, Math.floor(y0));
  const hiY = Math.min(g.dimY - 1, Math.ceil(y1 + Math.abs(topSlopeX) + Math.abs(topSlopeZ) + 1));

  for (let y = loY; y <= hiY; y += 1) {
    const t = clamp((y - y0) / height, 0, 1);
    const scx = cx + leanX * t;
    const scz = cz + leanZ * t;
    const ir = Math.ceil(radius + 1.5);
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        const px = ox * cr - oz * sr;
        const pz = ox * sr + oz * cr;
        const ax = Math.abs(px);
        const az = Math.abs(pz);
        const hex = Math.max(ax * 0.8660254 + az * 0.5, az);
        if (hex > radius) continue;
        const maxLocalY = y1 + (px / Math.max(1, radius)) * topSlopeX + (pz / Math.max(1, radius)) * topSlopeZ;
        if (y > Math.round(maxLocalY)) continue;
        const wx = Math.round(scx + ox);
        const wz = Math.round(scz + oz);
        if (!g.inBounds(wx, y, wz)) continue;
        const isRim = hex > radius - 1.05;
        const isTop = y >= Math.round(maxLocalY) - 1;
        const isCorner = isRim && (Math.abs(ax - az * 1.15) < 1.1 || az > radius * 0.86);
        const s = sampleFn(wx, y, wz, t, isTop, isRim, isCorner, hex / Math.max(0.5, radius));
        if (s) g.set(wx, y, wz, s.color, s.mat);
      }
    }
  }
}

export function buildLandformHandle(id, g, ctx = {}, extra = {}) {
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

// ============================================================================
// 1. geo_coastal_basalt_tidepool_rock (~4.80 x 3.80 x 4.40m, VS = 0.05m)
//    Target biome: coastal_saltmarsh_harbor
//    Hollowed DRY glazed basalt basin (ZERO static fluids!)
// ============================================================================

export function buildCoastalBasaltTidepoolRock(ctx = {}) {
  const dimX = 104;
  const dimY = 82;
  const dimZ = 96;
  const cx = 52;
  const cz = 48;
  const matKeys = ['stone', 'ashlar', 'plaster', 'foliage', 'glaze', 'sand', 'soil'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const wetBasaltPal = [0x1c242e, 0x25303d, 0x303d4d, 0x3c4b5d];
  const seaBasaltPal = [0x333f4e, 0x425061, 0x546375, 0x677688, 0x7c8a9b];
  const capAshlarPal = [0x5e6b79, 0x727f8d, 0x86929f, 0x9aa4b0];
  const dryGlazeBasinPal = [0x1f323a, 0x29414b, 0x35525e, 0x436470];
  const basinRimSaltPal = [0x8e979b, 0xa8afb0, 0xc3c7c4];
  const barnaclePal = [0xa8a7a0, 0xbebcb4, 0xd2cfc6];
  const kelpPal = [0x185230, 0x26703d, 0x3a914c, 0x53ae5a, 0x73c96e];
  const mossTopPal = [0x2a5f32, 0x3d783a, 0x569346, 0x72ac53];
  const coralRosePal = [0x8e2c46, 0xb83f5b, 0xda5e76, 0xee8897, 0xf7b5be];
  const shellSandPal = [0xb0a58e, 0xc4b9a1, 0xd5cbb4];
  const siltPal = [0x2a312e, 0x37403c, 0x45504a];

  // Cohesive wave-cut headland apron (smooth sand bay on front-right edge, zero checkerboard!)
  for (let z = 4; z < dimZ - 4; z += 1) {
    for (let x = 4; x < dimX - 4; x += 1) {
      const nx = (x - cx) / 47.0;
      const nz = (z - cz) / 43.0;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0
        + Math.sin(ang * 3 + 0.5) * 0.08
        + Math.cos(ang * 5 - 0.7) * 0.05;
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const edge = clamp(1 - r2, 0, 1);
      const strataStep = Math.floor((edge * 14 + Math.sin(x * 0.13 + z * 0.09) * 1.4) / 3) * 3;
      const h = Math.max(2, Math.round(2 + strataStep * 0.78));
      const q = qHash2(x, z, 2003, BLOCK_Q);
      const sandBay = Math.sin(ang - 0.75) * 0.5 + 0.5;
      for (let y = 0; y <= h; y += 1) {
        if (y <= 1) {
          g.set(x, y, z, wetBasaltPal[0], 'stone');
        } else if (y === h && r2 > 0.68 && sandBay > 0.52) {
          g.set(x, y, z, pick(shellSandPal, clamp(0.28 + q * 0.65, 0, 0.99)), 'sand');
        } else if (y === h && r2 > 0.56 && sandBay < 0.25 && q < 0.48) {
          g.set(x, y, z, pick(siltPal, clamp(0.2 + q * 1.3, 0, 0.99)), 'soil');
        } else if (y === h && q > 0.62 && h >= 4) {
          g.set(x, y, z, pick(wetBasaltPal, clamp(0.45 + q * 0.45, 0, 0.99)), 'glaze');
        } else {
          const band = clamp(Math.floor(y / 3) * 0.18 + q * 0.2, 0, 0.99);
          g.set(x, y, z, pick(wetBasaltPal, band), 'stone');
        }
      }
    }
  }

  // Natural terraced coastal basalt headland kept clear behind the front tidepool amphitheater
  const poolCX = cx + 10;
  const poolCZ = cz + 15;
  const poolRX = 18.5;
  const poolRZ = 15.0;
  const poolRimY = 18;
  const poolFloorY = 8;

  const layers = [
    { ox: -14, oz: -15, rx: 31, rz: 24, hMax: 75, dipX: -0.32, dipZ: -0.38, seed: 2011 },
    { ox: -25, oz: 1, rx: 20, rz: 21, hMax: 48, dipX: -0.32, dipZ: 0.15, seed: 2027 },
    { ox: 10, oz: -20, rx: 23, rz: 18, hMax: 54, dipX: 0.28, dipZ: -0.34, seed: 2039 },
    { ox: 26, oz: -6, rx: 16, rz: 16, hMax: 32, dipX: 0.28, dipZ: 0.12, seed: 2053 },
  ];

  for (const lay of layers) {
    const lcx = cx + lay.ox;
    const lcz = cz + lay.oz;
    const x0 = clampInt(lcx - lay.rx - 5, 2, dimX - 3);
    const x1 = clampInt(lcx + lay.rx + 5, 2, dimX - 3);
    const z0 = clampInt(lcz - lay.rz - 5, 2, dimZ - 3);
    const z1 = clampInt(lcz + lay.rz + 5, 2, dimZ - 3);
    for (let z = z0; z <= z1; z += 1) {
      if (z >= dimZ - 3) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - lcx) / lay.rx;
        const dz = (z - lcz) / lay.rz;
        const ang = Math.atan2(dz, dx);
        const crag = 1.0 + Math.cos(ang * 4 + lay.seed) * 0.11 + Math.sin(ang * 7 - lay.seed * 0.4) * 0.06;
        const d = Math.hypot(dx, dz) / crag;
        if (d > 1.0) continue;

        // Smooth natural amphitheater ramp down toward the tidepool (no knife-cut chimney!)
        const pdx = (x - poolCX) / poolRX;
        const pdz = (z - poolCZ) / poolRZ;
        const pDist = Math.hypot(pdx, pdz);
        const poolSlopeCap = pDist < 1.65 ? lerp(16, lay.hMax, smoothstep(0.95, 1.65, pDist)) : lay.hMax;

        const tilt = dx * lay.dipX + dz * lay.dipZ;
        const rawH = Math.min(poolSlopeCap, lay.hMax * Math.pow(clamp(1.0 - d * d * 0.72, 0.12, 1.0), 0.6) + tilt * 14);
        const qStep = Math.floor(rawH / 4) * 4;
        const qVar = Math.round((qHash2(x, z, lay.seed, 4) - 0.5) * 4);
        const topY = clampInt(qStep + qVar, 6, Math.min(dimY - 7, lay.hMax));

        for (let y = 0; y <= topY; y += 1) {
          const strataPhase = Math.sin((y + dx * 4 + dz * 3) * 0.42);
          if (d > 0.92 && d < 0.955 && strataPhase < -0.58 && y > 10 && y < topY - 5) continue;

          const q = qHash3(x, y, z, lay.seed + 17, BLOCK_Q);
          const isCap = y >= topY - 1;
          const strataBand = clamp(
            ((Math.floor((y + Math.round(dx * 3)) / 4) % 4) * 0.2) + q * 0.24,
            0,
            0.99
          );
          if (y <= 14) {
            const wetGlaze = d > 0.85 && strataPhase > 0.35 && q > 0.58;
            g.set(x, y, z, pick(wetBasaltPal, strataBand), wetGlaze ? 'glaze' : 'stone');
          } else if (isCap && y >= 48 && q > 0.30) {
            g.set(x, y, z, pick(mossTopPal, clamp(0.28 + q * 0.68, 0, 0.99)), 'foliage');
          } else if (isCap && y >= 24) {
            g.set(x, y, z, pick(capAshlarPal, clamp(0.22 + strataBand * 0.72, 0, 0.99)), 'ashlar');
          } else {
            g.set(x, y, z, pick(seaBasaltPal, clamp(0.16 + (y / 76) * 0.52 + strataBand * 0.3, 0, 0.99)), isCap ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Raised wet-basalt tidepool dike wall enclosing the hollowed DRY basin
  for (let z = poolCZ - 26; z <= poolCZ + 26; z += 1) {
    for (let x = poolCX - 28; x <= poolCX + 28; x += 1) {
      if (!g.inBounds(x, 0, z)) continue;
      const dx = (x - poolCX) / poolRX;
      const dz = (z - poolCZ) / poolRZ;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.8) * 0.08 + Math.cos(ang * 3 - 0.5) * 0.06;
      const d = Math.hypot(dx, dz) / lobe;
      if (d < 0.94 || d > 1.46) continue;

      const q = qHash2(x, z, 2081, BLOCK_Q);
      const rimProfile = 1.0 - Math.abs((d - 1.15) / 0.33);
      const rimH = Math.round(poolRimY - 3 + clamp(rimProfile, 0, 1) * 5 + Math.sin(ang * 5) * 1.6);
      const curTop = findSurfaceY(g, x, z, dimY - 1, 0);
      const targetH = Math.max(curTop, Math.max(10, rimH));
      for (let y = 0; y <= targetH; y += 1) {
        if (y > curTop || d <= 1.24) {
          if (y >= poolRimY - 2 && y <= rimH + 1 && d < 1.12) {
            g.set(x, y, z, pick(basinRimSaltPal, clamp(0.24 + q * 0.62, 0, 0.99)), 'ashlar');
          } else if (y <= 13) {
            g.set(x, y, z, pick(wetBasaltPal, clamp(0.22 + q * 0.58, 0, 0.99)), q > 0.68 && y > 6 ? 'glaze' : 'stone');
          } else {
            g.set(x, y, z, pick(seaBasaltPal, clamp(0.26 + q * 0.55, 0, 0.99)), 'ashlar');
          }
        }
      }
    }
  }

  // Hollow out the open-sky DRY tidepool basin cleanly (capped cleanly at rimY + 14, zero cliff knife-cut!)
  for (let z = poolCZ - 22; z <= poolCZ + 22; z += 1) {
    for (let x = poolCX - 25; x <= poolCX + 25; x += 1) {
      const dx = (x - poolCX) / (poolRX - 0.8);
      const dz = (z - poolCZ) / (poolRZ - 0.8);
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.8) * 0.08 + Math.cos(ang * 3 - 0.5) * 0.06;
      const d = Math.hypot(dx, dz) / lobe;
      if (d > 1.0) continue;

      const dishY = Math.round(poolFloorY + Math.pow(d, 2.2) * 5.2);
      for (let y = dishY + 1; y <= poolRimY + 16; y += 1) {
        if (g.inBounds(x, y, z)) g.clear(x, y, z);
      }
      for (let y = 0; y <= dishY - 2; y += 1) {
        g.set(x, y, z, wetBasaltPal[0], 'stone');
      }
      const ring = Math.floor(d * 4) / 4;
      const q = qHash2(x, z, 2111, BLOCK_Q);
      for (let y = Math.max(2, dishY - 1); y <= dishY; y += 1) {
        if (d > 0.78 && d < 0.92 && q > 0.54) {
          g.set(x, y, z, pick(shellSandPal, 0.35 + q * 0.45), 'sand');
        } else {
          g.set(x, y, z, pick(dryGlazeBasinPal, clamp(ring * 0.72 + q * 0.28, 0, 0.99)), 'glaze');
        }
      }
    }
  }

  // Smooth river-worn basalt pebbles grounded inside dry tidepool floor
  const basinPebbles = [
    [poolCX - 5, poolCZ - 3, 3.2, 2.2, 2.6],
    [poolCX + 6, poolCZ + 4, 2.8, 1.9, 2.4],
    [poolCX + 2, poolCZ - 6, 2.4, 1.7, 2.2],
  ];
  for (const [px, pz, rx, ry, rz] of basinPebbles) {
    const fy = findSurfaceY(g, px, pz, 18, 2);
    stampEllipsoid(g, px, fy + 0.4, pz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: pick(ny > 0.35 ? capAshlarPal : wetBasaltPal, clamp(0.32 + ny * 0.48, 0, 0.99)),
      mat: ny > 0.45 ? 'ashlar' : 'glaze',
    }));
  }

  // Dramatic branching rose tidepool coral tufts anchored firmly on basin rim & wave ledges
  const coralSites = [
    [poolCX - 14, poolCZ + 5, 1.0],
    [poolCX + 13, poolCZ - 3, 1.15],
    [poolCX - 4, poolCZ + 13, 0.95],
    [poolCX + 5, poolCZ - 12, 1.05],
    [cx - 24, cz + 14, 1.1],
    [cx + 27, cz + 0, 0.95],
  ];
  for (let ci = 0; ci < coralSites.length; ci += 1) {
    const [ox, oz, scale] = coralSites[ci];
    const baseY = findSurfaceY(g, ox, oz, 36, 3);
    if (baseY < 3) continue;
    for (let dy = -2; dy <= 2; dy += 1) {
      safeSet(g, ox, baseY + dy, oz, coralRosePal[0], 'foliage');
      safeSet(g, ox + 1, baseY + dy, oz, coralRosePal[1], 'foliage');
      safeSet(g, ox, baseY + dy, oz + 1, coralRosePal[1], 'foliage');
      safeSet(g, ox + 1, baseY + dy, oz + 1, coralRosePal[0], 'foliage');
    }
    const branches = 5;
    for (let b = 0; b < branches; b += 1) {
      const a = (b / branches) * Math.PI * 2 + ci * 0.7;
      const spread = (4.2 + (b % 2) * 1.4) * scale;
      const rise = (6.2 + (b % 3) * 1.8) * scale;
      const pts = [
        [ox, baseY, oz],
        [ox + Math.cos(a) * spread * 0.55, baseY + rise * 0.58, oz + Math.sin(a) * spread * 0.55],
        [ox + Math.cos(a) * spread, baseY + rise, oz + Math.sin(a) * spread],
      ];
      drawTube(g, pts, 1.15, 0.78, (vx, vy, vz, t) => ({
        color: pick(coralRosePal, clamp(0.16 + t * 0.82, 0, 0.99)),
        mat: t > 0.72 && (b % 2 === 0) ? 'plaster' : 'foliage',
      }), { steps: 10, minThick2: true });
    }
  }

  // Lush emerald kelp ribbons hugging exposed cliff walls with verified solid attachment!
  const kelpRibbons = [
    [cx - 32, 42, cz + 18, 28, 0, 1],
    [cx - 19, 52, cz + 16, 32, 0, 1],
    [cx - 6, 46, cz + 14, 24, 0, 1],
    [cx + 12, 44, cz + 2, 24, 0, 1],
    [cx - 16, 54, cz - 28, 36, 0, -1],
    [cx + 14, 42, cz - 24, 26, 0, -1],
    [cx - 39, 36, cz - 8, 24, -1, 0],
    [cx + 34, 28, cz - 6, 18, 1, 0],
  ];
  for (let ki = 0; ki < kelpRibbons.length; ki += 1) {
    const [kx, ky, kz, len, dirX, dirZ] = kelpRibbons[ki];
    let started = false;
    let prevX = kx;
    let prevZ = kz;
    for (let dy = 0; dy <= len; dy += 1) {
      const curY = Math.max(2, ky - dy);
      const sway = Math.round(Math.sin(dy * 0.24 + ki * 1.1) * 1.3);
      const qx = dirX === 0 ? kx + sway : kx;
      const qz = dirZ === 0 ? kz + sway : kz;
      let hitX = -1;
      let hitZ = -1;
      for (let probe = 0; probe < 28; probe += 1) {
        const tx = qx - dirX * probe;
        const tz = qz - dirZ * probe;
        if (isSolidAt(g, tx, curY, tz)) {
          hitX = tx;
          hitZ = tz;
          break;
        }
      }
      if (hitX < 0) continue;
      const sx = hitX + dirX;
      const sz = hitZ + dirZ;
      const col = pick(kelpPal, clamp(0.18 + (dy / len) * 0.72, 0, 0.99));
      if (started) {
        bridgeLine(g, [prevX, curY + 1, prevZ], [sx, curY + 1, sz], () => ({ color: col, mat: 'foliage' }));
      }
      // Always seat kelp directly against hit solid face (6-connected!)
      safeSet(g, hitX, curY, hitZ, pick(kelpPal, 0.14), 'foliage');
      safeSet(g, sx, curY, sz, col, 'foliage');
      const ox = dirX === 0 ? 1 : 0;
      const oz = dirZ === 0 ? 1 : 0;
      if (isSolidAt(g, hitX + ox, curY, hitZ + oz)) {
        safeSet(g, hitX + ox, curY, hitZ + oz, pick(kelpPal, 0.22), 'foliage');
        safeSet(g, sx + ox, curY, sz + oz, pick(kelpPal, clamp(0.32 + (dy / len) * 0.55, 0, 0.99)), 'foliage');
      }
      prevX = sx;
      prevZ = sz;
      started = true;
    }
  }

  // Organic broken pale barnacle clusters encrusted in tidal pockets (no harsh single white stripe!)
  for (let y = 6; y <= 21; y += 1) {
    for (let z = 6; z < dimZ - 6; z += 1) {
      for (let x = 6; x < dimX - 6; x += 1) {
        if (!isSolidAt(g, x, y, z)) continue;
        const mk = matAt(g, x, y, z);
        if (mk !== 'stone' && mk !== 'ashlar') continue;
        const nX = !isSolidAt(g, x + 1, y, z) ? 1 : (!isSolidAt(g, x - 1, y, z) ? -1 : 0);
        const nZ = !isSolidAt(g, x, y, z + 1) ? 1 : (!isSolidAt(g, x, y, z - 1) ? -1 : 0);
        if (nX === 0 && nZ === 0) continue;
        const tidalPatch = Math.sin(x * 0.19 - z * 0.16) * 0.5 + Math.cos(y * 0.52 + x * 0.08) * 0.5;
        const q = qHash3(x, y, z, 2153, BLOCK_Q);
        if (tidalPatch > 0.22 && q > 0.55) {
          const bc = pick(barnaclePal, clamp((q - 0.5) * 1.9, 0, 0.99));
          g.set(x, y, z, bc, 'plaster');
          if (hash2(x * 3 + y, z, 2161) > 0.68) {
            if (nX !== 0) safeSet(g, x + nX, y, z, bc, 'plaster');
            else safeSet(g, x, y, z + nZ, bc, 'plaster');
          }
        }
      }
    }
  }

  const fluidContainers = Object.freeze([
    Object.freeze({
      id: 'coastal_tidepool_basin',
      kind: 'tidepool_basin',
      initialMass: 0,
      dryShell: true,
      forbidStaticWater: true,
      closedShell: true,
      rimY: Number((poolRimY * VOXEL_SIZE_METERS).toFixed(3)),
      floorY: Number((poolFloorY * VOXEL_SIZE_METERS).toFixed(3)),
      innerRadiusM: Number((poolRX * VOXEL_SIZE_METERS * 0.85).toFixed(3)),
    }),
  ]);

  return buildLandformHandle(ID_TIDEPOOL_ROCK, g, ctx, {
    subBiomeId: 'coastal_saltmarsh_harbor',
    fluidContainers,
  });
}

// ============================================================================
// 2. geo_alpine_frozen_icicle_cliff_wall (~4.60 x 5.20 x 3.60m, VS = 0.05m)
//    Target biome: alpine_snowpeak
// ============================================================================

export function buildAlpineFrozenIcicleCliffWall(ctx = {}) {
  const dimX = 100;
  const dimY = 112;
  const dimZ = 80;
  const cx = 50;
  const cz = 40;
  const matKeys = ['stone', 'ashlar', 'snow', 'ice', 'glaze', 'emissive_rune'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const granitePal = [0x2f3744, 0x3e4959, 0x515e70, 0x677588, 0x7e8ca0];
  const cleavedAshlarPal = [0x616e80, 0x768496, 0x8d9bab, 0xa3b0be];
  const snowPal = [0xc9d9e8, 0xdbe7f2, 0xebf2f8, 0xf5f9fc];
  const icePal = [0x2a82b8, 0x4ca9dc, 0x80d1f3, 0xb8eafc, 0xe1f7ff];
  const glazeIcePal = [0x3d94c7, 0x64bce6, 0x99def7];
  const runeCyanPal = [0x58d2ff, 0x92e8ff, 0xd1f7ff];

  // Grounded granite scree & wind-packed snow apron (4.60m x 3.60m footprint)
  drawGroundedApron(g, cx, cz, 45.5, 35.5, 10, (x, y, z, isTop, edge) => {
    const q = qHash2(x, z, 3001, BLOCK_Q);
    if (y <= 1) return { color: granitePal[0], mat: 'stone' };
    if (isTop && (z > cz + 5 || q > 0.34 || edge < 0.35)) {
      return { color: pick(snowPal, clamp(0.28 + q * 0.65, 0, 0.99)), mat: 'snow' };
    }
    return { color: pick(granitePal, clamp(0.2 + edge * 0.44 + q * 0.24, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 2, lobeB: 5, lobeAmp: 0.08, seed: 31 });

  // Sculpted jagged alpine granite crag peak (tapered back buttresses, ZERO boxy slab rear!)
  for (let y = 0; y <= 98; y += 1) {
    const t = y / 98;
    const halfW = 43.0 * (1.0 - Math.pow(t, 1.55) * 0.22);
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x += 1) {
      const nx = (x - cx) / Math.max(1, halfW);
      // Curved amphitheater arc + asymmetric twin alpine crag peaks on ridge line!
      const arcBack = -13 + nx * nx * 16;
      const peakMain = 95 - Math.pow(Math.abs(nx + 0.14), 1.35) * 32;
      const peakShoulder = 83 - Math.pow(Math.abs(nx - 0.52), 1.4) * 34;
      const jagged = Math.sin(x * 0.21) * 3.8 + Math.cos(x * 0.09 + 0.8) * 3.2;
      const topRidge = Math.max(peakMain, peakShoulder) + jagged;
      if (y > topRidge) continue;

      const faultRib = Math.cos(nx * Math.PI * 3.2 + t * 0.7) * 5.2 + Math.sin(x * 0.22 - y * 0.06) * 2.4;
      // Dramatic rear granite buttress slope flaring wide at base and tapering cleanly toward crest!
      const backButtress = 14 + (1.0 - t) * 20 + Math.cos(nx * 3.8 + 0.5) * 6.0 * (1.0 - t * 0.45);
      const overhang = smoothstep(54, 84, y) * 16.5 - Math.exp(-Math.pow((y - 44) / 14, 2)) * 4.5;
      const zFront = Math.round(cz + arcBack + 6 + overhang + faultRib * 0.52);
      const zBack = clampInt(cz + arcBack - backButtress - faultRib * 0.42, 4, dimZ - 5);

      for (let z = zBack; z <= Math.min(dimZ - 6, zFront); z += 1) {
        const isFront = z >= zFront - 1;
        const isBack = z <= zBack + 2;
        const q = qHash3(x, y, z, 3037, BLOCK_Q);
        // Diagonal fault-cleaved granite banding (zero flat horizontal barcode stripes!)
        const fault = Math.floor((y * 0.65 + (x - cx) * 0.34 + (z - cz) * 0.22) / 6);

        // Bold branching pale-cyan crystal veins recessed along exposed front dihedral fissures!
        const vein1 = Math.abs((x - (cx - 10)) + Math.sin(y * 0.09) * 5.5 - (y - 40) * 0.22);
        const vein2 = Math.abs((x - (cx + 14)) - Math.sin(y * 0.08 + 0.9) * 5.0 + (y - 34) * 0.16);
        const vein3 = Math.abs((x - cx) + Math.cos(y * 0.12) * 3.2);
        const onVein = z >= zFront - 2 && y >= 12 && y <= 78 && (vein1 < 1.85 || vein2 < 1.75 || (vein3 < 1.55 && y < 62));

        if (onVein) {
          g.set(x, y, z, pick(runeCyanPal, clamp(0.45 + q * 0.52, 0, 0.99)), 'emissive_rune');
          continue;
        }

        const isEdgeCleaved = (isFront || isBack) && ((fault & 3) === 0) && q > 0.62;
        const shade = clamp(0.2 + t * 0.36 + ((fault % 3) * 0.04) + (q - 0.5) * 0.16, 0, 0.99);
        g.set(x, y, z, pick(isEdgeCleaved ? cleavedAshlarPal : granitePal, shade), isEdgeCleaved ? 'ashlar' : 'stone');
      }
    }
  }

  // Draped overhanging snow cornice crowning the jagged summit ridge & rear slopes
  for (let x = 6; x < dimX - 6; x += 1) {
    const nx = (x - cx) / 43.0;
    if (Math.abs(nx) > 1.0) continue;
    for (let z = 6; z < dimZ - 4; z += 1) {
      const topRock = findSurfaceY(g, x, z, 98, 20);
      if (topRock < 20) continue;
      // Leave steep lower granite flank exposed while blanketing upward-facing shelves & crest
      // Skip lower vertical side-ledge snow bars that create striped side silhouettes
      if (z < cz + 2 && topRock < 64 && Math.abs(nx) > 0.72) continue;
      const frontLip = z > cz + 3;
      const driftWave = Math.sin(x * 0.16 + z * 0.1) * 1.6 + Math.cos(x * 0.09) * 1.2;
      const q = qHash2(x, z, 3079, BLOCK_Q);
      const snowH = clampInt(Math.round((frontLip ? 4.8 : 2.8) + driftWave + q * 1.4), 2, 7);
      for (let dy = 1; dy <= snowH; dy += 1) {
        const wy = topRock + dy;
        if (wy >= dimY - 8) break;
        const isUnderLip = frontLip && dy === 1 && q > 0.52;
        g.set(x, wy, z, pick(isUnderLip ? icePal : snowPal, clamp(0.32 + (dy / snowH) * 0.62, 0, 0.99)), isUnderLip ? 'ice' : 'snow');
      }
    }
  }

  // Sculpted jagged granite flank buttresses hugging left/right/back feet for 360-degree richness
  const backCrags = [
    [cx - 28, 18, cz - 14, 11, 20, 11],
    [cx + 27, 16, cz - 13, 10, 18, 10],
    [cx - 2, 22, cz - 24, 14, 24, 10],
  ];
  for (const [bx, by, bz, rx, ry, rz] of backCrags) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const q = qHash3(vx, vy, vz, 3163, BLOCK_Q);
      if (ny > 0.52 && q > 0.3) return { color: pick(snowPal, 0.45 + q * 0.5), mat: 'snow' };
      return { color: pick(granitePal, clamp(0.2 + ny * 0.35 + q * 0.3, 0, 0.99)), mat: ny > 0.3 ? 'ashlar' : 'stone' };
    });
  }

  // Thick cascading organ-pipe icicle curtain with open gaps revealing glowing cyan veins behind!
  const icicleCurtain = [];
  for (let i = -16; i <= 16; i += 1) {
    // Deliberate open dramatic framing windows around i = -6..-4 and i = +5..+7 to reveal crystal veins!
    if (i === -5 || i === 6) continue;
    const ix = cx + i * 2 + (i % 2 === 0 ? 0 : 1);
    const nx = (ix - cx) / 42.0;
    if (Math.abs(nx) > 0.92) continue;
    const arcBack = -13 + nx * nx * 16;
    const baseZ = Math.round(cz + arcBack + 21 + Math.cos(i * 0.6) * 2.5);
    let anchorY = -1;
    let anchorZ = baseZ;
    for (let pz = baseZ; pz >= cz - 14; pz -= 1) {
      const sy = findSurfaceY(g, ix, pz, 98, 54);
      if (sy >= 54) {
        let botY = sy;
        while (botY > 52 && isSolidAt(g, ix, botY - 1, pz)) botY -= 1;
        anchorY = botY;
        anchorZ = pz;
        break;
      }
    }
    if (anchorY < 54) continue;
    const harmonic = Math.abs(Math.sin(i * 0.5 + 0.3));
    const len = Math.round(18 + harmonic * 44 + (Math.abs(i) < 10 ? 13 : 0));
    const rad = i % 3 === 0 ? 2.5 : 1.7;
    icicleCurtain.push([ix, anchorY + 2, anchorZ, len, rad, i % 3 === 0]);
  }

  for (let k = 0; k < icicleCurtain.length; k += 1) {
    const [ix, iy, iz, len, rad0, hasCoreGlow] = icicleCurtain[k];
    for (let dy = 0; dy <= len; dy += 1) {
      const wy = iy - dy;
      if (wy < 2) break;
      const t = dy / len;
      const r = Math.max(t < 0.78 ? 0.92 : 0.6, rad0 * (1.0 - Math.pow(t, 1.35) * 0.72));
      const ir = Math.ceil(r);
      const useGlaze = (k + Math.floor(dy / 6)) % 3 === 0;
      const pal = useGlaze ? glazeIcePal : icePal;
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dz * dz > r * r + 0.15) continue;
          const isGlowCore = hasCoreGlow && Math.abs(dx) <= 0.5 && Math.abs(dz) <= 0.5 && t > 0.22 && t < 0.70;
          const shade = clamp(0.18 + (1 - t) * 0.52 + (dx < 0 ? 0.2 : 0), 0, 0.99);
          safeSet(g, ix + dx, wy, iz + dz, isGlowCore ? runeCyanPal[1] : pick(pal, shade), isGlowCore ? 'emissive_rune' : (useGlaze ? 'glaze' : 'ice'));
        }
      }
      if (dy <= 5) {
        for (let bz = 1; bz <= 4; bz += 1) {
          safeSet(g, ix, wy, iz - bz, pick(icePal, 0.55), 'ice');
          safeSet(g, ix + 1, wy, iz - bz, pick(icePal, 0.45), 'ice');
        }
      }
    }
  }

  // Secondary lower ice-stalagmite cluster with glowing pale-cyan crystal cores
  const lowerSpires = [
    [[cx - 18, 4, cz + 14], [cx - 14, 36, cz + 19], 3.8, 0.2],
    [[cx + 4, 4, cz + 12], [cx + 2, 41, cz + 17], 4.2, 0.7],
    [[cx + 22, 4, cz + 18], [cx + 25, 30, cz + 23], 3.5, 1.1],
    [[cx - 30, 3, cz + 22], [cx - 33, 22, cz + 25], 3.0, 0.4],
    [[cx + 12, 4, cz + 22], [cx + 14, 25, cz + 26], 3.1, 0.9],
  ];
  for (const [bPt, tPt, rad, rot] of lowerSpires) {
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.62,
      sampleFn: (x, y, z, t, sector, isEdge, isCore) => {
        if ((isCore || sector === 1) && t > 0.26 && t < 0.80) {
          return { color: pick(runeCyanPal, 0.52 + t * 0.4), mat: 'emissive_rune' };
        }
        return {
          color: pick(icePal, clamp((sector % 2 === 0 ? 0.24 : 0.58) + (isEdge ? 0.22 : 0) + t * 0.16, 0, 0.99)),
          mat: sector % 3 === 0 ? 'glaze' : 'ice',
        };
      },
    });
  }

  return buildLandformHandle(ID_ICICLE_CLIFF, g, ctx, {
    subBiomeId: 'alpine_snowpeak',
  });
}

// ============================================================================
// 3. geo_canyon_red_sandstone_hoodoo_spire (~4.20 x 5.80 x 4.00m, VS = 0.05m)
//    Target biome: amber_canyon_badlands
// ============================================================================

export function buildCanyonRedSandstoneHoodooSpire(ctx = {}) {
  const dimX = 92;
  const dimY = 124;
  const dimZ = 88;
  const cx = 46;
  const cz = 44;
  const matKeys = ['stone', 'ashlar', 'plaster', 'sand', 'foliage', 'timber'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const strataPal = [
    0x5c2316, // deep iron-oxide rust
    0x8a341c, // burnt sienna
    0xb54b24, // canyon terracotta
    0xd47632, // amber ochre
    0xe4a557, // warm honey sandstone
    0x964024, // red shale notch
    0xc4602c, // canyon rust
    0xdfd0ad, // pale gypsum seam
    0xad4f28, // dark ochre ledge
    0x702d1b, // maroon mudstone band
  ];
  const capCreamPal = [0xaa6e42, 0xbe824f, 0xd09862, 0xdead78];
  const capTerracottaPal = [0x8c3a1f, 0xb05128, 0xca6a33, 0xdc8c48];
  const talusSandPal = [0xb37444, 0xc78952, 0xd69d62, 0xe2b176];
  const sageLeafPal = [0x3d4a29, 0x526234, 0x6b7c46, 0x84955c, 0x9caa73];
  const sageStemPal = [0x544434, 0x6a5743, 0x7e6850];

  // Natural wind-drifted canyon talus apron (4.20m x 4.00m footprint)
  drawGroundedApron(g, cx, cz, 41.5, 39.5, 9, (x, y, z, isTop, edge, radN) => {
    const q = qHash2(x, z, 4001, BLOCK_Q);
    if (y <= 1) return { color: talusSandPal[0], mat: 'sand' };
    if (isTop && radN > 0.30) {
      const ripple = Math.sin(Math.floor(x / 4) * 0.65 + Math.floor(z / 4) * 0.25);
      return { color: pick(talusSandPal, clamp(0.4 + ripple * 0.28 + (q - 0.5) * 0.22, 0, 0.99)), mat: 'sand' };
    }
    const band = clampInt(Math.floor((y + Math.round(q * 2)) / 3), 0, 3);
    return { color: strataPal[band], mat: 'stone' };
  }, { lobeA: 3, lobeB: 5, lobeAmp: 0.11, seed: 53 });

  // Main wind-eroded stratified sandstone hoodoo spire with flat cross-bedded cantilevered capstone!
  const maxH = 114;
  for (let y = 0; y <= maxH; y += 1) {
    const t = y / maxH;
    const leanX = Math.sin(t * Math.PI * 1.12 - 0.35) * 4.4 + smoothstep(0.68, 0.94, t) * 7.8;
    const leanZ = Math.cos(t * Math.PI * 0.88) * 2.1 + smoothstep(0.70, 0.96, t) * 3.8;

    let rBase;
    if (t < 0.26) {
      rBase = lerp(27.5, 16.0, smoothstep(0, 0.26, t));
    } else if (t < 0.56) {
      rBase = lerp(16.0, 11.4, smoothstep(0.26, 0.56, t));
    } else if (t < 0.72) {
      rBase = 11.4 - Math.sin(((t - 0.56) / 0.16) * Math.PI) * 2.1;
    } else if (t < 0.86) {
      rBase = lerp(10.8, 28.5, Math.pow((t - 0.72) / 0.14, 0.62));
    } else {
      // Broad stepped flat canyon mesa slab (no flying-saucer cone button!)
      rBase = lerp(28.5, 25.0, (t - 0.86) / 0.14);
    }

    const notchFade = 1.0 - smoothstep(0.84, 0.92, t);
    const shelfNotch = (Math.sin(y * 0.35) * 1.7 + Math.cos(y * 0.78) * 1.1) * notchFade;
    const isCap = t >= 0.74;
    const strataIdx = Math.floor((y + Math.sin(y * 0.08) * 2) / 4) % strataPal.length;
    const isGypsum = strataIdx === 7 && !isCap;

    const rX = Math.max(7.2, (rBase + shelfNotch) * (isCap ? 1.2 : 1.02));
    const rZ = Math.max(6.8, (rBase + shelfNotch) * (isCap ? 1.0 : 0.92));
    const irX = Math.ceil(rX + 6);
    const irZ = Math.ceil(rZ + 6);

    for (let oz = -irZ; oz <= irZ; oz += 1) {
      for (let ox = -irX; ox <= irX; ox += 1) {
        const ang = Math.atan2(oz, ox);
        // Deep vertical wind-fluted canyon rock facets breaking lathe symmetry!
        const facet = Math.cos(ang * 3 + 0.4 + t * 0.6) * 0.14
          + Math.sin(ang * 5 - 0.8) * 0.09
          + Math.cos(ang * 8 + t * 1.2) * 0.04;
        const cPush = isCap ? (1.0 + Math.max(0, Math.cos(ang - 0.45)) * 0.24 * smoothstep(0.72, 0.84, t)) : 1.0;
        const dNorm = Math.hypot(ox / rX, oz / rZ) / ((1.0 + facet) * cPush);
        if (dNorm > 1.0) continue;

        // Craggy asymmetric stepped flat mesa caprock top (NO dome button, NO diagonal pie slice!)
        if (y > 105) {
          const capShelf = 109 + Math.round(Math.sin(ox * 0.14 + oz * 0.12) * 3.0 + Math.cos(ox * 0.09 - oz * 0.16) * 2.5 - (ox * 0.08));
          if (y > capShelf) continue;
        }

        const wx = Math.round(cx + leanX + ox);
        const wz = Math.round(cz + leanZ + oz);
        if (!g.inBounds(wx, y, wz)) continue;

        const q = qHash3(wx, y, wz, 4057, BLOCK_Q);
        if (isGypsum) {
          g.set(wx, y, wz, strataPal[7], 'plaster');
        } else if (isCap) {
          // Cross-bedded weathered warm sandstone mesa slab (natural horizontal rock layers!)
          const capBand = Math.floor((y + Math.sin(wx * 0.09 - wz * 0.08) * 1.5) / 3);
          const isTopCrust = y >= 106;
          if (isTopCrust) {
            const capQ = qHash3(wx, y, wz, 4099, 5);
            g.set(wx, y, wz, pick(capQ > 0.56 ? capCreamPal : capTerracottaPal, clamp(0.32 + capQ * 0.58, 0, 0.99)), 'ashlar');
          } else {
            g.set(wx, y, wz, pick(capTerracottaPal, clamp(0.18 + (capBand % 4) * 0.2 + q * 0.22, 0, 0.99)), dNorm > 0.86 ? 'ashlar' : 'stone');
          }
        } else {
          const localBand = (strataIdx + (Math.round(Math.sin(wx * 0.07 + wz * 0.06)) > 0 ? 1 : 0) + strataPal.length) % strataPal.length;
          const col = localBand === 7 ? capCreamPal[2] : strataPal[localBand];
          g.set(wx, y, wz, col, localBand === 7 ? 'plaster' : (shelfNotch > 0.7 && dNorm > 0.82 ? 'ashlar' : 'stone'));
        }
      }
    }
  }

  // Secondary sentinel hoodoo finger spire anchored to -X / -Z flank
  const fCX = cx - 22;
  const fCZ = cz - 14;
  for (let y = 0; y <= 60; y += 1) {
    const t = y / 60;
    const r = t < 0.62
      ? lerp(12.5, 6.4, t / 0.62)
      : (t < 0.86 ? lerp(6.4, 11.4, (t - 0.62) / 0.24) : lerp(11.4, 9.2, (t - 0.86) / 0.14));
    const notch = Math.sin(y * 0.42) * 1.1;
    const effR = Math.max(4.5, r + notch);
    const strataIdx = Math.floor(y / 4) % strataPal.length;
    for (let oz = -Math.ceil(effR + 2); oz <= Math.ceil(effR + 2); oz += 1) {
      for (let ox = -Math.ceil(effR + 2); ox <= Math.ceil(effR + 2); ox += 1) {
        if (Math.hypot(ox, oz) > effR) continue;
        const wx = fCX + ox;
        const wz = fCZ + oz;
        if (!g.inBounds(wx, y, wz)) continue;
        const col = t > 0.86 ? pick(capTerracottaPal, 0.5 + qHash2(wx, wz, 4091, BLOCK_Q) * 0.45) : strataPal[strataIdx];
        const mat = strataIdx === 7 ? 'plaster' : (t > 0.84 ? 'ashlar' : 'stone');
        g.set(wx, y, wz, col, mat);
      }
    }
  }

  // Angular stratified talus boulders wedged around the base apron
  const talusBoulders = [
    [cx + 22, 6, cz + 18, 9.8, 7.2, 7.8],
    [cx - 20, 7, cz + 16, 8.6, 6.4, 7.5],
    [cx + 18, 8, cz - 19, 10.4, 7.6, 8.4],
    [cx - 6, 5, cz + 26, 8.2, 5.8, 6.6],
    [cx + 28, 4, cz - 4, 7.2, 5.0, 6.0],
  ];
  for (const [bx, by, bz, rx, ry, rz] of talusBoulders) {
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      const idx = clampInt(Math.floor(vy / 3), 0, strataPal.length - 1);
      return { color: strataPal[idx], mat: ny > 0.5 ? 'ashlar' : 'stone' };
    });
  }

  // Fuller hardy desert sagebrush / canyon scrub rooted firmly on talus shelves
  const scrubSites = [
    [cx + 24, cz + 14, 1.15],
    [cx - 18, cz + 21, 1.05],
    [cx + 16, cz - 15, 1.05],
    [cx - 27, cz - 4, 0.95],
  ];
  for (let si = 0; si < scrubSites.length; si += 1) {
    const [sx, sz, scale] = scrubSites[si];
    const sy = findSurfaceY(g, sx, sz, 28, 2);
    if (sy < 2) continue;
    for (let dy = -2; dy <= 3; dy += 1) {
      safeSet(g, sx, sy + dy, sz, sageStemPal[0], 'timber');
      safeSet(g, sx + 1, sy + dy, sz, sageStemPal[1], 'timber');
    }
    const stems = 5;
    for (let b = 0; b < stems; b += 1) {
      const a = (b / stems) * Math.PI * 2 + si * 0.85;
      const spread = (5.0 + (b % 2) * 1.6) * scale;
      const rise = (6.4 + (b % 3) * 1.8) * scale;
      const tipX = sx + Math.cos(a) * spread;
      const tipY = sy + rise;
      const tipZ = sz + Math.sin(a) * spread;
      drawTube(g, [[sx, sy, sz], [sx + Math.cos(a) * spread * 0.45, sy + rise * 0.65, sz + Math.sin(a) * spread * 0.45], [tipX, tipY, tipZ]], 1.15, 0.78, (vx, vy, vz, t) => ({
        color: pick(t < 0.55 ? sageStemPal : sageLeafPal, clamp(0.2 + t * 0.7, 0, 0.99)),
        mat: t < 0.5 ? 'timber' : 'foliage',
      }), { steps: 10, minThick2: true });
      stampEllipsoid(g, tipX, tipY + 0.5, tipZ, 3.6 * scale, 2.4 * scale, 3.4 * scale, (vx, vy, vz, nx, ny) => {
        const q = qHash3(vx, vy, vz, 4127 + si + b, 2);
        return { color: pick(sageLeafPal, clamp(0.28 + ny * 0.36 + q * 0.3, 0, 0.99)), mat: 'foliage' };
      });
    }
  }

  return buildLandformHandle(ID_CANYON_HOODOO, g, ctx, {
    subBiomeId: 'amber_canyon_badlands',
  });
}
