import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_fungi_twin_violet_cap_tree';
export const VOXEL_SIZE = 0.05;
export const W = 124;
export const H = 132;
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
    noise2(x * 2.05 + 5.9, z * 2.05 - 4.3, seed + 17) * 0.30 +
    noise2(x * 4.13 - 2.7, z * 4.13 + 7.1, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'twin_violet_cap_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe3dcf0,
  fogHex: 0x262033,
  fogDensity: 0.0054,
  particleHint: 'drifting_spore_motes',
  windStrength: 0.08,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_violet_caps',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect the twin bioluminescent violet mushroom caps',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.45, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'gather_violet_spores',
    kind: 'resource',
    portId: 'spores',
    label: 'Gather luminous spore dust beneath the lower cap',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.75, y: 0, z: 1.35 }),
      yaw: Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.05, y: 0.95, z: 0.65 }),
      yaw: Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.05, y: 0, z: 1.55 }),
      yaw: Math.PI * 0.35,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_violet_caps',
      at: Object.freeze([0.0, 1.45, 0.95]),
    }),
    Object.freeze({
      id: 'spores',
      kind: 'resource',
      socket: 'gather_violet_spores',
      at: Object.freeze([-1.05, 0.95, 0.65]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const rockBase = [0x2a2d33, 0x3a3d45, 0x202227];
  const mossPalette = [0x2d5e52, 0x3a7866, 0x224a40];
  const stalkPalette = [0xd6ccd9, 0xc2b5c7, 0xb0a0b8];
  const capDark = [0x4c1d6e, 0x5b2182, 0x3d1659];
  const capMid = [0x7c3aed, 0x8b5cf6, 0x6d28d9];
  const capEdge = [0xc4b5fd, 0xd8b4fe, 0xa78bfa];
  const gillColor = 0xe9d5ff;

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded dark cavern rock & moss mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 48;
      const dz = (z - cz) / 48;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 103) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(3 + (1 - r) * 7 + fbm2(x * 0.08, z * 0.08, 211) * 3));
      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 307);
        g.set(x, y, z, y === topY && fbm2(x * 0.1, z * 0.1, 409) > 0.35 ? pickPalette(n, mossPalette) : pickPalette(n, rockBase), 'moss');
      }
    }
  }

  // Helper to sculpt a giant domed violet mushroom cap + gill underside
  function stampCap(mx, my, mz, radius, height, seed) {
    const rMax = Math.ceil(radius + 2);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz) + (fbm2((mx + dx) * 0.11, (mz + dz) * 0.11, seed) - 0.5) * 2.4;
        if (d > radius) continue;
        const norm = d / radius;
        const domeY = Math.round(Math.cos(norm * Math.PI * 0.5) * height);
        const rimDrop = norm > 0.72 ? Math.round((norm - 0.72) * 8) : 0;

        for (let dy = -rimDrop; dy <= domeY; dy++) {
          const py = my + dy;
          if (py >= H - 2) continue;
          const n3 = hash3i(mx + dx, py, mz + dz, seed + 17);
          if (dy <= 0) {
            g.set(mx + dx, py, mz + dz, norm > 0.85 ? 0xf0abfc : gillColor, norm > 0.85 ? 'emissive_glass' : 'foliage');
          } else if (dy === domeY && n3 > 0.78) {
            g.set(mx + dx, py, mz + dz, pickPalette(n3, capEdge), 'emissive_glass');
          } else if (norm < 0.45) {
            g.set(mx + dx, py, mz + dz, pickPalette(n3, capDark), 'mineral');
          } else if (norm < 0.82) {
            g.set(mx + dx, py, mz + dz, pickPalette(n3, capMid), 'mineral');
          } else {
            g.set(mx + dx, py, mz + dz, pickPalette(n3, capEdge), 'mineral');
          }
        }
      }
    }
  }

  // 2. Taller eastern stalk & wide violet cap
  const tallStalk = [
    [cx + 6, 8, cz - 2], [cx + 12, 34, cz - 4], [cx + 14, 62, cz - 2], [cx + 10, 92, cz],
  ];
  strand(g, tallStalk, stalkPalette[0], 5, 'mineral');
  stampCap(cx + 10, 96, cz, 26, 20, 509);

  // 3. Shorter western twin stalk & tilted violet cap
  const shortStalk = [
    [cx - 4, 8, cz + 4], [cx - 14, 28, cz + 8], [cx - 22, 48, cz + 6], [cx - 20, 64, cz + 4],
  ];
  strand(g, shortStalk, stalkPalette[1], 4, 'mineral');
  stampCap(cx - 20, 68, cz + 4, 20, 15, 613);

  // Small satellite mushroom buds at base
  strand(g, [[cx + 18, 6, cz + 18], [cx + 20, 18, cz + 20]], stalkPalette[2], 1, 'mineral');
  stampCap(cx + 20, 20, cz + 20, 7, 5, 709);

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
