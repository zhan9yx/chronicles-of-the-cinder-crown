import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_cryst_magnetite_dark_spire';
export const VOXEL_SIZE = 0.05;
export const W = 112;
export const H = 136;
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
    noise2(x * 2.05 + 7.3, z * 2.05 - 3.9, seed + 29) * 0.30 +
    noise2(x * 4.11 - 2.1, z * 4.11 + 8.3, seed + 61) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'magnetite_dark_spire_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xd9dde6,
  fogHex: 0x20242c,
  fogDensity: 0.0056,
  particleHint: 'drifting_dust_motes',
  windStrength: 0.1,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_magnetite_spire',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect dark metallic magnetite crystal faces',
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
    id: 'gather_magnetite_ore',
    kind: 'resource',
    portId: 'ore',
    label: 'Gather dense magnetite shards near the spire base',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.55, y: 0, z: 1.25 }),
      yaw: Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -0.95, y: 0.65, z: 0.75 }),
      yaw: Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.85, y: 0, z: 1.45 }),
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
      socket: 'inspect_magnetite_spire',
      at: Object.freeze([0.0, 1.45, 0.95]),
    }),
    Object.freeze({
      id: 'ore',
      kind: 'resource',
      socket: 'gather_magnetite_ore',
      at: Object.freeze([-0.95, 0.65, 0.75]),
    }),
  ]),
});

function stampOctaSpire(g, x0, z0, y0, y1, rBase, tiltX, tiltZ, metalDark, metalEdge) {
  const steps = Math.max(1, y1 - y0);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const py = y0 + i;
    const px = x0 + tiltX * t;
    const pz = z0 + tiltZ * t;
    const r = t < 0.65 ? rBase * (1 - t * 0.18) : rBase * 0.88 * Math.max(0.08, 1 - (t - 0.65) / 0.35);
    const rad = Math.ceil(r + 1);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        // Sharp octahedral/diamond cross-section
        const d = Math.abs(dx) + Math.abs(dz);
        if (d > r * 1.25) continue;
        const isEdge = d >= r * 1.05;
        const col = isEdge ? metalEdge(px + dx, py, pz + dz) : metalDark(px + dx, py, pz + dz);
        g.set(Math.round(px + dx), py, Math.round(pz + dz), col, 'mineral');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basalt = [0x1c1f24, 0x262a30, 0x333840, 0x16181c];
  const metalDark = paint('metal', 0x2b3038);
  const metalEdge = paint('metal', 0x5c6675);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded dark basalt & magnetite scree mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 44;
      const dz = (z - cz) / 44;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 131) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const mound = Math.pow(Math.max(0, 1 - r), 1.25) * 18;
      const topY = Math.max(2, Math.round(3 + mound + fbm2(x * 0.08, z * 0.08, 239) * 4));
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, pickPalette(hash3i(x, y, z, 331), basalt), 'basalt');
      }
    }
  }

  // 2. Dramatic dark metallic magnetite spires
  stampOctaSpire(g, cx, cz, 10, 124, 11.0, 2, -2, metalDark, metalEdge);
  stampOctaSpire(g, cx - 14, cz + 4, 8, 92, 8.2, -16, 6, metalDark, metalEdge);
  stampOctaSpire(g, cx + 15, cz - 2, 8, 86, 7.6, 14, -8, metalDark, metalEdge);
  stampOctaSpire(g, cx - 6, cz - 14, 7, 68, 6.4, -6, -12, metalDark, metalEdge);
  stampOctaSpire(g, cx + 8, cz + 14, 7, 62, 6.0, 8, 12, metalDark, metalEdge);

  // Subtle deep-teal mineral vein accents embedded in the dark metallic flanks
  strand(g, [[cx + 2, 26, cz + 8], [cx + 4, 48, cz + 6], [cx + 3, 68, cz + 4]], 0x38bdf8, 0, 'emissive_glass');
  strand(g, [[cx - 12, 22, cz + 10], [cx - 14, 40, cz + 8]], 0x2dd4bf, 0, 'emissive_glass');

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
