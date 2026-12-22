/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_painted_bone_cave_arch.js
 * Standalone V3 micro-voxel rare encounter clue site: Painted Beast Bone Cave Portal (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c9_clu_painted_bone_cave_arch';

export const spec = Object.freeze({
  id: entryId,
  name: 'Painted Beast Bone Cave Portal',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'clue_site', 'bone_portal', 'painted_cave']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'pigment_bowl',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.3, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0.55, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 0.3, z: 1.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 1.0, 2.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'examine_pigment_bowl',
      kind: 'clue',
      socket: 'pigment_bowl',
      at: Object.freeze([0.85, 0.55, 0.85]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'ochre_bone_portal',
  sunElevationDeg: 32,
  sunColor: 0xffe4b5,
  ambientColor: 0x735b4c,
  ambientIntensity: 0.68,
  fogColor: 0xb8967d,
  fogDensity: 0.007,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 7103) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 7109) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 7103) {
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

function fbm2(x, z, seed = 7103) {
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

function noise3(x, y, z, seed = 7109) {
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

  const ochreDark = paint('plaster', 0x6e422e);
  const ochreMid = paint('plaster', 0xa66b46);
  const caveVoid = paint('plaster', 0x1a1719);
  const bonePale = paint('plaster', 0xe5dfd0);
  const paintRed = paint('plaster', 0xb83728);
  const paintIndigo = paint('plaster', 0x2c4775);
  const brass = paint('metal', 0xc29348);

  // 1. Eroded ochre earth floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 7121);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 7127);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 7129);
        g.set(x, y, z, n > 0.52 ? ochreMid(x, y, z) : ochreDark(x, y, z), 'stone');
      }
    }
  }

  // 2. Ochre cliff backdrop wall with hollowed dark cave mouth
  for (let z = 14; z <= 48; z++) {
    for (let x = 16; x <= W - 16; x++) {
      const dx = x - CX;
      const warp = fbm2(x * 0.06, z * 0.06, 7151);
      const wallH = clamp(Math.round(74 + warp * 9 - Math.abs(dx) * 0.45), 26, 84);
      for (let y = 4; y <= wallH; y++) {
        const mouthDist = Math.hypot(dx / 18, (y - 10) / 40);
        if (mouthDist < 1.0 && z > 24) {
          if (z <= 28) g.set(x, y, z, caveVoid(x, y, z), 'basalt');
          continue;
        }
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 7159);
        const n = noise3(x * 0.14, wY * 0.19, z * 0.14, 7177);
        g.set(x, y, z, n > 0.55 ? ochreMid(x, y, z) : ochreDark(x, y, z), 'stone');
      }
    }
  }

  // 3. Towering curved pale beast-rib bone arch with vermilion & indigo painted stripes
  const ribSteps = 34;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i <= ribSteps; i++) {
      const t = i / ribSteps;
      const ang = t * (Math.PI * 0.48);
      const rx = CX + side * Math.cos(ang) * 24;
      const ry = 6 + Math.sin(ang) * 58;
      const rz = 50 + Math.sin(t * Math.PI) * 5;
      const band = i >= 8 && i <= 11 ? paintRed : i >= 16 && i <= 19 ? paintIndigo : i >= 24 && i <= 26 ? paintRed : bonePale;
      g.ellipsoid(rx, ry, rz, 3.6 - t * 0.8, 3.2 - t * 0.6, 3.4 - t * 0.7, band, 'mineral');
    }
  }

  // Keystone horned beast skull & hanging bone wind-chimes
  g.ellipsoid(CX, 64, 52, 8.5, 6.5, 6.5, bonePale, 'mineral');
  strand(g, [[CX - 6, 67, 52], [CX - 16, 76, 54]], bonePale, 1.4, 'mineral');
  strand(g, [[CX + 6, 67, 52], [CX + 16, 76, 54]], bonePale, 1.4, 'mineral');
  for (let i = -2; i <= 2; i++) {
    const cx = CX + i * 5;
    strand(g, [[cx, 58, 52], [cx, 48 - Math.abs(i) * 2, 52]], bonePale, 0.7, 'mineral');
  }

  // 4. Brass pigment bowl filled with wet vermilion ochre powder beside the portal
  g.ellipsoid(CX + 18, 7, 64, 4.0, 2.5, 4.0, brass, 'metal');
  g.ellipsoid(CX + 18, 9, 64, 3.1, 0.9, 3.1, paintRed, 'mineral');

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
