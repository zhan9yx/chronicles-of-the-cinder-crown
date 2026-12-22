/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w7_wonder_c6_lab_sunken_temple_stratum.js
 * Standalone V3 micro-voxel labyrinth stratum wonder: Half-Sunken Marble Temple Stratum (W-DRY).
 * Dry weathered marble courtyard & broken fluted columns with mossy altar (zero static blue water).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c6_lab_sunken_temple_stratum';

export const spec = Object.freeze({
  id: entryId,
  name: 'Half-Sunken Marble Temple Stratum',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'labyrinth_stratum', 'sunken_temple', 'ruins']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'sunken_altar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.8 }) }),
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
    Object.freeze({
      id: 'examine_altar',
      kind: 'surface',
      socket: 'sunken_altar',
      at: Object.freeze([0, 1.0, 0.6]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['relic', 'offering']),
      clearanceM: Object.freeze([0.6, 0.4, 0.6]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'mossy_marble_sanctum',
  sunElevationDeg: 28,
  sunColor: 0xdcf0e6,
  ambientColor: 0x5c7369,
  ambientIntensity: 0.66,
  fogColor: 0x3a4a44,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 3407) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 3413) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 3407) {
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

function fbm2(x, z, seed = 3407) {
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

function noise3(x, y, z, seed = 3413) {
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

  const marblePale = paint('ashlar', 0xe2dfd5);
  const marbleAged = paint('ashlar', 0xc2beb2);
  const siltStone = paint('plaster', 0x5c615b);
  const mossGreen = paint('plaster', 0x456b48);
  const altarGold = paint('metal', 0xc29e54);

  // 1. Dry sunken marble courtyard with eroded edges grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 3433);
      const maxR = 54 + warp * 4.5;
      if (dist + warp * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3 - (maxR - 10)) / 10, 0, 1);

      let h = 4;
      if (Math.abs(dx) < 28 && Math.abs(dz) < 26) h = 8;
      if (Math.abs(dx) < 16 && Math.abs(dz) < 14) h = 11;
      const topY = clamp(Math.round((h + warp * 1.1) * Math.pow(edgeT, 0.72)), 1, 14);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 3449);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 3457);
        if (y === topY) {
          if (n > 0.68) g.set(x, y, z, mossGreen(x, y, z), 'moss');
          else if (h >= 8) g.set(x, y, z, n > 0.45 ? marblePale(x, y, z) : marbleAged(x, y, z), 'stone');
          else g.set(x, y, z, siltStone(x, y, z), 'stone');
        } else {
          g.set(x, y, z, n > 0.55 ? marbleAged(x, y, z) : siltStone(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Broken fluted marble colonnade framing the sunken sanctum
  const cols = [
    { x: CX - 22, z: CZ - 20, h: 58 },
    { x: CX + 22, z: CZ - 20, h: 58 },
    { x: CX - 22, z: CZ + 4, h: 42 },
    { x: CX + 22, z: CZ + 4, h: 28 },
    { x: CX - 22, z: CZ + 22, h: 22 },
    { x: CX + 22, z: CZ + 22, h: 36 },
  ];
  for (const col of cols) {
    g.box(col.x - 5, 8, col.z - 5, col.x + 5, 13, col.z + 5, marbleAged, 'stone');
    for (let y = 14; y <= col.h; y++) {
      g.ellipsoid(col.x, y, col.z, 3.8, 1.0, 3.8, marblePale, 'stone');
    }
    if (col.h >= 56) {
      g.box(col.x - 6, col.h, col.z - 6, col.x + 6, col.h + 4, col.z + 6, marbleAged, 'stone');
    } else {
      g.ellipsoid(col.x, col.h + 1, col.z, 3.4, 1.6, 3.4, mossGreen, 'moss');
    }
  }

  // Surviving rear marble architrave lintel spanning the two tall rear columns
  g.box(CX - 28, 60, CZ - 25, CX + 28, 68, CZ - 15, marblePale, 'stone');
  g.box(CX - 24, 68, CZ - 24, CX + 24, 72, CZ - 16, marbleAged, 'stone');
  // Moss drape along lintel crest
  for (let x = CX - 22; x <= CX + 22; x++) {
    const n = fbm2(x * 0.14, CZ * 0.1, 3463);
    if (n > 0.05) g.ellipsoid(x, 72, CZ - 20, 2.2, 1.6, 3.2, mossGreen, 'moss');
  }

  // 3. Fallen broken column drum resting across front-east edge
  for (let i = 0; i <= 14; i++) {
    g.ellipsoid(CX + 12 + i * 1.1, 10, CZ + 18 + i * 0.4, 3.4, 3.2, 3.4, marbleAged, 'stone');
  }

  // 4. Central mossy sacred altar slab with inlaid gilt rim
  g.box(CX - 9, 11, CZ - 6, CX + 9, 18, CZ + 4, marblePale, 'stone');
  g.box(CX - 10, 18, CZ - 7, CX + 10, 20, CZ + 5, marbleAged, 'stone');
  g.box(CX - 8, 20, CZ - 5, CX + 8, 21, CZ + 3, altarGold, 'metal');
  g.ellipsoid(CX - 6, 20, CZ + 3, 3.0, 1.5, 2.2, mossGreen, 'moss');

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
