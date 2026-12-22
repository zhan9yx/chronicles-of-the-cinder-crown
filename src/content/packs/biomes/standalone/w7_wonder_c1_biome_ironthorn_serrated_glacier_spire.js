/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_ironthorn_serrated_glacier_spire.js
 * Wave S2W7B-W01 Seat 2 standalone micro-voxel biome wonder:
 * `c1_biome_ironthorn_serrated_glacier_spire` (Ironthorn Serrated Glacier Spire).
 *
 * Tags: W-HYD (100% dry closed-wall hollow meltwater basin + volumetric fluid sidecars).
 * Anti-checkerboard: deterministic hash2i/hash3i smoothstep FBM + domain-warped strata.
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_biome_ironthorn_serrated_glacier_spire';
export const VOXEL_SIZE = 0.05;

const W = 144;
const H = 196;
const D = 144;
const CX = 72;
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
    valueNoise2(x * 2.03 + 11.7, z * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2(x * 4.11 - 5.1, z * 4.11 + 13.9, seed + 47) * 0.15
  );
}

export const spec = Object.freeze({
  id: entryId,
  name: '铁棘锯齿冰川尖塔',
  nameEn: 'Ironthorn Serrated Glacier Spire',
  category: 'biome_wonder',
  subCategory: 'glacial_hydro_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  tags: Object.freeze(['W-HYD', 'biome', 'glacier', 'ironthorn', 'spire', 'dry_basin']),
  semanticMaterials: Object.freeze(['stone', 'ice', 'snow', 'mineral', 'ashlar']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spire_clue',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0.2, z: 2.35 }), yaw: 0.55 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.65, z: 1.55 }), yaw: 0.55 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.9, y: 0.2, z: 2.65 }), yaw: 0.55 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.85 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.05 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.05 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'glacier_spire_clue',
      kind: 'clue',
      socket: 'sock_spire_clue',
      at: Object.freeze([-1.1, 0.65, 1.55]),
    }),
    Object.freeze({
      id: 'glacier_water_draw',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0.0, 0.45, 2.05]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ironthorn_meltwater_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.45, 0.15, 0.55]),
      max: Object.freeze([1.45, 0.8, 2.45]),
    }),
    maxDepthM: 0.65,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "ironthorn_spire_melt_spillway",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "ironthorn_meltwater_basin",
    position: Object.freeze([0, 2.85, 0.35]),
    normal: Object.freeze([0.0953, -0.9535, 0.286]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.6781,
    causticDepthAbsorption: 0.3867,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.28, 1.4]), radiusM: 0.9 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.15,
  sprayIntensity: 0.18,
  windDriftMps: 3.4,
});

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(W, H, D, VOXEL_SIZE);

  // Legal paint() presets only: ashlar, plaster, glaze, metal
  const darkSlate = paint('ashlar', 0x3b424c);
  const ironStone = paint('ashlar', 0x4f5259);
  const weatheredBasalt = paint('ashlar', 0x626973);
  const rimeCrust = paint('plaster', 0xd5dfe8);
  const snowPack = paint('plaster', 0xe8eff5);
  const iceFacet = paint('glaze', 0xb6d6e8);
  const iceDeep = paint('glaze', 0x7aa5bd);
  const thornOre = paint('metal', 0x484245);

  // 1. Grounded highland scree & glacier moraine terrace (y = 0..16)
  for (let z = 6; z <= 138; z += 1) {
    for (let x = 6; x <= 138; x += 1) {
      const nx = (x - CX) / 64;
      const nz = (z - CZ) / 64;
      const r = Math.hypot(nx, nz);
      const n = fbm2(x * 0.07, z * 0.07, 101);
      const rim = 0.88 + 0.18 * n;
      if (r > rim) continue;

      const baseH = Math.max(2, Math.round(13 * Math.pow(Math.max(0, 1 - r / rim), 0.72) + 3.2 * fbm2(x * 0.11, z * 0.11, 203)));
      for (let y = 0; y <= baseH; y += 1) {
        const warpY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 307);
        const h3 = hash3i(x, y, z, 401);
        let col = darkSlate;
        let mat = 'stone';
        if (y === baseH && n > 0.52) {
          col = snowPack;
          mat = 'snow';
        } else if (y >= baseH - 2 && n > 0.36) {
          col = rimeCrust;
          mat = 'ice';
        } else if (warpY > 9.5) {
          col = h3 > 0.55 ? weatheredBasalt : ironStone;
          mat = 'ashlar';
        } else if (h3 > 0.82) {
          col = thornOre;
          mat = 'mineral';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Central serrated glacier spire & 3 flanking ironthorn needle ridges
  const spires = [
    { cx: 72, cz: 58, h: 186, rx: 28, rz: 24, leanX: -0.06, leanZ: -0.08, seed: 501 },
    { cx: 46, cz: 66, h: 132, rx: 19, rz: 18, leanX: -0.14, leanZ: 0.04, seed: 607 },
    { cx: 98, cz: 64, h: 146, rx: 20, rz: 19, leanX: 0.13, leanZ: -0.05, seed: 709 },
    { cx: 74, cz: 38, h: 118, rx: 18, rz: 16, leanX: 0.04, leanZ: -0.16, seed: 809 },
  ];
  for (const sp of spires) {
    for (let y = 4; y <= sp.h; y += 1) {
      const t = y / sp.h;
      const serr = 0.86 + 0.22 * fbm2(y * 0.19, sp.seed * 0.1, sp.seed);
      const scale = Math.pow(Math.max(0.05, 1 - t), 0.78) * serr;
      const rx = Math.max(2, Math.round(sp.rx * scale));
      const rz = Math.max(2, Math.round(sp.rz * scale));
      const scx = Math.round(sp.cx + y * sp.leanX);
      const scz = Math.round(sp.cz + y * sp.leanZ);

      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const ang = Math.atan2(dz, dx);
          const facet = 0.84 + 0.24 * Math.abs(Math.sin(ang * 3 + sp.seed * 0.01));
          const dNorm = Math.hypot(dx / rx, dz / rz) / facet;
          if (dNorm > 1.0) continue;

          const warpY = y + 2.4 * fbm2((scx + dx) * 0.09, (scz + dz) * 0.09, sp.seed + 11);
          const n3 = hash3i(scx + dx, y, scz + dz, sp.seed + 29);
          let col;
          let mat;
          if (t > 0.72 || (warpY > 98 && n3 > 0.45)) {
            col = n3 > 0.42 ? snowPack : iceFacet;
            mat = n3 > 0.42 ? 'snow' : 'ice';
          } else if (dNorm > 0.72 && n3 > 0.48) {
            col = n3 > 0.75 ? iceDeep : rimeCrust;
            mat = 'ice';
          } else if (warpY < 46 && n3 > 0.65) {
            col = thornOre;
            mat = 'mineral';
          } else {
            col = n3 > 0.5 ? weatheredBasalt : ironStone;
            mat = 'stone';
          }
          g.set(scx + dx, y, scz + dz, col, mat);
        }
      }
    }
  }

  // 3. Dry closed-wall eroded glacial meltwater basin at +Z foot (ZERO baked blue water voxels!)
  // Basin bounds voxels: x=43..101, z=83..121, floor y=3, rim wall y=4..16
  for (let z = 79; z <= 125; z += 1) {
    for (let x = 39; x <= 105; x += 1) {
      const dx = (x - 72) / 31;
      const dz = (z - 102) / 21;
      const n = fbm2(x * 0.11, z * 0.11, 907);
      const r = Math.hypot(dx, dz) - 0.08 * (n - 0.5);
      if (r > 1.08) continue;

      if (r > 0.78) {
        // Closed perimeter stone rim wall
        const wallH = 12 + Math.round(4 * fbm2(x * 0.14, z * 0.14, 911));
        for (let y = 0; y <= wallH; y += 1) {
          const isFrost = y >= wallH - 2 && n > 0.48;
          g.set(x, y, z, isFrost ? rimeCrust : darkSlate, isFrost ? 'ice' : 'stone');
        }
      } else {
        // Solid stone basin floor + completely dry air cavity above
        for (let y = 0; y <= 3; y += 1) {
          g.set(x, y, z, y === 3 ? weatheredBasalt : darkSlate, 'stone');
        }
        g.clearBox(x, 4, z, x, 24, z);
      }
    }
  }

  // 4. Dry jagged ironthorn outcrop ribs anchoring the lower spire face
  strand(g, [[56, 12, 74], [52, 34, 68], [58, 56, 62]], thornOre, 1.8, 'mineral');
  strand(g, [[88, 12, 76], [92, 36, 69], [86, 60, 62]], thornOre, 1.7, 'mineral');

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
