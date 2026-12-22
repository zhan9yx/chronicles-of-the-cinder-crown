/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_molten_gold_shaft_platform.js
 * Standalone V3 micro-voxel deepwell wonder: Magma-Lit Firebrick Survey Deck (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_dw_molten_gold_shaft_platform';

export const spec = Object.freeze({
  id: entryId,
  name: 'Magma-Lit Firebrick Survey Deck',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'deepwell', 'molten_gold_shaft', 'survey_deck']),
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
    id: 'survey_console',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.65, z: 0.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 1.8 }) }),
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
      id: 'read_thermal_gauge',
      kind: 'control',
      socket: 'survey_console',
      at: Object.freeze([0, 1.65, 0.4]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'magma_upglow_shaft',
  sunElevationDeg: 18,
  sunColor: 0xffb35c,
  ambientColor: 0x5c3628,
  ambientIntensity: 0.58,
  fogColor: 0x2b1712,
  fogDensity: 0.011,
  mistLayerHeightM: 0.5,
});

function hash2i(x, z, seed = 4111) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 4127) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 4111) {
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

function fbm2(x, z, seed = 4111) {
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

function noise3(x, y, z, seed = 4127) {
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

  const shaftDark = paint('plaster', 0x261b18);
  const shaftWarm = paint('plaster', 0x3b2a26);
  const fireBrick = paint('ashlar', 0x6e4730);
  const brickLight = paint('ashlar', 0x8c5a3c);
  const ironRail = paint('metal', 0x5c6066);
  const brass = paint('metal', 0xc29248);
  const bronze = paint('metal', 0x996b36);
  const moltenGold = paint('glaze', 0xffaa33);
  const magmaCore = paint('glaze', 0xff6a1f);

  // 1. Dark shaft floor with glowing magma-gold ore fissures grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 4129);
      const maxR = 54 + warp * 4.5;
      if (dist + warp * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 4139);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 4153);
        if (y === topY && dz > 4 && n > 0.72) {
          g.set(x, y, z, n > 0.8 ? moltenGold(x, y, z) : magmaCore(x, y, z), 'emissive_lamp');
        } else {
          g.set(x, y, z, n > 0.5 ? shaftWarm(x, y, z) : shaftDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Curved rear volcanic shaft wall rising behind the survey platform
  for (let z = 10; z <= 50; z++) {
    for (let x = 14; x <= W - 14; x++) {
      const dx = x - CX;
      const warp = fbm2(x * 0.06, z * 0.06, 4159);
      if (z > 42 + warp * 4 - (dx * dx) * 0.01) continue;
      if (z < 16 + (dx * dx) * 0.008) continue;
      const wallH = clamp(Math.round(76 + warp * 8 - Math.abs(dx) * 0.4), 32, 86);
      for (let y = 3; y <= wallH; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 4177);
        const n = noise3(x * 0.15, wY * 0.18, z * 0.15, 4201);
        g.set(x, y, z, n > 0.55 ? brickLight(x, y, z) : shaftWarm(x, y, z), 'stone');
      }
    }
  }

  // 3. Cantilevered firebrick masonry survey deck jutting out over the glowing fissure
  g.box(CX - 28, 22, 34, CX + 28, 28, 76, fireBrick, 'stone');
  g.box(CX - 29, 28, 34, CX + 29, 30, 77, brickLight, 'stone');
  // Diagonal iron truss brackets supporting the cantilevered deck
  strand(g, [[CX - 20, 6, 38], [CX - 20, 22, 68]], ironRail, 1.4, 'metal');
  strand(g, [[CX + 20, 6, 38], [CX + 20, 22, 68]], ironRail, 1.4, 'metal');
  strand(g, [[CX, 6, 38], [CX, 22, 70]], ironRail, 1.4, 'metal');

  // 4. Iron safety railings & hanging brass thermal gauge plaques
  for (let x = CX - 28; x <= CX + 28; x++) {
    g.set(x, 38, 76, ironRail(x, 38, 76), 'metal');
    g.set(x, 34, 76, ironRail(x, 34, 76), 'metal');
  }
  for (let x = CX - 28; x <= CX + 28; x += 14) {
    g.box(x - 1, 30, 75, x + 1, 40, 77, ironRail, 'metal');
  }
  // Brass thermal gauge plaque & beacon lanterns on front deck posts
  g.box(CX - 6, 32, 75, CX + 6, 37, 77, brass, 'metal');
  g.box(CX - 29, 40, 74, CX - 27, 45, 76, moltenGold, 'emissive_lamp');
  g.box(CX + 27, 40, 74, CX + 29, 45, 76, moltenGold, 'emissive_lamp');

  // 5. Brass survey winch frame on deck center
  g.box(CX - 10, 30, 48, CX - 8, 52, 50, bronze, 'metal');
  g.box(CX + 8, 30, 48, CX + 10, 52, 50, bronze, 'metal');
  g.box(CX - 11, 50, 47, CX + 11, 53, 51, ironRail, 'metal');
  g.ellipsoid(CX, 44, 49, 7.5, 4.0, 4.0, brass, 'metal');
  strand(g, [[CX, 44, 49], [CX, 16, 49]], ironRail, 0.9, 'metal');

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
