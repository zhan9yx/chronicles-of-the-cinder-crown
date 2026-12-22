/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/standalone/w7_wonder_c11_mhb_trk_venomsilk_cocoon_hollow.js
 * Standalone V3 micro-voxel wonder: Biolume Spider Glowing Silk Hollow (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c11_mhb_trk_venomsilk_cocoon_hollow';

export const spec = Object.freeze({
  id: entryId,
  name: 'Biolume Spider Glowing Silk Hollow',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underworld_deep_cavern', 'silk_hollow', 'monster_lair_nest']),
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
    id: 'harvest_cocoons',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 1.35, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0, z: 2.4 }) }),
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
      id: 'harvest_venomsilk',
      kind: 'resource',
      socket: 'harvest_cocoons',
      at: Object.freeze([0.4, 1.35, 0.7]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'underworld_silk_cavern',
  sunElevationDeg: 18,
  sunColor: 0xaadfe8,
  ambientColor: 0x3b525c,
  ambientIntensity: 0.58,
  fogColor: 0x1a262c,
  fogDensity: 0.012,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 2111) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 2113) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 2111) {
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

function fbm2(x, z, seed = 2111) {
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

function noise3(x, y, z, seed = 2113) {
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

  const slateDark = paint('plaster', 0x2a313a);
  const slateMid = paint('plaster', 0x3e4854);
  const dampMoss = paint('plaster', 0x2f5a52);
  const silkPale = paint('silk', 0xd7eceb);
  const silkCream = paint('silk', 0xb8d4d2);
  const silkGlow = paint('glaze', 0x67f2e4);
  const huskChitin = paint('scale', 0x3a2e38);
  const venomAmber = paint('glaze', 0x8ff7c1);

  // 1. Irregular eroded subterranean hollow floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx / 52, dz / 49);
      const warpA = fbm2(x * 0.04, z * 0.04, 2129);
      const warpB = fbm2(x * 0.09, z * 0.09, 2141);
      if (dist + warpA * 0.14 > 1.0) continue;

      const edgeT = clamp(1 - (dist + warpA * 0.14 - 0.72) / 0.28, 0, 1);
      const bowl = Math.pow(clamp(dist, 0, 1), 1.7) * 5;
      const baseH = 5 + bowl + warpB * 2.2;
      const topY = clamp(Math.round(baseH * Math.pow(edgeT, 0.7)), 1, 14);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 2153);
        const n = noise3(x * 0.15, wY * 0.2, z * 0.15, 2161);
        if (y === topY) {
          if (n > 0.62 && dist < 0.76) {
            g.set(x, y, z, silkPale(x, y, z), 'silk');
          } else if (n > 0.44) {
            g.set(x, y, z, dampMoss(x, y, z), 'moss');
          } else {
            g.set(x, y, z, slateMid(x, y, z), 'stone');
          }
        } else {
          g.set(x, y, z, n > 0.5 ? slateMid(x, y, z) : slateDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Curved overhanging cavern slate arch enclosing the rear/side hollow
  for (let z = 6; z < 78; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = x - CX;
      const dz = z - (CZ - 10);
      const ang = Math.atan2(dz, dx);
      if (ang > 0.35 && ang < Math.PI - 0.35) continue;
      const r = Math.hypot(dx / 46, dz / 40);
      const warp = fbm2(x * 0.07, z * 0.07, 2179);
      if (r < 0.78 + warp * 0.06 || r > 1.02 + warp * 0.07) continue;

      const archH = 54 + warp * 12 + (1 - Math.abs(dx) / 50) * 20;
      const topY = clamp(Math.round(archH), 16, H - 10);
      for (let y = 3; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 2203);
        const n = noise3(x * 0.14, wY * 0.18, z * 0.14, 2213);
        if (y > topY - 4 && r < 0.88) continue;
        g.set(x, y, z, n > 0.55 ? slateMid(x, y, z) : slateDark(x, y, z), 'stone');
      }
    }
  }

  // Overhanging upper canopy rib curving forward for hanging cocoons
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const rx = CX - 34 + t * 68;
    const rz = 26 + Math.sin(t * Math.PI) * 14;
    const ry = 68 + Math.sin(t * Math.PI) * 10;
    g.ellipsoid(rx, ry, rz, 8.5, 6.5, 11.5, slateDark, 'stone');
    g.ellipsoid(rx, ry - 4, rz + 8, 6.5, 4.5, 8.5, slateMid, 'stone');
  }

  // 3. Thick load-bearing silk anchor strands stretching across hollow
  const anchorStrands = [
    [[CX - 34, 52, 34], [CX - 14, 62, 48], [CX + 2, 58, 52], [CX + 24, 68, 40]],
    [[CX - 28, 38, 38], [CX - 8, 44, 52], [CX + 16, 48, 54], [CX + 34, 52, 36]],
    [[CX - 18, 64, 34], [CX - 12, 36, 42], [CX - 4, 8, 52]],
    [[CX + 12, 68, 36], [CX + 10, 38, 48], [CX + 6, 8, 58]],
    [[CX - 30, 14, 58], [CX - 12, 22, 56], [CX + 8, 16, 62], [CX + 26, 28, 50]],
    [[CX, 72, 38], [CX + 2, 50, 50], [CX + 4, 30, 58]],
  ];
  for (const pts of anchorStrands) {
    strand(g, pts, silkPale, 1.4, 'silk');
  }

  // 4. Suspended glowing bioluminescent venomsilk cocoons
  const cocoons = [
    { x: CX - 14, y: 42, z: 46, rx: 5.5, ry: 9.5, rz: 5.5, glow: true },
    { x: CX + 10, y: 46, z: 50, rx: 6.2, ry: 11.0, rz: 6.0, glow: true },
    { x: CX + 2, y: 31, z: 56, rx: 4.5, ry: 7.5, rz: 4.5, glow: true },
    { x: CX - 24, y: 29, z: 48, rx: 3.8, ry: 6.5, rz: 3.8, glow: false },
    { x: CX + 22, y: 34, z: 46, rx: 4.2, ry: 7.2, rz: 4.2, glow: true },
  ];
  for (const c of cocoons) {
    strand(g, [[c.x, c.y + c.ry, c.z], [c.x + 1, 70, c.z - 6]], silkCream, 0.9, 'silk');
    g.ellipsoid(c.x, c.y, c.z, c.rx, c.ry, c.rz, c.glow ? silkCream : silkPale, 'silk');
    g.ellipsoid(c.x, c.y - 1, c.z + c.rz * 0.45, c.rx * 0.55, c.ry * 0.58, c.rz * 0.45, c.glow ? silkGlow : venomAmber, 'emissive_rune');
  }

  // 5. Discarded mineral-beetle husks stuck in floor silk webbing
  const husks = [
    { x: CX - 10, y: 8, z: 68, r: 4.2 },
    { x: CX + 16, y: 8, z: 64, r: 3.8 },
    { x: CX + 3, y: 7, z: 74, r: 3.2 },
  ];
  for (const hk of husks) {
    g.ellipsoid(hk.x, hk.y, hk.z, hk.r, hk.r * 0.55, hk.r * 0.8, huskChitin, 'stone');
    g.ellipsoid(hk.x, hk.y - 0.5, hk.z, hk.r * 1.25, 1.2, hk.r * 1.15, silkPale, 'silk');
  }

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
