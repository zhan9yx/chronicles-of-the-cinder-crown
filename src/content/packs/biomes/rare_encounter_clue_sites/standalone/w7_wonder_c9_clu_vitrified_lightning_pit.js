import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_vitrified_lightning_pit';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;

const PAL = Object.freeze({
  sandDark: 0x5c4630,
  sandMid: 0x876747,
  sandLite: 0xb89268,
  scorchDark: 0x1e1a18,
  scorchMid: 0x362e29,
  glassDark: 0x1f2b29,
  glassMid: 0x36524b,
  glassBright: 0x5e8f81,
  arcGold: 0xf2c84b,
  arcWhite: 0xfff5c4,
});

function hash3i(x, y, z, seed = 13309) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 13309) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 13309) {
  const sx = x / scale;
  const sz = z / scale;
  const ix = Math.floor(sx);
  const iz = Math.floor(sz);
  const fx = sx - ix;
  const fz = sz - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, baseScale, seed = 13309) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 43) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'rare_clue_site_scorched',
  ambientTint: 0xc2b599,
  fogColor: 0x3b3329,
  fogDensity: 0.015,
  emissiveAccent: 0xf2c84b,
  staticCrackle: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_crater',
    label: 'Inspect Fulgurite Pit',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.75, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'harvest_fulgurite',
    label: 'Gather Vitrified Glass',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 1.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0.8, z: 0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.0, z: 1.75 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_crater',
      at: Object.freeze([0.0, 0.8, 1.15]),
    }),
    Object.freeze({
      id: 'glass',
      kind: 'resource',
      socket: 'harvest_fulgurite',
      at: Object.freeze([0.8, 0.85, 0.55]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Scorched sand crater pit vitrified into glossy dark-green fulgurite inside the rim
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 15, 13327);
      if (r > 52 + (n - 0.5) * 8) continue;

      const rim = Math.exp(-Math.pow(r - 30, 2) / 95) * 14;
      let topY = Math.round(9 + rim + n * 5);
      if (r < 28) {
        topY = Math.round(3 + Math.pow(r / 28, 1.35) * (topY - 3));
      }
      topY = Math.max(2, topY);

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.sandDark;
        if (r < 18 && d === 0) c = n > 0.62 ? PAL.glassBright : n > 0.36 ? PAL.glassMid : PAL.glassDark;
        else if (r < 29 && d === 0) c = n > 0.52 ? PAL.scorchMid : PAL.scorchDark;
        else if (d === 0) c = n > 0.58 ? PAL.sandLite : PAL.sandMid;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Branching central fulgurite glass spire fused by the lightning strike
  strand(
    g,
    [
      [cx, 4, cz],
      [cx + 3, 28, cz - 2],
      [cx - 2, 54, cz + 3],
      [cx + 1, 76, cz - 1],
    ],
    {
      radiusStart: 4.8,
      radiusEnd: 1.0,
      colorFn: (t) => (t > 0.8 ? PAL.arcWhite : t > 0.55 ? PAL.arcGold : t > 0.25 ? PAL.glassBright : PAL.glassDark),
    }
  , 0, 'metal');

  // 3. Radiating branched glass lightning-root veins across the crater walls
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (hash2i(i, 5, 13367) - 0.5) * 0.4;
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const dist = 4 + s * 6.5;
      const wob = (hash2i(i, s + 13, 13367) - 0.5) * 4.5;
      pts.push([
        cx + Math.cos(a) * dist - Math.sin(a) * wob,
        6 + s * 3.8,
        cz + Math.sin(a) * dist + Math.cos(a) * wob,
      ]);
    }
    strand(g, pts, {
      radiusStart: 2.1,
      radiusEnd: 0.7,
      colorFn: (t) => (t < 0.35 ? PAL.arcGold : t < 0.7 ? PAL.glassBright : PAL.glassDark),
    }, 0, 'metal');
  }

  paint(g, 'glaze', { seed: 13399, strength: 0.14 });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
