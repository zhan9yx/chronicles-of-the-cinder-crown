import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_driftwood_plank_jetty';
export const VOXEL_SIZE = 0.05;
export const W = 148;
export const H = 88;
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
    noise2(x * 2.07 + 6.3, z * 2.07 - 4.7, seed + 19) * 0.30 +
    noise2(x * 4.19 - 2.9, z * 4.19 + 7.1, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'driftwood_jetty_fog_signal',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.6,
  note: 'Ghostly tide-lantern flicker activates only during gated maritime anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'driftwood_plank_jetty_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe6d9,
  fogHex: 0xcad6d9,
  fogDensity: 0.005,
  particleHint: 'sea_salt_motes',
  windStrength: 0.25,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_jetty_lantern',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect the weathered jetty lantern post and mooring coil',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 2.35, y: 0, z: 0.0 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.55, y: 1.15, z: 0.0 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.65, y: 0, z: 0.0 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
  Object.freeze({
    id: 'rest_jetty_end',
    kind: 'rest',
    portId: 'rest',
    label: 'Sit at the end of the driftwood plank jetty',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.85, y: 0, z: 1.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.45, y: 1.05, z: 0.55 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.15, y: 0, z: 1.35 }),
      yaw: Math.PI,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_jetty_lantern',
      at: Object.freeze([1.55, 1.15, 0.0]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_jetty_end',
      at: Object.freeze([1.45, 1.05, 0.55]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const sandWet = [0x7d6f58, 0x8f7e63, 0x6f624d];
  const sandDry = [0xbfb093, 0xc9b896, 0xb2a182];
  const saltCrust = [0xdce4ed, 0xc9d3dc, 0xe8e4d8];
  const driftPlank = paint('timber', 0x8a755e);
  const pilingWood = paint('timber', 0x453122);
  const ropeCol = paint('thatch', 0xb69c72);
  const iron = paint('metal', 0x3b3f44);

  const cz = D * 0.5;

  // 1. Grounded sloped shingle/sand shore (higher on west, low dry tidal bed on east)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - W * 0.5) / 68;
      const dz = (z - cz) / 42;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 107) - 0.5) * 0.22;
      if (r > 1.0) continue;
      const shoreSlope = Math.max(0, 1 - (x - 10) / 72);
      const topY = Math.max(2, Math.round(2 + shoreSlope * 12 + fbm2(x * 0.08, z * 0.08, 223) * 2.5));
      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 311);
        const col = y === topY && x < 54 ? pickPalette(n, sandDry) : pickPalette(n, sandWet);
        g.set(x, y, z, col, 'wood');
      }
    }
  }

  // 2. Pilings rising from dry tidal bed (with salt crust collar near base)
  const pilingXs = [26, 52, 78, 104, 126];
  const pilingZs = [cz - 15, cz + 15];
  for (const px of pilingXs) {
    for (const pz of pilingZs) {
      const isBollard = px === 126 || px === 104;
      const topY = isBollard ? 38 : 26;
      for (let y = 1; y <= topY; y++) {
        const isSalt = y >= 5 && y <= 9 && hash3i(px, y, pz, 409) > 0.35;
        g.ellipsoid(px, y, pz, 2.6, 0.5, 2.6, isSalt ? pickPalette(hash2i(px, pz, y), saltCrust) : pilingWood(px, y, pz), 'wood');
      }
    }
    // Cross-beam sleeper beneath deck
    g.box(px - 2, 18, cz - 17, px + 2, 21, cz + 17, pilingWood(px, 19, cz), 'wood');
  }

  // Longitudinal stringers under planks
  g.box(16, 20, cz - 12, 130, 22, cz - 9, pilingWood(72, 21, cz - 10), 'wood');
  g.box(16, 20, cz + 9, 130, 22, cz + 12, pilingWood(72, 21, cz + 10), 'wood');

  // 3. Weathered driftwood deck planks with organic slight gaps/lengths
  for (let x = 16; x <= 130; x += 4) {
    const zJitter = Math.round((hash2i(x, 19, 503) - 0.5) * 3);
    const yWarp = hash2i(x, 31, 521) > 0.85 ? 1 : 0;
    g.box(x, 23 + yWarp, cz - 18 + zJitter, x + 2, 24 + yWarp, cz + 18 + zJitter, driftPlank(x, 23, cz), 'wood');
  }

  // 4. Harbor lantern post at the east tip (px = 126, pz = cz - 15)
  const lx = 126;
  const lz = cz - 15;
  strand(g, [[lx, 36, lz], [lx, 68, lz], [lx - 9, 68, lz], [lx - 9, 63, lz]], pilingWood, 1, 'wood');
  // Iron cage + warm amber lantern core
  g.box(lx - 11, 59, lz - 2, lx - 7, 61, lz + 2, iron(lx, 60, lz), 'metal');
  g.box(lx - 10, 54, lz - 1, lx - 8, 58, lz + 1, 0xffc852, 'emissive_glass');
  g.box(lx - 11, 52, lz - 2, lx - 7, 53, lz + 2, iron(lx, 52, lz), 'metal');

  // Coiled hemp mooring rope resting on the jetty deck
  for (let r = 3; r <= 6; r += 2) {
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      g.set(Math.round(112 + Math.cos(a) * r), 25, Math.round(cz + 6 + Math.sin(a) * r), ropeCol(112, 25, cz), 'cloth');
    }
  }
  strand(g, [[104, 34, cz + 15], [104, 28, cz + 13], [112, 25, cz + 8]], ropeCol, 0, 'cloth');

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
