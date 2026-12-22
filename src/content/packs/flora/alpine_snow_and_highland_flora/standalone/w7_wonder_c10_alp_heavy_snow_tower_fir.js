import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_heavy_snow_tower_fir';
export const VOXEL_SIZE = 0.05;
export const W = 96;
export const H = 148;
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
    noise2(x * 2.07 + 7.1, z * 2.07 - 3.9, seed + 17) * 0.30 +
    noise2(x * 4.13 - 2.3, z * 4.13 + 8.3, seed + 43) * 0.15
  );
}

function pickPalette(val, arr) {
  return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(val * arr.length)))];
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  id: 'alpine_tower_fir_calm_snow',
  mood: 'everyday_calm',
  ambientTintHex: 0xe6eff7,
  fogHex: 0xd0dce6,
  fogDensity: 0.0048,
  particleHint: 'light_snow_drift',
  windStrength: 0.2,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_tower_fir',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect snow-laden alpine tower fir',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.15, z: 0.85 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'shelter_under_fir',
    kind: 'rest',
    portId: 'shelter',
    label: 'Take shelter beside the weathered boulder beneath the fir boughs',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -1.45, y: 0, z: 0.95 }),
      yaw: Math.PI * 0.35,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -0.95, y: 0.35, z: 0.35 }),
      yaw: Math.PI * 0.35,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -1.75, y: 0, z: 1.15 }),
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
      socket: 'inspect_tower_fir',
      at: Object.freeze([0.0, 1.15, 0.85]),
    }),
    Object.freeze({
      id: 'shelter',
      kind: 'rest',
      socket: 'shelter_under_fir',
      at: Object.freeze([-0.95, 0.35, 0.35]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const barkPaint = paint('timber', 0x544032);
  const rockPalette = [0x4c5259, 0x5d646b, 0x3f444a, 0x6f777f];
  const snowPalette = [0xf2f7fb, 0xe3edf5, 0xd4e2ee, 0xc0d2e2];
  const needlePalette = [0x1f3d32, 0x264b3c, 0x2e5a46, 0x386952];
  const icePalette = [0xa8d8e8, 0x89c2d9, 0xcbeaf5];

  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Grounded snow-draped alpine mound (y = 0)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 36;
      const dz = (z - cz) / 36;
      const r = Math.hypot(dx, dz) + (fbm2(x * 0.06, z * 0.06, 101) - 0.5) * 0.25;
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round(3 + (1 - r) * 5 + fbm2(x * 0.08, z * 0.08, 211) * 3));
      for (let y = 0; y <= topY; y++) {
        const n3 = hash3i(x, y, z, 307);
        if (y < topY - 2) {
          g.set(x, y, z, pickPalette(n3, rockPalette), 'stone');
        } else {
          g.set(x, y, z, pickPalette(fbm2(x * 0.09, z * 0.09, 409) * 0.65 + (y === topY ? 0.35 : 0), snowPalette), 'snow');
        }
      }
    }
  }

  // 2. Weathered granite boulder nestled beside root flare
  for (let dy = 0; dy <= 16; dy++) {
    const t = dy / 16;
    const rx = 12 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.85));
    const rz = 10 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.85));
    for (let dz = -12; dz <= 12; dz++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx / rx, dz / rz) + (fbm2((29 + dx) * 0.14, (44 + dz) * 0.14, 503) - 0.5) * 0.22;
        if (d > 1.0) continue;
        const py = 2 + dy;
        g.set(29 + dx, py, 44 + dz, dy > 12 ? pickPalette(hash3i(dx, dy, dz, 521), snowPalette) : pickPalette(hash3i(dx, dy, dz, 541), rockPalette), 'snow');
      }
    }
  }

  // 3. Gently curved tapered fir trunk + root buttresses
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const rx = Math.round(cx + Math.cos(ang) * 11);
    const rz = Math.round(cz + Math.sin(ang) * 11);
    strand(g, [[rx, 4, rz], [Math.round(cx + Math.cos(ang) * 5), 11, Math.round(cz + Math.sin(ang) * 5)], [cx, 18, cz]], barkPaint, 2, 'wood');
  }
  for (let y = 5; y <= 132; y++) {
    const t = (y - 5) / 127;
    const curveX = Math.sin(t * Math.PI * 1.1) * -2.5;
    const curveZ = Math.cos(t * Math.PI * 0.8) * 1.2;
    const rad = Math.max(1.1, 4.4 * (1 - t * 0.72));
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          const px = Math.round(cx + curveX + dx);
          const pz = Math.round(cz + curveZ + dz);
          g.set(px, y, pz, barkPaint(px, y, pz), 'wood');
        }
      }
    }
  }

  // 4. Six tiered heavy snow-laden evergreen bough whorls
  const whorls = [
    { y: 28, r: 28, droop: 9, thick: 6 },
    { y: 48, r: 24, droop: 8, thick: 6 },
    { y: 68, r: 20, droop: 7, thick: 5 },
    { y: 88, r: 16, droop: 6, thick: 5 },
    { y: 106, r: 12, droop: 5, thick: 4 },
    { y: 122, r: 8, droop: 4, thick: 4 },
  ];

  for (let wi = 0; wi < whorls.length; wi++) {
    const w = whorls[wi];
    const t = (w.y - 5) / 127;
    const tx = cx + Math.sin(t * Math.PI * 1.1) * -2.5;
    const tz = cz + Math.cos(t * Math.PI * 0.8) * 1.2;
    const rMax = w.r + 2;

    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const lobe = Math.sin(ang * (7 - Math.floor(wi / 2)) + wi * 1.1) * 3.2;
        const limit = w.r + lobe;
        if (dist > limit || dist < 1.5) continue;

        const norm = dist / Math.max(1, limit);
        const boughY = Math.round(w.y - norm * norm * w.droop + (fbm2((tx + dx) * 0.14, (tz + dz) * 0.14, 600 + wi * 17) - 0.5) * 2);
        const depth = Math.max(2, Math.round(w.thick * (1 - norm * 0.35)));
        const px = Math.round(tx + dx);
        const pz = Math.round(tz + dz);

        for (let dy = -depth; dy <= 2; dy++) {
          const py = boughY + dy;
          if (py < 6 || py >= H - 2) continue;
          const n3 = hash3i(px, py, pz, 700 + wi * 13);
          if (dy >= 0) {
            // Heavy snow pillow crowning the bough
            const snowTone = dy === 2 ? 0 : dy === 1 ? 1 : 2;
            g.set(px, py, pz, snowPalette[Math.min(3, snowTone + (n3 > 0.7 ? 1 : 0))], 'snow');
          } else {
            g.set(px, py, pz, pickPalette(n3, needlePalette), 'leaf');
          }
        }

        // Occasional pale-cyan icicle tip hanging beneath outer lower whorls
        if (wi < 3 && norm > 0.82 && norm < 0.96 && hash2i(px, pz, 809 + wi * 19) > 0.88) {
          const len = 3 + Math.floor(hash2i(px, pz, 829 + wi) * 4);
          for (let il = 1; il <= len; il++) {
            const iy = boughY - depth - il;
            if (iy > 5) g.set(px, iy, pz, pickPalette(il / len, icePalette), 'ice');
          }
        }
      }
    }
  }

  // Snow-capped leader spire
  strand(g, [[cx, 126, cz], [cx, 141, cz]], snowPalette[0], 2, 'snow');
  g.box(cx - 1, 142, cz - 1, cx + 1, 144, cz + 1, snowPalette[1], 'snow');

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
