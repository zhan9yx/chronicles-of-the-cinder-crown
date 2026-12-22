/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_mistfen_peat_spring_terraces.js
 * Wave S2W7B-W01 Seat 2 standalone micro-voxel biome wonder:
 * `c1_biome_mistfen_peat_spring_terraces` (Mistfen Peat Spring Terraces).
 *
 * Tags: W-HYD (100% dry closed-wall hollow peat-spring terrace basins + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped elevation.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_biome_mistfen_peat_spring_terraces';
export const VOXEL_SIZE = 0.05;

const W = 152;
const H = 96;
const D = 144;
const CX = 76;
const CZ = 72;

const r4 = (n) => Number(n.toFixed(4));

function hash2i(ix, iz, seed = 0) {
  let h = (Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(ix, iy, iz, seed = 0) {
  let h = (
    Math.imul(ix | 0, 374761393) ^
    Math.imul(iy | 0, 668265263) ^
    Math.imul(iz | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2(x, z, seed = 0) {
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

function fbm2(x, z, seed = 0) {
  return (
    valueNoise2(x, z, seed) * 0.56 +
    valueNoise2(x * 2.07 + 8.4, z * 2.07 - 3.9, seed + 23) * 0.29 +
    valueNoise2(x * 4.13 - 6.2, z * 4.13 + 11.3, seed + 53) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '雾泽泥炭泉阶台',
  nameEn: 'Mistfen Peat Spring Terraces',
  category: 'biome_wonder',
  subCategory: 'peat_spring_hydro_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'biome', 'mistfen', 'peat_spring', 'terraces', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'moss', 'ashlar', 'mineral', 'timber']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_terrace_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.4, z: 1.55 }), yaw: 0.85 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.9, z: 0.8 }), yaw: 0.85 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.05, y: 0.4, z: 1.85 }), yaw: 0.85 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.95 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.55, z: 2.1 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.15 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'peat_terrace_clue',
      kind: 'clue',
      socket: 'sock_terrace_clue',
      at: Object.freeze([-1.2, 0.9, 0.8]),
    }),
    Object.freeze({
      id: 'peat_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.55, 2.1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upper_peat_spring_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.2, 1.85, -2.1]),
      max: Object.freeze([1.2, 2.45, -0.7]),
    }),
    maxDepthM: 0.6,
  }),
  Object.freeze({
    id: 'mid_peat_spring_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.65, 1.0, -0.55]),
      max: Object.freeze([1.65, 1.6, 0.95]),
    }),
    maxDepthM: 0.6,
  }),
  Object.freeze({
    id: 'lower_peat_spring_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.95, 0.2, 0.95]),
      max: Object.freeze([1.95, 0.85, 2.65]),
    }),
    maxDepthM: 0.65,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "mistfen_upper_spring_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "upper_peat_spring_basin",
    position: Object.freeze([0, 2.38, -1.65]),
    normal: Object.freeze([0.1034, -0.879, 0.4654]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 0.967,
    causticDepthAbsorption: 0.3867,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 1.15, -0.05]), radiusM: 0.72 }),
    ]),
  }),
  Object.freeze({
    id: "mistfen_terrace_cascade",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "upper_peat_spring_basin",
    position: Object.freeze([0, 1.52, 0.82]),
    normal: Object.freeze([0.1142, -0.9383, 0.3264]),
    thicknessM: 0.82,
    aeratedCore: true,
    flowVelocityMps: 1.2256,
    causticDepthAbsorption: 0.3867,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, 1.65]), radiusM: 0.88 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.015,
  mistLayerHeightM: 1.25,
  sprayIntensity: 0.14,
  windDriftMps: 1.3,
});

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(W, H, D, VOXEL_SIZE);

  // Legal paint() presets only: ashlar, plaster, thatch, timber
  const peatDark = paint('ashlar', 0x3b352d);
  const peatLoam = paint('ashlar', 0x52483b);
  const travertineRim = paint('plaster', 0x9b927d);
  const fenMoss = paint('thatch', 0x4b6e3f);
  const fenMossBright = paint('thatch', 0x678a4e);
  const lichenCrust = paint('plaster', 0x8d9b6f);
  const bogOak = paint('timber', 0x4a3829);

  // 1. Broad grounded peat-moss hillock sloped north -> south (y = 0..56)
  for (let z = 6; z <= 138; z += 1) {
    for (let x = 6; x <= 146; x += 1) {
      const nx = (x - CX) / 68;
      const nz = (z - CZ) / 64;
      const r = Math.hypot(nx, nz);
      const n = fbm2(x * 0.065, z * 0.065, 113);
      if (r > 0.94 + 0.12 * n) continue;

      const northBias = Math.max(0, (98 - z) * 0.36);
      const topH = Math.max(
        4,
        Math.min(58, Math.round((14 + northBias) * Math.pow(Math.max(0.05, 1 - r * 0.72), 0.55) + 4.5 * fbm2(x * 0.09, z * 0.09, 131)))
      );
      for (let y = 0; y <= topH; y += 1) {
        const warpY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 173);
        const h3 = hash3i(x, y, z, 211);
        let col = peatDark;
        let mat = 'stone';
        if (y === topH) {
          col = h3 > 0.55 ? fenMossBright : fenMoss;
          mat = 'moss';
        } else if (y >= topH - 2 && n > 0.48) {
          col = h3 > 0.6 ? lichenCrust : travertineRim;
          mat = 'mineral';
        } else if (warpY > 18) {
          col = peatLoam;
          mat = 'ashlar';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Three stepped dry closed-wall hollow peat-spring terrace basins (ZERO baked blue water voxels!)
  const basins = [
    { cx: 76, cz: 44, rx: 24, rz: 14, floorY: 37, rimY: 48, seed: 311 },
    { cx: 76, cz: 76, rx: 32, rz: 15, floorY: 20, rimY: 32, seed: 419 },
    { cx: 76, cz: 108, rx: 38, rz: 17, floorY: 4, rimY: 17, seed: 521 },
  ];
  for (const b of basins) {
    for (let z = b.cz - b.rz - 5; z <= b.cz + b.rz + 5; z += 1) {
      for (let x = b.cx - b.rx - 5; x <= b.cx + b.rx + 5; x += 1) {
        const n = fbm2(x * 0.11, z * 0.11, b.seed);
        const rn = Math.hypot((x - b.cx) / b.rx, (z - b.cz) / b.rz) - 0.1 * (n - 0.5);
        if (rn > 1.12) continue;

        if (rn > 0.8) {
          const wallTop = b.rimY + Math.round(2.5 * (n - 0.4));
          for (let y = 0; y <= wallTop; y += 1) {
            const isRimCap = y >= wallTop - 2;
            const col = isRimCap ? (n > 0.52 ? fenMossBright : travertineRim) : peatLoam;
            g.set(x, y, z, col, isRimCap ? 'moss' : 'ashlar');
          }
        } else {
          for (let y = 0; y <= b.floorY; y += 1) {
            const isBed = y === b.floorY;
            g.set(x, y, z, isBed ? travertineRim : peatDark, isBed ? 'mineral' : 'stone');
          }
          g.clearBox(x, b.floorY + 1, z, x, b.rimY + 16, z);
        }
      }
    }
  }

  // 3. Weathered bog-oak roots curving across upper & flank rimstones
  strand(g, [[46, 46, 38], [52, 49, 54], [48, 34, 70], [42, 22, 82]], bogOak, 1.5, 'timber');
  strand(g, [[106, 45, 42], [102, 48, 56], [108, 32, 72], [112, 18, 92]], bogOak, 1.4, 'timber');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.atmosphereProfile = atmosphereProfile;
  handle.groundOffsetY = r4(0);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
