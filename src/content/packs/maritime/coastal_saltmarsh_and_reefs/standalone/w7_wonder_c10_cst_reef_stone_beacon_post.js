/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_reef_stone_beacon_post.js
 * Standalone V3 micro-voxel coastal wonder: Reef Stone Beacon Post (W-HYD).
 * 100% DRY hollow tidal reef rock basin + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 106;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_cst_reef_stone_beacon_post';

export const spec = Object.freeze({
  id: entryId,
  name: 'Reef Stone Beacon Post',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'coastal', 'beacon']),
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
  Object.freeze({
    id: 'draw_tide_pool',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.55, z: 1.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 2.9 }) }),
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
      id: 'draw_reef_water',
      kind: 'water',
      socket: 'draw_tide_pool',
      at: Object.freeze([0.8, 0.55, 1.6]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'reef_tidal_ring_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 5400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.8, y: 0.2, z: -1.8 }),
      max: Object.freeze({ x: 1.8, y: 0.65, z: 1.8 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "reef_surge_spill_inlet",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "reef_tidal_ring_basin",
    position: Object.freeze([-0.9, 1.52, 0.5]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.8,
    causticDepthAbsorption: 0.45,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.9, 0.32, 0.8]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.85, 0.32, 0.72]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'breezy_coastal_beacon',
  sunElevationDeg: 28,
  sunColor: 0xffe8c2,
  ambientColor: 0x6f8ea1,
  ambientIntensity: 0.65,
  fogColor: 0xbfd0d9,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 593) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 607) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 593) {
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

function fbm2(x, z, seed = 593) {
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

function noise3(x, y, z, seed = 607) {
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

  const reefDark = paint('plaster', 0x565a5e);
  const reefPale = paint('plaster', 0x9b988c);
  const ashlarBeacon = paint('ashlar', 0xbab4a6);
  const ashlarBand = paint('ashlar', 0x6f6e6a);
  const algaeDry = paint('plaster', 0x516e54);
  const ironCage = paint('metal', 0x3b3e42);
  const beaconFlame = 0xffcf6e;

  // 1. DRY hollow tidal reef rock ring basin around central plinth (grounded at y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 701);
      const warpB = fbm2(x * 0.09, z * 0.09, 719);
      const maxR = 52 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const rimBump = Math.exp(-Math.pow(dist - 32, 2) / 56) * (9 + warpB * 2.6);
      const plinth = dist < 17 ? 15 : 0;
      const bowl = dist >= 17 && dist < 30 ? 4 : 4 + rimBump;
      const topY = clamp(Math.round(Math.max(bowl, plinth) * Math.pow(edgeT, 0.72)), 1, 20);

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 733);
        const depth = topY - y;
        if (depth <= 1 && dist > 18 && dist < 34 && n > 0.62) {
          g.set(x, y, z, algaeDry(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.5 ? reefPale(x, y, z) : reefDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Tapering cut-masonry stone beacon post
  const towerTop = 80;
  for (let y = 14; y <= towerTop; y++) {
    const t = (y - 14) / (towerTop - 14);
    const r = 10.5 * (1 - t * 0.44);
    const isBand = (y > 32 && y < 38) || (y > 58 && y < 63);
    for (let z = Math.floor(CZ - r - 1); z <= Math.ceil(CZ + r + 1); z++) {
      for (let x = Math.floor(CX - r - 1); x <= Math.ceil(CX + r + 1); x++) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d > r) continue;
        g.set(x, y, z, isBand ? ashlarBand(x, y, z) : ashlarBeacon(x, y, z), 'stone');
      }
    }
  }

  // 3. Corbeled gallery deck, forged iron lantern cage & glowing beacon flame
  g.ellipsoid(CX, towerTop + 1, CZ, 8.8, 2.0, 8.8, ashlarBand, 'stone');
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    g.box(CX + ox, towerTop + 3, CZ + oz, CX + ox, towerTop + 16, CZ + oz, ironCage, 'metal');
  }
  g.ellipsoid(CX, towerTop + 10, CZ, 3.2, 4.2, 3.2, beaconFlame, 'emissive_rune');
  // Iron conical cupola cap
  for (let y = towerTop + 16; y <= towerTop + 23; y++) {
    const r = Math.max(1.0, 7.6 * (1 - (y - (towerTop + 16)) / 8));
    g.ellipsoid(CX, y, CZ, r, 0.7, r, ironCage, 'metal');
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
