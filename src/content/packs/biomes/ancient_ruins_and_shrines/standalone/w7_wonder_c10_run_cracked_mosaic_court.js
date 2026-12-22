import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_cracked_mosaic_court';
export const VOXEL_SIZE = 0.05;
export const W = 136;
export const H = 80;
export const D = 136;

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
    noise2(x * 2.05 + 8.3, z * 2.05 - 4.7, seed + 17) * 0.30 +
    noise2(x * 4.11 - 5.1, z * 4.11 + 6.9, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'cracked_mosaic_court_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xf2e9d8,
  fogHex: 0xd5d2c5,
  fogDensity: 0.0044,
  particleHint: 'warm_dust_motes',
  windStrength: 0.16,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_sun_mosaic',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect the cracked sun-compass tile mosaic',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.45, z: 0.75 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_mosaic_bench',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the broken parapet wall',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.85, y: 0, z: -0.65 }),
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.35, y: 0.45, z: -1.35 }),
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.15, y: 0, z: -0.45 }),
      yaw: Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_sun_mosaic',
      at: Object.freeze([0.0, 0.45, 0.75]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_mosaic_bench',
      at: Object.freeze([-1.35, 0.45, -1.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const ashlarDark = paint('ashlar', 0x5c5750);
  const ashlarPale = paint('ashlar', 0xa69e90);
  const tileCream = 0xd9cfb8;
  const tileTerracotta = 0xb55f42;
  const tileLapis = 0x3b6380;
  const tileGold = 0xc99c42;
  const soilPalette = [0x4c3d2f, 0x584636, 0x3f3227];
  const mossPalette = [0x4c7432, 0x5e8b3e, 0x3d5e27];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded ruin foundation pad with organic perimeter (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 60;
      const dz = (z - cz) / 60;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 113) - 0.5) * 0.22;
      if (r > 1.0) continue;
      for (let y = 0; y <= 3; y++) {
        g.set(x, y, z, y === 3 ? pickPalette(fbm2(x * 0.09, z * 0.09, 223), mossPalette) : pickPalette(hash3i(x, y, z, 307), soilPalette), 'moss');
      }
    }
  }

  // 2. Stepped circular courtyard floor featuring a radial sun-compass mosaic with fracture fissures
  for (let z = 14; z <= D - 14; z++) {
    for (let x = 14; x <= W - 14; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      if (dist > 52) continue;

      // Foundation courses
      for (let y = 1; y <= 4; y++) {
        g.set(x, y, z, ashlarDark(x, y, z), 'stone');
      }

      // Organic fracture fissure cutting diagonally across the court
      const fissureDist = Math.abs((dx * 0.72 + dz * 0.69) + (fbm2(x * 0.09, z * 0.09, 419) - 0.5) * 14);
      const isCracked = fissureDist < 2.1 || (dist > 34 && fbm2(x * 0.14, z * 0.14, 461) > 0.74);

      if (isCracked) {
        g.set(x, 5, z, pickPalette(hash2i(x, z, 503), fbm2(x * 0.12, z * 0.12, 521) > 0.45 ? mossPalette : soilPalette), 'moss');
        continue;
      }

      // Radial sun-compass mosaic pattern (continuous trig + distance rings, zero modulo!)
      const ang = Math.atan2(dz, dx);
      const ray = Math.abs(Math.sin(ang * 4));
      let col = tileCream;
      if (dist < 10) {
        col = tileGold;
      } else if (dist >= 10 && dist < 14) {
        col = tileLapis;
      } else if (dist >= 14 && dist < 36) {
        col = ray > 0.82 ? tileTerracotta : ray < 0.16 ? tileGold : tileCream;
      } else if (dist >= 36 && dist < 42) {
        col = Math.sin(ang * 12) > 0 ? tileLapis : tileCream;
      } else if (dist >= 42 && dist < 47) {
        col = tileTerracotta;
      } else {
        col = ashlarPale(x, 5, z);
      }
      g.set(x, 5, z, col, 'wood');
    }
  }

  // 3. Curved ruined parapet wall segments around the north & west perimeter
  for (let z = 14; z <= 96; z++) {
    for (let x = 14; x <= 118; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      if (dist < 46 || dist > 53) continue;
      // Leave open south & east walkways
      const ang = Math.atan2(dz, dx);
      if (ang > 0.2 && ang < 2.25) continue;

      const wallTop = Math.max(8, Math.round(28 + Math.sin(ang * 2.5) * 16 + (fbm2(x * 0.08, z * 0.08, 607) - 0.5) * 12));
      for (let y = 5; y <= wallTop; y++) {
        g.set(x, y, z, y > wallTop - 2 ? ashlarPale(x, y, z) : ashlarDark(x, y, z), 'stone');
      }
      if (fbm2(x * 0.14, z * 0.14, 653) > 0.55) {
        g.set(x, wallTop + 1, z, pickPalette(hash2i(x, z, 677), mossPalette), 'moss');
      }
    }
  }

  // Two short corner obelisk pedestals flanking the north mosaic arc
  for (const [px, pz, ph] of [[42, 30, 54], [94, 30, 40]]) {
    g.box(px - 6, 5, pz - 6, px + 6, 12, pz + 6, ashlarPale(px, 8, pz), 'stone');
    g.box(px - 4, 13, pz - 4, px + 4, ph, pz + 4, ashlarDark(px, 24, pz), 'stone');
    g.box(px - 5, ph + 1, pz - 5, px + 5, ph + 3, pz + 5, ashlarPale(px, ph + 2, pz), 'stone');
    strand(g, [[px - 4, ph, pz + 4], [px - 3, Math.max(10, ph - 18), pz + 5]], mossPalette[1], 1, 'moss');
  }

  // Low stone offering bench on west edge
  g.box(32, 5, 58, 38, 12, 78, ashlarPale(35, 8, 68), 'stone');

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
