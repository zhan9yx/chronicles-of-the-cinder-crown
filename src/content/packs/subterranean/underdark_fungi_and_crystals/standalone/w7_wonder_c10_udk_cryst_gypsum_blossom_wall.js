import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_cryst_gypsum_blossom_wall';
export const VOXEL_SIZE = 0.05;
export const W = 124;
export const H = 112;
export const D = 96;

function hash2i(x, z, seed = 0) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 0) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2i(xi, zi, seed);
  const b = hash2i(xi + 1, zi, seed);
  const c = hash2i(xi, zi + 1, seed);
  const d = hash2i(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 0) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.07 + 4.1, z * 2.07 - 6.9, seed + 23) * 0.30 +
    noise2(x * 4.19 - 3.3, z * 4.19 + 8.7, seed + 59) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'gypsum_blossom_wall_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6eaf0,
  fogHex: 0x2a2e36,
  fogDensity: 0.0052,
  particleHint: 'drifting_crystal_motes',
  windStrength: 0.06,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_gypsum_blossoms',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect delicate frost-white gypsum crystal blossoms on the cavern wall',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.45, z: 0.45 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_cavern_ledge',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the dry limestone shelf',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.65, y: 0, z: 1.15 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.15, y: 0.45, z: 0.35 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.95, y: 0, z: 1.35 }),
      yaw: -Math.PI * 0.35,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_gypsum_blossoms',
      at: Object.freeze([0.0, 1.45, 0.45]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_cavern_ledge',
      at: Object.freeze([1.15, 0.45, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const wallDark = [0x2b2e33, 0x3b3f46, 0x222529, 0x4b5059];
  const gypsumFrost = [0xf2f4f7, 0xe1e6ec, 0xd4dbe3];
  const gypsumWarm = [0xe8e0d1, 0xd9cfc0];
  const ashlar = paint('ashlar', 0x3d4147);
  const cx = W * 0.5;

  // 1. Grounded dry cavern floor apron (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 54;
      const dz = (z - D * 0.5) / 40;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 109) - 0.5) * 0.24;
      if (r > 1.0) continue;
      const h = Math.max(2, Math.round(3 + fbm2(x * 0.08, z * 0.08, 223) * 2.5));
      for (let y = 0; y <= h; y++) {
        const n = hash3i(x, y, z, 311);
        g.set(x, y, z, n > 0.78 ? ashlar(x, y, z) : pickPalette(n, wallDark), 'stone');
      }
    }
  }

  // 2. Sculpted dark cavern limestone cliff wall along north half
  for (let y = 2; y <= 98; y++) {
    const wallTopFactor = y > 78 ? (98 - y) / 20 : 1.0;
    for (let x = 14; x <= W - 14; x++) {
      const nx = (x - cx) / 50;
      if (Math.abs(nx) > 0.96) continue;
      const edgeTop = Math.round(92 * (1 - nx * nx * 0.28) + fbm2(x * 0.07, y * 0.07, 409) * 10);
      if (y > edgeTop) continue;
      const zFront = Math.round(38 + wallTopFactor * 6 + (fbm2(x * 0.08, y * 0.09, 431) - 0.5) * 9);
      for (let z = 14; z <= zFront; z++) {
        const n = hash3i(x, y, z, 503);
        g.set(x, y, z, n > 0.75 ? ashlar(x, y, z) : pickPalette(n, wallDark), 'stone');
      }
    }
  }

  // 3. Radiating curved frost-white gypsum blossom rosettes on the wall face
  function stampGypsumBlossom(bx, by, bz, radius, petals, seed) {
    // Mineral core hub
    g.ellipsoid(bx, by, bz, 2.5, 2.5, 2.5, gypsumWarm[0], 'mineral');
    for (let i = 0; i < petals; i++) {
      const ang = (i / petals) * Math.PI * 2 + (hash2i(bx, i, seed) - 0.5) * 0.22;
      const len = radius * (0.78 + hash2i(by, i, seed + 17) * 0.42);
      const mx = Math.round(bx + Math.cos(ang) * len * 0.55);
      const my = Math.round(by + Math.sin(ang) * len * 0.55);
      const mz = Math.round(bz + 4 + hash2i(i, bx, seed + 31) * 4);
      const ex = Math.round(bx + Math.cos(ang) * len);
      const ey = Math.round(by + Math.sin(ang) * len);
      const ez = Math.round(bz + 7 + hash2i(i, by, seed + 47) * 5);
      const col = hash2i(i, seed, 601) > 0.4 ? pickPalette(hash2i(mx, my, seed), gypsumFrost) : gypsumWarm[0];
      strand(g, [[bx, by, bz + 1], [mx, my, mz], [ex, ey, ez]], col, 1, 'mineral');
    }
  }

  stampGypsumBlossom(46, 62, 42, 16, 9, 709);
  stampGypsumBlossom(78, 54, 43, 18, 10, 761);
  stampGypsumBlossom(62, 34, 44, 13, 8, 811);
  stampGypsumBlossom(34, 38, 42, 11, 7, 863);
  stampGypsumBlossom(90, 76, 41, 12, 7, 907);

  // Subtle frost shimmer buds on the dry floor shelf
  g.ellipsoid(cx + 22, 6, 56, 4, 3, 4, gypsumFrost[0], 'ice');
  g.ellipsoid(cx - 18, 6, 58, 3, 2.5, 3, gypsumWarm[1], 'mineral');

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
