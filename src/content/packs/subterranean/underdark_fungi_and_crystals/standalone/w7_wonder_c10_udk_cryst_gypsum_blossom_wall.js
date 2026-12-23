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

  // Lightened cool subterranean slate-limestone palette for clear contrast behind frost-white blossoms
  const wallRock = [0x505863, 0x5f6875, 0x454c57, 0x6f7987];
  const wallStrata = [0x76808f, 0x858f9e];
  const veinColor = [0xc9c2b5, 0xbab1a1];
  const gypsumFrost = [0xf2f4f7, 0xe1e6ec, 0xd4dbe3];
  const gypsumWarm = [0xe8e0d1, 0xd9cfc0];
  const ashlar = paint('ashlar', 0x636c78);
  const cx = W * 0.5;

  // 1. Grounded uneven dry cavern floor apron (y = 0) with tapered edges
  for (let z = 4; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 55;
      const dz = (z - D * 0.48) / 42;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 109) - 0.5) * 0.26;
      if (r > 1.0) continue;
      const taper = Math.max(0.25, Math.min(1.0, (1.0 - r) / 0.22));
      const h = Math.max(1, Math.round((4.0 + fbm2(x * 0.09, z * 0.09, 223) * 3.5) * taper));
      for (let y = 0; y <= h; y++) {
        const n = hash3i(x, y, z, 311);
        const col = y === h && n > 0.6 ? wallStrata[0] : (n > 0.78 ? ashlar(x, y, z) : pickPalette(n, wallRock));
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Sculpted stepped subterranean limestone outcrop (irregular front, back, sides, and ridge top)
  for (let y = 0; y <= 104; y++) {
    const heightFrac = y / 104;
    const baseFlare = Math.pow(Math.max(0, 1 - y / 30), 1.7) * 14;
    const topTaper = y > 72 ? ((y - 72) / 32) * 8 : 0;
    for (let x = 10; x <= W - 10; x++) {
      const nx = (x - cx) / 52;
      // Asymmetric craggy side silhouettes
      const sideNoise = (fbm2(y * 0.08, x > cx ? 1.7 : 9.3, 389) - 0.5) * 0.22;
      const sideLimit = 0.96 - heightFrac * 0.22 + sideNoise + (y < 24 ? (24 - y) / 140 : 0);
      if (Math.abs(nx) > sideLimit) continue;

      // Craggy asymmetric ridge top (breaks tombstone symmetry)
      const peakShift = Math.sin((x - cx) * 0.055) * 7;
      const edgeTop = Math.round(
        88 * (1 - nx * nx * 0.34) + peakShift + fbm2(x * 0.08, 2.3, 409) * 18
      );
      if (y > edgeTop) continue;

      // Stepped horizontal strata + vertical buttress ridges on front and back
      const strataStep = Math.sin(y * 0.21 + fbm2(x * 0.06, y * 0.04, 419) * 2.2) * 3.0;
      const rearButtress = Math.sin(x * 0.14 + fbm2(x * 0.04, y * 0.04, 427) * 2.0) * 4.5;
      const zFront = Math.round(
        40 - topTaper * 0.45 + (fbm2(x * 0.08, y * 0.09, 431) - 0.5) * 8 + (y < 14 ? (14 - y) * 0.55 : 0)
      );
      const zBack = Math.max(
        3,
        Math.round(
          22 - baseFlare + topTaper + strataStep * 0.8 + rearButtress + (fbm2(x * 0.07, y * 0.08, 463) - 0.5) * 10
        )
      );
      if (zBack > zFront) continue;

      const isStrataBand = Math.sin(y * 0.28 + x * 0.04) > 0.72;
      for (let z = zBack; z <= zFront; z++) {
        // Subtle diagonal mineral veins exposed across rear/side cliff relief
        const veinWave = Math.abs((x * 0.32 + y * 0.55 + fbm2(x * 0.09, y * 0.09, 491) * 9) % 26 - 13);
        const onRearSurface = z <= zBack + 2;
        const onSideSurface = Math.abs(nx) > sideLimit - 0.05;
        const isVein = (onRearSurface || onSideSurface) && veinWave < 1.1;

        const n = hash3i(x, y, z, 503);
        let col;
        let mat = 'stone';
        if (isVein) {
          col = pickPalette(n, veinColor);
          mat = 'mineral';
        } else if (isStrataBand && (z >= zFront - 1 || onRearSurface || onSideSurface)) {
          col = pickPalette(n, wallStrata);
        } else {
          col = n > 0.75 ? ashlar(x, y, z) : pickPalette(n, wallRock);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 3. Radiating curved frost-white gypsum blossom rosettes on the front wall face
  function stampGypsumBlossom(bx, by, bz, radius, petals, seed, dirZ = 1) {
    // Mineral core hub anchored firmly into rock
    g.ellipsoid(bx, by, bz, 2.6, 2.6, 2.6, gypsumWarm[0], 'mineral');
    for (let i = 0; i < petals; i++) {
      const ang = (i / petals) * Math.PI * 2 + (hash2i(bx, i, seed) - 0.5) * 0.22;
      const len = radius * (0.78 + hash2i(by, i, seed + 17) * 0.42);
      const mx = Math.round(bx + Math.cos(ang) * len * 0.55);
      const my = Math.round(by + Math.sin(ang) * len * 0.55);
      const mz = Math.round(bz + dirZ * (4 + hash2i(i, bx, seed + 31) * 4));
      const ex = Math.round(bx + Math.cos(ang) * len);
      const ey = Math.round(by + Math.sin(ang) * len);
      const ez = Math.round(bz + dirZ * (7 + hash2i(i, by, seed + 47) * 5));
      const col = hash2i(i, seed, 601) > 0.4 ? pickPalette(hash2i(mx, my, seed), gypsumFrost) : gypsumWarm[0];
      strand(g, [[bx, by, bz + dirZ], [mx, my, mz], [ex, ey, ez]], col, 1, 'mineral');
    }
  }

  stampGypsumBlossom(46, 62, 42, 16, 9, 709, 1);
  stampGypsumBlossom(78, 54, 43, 18, 10, 761, 1);
  stampGypsumBlossom(62, 34, 44, 13, 8, 811, 1);
  stampGypsumBlossom(34, 38, 42, 11, 7, 863, 1);
  stampGypsumBlossom(90, 76, 41, 12, 7, 907, 1);

  // Small secondary gypsum blossom buds on rear rock face for 360-degree craft
  stampGypsumBlossom(54, 46, 17, 7, 6, 941, -1);
  stampGypsumBlossom(76, 30, 14, 6, 5, 977, -1);

  // Subtle frost shimmer buds & limestone rubble boulders on the dry floor shelf
  g.ellipsoid(cx + 22, 6, 56, 4, 3, 4, gypsumFrost[0], 'ice');
  g.ellipsoid(cx - 18, 6, 58, 3, 2.5, 3, gypsumWarm[1], 'mineral');
  g.ellipsoid(cx - 32, 4, 52, 6.5, 4.0, 5.5, wallRock[1], 'stone');
  g.ellipsoid(cx + 34, 4, 48, 5.8, 3.8, 5.0, wallStrata[0], 'stone');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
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
