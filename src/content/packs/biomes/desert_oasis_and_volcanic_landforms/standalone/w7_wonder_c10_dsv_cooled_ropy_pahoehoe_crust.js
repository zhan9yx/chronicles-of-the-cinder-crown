import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_cooled_ropy_pahoehoe_crust';
export const VOXEL_SIZE = 0.05;
export const W = 140;
export const H = 64;
export const D = 128;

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
    noise2(x * 2.05 + 6.7, z * 2.05 - 4.1, seed + 23) * 0.30 +
    noise2(x * 4.17 - 2.3, z * 4.17 + 8.3, seed + 53) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'pahoehoe_crust_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6e0d8,
  fogHex: 0xc2bcb5,
  fogDensity: 0.0046,
  particleHint: 'warm_dust_motes',
  windStrength: 0.2,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_ropy_folds',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect cooled ropy basalt flow folds',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.65, z: 1.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_lava_blister',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the collapsed basalt dome',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.85, y: 0, z: 0.95 }),
      yaw: Math.PI * 0.45,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.25, y: 0.55, z: 0.35 }),
      yaw: Math.PI * 0.45,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.15, y: 0, z: 1.15 }),
      yaw: Math.PI * 0.45,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_ropy_folds',
      at: Object.freeze([0.0, 0.65, 1.05]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_lava_blister',
      at: Object.freeze([-1.25, 0.55, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDark = [0x1f2226, 0x2b2f35, 0x383d45, 0x181a1e];
  const sheenPalette = [0x4b4a52, 0x5d5650, 0x3e424a];
  const ashEdge = [0x6e6a64, 0x7e7972];
  const metalHighlight = paint('metal', 0x343840);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded volcanic basalt sheet with continuous sinusoidal ropy pahoehoe folds
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 62;
      const dz = (z - cz) / 56;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.05, z * 0.05, 107) - 0.5) * 0.25;
      if (r > 1.0) continue;

      // Flowing curved coordinate producing braided rope ridges
      const flowCoord = (x - cx) * 0.14 + Math.sin((z - cz) * 0.075) * 2.8 + fbm2(x * 0.06, z * 0.06, 223) * 3.2;
      const rope = Math.pow(Math.abs(Math.sin(flowCoord)), 0.75) * 4.2;
      const mound = (1 - r * r) * 9.0;
      const topY = Math.max(2, Math.round(3 + mound + rope));

      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 311);
        let col;
        if (y === topY && rope > 3.1) {
          col = n > 0.65 ? metalHighlight(x, y, z) : pickPalette(n, sheenPalette);
        } else if (y === topY && r > 0.82) {
          col = pickPalette(n, ashEdge);
        } else {
          col = pickPalette(n, basaltDark);
        }
        g.set(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Sculpted collapsed pahoehoe pressure dome / lava blister on west side
  for (let y = 4; y <= 28; y++) {
    const t = (y - 4) / 24;
    const rad = 19 * Math.sqrt(Math.max(0.06, 1 - t * t));
    for (let dz = -20; dz <= 20; dz++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rad || (y > 10 && d < rad - 4.5)) continue;
        // Breach opening on front edge
        if (dz > 8 && Math.abs(dx) < 8 && y > 12) continue;
        g.set(cx - 22 + dx, y, cz - 8 + dz, pickPalette(hash3i(dx, y, dz, 439), y > 22 ? sheenPalette : basaltDark), 'basalt');
      }
    }
  }

  // Secondary overlapping glossy lava lobe
  strand(g, [[cx + 12, 16, cz - 26], [cx + 22, 13, cz - 6], [cx + 30, 9, cz + 18]], basaltDark[1], 4, 'basalt');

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
