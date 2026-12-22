import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_strike_eagle_cliffeyrie';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 136;
const D = 120;

const PAL = Object.freeze({
  cragDark: 0x36322d,
  cragMid: 0x4a453e,
  cragWarm: 0x5e584f,
  cragLight: 0x756d62,
  branchDark: 0x544332,
  branchMid: 0x6b533b,
  branchWarm: 0x87694b,
  branchLite: 0xa3805c,
  bone: 0xd9d2c5,
  plumeDark: 0x667280,
  plumeLight: 0x8c9bad,
  oreGold: 0xf2b63d,
});

function hash3i(x, y, z, seed = 3109) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 3109) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 3109) {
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

function fbm2(x, z, baseScale, seed = 3109) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 53) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 101) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'steppe_canyon',
  ambientTint: 0xd9cfc0,
  fogColor: 0xa69d91,
  fogDensity: 0.012,
  emissiveAccent: 0xf2b63d,
  windGusts: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_eyrie',
    label: 'Inspect Eagle Eyrie',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.4, z: 1.65 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.95 }) }),
  }),
  Object.freeze({
    id: 'gather_ore',
    label: 'Search Nest Glitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.0, z: 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 1.85, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.75, y: 0.0, z: 1.2 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_eyrie',
      at: Object.freeze([0.0, 1.5, 1.5]),
    }),
    Object.freeze({
      id: 'ore',
      kind: 'resource',
      socket: 'gather_ore',
      at: Object.freeze([-1.3, 2.0, 0.7]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Stepped canyon crag spire supporting the eyrie
  for (let y = 0; y <= 62; y++) {
    const f = y / 62;
    const baseRad = f < 0.25 ? 46 - f * 48 : f < 0.78 ? 34 - (f - 0.25) * 18 : 24 + (f - 0.78) * 32;
    for (let x = 4; x < W - 4; x++) {
      for (let z = 4; z < D - 4; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const strata = Math.sin(y * 0.28) * 2.5 + (fbm2(x, z, 16, 6111) - 0.5) * 10.0;
        if (r > baseRad + strata) continue;
        const ledge = (y === 0 || y === 62 || r > baseRad + strata - 2.5);
        const c = ledge
          ? hash3i(x, y, z, 6221) > 0.5
            ? PAL.cragLight
            : PAL.cragWarm
          : hash3i(x, y, z, 6221) > 0.55
            ? PAL.cragMid
            : PAL.cragDark;
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // 2. Woven driftwood & deadwood bowl eyrie perched atop the crag
  const nestBaseY = 60;
  for (let i = 0; i < 38; i++) {
    const a = (i / 38) * Math.PI * 2 + (hash2i(i, 3, 7103) - 0.5) * 0.2;
    const span = 18 + hash2i(i, 7, 7103) * 10;
    const dy = (hash2i(i, 11, 7103) - 0.5) * 5;
    const pts = [];
    for (let s = 0; s <= 4; s++) {
      const t = s / 4;
      const ang = a + (t - 0.5) * 1.15;
      const rad = 20 + Math.sin(t * Math.PI) * 7 + (hash2i(i, s + 19, 7103) - 0.5) * 4;
      pts.push([
        cx + Math.cos(ang) * Math.min(rad, span + 6),
        nestBaseY + 4 + t * 14 + dy * 0.4,
        cz + Math.sin(ang) * Math.min(rad, span + 6),
      ]);
    }
    strand(g, pts, {
      radiusStart: 2.1,
      radiusEnd: 1.0,
      colorFn: (t) => (t > 0.72 ? PAL.branchLite : t > 0.38 ? PAL.branchWarm : PAL.branchMid),
    }, 0, 'wood');
  }

  // Solid compacted floor of the nest bowl
  for (let x = cx - 22; x <= cx + 22; x++) {
    for (let z = cz - 22; z <= cz + 22; z++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 22) continue;
      const n = fbm2(x, z, 8, 7307);
      const topY = Math.round(nestBaseY + 5 + Math.pow(r / 22, 1.8) * 10 + n * 2.5);
      for (let y = nestBaseY; y <= topY; y++) {
        g.set(Math.round(x), y, Math.round(z), n > 0.6 ? PAL.branchWarm : PAL.branchDark, 'wood');
      }
    }
  }

  // 3. Arched ivory rib bones bracing the eyrie rim
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.25;
    const pts = [];
    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      const rad = 21 + Math.sin(t * Math.PI) * 5;
      pts.push([
        cx + Math.cos(a) * rad,
        nestBaseY + 6 + t * 22,
        cz + Math.sin(a) * rad,
      ]);
    }
    strand(g, pts, {
      radiusStart: 1.7,
      radiusEnd: 0.7,
      colorFn: () => PAL.bone,
    }, 0, 'bone');
  }

  // 4. Metallic ironplume feathers bristling outward from the rim
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (hash2i(i, 5, 8111) - 0.5) * 0.25;
    const startR = 21 + hash2i(i, 9, 8111) * 4;
    const len = 13 + hash2i(i, 13, 8111) * 10;
    const pts = [
      [cx + Math.cos(a) * startR, nestBaseY + 14, cz + Math.sin(a) * startR],
      [cx + Math.cos(a) * (startR + len * 0.6), nestBaseY + 24 + hash2i(i, 17, 8111) * 8, cz + Math.sin(a) * (startR + len * 0.6)],
      [cx + Math.cos(a) * (startR + len), nestBaseY + 32 + hash2i(i, 21, 8111) * 10, cz + Math.sin(a) * (startR + len)],
    ];
    strand(g, pts, {
      radiusStart: 1.5,
      radiusEnd: 0.45,
      colorFn: (t) => (t > 0.5 ? PAL.plumeLight : PAL.plumeDark),
    }, 0, 'stone');
  }

  // 5. Glinting amber/gold ore nuggets tucked inside the eyrie floor
  const nuggets = [
    { x: cx - 5, z: cz + 4, r: 3 },
    { x: cx + 6, z: cz - 3, r: 2.5 },
    { x: cx + 2, z: cz + 7, r: 2 },
    { x: cx - 8, z: cz - 6, r: 2.5 },
  ];
  for (const ng of nuggets) {
    for (let ox = -3; ox <= 3; ox++) {
      for (let oy = 0; oy <= 3; oy++) {
        for (let oz = -3; oz <= 3; oz++) {
          if (Math.hypot(ox, oy - 1, oz) <= ng.r) {
            g.set(Math.round(ng.x + ox), nestBaseY + 7 + oy, Math.round(ng.z + oz), oy > 1 ? PAL.oreGold : PAL.cragLight, 'mineral');
          }
        }
      }
    }
  }

  paint(g, 'timber', { seed: 6203, strength: 0.12 });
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
