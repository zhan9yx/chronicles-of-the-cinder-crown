import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_cryst_amethyst_slant_cluster';
export const VOXEL_SIZE = 0.05;
export const W = 124;
export const H = 128;
export const D = 124;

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
    noise2(x * 2.05 + 5.7, z * 2.05 - 4.3, seed + 17) * 0.30 +
    noise2(x * 4.13 - 2.9, z * 4.13 + 7.1, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'amethyst_cluster_resonance',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.65,
  note: 'Harmonic violet resonance pulse activates only during gated subterranean anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'amethyst_cluster_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xded9eb,
  fogHex: 0x262133,
  fogDensity: 0.0055,
  particleHint: 'drifting_crystal_motes',
  windStrength: 0.08,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_amethyst_spires',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect faceted amethyst spires in the dark geode matrix',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.35, z: 1.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'gather_amethyst_shard',
    kind: 'resource',
    portId: 'crystal',
    label: 'Harvest a loose amethyst shard from the geode base',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.75, y: 0, z: 1.45 }),
      yaw: -Math.PI * 0.4,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.05, y: 0.75, z: 0.85 }),
      yaw: -Math.PI * 0.4,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.05, y: 0, z: 1.65 }),
      yaw: -Math.PI * 0.4,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_amethyst_spires',
      at: Object.freeze([0.0, 1.35, 1.05]),
    }),
    Object.freeze({
      id: 'crystal',
      kind: 'resource',
      socket: 'gather_amethyst_shard',
      at: Object.freeze([1.05, 0.75, 0.85]),
    }),
  ]),
});

function stampHexSpire(g, x0, z0, y0, y1, rBase, tiltX, tiltZ, cDark, cMid, cTip) {
  const steps = Math.max(1, y1 - y0);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const py = y0 + i;
    const px = x0 + tiltX * t;
    const pz = z0 + tiltZ * t;
    const r = t < 0.76 ? rBase * (1 - t * 0.14) : rBase * 0.89 * Math.max(0.08, 1 - (t - 0.76) / 0.24);
    const col = t < 0.42 ? cDark : t < 0.78 ? cMid : cTip;
    const mat = t > 0.72 ? 'emissive_glass' : 'emissive_lamp';
    const rad = Math.ceil(r + 1);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        // Hexagonal distance approximation (max of 3 projected axes)
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(ax, ax * 0.5 + az * 0.866);
        if (hexDist <= r) {
          g.set(Math.round(px + dx), py, Math.round(pz + dz), col, mat);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const matrixRock = [0x26282e, 0x353740, 0x1d1e24, 0x45434c];
  const ashlar = paint('ashlar', 0x323038);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded dark magnetite & limestone geode matrix mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 50;
      const dz = (z - cz) / 50;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 101) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const mound = Math.pow(Math.max(0, 1 - r), 1.2) * 18;
      const topY = Math.max(2, Math.round(3 + mound + fbm2(x * 0.08, z * 0.08, 211) * 4));
      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 307);
        g.set(x, y, z, n > 0.78 ? ashlar(x, y, z) : pickPalette(n, matrixRock), 'stone');
      }
    }
  }

  // 2. Six radiating slanted 6-sided faceted amethyst crystal spires
  const spires = [
    [cx, cz, 10, 114, 11.5, 2, -2, 0x4a1d6e, 0x7e3af2, 0xc4b5fd],
    [cx - 12, cz - 4, 9, 92, 8.5, -22, -10, 0x3b1659, 0x6d28d9, 0xa78bfa],
    [cx + 12, cz - 3, 9, 98, 9.0, 24, -8, 0x4a1d6e, 0x9333ea, 0xf0abfc],
    [cx - 8, cz + 10, 8, 78, 7.8, -18, 20, 0x581c87, 0x8b5cf6, 0xe9d5ff],
    [cx + 10, cz + 9, 8, 74, 7.2, 20, 18, 0x3b1659, 0x7e3af2, 0xc4b5fd],
    [cx, cz - 12, 8, 70, 6.8, -2, -22, 0x4a1d6e, 0x8b5cf6, 0xf3e8ff],
  ];
  for (const s of spires) {
    stampHexSpire(g, ...s);
  }

  // Small loose crystal prism accents near base
  strand(g, [[cx + 18, 11, cz + 14], [cx + 22, 18, cz + 16]], 0xa78bfa, 1, 'emissive_glass');
  strand(g, [[cx - 20, 10, cz + 12], [cx - 24, 16, cz + 15]], 0xc4b5fd, 1, 'emissive_glass');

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
