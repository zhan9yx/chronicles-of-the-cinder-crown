import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_coastal_beacon_stump';
export const VOXEL_SIZE = 0.05;
export const W = 120;
export const H = 128;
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
    noise2(x * 2.07 + 4.3, z * 2.07 - 5.9, seed + 23) * 0.30 +
    noise2(x * 4.19 - 3.1, z * 4.19 + 8.7, seed + 59) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'coastal_beacon_stump_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xebe8dc,
  fogHex: 0xc8d6da,
  fogDensity: 0.0048,
  particleHint: 'sea_salt_motes',
  windStrength: 0.3,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_beacon_brazier',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect bronze beacon cradle atop the ruined tower stump',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.45, z: 1.05 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'light_beacon_ember',
    kind: 'light',
    portId: 'beacon',
    label: 'Kindle the coastal beacon brazier',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.65, y: 0, z: 1.55 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.05, y: 1.25, z: 0.95 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.95, y: 0, z: 1.85 }),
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
      socket: 'inspect_beacon_brazier',
      at: Object.freeze([0.0, 1.45, 1.05]),
    }),
    Object.freeze({
      id: 'beacon',
      kind: 'light',
      socket: 'light_beacon_ember',
      at: Object.freeze([1.05, 1.25, 0.95]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const seaCliff = [0x4c5258, 0x5f656b, 0x3b4046, 0x72787e];
  const sandPalette = [0xb9aa8c, 0xc7ba9e, 0xa8997b];
  const ashlar = paint('ashlar', 0x858077);
  const ashlarPale = paint('ashlar', 0xa6a095);
  const bronzeVerdigris = paint('metal', 0x4f7d73);
  const ironRust = paint('metal', 0x523f35);
  const mossPalette = [0x517837, 0x628b42, 0x42632c];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded coastal headland rock plinth (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 48;
      const dz = (z - cz) / 48;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 107) - 0.5) * 0.28;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(4 + (1 - r) * 14 + fbm2(x * 0.07, z * 0.07, 211) * 4));
      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 313);
        if (y === topY && r > 0.68) {
          g.set(x, y, z, pickPalette(n3, sandPalette), 'sand');
        } else if (y === topY && fbm2(x * 0.1, z * 0.1, 419) > 0.55) {
          g.set(x, y, z, pickPalette(n3, mossPalette), 'moss');
        } else {
          g.set(x, y, z, pickPalette(n3, seaCliff), 'stone');
        }
      }
    }
  }

  // 2. Truncated circular stone beacon tower stump (hollow doorway & jagged rim)
  for (let y = 10; y <= 82; y++) {
    const t = (y - 10) / 72;
    const rOut = 28 - t * 6.5;
    const rIn = rOut - 6.5;
    for (let dz = -30; dz <= 30; dz++) {
      for (let dx = -30; dx <= 30; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut || d < rIn) continue;
        // Jagged collapsed upper roofline
        const rimDrop = y > 62 ? Math.sin(Math.atan2(dz, dx) * 3 + 0.8) * 12 + (fbm2((cx + dx) * 0.1, (cz + dz) * 0.1, 509) - 0.5) * 8 : 0;
        if (y > 72 + rimDrop) continue;
        // South arched doorway opening
        if (dz > 12 && Math.abs(dx) <= 6 && y >= 16 && y <= 38) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        const col = fbm2(px * 0.08, y * 0.08, 601) > 0.58 ? ashlarPale(px, y, pz) : ashlar(px, y, pz);
        g.set(px, y, pz, col, 'stone');
      }
    }
  }

  // Interior stone floor & broken stair steps inside tower
  for (let dz = -20; dz <= 20; dz++) {
    for (let dx = -20; dx <= 20; dx++) {
      if (Math.hypot(dx, dz) <= 20) {
        g.box(cx + dx, 10, cz + dz, cx + dx, 16, cz + dz, ashlar(cx + dx, 14, cz + dz), 'stone');
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const ang = -0.6 + i * 0.25;
    const sx = Math.round(cx + Math.cos(ang) * 14);
    const sz = Math.round(cz + Math.sin(ang) * 14);
    g.box(sx - 3, 16 + i * 4, sz - 3, sx + 3, 19 + i * 4, sz + 3, ashlarPale(sx, 17 + i * 4, sz), 'stone');
  }

  // 3. Weathered verdigris bronze beacon brazier cradle on top pedestal
  g.box(cx - 10, 56, cz - 10, cx + 10, 62, cz + 10, ashlarPale(cx, 59, cz), 'stone');
  // Four curved iron/bronze tripod-like ribs supporting the fire pan
  for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    strand(g, [[cx + dx, 62, cz + dz], [cx + dx * 0.7, 78, cz + dz * 0.7], [cx + dx * 1.1, 88, cz + dz * 1.1]], ironRust, 1, 'metal');
  }
  // Flared verdigris bronze bowl
  for (let y = 84; y <= 92; y++) {
    const rad = 7 + (y - 84) * 1.2;
    for (let dz = -16; dz <= 16; dz++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= rad && (y === 84 || d >= rad - 2.2)) {
          g.set(cx + dx, y, cz + dz, bronzeVerdigris(cx + dx, y, cz + dz), 'metal');
        }
      }
    }
  }
  // Quiet dormant amber ember core inside the bronze bowl
  g.box(cx - 4, 86, cz - 4, cx + 4, 88, cz + 4, 0x3b3532, 'stone');
  g.box(cx - 2, 89, cz - 2, cx + 2, 90, cz + 2, 0xf59e0b, 'emissive_glass');

  // Sea-moss tendrils on windward stone wall
  strand(g, [[cx - 22, 58, cz + 8], [cx - 23, 38, cz + 9], [cx - 24, 22, cz + 9]], mossPalette[1], 1, 'moss');
  strand(g, [[cx + 18, 62, cz - 14], [cx + 19, 44, cz - 15]], mossPalette[0], 1, 'moss');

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
