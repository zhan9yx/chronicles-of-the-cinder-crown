import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_karst_calcite_drapery';
export const VOXEL_SIZE = 0.05;
export const W = 124;
export const H = 128;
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
    noise2(x * 2.05 + 4.7, z * 2.05 - 5.9, seed + 19) * 0.30 +
    noise2(x * 4.13 - 3.1, z * 4.13 + 7.9, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'karst_calcite_drapery_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe6d9,
  fogHex: 0x2a2f33,
  fogDensity: 0.0052,
  particleHint: 'drifting_dust_motes',
  windStrength: 0.08,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_calcite_curtains',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect hanging fluted calcite drapery curtains',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.55, z: 0.65 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_under_overhang',
    kind: 'rest',
    portId: 'rest',
    label: 'Take shelter beneath the karst overhang shelf',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.65, y: 0, z: 1.15 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.15, y: 0.45, z: 0.25 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.95, y: 0, z: 1.35 }),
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
      socket: 'inspect_calcite_curtains',
      at: Object.freeze([0.0, 1.55, 0.65]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_under_overhang',
      at: Object.freeze([1.15, 0.45, 0.25]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Lightened readable limestone & warm flowstone palette
  const karstDark = [0x50565e, 0x616872, 0x454a52];
  const karstWarm = [0x8c806e, 0x9e917d, 0x766b5b];
  const calciteIvory = [0xebe3d3, 0xdfd5c1, 0xd4c7b0];
  const calciteGold = [0xc9b086, 0xb89d72];
  const ashlar = paint('ashlar', 0x6e6961);
  const cx = W * 0.5;

  // 1. Grounded uneven karst cavern floor pad (y = 0) with tapered edges
  for (let z = 4; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 55;
      const dz = (z - D * 0.48) / 44;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 107) - 0.5) * 0.26;
      if (r > 1.0) continue;
      const taper = Math.max(0.25, Math.min(1.0, (1.0 - r) / 0.22));
      const h = Math.max(1, Math.round((4.0 + fbm2(x * 0.08, z * 0.08, 223) * 3.5) * taper));
      for (let y = 0; y <= h; y++) {
        const n = hash3i(x, y, z, 311);
        g.set(x, y, z, n > 0.78 ? ashlar(x, y, z) : pickPalette(n, karstDark), 'stone');
      }
    }
  }

  // 2. Organic karst limestone cliff wall curving smoothly into a domed overhanging brow
  for (let y = 0; y <= 122; y++) {
    const baseFlare = Math.pow(Math.max(0, 1 - y / 30), 1.65) * 14;
    const crownTaper = y > 102 ? ((y - 102) / 20) * 12 : 0;
    for (let x = 8; x <= W - 8; x++) {
      const nx = (x - cx) / 52;
      const sideNoise = (fbm2(y * 0.075, x > cx ? 2.1 : 8.7, 397) - 0.5) * 0.20;
      const sideLimit = 0.96 - (y / 122) * 0.14 + sideNoise + (y < 24 ? (24 - y) / 130 : 0);
      if (Math.abs(nx) > sideLimit) continue;

      // Irregular arched rock crest above the overhang (eliminates square flat top box)
      const crest = Math.round(115 * (1 - nx * nx * 0.22) + (fbm2(x * 0.075, 1.9, 409) - 0.35) * 14);
      if (y > crest) continue;

      // Smoothly arched overhang curve rather than a hard 90-degree rectangular shelf
      const browCurve = y >= 78 ? Math.sin(Math.min(1, (y - 78) / 24) * Math.PI * 0.5) : 0;
      const browArchX = 1 - nx * nx * 0.28;
      const zFrontBase = 32 + (fbm2(x * 0.08, y * 0.07, 431) - 0.5) * 8 + (y < 14 ? (14 - y) * 0.5 : 0);
      const zFront = Math.round(
        zFrontBase + browCurve * 30 * browArchX - crownTaper * 0.9 + (browCurve > 0.2 ? (fbm2(x * 0.11, y * 0.09, 443) - 0.5) * 9 : 0)
      );

      // Stepped karst limestone relief & vertical buttresses on the rear wall
      const strataStep = Math.sin(y * 0.19 + fbm2(x * 0.06, y * 0.04, 457) * 2.1) * 3.0;
      const rearButtress = Math.sin(x * 0.15 + fbm2(x * 0.04, y * 0.04, 467) * 2.2) * 4.5;
      const zBack = Math.max(
        3,
        Math.round(
          20 - baseFlare + crownTaper * 0.9 + strataStep * 0.8 + rearButtress + (fbm2(x * 0.075, y * 0.08, 479) - 0.5) * 9
        )
      );
      if (zBack > zFront) continue;

      const isWarmZone = browCurve > 0.35 || (Math.sin(y * 0.22 + x * 0.05) > 0.65);
      for (let z = zBack; z <= zFront; z++) {
        const n = hash3i(x, y, z, 503);
        const col = isWarmZone
          ? pickPalette(n, karstWarm)
          : (n > 0.76 ? ashlar(x, y, z) : pickPalette(n, karstDark));
        g.set(x, y, z, col, 'mineral');
      }
    }
  }

  // Grounding flowstone buttress mounds along the lower rear/side base
  g.ellipsoid(cx - 38, 6, 36, 9, 8, 8, karstWarm[2], 'mineral');
  g.ellipsoid(cx + 39, 6, 34, 8, 7, 7, karstDark[1], 'stone');

  // 3. Five tapered calcite drapery curtains hanging from the organic overhang brow
  const folds = [
    { x: 28, len: 54, body: calciteIvory[0], tip: 0x99f6e4 },
    { x: 45, len: 68, body: calciteIvory[1], tip: 0xa5f3fc },
    { x: 62, len: 58, body: calciteGold[0], tip: 0xe0f2fe },
    { x: 79, len: 72, body: calciteIvory[0], tip: 0xcffafe },
    { x: 96, len: 48, body: calciteIvory[2], tip: 0xf0f9ff },
  ];
  for (const f of folds) {
    const botY = Math.max(16, 94 - f.len);
    for (let y = 96; y >= botY; y--) {
      const t = Math.max(0, (94 - y) / Math.max(1, f.len));
      const rad = Math.max(1.0, 5.2 * (1 - t * 0.72));
      const waveZ = 48 + Math.sin(t * Math.PI * 1.4) * 3.5;
      const col = t > 0.88 ? f.tip : f.body;
      const mat = t > 0.9 ? 'emissive_glass' : 'emissive_lamp';
      g.ellipsoid(f.x, y, Math.round(waveZ), rad, 1, rad * 1.35, col, mat);
    }
    // Thin connecting calcite sheet rib back toward the cliff wall
    strand(g, [[f.x, 93, 46], [f.x, Math.max(24, botY + 12), 38]], calciteIvory[2], 1, 'bone');
    // Subtle paired flowstone stalagmite nub directly below drip tip on the cavern floor
    g.ellipsoid(f.x, 5, 48, 2.8, 3.8, 2.8, karstWarm[0], 'mineral');
  }

  g.pruneFloatingVoxels?.({ policy: 'ground' });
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
