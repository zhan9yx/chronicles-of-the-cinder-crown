/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_emeraldbough_root_arch_glade.js
 * Standalone V3 micro-voxel biome wonder: Emeraldbough Root Arch Glade (W-DRY).
 * Pure deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 124;
const H = 96;
const D = 124;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_biome_emeraldbough_root_arch_glade';

export const spec = Object.freeze({
  id: entryId,
  name: 'Emeraldbough Root Arch Glade',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'dappled_emerald_glade',
  sunElevationDeg: 40,
  sunColor: 0xfff0d4,
  ambientColor: 0x6f8b76,
  ambientIntensity: 0.68,
  fogColor: 0xb7c9bc,
  fogDensity: 0.0072,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 41) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 59) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 41) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2(x, z, seed = 41) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 37) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 59) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c000 = hash3i(ix, iy, iz, seed);
  const c100 = hash3i(ix + 1, iy, iz, seed);
  const c010 = hash3i(ix, iy + 1, iz, seed);
  const c110 = hash3i(ix + 1, iy + 1, iz, seed);
  const c001 = hash3i(ix, iy, iz + 1, seed);
  const c101 = hash3i(ix + 1, iy, iz + 1, seed);
  const c011 = hash3i(ix, iy + 1, iz + 1, seed);
  const c111 = hash3i(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return y0 + (y1 - y0) * fz;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function bezier3(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const b0 = u * u * u;
  const b1 = 3 * u * u * t;
  const b2 = 3 * u * t * t;
  const b3 = t * t * t;
  return [
    b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0],
    b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1],
    b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2],
  ];
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const soilDark = paint('plaster', 0x4b3f33);
  const stoneMoss = paint('plaster', 0x6f7568);
  const mossDeep = paint('plaster', 0x466d3e);
  const mossBright = paint('plaster', 0x5c8c4a);
  const barkDark = paint('timber', 0x4f3a2a);
  const barkMid = paint('timber', 0x674d38);
  const leafDeep = paint('plaster', 0x2f6338);
  const leafMid = paint('plaster', 0x427e43);
  const leafSun = paint('plaster', 0x65a352);
  const amberResin = paint('glaze', 0xd8a346);

  // 1. Organic mossy glade floor with gentle passage through the center, grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 151);
      const warpB = fbm2(x * 0.09, z * 0.09, 251);
      const maxR = 56 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4.5 - (maxR - 11)) / 11, 0, 1);
      const bankRaise = Math.min(1, Math.abs(dx) / 28);
      const rawH = Math.round((5 + bankRaise * 9 + warpB * 2.8) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, 24);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 353);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 461);
        const depth = topY - y;
        if (depth <= 1) {
          if (Math.abs(dx) < 10 && n > 0.42) {
            g.set(x, y, z, stoneMoss(x, y, z), 'stone');
          } else {
            g.set(x, y, z, n > 0.56 ? mossBright(x, y, z) : mossDeep(x, y, z), 'moss');
          }
        } else if (depth <= 3 && n > 0.55) {
          g.set(x, y, z, stoneMoss(x, y, z), 'stone');
        } else {
          g.set(x, y, z, soilDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Twin sweeping ancient root arches over the glade path
  function stampTube(p0, p1, p2, p3, rStart, rEnd, steps, colFn, mat = 'bark') {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [px, py, pz] = bezier3(p0, p1, p2, p3, t);
      const r = rStart + (rEnd - rStart) * t;
      g.ellipsoid(px, py, pz, r, r * 0.92, r, colFn, mat);
      if (t > 0.2 && t < 0.8 && hash2i(Math.round(px), Math.round(pz), 613) > 0.78) {
        g.ellipsoid(px, py + r * 0.7, pz, r * 0.65, r * 0.45, r * 0.65, mossBright, 'moss');
      }
    }
  }

  // Main overarching root vault
  stampTube([CX - 34, 2, CZ - 6], [CX - 28, 52, CZ - 4], [CX + 26, 62, CZ + 8], [CX + 35, 3, CZ + 6], 6.4, 5.8, 52, barkDark, 'bark');
  // Secondary intertwined cross-arch
  stampTube([CX + 28, 2, CZ - 22], [CX + 18, 48, CZ - 10], [CX - 20, 56, CZ + 14], [CX - 30, 3, CZ + 22], 4.8, 4.6, 48, barkMid, 'bark');
  // Buttress flare roots gripping the banks
  stampTube([CX - 34, 14, CZ - 6], [CX - 42, 8, CZ - 18], [CX - 45, 3, CZ - 24], [CX - 48, 0, CZ - 28], 4.2, 2.2, 24, barkDark, 'bark');
  stampTube([CX + 35, 16, CZ + 6], [CX + 44, 10, CZ + 18], [CX + 46, 4, CZ + 24], [CX + 48, 0, CZ + 29], 4.2, 2.2, 24, barkDark, 'bark');
  stampTube([CX - 28, 22, CZ - 4], [CX - 34, 12, CZ + 16], [CX - 38, 4, CZ + 26], [CX - 40, 0, CZ + 32], 3.4, 1.8, 22, barkMid, 'bark');
  stampTube([CX + 26, 20, CZ - 18], [CX + 34, 12, CZ - 28], [CX + 40, 5, CZ - 32], [CX + 44, 0, CZ - 36], 3.2, 1.8, 22, barkMid, 'bark');

  // 3. Upper canopy limbs and lush emerald leaf cloud clusters
  const limbs = [
    [[CX - 8, 52, CZ + 2], [CX - 18, 66, CZ - 12], [CX - 28, 72, CZ - 18], [CX - 32, 74, CZ - 20]],
    [[CX + 6, 54, CZ + 4], [CX + 18, 68, CZ + 14], [CX + 28, 74, CZ + 16], [CX + 34, 76, CZ + 18]],
    [[CX + 2, 56, CZ - 2], [CX - 2, 70, CZ + 14], [CX - 10, 78, CZ + 22], [CX - 14, 80, CZ + 26]],
    [[CX - 2, 54, CZ + 4], [CX + 12, 68, CZ - 16], [CX + 22, 76, CZ - 24], [CX + 26, 78, CZ - 26]],
  ];
  for (const [p0, p1, p2, p3] of limbs) {
    stampTube(p0, p1, p2, p3, 3.2, 1.6, 22, barkMid, 'bark');
  }

  const puffs = [
    [CX, 74, CZ, 18, 10, 16],
    [CX - 22, 72, CZ - 16, 15, 9, 14],
    [CX + 24, 74, CZ + 14, 16, 9, 14],
    [CX - 12, 78, CZ + 20, 14, 8, 13],
    [CX + 18, 76, CZ - 20, 14, 8, 13],
    [CX - 32, 62, CZ + 2, 12, 8, 12],
    [CX + 32, 60, CZ - 4, 13, 8, 11],
    [CX, 84, CZ + 4, 13, 7, 11],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, pz, rx, ry, rz] = puffs[i];
    for (let y = Math.floor(py - ry - 2); y <= Math.ceil(py + ry + 2); y++) {
      for (let z = Math.floor(pz - rz - 2); z <= Math.ceil(pz + rz + 2); z++) {
        for (let x = Math.floor(px - rx - 2); x <= Math.ceil(px + rx + 2); x++) {
          if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1 || z < 1 || z >= D - 1) continue;
          const n = noise3(x * 0.22, y * 0.22, z * 0.22, 701 + i * 17);
          const d = Math.hypot((x - px) / rx, (y - py) / ry, (z - pz) / rz);
          if (d + (n - 0.5) * 0.42 > 1.0) continue;
          const topLight = (y - py) / ry;
          const colFn = topLight > 0.28 && n > 0.48 ? leafSun : topLight < -0.22 ? leafDeep : leafMid;
          g.set(x, y, z, colFn(x, y, z), 'leaf');
        }
      }
    }
  }

  // 4. Hanging aerial root tendrils and glowing amber resin nodules under the arch
  const vines = [
    [CX - 14, 48, CZ - 2, 22],
    [CX + 10, 51, CZ + 6, 26],
    [CX - 4, 52, CZ + 12, 29],
    [CX + 16, 44, CZ - 10, 25],
    [CX - 20, 42, CZ + 10, 20],
  ];
  for (const [vx, vy0, vz, vy1] of vines) {
    strand(g, [[vx, vy0, vz], [vx + 1, Math.round((vy0 + vy1) * 0.5), vz - 1], [vx, vy1, vz]], mossDeep, 0, 'moss');
  }
  g.ellipsoid(CX - 28, 16, CZ - 2, 1.4, 1.8, 1.4, amberResin, 'mineral');
  g.ellipsoid(CX + 29, 18, CZ + 4, 1.3, 1.6, 1.3, amberResin, 'mineral');

  // 5. Stepping stones down the center glade path
  const stones = [
    [CX, 6, CZ + 26, 3.6, 1.4, 2.8],
    [CX - 2, 6, CZ + 14, 3.2, 1.4, 2.6],
    [CX + 2, 6, CZ + 2, 3.8, 1.4, 3.0],
    [CX - 1, 6, CZ - 10, 3.4, 1.4, 2.7],
    [CX + 1, 6, CZ - 22, 3.5, 1.4, 2.8],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of stones) {
    g.ellipsoid(sx, sy, sz, rx, ry, rz, stoneMoss, 'stone');
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
