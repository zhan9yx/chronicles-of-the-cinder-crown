import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_kelp_laver_reefbed';
export const VOXEL_SIZE = 0.05;
export const W = 144;
export const H = 80;
export const D = 136;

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
    noise2(x * 2.05 + 7.1, z * 2.05 - 5.3, seed + 19) * 0.30 +
    noise2(x * 4.13 - 3.9, z * 4.13 + 8.1, seed + 47) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'kelp_laver_tidal_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.95, 0.25, -1.75]),
      max: Object.freeze([1.95, 0.85, 1.75]),
    }),
    maxDepthM: 0.60,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "reef_tidal_inflow_surge",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "kelp_laver_tidal_basin",
    position: Object.freeze([-1.75, 0.88, -0.35]),
    normal: Object.freeze([0.6026, -0.7784, 0.1758]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 0.7965,
    causticDepthAbsorption: 0.34,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.85, 0.55, -0.25]), radiusM: 0.78 }),
      Object.freeze({ position: Object.freeze([0.65, 0.52, 0.35]), radiusM: 0.64 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  id: 'kelp_laver_reefbed_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6eff0,
  fogHex: 0xc2d4d8,
  fogDensity: 0.0048,
  particleHint: 'sea_salt_motes',
  windStrength: 0.22,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_reefbed',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw seawater from the intertidal kelp reefbed pool',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.85 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.72, z: 1.95 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 3.15 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_laver_fronds',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect kelp and purple laver fronds along the basalt shelf',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 2.15, y: 0, z: 0.85 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.45, y: 0.82, z: 0.35 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.45, y: 0, z: 0.95 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'water_draw_reefbed',
      at: Object.freeze([0.0, 0.72, 1.95]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_laver_fronds',
      at: Object.freeze([1.45, 0.82, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basalt = [0x2c333b, 0x3b444d, 0x4d5661, 0x242a30];
  const sandWet = [0x7c6f5a, 0x8d7e65, 0x6b5f4c];
  const saltCrust = [0xdde3ea, 0xc3cbd4];
  const kelpPalette = [0x3d7848, 0x4f8c4f, 0x2f613b, 0x689e52];
  const laverPalette = [0x4c3654, 0x5f4263, 0x3d2c45];
  const reefCoral = [0xd9685b, 0xe88b72, 0xb85247];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded 100% DRY hollow tidal reefbed basin enclosed by rocky basalt rims (ZERO baked blue water voxels!)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 62;
      const dz = (z - cz) / 58;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 131) - 0.5) * 0.24;
      if (r > 1.0) continue;

      let topY;
      if (r < 0.62) {
        // Hollow dry reef floor
        topY = Math.round(4 + fbm2(x * 0.1, z * 0.1, 229) * 2.5);
      } else if (r < 0.84) {
        // Raised basalt rim lip retaining the tidal pool
        const rimArch = Math.sin(((r - 0.62) / 0.22) * Math.PI);
        topY = Math.round(14 + rimArch * 12 + fbm2(x * 0.08, z * 0.08, 307) * 5);
      } else {
        // Outer descending shore
        topY = Math.max(2, Math.round(14 * (1 - (r - 0.84) / 0.16) + fbm2(x * 0.08, z * 0.08, 409) * 3));
      }

      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 503);
        if (r < 0.62 && y === topY) {
          g.set(x, y, z, pickPalette(n3, sandWet), 'sand');
        } else if (y >= topY - 1 && r >= 0.62 && r < 0.82 && fbm2(x * 0.14, z * 0.14, 577) > 0.62) {
          g.set(x, y, z, pickPalette(n3, saltCrust), 'sand');
        } else {
          g.set(x, y, z, pickPalette(n3, basalt), 'basalt');
        }
      }
    }
  }

  // 2. Sculpted inner reef shelves & coral accents inside the dry tidal bed
  const boulders = [
    { x: 52, z: 54, rx: 10, ry: 12, rz: 9 },
    { x: 92, z: 76, rx: 11, ry: 14, rz: 8 },
    { x: 74, z: 46, rx: 8, ry: 9, rz: 7 },
  ];
  for (const b of boulders) {
    for (let dy = 0; dy <= b.ry; dy++) {
      const s = Math.sqrt(Math.max(0.08, 1 - (dy / b.ry) * 0.85));
      for (let dz = -b.rz; dz <= b.rz; dz++) {
        for (let dx = -b.rx; dx <= b.rx; dx++) {
          if (Math.hypot(dx / (b.rx * s), dz / (b.rz * s)) <= 1.0) {
            const n = hash3i(b.x + dx, dy, b.z + dz, 617);
            g.set(b.x + dx, 4 + dy, b.z + dz, dy > b.ry - 3 && n > 0.65 ? pickPalette(n, reefCoral) : pickPalette(n, basalt), 'basalt');
          }
        }
      }
    }
  }

  // 3. Swaying kelp stalks & dark purple laver fronds anchored inside the dry basin via strand()
  const kelpRoots = [
    [46, 66, 36], [58, 78, 42], [68, 62, 48], [82, 58, 38],
    [88, 84, 34], [62, 48, 30], [78, 72, 44], [54, 86, 28],
  ];
  for (let i = 0; i < kelpRoots.length; i++) {
    const [kx, kz, kh] = kelpRoots[i];
    const leanX = Math.round((hash2i(kx, kz, 709) - 0.3) * 14);
    const leanZ = Math.round((hash2i(kz, kx, 727) - 0.5) * 10);
    const col = hash2i(kx, kz, 739) > 0.65 ? pickPalette(hash2i(kx, kz, 751), laverPalette) : pickPalette(hash2i(kx, kz, 769), kelpPalette);
    strand(g, [
      [kx, 5, kz],
      [kx + Math.round(leanX * 0.45), 5 + Math.round(kh * 0.5), kz + Math.round(leanZ * 0.5)],
      [kx + leanX, 5 + kh, kz + leanZ],
    ], col, 1, 'sand');
  }

  // Subtle decorative shell/pebble clusters on wet basin floor
  for (let i = 0; i < 10; i++) {
    const sx = Math.round(cx + (hash2i(i, 3, 809) - 0.5) * 60);
    const sz = Math.round(cz + (hash2i(i, 11, 827) - 0.5) * 56);
    g.box(sx, 5, sz, sx + 1, 6, sz + 1, pickPalette(hash2i(sx, sz, 853), reefCoral), 'coral');
  }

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
