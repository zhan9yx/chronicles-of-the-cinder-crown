/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s3_drowned_belfry_lake_isle.js
 * Standalone V3 micro-voxel subterranean wonder: Drowned Belfry Lake Isle (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_sub_s3_drowned_belfry_lake_isle';

export const spec = Object.freeze({
  id: entryId,
  name: 'Drowned Belfry Lake Isle',
  category: 'biome_wonder',
  stratumIndex: 3,
  tags: Object.freeze(['W-DRY', 'subterranean', 'stratum_3']),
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
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'somber_subterranean_belfry',
  sunElevationDeg: 20,
  sunColor: 0xb7c6d4,
  ambientColor: 0x526170,
  ambientIntensity: 0.58,
  fogColor: 0x2d3a46,
  fogDensity: 0.011,
  mistLayerHeightM: 0.7,
});

function hash2i(x, z, seed = 163) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 179) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 163) {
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

function fbm2(x, z, seed = 163) {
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

function noise3(x, y, z, seed = 179) {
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

  const shaleDark = paint('plaster', 0x3b3f47);
  const shaleMid = paint('plaster', 0x565c66);
  const ashlarStone = paint('ashlar', 0x7c7a74);
  const ashlarDark = paint('ashlar', 0x595854);
  const mossWet = paint('plaster', 0x4b6a4d);
  const timberBeam = paint('timber', 0x4e3b2b);
  const bellBronze = paint('metal', 0x628070);
  const lanternGlow = 0xffcf78;

  // 1. Eroded dry shale basin and central rocky lake-isle mound grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 241);
      const warpB = fbm2(x * 0.09, z * 0.09, 349);
      const maxR = 54 + warpA * 6 + warpB * 2.2;
      if (dist + warpA * 4.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4.5 - (maxR - 11)) / 11, 0, 1);
      const isleBump = 19 * Math.exp(-(dist * dist) / 760);
      const rawH = Math.round((4 + isleBump + warpB * 2.6) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, 28);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 443);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 557);
        const depth = topY - y;
        if (depth <= 1 && dist < 30 && n > 0.54) {
          g.set(x, y, z, mossWet(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.5 ? shaleMid(x, y, z) : shaleDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Cut-masonry ruined belfry tower base & corner piers
  const tx0 = CX - 13;
  const tx1 = CX + 13;
  const tz0 = CZ - 13;
  const tz1 = CZ + 13;
  const baseTop = 44;

  for (let y = 18; y <= baseTop; y++) {
    for (let z = tz0; z <= tz1; z++) {
      for (let x = tx0; x <= tx1; x++) {
        const onEdge = x < tx0 + 4 || x > tx1 - 4 || z < tz0 + 4 || z > tz1 - 4;
        if (!onEdge) continue;
        // Arched entrance on +Z and -Z faces
        const doorZ = (z <= tz0 + 4 || z >= tz1 - 4) && Math.abs(x - CX) < 6 && y < 38;
        const doorX = (x <= tx0 + 4 || x >= tx1 - 4) && Math.abs(z - CZ) < 5 && y < 35;
        if (doorZ || doorX) continue;
        const n = noise3(x * 0.2, y * 0.2, z * 0.2, 631);
        g.set(x, y, z, n > 0.72 ? mossWet(x, y, z) : y < 26 ? ashlarDark(x, y, z) : ashlarStone(x, y, z), n > 0.72 ? 'moss' : 'stone');
      }
    }
  }

  // 3. Upper open bell chamber corner piers & collapsed parapet
  const bellTop = 80;
  const corners = [
    [tx0, tz0], [tx1 - 5, tz0], [tx0, tz1 - 5], [tx1 - 5, tz1 - 5],
  ];
  for (let ci = 0; ci < corners.length; ci++) {
    const [cx0, cz0] = corners[ci];
    const pierTop = ci === 3 ? 68 : bellTop;
    for (let y = baseTop + 1; y <= pierTop; y++) {
      for (let z = cz0; z <= cz0 + 5; z++) {
        for (let x = cx0; x <= cx0 + 5; x++) {
          const n = noise3(x * 0.22, y * 0.22, z * 0.22, 709 + ci * 13);
          if (y > pierTop - 3 && n < 0.35) continue;
          g.set(x, y, z, n > 0.78 ? mossWet(x, y, z) : ashlarStone(x, y, z), n > 0.78 ? 'moss' : 'stone');
        }
      }
    }
  }

  // Partial cornice ring and broken timber gable ridge
  for (let z = tz0; z <= tz1; z++) {
    for (let x = tx0; x <= tx1; x++) {
      const onEdge = x < tx0 + 3 || x > tx1 - 3 || z < tz0 + 3 || z > tz1 - 3;
      if (onEdge && !(x > CX + 4 && z > CZ + 4)) {
        g.box(x, bellTop - 2, z, x, bellTop, z, ashlarDark, 'stone');
      }
    }
  }
  // Broken spire peak on west side
  g.box(tx0 + 2, bellTop + 1, tz0 + 2, CX + 4, bellTop + 3, tz1 - 2, ashlarDark, 'stone');
  for (let y = bellTop + 4; y <= bellTop + 14; y++) {
    const t = (y - (bellTop + 4)) / 10;
    const rad = Math.max(1.2, 6.5 * (1 - t * 0.85));
    g.ellipsoid(CX - 3, y, CZ - 2, rad, 0.8, rad, ashlarStone, 'stone');
  }

  // 4. Timber bell frame beam & suspended verdigris bronze bell
  strand(g, [[tx0 + 3, 70, CZ], [tx1 - 3, 70, CZ]], timberBeam, 1, 'bark');
  strand(g, [[CX, 70, CZ], [CX, 62, CZ]], timberBeam, 0, 'bark');
  for (let y = 51; y <= 63; y++) {
    const t = (63 - y) / 12;
    const r = 2.6 + Math.pow(t, 1.45) * 4.4;
    g.ellipsoid(CX, y, CZ, r, 0.75, r, bellBronze, 'metal');
  }
  // Warm vigil beacon inside the tower arch base
  g.ellipsoid(CX, 26, CZ, 1.5, 1.8, 1.5, lanternGlow, 'emissive_rune');

  // 5. Broken stepping stones approaching from front shore
  g.ellipsoid(CX + 2, 8, CZ + 28, 3.8, 1.4, 3.2, ashlarDark, 'stone');
  g.ellipsoid(CX - 1, 13, CZ + 18, 4.2, 1.5, 3.4, ashlarStone, 'stone');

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
