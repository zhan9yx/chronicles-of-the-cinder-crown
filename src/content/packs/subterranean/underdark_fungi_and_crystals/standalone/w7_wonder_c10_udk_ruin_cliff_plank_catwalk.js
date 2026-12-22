/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_cliff_plank_catwalk.js
 * Standalone V3 micro-voxel underdark wonder: Cliff Plank Catwalk (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 118;
const H = 92;
const D = 118;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_ruin_cliff_plank_catwalk';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff Plank Catwalk',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underdark', 'ruins']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'echoing_cliff_passage',
  sunElevationDeg: 24,
  sunColor: 0xe6d2b5,
  ambientColor: 0x525d69,
  ambientIntensity: 0.58,
  fogColor: 0x2a313a,
  fogDensity: 0.0105,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 1301) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 1307) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 1301) {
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

function fbm2(x, z, seed = 1301) {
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

function noise3(x, y, z, seed = 1307) {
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

  const slateDark = paint('plaster', 0x3b3e46);
  const slateMid = paint('plaster', 0x585d66);
  const oakPlank = paint('timber', 0x7a5c3f);
  const oakDark = paint('timber', 0x523e2b);
  const ironBracket = paint('metal', 0x45464a);
  const ropeRail = paint('thatch', 0xa89263);
  const lanternGlow = 0xffcf78;

  // 1. Steep fractured cavern cliffside along -Z grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 1361);
      const warpB = fbm2(x * 0.09, z * 0.09, 1373);
      const maxR = 52 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const cliffRise = z < CZ - 4 ? Math.min(68, (CZ - 4 - z) * 2.4 + 10) : 5;
      const topY = clamp(Math.round((cliffRise + warpB * 3.8) * Math.pow(edgeT, 0.72)), 1, 78);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 1381);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 1399);
        g.set(x, y, z, n > 0.5 ? slateMid(x, y, z) : slateDark(x, y, z), 'stone');
      }
    }
  }

  // 2. Cantilevered timber plank catwalk anchored into the cliff face
  const deckY = 44;
  for (let x = CX - 38; x <= CX + 38; x++) {
    const zCurve = CZ - 2 + Math.round(Math.sin((x - CX) * 0.06) * 4);
    for (let z = zCurve; z <= zCurve + 15; z++) {
      g.box(x, deckY, z, x, deckY + 1, z, oakPlank, 'bark');
    }
  }

  // 3. Diagonal oak support struts, iron brackets & rope guardrail posts
  for (const ox of [-32, -16, 0, 16, 32]) {
    const zCurve = CZ - 2 + Math.round(Math.sin(ox * 0.06) * 4);
    strand(g, [[CX + ox, deckY - 22, zCurve - 4], [CX + ox, deckY, zCurve + 13]], oakDark, 1, 'bark');
    g.box(CX + ox - 1, deckY + 2, zCurve + 14, CX + ox + 1, deckY + 16, zCurve + 15, oakDark, 'bark');
    g.box(CX + ox - 1, deckY - 2, zCurve - 2, CX + ox + 1, deckY + 1, zCurve + 2, ironBracket, 'metal');
  }
  strand(g, [[CX - 32, deckY + 15, CZ + 12], [CX - 16, deckY + 14, CZ + 11], [CX, deckY + 15, CZ + 13], [CX + 16, deckY + 14, CZ + 16], [CX + 32, deckY + 15, CZ + 17]], ropeRail, 0, 'bark');

  // Hanging lantern near center post
  g.ellipsoid(CX, deckY + 12, CZ + 16, 1.8, 2.2, 1.8, lanternGlow, 'emissive_rune');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
