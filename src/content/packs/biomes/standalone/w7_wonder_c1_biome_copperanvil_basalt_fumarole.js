/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_copperanvil_basalt_fumarole.js
 * Standalone V3 micro-voxel biome wonder: Copperanvil Basalt Fumarole (W-DRY).
 * Pure deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 92;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_biome_copperanvil_basalt_fumarole';

export const spec = Object.freeze({
  id: entryId,
  name: 'Copperanvil Basalt Fumarole',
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
  mood: 'warm_mineral_highland',
  sunElevationDeg: 34,
  sunColor: 0xf4e3cc,
  ambientColor: 0x7c8188,
  ambientIntensity: 0.64,
  fogColor: 0xb9b4aa,
  fogDensity: 0.009,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 23) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 43) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 23) {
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

function fbm2(x, z, seed = 23) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 31) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 43) {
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDeep = paint('plaster', 0x35363b);
  const basaltMid = paint('plaster', 0x4b4c52);
  const ashCrust = paint('plaster', 0x6f6861);
  const copperCrust = paint('metal', 0x9b6446);
  const verdigris = paint('plaster', 0x5c8b79);
  const sulfurOchre = paint('plaster', 0xb89b44);
  const mossDry = paint('plaster', 0x5c6b47);
  const emberCore = 0xff7b2e;

  // 1. Eroded basaltic volcanic apron grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 131);
      const warpB = fbm2(x * 0.09, z * 0.09, 239);
      const maxR = 52 + warpA * 7 + warpB * 2.5;
      if (dist + warpA * 5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 5 - (maxR - 11)) / 11, 0, 1);
      const mound = 18 * Math.exp(-(dist * dist) / 980);
      const topY = clamp(Math.round((8 + mound + warpB * 3.4) * Math.pow(edgeT, 0.7)), 1, 34);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 347);
        const strata = noise3(x * 0.14, wY * 0.24, z * 0.14, 457);
        const depth = topY - y;
        let colFn = basaltDeep;
        let mat = 'basalt';
        if (depth <= 1 && dist > 28 && strata > 0.62) {
          colFn = mossDry;
          mat = 'moss';
        } else if (depth <= 1 && strata > 0.56) {
          colFn = ashCrust;
          mat = 'stone';
        } else if (strata > 0.48) {
          colFn = basaltMid;
          mat = 'basalt';
        }
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }

  // 2. Clustered polygonal columnar basalt organ pipes around the vent field
  const colSeeds = [];
  for (let i = 0; i < 34; i++) {
    const ang = hash2i(i, 1, 563) * Math.PI * 2;
    const rad = 11 + hash2i(i, 2, 571) * 26;
    const px = CX + Math.cos(ang) * rad;
    const pz = CZ + Math.sin(ang) * rad;
    const r = 3.2 + hash2i(i, 3, 577) * 3.6;
    const height = Math.round(18 + Math.max(0, 1 - rad / 38) * 34 + hash2i(i, 4, 587) * 14);
    colSeeds.push({ px, pz, r, height, seed: 601 + i * 7 });
  }

  for (const col of colSeeds) {
    const x0 = Math.max(1, Math.floor(col.px - col.r - 1));
    const x1 = Math.min(W - 2, Math.ceil(col.px + col.r + 1));
    const z0 = Math.max(1, Math.floor(col.pz - col.r - 1));
    const z1 = Math.min(D - 2, Math.ceil(col.pz + col.r + 1));
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - col.px;
        const dz = z - col.pz;
        // Faceted hexagonal-ish column cross-section using 3 directional planes
        const a0 = Math.abs(dx);
        const a1 = Math.abs(dx * 0.5 + dz * 0.866);
        const a2 = Math.abs(dx * 0.5 - dz * 0.866);
        const hexD = Math.max(a0, a1, a2);
        const jitter = (noise2(x * 0.25, z * 0.25, col.seed) - 0.5) * 0.5;
        if (hexD + jitter > col.r) continue;
        const top = clamp(col.height + Math.round((noise2(x * 0.18, z * 0.18, col.seed + 3) - 0.5) * 3), 6, H - 10);
        for (let y = 0; y <= top; y++) {
          const n = noise3(x * 0.2, y * 0.18, z * 0.2, col.seed);
          if (y >= top - 1 && col.height > 32 && n > 0.58) {
            g.set(x, y, z, verdigris(x, y, z), 'mineral');
          } else if (y >= top - 3 && n > 0.68) {
            g.set(x, y, z, copperCrust(x, y, z), 'metal');
          } else {
            g.set(x, y, z, n > 0.5 ? basaltMid(x, y, z) : basaltDeep(x, y, z), 'basalt');
          }
        }
      }
    }
  }

  // 3. Central stepped Copperanvil fumarole chimney with hollow throat and mineral collars
  const ventX = CX - 2;
  const ventZ = CZ - 1;
  const ventTop = 76;
  for (let y = 10; y <= ventTop; y++) {
    const t = (y - 10) / (ventTop - 10);
    const outerR = 13.5 * (1 - 0.42 * t) + 1.8 * Math.sin(t * Math.PI * 1.1) + fbm2(y * 0.18, 1.5, 719) * 1.2;
    const innerR = 4.6 * (1 - 0.22 * t);
    const collar = (t > 0.72 && t < 0.88) || (t > 0.36 && t < 0.46);
    const x0 = Math.max(2, Math.floor(ventX - outerR - 3));
    const x1 = Math.min(W - 3, Math.ceil(ventX + outerR + 3));
    const z0 = Math.max(2, Math.floor(ventZ - outerR - 3));
    const z1 = Math.min(D - 3, Math.ceil(ventZ + outerR + 3));
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 733);
        const n = noise3(x * 0.21, wY * 0.21, z * 0.21, 743);
        const d = Math.hypot(x - ventX, z - ventZ) + (n - 0.5) * 2.2;
        if (d > outerR + (collar ? 1.5 : 0)) continue;
        if (d < innerR && y > 24) {
          g.set(x, y, z, 0, 'basalt');
          continue;
        }
        if (d < innerR + 1.4 && y > 22 && y < 48 && n > 0.45) {
          g.set(x, y, z, emberCore, 'emissive_rune');
        } else if (y > ventTop - 7 || (collar && n > 0.52)) {
          g.set(x, y, z, n > 0.65 ? sulfurOchre(x, y, z) : verdigris(x, y, z), 'mineral');
        } else if (n > 0.66) {
          g.set(x, y, z, copperCrust(x, y, z), 'metal');
        } else {
          g.set(x, y, z, n > 0.45 ? basaltMid(x, y, z) : basaltDeep(x, y, z), 'basalt');
        }
      }
    }
  }

  // Deep warm throat base glow
  g.ellipsoid(ventX, 24, ventZ, 4.2, 2.5, 4.2, emberCore, 'emissive_rune');

  // 4. Satellite secondary fumarole vents with copper-verdigris rims
  const satellites = [
    { x: CX + 20, z: CZ + 14, h: 42, r: 6.2 },
    { x: CX - 22, z: CZ + 18, h: 36, r: 5.4 },
  ];
  for (let i = 0; i < satellites.length; i++) {
    const s = satellites[i];
    for (let y = 8; y <= s.h; y++) {
      const t = (y - 8) / (s.h - 8);
      const outer = s.r * (1 - 0.36 * t);
      const inner = Math.max(1.8, outer * 0.42);
      for (let z = Math.floor(s.z - outer - 2); z <= Math.ceil(s.z + outer + 2); z++) {
        for (let x = Math.floor(s.x - outer - 2); x <= Math.ceil(s.x + outer + 2); x++) {
          const n = noise3(x * 0.25, y * 0.25, z * 0.25, 853 + i * 19);
          const d = Math.hypot(x - s.x, z - s.z) + (n - 0.5) * 1.4;
          if (d > outer) continue;
          if (d < inner && y > 16) {
            g.set(x, y, z, 0, 'basalt');
            continue;
          }
          if (y > s.h - 5 && n > 0.48) {
            g.set(x, y, z, n > 0.68 ? sulfurOchre(x, y, z) : verdigris(x, y, z), 'mineral');
          } else {
            g.set(x, y, z, copperCrust(x, y, z), 'metal');
          }
        }
      }
    }
    strand(g, [[s.x, s.h - 2, s.z], [s.x + 1, s.h - 2, s.z + 1]], emberCore, 1, 'emissive_rune');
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
