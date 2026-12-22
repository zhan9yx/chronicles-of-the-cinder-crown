import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_fishing_net_dryrack';
export const VOXEL_SIZE = 0.05;
export const W = 132;
export const H = 96;
export const D = 92;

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
    noise2(x * 2.05 + 5.1, z * 2.05 - 6.7, seed + 23) * 0.30 +
    noise2(x * 4.13 - 4.3, z * 4.13 + 7.9, seed + 53) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'fishing_net_dryrack_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xf2ebd9,
  fogHex: 0xd0dad8,
  fogDensity: 0.0044,
  particleHint: 'sea_salt_motes',
  windStrength: 0.24,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_dryrack_nets',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect woven hemp fishing nets and cork floats',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 1.95 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.25, z: 0.85 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.25 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'rest_float_crate',
    kind: 'rest',
    portId: 'rest',
    label: 'Rest beside the wooden cork-float crates',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.75, y: 0, z: 1.15 }),
      yaw: -Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.25, y: 0.45, z: 0.55 }),
      yaw: -Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.05, y: 0, z: 1.35 }),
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
      socket: 'inspect_dryrack_nets',
      at: Object.freeze([0.0, 1.25, 0.85]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'rest_float_crate',
      at: Object.freeze([1.25, 0.45, 0.55]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const sandDry = [0xbfb093, 0xc9b896, 0xb2a182];
  const sandWet = [0x7d6f58, 0x8f7e63, 0x6f624d];
  const timber = paint('timber', 0x6b4b32);
  const timberLight = paint('timber', 0x8a6443);
  const netHemp = [0x9e8c68, 0x877654, 0xb3a27d];
  const netTeal = [0x4c7c78, 0x3b6663, 0x619490];
  const corkFloat = [0xc97b42, 0xd99457, 0xb06330];
  const marshGrass = [0x487544, 0x527d46, 0x3d6338];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded saltmarsh shingle & sand apron (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 56;
      const dz = (z - cz) / 38;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.055, z * 0.055, 113) - 0.5) * 0.24;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(3 + fbm2(x * 0.08, z * 0.08, 227) * 2));
      for (let y = 0; y <= topY; y++) {
        const n = hash3i(x, y, z, 313);
        const col = y === topY
          ? (r > 0.72 && fbm2(x * 0.12, z * 0.12, 401) > 0.48 ? pickPalette(n, marshGrass) : pickPalette(n, sandDry))
          : pickPalette(n, sandWet);
        g.set(x, y, z, col, 'wood');
      }
    }
  }

  // 2. Twin sturdy A-frame timber net-drying racks
  const aFrames = [26, 66, 106];
  for (const ax of aFrames) {
    strand(g, [[ax, 3, cz - 18], [ax, 74, cz]], timber, 2, 'wood');
    strand(g, [[ax, 3, cz + 18], [ax, 74, cz]], timber, 2, 'wood');
    // Horizontal cross-brace
    strand(g, [[ax, 28, cz - 12], [ax, 28, cz + 12]], timberLight, 1, 'wood');
  }
  // Upper ridge pole + mid drying bars
  strand(g, [[20, 74, cz], [112, 74, cz]], timberLight, 2, 'wood');
  strand(g, [[22, 54, cz - 8], [110, 54, cz - 8]], timber, 1, 'wood');
  strand(g, [[22, 54, cz + 8], [110, 54, cz + 8]], timber, 1, 'wood');

  // 3. Draped woven fishing nets in organic catenary folds (zero modulo!)
  const spans = [
    { x0: 28, x1: 64, pal: netHemp },
    { x0: 68, x1: 104, pal: netTeal },
  ];
  for (const sp of spans) {
    for (let x = sp.x0; x <= sp.x1; x += 2) {
      const t = (x - sp.x0) / (sp.x1 - sp.x0);
      const sag = Math.sin(t * Math.PI) * 18;
      const sway = (fbm2(x * 0.14, cz * 0.14, 509) - 0.5) * 4;
      const botY = Math.round(20 + (1 - Math.sin(t * Math.PI)) * 12);
      const col = pickPalette(hash2i(x, cz, 521), sp.pal);

      // Drape front and back mesh curtains down from ridge pole
      for (const side of [-1, 1]) {
        const midZ = cz + side * (7 + sway * 0.4);
        const hemZ = cz + side * (12 + sway);
        strand(g, [[x, 74 - sag * 0.15, cz], [x, 48 - sag * 0.35, midZ], [x, botY, hemZ]], col, 0, 'wood');
        // Occasional cork float bobbles tied to bottom hem
        if (hash2i(x, side, 613) > 0.65) {
          g.ellipsoid(x, botY, hemZ, 1.4, 1.0, 1.4, pickPalette(hash2i(x, botY, 631), corkFloat), 'wood');
        }
      }
      // Horizontal weft cords linking the vertical net strands
      if (x <= sp.x1 - 2) {
        for (const wy of [64, 50, 36]) {
          if (wy > botY + 4) {
            g.set(x + 1, wy - Math.round(sag * 0.2), cz - 7, col, 'wood');
            g.set(x + 1, wy - Math.round(sag * 0.2), cz + 7, col, 'wood');
          }
        }
      }
    }
  }

  // 4. Stacked wooden fish/cork-float crate at foreground east
  g.box(84, 4, 58, 100, 16, 70, timberLight(92, 10, 64), 'wood');
  g.clearBox(86, 8, 60, 98, 18, 68);
  g.box(87, 7, 61, 97, 11, 67, corkFloat[0], 'wood');
  g.box(89, 12, 62, 93, 13, 66, corkFloat[1], 'wood');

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
