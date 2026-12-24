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

  // 2. Sculpted multi-voxel-thick tapered fulgurite glass spire fused into the crater floor
  const spireTop = 68;
  for (let y = 3; y <= spireTop; y++) {
    const t = (y - 3) / (spireTop - 3);
    const swayX = Math.sin(t * Math.PI * 1.45) * 3.8;
    const swayZ = Math.cos(t * Math.PI * 1.25) * 2.6 - 2.6 * (1 - t);
    const sx = cx + swayX;
    const sz = cz + swayZ;
    // Broad fused glass root flaring at bottom, tapering cleanly to 2v+ apex
    const baseR = 5.4 * Math.pow(1 - t, 0.72) + 1.85;
    for (let ox = -Math.ceil(baseR + 2); ox <= Math.ceil(baseR + 2); ox++) {
      for (let oz = -Math.ceil(baseR + 2); oz <= Math.ceil(baseR + 2); oz++) {
        const ang = Math.atan2(oz, ox);
        const flute = Math.sin(ang * 5 + y * 0.14) * 0.7 * (1 - t * 0.5);
        const d = Math.hypot(ox, oz);
        if (d > baseR + flute) continue;
        const isVein = d >= baseR + flute - 1.1 && Math.sin(ang * 3 + y * 0.25) > 0.4;
        const c = t > 0.84
          ? PAL.arcWhite
          : isVein || t > 0.62
            ? PAL.arcGold
            : d < baseR * 0.5
              ? PAL.glassBright
              : hash3i(Math.round(sx + ox), y, Math.round(sz + oz), 13351) > 0.52
                ? PAL.glassMid
                : PAL.glassDark;
        g.set(Math.round(sx + ox), y, Math.round(sz + oz), c, isVein || t > 0.72 ? 'emissive_lamp' : 'crystal');
      }
    }
  }

  // Secondary fused branching fulgurite forks (2v+ thick, anchored solidly into main trunk)
  const forks = [
    [[cx + 1, 24, cz - 1], [cx + 8, 36, cz - 5], [cx + 11, 46, cz - 6]],
    [[cx + 2, 34, cz], [cx - 7, 45, cz + 5], [cx - 9, 54, cz + 7]],
    [[cx - 1, 44, cz + 1], [cx + 5, 54, cz + 6], [cx + 7, 61, cz + 7]],
  ];
  for (const pts of forks) {
    strand(g, pts.slice(0, 2), (x, y) => (y > 42 ? PAL.glassBright : PAL.glassMid), 2.1, 'crystal');
    strand(g, pts.slice(1, 3), (x, y) => (y > 52 ? PAL.arcGold : PAL.glassBright), 1.6, 'crystal');
  }

  // 3. Thick radiating branched glass lightning-root veins anchored across the crater floor and rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (hash2i(i, 5, 13367) - 0.5) * 0.35;
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const dist = 3 + s * 6.5;
      const wob = (hash2i(i, s + 13, 13367) - 0.5) * 4.0;
      pts.push([
        cx + Math.cos(a) * dist - Math.sin(a) * wob,
        5 + s * 3.6,
        cz + Math.sin(a) * dist + Math.cos(a) * wob,
      ]);
    }
    strand(g, pts.slice(0, 3), (x, y) => (y < 10 ? PAL.arcGold : PAL.glassBright), 2.4, 'crystal');
    strand(g, pts.slice(2, 5), (x, y) => (y > 16 ? PAL.glassDark : PAL.glassMid), 1.7, 'crystal');
  }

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
