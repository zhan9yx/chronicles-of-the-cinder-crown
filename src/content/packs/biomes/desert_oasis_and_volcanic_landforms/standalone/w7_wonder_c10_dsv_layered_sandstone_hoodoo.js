/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_layered_sandstone_hoodoo.js
 * Standalone V3 micro-voxel desert wonder: Layered Sandstone Hoodoo (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 108;
const H = 114;
const D = 108;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_dsv_layered_sandstone_hoodoo';

export const spec = Object.freeze({
  id: entryId,
  name: 'Layered Sandstone Hoodoo',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'desert', 'landform']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'golden_canyon_noon',
  sunElevationDeg: 45,
  sunColor: 0xffe8c2,
  ambientColor: 0x997d66,
  ambientIntensity: 0.68,
  fogColor: 0xd9bf9e,
  fogDensity: 0.0072,
  mistLayerHeightM: 0.3,
});

function hash2i(x, z, seed = 733) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 743) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 733) {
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

function fbm2(x, z, seed = 733) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 29) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 743) {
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

  const sandOchre = paint('plaster', 0xc99c6d);
  const bandRust = paint('plaster', 0xa65c3e);
  const bandCream = paint('plaster', 0xdfd0b4);
  const bandSienna = paint('plaster', 0x8d4a34);
  const capIron = paint('plaster', 0x5c3e32);

  // 1. Eroded sandstone talus apron grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 907);
      const warpB = fbm2(x * 0.09, z * 0.09, 919);
      const maxR = 45 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const cone = 18 * Math.exp(-(dist * dist) / 560);
      const topY = clamp(Math.round((3 + cone + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 24);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 937);
        const s = Math.sin(wY * 0.32);
        const colFn = s > 0.45 ? bandCream : s > -0.15 ? sandOchre : bandRust;
        g.set(x, y, z, colFn(x, y, z), 'stone');
      }
    }
  }

  // 2. Sculpted layered sandstone hoodoo spire with pinched wind-eroded neck
  const spireTop = 94;
  for (let y = 12; y <= spireTop; y++) {
    const t = (y - 12) / (spireTop - 12);
    // Narrow neck around t = 0.72, flaring base below and dramatic overhang cap above
    let baseR = 14 * Math.pow(1 - t * 0.55, 1.1);
    if (t > 0.48 && t < 0.85) {
      baseR -= 4.8 * Math.sin(((t - 0.48) / 0.37) * Math.PI);
    }
    const r = Math.max(4.6, baseR + 1.8 * Math.sin(y * 0.42));
    const swayX = Math.sin(t * 2.2) * 2.6;
    const swayZ = Math.cos(t * 1.9) * 1.8;

    for (let z = Math.floor(CZ + swayZ - r - 3); z <= Math.ceil(CZ + swayZ + r + 3); z++) {
      for (let x = Math.floor(CX + swayX - r - 3); x <= Math.ceil(CX + swayX + r + 3); x++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 953);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 967);
        const d = Math.hypot(x - (CX + swayX), z - (CZ + swayZ)) + (n - 0.5) * 2.4;
        if (d > r) continue;

        const band = Math.sin(wY * 0.36);
        const colFn = band > 0.5 ? bandCream : band > 0.0 ? sandOchre : band > -0.5 ? bandRust : bandSienna;
        g.set(x, y, z, colFn(x, y, z), 'stone');
      }
    }
  }

  // 3. Overhanging dark-ironstone flat-topped capstone balancing atop the pinched neck
  const capCx = CX + 1.5;
  const capCz = CZ - 1.0;
  for (let y = 90; y <= 104; y++) {
    const t = (y - 90) / 14;
    const rx = 18.5 * (1 - t * 0.22);
    const rz = 15.5 * (1 - t * 0.2);
    for (let z = Math.floor(capCz - rz - 2); z <= Math.ceil(capCz + rz + 2); z++) {
      for (let x = Math.floor(capCx - rx - 2); x <= Math.ceil(capCx + rx + 2); x++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 977);
        const n = noise3(x * 0.16, wY * 0.24, z * 0.16, 983);
        const d = Math.hypot((x - capCx) / rx, (z - capCz) / rz) + (n - 0.5) * 0.28;
        if (d > 1.0) continue;
        g.set(x, y, z, n > 0.52 ? capIron(x, y, z) : bandSienna(x, y, z), 'stone');
      }
    }
  }

  // 4. Small companion satellite pillar on the front shoulder
  g.ellipsoid(CX + 22, 16, CZ + 14, 6.2, 10.5, 5.8, bandRust, 'stone');
  g.ellipsoid(CX + 22, 26, CZ + 14, 7.6, 3.4, 6.8, capIron, 'stone');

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
