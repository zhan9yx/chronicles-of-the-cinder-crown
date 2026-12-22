/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_abandoned_minecart_track.js
 * Standalone Wave S2W7B-W03 ancient ruins wonder (W-DRY):
 * Curved crushed-ballast minecart rail bed with spaced weathered oak ties,
 * rusted iron rails, a tilted ore cart, and tumbled iron-ore cobbles.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_abandoned_minecart_track';

const VOXEL_SIZE = 0.05;
const W = 88;
const H = 68;
const D = 88;
const CX = Math.floor(W / 2);
const CZ = Math.floor(D / 2);

const lx = (vx) => +((vx - CX) * VOXEL_SIZE).toFixed(4);
const ly = (vy) => +(vy * VOXEL_SIZE).toFixed(4);
const lz = (vz) => +((vz - CZ) * VOXEL_SIZE).toFixed(4);

function hash2i(ix, iz, seed = 0) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, z, seed = 0) {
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

function fbm2D(x, z, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.67, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.43, z * 1.9 + y * 0.31, seed + 17) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_minecart_inspect',
    kind: 'clue',
    label: 'Inspect the abandoned riveted ore minecart and bent rails',
    approachLocal: pose(lx(CX + 18), ly(4), lz(CZ + 14), -Math.PI * 0.5),
    contactLocal: pose(lx(CX + 4), ly(16), lz(CZ), -Math.PI * 0.5),
    exitLocal: pose(lx(CX + 22), ly(3), lz(CZ + 18), Math.PI * 0.5),
  }),
  Object.freeze({
    id: 'sock_minecart_ore_gather',
    kind: 'resource',
    label: 'Gather dark iron-ore cobbles spilled beside the rail bed',
    approachLocal: pose(lx(CX - 16), ly(4), lz(CZ + 18), Math.PI * 0.6),
    contactLocal: pose(lx(CX - 10), ly(8), lz(CZ + 10), Math.PI * 0.6),
    exitLocal: pose(lx(CX - 20), ly(3), lz(CZ + 22), -Math.PI * 0.4),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'minecart_wreck_clue',
      kind: 'clue',
      socket: 'sock_minecart_inspect',
      at: Object.freeze([lx(CX + 4), ly(16), lz(CZ)]),
    }),
    Object.freeze({
      id: 'spilled_ore_resource',
      kind: 'resource',
      socket: 'sock_minecart_ore_gather',
      at: Object.freeze([lx(CX - 10), ly(8), lz(CZ + 10)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.0,
  sprayIntensity: 0.0,
  windDriftMps: 1.1,
  ambientWarmth: 0.52,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Abandoned Minecart Track',
  category: 'biome_wonder',
  biome: 'ancient_ruins',
  tags: Object.freeze(['W-DRY', 'ruins', 'minecart', 'rail', 'iron']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const ballastDarkFn = paint('ashlar', 0x45423e);
  const ballastMidFn = paint('ashlar', 0x615d57);
  const turfFn = paint('thatch', 0x4b742e);
  const mossFn = paint('thatch', 0x65943c);
  const oakFn = paint('timber', 0x5c3e26);
  const oakLightFn = paint('timber', 0x7a5436);
  const rustIronFn = paint('metal', 0x5a4236);
  const darkIronFn = paint('metal', 0x34383e);
  const oreFn = paint('ashlar', 0x2c3038);
  const railCenter = (z) => CX + Math.sin((z - CZ) * 0.055) * 4.5;

  // 1. Organic crushed-gravel ballast embankment grounded at y = 0
  const heightMap = new Int16Array(W * D);
  for (let z = 2; z < D - 2; z += 1) {
    const rc = railCenter(z);
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 38.0;
      const dz = (z - CZ) / 39.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 12101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.34));
      const rDist = Math.abs(x - rc);
      const bed = Math.exp(-Math.pow(rDist / 14.0, 2.2)) * 4.2;
      const micro = (fbm2D(x * 0.18, z * 0.18, 12131) - 0.5) * 1.4;
      const top = Math.max(0, Math.round((2.2 + bed + micro) * Math.pow(falloff, 0.72)));
      heightMap[z * W + x] = top;

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 12173);
        if (y === top && rDist > 12.5) {
          g.set(x, y, z, n > 0.55 ? mossFn(x, y, z) : turfFn(x, y, z), n > 0.55 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, n > 0.52 ? ballastMidFn(x, y, z) : ballastDarkFn(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Explicit spaced oak railway ties & twin rusted iron rails
  for (let tieIdx = 0; tieIdx < 11; tieIdx += 1) {
    const tz = CZ - 30 + tieIdx * 6;
    const rc = Math.round(railCenter(tz));
    const ty = Math.max(4, heightMap[tz * W + rc] || 5);
    const skipBroken = tieIdx === 8;
    const halfSpan = skipBroken ? 6 : 11;
    for (let x = rc - halfSpan; x <= rc + 11; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (hash2i(x, tz + dz, 12211) < 0.08 && Math.abs(dz) === 1) continue;
        g.set(x, ty + 1, tz + dz, oakFn(x, ty + 1, tz + dz), 'timber');
      }
    }
  }

  for (const side of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 10; i += 1) {
      const rz = CZ - 32 + i * 6.4;
      const rc = railCenter(rz);
      const bend = i >= 8 && side > 0 ? (i - 7) * 2.1 : 0;
      const ry = Math.max(6, (heightMap[Math.round(rz) * W + Math.round(rc)] || 5) + 2);
      pts.push([rc + side * 7.2 + bend, ry, rz]);
    }
    strand(g, pts, rustIronFn, 0.72, 'iron');
  }

  // 3. Weathered riveted iron & oak ore minecart seated slightly askew on the rails
  const cartX = Math.round(railCenter(CZ)) + 1;
  const cartZ = CZ - 2;
  const cartY = Math.max(7, (heightMap[cartZ * W + cartX] || 6) + 2);

  // Four flanged iron wheels + twin axles
  for (const wz of [cartZ - 7, cartZ + 7]) {
    strand(g, [[cartX - 8, cartY + 2, wz], [cartX + 8, cartY + 2, wz]], darkIronFn, 0.75, 'iron');
    for (const wx of [cartX - 7, cartX + 7]) {
      g.ellipsoid(wx, cartY + 2, wz, 1.3, 2.8, 2.8, darkIronFn, 'iron');
    }
  }

  // Oak chassis frame & flared riveted iron hopper box
  g.box(cartX - 9, cartY + 4, cartZ - 11, cartX + 9, cartY + 5, cartZ + 11, oakLightFn, 'timber');
  for (let y = cartY + 6; y <= cartY + 20; y += 1) {
    const flare = (y - (cartY + 6)) * 0.16;
    const hw = Math.round(8.5 + flare);
    const hd = Math.round(10.5 + flare);
    for (let z = cartZ - hd; z <= cartZ + hd; z += 1) {
      for (let x = cartX - hw; x <= cartX + hw; x += 1) {
        const wall = Math.abs(x - cartX) >= hw - 1 || Math.abs(z - cartZ) >= hd - 1 || y === cartY + 6;
        if (!wall) continue;
        const n = fbm3D(x * 0.24, y * 0.24, z * 0.24, 12301);
        g.set(x, y, z, n > 0.55 ? rustIronFn(x, y, z) : darkIronFn(x, y, z), 'iron');
      }
    }
  }

  // Dark iron-ore load mounded inside hopper & spilled pile beside track
  g.ellipsoid(cartX, cartY + 18, cartZ, 7.2, 4.2, 9.0, oreFn, 'stone');
  g.ellipsoid(CX - 12, 6, CZ + 10, 5.2, 2.8, 4.8, oreFn, 'stone');
  g.ellipsoid(CX - 8, 5, CZ + 14, 3.2, 1.8, 3.0, ballastMidFn, 'stone');

  // Fallen mine-portal timber post leaning beside the north end
  strand(g, [
    [CX + 18, 4, CZ - 18],
    [CX + 16, 16, CZ - 19],
    [CX + 14, 28, CZ - 20],
  ], oakFn, 1.5, 'timber');

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
