/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s2_glowworm_curtain_grotto.js
 * Standalone V3 micro-voxel subterranean wonder: Glowworm Curtain Grotto (W-DRY, W-ANOM).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 92;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_sub_s2_glowworm_curtain_grotto';

export const spec = Object.freeze({
  id: entryId,
  name: 'Glowworm Curtain Grotto',
  category: 'biome_wonder',
  stratumIndex: 2,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'subterranean', 'stratum_2']),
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
  mood: 'quiet_bioluminescent_grotto',
  sunElevationDeg: 18,
  sunColor: 0x89c4d8,
  ambientColor: 0x3b5866,
  ambientIntensity: 0.56,
  fogColor: 0x1d2d36,
  fogDensity: 0.011,
  mistLayerHeightM: 0.5,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'bioluminescent_curtain_surge',
  triggerHint: 'acoustic_resonance_or_deep_tide',
  visualOverrides: Object.freeze({
    emissiveBoost: 2.4,
    curtainTintHex: 0x4df2e6,
    fogDensity: 0.019,
    ambientTintHex: 0x224a58,
  }),
});

function hash2i(x, z, seed = 109) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 127) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 109) {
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

function fbm2(x, z, seed = 109) {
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

function noise3(x, y, z, seed = 127) {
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

  const karstDark = paint('plaster', 0x3b4046);
  const karstMid = paint('plaster', 0x565b61);
  const karstWarm = paint('plaster', 0x706a61);
  const flowstone = paint('plaster', 0x898478);
  const caveMoss = paint('plaster', 0x456958);
  const silkLine = paint('silk', 0x6ea8b0);
  const glowCyan = 0x52f2e2;
  const glowSoft = 0x90fff2;

  // 1. Organic mossy cavern floor terrace grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 191);
      const warpB = fbm2(x * 0.09, z * 0.09, 293);
      const maxR = 54 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4.5 - (maxR - 11)) / 11, 0, 1);
      const rawH = Math.round((7 + (dist > 28 ? (dist - 28) * 0.3 : 0) + warpB * 3.0) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, 22);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 397);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 499);
        const depth = topY - y;
        if (depth <= 1 && n > 0.56) {
          g.set(x, y, z, caveMoss(x, y, z), 'moss');
        } else if (depth <= 2 && n > 0.62) {
          g.set(x, y, z, flowstone(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, n > 0.48 ? karstMid(x, y, z) : karstDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Sculpted crescent limestone grotto arch & overhang vault
  for (let y = 1; y < H - 4; y++) {
    for (let z = 4; z < D - 4; z++) {
      for (let x = 4; x < W - 4; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        // Leave front (+Z) open as a natural viewing mouth
        if (ang > 0.55 && ang < 2.58 && y < 60) continue;

        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 607);
        const n = noise3(x * 0.13, wY * 0.17, z * 0.13, 619);
        const r = Math.hypot(dx, dz);
        const vaultCurve = y > 44 ? Math.pow((y - 44) / 42, 1.35) * 32 : 0;
        const outerR = 49 - vaultCurve + n * 6.5;
        const innerR = 32 - vaultCurve * 1.15 + n * 5.2;

        if (r > outerR || r < innerR) continue;
        const isDrip = n > 0.64 && y > 48;
        g.set(x, y, z, isDrip ? flowstone(x, y, z) : n > 0.48 ? karstWarm(x, y, z) : karstDark(x, y, z), isDrip ? 'mineral' : 'stone');
      }
    }
  }

  // 3. Vault ceiling cap with natural opening pockets
  for (let z = 14; z < D - 18; z++) {
    for (let x = 14; x < W - 14; x++) {
      const dx = x - CX;
      const dz = z - (CZ - 4);
      const r = Math.hypot(dx, dz);
      if (r > 38) continue;
      const n = fbm2(x * 0.08, z * 0.08, 727);
      const ceilY = clamp(Math.round(78 - r * 0.25 + n * 5.5), 62, H - 8);
      for (let y = ceilY; y <= Math.min(H - 2, ceilY + 6); y++) {
        g.set(x, y, z, n > 0.1 ? karstMid(x, y, z) : karstDark(x, y, z), 'stone');
      }
    }
  }

  // 4. Hanging stalactites and glowing bioluminescent silk curtains
  for (let i = 0; i < 48; i++) {
    const a = hash2i(i, 1, 809) * Math.PI * 2;
    const rad = 6 + hash2i(i, 2, 811) * 26;
    const sx = Math.round(CX + Math.cos(a) * rad);
    const sz = Math.round(CZ - 4 + Math.sin(a) * rad);
    if (sx < 14 || sx >= W - 14 || sz < 14 || sz >= D - 14) continue;
    const topY = 72 - Math.round(rad * 0.16);
    const dropLen = 18 + Math.round(hash2i(i, 3, 821) * 32);
    const endY = Math.max(20, topY - dropLen);

    // Small stalactite cone at anchor
    if (i % 3 === 0) {
      strand(g, [[sx, topY + 2, sz], [sx, topY - 8, sz]], flowstone, 1, 'mineral');
    }

    // Silk filament with glowing glowworm beads spaced irregularly via hash
    for (let y = topY; y >= endY; y--) {
      const h = hash3i(sx, y, sz, 853);
      if (h > 0.78) {
        g.set(sx, y, sz, glowSoft, 'emissive_rune');
      } else if (h > 0.42) {
        g.set(sx, y, sz, glowCyan, 'emissive_rune');
      } else {
        g.set(sx, y, sz, silkLine(sx, y, sz), 'silk');
      }
    }
  }

  // 5. Grounded stalagmite clusters framing the grotto floor
  const stalagmites = [
    [CX - 18, CZ + 8, 22, 4.2],
    [CX + 16, CZ + 10, 26, 4.6],
    [CX - 12, CZ - 16, 20, 3.8],
    [CX + 20, CZ - 12, 18, 3.6],
  ];
  for (const [sx, sz, h, r] of stalagmites) {
    for (let y = 4; y <= h; y++) {
      const t = (y - 4) / (h - 4);
      const rad = Math.max(0.8, r * (1 - t * 0.82));
      g.ellipsoid(sx, y, sz, rad, 0.7, rad, t > 0.75 ? flowstone : karstMid, t > 0.75 ? 'mineral' : 'stone');
    }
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
