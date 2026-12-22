/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_chain_bell_channel_buoy.js
 * Standalone Wave S2W7B-W04 coastal wonder (W-DRY):
 * Grounded tidal-shoal iron channel bell buoy with barnacled anchor chain,
 * riveted iron hull, lattice cage tower, bronze bell, and amber beacon dome.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_chain_bell_channel_buoy';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 96;
const D = 76;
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
    valueNoise2D(x * 1.9 - y * 0.43, z * 1.9 + y * 0.31, seed + 19) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bell_buoy_inspect',
    kind: 'clue',
    label: 'Inspect the barnacle-encrusted hull and heavy mooring chain of the bell buoy',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 26), Math.PI),
    contactLocal: pose(lx(CX), ly(20), lz(CZ + 14), Math.PI),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 30), 0),
  }),
  Object.freeze({
    id: 'sock_bell_buoy_beacon',
    kind: 'light',
    label: 'Inspect the amber navigation beacon atop the lattice bell tower',
    approachLocal: pose(lx(CX + 18), ly(4), lz(CZ + 14), -Math.PI * 0.75),
    contactLocal: pose(lx(CX), ly(78), lz(CZ), -Math.PI * 0.75),
    exitLocal: pose(lx(CX + 22), ly(4), lz(CZ + 18), Math.PI * 0.25),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bell_buoy_hull_clue',
      kind: 'clue',
      socket: 'sock_bell_buoy_inspect',
      at: Object.freeze([lx(CX), ly(20), lz(CZ + 14)]),
    }),
    Object.freeze({
      id: 'bell_buoy_beacon_light',
      kind: 'light',
      socket: 'sock_bell_buoy_beacon',
      at: Object.freeze([lx(CX), ly(78), lz(CZ)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.014,
  mistLayerHeightM: 1.4,
  sprayIntensity: 0.12,
  windDriftMps: 2.2,
  ambientWarmth: 0.54,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Chain Bell Channel Buoy',
  category: 'biome_wonder',
  biome: 'coastal_saltmarsh',
  tags: Object.freeze(['W-DRY', 'coastal', 'buoy', 'bell', 'maritime']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const sandDarkFn = paint('plaster', 0x706350);
  const sandLightFn = paint('plaster', 0x9b8c72);
  const reefStoneFn = paint('ashlar', 0x5c5b55);
  const saltCrustFn = paint('plaster', 0xe6e2d5);
  const hullRedFn = paint('metal', 0x9e3428);
  const hullCreamFn = paint('metal', 0xd6cfc0);
  const rustIronFn = paint('metal', 0x3b3838);
  const bronzeBellFn = paint('metal', 0x5f826d);
  const bronzeRimFn = paint('metal', 0x9f854b);
  const beaconAmber = 0xffbe55;

  // 1. Organic dry tidal sandbar & barnacle-encrusted granite footing grounded at y = 0
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 31.0;
      const dz = (z - CZ) / 31.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.09, z * 0.09, 16101) - 0.5) * 0.32;
      const edge = dist + warp;
      if (edge > 0.96) continue;
      const falloff = Math.max(0, 1 - Math.pow(edge / 0.96, 2.0));
      const micro = (fbm2D(x * 0.17, z * 0.17, 16127) - 0.5) * 1.4;
      const top = Math.max(0, Math.round(falloff * 5.2 + micro * falloff));
      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 16169);
        if (dist < 0.48 && n > 0.5) {
          g.set(x, y, z, reefStoneFn(x, y, z), 'stone');
        } else if (y === top && n > 0.58) {
          g.set(x, y, z, sandLightFn(x, y, z), 'sand');
        } else {
          g.set(x, y, z, sandDarkFn(x, y, z), 'sand');
        }
      }
    }
  }

  // Heavy coiled forged-iron anchor chain anchored on the tidal shoal
  for (let i = 0; i <= 26; i += 1) {
    const a = (i / 26) * Math.PI * 2.8;
    const cr = 13.5 - i * 0.18;
    const cx = CX + Math.cos(a) * cr;
    const cz = CZ + Math.sin(a) * cr;
    g.ellipsoid(cx, 5 + (i > 18 ? 1 : 0), cz, 1.35, 1.15, 1.35, rustIronFn, 'iron');
  }
  strand(g, [[CX - 10, 6, CZ + 8], [CX - 4, 11, CZ + 5], [CX, 16, CZ]], rustIronFn, 0.95, 'iron');

  // 2. Riveted red-and-cream cylindrical iron buoy hull resting slightly canted at base
  const hullY0 = 8;
  const hullH = 22;
  for (let y = hullY0; y <= hullY0 + hullH; y += 1) {
    const t = (y - hullY0) / hullH;
    const r = t < 0.25 ? 10.5 + t * 14.0 : t < 0.78 ? 14.0 : 14.0 - (t - 0.78) * 18.0;
    const rMax = Math.ceil(r + 1.5);
    for (let z = CZ - rMax; z <= CZ + rMax; z += 1) {
      for (let x = CX - rMax; x <= CX + rMax; x += 1) {
        const dist = Math.hypot(x - CX, z - CZ);
        if (dist > r) continue;
        const n = fbm3D(x * 0.22, y * 0.24, z * 0.22, 16217);
        let col;
        let mat = 'iron';
        if (t < 0.22 && n > 0.56) {
          col = saltCrustFn(x, y, z);
          mat = 'stone';
        } else if (t > 0.45 && t < 0.62) {
          col = hullCreamFn(x, y, z);
        } else {
          col = hullRedFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Steel mooring ring eyes & gunwale bumper rim
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    g.ellipsoid(CX + Math.cos(a) * 13.8, hullY0 + 16, CZ + Math.sin(a) * 13.8, 1.0, 1.0, 1.0, rustIronFn, 'iron');
  }

  // 3. Four-leg tapered iron lattice cage tower rising to the beacon platform
  const topY = 74;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const bx = CX + Math.cos(a) * 10.5;
    const bz = CZ + Math.sin(a) * 10.5;
    const tx = CX + Math.cos(a) * 4.5;
    const tz = CZ + Math.sin(a) * 4.5;
    strand(g, [[bx, hullY0 + hullH - 2, bz], [tx, topY, tz]], rustIronFn, 1.05, 'iron');
  }

  // Horizontal cage brace rings & cross-bars
  for (const ry of [40, 56, 72]) {
    const rr = ry === 40 ? 9.0 : ry === 56 ? 6.8 : 5.2;
    for (let i = 0; i < 4; i += 1) {
      const a0 = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const a1 = ((i + 1) / 4) * Math.PI * 2 + Math.PI * 0.25;
      strand(g, [
        [CX + Math.cos(a0) * rr, ry, CZ + Math.sin(a0) * rr],
        [CX + Math.cos(a1) * rr, ry, CZ + Math.sin(a1) * rr],
      ], rustIronFn, 0.72, 'iron');
    }
  }

  // 4. Suspended verdigris bronze fog bell hanging inside the lattice cage
  const bellTopY = 55;
  strand(g, [[CX, 57, CZ], [CX, bellTopY - 2, CZ]], rustIronFn, 0.85, 'iron');
  for (let y = 41; y <= bellTopY; y += 1) {
    const bt = (bellTopY - y) / 14.0;
    const br = 2.0 + Math.pow(bt, 1.35) * 4.8;
    const rMax = Math.ceil(br + 1);
    for (let z = CZ - rMax; z <= CZ + rMax; z += 1) {
      for (let x = CX - rMax; x <= CX + rMax; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d > br) continue;
        if (y < bellTopY - 2 && d < br - 1.5) continue;
        g.set(x, y, z, y <= 43 ? bronzeRimFn(x, y, z) : bronzeBellFn(x, y, z), 'bronze');
      }
    }
  }
  g.ellipsoid(CX, 40, CZ, 1.3, 1.3, 1.3, rustIronFn, 'iron');

  // 5. Beacon lantern platform, iron guard cap & warm amber lens dome
  g.ellipsoid(CX, topY, CZ, 6.2, 1.5, 6.2, rustIronFn, 'iron');
  g.ellipsoid(CX, topY + 5, CZ, 3.6, 4.2, 3.6, beaconAmber, 'emissive_glass');
  g.ellipsoid(CX, topY + 10, CZ, 4.6, 1.6, 4.6, hullRedFn, 'iron');
  strand(g, [[CX, topY + 11, CZ], [CX, topY + 16, CZ]], rustIronFn, 0.7, 'iron');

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
