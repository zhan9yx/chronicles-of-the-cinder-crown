import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_dry_canyon_gravel_wash';
export const VOXEL_SIZE = 0.05;
export const W = 148;
export const H = 88;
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
    noise2(x * 2.05 + 7.3, z * 2.05 - 5.1, seed + 17) * 0.30 +
    noise2(x * 4.11 - 4.7, z * 4.11 + 6.9, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'dry_canyon_flash_surge',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.7,
  note: 'Seasonal flash-flood warning markers and dust-devil surges activate only during gated anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'dry_canyon_wash_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xf2e1c7,
  fogHex: 0xd9c2a3,
  fogDensity: 0.0046,
  particleHint: 'warm_dust_motes',
  windStrength: 0.24,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_canyon_wash',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect cobble-and-gravel flood channels in the dry wash',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.15 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.55, z: 0.65 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.45 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_canyon_ledge',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest in the shade beneath the redrock canyon ledge',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.65, y: 0, z: 1.05 }),
      yaw: Math.PI * 0.25,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.15, y: 0.65, z: -0.95 }),
      yaw: Math.PI * 0.25,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.95, y: 0, z: 1.25 }),
      yaw: Math.PI * 0.25,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_canyon_wash',
      at: Object.freeze([0.0, 0.55, 0.65]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_canyon_ledge',
      at: Object.freeze([-1.15, 0.65, -0.95]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const redrock = [0xa8553a, 0xbd6746, 0x8c422c, 0xc97b55];
  const ochre = [0xc99659, 0xd9ad72, 0xb07c43];
  const gravel = [0x8a7d6d, 0x9e9180, 0x706558, 0xb5a896];
  const scrub = [0x5c7540, 0x6f874c, 0x4b6133];
  const ashlar = paint('ashlar', 0xa66446);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stratified redrock canyon banks flanking a curving dry gravel wash bed
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 68;
      const dz = (z - cz) / 50;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.05, z * 0.05, 113) - 0.5) * 0.2;
      if (r > 1.0) continue;

      const channelCenterZ = cz + Math.sin(((x - cx) / 64) * 1.9) * 12;
      const distFromWash = Math.abs(z - channelCenterZ);
      let topY;
      if (distFromWash < 18) {
        // Flat dry gravel wash floor with subtle sandbar ripples
        topY = Math.round(3 + fbm2(x * 0.12, z * 0.12, 229) * 2.5);
      } else {
        // Stepped redrock canyon terrace walls
        const wallT = Math.min(1, (distFromWash - 18) / 26);
        const strataStep = Math.floor(wallT * 4) / 4;
        topY = Math.round(5 + strataStep * 36 + wallT * 10 + fbm2(x * 0.07, z * 0.07, 307) * 6);
      }

      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 419);
        const band = fbm2(x * 0.04, y * 0.11, 461);
        let col;
        if (distFromWash < 18 && y === topY) {
          col = pickPalette(n3, gravel);
        } else if (band > 0.62) {
          col = pickPalette(n3, ochre);
        } else {
          col = n3 > 0.78 ? ashlar(x, y, z) : pickPalette(band, redrock);
        }
        g.set(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Scattered water-worn cobble boulders resting in the dry wash channel
  const cobbles = [
    [42, 48, 5, 4, 4], [64, 58, 7, 5, 6], [88, 62, 6, 4, 5], [108, 52, 5, 3, 4],
  ];
  for (const [bx, bz, rx, ry, rz] of cobbles) {
    g.ellipsoid(bx, 5, bz, rx, ry, rz, pickPalette(hash2i(bx, bz, 509), gravel), 'sand');
  }

  // 3. Sparse arid desert scrub tufts along the wash edges
  const scrubSpots = [
    [34, 34], [58, 38], [94, 40], [116, 44], [48, 76], [84, 78],
  ];
  for (let i = 0; i < scrubSpots.length; i++) {
    const [sx, sz] = scrubSpots[i];
    const h = 4 + Math.floor(hash2i(sx, sz, 607) * 5);
    const col = pickPalette(hash2i(sx, sz, 619), scrub);
    strand(g, [[sx, 7, sz], [sx - 1, 7 + h, sz + 1]], col, 1, 'basalt');
    strand(g, [[sx, 7, sz], [sx + 2, 7 + h - 1, sz - 1]], col, 0, 'basalt');
  }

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
