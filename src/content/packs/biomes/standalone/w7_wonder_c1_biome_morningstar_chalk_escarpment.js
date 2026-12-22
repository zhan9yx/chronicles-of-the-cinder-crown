/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_morningstar_chalk_escarpment.js
 * Wave S2W7B-W01 Seat 2 standalone micro-voxel biome wonder:
 * `c1_biome_morningstar_chalk_escarpment` (Morningstar Chalk Escarpment).
 *
 * Tags: W-DRY, W-ANOM (Opt 2 everyday calm atmosphereProfile + event-gated dormant anomalyOverrideSpec).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped chalk strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_biome_morningstar_chalk_escarpment';
export const VOXEL_SIZE = 0.05;

const W = 156;
const H = 144;
const D = 128;
const CX = 78;
const CZ = 64;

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
    valueNoise2(x * 2.05 + 9.2, z * 2.05 - 4.7, seed + 17) * 0.29 +
    valueNoise2(x * 4.09 - 3.6, z * 4.09 + 14.1, seed + 43) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '晨星白垩断崖',
  nameEn: 'Morningstar Chalk Escarpment',
  category: 'biome_wonder',
  subCategory: 'chalk_escarpment_anomaly',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'biome', 'morningstar', 'chalk', 'cliff']),
  semanticMaterials: Object.freeze(['stone', 'ashlar', 'mineral', 'moss', 'emissive_rune']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_chalk_glyph_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.35 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.45, z: 0.55 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.65 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chalk_escarpment_clue',
      kind: 'clue',
      socket: 'sock_chalk_glyph_inspect',
      at: Object.freeze([0.0, 1.45, 0.55]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.008,
  mistLayerHeightM: 0.65,
  sprayIntensity: 0,
  windDriftMps: 2.7,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'chalk_dawn_refraction_veil',
  triggerEvent: 'morningstar_alignment',
  fogDensityOverride: 0.032,
  tintHex: 0xf4e3b8,
});

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(W, H, D, VOXEL_SIZE);

  // Legal paint() presets only: ashlar, plaster, thatch, timber
  const chalkBright = paint('plaster', 0xece8dc);
  const chalkMid = paint('plaster', 0xd6d0c0);
  const chalkShade = paint('ashlar', 0xb8b1a0);
  const flintDark = paint('ashlar', 0x4f5254);
  const screeLoam = paint('ashlar', 0x8f8877);
  const highlandTurf = paint('thatch', 0x5c7c41);
  const turfGold = paint('thatch', 0x8f964e);
  const cliffRoot = paint('timber', 0x5b4632);

  // 1. Grounded chalk talus apron & terraced cliff massif
  for (let z = 8; z <= 120; z += 1) {
    for (let x = 8; x <= 148; x += 1) {
      const nx = (x - CX) / 68;
      const nz = (z - CZ) / 54;
      const n = fbm2(x * 0.06, z * 0.06, 151);
      const edge = 0.94 + 0.14 * n;
      if (Math.hypot(nx, nz) > edge) continue;

      // Cliff face drops sharply around z = 62..74 toward +Z
      const cliffEdgeZ = 66 + 9 * (fbm2(x * 0.08, 12.3, 191) - 0.5);
      let topH;
      if (z < cliffEdgeZ) {
        const plateauRise = 112 + 16 * fbm2(x * 0.075, z * 0.075, 223);
        const backSlope = Math.max(0.28, 1 - Math.pow(Math.max(0, (36 - z) / 36), 1.8));
        const sideSlope = Math.max(0.22, 1 - Math.pow(Math.abs(nx) / edge, 2.2));
        topH = Math.round(plateauRise * Math.min(1, backSlope) * Math.min(1, sideSlope));
      } else {
        // Steep scree talus slope at cliff base
        const t = Math.min(1, (z - cliffEdgeZ) / 48);
        const sideSlope = Math.max(0, 1 - Math.pow(Math.abs(nx) / edge, 2.0));
        topH = Math.round((32 * Math.pow(1 - t, 1.55) + 4) * sideSlope + 3.5 * n);
      }
      topH = Math.max(2, Math.min(H - 6, topH));

      for (let y = 0; y <= topH; y += 1) {
        const warpY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 277);
        const h3 = hash3i(x, y, z, 313);
        const flintBand = Math.sin(warpY * 0.31) > 0.88 && h3 > 0.42;
        let col = chalkMid;
        let mat = 'stone';

        if (y >= topH - 3 && z < cliffEdgeZ - 2 && topH > 40) {
          col = h3 > 0.62 ? turfGold : highlandTurf;
          mat = 'moss';
        } else if (flintBand && y > 10 && y < topH - 8) {
          col = flintDark;
          mat = 'mineral';
        } else if (z >= cliffEdgeZ + 4 && y === topH && h3 > 0.5) {
          col = screeLoam;
          mat = 'ashlar';
        } else if (warpY > 74) {
          col = h3 > 0.38 ? chalkBright : chalkMid;
        } else if (warpY < 26) {
          col = h3 > 0.5 ? chalkShade : screeLoam;
        } else {
          col = h3 > 0.55 ? chalkBright : (h3 > 0.2 ? chalkMid : chalkShade);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Subtle wind-undercut overhang & recessed star-glyph seam on south face (anomaly anchor)
  for (let y = 34; y <= 62; y += 1) {
    const dy = y - 48;
    for (let x = CX - 10; x <= CX + 10; x += 1) {
      const dx = x - CX;
      if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1) {
        if (Math.hypot(dx, dy) <= 11) {
          g.set(x, y, 65, 0xf2dfaa, 'emissive_rune');
        }
      }
    }
  }

  // 3. Exposed cliff-top gnarled root clutching the chalk lip
  strand(g, [[54, 114, 58], [52, 98, 66], [56, 82, 68]], cliffRoot, 1.3, 'timber');
  strand(g, [[104, 112, 56], [107, 94, 65], [103, 79, 67]], cliffRoot, 1.2, 'timber');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    anomalyOverrideSpec,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.atmosphereProfile = atmosphereProfile;
  handle.anomalyOverrideSpec = anomalyOverrideSpec;
  handle.groundOffsetY = r4(0);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
