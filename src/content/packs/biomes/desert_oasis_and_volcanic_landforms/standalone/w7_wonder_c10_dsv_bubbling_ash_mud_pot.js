import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_bubbling_ash_mud_pot';
export const VOXEL_SIZE = 0.05;
export const W = 128;
export const H = 76;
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
    noise2(x * 2.07 + 5.1, z * 2.07 - 6.3, seed + 19) * 0.30 +
    noise2(x * 4.13 - 3.7, z * 4.13 + 7.9, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const anomalyOverrideSpec = Object.freeze({
  id: 'bubbling_ash_mud_pot_surge',
  eventGated: true,
  defaultActive: false,
  triggerKind: 'world_event',
  intensityCap: 0.65,
  note: 'Elevated geothermal vent burst and warm glow pulse activate only during gated anomaly events.',
});

export const atmosphereProfile = Object.freeze({
  id: 'ash_mud_pot_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe3dfd5,
  fogHex: 0xc2beb3,
  fogDensity: 0.0052,
  particleHint: 'drifting_ash_motes',
  windStrength: 0.18,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_mud_pot_rim',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect sulfur-crusted ash mud pot rim',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.15, z: 1.15 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'gather_sulfur_crust',
    kind: 'resource',
    portId: 'sulfur',
    label: 'Gather cooled sulfur crust nodules from the crater rim',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.85, y: 0, z: 1.25 }),
      yaw: -Math.PI * 0.4,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.15, y: 1.05, z: 0.75 }),
      yaw: -Math.PI * 0.4,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.15, y: 0, z: 1.45 }),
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
      socket: 'inspect_mud_pot_rim',
      at: Object.freeze([0.0, 1.15, 1.15]),
    }),
    Object.freeze({
      id: 'sulfur',
      kind: 'resource',
      socket: 'gather_sulfur_crust',
      at: Object.freeze([1.15, 1.05, 0.75]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const ashBase = [0x454341, 0x575450, 0x383634, 0x696560];
  const mudPool = [0x6e6961, 0x807a71, 0x5c5750];
  const sulfurRim = [0xd6c756, 0xb89c3b, 0xe3d87a];
  const ashlar = paint('ashlar', 0x5e5a54);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded ash-crusted mud mound with recessed central crater (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 56;
      const dz = (z - cz) / 56;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 101) - 0.5) * 0.24;
      if (r > 1.0) continue;

      let topY;
      if (r < 0.42) {
        // Mud pot floor with concentric frozen ripple rings
        const ripple = Math.sin(r * 28.0) * 1.4;
        topY = Math.round(14 + ripple + fbm2(x * 0.12, z * 0.12, 211) * 1.5);
      } else if (r < 0.62) {
        // Raised crater cone rim
        const arch = Math.sin(((r - 0.42) / 0.20) * Math.PI);
        topY = Math.round(24 + arch * 12 + fbm2(x * 0.09, z * 0.09, 307) * 4);
      } else {
        // Outer descending volcanic ash apron
        topY = Math.max(2, Math.round(24 * (1 - (r - 0.62) / 0.38) + fbm2(x * 0.07, z * 0.07, 409) * 3));
      }

      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 503);
        let col;
        if (r < 0.42 && y >= topY - 1) {
          col = pickPalette(n, mudPool);
        } else if (r >= 0.42 && r < 0.60 && y >= topY - 2 && fbm2(x * 0.14, z * 0.14, 577) > 0.42) {
          col = pickPalette(n, sulfurRim);
        } else {
          col = n > 0.72 ? ashlar(x, y, z) : pickPalette(n, ashBase);
        }
        g.set(x, y, z, col, 'basalt');
      }
    }
  }

  // 2. Two sculpted bubbling ash-mud domes inside the crater
  g.ellipsoid(cx - 8, 17, cz - 5, 7, 4, 7, mudPool[1], 'soil');
  g.ellipsoid(cx + 10, 16, cz + 7, 5, 3, 5, mudPool[0], 'soil');
  // Subtle recessed dormant fumarole vent throat on rim shoulder
  g.ellipsoid(cx + 24, 29, cz - 14, 8, 10, 8, ashBase[1], 'basalt');
  g.clearBox(cx + 22, 32, cz - 16, cx + 26, 40, cz - 12);
  g.box(cx + 22, 30, cz - 16, cx + 26, 31, cz - 12, sulfurRim[0], 'mineral');

  // Small dried mineral crust ribs draping down the cone flank
  strand(g, [[cx - 26, 26, cz + 8], [cx - 34, 16, cz + 12], [cx - 42, 7, cz + 16]], sulfurRim[1], 1, 'mineral');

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
