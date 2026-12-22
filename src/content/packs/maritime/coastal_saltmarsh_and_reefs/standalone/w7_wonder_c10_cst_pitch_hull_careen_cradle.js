/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_pitch_hull_careen_cradle.js
 * Standalone V3 micro-voxel coastal wonder: Pitch Hull Careen Cradle (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 124;
const H = 86;
const D = 124;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_cst_pitch_hull_careen_cradle';

export const spec = Object.freeze({
  id: entryId,
  name: 'Pitch Hull Careen Cradle',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'coastal', 'maritime']),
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
  mood: 'salty_boatyard_afternoon',
  sunElevationDeg: 35,
  sunColor: 0xffeccf,
  ambientColor: 0x7c8e99,
  ambientIntensity: 0.66,
  fogColor: 0xc9d3d9,
  fogDensity: 0.0078,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 557) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 569) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 557) {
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

function fbm2(x, z, seed = 557) {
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

function noise3(x, y, z, seed = 569) {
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

  const shingle = paint('plaster', 0x9c927d);
  const sandWet = paint('plaster', 0x7a705d);
  const oakWeathered = paint('timber', 0x6f553c);
  const pitchTar = paint('plaster', 0x2a2625);
  const hullOak = paint('timber', 0x85603e);
  const ironKettle = paint('metal', 0x3b3d42);
  const ropeCoil = paint('thatch', 0xb89f6d);
  const emberGlow = 0xff8030;

  // 1. Sloped shingle-and-sand slipway grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 653);
      const warpB = fbm2(x * 0.09, z * 0.09, 661);
      const maxR = 55 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const slope = clamp((1 - dz / 54) * 3.5, 0, 5);
      const topY = clamp(Math.round((4 + slope + warpB * 1.8) * Math.pow(edgeT, 0.72)), 1, 11);

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 677);
        g.set(x, y, z, n > 0.45 ? shingle(x, y, z) : sandWet(x, y, z), 'stone');
      }
    }
  }

  // 2. Heavy timber careening cradle sleepers & angled bracing shores
  for (const sx of [-28, -14, 0, 14, 28]) {
    g.box(CX + sx - 2, 7, CZ - 20, CX + sx + 2, 11, CZ + 20, oakWeathered, 'bark');
    // Angled side shores
    strand(g, [[CX + sx, 11, CZ - 16], [CX + sx, 25, CZ - 9]], oakWeathered, 1, 'bark');
    strand(g, [[CX + sx, 11, CZ + 16], [CX + sx, 25, CZ + 9]], oakWeathered, 1, 'bark');
  }

  // 3. Tilted tar-pitched oak boat hull resting on the cradle
  for (let x = CX - 38; x <= CX + 38; x++) {
    const u = (x - CX) / 38; // -1..1
    const beam = Math.max(0.5, 16 * Math.sqrt(Math.max(0, 1 - u * u * 0.92)));
    const sheerY = 30 + u * u * 8;
    const keelY = 12 + u * u * 9;

    for (let y = Math.floor(keelY); y <= Math.ceil(sheerY); y++) {
      const v = (y - keelY) / Math.max(1, sheerY - keelY); // 0=keel, 1=gunwale
      const halfW = beam * Math.pow(v, 0.55);
      for (let z = Math.floor(CZ - halfW); z <= Math.ceil(CZ + halfW); z++) {
        const dz = Math.abs(z - CZ);
        // Carve hollow interior slightly near the top
        if (dz < halfW - 2.4 && y > keelY + 2.5) continue;
        // Tilt slight careen roll
        const rollY = Math.round(y + (z - CZ) * 0.14);
        const isTar = y < keelY + 11 || (noise3(x * 0.2, y * 0.2, z * 0.2, 751) > 0.7 && y < keelY + 15);
        g.set(x, rollY, z, isTar ? pitchTar(x, rollY, z) : hullOak(x, rollY, z), isTar ? 'stone' : 'bark');
      }
    }
  }

  // 4. Pitch cauldron brazier with glowing coals & coiled mooring rope
  const kx = CX + 28;
  const kz = CZ + 28;
  g.ellipsoid(kx, 10, kz, 4.6, 4.2, 4.6, ironKettle, 'metal');
  g.ellipsoid(kx, 13.8, kz, 3.2, 1.2, 3.2, emberGlow, 'emissive_rune');
  g.ellipsoid(CX - 28, 10, CZ + 26, 4.2, 2.2, 4.2, ropeCoil, 'bark');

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
