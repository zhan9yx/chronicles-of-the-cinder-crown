import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_cryst_fluorite_hex_prism';
export const VOXEL_SIZE = 0.05;
export const W = 120;
export const H = 124;
export const D = 120;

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
    noise2(x * 2.05 + 6.3, z * 2.05 - 5.1, seed + 19) * 0.30 +
    noise2(x * 4.13 - 3.7, z * 4.13 + 7.9, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'fluorite_prism_luminescence',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.65,
  note: 'Emerald-teal crystal fluorescence pulse activates only during gated subterranean anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'fluorite_hex_prism_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xd8edea,
  fogHex: 0x1e3330,
  fogDensity: 0.0054,
  particleHint: 'drifting_crystal_motes',
  windStrength: 0.08,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_fluorite_prisms',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect cleaved hexagonal fluorite columns',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.25 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.35, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.55 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'gather_fluorite_chip',
    kind: 'resource',
    portId: 'crystal',
    label: 'Gather a fluorite crystal chip from the limestone shelf',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.65, y: 0, z: 1.35 }),
      yaw: Math.PI * 0.4,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -0.95, y: 0.75, z: 0.75 }),
      yaw: Math.PI * 0.4,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.95, y: 0, z: 1.55 }),
      yaw: Math.PI * 0.4,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_fluorite_prisms',
      at: Object.freeze([0.0, 1.35, 0.95]),
    }),
    Object.freeze({
      id: 'crystal',
      kind: 'resource',
      socket: 'gather_fluorite_chip',
      at: Object.freeze([-0.95, 0.75, 0.75]),
    }),
  ]),
});

function stampUprightHexPrism(g, cx, cz, y0, y1, rBase, c0, c1, c2) {
  const steps = Math.max(1, y1 - y0);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const py = y0 + i;
    const r = t < 0.84 ? rBase : rBase * Math.max(0.1, 1 - (t - 0.84) / 0.16);
    const col = t < 0.45 ? c0 : t < 0.82 ? c1 : c2;
    const mat = t > 0.76 ? 'emissive_glass' : 'emissive_lamp';
    const rad = Math.ceil(r + 1);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(ax, ax * 0.5 + az * 0.866);
        if (hexDist <= r) {
          g.set(Math.round(cx + dx), py, Math.round(cz + dz), col, mat);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const limestone = [0x46453f, 0x5c5950, 0x363530, 0x706c62];
  const calciteCap = [0xdfd8c7, 0xcdc4b0];
  const ashlar = paint('ashlar', 0x525048);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded warm limestone cavern mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 48;
      const dz = (z - cz) / 48;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 113) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const mound = Math.pow(Math.max(0, 1 - r), 1.15) * 16;
      const topY = Math.max(2, Math.round(3 + mound + fbm2(x * 0.08, z * 0.08, 227) * 3));
      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 313);
        const col = y === topY && r > 0.65 && fbm2(x * 0.12, z * 0.12, 409) > 0.55
          ? pickPalette(n, calciteCap)
          : n > 0.78
            ? ashlar(x, y, z)
            : pickPalette(n, limestone);
        g.set(x, y, z, col, 'mineral');
      }
    }
  }

  // 2. Six upright emerald-green and lake-teal hexagonal fluorite columns
  const prisms = [
    [cx, cz - 2, 8, 112, 11.5, 0x0f766e, 0x14b8a6, 0x99f6e4],
    [cx - 20, cz - 4, 8, 86, 8.8, 0x15803d, 0x22c55e, 0x86efac],
    [cx + 20, cz + 2, 8, 82, 8.6, 0x0e7490, 0x06b6d4, 0xa5f3fc],
    [cx - 10, cz + 18, 7, 66, 7.6, 0x0f766e, 0x2dd4bf, 0xccfbf1],
    [cx + 12, cz + 16, 7, 58, 7.2, 0x15803d, 0x34d399, 0xa7f3d0],
    [cx, cz - 20, 7, 72, 7.5, 0x0e7490, 0x22d3ee, 0xcffafe],
  ];
  for (const p of prisms) {
    stampUprightHexPrism(g, ...p);
  }

  // Small calcite nodule & crystal cluster accent
  g.ellipsoid(cx - 6, 12, cz + 24, 7, 5, 6, calciteCap[0], 'mineral');
  strand(g, [[cx + 16, 10, cz + 22], [cx + 16, 19, cz + 22]], 0x99f6e4, 1, 'emissive_glass');

  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
