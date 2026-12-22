/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_rusted_armor_war_causeway.js
 * Standalone V3 micro-voxel deepwell wonder: Rusted Halberd Bastion Causeway (W-DRY, W-ANOM).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_dw_rusted_armor_war_causeway';

export const spec = Object.freeze({
  id: entryId,
  name: 'Rusted Halberd Bastion Causeway',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'deepwell', 'war_causeway', 'relics']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'echoes_of_iron_bastion',
  description: 'Awakens faint spectral muster markers along the ancient formation lines when triggered.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'read_formation_slab',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 0.4 }) }),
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
      id: 'read_bastion_marker',
      kind: 'text',
      socket: 'read_formation_slab',
      at: Object.freeze([0, 0.85, 0.4]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'ancient_iron_bastion',
  sunElevationDeg: 20,
  sunColor: 0xd9c2ad,
  ambientColor: 0x4b4e5c,
  ambientIntensity: 0.58,
  fogColor: 0x262833,
  fogDensity: 0.011,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 4421) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 4423) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 4421) {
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

function fbm2(x, z, seed = 4421) {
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

function noise3(x, y, z, seed = 4423) {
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

  const stoneDark = paint('plaster', 0x292d3d);
  const causewayAshlar = paint('ashlar', 0x4d546e);
  const ironRusted = paint('metal', 0x734936);
  const ironDark = paint('metal', 0x444b57);
  const shaftWood = paint('timber', 0x5e4633);
  const bannerCloth = paint('silk', 0x6e3131);
  const relicRune = paint('glaze', 0x70a9ff);

  // 1. Eroded subterranean stone base with raised fortified causeway grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 4441);
      const maxR = 54 + warp * 4.5;
      if (dist + warp * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3 - (maxR - 10)) / 10, 0, 1);

      const onCauseway = Math.abs(dx) < 20 && Math.abs(dz) < 42;
      const baseH = onCauseway ? 12 : 4 + warp * 1.4;
      const topY = clamp(Math.round(baseH * Math.pow(edgeT, 0.72)), 1, 15);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 4447);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 4451);
        g.set(x, y, z, onCauseway && y >= topY - 2 ? causewayAshlar(x, y, z) : (n > 0.5 ? causewayAshlar(x, y, z) : stoneDark(x, y, z)), 'stone');
      }
    }
  }

  // Carved ancient formation rune strip along causeway center
  g.box(CX - 2, 12, CZ - 26, CX + 2, 12, CZ + 26, relicRune, 'emissive_rune');

  // 2. Flanking broken halberds, rusted tower shields & parapet bollards
  const placements = [
    [CX - 16, CZ - 26, -0.18],
    [CX + 16, CZ - 24, 0.14],
    [CX - 17, CZ - 6, 0.12],
    [CX + 17, CZ - 4, -0.16],
    [CX - 16, CZ + 14, -0.14],
    [CX + 16, CZ + 16, 0.18],
  ];
  for (const [px, pz, tilt] of placements) {
    // Stone bastion bollard
    g.box(px - 3, 12, pz - 3, px + 3, 19, pz + 3, causewayAshlar, 'stone');
    // Planted rusted tower shield
    g.box(px - 1, 13, pz - 4, px + 1, 27, pz + 4, ironRusted, 'metal');
    g.box(px - 1, 18, pz - 2, px + 1, 22, pz + 2, ironDark, 'metal');
    // Tilted broken halberd shaft & iron axe blade
    const topX = Math.round(px + tilt * 34);
    strand(g, [[px, 14, pz], [topX, 50, pz]], shaftWood, 0.9, 'wood');
    g.box(topX - 2, 42, pz - 1, topX + 3, 52, pz + 1, ironRusted, 'metal');
  }

  // 3. Standing weathered war banner standard at north bastion head
  g.box(CX - 14, 12, CZ - 34, CX - 10, 22, CZ - 30, causewayAshlar, 'stone');
  g.box(CX - 13, 22, CZ - 33, CX - 11, 74, CZ - 31, ironDark, 'metal');
  for (let u = 0; u <= 14; u++) {
    for (let v = 0; v < 22; v++) {
      if (v < 4 && u > 3 && u < 11) continue;
      const fx = CX - 11 + u;
      const fy = 50 + v;
      const fz = CZ - 32 + Math.round(Math.sin(u * 0.4 + v * 0.12) * 1.4);
      g.set(fx, fy, fz, bannerCloth(fx, fy, fz), 'silk');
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
