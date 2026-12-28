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

function assertCleanSemanticKeys(g) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const { cells } = g;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0 && ((cells[i] >>> 24) & 0xff) === matteId) {
      throw new Error(`${entryId}: unexpected matte_voxel cell at index ${i}`);
    }
  }
  const remap = new Uint8Array(g.materialKeys.length + 1);
  const nextKeys = [];
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (i === matteIdx) continue;
    nextKeys.push(g.materialKeys[i]);
    remap[i + 1] = nextKeys.length;
  }
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    cells[i] = (((remap[oldId] || 1) << 24) | (v & 0x00ffffff)) >>> 0;
  }
  g.materialKeys = nextKeys;
  g._matIndexByKey = new Map(nextKeys.map((k, idx) => [k, idx + 1]));
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const riverBed = paint('plaster', 0x5c5b57);
  const fordSand = paint('plaster', 0x9b8c71);
  const bankSoil = paint('plaster', 0x5d4935);
  const bankGrass = paint('plaster', 0x4c6e46);
  const bluestone = paint('ashlar', 0x62707d, { plane: 'xz', courseH: 6, blockW: 12 });
  const stoneAged = paint('ashlar', 0x4a535c);
  const moss = paint('plaster', 0x3b6345);
  const timberPost = paint('timber', 0x614631);
  const ironRing = paint('metal', 0x323942);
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
          g.set(x, y, z, n > 0.45 ? bankGrass(x, y, z) : moss(x, y, z), 'foliage');
        } else if (y >= topY - 2 && channelDist > 16 && topY > 5) {
          g.set(x, y, z, bankSoil(x, y, z), 'soil');
        } else if (y === topY && channelDist <= 16 && n > 0.58) {
          g.set(x, y, z, fordSand(x, y, z), 'sand');
        } else {
          g.set(x, y, z, n > 0.55 ? stoneAged(x, y, z) : riverBed(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Broken bluestone bridge abutments & reinforced half-collapsed masonry arch on west bank
  // Stepped west pier cutwater footing grounded deep into the dry channel (y = 2..14)
  g.box(CX - 39, 2, CZ - 11, CX - 17, 13, CZ + 11, stoneAged, 'ashlar');
  g.box(CX - 16, 2, CZ - 8, CX - 14, 12, CZ + 8, stoneAged, 'ashlar');
  g.box(CX - 13, 2, CZ - 5, CX - 12, 10, CZ + 5, stoneAged, 'ashlar');
  // Main west masonry abutment body & weathered coping/parapets
  g.box(CX - 38, 10, CZ - 10, CX - 18, 28, CZ + 10, bluestone, 'ashlar');
  g.box(CX - 38, 28, CZ - 10, CX - 18, 32, CZ - 8, stoneAged, 'ashlar');
  g.box(CX - 38, 28, CZ + 8, CX - 18, 32, CZ + 10, stoneAged, 'ashlar');
  // Horizontal masonry string-course ledge at roadbed level
  g.box(CX - 39, 26, CZ - 11, CX - 17, 27, CZ + 11, stoneAged, 'ashlar');

  // Reinforced cantilevered half-arch with thick twin voussoir ribs, stepped underside corbels & spandrel wall
  for (let x = CX - 18; x <= CX - 3; x++) {
    const t = (x - (CX - 18)) / 15;
    // Arch soffit rises gracefully from springer (y = 11) toward broken crown (y = 23)
    const soffitY = Math.round(11 + Math.sin(t * Math.PI * 0.56) * 12);
    // Keep deck broken organically near the tip while maintaining >= 5v structural depth
    const deckY = x <= CX - 7 ? 28 : Math.round(28 - (x - (CX - 7)) * 0.6);
    const ribBottom = Math.max(8, soffitY - 3);
    // Solid spandrel core & deck slab
    g.box(x, soffitY, CZ - 9, x, deckY, CZ + 9, bluestone, 'ashlar');
    // Thick twin outer masonry arch ribs (alternating voussoirs)
    const voussoirCol = (x % 2 === 0) ? stoneAged : bluestone;
    g.box(x, ribBottom, CZ - 10, x, soffitY + 1, CZ - 7, voussoirCol, 'ashlar');
    g.box(x, ribBottom, CZ + 7, x, soffitY + 1, CZ + 10, voussoirCol, 'ashlar');
    // Central underside arch spine rib for 3D structural depth from below
    g.box(x, Math.max(9, soffitY - 2), CZ - 2, x, soffitY, CZ + 2, stoneAged, 'ashlar');
    // Jagged broken parapet stub walls extending partway onto the surviving arch
    if (x <= CX - 11) {
      g.box(x, deckY + 1, CZ - 10, x, deckY + (x <= CX - 14 ? 4 : 2), CZ - 8, stoneAged, 'ashlar');
    }
    if (x <= CX - 13) {
      g.box(x, deckY + 1, CZ + 8, x, deckY + (x <= CX - 15 ? 4 : 2), CZ + 10, stoneAged, 'ashlar');
    }
    // Moss accents clinging to broken top edges
    if (x < CX - 6 && (x % 2 === 0)) {
      g.set(x, deckY + 1, CZ - 9, moss(x, deckY + 1, CZ - 9), 'foliage');
      if (x < CX - 10) g.set(x, deckY + 1, CZ + 8, moss(x, deckY + 1, CZ + 8), 'foliage');
    }
  }
  // Creeping moss & worn paving patches across west abutment deck
  g.box(CX - 34, 29, CZ - 7, CX - 26, 29, CZ - 5, moss, 'foliage');
  g.box(CX - 25, 29, CZ + 4, CX - 19, 29, CZ + 7, moss, 'foliage');

  // Stepped underside corbel buttresses bracing the springer into the west pier
  for (let i = 0; i < 4; i++) {
    const cxStep = CX - 17 + i * 2;
    const cyTop = 20 + i;
    g.box(cxStep, 11, CZ - 10, cxStep + 1, cyTop - i * 2, CZ - 8, stoneAged, 'ashlar');
    g.box(cxStep, 11, CZ + 8, cxStep + 1, cyTop - i * 2, CZ + 10, stoneAged, 'ashlar');
  }

  // Opposite east bank broken pier abutment with matching cutwater footing & broken arch springer stub
  g.box(CX + 17, 2, CZ - 11, CX + 39, 13, CZ + 11, stoneAged, 'ashlar');
  g.box(CX + 14, 2, CZ - 8, CX + 16, 12, CZ + 8, stoneAged, 'ashlar');
  g.box(CX + 12, 2, CZ - 5, CX + 13, 10, CZ + 5, stoneAged, 'ashlar');
  g.box(CX + 18, 10, CZ - 10, CX + 38, 26, CZ + 10, bluestone, 'ashlar');
  g.box(CX + 17, 24, CZ - 11, CX + 39, 25, CZ + 11, stoneAged, 'ashlar');
  g.box(CX + 18, 26, CZ - 10, CX + 36, 30, CZ - 8, stoneAged, 'ashlar');
  g.box(CX + 18, 26, CZ + 8, CX + 36, 30, CZ + 10, stoneAged, 'ashlar');
  g.box(CX + 21, 27, CZ + 3, CX + 29, 27, CZ + 6, moss, 'foliage');
  g.box(CX + 28, 27, CZ - 7, CX + 34, 27, CZ - 4, moss, 'foliage');
  // East bank broken arch springer stub reaching toward the gap
  for (let x = CX + 13; x <= CX + 17; x++) {
    const t = ((CX + 18) - x) / 6;
    const soffitY = Math.round(11 + Math.sin(t * Math.PI * 0.5) * 9);
    const deckY = Math.round(26 - Math.max(0, (CX + 16 - x)) * 1.1);
    g.box(x, soffitY, CZ - 9, x, deckY, CZ + 9, bluestone, 'ashlar');
    g.box(x, Math.max(8, soffitY - 3), CZ - 10, x, soffitY + 1, CZ - 7, stoneAged, 'ashlar');
    g.box(x, Math.max(8, soffitY - 3), CZ + 7, x, soffitY + 1, CZ + 10, stoneAged, 'ashlar');
  }

  // Collapsed arch stone blocks & voussoir rubble resting in the dry ford channel
  g.ellipsoid(CX + 2, 5, CZ - 3, 5.5, 3.2, 4.8, stoneAged, 'stone');
  g.ellipsoid(CX + 9, 5, CZ + 5, 4.4, 2.6, 4.0, bluestone, 'stone');
  g.box(CX - 6, 3, CZ - 6, CX - 1, 7, CZ - 2, stoneAged, 'ashlar');
  g.box(CX - 4, 3, CZ + 3, CX + 1, 6, CZ + 7, bluestone, 'ashlar');

  // 3. Mooring timber posts with forged-iron collar bands & hemp ferry guide rope on south bank
  g.box(CX + 20, 10, CZ + 18, CX + 22, 22, CZ + 20, timberPost, 'timber');
  g.box(CX - 22, 10, CZ + 18, CX - 20, 22, CZ + 20, timberPost, 'timber');
  g.box(CX + 20, 17, CZ + 18, CX + 22, 19, CZ + 20, ironRing, 'iron');
  g.box(CX - 22, 17, CZ + 18, CX - 20, 19, CZ + 20, ironRing, 'iron');
  strand(g, [[CX - 21, 18, CZ + 19], [CX, 14, CZ + 21], [CX + 21, 18, CZ + 19]], hempRope, 0.7, 'fabric');

  assertCleanSemanticKeys(g);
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
