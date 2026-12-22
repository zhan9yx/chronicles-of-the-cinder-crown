import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_karst_stalagmite_pillar';
export const VOXEL_SIZE = 0.05;
export const W = 112;
export const H = 140;
export const D = 112;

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
    noise2(x * 2.05 + 6.1, z * 2.05 - 3.7, seed + 23) * 0.30 +
    noise2(x * 4.17 - 2.9, z * 4.17 + 8.3, seed + 53) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'karst_stalagmite_pillar_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6e1d3,
  fogHex: 0x262c2e,
  fogDensity: 0.0052,
  particleHint: 'drifting_dust_motes',
  windStrength: 0.08,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_stalagmite_rims',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect banded travertine rims along the stalagmite pillar',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.45, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_pillar_base',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the warm limestone pedestal base',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.55, y: 0, z: 1.15 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.05, y: 0.55, z: 0.55 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.85, y: 0, z: 1.35 }),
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
      socket: 'inspect_stalagmite_rims',
      at: Object.freeze([0.0, 1.45, 0.95]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_pillar_base',
      at: Object.freeze([1.05, 0.55, 0.55]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const karstBase = [0x3b3e42, 0x4d5054, 0x2d3033];
  const travWarm = [0x9e8f77, 0xb5a488, 0x877964];
  const calciteCream = [0xe8e0cf, 0xd8ceb8, 0xf2ece0];
  const tealMineral = 0x2dd4bf;
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded dark cavern rock pad (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 44;
      const dz = (z - cz) / 44;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 113) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(3 + (1 - r) * 6 + fbm2(x * 0.08, z * 0.08, 227) * 3));
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, pickPalette(hash3i(x, y, z, 313), karstBase), 'mineral');
      }
    }
  }

  // 2. Massive tapered karst stalagmite pillar with ringed travertine waist shelves
  for (let y = 4; y <= 122; y++) {
    const t = (y - 4) / 118;
    const baseRad = 24 * (1 - t * 0.78);
    // Gentle calcified shelf ridges along the shaft
    const shelf = Math.pow(Math.abs(Math.sin(t * Math.PI * 5.2)), 4.0) * 3.8;
    const r = Math.max(3.5, baseRad + shelf);
    const rMax = Math.ceil(r + 2);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz) + (fbm2((cx + dx) * 0.11, y * 0.09, 419) - 0.5) * 3.4;
        if (d > r) continue;
        const n = hash3i(cx + dx, y, cz + dz, 461);
        const col = t > 0.72 ? pickPalette(n, calciteCream) : t > 0.25 ? pickPalette(n, travWarm) : pickPalette(n, karstBase);
        g.set(cx + dx, y, cz + dz, col, 'mineral');
      }
    }
  }

  // Smooth rounded calcite dome cap at pillar crown
  g.ellipsoid(cx, 124, cz, 6, 7, 6, calciteCream[2], 'mineral');
  // Subtle mineral teal rim pockets on waist ledges
  g.ellipsoid(cx - 14, 48, cz + 10, 5, 2, 4, tealMineral, 'emissive_glass');
  g.ellipsoid(cx + 12, 72, cz - 8, 4, 2, 4, tealMineral, 'emissive_glass');
  strand(g, [[cx, 118, cz + 6], [cx + 2, 92, cz + 10]], calciteCream[1], 1, 'mineral');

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
