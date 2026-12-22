/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s2_travertine_karst_river.js
 * Standalone V3 micro-voxel subterranean wonder: Travertine Karst River (W-HYD).
 * 100% DRY carved travertine rimstone terrace channel with volumetric fluidContainers & fluidSources
 * sidecars (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 124;
const H = 80;
const D = 124;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_sub_s2_travertine_karst_river';

export const spec = Object.freeze({
  id: entryId,
  name: 'Travertine Karst River',
  category: 'biome_wonder',
  stratumIndex: 2,
  tags: Object.freeze(['W-HYD', 'subterranean', 'stratum_2']),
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
  Object.freeze({
    id: 'draw_river_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 2.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.55, z: 1.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0, z: 3.0 }) }),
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
    Object.freeze({
      id: 'draw_karst_water',
      kind: 'water',
      socket: 'draw_river_front',
      at: Object.freeze([-0.4, 0.55, 1.7]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'travertine_upper_terrace_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 4200,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.4, y: 0.95, z: -2.2 }),
      max: Object.freeze({ x: 1.4, y: 1.35, z: -0.4 }),
    }),
  }),
  Object.freeze({
    id: 'travertine_lower_plunge_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 6800,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.8, y: 0.25, z: 0.2 }),
      max: Object.freeze({ x: 1.8, y: 0.72, z: 2.2 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "karst_rimstone_cascade_main",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "travertine_lower_plunge_pool",
    position: Object.freeze([-0.3, 1.55, 0.15]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 2.1,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.3, 0.35, 0.45]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.35, 0.52]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'humid_karst_river_chamber',
  sunElevationDeg: 24,
  sunColor: 0xcae6ea,
  ambientColor: 0x5c7e84,
  ambientIntensity: 0.62,
  fogColor: 0x45626a,
  fogDensity: 0.01,
  mistLayerHeightM: 0.65,
});

function hash2i(x, z, seed = 137) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 149) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 137) {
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

function fbm2(x, z, seed = 137) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 31) * 2 - 1);
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 149) {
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

  const travCream = paint('plaster', 0xc9b99a);
  const travOchre = paint('plaster', 0xa8926e);
  const travPale = paint('plaster', 0xdcd2be);
  const karstWall = paint('plaster', 0x5c5b58);
  const siltDry = paint('plaster', 0x8a7d68);
  const mossRim = paint('plaster', 0x53734a);

  // 1. Stepped DRY carved travertine terrace channel & karst flanks grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 223);
      const warpB = fbm2(x * 0.09, z * 0.09, 331);
      const maxR = 56 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4.5 - (maxR - 11)) / 11, 0, 1);

      // Meandering dry channel center along Z
      const riverCenter = Math.sin(z * 0.055) * 8 + warpA * 5;
      const distToChannel = Math.abs(dx - riverCenter);
      const inChannel = distToChannel < 21 + warpB * 3;

      // Stepped dry rimstone dams descending from -Z (back) to +Z (front)
      const zCurve = z + Math.sin(dx * 0.09) * 4.5 + warpB * 3;
      let bedH = 4;
      let isRimDam = false;
      if (zCurve < 40) {
        bedH = 22;
        if (Math.abs(zCurve - 39) < 2.2) { bedH = 26; isRimDam = true; }
      } else if (zCurve < 68) {
        bedH = 13;
        if (Math.abs(zCurve - 67) < 2.2) { bedH = 17; isRimDam = true; }
      } else {
        bedH = 5;
        if (Math.abs(zCurve - 96) < 2.0) { bedH = 9; isRimDam = true; }
      }

      const flankH = inChannel ? bedH : bedH + Math.min(38, (distToChannel - 19) * 1.45 + 6);
      const rawH = Math.round((flankH + warpB * 2.8) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, H - 14);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 439);
        const n = noise3(x * 0.14, wY * 0.22, z * 0.14, 541);
        const depth = topY - y;
        if (isRimDam && depth <= 3) {
          g.set(x, y, z, n > 0.5 ? travPale(x, y, z) : travCream(x, y, z), 'mineral');
        } else if (inChannel && depth <= 1) {
          g.set(x, y, z, n > 0.56 ? travCream(x, y, z) : siltDry(x, y, z), 'stone');
        } else if (!inChannel && depth <= 1 && n > 0.6) {
          g.set(x, y, z, mossRim(x, y, z), 'moss');
        } else if (n > 0.55) {
          g.set(x, y, z, travOchre(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, karstWall(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Dry travertine boulder ledges & flowstone buttresses along both cliff banks
  const ledges = [
    [CX - 28, 28, CZ - 14, 9, 10, 11],
    [CX + 26, 26, CZ - 10, 10, 11, 10],
    [CX - 30, 18, CZ + 14, 8.5, 8.5, 9],
    [CX + 28, 17, CZ + 18, 9, 8, 9.5],
  ];
  for (const [lx, ly, lz, rx, ry, rz] of ledges) {
    g.ellipsoid(lx, ly, lz, rx, ry, rz, travOchre, 'mineral');
    g.ellipsoid(lx, ly + ry * 0.5, lz, rx * 0.8, ry * 0.4, rz * 0.8, travPale, 'mineral');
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
