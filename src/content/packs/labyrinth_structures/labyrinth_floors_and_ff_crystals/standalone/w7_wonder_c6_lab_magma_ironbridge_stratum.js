/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w7_wonder_c6_lab_magma_ironbridge_stratum.js
 * Standalone V3 micro-voxel labyrinth stratum wonder: Magma Rift Iron-Bridge Stratum (W-DRY, W-ANOM).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c6_lab_magma_ironbridge_stratum';

export const spec = Object.freeze({
  id: entryId,
  name: 'Magma Rift Iron-Bridge Stratum',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'labyrinth_stratum', 'magma_ironbridge', 'volcanic']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'magma_rift_sulfur_eruption',
  description: 'Activates rift floor lava glow and sulfur vent thermal plume on event trigger.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'bridge_crossing',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 1.1, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 1.1, z: 0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'traverse_iron_bridge',
      kind: 'control',
      socket: 'bridge_crossing',
      at: Object.freeze([0, 1.15, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'volcanic_iron_rift',
  sunElevationDeg: 16,
  sunColor: 0xffa666,
  ambientColor: 0x542c24,
  ambientIntensity: 0.56,
  fogColor: 0x2a1410,
  fogDensity: 0.012,
  mistLayerHeightM: 0.6,
});

function hash2i(x, z, seed = 3209) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 3217) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 3209) {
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

function fbm2(x, z, seed = 3209) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 31) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 3217) {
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

  const basaltDark = paint('plaster', 0x261e20);
  const basaltRed = paint('plaster', 0x452826);
  const slagCrust = paint('plaster', 0x383230);
  const emberVein = paint('glaze', 0xf25b1d);
  const ironPlate = paint('metal', 0x2e333b);
  const ironRivet = paint('metal', 0x626a78);
  const sulfurCrust = paint('plaster', 0xc9b44d);

  // 1. Dark basalt canyon walls flanking a dormant rift floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 3221);
      const warpB = fbm2(x * 0.09, z * 0.09, 3229);
      const maxR = 54 + warpA * 4.5;
      if (dist + warpA * 3 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3 - (maxR - 10)) / 10, 0, 1);
      const riftDist = Math.abs(dx + Math.sin(dz * 0.06) * 4.5 + warpB * 2.0);
      let baseH = 4;
      if (riftDist > 16) {
        baseH = 24 + Math.min(20, (riftDist - 16) * 0.75) + warpB * 5;
      }
      const topY = clamp(Math.round(baseH * Math.pow(edgeT, 0.65)), 1, 52);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 3251);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 3253);
        if (riftDist <= 14 && y === topY && n > 0.64) {
          g.set(x, y, z, emberVein(x, y, z), 'emissive_lamp');
        } else if (riftDist <= 16 && y === topY) {
          g.set(x, y, z, slagCrust(x, y, z), 'basalt');
        } else {
          g.set(x, y, z, n > 0.52 ? basaltRed(x, y, z) : basaltDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Riveted black-iron suspension bridge spanning the basalt chasm
  const bridgeY = 26;
  for (let x = CX - 30; x <= CX + 30; x++) {
    const t = (x - CX) / 30;
    const arch = Math.round((1 - t * t) * 4);
    const by = bridgeY + arch;
    for (let z = CZ - 8; z <= CZ + 8; z++) {
      const isRail = Math.abs(z - CZ) >= 7;
      g.set(x, by, z, ironPlate(x, by, z), 'metal');
      if (isRail) {
        g.set(x, by + 1, z, ironPlate(x, by + 1, z), 'metal');
        g.set(x, by + 3, z, ironRivet(x, by + 3, z), 'metal');
      }
    }
  }

  // Four riveted iron anchor pylons & sweeping chain suspension cables
  const pylons = [
    [CX - 26, CZ - 8],
    [CX - 26, CZ + 8],
    [CX + 26, CZ - 8],
    [CX + 26, CZ + 8],
  ];
  for (const [px, pz] of pylons) {
    g.box(px - 2, 22, pz - 2, px + 2, 58, pz + 2, ironPlate, 'metal');
    g.box(px - 3, 55, pz - 3, px + 3, 58, pz + 3, ironRivet, 'metal');
  }
  strand(g, [[CX - 26, 56, CZ - 8], [CX, 32, CZ - 8], [CX + 26, 56, CZ - 8]], ironRivet, 1.0, 'metal');
  strand(g, [[CX - 26, 56, CZ + 8], [CX, 32, CZ + 8], [CX + 26, 56, CZ + 8]], ironRivet, 1.0, 'metal');

  // 3. Sulfur vent fumarole chimneys flanking bridgeheads
  const vents = [
    [CX - 34, 28, CZ + 18, 12],
    [CX + 32, 28, CZ - 16, 14],
  ];
  for (const [vx, vy, vz, vh] of vents) {
    for (let y = vy; y <= vy + vh; y++) {
      const t = (y - vy) / vh;
      const r = 4.5 - t * 2.0;
      g.ellipsoid(vx, y, vz, r, 1.0, r, y > vy + vh - 3 ? sulfurCrust : basaltRed, 'basalt');
    }
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    anomalyOverrideSpec,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
