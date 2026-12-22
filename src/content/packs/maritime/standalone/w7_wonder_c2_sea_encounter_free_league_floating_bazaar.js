/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_encounter_free_league_floating_bazaar.js
 * Standalone V3 micro-voxel maritime wonder: Free Maritime League Catamaran Floating Bazaar (W-DRY).
 * Twin teak barges lashed with oak deck planks on a dry timber keel cradle (zero static blue water).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 124;
const H = 116;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c2_sea_encounter_free_league_floating_bazaar';

export const spec = Object.freeze({
  id: entryId,
  name: 'Free Maritime League Catamaran Floating Bazaar',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'maritime_merchant_hail', 'floating_bazaar', 'maritime']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
  }),
  Object.freeze({
    id: 'bazaar_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 1.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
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
      id: 'trade_supplies',
      kind: 'counter',
      socket: 'bazaar_counter',
      at: Object.freeze([0, 1.05, 1.4]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'sunlit_merchant_bazaar',
  sunElevationDeg: 38,
  sunColor: 0xfff0d4,
  ambientColor: 0x7c97a6,
  ambientIntensity: 0.72,
  fogColor: 0xbfd4dc,
  fogDensity: 0.006,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 2311) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 2311) {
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

function fbm2(x, z, seed = 2311) {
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

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const teakHull = paint('timber', 0x6d472c);
  const oakDeck = paint('timber', 0x8f6640);
  const mastTimber = paint('timber', 0x4f3826);
  const brass = paint('metal', 0xbd9348);
  const ironBand = paint('metal', 0x3b4048);
  const awningOchre = paint('silk', 0xd6963a);
  const awningTeal = paint('silk', 0x2c7d87);
  const crateWood = paint('timber', 0x75553c);
  const lanternGlow = paint('glaze', 0xffcc73);
  const drydockStone = paint('plaster', 0x6b6760);

  // 1. Low eroded timber/cobble drydock grounding pad at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx / 50, dz / 52);
      const warp = fbm2(x * 0.05, z * 0.05, 2333);
      if (dist + warp * 0.14 > 1.0) continue;
      const topY = clamp(Math.round(3 + (1 - dist) * 2 + warp * 1.2), 1, 6);
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, drydockStone(x, y, z), 'stone');
      }
    }
  }

  // 2. Twin wide-beamed catamaran teak hulls resting on timber cross-blocks
  const hullOffsets = [-22, 22];
  for (const ox of hullOffsets) {
    const hcx = CX + ox;
    for (let z = 18; z <= D - 18; z++) {
      const tz = (z - CZ) / 42;
      const beam = Math.max(2, 13 * (1 - tz * tz * 0.72));
      const sheer = Math.round(tz * tz * 5);
      for (let y = 4; y <= 18 + sheer; y++) {
        const ty = (y - 4) / 14;
        const hw = Math.max(1.5, beam * (0.65 + 0.35 * Math.min(1, ty * 1.3)));
        for (let x = Math.floor(hcx - hw); x <= Math.ceil(hcx + hw); x++) {
          const isOuter = Math.abs(x - hcx) >= hw - 1.5 || y <= 6;
          if (isOuter || y === 18 + sheer) {
            g.set(x, y, z, y === 18 + sheer ? oakDeck(x, y, z) : teakHull(x, y, z), 'wood');
          }
        }
      }
    }
    // Cross-bracing keel cradles down to pad
    for (let cz = 32; cz <= D - 32; cz += 22) {
      g.box(hcx - 12, 3, cz - 2, hcx + 12, 5, cz + 2, mastTimber, 'wood');
    }
  }

  // 3. Thick oak plank platform lashing the twin hulls together
  for (let z = 28; z <= D - 28; z++) {
    for (let x = CX - 32; x <= CX + 32; x++) {
      g.box(x, 18, z, x, 20, z, oakDeck(x, 19, z), 'wood');
    }
  }
  // Timber lash beams & brass gunwale bollards
  for (let z = 34; z <= D - 34; z += 18) {
    g.box(CX - 34, 17, z, CX + 34, 18, z + 2, mastTimber, 'wood');
  }
  g.box(CX - 33, 21, 34, CX - 31, 24, 36, brass, 'metal');
  g.box(CX + 31, 21, 34, CX + 33, 24, 36, brass, 'metal');
  g.box(CX - 33, 21, D - 36, CX - 31, 24, D - 34, brass, 'metal');
  g.box(CX + 31, 21, D - 36, CX + 33, 24, D - 34, brass, 'metal');

  // 4. Trade barrels, supply crates, merchant counter & brass strongbox
  g.box(CX - 14, 21, CZ + 18, CX + 14, 26, CZ + 22, crateWood, 'wood');
  g.box(CX - 15, 27, CZ + 17, CX + 15, 27, CZ + 23, oakDeck, 'wood');

  // Stacked freshwater barrels on west hull deck
  const barrels = [
    [CX - 22, 21, CZ - 10],
    [CX - 22, 21, CZ - 1],
    [CX - 15, 21, CZ - 6],
  ];
  for (const [bx, by, bz] of barrels) {
    g.ellipsoid(bx, by + 3, bz, 3.2, 4.0, 3.2, teakHull, 'wood');
    g.ellipsoid(bx, by + 5, bz, 3.3, 0.7, 3.3, ironBand, 'metal');
    g.ellipsoid(bx, by + 1.5, bz, 3.3, 0.7, 3.3, ironBand, 'metal');
  }

  // Brass-bound merchant strongbox & crates on east hull deck
  g.box(CX + 12, 21, CZ - 12, CX + 22, 29, CZ - 2, crateWood, 'wood');
  g.box(CX + 12, 24, CZ - 12, CX + 22, 25, CZ - 2, brass, 'metal');
  g.box(CX + 16, 21, CZ + 2, CX + 24, 27, CZ + 10, crateWood, 'wood');

  // 5. Four awning support posts & hanging warm lanterns
  const posts = [
    [CX - 26, CZ - 22],
    [CX + 26, CZ - 22],
    [CX - 26, CZ + 22],
    [CX + 26, CZ + 22],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 1, 21, pz - 1, px + 1, 52, pz + 1, mastTimber, 'wood');
  }
  g.box(CX - 26, 42, CZ + 24, CX - 24, 46, CZ + 26, lanternGlow, 'emissive_lamp');
  g.box(CX + 24, 42, CZ + 24, CX + 26, 46, CZ + 26, lanternGlow, 'emissive_lamp');

  // Draped ochre & sea-teal canvas sun awning
  for (let z = CZ - 24; z <= CZ + 24; z++) {
    const tz = (z - (CZ - 24)) / 48;
    const isTeal = tz > 0.34 && tz < 0.66;
    for (let x = CX - 28; x <= CX + 28; x++) {
      const tx = (x - CX) / 28;
      const drapeY = Math.round(52 - tx * tx * 5 - Math.sin(tz * Math.PI * 2) * 1.4);
      g.set(x, drapeY, z, isTeal ? awningTeal(x, drapeY, z) : awningOchre(x, drapeY, z), 'silk');
    }
  }

  // 6. Central octagonal signal mast, rigging & Free League saffron trade pennant
  for (let y = 21; y <= 108; y++) {
    const r = y > 90 ? 1.5 : 2.3;
    g.ellipsoid(CX, y, CZ - 4, r, 1.0, r, mastTimber, 'wood');
  }
  strand(g, [[CX, 98, CZ - 4], [CX - 26, 52, CZ + 22]], mastTimber, 0.7, 'wood');
  strand(g, [[CX, 98, CZ - 4], [CX + 26, 52, CZ + 22]], mastTimber, 0.7, 'wood');
  strand(g, [[CX, 98, CZ - 4], [CX - 26, 52, CZ - 22]], mastTimber, 0.7, 'wood');
  strand(g, [[CX, 98, CZ - 4], [CX + 26, 52, CZ - 22]], mastTimber, 0.7, 'wood');

  for (let u = 0; u <= 22; u++) {
    for (let v = 0; v < 9; v++) {
      const fx = CX + Math.round(Math.sin(u * 0.28) * 2.0);
      const fz = CZ - 4 - u;
      const fy = 99 + v;
      g.set(fx, fy, fz, u > 12 ? awningTeal(fx, fy, fz) : awningOchre(fx, fy, fz), 'silk');
    }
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
