/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s6_obsidian_vent_arch_rift.js
 * Standalone Wave S2W7B-W02 subterranean wonder:
 * Stratum 6 jagged obsidian natural arch bridging a dry glowing ember rift
 * with ash-rimmed ledges and glassy shard outcrops (event-gated anomaly).
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_sub_s6_obsidian_vent_arch_rift';

const VOXEL_SIZE = 0.05;
const W = 92;
const H = 88;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 37) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.41, y + z * 0.63, seed) * 0.6 +
    valueNoise2D(x * 1.88 - y * 0.47, z * 1.88 + y * 0.29, seed + 23) * 0.4;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_obsidian_arch_threshold',
    kind: 'clue',
    label: 'Inspect the jagged obsidian vent arch spanning the rift',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 28), Math.PI),
    contactLocal: pose(lx(CX), ly(12), lz(CZ + 12), Math.PI),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 32), 0),
  }),
  Object.freeze({
    id: 'sock_obsidian_rift_fissure',
    kind: 'light',
    label: 'Examine the glowing thermal fissure beneath the obsidian arch',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 14), Math.PI),
    contactLocal: pose(lx(CX), ly(5), lz(CZ), Math.PI),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 18), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'obsidian_arch_clue',
      kind: 'clue',
      socket: 'sock_obsidian_arch_threshold',
      at: Object.freeze([lx(CX), ly(12), lz(CZ + 12)]),
    }),
    Object.freeze({
      id: 'obsidian_rift_light',
      kind: 'light',
      socket: 'sock_obsidian_rift_fissure',
      at: Object.freeze([lx(CX), ly(5), lz(CZ)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 1.4,
  sprayIntensity: 0.0,
  windDriftMps: 0.7,
  ambientWarmth: 0.78,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'obsidian_rift_vent',
  intensityScale: 1.0,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Obsidian Vent Arch Rift',
  category: 'biome_wonder',
  biome: 'subterranean_stratum_6',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'subterranean', 'obsidian', 'arch', 'rift']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDarkFn = paint('ashlar', 0x252326);
  const basaltMidFn = paint('ashlar', 0x3f3b3e);
  const ashEdgeFn = paint('plaster', 0x625d5e);
  const obsidianFn = paint('glaze', 0x16141d);
  const obsidianEdgeFn = paint('glaze', 0x38314d);
  const emberRed = 0xe84a27;
  const ventGold = 0xffa63a;

  // 1. Organic rift floor tapering cleanly to y = 0 with central glowing fissure
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 40.0;
      const dz = (z - CZ) / 33.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 9101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.34));
      const riftCenter = Math.sin(z * 0.11 + fbm2D(x * 0.06, z * 0.06, 9129) * 1.4) * 3.0;
      const riftDist = Math.abs(x - (CX + riftCenter));
      const riftCarve = Math.exp(-riftDist * riftDist * 0.08) * 5.2;
      const flankRise = Math.min(1, riftDist / 16.0) * 6.5;
      const micro = (fbm2D(x * 0.18, z * 0.18, 9157) - 0.5) * 1.6;
      const top = Math.max(0, Math.round((5.0 + flankRise - riftCarve + micro) * Math.pow(falloff, 0.72)));

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 9203);
        let col;
        let mat = 'stone';
        if (riftDist < 3.6 && y === top && n > 0.45) {
          col = n > 0.72 ? ventGold : emberRed;
          mat = 'emissive_glass';
        } else if (n < 0.24) {
          col = obsidianFn(x, y, z);
          mat = 'obsidian';
        } else if (y === top && n > 0.72) {
          col = ashEdgeFn(x, y, z);
        } else if (n > 0.46) {
          col = basaltMidFn(x, y, z);
        } else {
          col = basaltDarkFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Sculpted twin buttresses rising into a dramatic curved obsidian arch over the rift
  const archPts = 28;
  for (let i = 0; i <= archPts; i += 1) {
    const t = i / archPts;
    const angle = Math.PI * t;
    const ax = CX - Math.cos(angle) * 26.5;
    const ay = 6 + Math.sin(angle) * 56.0;
    const az = CZ + (fbm2D(t * 5.0, 1.3, 9301) - 0.5) * 4.5;
    const thick = 4.2 + Math.pow(Math.abs(t - 0.5) * 2, 1.2) * 5.4;
    const depth = 6.2 + Math.pow(Math.abs(t - 0.5) * 2, 1.1) * 4.0;

    const rMax = Math.ceil(Math.max(thick, depth) + 2);
    for (let y = Math.round(ay - thick); y <= Math.round(ay + thick); y += 1) {
      if (y < 0 || y >= H) continue;
      for (let z = Math.round(az - depth); z <= Math.round(az + depth); z += 1) {
        for (let x = Math.round(ax - rMax); x <= Math.round(ax + rMax); x += 1) {
          const nx = (x - ax) / thick;
          const ny = (y - ay) / thick;
          const nz = (z - az) / depth;
          const warp = (fbm3D(x * 0.16, y * 0.16, z * 0.16, 9343) - 0.5) * 0.42;
          if (nx * nx + ny * ny + nz * nz + warp > 1.0) continue;

          const n = fbm3D(x * 0.22, y * 0.24, z * 0.22, 9377);
          let col;
          let mat = 'obsidian';
          if (n > 0.72) {
            col = obsidianEdgeFn(x, y, z);
          } else if (n > 0.36) {
            col = obsidianFn(x, y, z);
          } else {
            col = basaltDarkFn(x, y, z);
            mat = 'stone';
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Serrated obsidian crown shards sprouting along the upper arch crest
  const shards = [
    [CX - 12, 57, CZ, -5, 16],
    [CX - 3, 62, CZ + 1, 0, 20],
    [CX + 7, 60, CZ - 1, 4, 15],
    [CX + 16, 51, CZ + 1, 6, 13],
    [CX - 20, 44, CZ - 1, -7, 12],
  ];
  for (const [sx, sy, sz, leanX, h] of shards) {
    strand(g, [
      [sx, sy - 2, sz],
      [sx + leanX * 0.5, sy + h * 0.5, sz],
      [sx + leanX, sy + h, sz],
    ], obsidianEdgeFn, 1.35, 'obsidian');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
