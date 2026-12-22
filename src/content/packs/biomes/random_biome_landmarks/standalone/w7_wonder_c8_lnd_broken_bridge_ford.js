/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_broken_bridge_ford.js
 * Standalone V3 micro-voxel biome landmark: Broken Stone-Bridge Ancient Ford (W-HYD).
 * 100% DRY hollow stony ford river channel beneath broken bridge + volumetric fluidContainers & fluidSources
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_broken_bridge_ford';

export const spec = Object.freeze({
  id: entryId,
  name: 'Broken Stone-Bridge Ancient Ford',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'landmark', 'broken_bridge', 'river_ford']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'draw_ford_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_ford_water',
      kind: 'water',
      socket: 'draw_ford_water',
      at: Object.freeze([0, 0.4, 1.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'broken_bridge_ford_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 7800,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.1, y: 0.15, z: -2.2 }),
      max: Object.freeze({ x: 1.1, y: 0.65, z: 2.2 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "ancient_ford_stream_flow",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "broken_bridge_ford_channel",
    position: Object.freeze([-0.3, 1.5, -0.8]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.8,
    causticDepthAbsorption: 0.35,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.3, 0.3, -0.5]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.3, 0.3, 0.6]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'river_ford_morning',
  sunElevationDeg: 34,
  sunColor: 0xfff0d4,
  ambientColor: 0x7391a3,
  ambientIntensity: 0.72,
  fogColor: 0xbdd1db,
  fogDensity: 0.006,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 5303) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 5309) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 5303) {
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

function fbm2(x, z, seed = 5303) {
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

function noise3(x, y, z, seed = 5309) {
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

  const riverBed = paint('plaster', 0x5c5b57);
  const bankGrass = paint('plaster', 0x4c6e46);
  const bluestone = paint('ashlar', 0x62707d);
  const stoneAged = paint('ashlar', 0x4a535c);
  const moss = paint('plaster', 0x3b6345);
  const timberPost = paint('timber', 0x614631);
  const hempRope = paint('silk', 0xb3976c);

  // 1. DRY hollow stony river ford channel between mossy banks grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 5323);
      const warpB = fbm2(x * 0.09, z * 0.09, 5333);
      const maxR = 54 + warpA * 5;
      if (dist + warpA * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);

      const channelDist = Math.abs(dx + Math.sin(dz * 0.06) * 4.0 + warpB * 2.0);
      let baseH = 3;
      if (channelDist > 16) baseH = 11 + Math.min(5, (channelDist - 16) * 0.3);
      const topY = clamp(Math.round((baseH + warpB * 1.4) * Math.pow(edgeT, 0.72)), 1, 18);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5347);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 5351);
        if (y === topY && channelDist > 17) {
          g.set(x, y, z, n > 0.45 ? bankGrass(x, y, z) : moss(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.55 ? stoneAged(x, y, z) : riverBed(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Broken bluestone bridge abutments & half-collapsed arch on west bank
  g.box(CX - 38, 10, CZ - 10, CX - 18, 28, CZ + 10, bluestone, 'stone');
  g.box(CX - 38, 28, CZ - 10, CX - 18, 32, CZ - 8, stoneAged, 'stone');
  g.box(CX - 38, 28, CZ + 8, CX - 18, 32, CZ + 10, stoneAged, 'stone');

  // Surviving cantilevered half-arch reaching out over the dry channel
  for (let x = CX - 18; x <= CX - 2; x++) {
    const t = (x - (CX - 18)) / 16;
    const archY = Math.round(18 + Math.sin(t * Math.PI * 0.6) * 9);
    g.box(x, archY, CZ - 9, x, 28, CZ + 9, bluestone, 'stone');
    if (x < CX - 6) g.set(x, 29, CZ - 9, moss(x, 29, CZ - 9), 'moss');
  }

  // Opposite east bank broken pier abutment
  g.box(CX + 18, 10, CZ - 10, CX + 38, 26, CZ + 10, bluestone, 'stone');
  g.box(CX + 18, 26, CZ - 10, CX + 36, 30, CZ - 8, stoneAged, 'stone');
  g.box(CX + 18, 26, CZ + 8, CX + 36, 30, CZ + 10, stoneAged, 'stone');

  // Collapsed arch stone blocks resting in the dry ford channel
  g.ellipsoid(CX + 4, 6, CZ - 2, 5.5, 3.2, 4.8, stoneAged, 'stone');
  g.ellipsoid(CX + 10, 5, CZ + 5, 4.2, 2.5, 4.0, bluestone, 'stone');

  // 3. Mooring timber posts & hemp ferry guide rope on south-east bank
  g.box(CX + 20, 10, CZ + 18, CX + 22, 22, CZ + 20, timberPost, 'wood');
  g.box(CX - 22, 10, CZ + 18, CX - 20, 22, CZ + 20, timberPost, 'wood');
  strand(g, [[CX - 21, 18, CZ + 19], [CX, 14, CZ + 21], [CX + 21, 18, CZ + 19]], hempRope, 0.7, 'silk');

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
