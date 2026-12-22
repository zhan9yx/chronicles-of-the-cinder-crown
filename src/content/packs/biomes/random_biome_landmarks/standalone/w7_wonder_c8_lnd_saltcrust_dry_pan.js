import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_saltcrust_dry_pan';
export const VOXEL_SIZE = 0.05;
const W = 128;
const H = 64;
const D = 128;

const PAL = Object.freeze({
  clayDark: 0x6b4e38,
  clayMid: 0x8f6b4b,
  ochre: 0xb88f63,
  alkali: 0xcfc4ad,
  saltMid: 0xe3dfd5,
  saltBright: 0xf7f5f0,
  crustEdge: 0xd1c7b4,
  driftDark: 0x5c4b3b,
  driftPale: 0x99846c,
});

function hash3i(x, y, z, seed = 11503) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 11503) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 11503) {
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

function fbm2(x, z, baseScale, seed = 11503) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 41) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 83) * 0.16
  );
}

function voronoiRidge(x, z, cellSize, seed = 11551) {
  const gx = Math.floor(x / cellSize);
  const gz = Math.floor(z / cellSize);
  let d1 = 999;
  let d2 = 999;
  for (let ox = -1; ox <= 1; ox++) {
    for (let oz = -1; oz <= 1; oz++) {
      const px = (gx + ox + hash2i(gx + ox, gz + oz, seed)) * cellSize;
      const pz = (gz + oz + hash2i(gx + ox, gz + oz, seed + 19)) * cellSize;
      const d = Math.hypot(x - px, z - pz);
      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  return d2 - d1;
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'alkali_salt_pan',
  ambientTint: 0xf2ece0,
  fogColor: 0xdfd5c1,
  fogDensity: 0.011,
  emissiveAccent: 0xf7f5f0,
  heatMirage: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_pan',
    label: 'Inspect Salt Crust',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'harvest_salt',
    label: 'Harvest Salt Crystal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.55, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.0, z: 1.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_pan',
      at: Object.freeze([0.0, 0.5, 0.95]),
    }),
    Object.freeze({
      id: 'salt',
      kind: 'resource',
      socket: 'harvest_salt',
      at: Object.freeze([1.1, 0.6, 0.65]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Flat alkali salt pan framed by polygonal Voronoi salt ridges and low ochre rims
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const r = Math.hypot(x - cx, z - cz);
      const n = fbm2(x, z, 18, 11579);
      if (r > 56 + (n - 0.5) * 8) continue;

      const edgeDiff = voronoiRidge(x, z, 18, 11593);
      const onRidge = edgeDiff < 2.2 && r < 40;
      const rim = Math.max(0, (r - 36) / 20);
      const topY = Math.round(5 + rim * 12 + (onRidge ? 2.6 : 0) + n * 2.5);

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        let c = PAL.clayDark;
        if (d === 0 && onRidge) c = PAL.saltBright;
        else if (d === 0 && r < 38) c = n > 0.58 ? PAL.saltMid : PAL.alkali;
        else if (d === 0) c = n > 0.5 ? PAL.ochre : PAL.crustEdge;
        else if (d < 3) c = PAL.clayMid;
        g.set(x, y, z, c, 'sand');
      }
    }
  }

  // 2. Bleached sun-dried driftwood rib arcs emerging from the pan
  const ribs = [
    [[cx - 18, 6, cz + 8], [cx - 8, 22, cz + 2], [cx + 4, 28, cz - 8]],
    [[cx + 12, 6, cz + 14], [cx + 22, 18, cz + 4], [cx + 26, 26, cz - 6]],
  ];
  for (const pts of ribs) {
    strand(g, pts, {
      radiusStart: 2.2,
      radiusEnd: 0.7,
      colorFn: (t) => (t > 0.55 ? PAL.driftPale : PAL.driftDark),
    }, 0, 'sand');
  }

  // 3. Crystalline salt pressure mounds scattered along the rim
  const mounds = [
    { x: cx + 22, z: cz + 12, h: 11, r: 6 },
    { x: cx - 24, z: cz - 14, h: 9, r: 5 },
    { x: cx + 4, z: cz - 26, h: 13, r: 7 },
  ];
  for (const m of mounds) {
    for (let ox = -m.r; ox <= m.r; ox++) {
      for (let oz = -m.r; oz <= m.r; oz++) {
        const d = Math.hypot(ox, oz);
        if (d > m.r) continue;
        const py = Math.round(7 + (1.0 - d / m.r) * m.h);
        for (let y = 5; y <= py; y++) {
          g.set(m.x + ox, y, m.z + oz, y === py ? PAL.saltBright : PAL.saltMid, 'sand');
        }
      }
    }
  }

  paint(g, 'plaster', { seed: 11617, strength: 0.1 });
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
