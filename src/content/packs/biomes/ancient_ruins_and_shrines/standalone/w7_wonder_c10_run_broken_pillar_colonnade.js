import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_broken_pillar_colonnade';
export const VOXEL_SIZE = 0.05;
export const W = 136;
export const H = 112;
export const D = 104;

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
    noise2(x * 2.05 + 6.1, z * 2.05 - 3.7, seed + 19) * 0.30 +
    noise2(x * 4.13 - 2.9, z * 4.13 + 7.3, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'broken_colonnade_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xede6d5,
  fogHex: 0xd0d4cb,
  fogDensity: 0.0046,
  particleHint: 'drifting_dust_motes',
  windStrength: 0.18,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_colonnade_frieze',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect Doric architrave and fallen column drum',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.05, z: 1.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_stylobate_step',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest on the mossy stylobate step',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.85, y: 0, z: 1.65 }),
      yaw: Math.PI * 0.2,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.35, y: 0.35, z: 0.95 }),
      yaw: Math.PI * 0.2,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.15, y: 0, z: 1.95 }),
      yaw: Math.PI * 0.2,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_colonnade_frieze',
      at: Object.freeze([0.0, 1.05, 1.05]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_stylobate_step',
      at: Object.freeze([-1.35, 0.35, 0.95]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const ashlarDark = paint('ashlar', 0x625d56);
  const ashlarMid = paint('ashlar', 0x827b70);
  const ashlarPale = paint('ashlar', 0xa29a8d);
  const sandstone = paint('ashlar', 0xb39a76);
  const mossPalette = [0x4c7432, 0x5d883c, 0x3f6128, 0x6d9948];
  const soilPalette = [0x4c3d2f, 0x5a4837, 0x3f3227];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded earthy ruin turf apron (y = 0)
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / 60;
      const dz = (z - cz) / 46;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 103) - 0.5) * 0.24;
      if (r > 1.0) continue;
      const h = Math.max(2, Math.round(3 + (1 - r) * 2 + fbm2(x * 0.08, z * 0.08, 211) * 2));
      for (let y = 0; y <= h; y++) {
        const n3 = hash3i(x, y, z, 307);
        g.set(x, y, z, y === h ? pickPalette(fbm2(x * 0.09, z * 0.09, 409), mossPalette) : pickPalette(n3, soilPalette), 'moss');
      }
    }
  }

  // 2. Two-stepped Doric stylobate platform
  for (let y = 1; y <= 5; y++) {
    for (let z = 18; z <= 86; z++) {
      for (let x = 18; x <= 118; x++) {
        if (y >= 4 && (x < 22 || x > 114 || z < 22 || z > 82)) continue;
        const n = fbm2(x * 0.11, z * 0.11, 503);
        const col = y === 5 && n > 0.72 ? pickPalette(n, mossPalette) : (y <= 3 ? ashlarDark(x, y, z) : ashlarMid(x, y, z));
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 3. Six staggered fluted Doric columns
  const cols = [
    { x: 34, z: 32, h: 78, intact: true },
    { x: 68, z: 32, h: 78, intact: true },
    { x: 102, z: 32, h: 48, intact: false },
    { x: 34, z: 72, h: 56, intact: false },
    { x: 68, z: 72, h: 32, intact: false },
    { x: 102, z: 72, h: 66, intact: false },
  ];

  for (const c of cols) {
    // Square plinth & torus base
    g.box(c.x - 7, 5, c.z - 7, c.x + 7, 10, c.z + 7, ashlarDark(c.x, 7, c.z), 'stone');
    for (let y = 11; y <= c.h; y++) {
      const f = (y - 11) / Math.max(1, c.h - 11);
      const rad = 5.6 - (c.intact ? f * 0.8 : 0.2);
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const dist = Math.hypot(dx, dz);
          if (dist > rad) continue;
          if (!c.intact && y > c.h - 7 && hash3i(c.x + dx, y, c.z + dz, 613) > 0.62) continue;
          g.set(c.x + dx, y, c.z + dz, ashlarPale(c.x + dx, y, c.z + dz), 'stone');
        }
      }
    }
    if (c.intact) {
      g.box(c.x - 8, c.h + 1, c.z - 8, c.x + 8, c.h + 6, c.z + 8, sandstone(c.x, c.h + 3, c.z), 'sand');
    }
  }

  // 4. Profiled Doric architrave & frieze spanning intact north columns
  g.box(24, 85, 25, 80, 94, 39, ashlarPale(52, 89, 32), 'stone');
  g.box(23, 95, 24, 81, 98, 40, sandstone(52, 96, 32), 'sand');
  // Moss & draping ivy curtains
  for (let z = 25; z <= 39; z++) {
    for (let x = 25; x <= 79; x++) {
      if (fbm2(x * 0.12, z * 0.12, 709) > 0.38) {
        g.set(x, 99, z, pickPalette(hash2i(x, z, 727), mossPalette), 'moss');
      }
    }
  }
  strand(g, [[42, 97, 39], [40, 78, 40], [43, 62, 41]], mossPalette[1], 1, 'moss');
  strand(g, [[56, 98, 39], [58, 72, 40], [55, 52, 41]], mossPalette[0], 1, 'moss');
  strand(g, [[74, 96, 38], [76, 80, 39]], mossPalette[2], 1, 'moss');

  // 5. Fallen fluted column drum resting on stylobate + faint rune crystal glint
  for (let dy = -5; dy <= 5; dy++) {
    for (let dz = -5; dz <= 5; dz++) {
      if (Math.hypot(dy, dz) > 5.2) continue;
      for (let x = 76; x <= 94; x++) {
        g.set(x, 10 + dy, 54 + dz, ashlarPale(x, 10 + dy, 54 + dz), 'stone');
      }
    }
  }
  g.box(85, 11, 53, 86, 12, 54, 0x99f6e4, 'emissive_glass');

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
