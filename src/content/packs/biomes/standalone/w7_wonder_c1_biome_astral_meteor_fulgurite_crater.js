/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_astral_meteor_fulgurite_crater.js
 * Standalone V3 micro-voxel biome wonder: Astral Meteor Fulgurite Crater (W-DRY, W-ANOM).
 * Pure deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 84;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_biome_astral_meteor_fulgurite_crater';

export const spec = Object.freeze({
  id: entryId,
  name: 'Astral Meteor Fulgurite Crater',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'W-ANOM']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'calm_dusk_highland',
  sunElevationDeg: 28,
  sunColor: 0xe8dff0,
  ambientColor: 0x62708a,
  ambientIntensity: 0.62,
  fogColor: 0x9aa4b8,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.4,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'astral_fulgurite_resonance',
  triggerHint: 'night_conjunction_or_relic_pulse',
  visualOverrides: Object.freeze({
    emissiveBoost: 2.2,
    runeTintHex: 0x7be0ff,
    fogDensity: 0.018,
    ambientTintHex: 0x3b4e7a,
  }),
});

function hash2i(x, z, seed = 17) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 31) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 17) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2(x, z, seed = 17) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 29) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 31) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c000 = hash3i(ix, iy, iz, seed);
  const c100 = hash3i(ix + 1, iy, iz, seed);
  const c010 = hash3i(ix, iy + 1, iz, seed);
  const c110 = hash3i(ix + 1, iy + 1, iz, seed);
  const c001 = hash3i(ix, iy, iz + 1, seed);
  const c101 = hash3i(ix + 1, iy, iz + 1, seed);
  const c011 = hash3i(ix, iy + 1, iz + 1, seed);
  const c111 = hash3i(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return y0 + (y1 - y0) * fz;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDark = paint('plaster', 0x3a3b42);
  const basaltScorched = paint('plaster', 0x4c4752);
  const dustAsh = paint('plaster', 0x766f73);
  const slagRim = paint('plaster', 0x5c5368);
  const glassCore = paint('glaze', 0x6ea5b8);
  const glassTip = paint('glaze', 0x9cd2e6);
  const meteorIron = paint('metal', 0x454954);
  const meteorOxide = paint('metal', 0x6d5649);
  const lichenDry = paint('plaster', 0x6a7052);
  const runeGlow = 0x79d8ff;

  const meteorX = CX - 5;
  const meteorZ = CZ + 3;
  const meteorY = 18;

  // 1. Eroded crater terrain and asymmetric ejecta rim grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 101);
      const warpB = fbm2(x * 0.09, z * 0.09, 211);
      const effDist = dist + warpA * 8.5 + warpB * 2.5;
      const maxRadius = 54 + warpA * 6.5 + fbm2(x * 0.03, z * 0.03, 307) * 5;
      if (effDist > maxRadius) continue;

      const edgeT = clamp(1 - (effDist - (maxRadius - 12)) / 12, 0, 1);
      const rimDist = Math.abs(effDist - 26);
      const rimBump = Math.exp(-(rimDist * rimDist) / 92) * (18 + warpB * 5.2);
      const bowl = effDist < 26 ? -10.5 * Math.pow(1 - effDist / 26, 1.7) : 0;
      const apron = effDist > 26 ? 9 * Math.exp(-Math.pow(effDist - 26, 2) / 360) : 0;
      const rawH = Math.round((13 + rimBump + bowl + apron + warpB * 2.8) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, H - 18);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 419);
        const strata = noise3(x * 0.14, wY * 0.22, z * 0.14, 523);
        const depth = topY - y;
        let colFn = basaltDark;
        let mat = 'basalt';

        if (y === 0) {
          colFn = basaltDark;
          mat = 'basalt';
        } else if (depth <= 1 && effDist < 19) {
          colFn = strata > 0.58 ? slagRim : basaltScorched;
          mat = strata > 0.68 ? 'mineral' : 'basalt';
        } else if (depth <= 2 && effDist > 35 && strata > 0.52) {
          colFn = strata > 0.72 ? lichenDry : dustAsh;
          mat = strata > 0.72 ? 'moss' : 'stone';
        } else if (depth <= 2 && Math.abs(effDist - 26) < 6) {
          colFn = strata > 0.45 ? basaltScorched : slagRim;
          mat = 'basalt';
        } else {
          colFn = strata > 0.5 ? basaltScorched : basaltDark;
          mat = 'basalt';
        }

        g.set(x, y, z, colFn(x, y, z), mat);
      }

      // Scattered vitrified slag pebbles on the upper rim
      if (topY > 6 && effDist > 12 && effDist < 42 && hash2i(x, z, 709) > 0.992) {
        const r = 1 + Math.floor(hash2i(x, z, 733) * 2);
        g.ellipsoid(x, topY + r * 0.4, z, r, r * 0.75, r, basaltDark, 'basalt');
      }
    }
  }

  // 2. Half-embedded fractured iron-nickel meteor core with glowing vein cracks
  for (let y = meteorY - 12; y <= meteorY + 14; y++) {
    for (let z = meteorZ - 14; z <= meteorZ + 14; z++) {
      for (let x = meteorX - 14; x <= meteorX + 14; x++) {
        if (x < 2 || x >= W - 2 || y < 1 || y >= H - 2 || z < 2 || z >= D - 2) continue;
        const dx = (x - meteorX) / 10.5;
        const dy = (y - meteorY) / 9.2;
        const dz = (z - meteorZ) / 9.6;
        const n = noise3(x * 0.22, y * 0.24, z * 0.22, 811);
        const pit = noise3(x * 0.38, y * 0.38, z * 0.38, 829);
        const d = Math.hypot(dx, dy, dz) - (n - 0.5) * 0.42 + (pit > 0.78 ? 0.16 : 0);
        if (d > 1.0) continue;

        const isVein = d > 0.72 && Math.abs(noise3(x * 0.28, y * 0.28, z * 0.28, 907) - 0.5) < 0.042;
        if (isVein) {
          g.set(x, y, z, runeGlow, 'emissive_rune');
        } else if (pit > 0.64) {
          g.set(x, y, z, meteorOxide(x, y, z), 'metal');
        } else {
          g.set(x, y, z, meteorIron(x, y, z), 'metal');
        }
      }
    }
  }

  // 3. Radiating dendritic fulgurite crystal spires emerging from crater rim and floor
  const spires = [
    { a: 0.25, r0: 14, h: 48, lean: 14, fork: true },
    { a: 1.08, r0: 18, h: 58, lean: 16, fork: true },
    { a: 1.95, r0: 16, h: 44, lean: 12, fork: false },
    { a: 2.75, r0: 19, h: 64, lean: 18, fork: true },
    { a: 3.65, r0: 15, h: 52, lean: 13, fork: true },
    { a: 4.55, r0: 20, h: 46, lean: 15, fork: false },
    { a: 5.42, r0: 17, h: 56, lean: 14, fork: true },
  ];

  for (let i = 0; i < spires.length; i++) {
    const s = spires[i];
    const cos = Math.cos(s.a);
    const sin = Math.sin(s.a);
    const sx = CX + cos * s.r0;
    const sz = CZ + sin * s.r0;
    const sy = 14 + Math.round(hash2i(i, 3, 941) * 4);
    const mx = sx + cos * (s.lean * 0.45) + (hash2i(i, 5, 953) - 0.5) * 6;
    const mz = sz + sin * (s.lean * 0.45) + (hash2i(i, 7, 967) - 0.5) * 6;
    const my = sy + Math.round((s.h - sy) * 0.55);
    const ex = sx + cos * s.lean;
    const ez = sz + sin * s.lean;
    const ey = Math.min(H - 6, s.h);

    strand(g, [[sx, sy, sz], [mx, my, mz]], glassCore, 2, 'translucent_crystal');
    strand(g, [[mx, my, mz], [ex, ey, ez]], glassTip, 1, 'translucent_crystal');
    g.ellipsoid(ex, ey, ez, 1.4, 1.8, 1.4, runeGlow, 'emissive_rune');

    if (s.fork) {
      const fAng = s.a + (i % 2 === 0 ? 0.45 : -0.45);
      const fx = mx + Math.cos(fAng) * 9;
      const fz = mz + Math.sin(fAng) * 9;
      const fy = Math.min(H - 8, my + 11 + Math.round(hash2i(i, 11, 977) * 6));
      strand(g, [[mx, my, mz], [fx, fy, fz]], glassTip, 1, 'translucent_crystal');
      g.ellipsoid(fx, fy, fz, 1.0, 1.4, 1.0, runeGlow, 'emissive_rune');
    }
  }

  // 4. Grounded ejecta boulders around outer apron
  const boulders = [
    [CX + 32, CZ + 22, 4.5, 3.2, 4.0],
    [CX - 34, CZ - 18, 5.2, 3.8, 4.4],
    [CX + 26, CZ - 30, 3.8, 2.8, 3.6],
    [CX - 22, CZ + 34, 4.2, 3.0, 3.8],
  ];
  for (let i = 0; i < boulders.length; i++) {
    const [bx, bz, rx, ry, rz] = boulders[i];
    g.ellipsoid(bx, 6, bz, rx, ry, rz, basaltScorched, 'basalt');
    g.ellipsoid(bx, 3, bz, rx * 1.15, 3.5, rz * 1.15, basaltDark, 'basalt');
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
