import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_sickle_scorpion_funnelpit';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;

const PAL = Object.freeze({
  sandDeep: 0x5e472f,
  sandMid: 0x785b3c,
  sandWarm: 0x94704a,
  sandDry: 0xab8357,
  sandLite: 0xc49766,
  sandCrest: 0xd9ab77,
  sandSun: 0xebc08d,
  pitShadow: 0x4a3724,
  redrockDark: 0x855231,
  redrockLite: 0xa3663d,
  chitin: 0x6e5337,
  venomGlow: 0x9ef24b,
});

function hash3i(x, y, z, seed = 2111) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 2111) {
  return hash3i(x, 0, z, seed);
}

function smoothNoise2(x, z, scale, seed = 2111) {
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

function fbm2(x, z, baseScale, seed = 2111) {
  return (
    smoothNoise2(x, z, baseScale, seed) * 0.56 +
    smoothNoise2(x, z, baseScale * 0.5, seed + 47) * 0.28 +
    smoothNoise2(x, z, baseScale * 0.25, seed + 89) * 0.16
  );
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'dune_redrock',
  ambientTint: 0xebd0a8,
  fogColor: 0xc9a06b,
  fogDensity: 0.015,
  emissiveAccent: 0x9ef24b,
  dustMotes: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_funnel',
    label: 'Inspect Scorpion Funnel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.9, z: 1.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.1 }) }),
  }),
  Object.freeze({
    id: 'shelter_lee',
    label: 'Observe from Dune Ridge',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 0.0, z: -0.95 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 1.15, z: -0.55 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.85, y: 0.0, z: -0.95 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_funnel',
      at: Object.freeze([0.0, 0.95, 1.65]),
    }),
    Object.freeze({
      id: 'rest',
      kind: 'rest',
      socket: 'shelter_lee',
      at: Object.freeze([1.85, 1.2, -0.55]),
    }),
  ]),
});

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Dune mound sculpted into a steep concentric funnel depression
  for (let x = 2; x < W - 2; x++) {
    for (let z = 2; z < D - 2; z++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const n = fbm2(x, z, 20, 4101);
      const fine = fbm2(x, z, 8, 4211);

      const outerFade = 1.0 - Math.max(0, (r - 40) / 18);
      if (outerFade <= 0.04 && n < 0.48) continue;

      const duneBase = Math.max(0, (1.0 - r / 58.0) * 24.0 + n * 7.5);
      const rimCrest = Math.exp(-Math.pow(r - 32.0, 2) / 90.0) * 14.0;
      const ripple = Math.sin(r * 0.85 + n * 4.0) * 1.1;

      let topY = duneBase + rimCrest + ripple;
      // Carve deep quicksand funnel
      if (r < 31.0) {
        const t = r / 31.0;
        topY = 4.0 + Math.pow(t, 1.35) * (topY - 4.0);
      }

      const hTop = Math.min(H - 18, Math.max(1, Math.round(topY)));
      for (let y = 0; y <= hTop; y++) {
        const d = hTop - y;
        let col = PAL.sandMid;
        if (r < 7.0 && d === 0) {
          col = PAL.pitShadow;
        } else if (r < 17.0 && d === 0) {
          col = fine > 0.6 ? PAL.sandMid : fine > 0.3 ? PAL.sandDeep : PAL.pitShadow;
        } else if (d === 0) {
          col = fine > 0.72 ? PAL.sandSun : fine > 0.48 ? PAL.sandCrest : fine > 0.25 ? PAL.sandLite : PAL.sandDry;
        } else if (d < 4) {
          col = fine > 0.5 ? PAL.sandWarm : PAL.sandMid;
        } else {
          col = hash3i(x, y, z, 4399) > 0.6 ? PAL.redrockDark : PAL.sandDeep;
        }
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Protruding wind-carved redrock ribs along the outer rim
  const ribs = [
    { a: -2.4, r: 35, h: 32, lean: 5 },
    { a: -1.3, r: 37, h: 42, lean: 7 },
    { a: -0.25, r: 34, h: 28, lean: 4 },
    { a: 2.35, r: 35, h: 36, lean: 6 },
  ];
  for (const rb of ribs) {
    const bx = cx + Math.cos(rb.a) * rb.r;
    const bz = cz + Math.sin(rb.a) * rb.r;
    for (let t = 0; t <= rb.h; t++) {
      const f = t / rb.h;
      const px = bx - Math.cos(rb.a) * f * rb.lean;
      const pz = bz - Math.sin(rb.a) * f * rb.lean;
      const py = 16 + t;
      const rad = 5.2 * (1.0 - f * 0.68);
      for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
        for (let oz = -Math.ceil(rad); oz <= Math.ceil(rad); oz++) {
          if (Math.hypot(ox, oz) <= rad) {
            const band = fbm2(Math.round(px) + ox, Math.round(pz) + oz + py, 6, 5119);
            const c = band > 0.62 ? PAL.sandCrest : band > 0.34 ? PAL.redrockLite : PAL.redrockDark;
            g.set(Math.round(px) + ox, Math.min(H - 2, py), Math.round(pz) + oz, c, 'stone');
          }
        }
      }
    }
  }

  // 3. Curved shed sickle-scorpion tail husk & pincer fragments on the rim
  const tailPts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const ang = -0.8 + t * 1.4;
    tailPts.push([
      cx - 18 + Math.cos(ang) * 14,
      20 + Math.sin(t * Math.PI) * 14 + t * 5,
      cz + 14 + Math.sin(ang) * 9,
    ]);
  }
  strand(g, tailPts, {
    radiusStart: 2.8,
    radiusEnd: 0.9,
    colorFn: (t) => (t > 0.8 ? PAL.venomGlow : t > 0.55 ? PAL.chitin : PAL.pitShadow),
  }, 0, 'emissive_lamp');

  // 4. Emerald-lime venom crystal clusters along the funnel lip
  const crystals = [
    { x: cx + 21, z: cz + 15, h: 11 },
    { x: cx + 24, z: cz + 12, h: 8 },
    { x: cx - 22, z: cz - 14, h: 10 },
    { x: cx - 19, z: cz - 18, h: 7 },
    { x: cx + 10, z: cz - 26, h: 9 },
  ];
  for (const cr of crystals) {
    const pts = [
      [cr.x, 22, cr.z],
      [cr.x + (hash2i(cr.x, cr.z, 6101) - 0.5) * 4, 22 + cr.h, cr.z + (hash2i(cr.z, cr.x, 6101) - 0.5) * 4],
    ];
    strand(g, pts, {
      radiusStart: 1.9,
      radiusEnd: 0.55,
      colorFn: (t) => (t > 0.45 ? PAL.venomGlow : PAL.chitin),
    }, 0, 'emissive_lamp');
  }

  paint(g, 'plaster', { seed: 5201, strength: 0.1 });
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
