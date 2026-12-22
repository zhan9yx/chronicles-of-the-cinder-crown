import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_travertine_tiered_spring_seep';
export const VOXEL_SIZE = 0.05;
export const W = 144;
export const H = 104;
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
    noise2(x * 2.07 + 7.3, z * 2.07 - 4.1, seed + 23) * 0.30 +
    noise2(x * 4.19 - 2.9, z * 4.19 + 6.7, seed + 59) * 0.15
  );
}

function pickPalette(val, arr) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)));
  return arr[idx];
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'travertine_upper_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.10, 1.50, -1.65]),
      max: Object.freeze([1.10, 2.05, -0.35]),
    }),
    maxDepthM: 0.55,
  }),
  Object.freeze({
    id: 'travertine_middle_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.45, 0.85, -0.55]),
      max: Object.freeze([1.45, 1.40, 0.85]),
    }),
    maxDepthM: 0.55,
  }),
  Object.freeze({
    id: 'travertine_lower_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.75, 0.25, 0.55]),
      max: Object.freeze([1.75, 0.78, 2.10]),
    }),
    maxDepthM: 0.53,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "travertine_cliff_spring_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "travertine_upper_basin",
    position: Object.freeze([0, 2.65, -1.55]),
    normal: Object.freeze([0, -0.9037, 0.4281]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.0512,
    causticDepthAbsorption: 0.3533,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 1.85, -1.05]), radiusM: 0.6 }),
      Object.freeze({ position: Object.freeze([0.15, 1.22, 0.15]), radiusM: 0.72 }),
      Object.freeze({ position: Object.freeze([-0.1, 0.62, 1.35]), radiusM: 0.85 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  id: 'travertine_seep_calm_mist',
  mood: 'everyday_calm',
  ambientTintHex: 0xeee9da,
  fogHex: 0xcbd5cf,
  fogDensity: 0.0055,
  particleHint: 'soft_mist_motes',
  windStrength: 0.18,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_lower_pool',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw mineral water from lower travertine pool',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 3.10 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0.78, z: 2.22 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 3.35 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_calcified_rim',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect calcified travertine rim deposits',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 2.35, y: 0, z: 1.05 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 1.65, y: 1.35, z: 0.35 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 2.65, y: 0, z: 1.15 }),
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
      socket: 'water_draw_lower_pool',
      at: Object.freeze([0.0, 0.78, 2.22]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_calcified_rim',
      at: Object.freeze([1.65, 1.35, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const travCream = [0xd4c8ae, 0xc9bc9f, 0xddd3bc, 0xbfb092];
  const travWarm = [0xb9a27e, 0xa8916f, 0xc5b08f, 0x9b8464];
  const dampBasin = [0x6d675c, 0x7b7468, 0x5f5a50];
  const cliffPalette = [0x706a60, 0x615b52, 0x80796d, 0x565149];
  const mossPalette = [0x4a772e, 0x5b8b36, 0x6a9c40, 0x3e6625];
  const turfPaint = paint('ashlar', 0x6a655c);

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded karst shelf base
  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = (x - cx) / (W * 0.45);
      const dz = (z - cz) / (D * 0.45);
      const r = Math.hypot(dx, dz);
      const warp = (fbm2(x * 0.05, z * 0.05, 131) - 0.5) * 0.28;
      if (r + warp > 1.0) continue;

      const baseH = Math.max(2, Math.round(3 + fbm2(x * 0.06, z * 0.06, 229) * 3));
      for (let y = 0; y <= baseH; y++) {
        const n = hash3i(x, y, z, 313);
        if (y === baseH) {
          g.set(x, y, z, n > 0.35 ? pickPalette(fbm2(x * 0.08, z * 0.08, 419), mossPalette) : pickPalette(n, cliffPalette), 'moss');
        } else {
          g.set(x, y, z, pickPalette(n, cliffPalette), 'stone');
        }
      }
    }
  }

  // 2. Stratified limestone cliff overhang at rear (z = 8..44)
  for (let z = 8; z <= 46; z++) {
    for (let x = 18; x <= W - 18; x++) {
      const nx = (x - cx) / 54;
      const profile = Math.max(0, 1 - nx * nx);
      if (profile <= 0.04) continue;
      const frontLimit = 34 + Math.round(profile * 10 + (fbm2(x * 0.07, z * 0.07, 509) - 0.5) * 8);
      if (z > frontLimit) continue;

      const cliffTop = Math.round(28 + profile * 54 + fbm2(x * 0.05, z * 0.05, 601) * 16);
      const maxH = Math.min(H - 6, cliffTop);
      for (let y = 2; y <= maxH; y++) {
        const strata = fbm2(x * 0.04, y * 0.11, 701);
        const n3 = hash3i(x, y, z, 727);
        if (y >= maxH - 2) {
          g.set(x, y, z, n3 > 0.25 ? pickPalette(strata, mossPalette) : turfPaint(x, y, z), 'moss');
        } else if (strata > 0.62) {
          g.set(x, y, z, pickPalette(n3, travWarm), 'moss');
        } else {
          g.set(x, y, z, pickPalette(strata, cliffPalette), 'stone');
        }
      }
    }
  }

  // Carve subtle seep niche in rear cliff face
  g.clearBox(64, 52, 34, 80, 68, 48);

  // Helper to sculpt a 100% DRY hollow travertine terraced basin with calcified rim lip
  function buildDryBasin(bx, bz, rx, rz, floorY, rimY, seed) {
    const pad = 6;
    for (let z = Math.floor(bz - rz - pad); z <= Math.ceil(bz + rz + pad); z++) {
      for (let x = Math.floor(bx - rx - pad); x <= Math.ceil(bx + rx + pad); x++) {
        if (x < 4 || x >= W - 4 || z < 4 || z >= D - 4) continue;
        const dx = (x - bx) / rx;
        const dz = (z - bz) / rz;
        const warp = (fbm2(x * 0.09, z * 0.09, seed) - 0.5) * 0.22;
        const d = Math.hypot(dx, dz) + warp;

        if (d > 1.24) continue;
        // Solid fluted calcified pedestal down to y = 0
        const rib = fbm2(x * 0.14, z * 0.14, seed + 31);
        const wallH = d <= 0.86 ? floorY : Math.round(rimY + (rib - 0.5) * 2);

        for (let y = 0; y <= wallH; y++) {
          const n3 = hash3i(x, y, z, seed + 53);
          const strataBand = fbm2(x * 0.05, y * 0.15, seed + 71);
          if (y === wallH && d <= 0.86) {
            // Damp darkened basin floor (zero blue water voxels!)
            g.set(x, y, z, pickPalette(n3, dampBasin), 'moss');
          } else if (d > 0.86 && y >= wallH - 2) {
            // Pale calcified rim lip
            g.set(x, y, z, pickPalette(strataBand, travCream), 'metal');
          } else {
            g.set(x, y, z, strataBand > 0.5 ? pickPalette(n3, travCream) : pickPalette(n3, travWarm), 'metal');
          }
        }
        // Explicitly clear basin cavity above floorY so every tier is hollow & dry
        if (d <= 0.86) {
          for (let y = floorY + 1; y <= rimY + 4; y++) {
            if (y < H) g.clearBox(x, y, z, x, y, z);
          }
        }
      }
    }
  }

  // Three descending dry hollow travertine pools
  buildDryBasin(72, 48, 22, 13, 30, 41, 809);
  buildDryBasin(72, 71, 29, 14, 17, 28, 907);
  buildDryBasin(72, 95, 35, 16, 5, 16, 997);

  // Moss & fern strands draping down the cliff overhang and rim edges
  const mossAnchors = [
    [52, 64, 41], [61, 68, 42], [72, 71, 43], [83, 66, 42], [93, 61, 40],
    [48, 39, 54], [96, 38, 55], [44, 26, 78], [100, 26, 76],
  ];
  for (let i = 0; i < mossAnchors.length; i++) {
    const [mx, my, mz] = mossAnchors[i];
    const drop = 10 + Math.floor(hash2i(mx, mz, 1103) * 14);
    const col = pickPalette(hash2i(mx, mz, 1117), mossPalette);
    strand(g, [[mx, my, mz], [mx + (i > 4 ? -1 : 1), my - drop * 0.5, mz + 1], [mx, Math.max(4, my - drop), mz + 2]], col, 1, 'moss');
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
