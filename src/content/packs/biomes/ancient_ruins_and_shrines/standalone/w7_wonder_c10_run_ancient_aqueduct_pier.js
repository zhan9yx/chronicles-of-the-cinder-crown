/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_ancient_aqueduct_pier.js
 * Standalone Wave S2W7B-W03 ancient ruins wonder (W-HYD):
 * Tall dressed-ashlar aqueduct pier with twin half-round arches, corbeled deck,
 * 100% DRY carved stone water channel trough, and volumetric fluid sidecars.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_ancient_aqueduct_pier';

const VOXEL_SIZE = 0.05;
const W = 92;
const H = 108;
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
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.63, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.41, z * 1.9 + y * 0.29, seed + 19) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'aqueduct_channel_catch_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 380,
    spillRimY: 0.65,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'aqueduct_channel_catch_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.85, y: 0.65, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "aqueduct_broken_flume_outfall",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "aqueduct_channel_catch_basin",
    position: Object.freeze([0.55, 4.15, 0]),
    normal: Object.freeze([0.7071, -0.7071, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.4,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.85, 0.25, 0]), radiusM: 0.55 }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_aqueduct_basin_draw',
    kind: 'water',
    label: 'Draw water from the dry stone basin beneath the broken aqueduct flume',
    approachLocal: pose(lx(CX + 26), ly(4), lz(CZ + 18), -Math.PI * 0.7),
    contactLocal: pose(lx(CX + 18), ly(8), lz(CZ), -Math.PI * 0.7),
    exitLocal: pose(lx(CX + 30), ly(3), lz(CZ + 22), Math.PI * 0.3),
  }),
  Object.freeze({
    id: 'sock_aqueduct_pier_inspect',
    kind: 'clue',
    label: 'Inspect the mossy ashlar masonry and arch springers of the aqueduct pier',
    approachLocal: pose(lx(CX - 14), ly(4), lz(CZ + 24), Math.PI),
    contactLocal: pose(lx(CX - 10), ly(18), lz(CZ + 10), Math.PI),
    exitLocal: pose(lx(CX - 16), ly(3), lz(CZ + 28), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'aqueduct_outfall_water',
      kind: 'water',
      socket: 'sock_aqueduct_basin_draw',
      at: Object.freeze([lx(CX + 18), ly(8), lz(CZ)]),
    }),
    Object.freeze({
      id: 'aqueduct_pier_clue',
      kind: 'clue',
      socket: 'sock_aqueduct_pier_inspect',
      at: Object.freeze([lx(CX - 10), ly(18), lz(CZ + 10)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.2,
  sprayIntensity: 0.25,
  windDriftMps: 1.1,
  ambientWarmth: 0.56,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Ancient Aqueduct Pier',
  category: 'biome_wonder',
  biome: 'ancient_ruins',
  tags: Object.freeze(['W-HYD', 'ruins', 'aqueduct', 'arch', 'stone']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers,
  fluidSources,
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4f4335);
  const turfFn = paint('thatch', 0x4c7a30);
  const mossFn = paint('thatch', 0x679a3d);
  const stoneDarkFn = paint('ashlar', 0x625f57);
  const stoneMidFn = paint('ashlar', 0x868176);
  const stoneLightFn = paint('ashlar', 0xa8a194);
  const lichenFn = paint('plaster', 0xc29e46);

  // 1. Organic mossy ground apron with dry recessed catch basin on +X
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 40.0;
      const dz = (z - CZ) / 33.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 13101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.34));
      const inBasin = Math.hypot((x - (CX + 18)) / 12.0, (z - CZ) / 11.0) < 1.0;
      const micro = (fbm2D(x * 0.16, z * 0.16, 13127) - 0.5) * 1.4;
      const top = inBasin
        ? 2
        : Math.max(0, Math.round((5.0 + micro) * Math.pow(falloff, 0.72)));

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 13177);
        if (inBasin && y === top) {
          g.set(x, y, z, stoneDarkFn(x, y, z), 'ashlar');
        } else if (y === top) {
          g.set(x, y, z, n > 0.56 ? mossFn(x, y, z) : turfFn(x, y, z), n > 0.56 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // Low stone rim collar around the dry catch basin (closed shell look)
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const rx = CX + 18 + Math.cos(a) * 12.5;
    const rz = CZ + Math.sin(a) * 11.5;
    g.ellipsoid(rx, 5, rz, 2.2, 2.4, 2.2, stoneMidFn, 'ashlar');
  }

  // 2. Massive dressed-ashlar central pier & flanking spandrel stubs with arched vault
  const pierX0 = CX - 26;
  const pierX1 = CX + 10;
  const pierZ0 = CZ - 10;
  const pierZ1 = CZ + 10;
  const deckY = 74;

  for (let y = 3; y <= deckY; y += 1) {
    for (let z = pierZ0; z <= pierZ1; z += 1) {
      for (let x = pierX0; x <= pierX1; x += 1) {
        // Broken jagged decay at +X outfall end above y=56
        if (x > CX + 4 && y > 56 + (fbm2D(z * 0.19, y * 0.12, 13217) - 0.5) * 12) continue;
        // Central arched aqueduct passage cutout
        const adx = x - (CX - 8);
        const ady = y - 42;
        if (y < 42 && Math.abs(adx) < 10) continue;
        if (y >= 42 && adx * adx + ady * ady < 100) continue;

        const n = fbm3D(x * 0.19, y * 0.21, z * 0.19, 13259);
        let col;
        let mat = 'ashlar';
        if (y > deckY - 6 && n > 0.62) {
          col = mossFn(x, y, z);
          mat = 'moss';
        } else if (n < 0.18 && y > 18) {
          col = lichenFn(x, y, z);
        } else if (n > 0.6) {
          col = stoneLightFn(x, y, z);
        } else if (n > 0.3) {
          col = stoneMidFn(x, y, z);
        } else {
          col = stoneDarkFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Molded plinth bases & split arch impost moldings (arch opening CX-17..CX+1 stays 100% clear)
  g.box(pierX0 - 2, 3, pierZ0 - 2, CX - 18, 7, pierZ1 + 2, stoneDarkFn, 'ashlar');
  g.box(CX + 2, 3, pierZ0 - 2, pierX1 + 2, 7, pierZ1 + 2, stoneDarkFn, 'ashlar');
  g.box(pierX0 - 2, 41, pierZ0 - 1, CX - 18, 44, pierZ1 + 1, stoneLightFn, 'ashlar');
  g.box(CX + 2, 41, pierZ0 - 1, pierX1 + 1, 44, pierZ1 + 1, stoneLightFn, 'ashlar');

  // 3. Corbeled cornice deck & 100% DRY carved stone aqueduct U-channel trough
  for (let y = deckY + 1; y <= deckY + 14; y += 1) {
    for (let z = pierZ0 - 2; z <= pierZ1 + 2; z += 1) {
      for (let x = pierX0 - 8; x <= CX + 13; x += 1) {
        // Broken weathered overhang on -X and +X ends
        const endDecay = (fbm2D(z * 0.21, y * 0.18, 13313) - 0.5) * 4;
        if (x < pierX0 - 5 + endDecay || x > CX + 11 + endDecay) continue;
        // Hollow interior U-channel trough (100% dry, zero static water voxels)
        const inChannel = y >= deckY + 4 && Math.abs(z - CZ) <= 6;
        if (inChannel) continue;

        const n = fbm3D(x * 0.22, y * 0.22, z * 0.22, 13367);
        const isMoss = y >= deckY + 12 && n > 0.56;
        g.set(
          x,
          y,
          z,
          isMoss ? mossFn(x, y, z) : n > 0.58 ? stoneLightFn(x, y, z) : stoneMidFn(x, y, z),
          isMoss ? 'moss' : 'ashlar',
        );
      }
    }
  }

  // Hanging moss & ivy vines trailing down the arch cheek
  for (const vz of [CZ - 10, CZ + 10]) {
    strand(g, [
      [CX + 6, deckY + 2, vz],
      [CX + 7, deckY - 12, vz],
      [CX + 6, deckY - 26, vz],
    ], mossFn, 0.75, 'moss');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
