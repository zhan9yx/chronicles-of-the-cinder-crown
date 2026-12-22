import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_ember_fissure_scoria_rock';
export const VOXEL_SIZE = 0.05;
export const W = 128;
export const H = 96;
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
    noise2(x * 2.07 + 4.9, z * 2.07 - 7.1, seed + 29) * 0.30 +
    noise2(x * 4.13 - 3.3, z * 4.13 + 6.7, seed + 61) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'ember_fissure_scoria_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe8ded5,
  fogHex: 0xc2b8b0,
  fogDensity: 0.005,
  particleHint: 'drifting_ash_motes',
  windStrength: 0.22,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_ember_fissure',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect glowing ember veins inside the scoria fissure',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.15, z: 0.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'warm_at_fissure',
    kind: 'rest',
    portId: 'warm',
    label: 'Warm hands near the sheltered ember fissure',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.55, y: 0, z: 1.35 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.95, y: 0.85, z: 0.75 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.85, y: 0, z: 1.55 }),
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
      socket: 'inspect_ember_fissure',
      at: Object.freeze([0.0, 1.15, 0.95]),
    }),
    Object.freeze({
      id: 'warm',
      kind: 'rest',
      socket: 'warm_at_fissure',
      at: Object.freeze([0.95, 0.85, 0.75]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const scoriaChar = [0x262220, 0x332d2a, 0x423832, 0x1c1918];
  const scoriaRust = [0x6e3226, 0x873f2c, 0x54261d];
  const ashBase = [0x4c4844, 0x5c5752];
  const basalt = paint('ashlar', 0x302b29);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded ash-and-scoria apron (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 54;
      const dz = (z - cz) / 50;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 131) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const h = Math.max(2, Math.round(3 + (1 - r) * 6 + fbm2(x * 0.08, z * 0.08, 239) * 3));
      for (let y = 0; y <= h; y++) {
        const n = hash3i(x, y, z, 331);
        g.set(x, y, z, y === h && r > 0.65 ? pickPalette(n, ashBase) : pickPalette(n, scoriaChar), 'basalt');
      }
    }
  }

  // 2. Jagged twin-peak scoria outcrop split by a glowing ember fissure down the center
  for (let y = 4; y <= 76; y++) {
    const t = (y - 4) / 72;
    const rx = 38 * (1 - t * 0.52);
    const rz = 28 * (1 - t * 0.45);
    for (let dz = -30; dz <= 30; dz++) {
      for (let dx = -40; dx <= 40; dx++) {
        const warp = (fbm2((cx + dx) * 0.09, y * 0.08, 439) - 0.5) * 9.0;
        const d = Math.hypot(dx / Math.max(4, rx), dz / Math.max(4, rz));
        if (d > 1.0 + warp * 0.04) continue;

        // Carve a jagged diagonal ember fissure down the front face
        const fissureCenter = Math.sin(y * 0.09) * 4.5;
        const fissureDist = Math.abs(dx - fissureCenter);
        if (fissureDist < 3.6 && y < 60 && dz > -10) {
          if (fissureDist < 1.8 && dz < 8 && y < 48) {
            g.set(cx + dx, y, cz + dz, 0xf97316, 'emissive_glass');
          }
          continue;
        }

        const n3 = hash3i(cx + dx, y, cz + dz, 509);
        const col = fbm2((cx + dx) * 0.1, (cz + dz) * 0.1, 577) > 0.56
          ? pickPalette(n3, scoriaRust)
          : n3 > 0.78
            ? basalt(cx + dx, y, cz + dz)
            : pickPalette(n3, scoriaChar);
        g.set(cx + dx, y, cz + dz, col, 'basalt');
      }
    }
  }

  // Deep warm amber glow line tracing the floor fracture out from the fissure mouth
  strand(g, [[cx, 7, cz + 6], [cx + 2, 7, cz + 18], [cx - 1, 6, cz + 28]], 0xf59e0b, 1, 'emissive_glass');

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
