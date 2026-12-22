/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_half_sunken_stone_gate.js
 * Standalone V3 micro-voxel ancient ruin wonder: Half-Sunken Stone Gate (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 94;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_run_half_sunken_stone_gate';

export const spec = Object.freeze({
  id: entryId,
  name: 'Half-Sunken Stone Gate',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'ruins', 'shrine']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'overgrown_forgotten_road',
  sunElevationDeg: 34,
  sunColor: 0xf7e8ce,
  ambientColor: 0x768579,
  ambientIntensity: 0.65,
  fogColor: 0xc2cac1,
  fogDensity: 0.008,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 457) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 463) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 457) {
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

function fbm2(x, z, seed = 457) {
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

function noise3(x, y, z, seed = 463) {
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

  const ashlarMain = paint('ashlar', 0xa69d8b);
  const ashlarDeep = paint('ashlar', 0x6f695f);
  const earthSlope = paint('plaster', 0x5c4f3d);
  const mossDrape = paint('plaster', 0x4b6e3f);
  const vineDark = paint('plaster', 0x35542d);
  const ironHinge = paint('metal', 0x4c4a49);

  // 1. Asymmetric sloped earthen bank burying the eastern pier of the gate, grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 571);
      const warpB = fbm2(x * 0.09, z * 0.09, 587);
      const maxR = 52 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const bankSlope = clamp((dx + 16) / 38, 0, 1);
      const mound = bankSlope * 24 + Math.exp(-(dist * dist) / 1400) * 6;
      const topY = clamp(Math.round((4 + mound + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 32);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 601);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 613);
        const depth = topY - y;
        if (depth <= 1 && n > 0.34) {
          g.set(x, y, z, n > 0.64 ? vineDark(x, y, z) : mossDrape(x, y, z), 'moss');
        } else {
          g.set(x, y, z, earthSlope(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Tilted megalithic half-sunken stone gate arch (tilted ~10 deg into the slope)
  const archR = 21;
  const tilt = 0.17;
  for (let y = 2; y <= 78; y++) {
    for (let z = CZ - 8; z <= CZ + 8; z++) {
      for (let x = CX - 34; x <= CX + 34; x++) {
        const lx = (x - CX) * Math.cos(tilt) + (y - 36) * Math.sin(tilt);
        const ly = -(x - CX) * Math.sin(tilt) + (y - 36) * Math.cos(tilt);
        const lz = z - CZ;
        const n = noise3(x * 0.18, y * 0.18, z * 0.18, 691);

        // Piers
        const inLeftPier = lx >= -archR - 9 && lx <= -archR + 1 && ly <= 0 && ly >= -38;
        const inRightPier = lx >= archR - 1 && lx <= archR + 9 && ly <= 0 && ly >= -38;
        // Arch ring
        const r = Math.hypot(lx, ly);
        const inArch = ly >= 0 && r >= archR - 1 && r <= archR + 10;
        // Spandrel wall shoulders
        const inWall = Math.abs(lx) <= archR + 12 && ly >= 0 && ly <= archR + 12 && r >= archR;

        if (!(inLeftPier || inRightPier || inArch || inWall)) continue;
        if (Math.abs(lz) > 6.5 - (n - 0.5) * 1.4) continue;
        // Eroded top silhouette on the upper right shoulder
        if (ly > archR + 4 + (n - 0.5) * 8) continue;

        const isMoss = (ly > archR + 1 && n > 0.45) || (Math.abs(lz) > 5.2 && n > 0.68);
        g.set(x, y, z, isMoss ? mossDrape(x, y, z) : n > 0.46 ? ashlarMain(x, y, z) : ashlarDeep(x, y, z), isMoss ? 'moss' : 'stone');
      }
    }
  }

  // 3. Keystone relief block & rusted iron hinge stubs
  g.ellipsoid(CX - 3, 66, CZ + 7, 3.8, 5.2, 2.2, ashlarMain, 'stone');
  g.ellipsoid(CX - 3, 66, CZ - 7, 3.8, 5.2, 2.2, ashlarMain, 'stone');
  strand(g, [[CX - 18, 22, CZ + 1], [CX - 14, 22, CZ + 1]], ironHinge, 0, 'metal');
  strand(g, [[CX - 16, 36, CZ + 1], [CX - 12, 36, CZ + 1]], ironHinge, 0, 'metal');

  // 4. Hanging moss/ivy tendrils draping down the arch opening
  const vines = [
    [CX - 10, 58, CZ + 6, 40],
    [CX + 2, 60, CZ + 6, 44],
    [CX + 11, 54, CZ + 5, 39],
    [CX - 4, 56, CZ - 6, 42],
  ];
  for (const [vx, vy0, vz, vy1] of vines) {
    strand(g, [[vx, vy0, vz], [vx + 1, Math.round((vy0 + vy1) * 0.5), vz], [vx, vy1, vz]], vineDark, 0, 'moss');
  }

  // 5. Fallen flagstone path slabs leading toward the front viewer
  const slabs = [
    [CX - 8, 9, CZ + 24, 4.4, 1.4, 3.2],
    [CX - 10, 8, CZ + 12, 4.0, 1.4, 3.0],
    [CX - 6, 9, CZ - 16, 4.2, 1.4, 3.0],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of slabs) {
    g.ellipsoid(sx, sy, sz, rx, ry, rz, ashlarMain, 'stone');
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
